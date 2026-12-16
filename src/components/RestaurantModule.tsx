import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Clock,
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  Box,
  Loader2,
  Image as ImageIcon,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import type {
  DietType,
  FoodCategory,
  GeminiPhotoAnalysis,
  StorageMethod,
} from '../types';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { computeSpoilage, evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';

interface RestaurantModuleProps {
  onOpenTwin: (batchId: string) => void;
}

const SAMPLE_KITCHEN_IMAGE = '/src/assets/images/surplus_meal_sample_1797331991059.jpg';
const ALLERGEN_OPTIONS = ['Gluten', 'Dairy', 'Peanuts', 'Nuts', 'Soy', 'Shellfish'];

const FOOD_CATEGORIES: FoodCategory[] = [
  'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  'Rice & Sambar',
  'Biryani / Pulav',
  'Non-Veg Curry & Rice',
  'Dry Sabzi & Chapati',
  'Curd Rice & Sides',
];

async function urlToBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      resolve({ base64: result, mimeType: blob.type || 'image/jpeg' });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const RestaurantModule: React.FC<RestaurantModuleProps> = ({ onOpenTwin }) => {
  const {
    state,
    referenceTimeMs,
    addExpectedSurplus,
    confirmClosingBatch,
    openBatchTwin,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const areaRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.areaId === state.activeAreaId),
    [state.restaurants, state.activeAreaId],
  );

  const [selectedRestId, setSelectedRestId] = useState<string>(
    areaRestaurants[0]?.id ?? 'R-01',
  );
  const activeRest =
    areaRestaurants.find((r) => r.id === selectedRestId) ?? areaRestaurants[0];

  const [activeStep, setActiveStep] = useState<'stepA' | 'stepB'>('stepB');
  const [batchScope, setBatchScope] = useState<'all-area' | 'this-kitchen'>('all-area');

  // Step A state (2-3 hrs before closing)
  const [stepADish, setStepADish] = useState<string>('Steamed Rice, Sambar, Beans Palya & Roti');
  const [stepADiet, setStepADiet] = useState<DietType>('veg');
  const [stepAServings, setStepAServings] = useState<number>(35);
  const [stepACategory, setStepACategory] = useState<FoodCategory>(
    'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  );

  // Step B state (At closing confirmation + Gemini photo analysis)
  const [upgradeExpectedId, setUpgradeExpectedId] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [geminiError, setGeminiError] = useState<string>('');
  const [geminiResult, setGeminiResult] = useState<GeminiPhotoAnalysis | null>(null);

  const [dishSummary, setDishSummary] = useState<string>(
    'Steamed Rice, Dal Tadka, Mixed Veg Sabzi, Chapati',
  );
  const [diet, setDiet] = useState<DietType>('veg');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>(
    'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  );
  const [confirmedServings, setConfirmedServings] = useState<number>(30);
  const [cookedMinutesAgo, setCookedMinutesAgo] = useState<number>(60);
  const [hasCookedTime, setHasCookedTime] = useState<boolean>(true);
  const [storageMethod, setStorageMethod] = useState<StorageMethod>('covered');
  const [startTempC, setStartTempC] = useState<number>(80);
  const [allergens, setAllergens] = useState<string[]>(['Gluten']);
  const [pickupStart, setPickupStart] = useState<string>('21:30');
  const [pickupEnd, setPickupEnd] = useState<string>('22:15');
  const [submitError, setSubmitError] = useState<string>('');

  const expectedBatchesInArea = useMemo(
    () =>
      state.batches.filter(
        (b) => b.areaId === state.activeAreaId && b.stage === 'Expected',
      ),
    [state.batches, state.activeAreaId],
  );

  const restaurantBatches = useMemo(() => {
    return state.batches.filter((b) => {
      if (b.areaId !== state.activeAreaId) return false;
      if (b.stage === 'Expired') return false;
      if (batchScope === 'this-kitchen' && activeRest) {
        return b.restaurantId === activeRest.id;
      }
      return true;
    });
  }, [state.batches, state.activeAreaId, activeRest, batchScope]);

  const confirmedCount = useMemo(
    () =>
      state.batches.filter(
        (b) => b.areaId === state.activeAreaId && b.stage !== 'Expected' && b.stage !== 'Expired',
      ).length,
    [state.batches, state.activeAreaId],
  );

  // Real-time safety preview (strictly from time, temperature & storage — NEVER from photo)
  const safetyPreview = useMemo(() => {
    return computeSpoilage({
      foodCategory,
      startTempC,
      roomTempC: 27,
      humidity: 61,
      covered: storageMethod !== 'uncovered',
      elapsedMinutes: cookedMinutesAgo,
    });
  }, [foodCategory, startTempC, storageMethod, cookedMinutesAgo]);

  const handleStepASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRest || !stepADish.trim()) return;
    addExpectedSurplus({
      restaurantId: activeRest.id,
      dishSummary: stepADish.trim(),
      diet: stepADiet,
      expectedServings: Math.max(1, stepAServings),
      foodCategory: stepACategory,
    });
  };

  const runGeminiPhotoAnalysis = async (base64Data: string, mimeType: string) => {
    setAnalyzing(true);
    setGeminiError('');
    try {
      const res = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType,
          notes: `Restaurant: ${activeRest?.name ?? 'Bengaluru Kitchen'}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGeminiError(
          data.error ||
            'Gemini photo analysis could not complete. You can edit and submit all batch details manually below.',
        );
        return;
      }
      const analysis = data as GeminiPhotoAnalysis;
      setGeminiResult(analysis);
      setDishSummary(analysis.dishes.join(', '));
      setDiet(analysis.dietGuess);
      setConfirmedServings(analysis.estimatedServings);
    } catch {
      setGeminiError(
        'Network error reaching photo analysis service. Manual entry below remains fully available.',
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      setPhotoPreview(dataUrl);
      runGeminiPhotoAnalysis(dataUrl, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleTryDemoPhoto = async () => {
    setPhotoPreview(SAMPLE_KITCHEN_IMAGE);
    try {
      const { base64, mimeType } = await urlToBase64(SAMPLE_KITCHEN_IMAGE);
      await runGeminiPhotoAnalysis(base64, mimeType);
    } catch {
      setGeminiError('Could not read sample photo. You may enter batch details manually below.');
    }
  };

  const handleSelectExpectedToConfirm = (batchId: string) => {
    setUpgradeExpectedId(batchId);
    setActiveStep('stepB');
    const found = state.batches.find((b) => b.id === batchId);
    if (found) {
      setSelectedRestId(found.restaurantId);
      setDishSummary(found.dishSummary);
      setDiet(found.diet);
      setFoodCategory(found.foodCategory);
      setConfirmedServings(found.expectedServings);
      setAllergens(found.allergens);
    }
  };

  const toggleAllergen = (item: string) => {
    setAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item],
    );
  };

  const handleConfirmBatch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!activeRest) return;
    if (!hasCookedTime) {
      setSubmitError('Cooked time is mandatory. Please confirm when this batch was cooked.');
      return;
    }
    if (safetyPreview.status === 'DO_NOT_SERVE') {
      setSubmitError(t.restaurant.blockRedWarning);
      return;
    }

    const cookedAtIso = new Date(referenceTimeMs - cookedMinutesAgo * 60000).toISOString();
    const res = confirmClosingBatch({
      existingBatchId: upgradeExpectedId || undefined,
      restaurantId: activeRest.id,
      dishSummary: dishSummary.trim(),
      dishes: dishSummary.split(',').map((s) => s.trim()).filter(Boolean),
      foodCategory,
      diet,
      allergens,
      confirmedServings: Math.max(1, confirmedServings),
      cookedAt: cookedAtIso,
      startTempC,
      roomTempC: 27,
      humidity: 61,
      storageMethod,
      pickupWindowStart: pickupStart,
      pickupWindowEnd: pickupEnd,
      photoDataUrl: photoPreview || undefined,
      geminiAnalysis: geminiResult ?? undefined,
    });

    if (!res.ok) {
      setSubmitError(res.error || 'Could not confirm batch.');
    } else {
      setUpgradeExpectedId('');
      setGeminiResult(null);
      setPhotoPreview('');
    }
  };

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Documentary Kitchen Banner (Compact horizontal card on mobile, split card on desktop) */}
      <div className="editorial-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="hidden md:block md:col-span-4 relative min-h-[150px]">
            <img
              src={SAMPLE_KITCHEN_IMAGE}
              alt="Freshly cooked South Indian surplus trays ready for evening rescue in Bengaluru"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-8 p-3.5 md:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={SAMPLE_KITCHEN_IMAGE}
                  alt="Surplus food trays"
                  referrerPolicy="no-referrer"
                  className="md:hidden w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#66756D] truncate">
                    {activeRest?.neighbourhood} · Closes {activeRest?.closingTime ?? '22:00'}
                  </div>
                  <h2 className="font-display text-base md:text-xl font-bold text-[#154334] leading-tight">
                    {t.restaurant.heading}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#4B5D54] shrink-0">
                <span>
                  Conf <strong className="text-[#154334]">{confirmedCount}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Exp <strong className="text-[#C86D0B]">{expectedBatchesInArea.length}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EFEAE0]">
              <select
                id="rest-picker"
                aria-label="Active Kitchen"
                value={activeRest?.id ?? ''}
                onChange={(e) => setSelectedRestId(e.target.value)}
                className="w-full sm:w-auto min-h-[38px] md:min-h-[40px] px-2.5 py-1 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs md:text-sm font-medium text-[#17231D]"
              >
                {areaRestaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.neighbourhood}
                  </option>
                ))}
              </select>

              {/* Clean Step Switcher */}
              <div className="grid grid-cols-2 sm:inline-flex items-center p-0.5 bg-[#F3EFE6] rounded-lg border border-[#E5DFD2]">
                <button
                  type="button"
                  onClick={() => setActiveStep('stepA')}
                  className={`min-h-[34px] px-2.5 md:px-3 rounded-md text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeStep === 'stepA'
                      ? 'bg-white text-[#154334] shadow-xs'
                      : 'text-[#4C5D54] hover:text-[#154334]'
                  }`}
                >
                  Step A ({expectedBatchesInArea.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep('stepB')}
                  className={`min-h-[34px] px-2.5 md:px-3 rounded-md text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeStep === 'stepB'
                      ? 'bg-white text-[#154334] shadow-xs'
                      : 'text-[#4C5D54] hover:text-[#154334]'
                  }`}
                >
                  Step B · Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Clean 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 md:gap-5 items-start">
        {/* Left 7 cols: Active Step Form */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {activeStep === 'stepA' ? (
              <motion.form
                key="stepA"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleStepASubmit}
                className="editorial-card p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EFEAE0]">
                  <div>
                    <div className="text-xs font-semibold text-[#C86D0B]">
                      2–3 hours before closing · {activeRest?.closingTime ?? '22:00'}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#17231D] mt-0.5">
                      {t.restaurant.stepATitle}
                    </h3>
                    <p className="text-xs text-[#4C5D54] mt-1">{t.restaurant.stepADesc}</p>
                  </div>
                  <Clock className="w-5 h-5 text-[#E68A12] shrink-0" />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                      Expected Dish Summary
                    </label>
                    <input
                      type="text"
                      required
                      value={stepADish}
                      onChange={(e) => setStepADish(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                      placeholder="e.g., Steamed Rice, Dal Sambar, Veg Palya"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                        Veg / Non-Veg
                      </label>
                      <select
                        value={stepADiet}
                        onChange={(e) => setStepADiet(e.target.value as DietType)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                      >
                        <option value="veg">Veg</option>
                        <option value="non-veg">Non-Veg</option>
                        <option value="mixed">Mixed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                        Estimated People Served
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={400}
                        value={stepAServings}
                        onChange={(e) => setStepAServings(Number(e.target.value))}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                      Food Category
                    </label>
                    <select
                      value={stepACategory}
                      onChange={(e) => setStepACategory(e.target.value as FoodCategory)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    >
                      {FOOD_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#E68A12] hover:bg-[#C86D0B] text-white text-sm font-semibold transition-colors"
                  >
                    Flag Expected Surplus in Area Pool
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStep('stepB')}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#D8D1C2] text-[#154334] hover:bg-[#F2F7F5] text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Go to Step B</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Pending Expected Batches Ready to Confirm */}
                {expectedBatchesInArea.length > 0 && (
                  <div className="pt-4 border-t border-[#EFEAE0] space-y-2.5">
                    <div className="text-xs font-semibold text-[#4C5D54]">
                      Expected batches awaiting closing confirmation ({expectedBatchesInArea.length})
                    </div>
                    <div className="space-y-2">
                      {expectedBatchesInArea.map((eb) => (
                        <button
                          key={eb.id}
                          type="button"
                          onClick={() => handleSelectExpectedToConfirm(eb.id)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#E5DFD2] hover:border-[#154334] hover:bg-[#F2F7F5] text-xs transition-colors flex items-center justify-between gap-3"
                        >
                          <span className="truncate font-medium text-[#17231D]">
                            <span className="font-mono font-bold text-[#154334]">{eb.id}</span> ·{' '}
                            {eb.restaurantName} · {eb.dishSummary}
                          </span>
                          <span className="font-semibold text-[#C86D0B] shrink-0 inline-flex items-center gap-1">
                            Confirm ~{eb.expectedServings}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.form>
            ) : (
              <motion.form
                key="stepB"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleConfirmBatch}
                className="editorial-card p-6 space-y-5"
              >
                <div className="pb-4 border-b border-[#EFEAE0]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#154334]">
                      {t.restaurant.stepBTitle}
                    </h3>
                    {upgradeExpectedId && (
                      <button
                        type="button"
                        onClick={() => setUpgradeExpectedId('')}
                        className="text-xs font-semibold text-[#C86D0B] underline"
                      >
                        Confirming {upgradeExpectedId} (Clear)
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#4C5D54] mt-1">{t.restaurant.stepBDesc}</p>
                </div>

                {/* Photo Capture + Gemini Multimodal Analysis */}
                <div className="bg-[#FAF8F3] border border-[#E8E2D6] rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="min-h-[44px] px-4 py-2 rounded-xl bg-[#154334] hover:bg-[#0E3125] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                      <Camera className="w-4 h-4" />
                      <span>Upload / Take Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleTryDemoPhoto}
                      disabled={analyzing}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[#154334] text-[#154334] hover:bg-[#E6F0EC] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap disabled:opacity-60"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>{t.restaurant.tryDemoPhoto}</span>
                    </button>

                    {analyzing && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#154334]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Analyzing with Gemini...</span>
                      </span>
                    )}
                  </div>

                  {photoPreview && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 pt-1 items-start">
                      <div className="sm:col-span-4">
                        <img
                          src={photoPreview}
                          alt="Uploaded surplus food tray"
                          referrerPolicy="no-referrer"
                          className="w-full h-32 object-cover rounded-lg border border-[#E5DFD2]"
                        />
                      </div>
                      <div className="sm:col-span-8 space-y-1.5 text-xs">
                        {geminiResult && (
                          <div className="bg-white border border-[#E5DFD2] rounded-lg p-3 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#154334] inline-flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 text-[#E68A12]" />
                                Gemini Visual Estimate (Review &amp; edit below)
                              </span>
                              <span className="font-mono text-[#4C5D54] tabular-nums shrink-0">
                                {geminiResult.confidence}% confidence
                              </span>
                            </div>
                            <p className="text-[#17231D]">
                              Dishes: <strong>{geminiResult.dishes.join(', ')}</strong> · Guess:{' '}
                              <strong>{geminiResult.dietGuess}</strong> · Est.{' '}
                              <strong className="font-mono">{geminiResult.estimatedServings}</strong>{' '}
                              servings
                            </p>
                            {geminiResult.visibleConcerns.length > 0 && (
                              <p className="text-[#B45309]">
                                Visible notes: {geminiResult.visibleConcerns.join('; ')}
                              </p>
                            )}
                            <p className="text-[11px] text-[#66756D]">
                              {geminiResult.safetyDisclaimer}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {geminiError && (
                    <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 text-xs text-[#991B1B] flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <strong>Photo AI unavailable:</strong> {geminiError} Fill in the fields below
                        manually to list your batch.
                      </div>
                    </div>
                  )}
                </div>

                {/* Restaurant Must Review & Confirm Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Confirmed Dishes (Review &amp; Edit)
                    </label>
                    <input
                      type="text"
                      required
                      value={dishSummary}
                      onChange={(e) => setDishSummary(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Final Servings
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      required
                      value={confirmedServings}
                      onChange={(e) => setConfirmedServings(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Diet Classification
                    </label>
                    <select
                      value={diet}
                      onChange={(e) => setDiet(e.target.value as DietType)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="non-veg">Non-Vegetarian</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Cooked How Long Ago? (Mandatory)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={5}
                        max={480}
                        required
                        value={cookedMinutesAgo}
                        onChange={(e) => {
                          setCookedMinutesAgo(Number(e.target.value));
                          setHasCookedTime(true);
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                      />
                      <span className="text-xs text-[#4C5D54] shrink-0">min ago</span>
                    </div>
                    <div className="flex flex-wrap gap-2.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => setCookedMinutesAgo(45)}
                        className="text-[11px] font-medium text-[#154334] hover:underline"
                      >
                        45m (Safe)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCookedMinutesAgo(160)}
                        className="text-[11px] font-medium text-[#B45309] hover:underline"
                      >
                        160m (Use Now)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCookedMinutesAgo(290)}
                        className="text-[11px] font-medium text-[#B91C1C] hover:underline"
                      >
                        290m (Test Red Block)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Storage Method &amp; Start Temp
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={storageMethod}
                        onChange={(e) => setStorageMethod(e.target.value as StorageMethod)}
                        className="min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
                      >
                        <option value="covered">Covered Vessel</option>
                        <option value="insulated-hotbox">Insulated Hot-Box</option>
                        <option value="uncovered">Uncovered</option>
                      </select>
                      <div className="relative">
                        <input
                          type="number"
                          min={40}
                          max={98}
                          value={startTempC}
                          onChange={(e) => setStartTempC(Number(e.target.value))}
                          className="w-full min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                        />
                        <span className="absolute right-2.5 top-3 text-xs text-[#66756D]">°C</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Food Type (Cooling Profile)
                    </label>
                    <select
                      value={foodCategory}
                      onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
                    >
                      {FOOD_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Pickup Window
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="time"
                        value={pickupStart}
                        onChange={(e) => setPickupStart(e.target.value)}
                        className="min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-mono"
                      />
                      <input
                        type="time"
                        value={pickupEnd}
                        onChange={(e) => setPickupEnd(e.target.value)}
                        className="min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="text-xs font-semibold text-[#4C5D54] mb-1.5">
                      Allergens Present
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {ALLERGEN_OPTIONS.map((item) => {
                        const active = allergens.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleAllergen(item)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-[#154334] text-white border-[#154334]'
                                : 'bg-[#FAF8F3] text-[#4C5D54] border-[#D8D1C2] hover:border-[#154334]'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Time-Temperature Safety Gate */}
                <div
                  className={`rounded-xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                    safetyPreview.status === 'DO_NOT_SERVE'
                      ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                      : safetyPreview.status === 'USE_NOW'
                        ? 'bg-[#FFFBEB] border-[#FCD34D]'
                        : 'bg-[#F2F7F5] border-[#B7D7C8]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusIndicator status={safetyPreview.status} />
                      <span className="text-xs font-mono text-[#17231D] tabular-nums">
                        {safetyPreview.tempC}°C · Danger clock {safetyPreview.dangerMinutes}m · Safe
                        left {safetyPreview.safeTimeLeftMinutes}m
                      </span>
                    </div>
                    <p className="text-xs text-[#4C5D54]">{safetyPreview.statusReason}</p>
                  </div>
                </div>

                {submitError && (
                  <div className="rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C] flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={safetyPreview.status === 'DO_NOT_SERVE'}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#154334] hover:bg-[#0E3125] disabled:bg-[#B91C1C]/40 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle2 className="w-4.5 h-4.5" />
                  <span>
                    {safetyPreview.status === 'DO_NOT_SERVE'
                      ? 'Blocked — Red Batch Cannot Be Listed'
                      : t.restaurant.listBatch}
                  </span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Right 5 cols: Live Batches & Scannable QR Labels */}
        <div className="lg:col-span-5 editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
            <div>
              <h3 className="font-display text-base font-bold text-[#17231D]">
                Listed Batches &amp; QR Codes
              </h3>
              <p className="text-xs text-[#4C5D54]">
                Each batch has a QR label and live 3D Food Twin.
              </p>
            </div>
            <div className="flex items-center p-0.5 bg-[#F3EFE6] rounded-lg text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setBatchScope('all-area')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  batchScope === 'all-area' ? 'bg-white text-[#154334] shadow-xs' : 'text-[#4C5D54]'
                }`}
              >
                Area
              </button>
              <button
                type="button"
                onClick={() => setBatchScope('this-kitchen')}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  batchScope === 'this-kitchen'
                    ? 'bg-white text-[#154334] shadow-xs'
                    : 'text-[#4C5D54]'
                }`}
              >
                Kitchen
              </button>
            </div>
          </div>

          {restaurantBatches.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#66756D]">
              No active batches listed for this filter yet.
            </div>
          ) : (
            <div className="divide-y divide-[#EFEAE0] max-h-[760px] overflow-y-auto pr-1">
              {restaurantBatches.map((batch) => {
                const sp = evaluateBatchSpoilage(batch, referenceTimeMs);
                const servingsCount =
                  batch.stage === 'Expected' ? batch.expectedServings : batch.confirmedServings;
                const remaining = Math.max(0, batch.confirmedServings - batch.allocatedServings);
                return (
                  <div key={batch.id} className="py-3.5 space-y-2.5">
                    <div className="flex items-start gap-3">
                      <QrCodeBox value={batch.id} size={58} label={batch.id} />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#66756D]">
                          <span className="font-mono font-bold text-[#154334]">{batch.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#17231D]">{batch.stage}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {batch.diet === 'veg'
                              ? 'Veg'
                              : batch.diet === 'non-veg'
                                ? 'Non-Veg'
                                : 'Mixed'}
                          </span>
                          {batch.isDemoData && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{t.demoDataLabel}</span>
                            </>
                          )}
                        </div>
                        <h4 className="font-display font-semibold text-sm text-[#17231D] leading-snug">
                          {batch.restaurantName} — {batch.dishSummary}
                        </h4>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5D54] tabular-nums">
                          <span>
                            <strong className="font-mono text-[#17231D]">{servingsCount}</strong>{' '}
                            {batch.stage === 'Expected' ? 'expected' : 'serv'}
                            {batch.stage !== 'Expected' && ` (${remaining} free)`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{sp.tempC}°C</span>
                          <span aria-hidden="true">·</span>
                          <span>{sp.safeTimeLeftMinutes}m left</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-[70px]">
                      <StatusIndicator status={sp.status} compact />
                      <div className="flex items-center gap-2">
                        {batch.stage === 'Expected' && (
                          <button
                            type="button"
                            onClick={() => handleSelectExpectedToConfirm(batch.id)}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#78350F] text-[11px] font-semibold transition-colors whitespace-nowrap"
                          >
                            Confirm Step B
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            openBatchTwin(batch.id);
                            onOpenTwin(batch.id);
                          }}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#154334] text-[#154334] hover:bg-[#E6F0EC] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <Box className="w-3.5 h-3.5" />
                          <span>3D Twin</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
