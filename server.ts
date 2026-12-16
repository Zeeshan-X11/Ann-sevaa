import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '15mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.post('/api/analyze-food', async (req, res) => {
  try {
    const { imageBase64, mimeType, notes } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      notes?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({
        error: 'An image is required for photo analysis.',
      });
    }

    const cleanBase64 = imageBase64.includes(',')
      ? imageBase64.split(',')[1]
      : imageBase64;
    const safeMime =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/jpeg';

    const ai = getGeminiClient();

    const promptText = `Analyze this surplus restaurant food photo from Bengaluru for Anna Seva.
Identify:
1. Visible dishes (e.g., Steamed Rice, Dal Sambar, Vegetable Sabzi, Chapati Roti, Curd, Chutney).
2. Veg/non-veg dietary guess ("veg", "non-veg", or "mixed").
3. Estimated number of servings/people this food can serve (integer between 1 and 500).
4. Visible concerns ONLY related to visual inspection (e.g., "Uncovered vessel", "Surface appears dry", "Possible oil separation", "Mixed serving spoons", or empty array if visually tidy).
5. Confidence percentage (0-100).

CRITICAL SAFETY RULE: You MUST NEVER declare food safe or unsafe to eat based on a photograph. Safety is determined strictly by cooked time, temperature, and sensor telemetry.
${notes ? `Kitchen note: ${String(notes).slice(0, 300)}` : ''}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime,
              data: cleanBase64,
            },
          },
          { text: promptText },
        ],
      },
      config: {
        systemInstruction:
          'You are a careful food-rescue intake assistant for Bengaluru kitchens. You return structured JSON describing visible dishes, veg/non-veg guess, estimated servings, visible packaging or presentation concerns, and confidence. You NEVER claim food is microbiologically safe from a photo.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dishes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of visible dishes identified in the photo.',
            },
            dietGuess: {
              type: Type.STRING,
              description: 'One of: veg, non-veg, mixed',
            },
            estimatedServings: {
              type: Type.INTEGER,
              description: 'Estimated number of people this food can serve.',
            },
            visibleConcerns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                'Strictly visual concerns observed (e.g., uncovered tray, condensation, surface drying). Never state that food is safe.',
            },
            confidence: {
              type: Type.INTEGER,
              description: 'Confidence score from 0 to 100.',
            },
          },
          required: [
            'dishes',
            'dietGuess',
            'estimatedServings',
            'visibleConcerns',
            'confidence',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'Gemini returned an empty response. Please enter batch details manually.',
      });
    }

    const parsed = JSON.parse(rawText) as {
      dishes?: string[];
      dietGuess?: string;
      estimatedServings?: number;
      visibleConcerns?: string[];
      confidence?: number;
    };

    const normalizedDiet =
      parsed.dietGuess === 'non-veg' || parsed.dietGuess === 'mixed'
        ? parsed.dietGuess
        : 'veg';

    return res.json({
      dishes: Array.isArray(parsed.dishes) && parsed.dishes.length > 0
        ? parsed.dishes
        : ['Prepared Meal Tray'],
      dietGuess: normalizedDiet,
      estimatedServings: Math.max(1, Math.min(500, Number(parsed.estimatedServings) || 20)),
      visibleConcerns: Array.isArray(parsed.visibleConcerns) ? parsed.visibleConcerns : [],
      confidence: Math.max(0, Math.min(100, Number(parsed.confidence) || 75)),
      safetyDisclaimer:
        'Visual estimate only. Photo analysis cannot verify food safety—safety status is computed strictly from cooked time, temperature, and sensor readings.',
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to analyze food photo right now.';
    console.error('[/api/analyze-food] error:', message);
    return res.status(500).json({
      error: message,
      fallbackAllowed: true,
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Anna Seva server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
