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
import {
  TRANSLATIONS,
  localizeAllergen,
  localizeDiet,
  localizeFoodCategory,
  localizeStage,
} from '../i18n/translations';
import { computeSpoilage, evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';
import { ThaliTwinVignette } from './Illustrations';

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
    setActiveRestaurantId,
    addExpectedSurplus,
    confirmClosingBatch,
    openBatchTwin,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const areaRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.areaId === state.activeAreaId),
    [state.restaurants, state.activeAreaId],
  );

  const activeRest =
    areaRestaurants.find((r) => r.id === state.activeRestaurantId) ?? areaRestaurants[0];

  const [activeStep, setActiveStep] = useState<'stepA' | 'stepB'>('stepB');

  // Step A state (2-3 hrs before closing)
  const [stepADish, setStepADish] = useState<string>(
    'Steamed Rice, Sambar, Beans Palya & Roti',
  );
  const [stepADiet, setStepADiet] = useState<DietType>('veg');
  const [stepAServings, setStepAServings] = useState<string>('35');
  const [stepACategory, setStepACategory] = useState<FoodCategory>(
    'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  );

  // Step B state (At closing confirmation + Gemini photo analysis)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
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
  const [confirmedServings, setConfirmedServings] = useState<string>('30');
  const [cookedMinutesAgo, setCookedMinutesAgo] = useState<string>('60');
  const [hasCookedTime, setHasCookedTime] = useState<boolean>(true);
  const [storageMethod, setStorageMethod] = useState<StorageMethod>('covered');
  const [startTempC, setStartTempC] = useState<string>('80');
  const [allergens, setAllergens] = useState<string[]>(['Gluten']);
  const [pickupStart, setPickupStart] = useState<string>('21:30');
  const [pickupEnd, setPickupEnd] = useState<string>('22:15');
  const [submitError, setSubmitError] = useState<string>('');
  const [lastConfirmedNotice, setLastConfirmedNotice] = useState<{
    batchId: string;
    servings: number;
    driverName: string;
  } | null>(null);

  const expectedBatchesForKitchen = useMemo(
    () =>
      state.batches.filter(
        (b) =>
          activeRest &&
          b.restaurantId === activeRest.id &&
          b.stage === 'Expected',
      ),
    [state.batches, activeRest],
  );

  const restaurantBatches = useMemo(() => {
    if (!activeRest) return [];
    return state.batches.filter(
      (b) => b.restaurantId === activeRest.id && b.stage !== 'Expired',
    );
  }, [state.batches, activeRest]);

  const confirmedCount = useMemo(
    () =>
      restaurantBatches.filter(
        (b) => b.stage !== 'Expected' && b.stage !== 'Expired',
      ).length,
    [restaurantBatches],
  );

  const parsedCookedMins =
    cookedMinutesAgo.trim() !== '' ? Math.max(0, Number(cookedMinutesAgo)) : 30;
  const parsedStartTemp =
    startTempC.trim() !== '' ? Math.max(30, Number(startTempC)) : 80;

  // Real-time safety preview (strictly from time, temperature & storage — NEVER from photo)
  const safetyPreview = useMemo(() => {
    return computeSpoilage({
      foodCategory,
      startTempC: parsedStartTemp,
      roomTempC: 27,
      humidity: 61,
      covered: storageMethod !== 'uncovered',
      elapsedMinutes: parsedCookedMins,
    });
  }, [foodCategory, parsedStartTemp, storageMethod, parsedCookedMins]);

  const handleStepASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRest || !stepADish.trim()) return;
    const servingsNum = Math.max(1, Number(stepAServings) || 1);
    const created = addExpectedSurplus({
      restaurantId: activeRest.id,
      dishSummary: stepADish.trim(),
      diet: stepADiet,
      expectedServings: servingsNum,
      foodCategory: stepACategory,
    });
    if (created) {
      setStepADish('');
      setStepAServings('');
      setStepADiet('veg');
      setStepACategory('South Indian Thali (Rice, Dal, Sabzi, Roti)');
    }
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
      setConfirmedServings(String(analysis.estimatedServings));
      if (!cookedMinutesAgo) {
        setCookedMinutesAgo('45');
        setHasCookedTime(true);
      }
      if (!startTempC) setStartTempC('80');
      if (!pickupStart) setPickupStart('21:30');
      if (!pickupEnd) setPickupEnd('22:15');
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
    setLastConfirmedNotice(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      setPhotoPreview(dataUrl);
      runGeminiPhotoAnalysis(dataUrl, file.type || 'image/jpeg');
    };
    reader.readAsDataURL(file);
  };

  const handleTryDemoPhoto = async () => {
    setLastConfirmedNotice(null);
    setPhotoPreview(SAMPLE_KITCHEN_IMAGE);
    if (!cookedMinutesAgo) {
      setCookedMinutesAgo('45');
      setHasCookedTime(true);
    }
    if (!startTempC) setStartTempC('80');
    if (!pickupStart) setPickupStart('21:30');
    if (!pickupEnd) setPickupEnd('22:15');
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
    setLastConfirmedNotice(null);
    const found = state.batches.find((b) => b.id === batchId);
    if (found) {
      setActiveRestaurantId(found.restaurantId);
      setDishSummary(found.dishSummary);
      setDiet(found.diet);
      setFoodCategory(found.foodCategory);
      setConfirmedServings(String(found.expectedServings));
      setAllergens(found.allergens);
      if (!cookedMinutesAgo) {
        setCookedMinutesAgo('45');
        setHasCookedTime(true);
      }
      if (!startTempC) setStartTempC('80');
      if (!pickupStart) setPickupStart(found.pickupWindowStart || '21:30');
      if (!pickupEnd) setPickupEnd(found.pickupWindowEnd || '22:15');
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
    if (!dishSummary.trim() || !confirmedServings.trim()) {
      setSubmitError('Please enter dish details and servings before confirming.');
      return;
    }
    if (!hasCookedTime || !cookedMinutesAgo.trim()) {
      setSubmitError('Cooked time is mandatory. Please confirm when this batch was cooked.');
      return;
    }
    if (safetyPreview.status === 'DO_NOT_SERVE') {
      setSubmitError(t.restaurant.blockRedWarning);
      return;
    }

    const servingsCount = Math.max(1, Number(confirmedServings) || 1);
    const cookedAgoNum = Math.max(1, Number(cookedMinutesAgo) || 30);
    const startTempNum = Math.max(30, Number(startTempC) || 80);

    const cookedAtIso = new Date(referenceTimeMs - cookedAgoNum * 60000).toISOString();
    const res = confirmClosingBatch({
      existingBatchId: upgradeExpectedId || undefined,
      restaurantId: activeRest.id,
      dishSummary: dishSummary.trim(),
      dishes: dishSummary.split(',').map((s) => s.trim()).filter(Boolean),
      foodCategory,
      diet,
      allergens,
      confirmedServings: servingsCount,
      cookedAt: cookedAtIso,
      startTempC: startTempNum,
      roomTempC: 27,
      humidity: 61,
      storageMethod,
      pickupWindowStart: pickupStart || '21:30',
      pickupWindowEnd: pickupEnd || activeRest.closingTime || '22:15',
      photoDataUrl: photoPreview || undefined,
      geminiAnalysis: geminiResult ?? undefined,
    });

    if (!res.ok) {
      setSubmitError(res.error || 'Could not confirm batch.');
    } else {
      setLastConfirmedNotice({
        batchId: res.batch?.id ?? 'Batch',
        servings: servingsCount,
        driverName: res.driverName ?? 'Delivery Partner',
      });
      // Completely clear all form values after confirmation
      setUpgradeExpectedId('');
      setGeminiResult(null);
      setGeminiError('');
      setPhotoPreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setDishSummary('');
      setConfirmedServings('');
      setDiet('veg');
      setFoodCategory('South Indian Thali (Rice, Dal, Sabzi, Roti)');
      setCookedMinutesAgo('');
      setHasCookedTime(false);
      setStorageMethod('covered');
      setStartTempC('');
      setAllergens([]);
      setPickupStart('');
      setPickupEnd('');
      setSubmitError('');
    }
  };

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Light Architectural Kitchen Banner */}
      <div className="editorial-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="hidden md:flex md:col-span-4 bg-[#FCF2EC] border-r border-[#F3E2D8] items-center justify-center p-4">
            <ThaliTwinVignette className="max-w-[200px]" />
          </div>
          <div className="md:col-span-8 p-3.5 md:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-[#6B7280] truncate">
                  {activeRest?.neighbourhood} · {t.common.closes} {activeRest?.closingTime ?? '22:00'}
                </div>
                <h2 className="font-display text-base md:text-xl font-bold text-[#2A2F38] leading-tight">
                  {t.restaurant.heading}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#4A5260] shrink-0">
                <span>
                  {t.common.confirmed} <strong className="text-[#139A78]">{confirmedCount}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.common.expected} <strong className="text-[#EA6C53]">{expectedBatchesForKitchen.length}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[#EAE6DD]">
              <select
                id="rest-picker"
                aria-label="Active Kitchen"
                value={activeRest?.id ?? ''}
                onChange={(e) => setActiveRestaurantId(e.target.value)}
                className="w-full sm:w-auto min-h-[38px] md:min-h-[40px] px-2.5 py-1 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs md:text-sm font-medium text-[#2A2F38]"
              >
                {areaRestaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.neighbourhood}
                  </option>
                ))}
              </select>

              {/* Clean Step Switcher */}
              <div className="grid grid-cols-2 sm:inline-flex items-center p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
                <button
                  type="button"
                  onClick={() => setActiveStep('stepA')}
                  className={`min-h-[34px] px-2.5 md:px-3 rounded-md text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeStep === 'stepA'
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  A ({expectedBatchesForKitchen.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep('stepB')}
                  className={`min-h-[34px] px-2.5 md:px-3 rounded-md text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeStep === 'stepB'
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  B · {t.common.confirmed}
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
                      {t.common.closes} {activeRest?.closingTime ?? '22:00'}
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
                      {t.restaurant.expectedDishLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={stepADish}
                      placeholder={t.restaurant.stepADishPlaceholder}
                      onChange={(e) => setStepADish(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                        {t.restaurant.dietLabel}
                      </label>
                      <select
                        value={stepADiet}
                        onChange={(e) => setStepADiet(e.target.value as DietType)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                      >
                        <option value="veg">{localizeDiet('veg', state.language)}</option>
                        <option value="non-veg">{localizeDiet('non-veg', state.language)}</option>
                        <option value="mixed">{localizeDiet('mixed', state.language)}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                        {t.restaurant.estPeopleLabel}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={400}
                        required
                        value={stepAServings}
                        placeholder="35"
                        onChange={(e) => setStepAServings(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1.5">
                      {t.restaurant.foodCategoryLabel}
                    </label>
                    <select
                      value={stepACategory}
                      onChange={(e) => setStepACategory(e.target.value as FoodCategory)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    >
                      {FOOD_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {localizeFoodCategory(c, state.language)}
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
                    {t.restaurant.flagExpectedBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStep('stepB')}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#D8D1C2] text-[#154334] hover:bg-[#F2F7F5] text-sm font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>{t.restaurant.goToStepB}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Pending Expected Batches Ready to Confirm */}
                {expectedBatchesForKitchen.length > 0 && (
                  <div className="pt-4 border-t border-[#EFEAE0] space-y-2.5">
                    <div className="text-xs font-semibold text-[#4C5D54]">
                      {t.restaurant.pendingExpectedTitle} ({expectedBatchesForKitchen.length})
                    </div>
                    <div className="space-y-2">
                      {expectedBatchesForKitchen.map((eb) => (
                        <button
                          key={eb.id}
                          type="button"
                          onClick={() => handleSelectExpectedToConfirm(eb.id)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#E5DFD2] hover:border-[#154334] hover:bg-[#F2F7F5] text-xs transition-colors flex items-center justify-between gap-3"
                        >
                          <span className="truncate font-medium text-[#17231D]">
                            <span className="font-mono font-bold text-[#154334]">{eb.id}</span> ·{' '}
                            {eb.dishSummary}
                          </span>
                          <span className="font-semibold text-[#C86D0B] shrink-0 inline-flex items-center gap-1">
                            {t.restaurant.confirmStepB} ~{eb.expectedServings}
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

                {lastConfirmedNotice && (
                  <div className="rounded-xl bg-[#EFF7F4] border border-[#1BBF96]/40 p-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="w-4.5 h-4.5 text-[#139A78] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <div className="font-bold text-[#154334]">
                          {lastConfirmedNotice.batchId} · {t.restaurant.confirmationBannerTitle}
                        </div>
                        <div className="text-[#4C5D54]">
                          {lastConfirmedNotice.servings} {t.common.servings} ·{' '}
                          {t.restaurant.confirmationBannerPool} ·{' '}
                          {t.restaurant.confirmationBannerDriver}:{' '}
                          <strong className="text-[#17231D]">
                            {lastConfirmedNotice.driverName}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLastConfirmedNotice(null)}
                      className="text-[11px] font-semibold text-[#4C5D54] hover:text-[#17231D] shrink-0"
                    >
                      {t.common.clear}
                    </button>
                  </div>
                )}

                {/* Photo Capture + Gemini Multimodal Analysis */}
                <div className="bg-[#FAF8F3] border border-[#E8E2D6] rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="min-h-[44px] px-4 py-2 rounded-xl bg-[#154334] hover:bg-[#0E3125] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                      <Camera className="w-4 h-4" />
                      <span>{t.restaurant.uploadPhoto}</span>
                      <input
                        ref={fileInputRef}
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
                        <span>{t.restaurant.analyzingGemini}</span>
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
                      {t.restaurant.confirmedDishesLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={dishSummary}
                      placeholder={t.restaurant.dishPlaceholder}
                      onChange={(e) => {
                        setDishSummary(e.target.value);
                        if (lastConfirmedNotice) setLastConfirmedNotice(null);
                      }}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.finalServingsLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      required
                      value={confirmedServings}
                      placeholder="30"
                      onChange={(e) => setConfirmedServings(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.dietClassLabel}
                    </label>
                    <select
                      value={diet}
                      onChange={(e) => setDiet(e.target.value as DietType)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                    >
                      <option value="veg">{localizeDiet('veg', state.language)}</option>
                      <option value="non-veg">{localizeDiet('non-veg', state.language)}</option>
                      <option value="mixed">{localizeDiet('mixed', state.language)}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.cookedAgoLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={480}
                        required
                        value={cookedMinutesAgo}
                        placeholder="45"
                        onChange={(e) => {
                          setCookedMinutesAgo(e.target.value);
                          setHasCookedTime(e.target.value.trim() !== '');
                        }}
                        className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                      />
                      <span className="text-xs text-[#4C5D54] shrink-0">{t.restaurant.minAgo}</span>
                    </div>
                    <div className="flex flex-wrap gap-2.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCookedMinutesAgo('45');
                          setHasCookedTime(true);
                        }}
                        className="text-[11px] font-medium text-[#154334] hover:underline"
                      >
                        45m ({t.status.SAFE})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCookedMinutesAgo('160');
                          setHasCookedTime(true);
                        }}
                        className="text-[11px] font-medium text-[#B45309] hover:underline"
                      >
                        160m ({t.status.USE_NOW})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCookedMinutesAgo('290');
                          setHasCookedTime(true);
                        }}
                        className="text-[11px] font-medium text-[#B91C1C] hover:underline"
                      >
                        290m ({t.status.DO_NOT_SERVE})
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.storageAndTempLabel}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={storageMethod}
                        onChange={(e) => setStorageMethod(e.target.value as StorageMethod)}
                        className="min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
                      >
                        <option value="covered">{t.restaurant.coveredVessel}</option>
                        <option value="insulated-hotbox">{t.restaurant.insulatedHotbox}</option>
                        <option value="uncovered">{t.restaurant.uncovered}</option>
                      </select>
                      <div className="relative">
                        <input
                          type="number"
                          min={40}
                          max={98}
                          value={startTempC}
                          placeholder="80"
                          onChange={(e) => setStartTempC(e.target.value)}
                          className="w-full min-h-[44px] px-2.5 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
                        />
                        <span className="absolute right-2.5 top-3 text-xs text-[#66756D]">°C</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.coolingProfileLabel}
                    </label>
                    <select
                      value={foodCategory}
                      onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
                    >
                      {FOOD_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {localizeFoodCategory(c, state.language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.restaurant.pickupWindowLabel}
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
                      {t.restaurant.allergensPresentLabel}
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
                            {localizeAllergen(item, state.language)}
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
                        {safetyPreview.tempC}°C · {t.common.dangerClock} {safetyPreview.dangerMinutes}m · {t.common.safeLeft} {safetyPreview.safeTimeLeftMinutes}m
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
                      ? t.restaurant.blockedRedBtn
                      : t.restaurant.listBatch}
                  </span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Right 5 cols: Your Kitchen's Listed Batches & Scannable QR Labels */}
        <div className="lg:col-span-5 editorial-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
            <div>
              <h3 className="font-display text-base font-bold text-[#17231D]">
                {t.restaurant.yourKitchenBatches}
              </h3>
              <p className="text-xs text-[#4C5D54]">
                {activeRest?.name} · {t.restaurant.scopedHint}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#139A78] tabular-nums">
              {restaurantBatches.length} {t.common.active}
            </span>
          </div>

          {restaurantBatches.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#66756D]">
              {t.restaurant.noBatchesYet}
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
                          <span className="font-semibold text-[#17231D]">
                            {localizeStage(batch.stage, state.language)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{localizeDiet(batch.diet, state.language)}</span>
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
                            {batch.stage === 'Expected' ? t.common.expected : t.common.servShort}
                            {batch.stage !== 'Expected' && ` (${remaining} ${t.common.free})`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{sp.tempC}°C</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.common.safeLeft} {sp.safeTimeLeftMinutes}m</span>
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
                            {t.restaurant.confirmStepB}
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
                          <span>{t.common.inspect3d}</span>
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
