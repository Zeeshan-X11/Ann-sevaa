import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Clock,
  FastForward,
  GitBranch,
  MapPin,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  Warehouse,
  Zap,
} from 'lucide-react';
import type { CentreDietNeed } from '../types';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { BENGALURU_AREAS } from '../store/dataAccess';
import {
  TRANSLATIONS,
  localizeAllergen,
  localizeAreaName,
  localizeCentreType,
  localizeDiet,
  localizeDietNeed,
  localizeRequestStatus,
  localizeStage,
} from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { isDietCompatible } from '../lib/matchingEngine';
import { StatusIndicator } from './StatusIndicator';

interface AreaPoolModuleProps {
  onOpenTwin: (batchId: string) => void;
  onOpenMap?: () => void;
}

type LedgerStageTab = 'ready' | 'transit' | 'expected' | 'expired';
type SafetyHorizonFilter = 'all' | 'over2h' | 'oneToTwo' | 'under1h';
type SortMode = 'safeAsc' | 'servingsDesc' | 'newest';

export const AreaPoolModule: React.FC<AreaPoolModuleProps> = ({
  onOpenTwin,
  onOpenMap,
}) => {
  const {
    state,
    referenceTimeMs,
    setActiveAreaId,
    openBatchTwin,
    runAutoMatching,
    adminOverrideMatch,
    advanceSimClock,
    startHubPoolSimulation,
    togglePauseHubPoolSim,
    submitCustomPoolRequest,
  } = useAnnaSeva();

  const t = TRANSLATIONS[state.language];
  const lang = state.language;

  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [horizonFilter, setHorizonFilter] = useState<SafetyHorizonFilter>('all');
  const [stageTab, setStageTab] = useState<LedgerStageTab>('ready');
  const [sortMode, setSortMode] = useState<SortMode>('safeAsc');
  const [mobileFlowSide, setMobileFlowSide] = useState<'inbound' | 'outbound'>('inbound');
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  const [reqKind, setReqKind] = useState<'ashram' | 'individual'>('ashram');
  const [reqExistingId, setReqExistingId] = useState<string>('custom');
  const [reqCustomName, setReqCustomName] = useState<string>('');
  const [reqServings, setReqServings] = useState<number>(45);
  const [reqDiet, setReqDiet] = useState<CentreDietNeed>('veg');

  const [overrideBatchId, setOverrideBatchId] = useState<string>('');
  const [overrideRequestId, setOverrideRequestId] = useState<string>('');
  const [overrideServings, setOverrideServings] = useState<number>(25);
  const [overrideReason, setOverrideReason] = useState<string>('Priority Hub Pool dispatch');
  const [overrideError, setOverrideError] = useState<string>('');

  const activeArea =
    BENGALURU_AREAS.find((a) => a.id === state.activeAreaId) ?? BENGALURU_AREAS[0];
  const activeHub =
    state.hubs.find((h) => h.areaId === state.activeAreaId) ?? state.hubs[0];
  const areaCentres = useMemo(
    () => state.centres.filter((c) => c.areaId === state.activeAreaId),
    [state.centres, state.activeAreaId],
  );

  const areaBatches = useMemo(
    () => state.batches.filter((b) => b.areaId === state.activeAreaId),
    [state.batches, state.activeAreaId],
  );

  const areaRequests = useMemo(
    () => state.requests.filter((r) => r.areaId === state.activeAreaId),
    [state.requests, state.activeAreaId],
  );

  const enrichedBatches = useMemo(
    () =>
      areaBatches.map((batch) => ({
        batch,
        spoilage: evaluateBatchSpoilage(batch, referenceTimeMs),
      })),
    [areaBatches, referenceTimeMs],
  );

  const poolReadyBatches = useMemo(
    () =>
      enrichedBatches.filter(
        ({ batch, spoilage }) =>
          (batch.stage === 'Confirmed' ||
            batch.stage === 'Matched' ||
            batch.stage === 'Picked up' ||
            batch.stage === 'At hub') &&
          spoilage.status !== 'DO_NOT_SERVE',
      ),
    [enrichedBatches],
  );

  const inTransitBatches = useMemo(
    () =>
      enrichedBatches.filter(
        ({ batch }) =>
          batch.stage === 'Picked up' ||
          batch.stage === 'At hub' ||
          batch.stage === 'Out for delivery' ||
          batch.stage === 'Delivered',
      ),
    [enrichedBatches],
  );

  const expectedBatches = useMemo(
    () =>
      enrichedBatches.filter(
        ({ batch, spoilage }) =>
          batch.stage === 'Expected' && spoilage.status !== 'DO_NOT_SERVE',
      ),
    [enrichedBatches],
  );

  const expiredBatches = useMemo(
    () =>
      enrichedBatches.filter(
        ({ batch, spoilage }) =>
          batch.stage === 'Expired' || spoilage.status === 'DO_NOT_SERVE',
      ),
    [enrichedBatches],
  );

  const confirmedTotal = poolReadyBatches.reduce(
    (s, { batch }) => s + batch.confirmedServings,
    0,
  );
  const allocatedTotal = poolReadyBatches.reduce(
    (s, { batch }) => s + batch.allocatedServings,
    0,
  );
  const unallocatedTotal = Math.max(0, confirmedTotal - allocatedTotal);
  const expectedTotal = expectedBatches.reduce(
    (s, { batch }) => s + batch.expectedServings,
    0,
  );

  const vegConfirmed = poolReadyBatches
    .filter(({ batch }) => batch.diet === 'veg')
    .reduce((s, { batch }) => s + batch.confirmedServings, 0);
  const nonVegConfirmed = poolReadyBatches
    .filter(({ batch }) => batch.diet !== 'veg')
    .reduce((s, { batch }) => s + batch.confirmedServings, 0);

  const activeRequests = useMemo(
    () => areaRequests.filter((r) => r.status !== 'Delivered'),
    [areaRequests],
  );
  const totalDemandNeeded = activeRequests.reduce(
    (s, r) => s + r.servingsNeeded,
    0,
  );
  const openDemandRemaining = activeRequests.reduce(
    (s, r) => s + Math.max(0, r.servingsNeeded - r.servingsAllocated),
    0,
  );
  const netBuffer = unallocatedTotal - openDemandRemaining;

  const safeBuckets = useMemo(() => {
    let over2h = 0;
    let oneToTwo = 0;
    let under1h = 0;
    poolReadyBatches.forEach(({ batch, spoilage }) => {
      if (spoilage.safeTimeLeftMinutes >= 120) over2h += batch.confirmedServings;
      else if (spoilage.safeTimeLeftMinutes >= 60) oneToTwo += batch.confirmedServings;
      else under1h += batch.confirmedServings;
    });
    return { over2h, oneToTwo, under1h };
  }, [poolReadyBatches]);

  const hubCapacity = activeHub?.capacityServings ?? 450;
  const hubUtilizationPct = Math.min(
    100,
    Math.round((confirmedTotal / Math.max(1, hubCapacity)) * 100),
  );
  const allocationRatePct =
    confirmedTotal > 0 ? Math.round((allocatedTotal / confirmedTotal) * 100) : 0;

  const flowSupplyNodes = useMemo(() => {
    return poolReadyBatches
      .filter(({ batch }) =>
        dietFilter === 'all'
          ? true
          : dietFilter === 'veg'
            ? batch.diet === 'veg'
            : batch.diet !== 'veg',
      )
      .filter(({ spoilage }) => {
        if (horizonFilter === 'over2h') return spoilage.safeTimeLeftMinutes >= 120;
        if (horizonFilter === 'oneToTwo')
          return spoilage.safeTimeLeftMinutes >= 60 && spoilage.safeTimeLeftMinutes < 120;
        if (horizonFilter === 'under1h') return spoilage.safeTimeLeftMinutes < 60;
        return true;
      })
      .slice(0, 8);
  }, [poolReadyBatches, dietFilter, horizonFilter]);

  const flowDemandNodes = useMemo(() => {
    return areaRequests.slice(0, 7);
  }, [areaRequests]);

  const forecastPoints = useMemo(() => {
    const offsets = [0, 60, 120, 180, 240];
    return offsets.map((offsetMin, i) => {
      const safeServings = poolReadyBatches
        .filter(({ spoilage }) => spoilage.safeTimeLeftMinutes > offsetMin)
        .reduce((sum, { batch }) => sum + batch.confirmedServings, 0);
      return {
        offsetMin,
        label: i === 0 ? t.areaPool.nowLabel : `+${offsetMin / 60}h`,
        servings: safeServings,
      };
    });
  }, [poolReadyBatches, t.areaPool.nowLabel]);

  const ledgerRows = useMemo(() => {
    const source =
      stageTab === 'ready'
        ? poolReadyBatches
        : stageTab === 'transit'
          ? inTransitBatches
          : stageTab === 'expected'
            ? expectedBatches
            : expiredBatches;

    const q = searchQuery.trim().toLowerCase();

    return source
      .filter(({ batch }) => {
        if (dietFilter === 'veg' && batch.diet !== 'veg') return false;
        if (dietFilter === 'non-veg' && batch.diet === 'veg') return false;
        if (!q) return true;
        return (
          batch.id.toLowerCase().includes(q) ||
          batch.restaurantName.toLowerCase().includes(q) ||
          batch.dishSummary.toLowerCase().includes(q)
        );
      })
      .filter(({ spoilage }) => {
        if (stageTab === 'expired') return true;
        if (horizonFilter === 'over2h') return spoilage.safeTimeLeftMinutes >= 120;
        if (horizonFilter === 'oneToTwo')
          return spoilage.safeTimeLeftMinutes >= 60 && spoilage.safeTimeLeftMinutes < 120;
        if (horizonFilter === 'under1h') return spoilage.safeTimeLeftMinutes < 60;
        return true;
      })
      .sort((a, b) => {
        if (sortMode === 'safeAsc') {
          return a.spoilage.safeTimeLeftMinutes - b.spoilage.safeTimeLeftMinutes;
        }
        if (sortMode === 'servingsDesc') {
          const sa = a.batch.confirmedServings || a.batch.expectedServings;
          const sb = b.batch.confirmedServings || b.batch.expectedServings;
          return sb - sa;
        }
        return (
          new Date(b.batch.createdAt).getTime() - new Date(a.batch.createdAt).getTime()
        );
      });
  }, [
    stageTab,
    poolReadyBatches,
    inTransitBatches,
    expectedBatches,
    expiredBatches,
    searchQuery,
    dietFilter,
    horizonFilter,
    sortMode,
  ]);

  const additionEquation =
    flowSupplyNodes.length > 0
      ? `${flowSupplyNodes.map((n) => n.batch.confirmedServings).join(' + ')} = ${flowSupplyNodes.reduce((s, n) => s + n.batch.confirmedServings, 0)}`
      : '0';

  const selectedBatchItem = useMemo(
    () =>
      enrichedBatches.find((item) => item.batch.id === selectedBatchId) ??
      poolReadyBatches[0] ??
      null,
    [enrichedBatches, selectedBatchId, poolReadyBatches],
  );

  const unallocatedBatches = useMemo(
    () =>
      poolReadyBatches.filter(
        ({ batch }) => batch.confirmedServings - batch.allocatedServings > 0,
      ),
    [poolReadyBatches],
  );
  const openRequestsForOverride = useMemo(
    () =>
      areaRequests.filter(
        (r) => r.servingsNeeded - r.servingsAllocated > 0 && r.status !== 'Delivered',
      ),
    [areaRequests],
  );

  const effectiveOverrideBatchId =
    overrideBatchId && unallocatedBatches.some((b) => b.batch.id === overrideBatchId)
      ? overrideBatchId
      : unallocatedBatches[0]?.batch.id ?? '';
  const effectiveOverrideRequestId =
    overrideRequestId && openRequestsForOverride.some((r) => r.id === overrideRequestId)
      ? overrideRequestId
      : openRequestsForOverride[0]?.id ?? '';

  const handleQuickPoolRequest = (e: React.FormEvent) => {
    e.preventDefault();
    submitCustomPoolRequest({
      requesterKind: reqKind,
      existingCentreId: reqExistingId !== 'custom' ? reqExistingId : undefined,
      customName: reqExistingId === 'custom' ? reqCustomName : undefined,
      servingsNeeded: Math.max(1, Number(reqServings) || 20),
      dietNeed: reqDiet,
    });
    if (reqExistingId === 'custom') setReqCustomName('');
  };

  const handleDirectOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveOverrideBatchId || !effectiveOverrideRequestId) {
      setOverrideError(t.areaPool.noFreeBatches);
      return;
    }
    const res = adminOverrideMatch({
      batchId: effectiveOverrideBatchId,
      requestId: effectiveOverrideRequestId,
      servings: Math.max(1, Number(overrideServings) || 10),
      reason: overrideReason,
    });
    if (!res.ok) {
      setOverrideError(res.error ?? 'Could not allocate batch.');
    } else {
      setOverrideError('');
    }
  };

  const handlePipelineQuickMatch = (requestId: string, remainingNeed: number) => {
    if (!selectedBatchItem) return;
    const free = Math.max(
      0,
      selectedBatchItem.batch.confirmedServings - selectedBatchItem.batch.allocatedServings,
    );
    if (free <= 0 || remainingNeed <= 0) return;
    const res = adminOverrideMatch({
      batchId: selectedBatchItem.batch.id,
      requestId,
      servings: Math.min(free, remainingNeed),
      reason: 'Pipeline instant allocation',
    });
    if (!res.ok && res.error) {
      setOverrideError(res.error);
    }
  };

  // Donut Ring Geometry
  const donutRadius = 46;
  const donutCirc = 2 * Math.PI * donutRadius;
  const vegShare = confirmedTotal > 0 ? vegConfirmed / confirmedTotal : 0;
  const nonVegShare = confirmedTotal > 0 ? nonVegConfirmed / confirmedTotal : 0;
  const vegArc = vegShare * donutCirc;
  const nonVegArc = nonVegShare * donutCirc;

  // 4-Hour Forecast Chart Geometry
  const chartW = 280;
  const chartH = 92;
  const padX = 20;
  const padTop = 18;
  const padBot = 20;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padTop - padBot;
  const maxForecast = Math.max(1, confirmedTotal, forecastPoints[0]?.servings ?? 0);

  const forecastCoords = forecastPoints.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, forecastPoints.length - 1)) * innerW;
    const y = padTop + (1 - pt.servings / maxForecast) * innerH;
    return { ...pt, x, y };
  });

  const forecastLinePath = forecastCoords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const forecastAreaPath =
    forecastCoords.length > 0
      ? `${forecastLinePath} L ${forecastCoords[forecastCoords.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${forecastCoords[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const hubPoolSim = state.hubPoolSim;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Command Header + Zone Switcher + Live Simulation Controls */}
      <div className="editorial-card p-4 md:p-5 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
              <span className="font-semibold text-[#139A78]">
                {activeHub?.name ?? 'Zone Hub'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{localizeAreaName(activeArea.id, activeArea.name, lang)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {t.areaPool.clockLabel} {state.eveningSim.clockLabel}
              </span>
            </div>
            <h2 className="font-display text-lg md:text-2xl font-bold text-[#2A2F38]">
              {t.areaPool.title}
            </h2>
            <p className="text-xs text-[#6B7280] max-w-2xl">{t.areaPool.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={state.activeAreaId}
              onChange={(e) => setActiveAreaId(e.target.value)}
              aria-label={t.landing.neighbourhood}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38]"
            >
              {BENGALURU_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {localizeAreaName(area.id, area.name, lang)}
                </option>
              ))}
            </select>

            {hubPoolSim?.running ? (
              <button
                type="button"
                onClick={togglePauseHubPoolSim}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {hubPoolSim.paused ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
                <span>
                  {hubPoolSim.paused ? t.areaPool.resumeWave : t.areaPool.pauseWave}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startHubPoolSimulation}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.areaPool.simulateWave}</span>
              </button>
            )}

            <button
              type="button"
              onClick={runAutoMatching}
              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#139A78] hover:bg-[#0F7D61] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{t.areaPool.runSmartMatch}</span>
            </button>

            <button
              type="button"
              onClick={() => advanceSimClock(15)}
              className="min-h-[40px] px-3 py-2 rounded-lg border border-[#EAE6DD] bg-white hover:bg-[#F5F2EC] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <FastForward className="w-3.5 h-3.5 text-[#EA6C53]" />
              <span>{t.areaPool.plus15m}</span>
            </button>

            {onOpenMap && (
              <button
                type="button"
                onClick={onOpenMap}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-[#EAE6DD] bg-white hover:bg-[#F5F2EC] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#139A78]" />
                <span>{t.areaPool.mapBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Hub Pool Wave Progress Strip */}
        {(hubPoolSim?.running || hubPoolSim?.completed) && (
          <div className="pt-3 border-t border-[#EAE6DD] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-xs text-[#2A2F38] font-medium">
              {hubPoolSim.statusLabel}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-36 h-2 rounded-full bg-[#F3EFE7] overflow-hidden">
                <div
                  className="h-full bg-[#139A78] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((hubPoolSim.pooledMeals / Math.max(1, hubPoolSim.targetMeals)) * 100))}%`,
                  }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-[#139A78] tabular-nums">
                {hubPoolSim.step}/{hubPoolSim.totalSteps} {t.landing.kitchens} ·{' '}
                {hubPoolSim.pooledMeals} {t.common.meals}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4-Column Supply, Demand, Hub Capacity & Safe Horizon Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <div className="sage-editorial-card p-3.5 md:p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[#4A5260]">
              {t.common.confirmed} {t.nav.pool}
            </div>
            <div className="font-mono text-2xl md:text-3xl font-bold mt-1 tabular-nums text-[#139A78]">
              {confirmedTotal}{' '}
              <span className="text-xs font-sans font-medium text-[#2A2F38]">
                {t.common.servShort}
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#4A5260] mt-1 tabular-nums">
              {unallocatedTotal} {t.areaPool.unallocated} · {allocatedTotal}{' '}
              {t.areaPool.matched}
            </div>
          </div>
          <div className="text-[11px] text-[#4A5260] mt-2.5 pt-2 border-t border-[#DCECE5] flex items-center justify-between tabular-nums">
            <span>
              {t.common.veg} {vegConfirmed}
            </span>
            <span>
              {t.common.nonVeg} {nonVegConfirmed}
            </span>
          </div>
        </div>

        <div className="blush-editorial-card p-3.5 md:p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[#4A5260]">
              {t.areaPool.communityDemand}
            </div>
            <div className="font-mono text-2xl md:text-3xl font-bold mt-1 tabular-nums text-[#EA6C53]">
              {totalDemandNeeded}{' '}
              <span className="text-xs font-sans font-medium text-[#2A2F38]">
                {t.common.needed}
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#4A5260] mt-1 tabular-nums">
              {openDemandRemaining} {t.areaPool.openLabel} · {activeRequests.length}{' '}
              {t.areaPool.activeRequests}
            </div>
          </div>
          <div className="text-[11px] mt-2.5 pt-2 border-t border-[#F3E2D8] font-mono font-semibold tabular-nums">
            {netBuffer >= 0 ? (
              <span className="text-[#139A78]">
                +{netBuffer} {t.areaPool.poolBuffer}
              </span>
            ) : (
              <span className="text-[#DC2626]">
                {Math.abs(netBuffer)} {t.areaPool.shortfall}
              </span>
            )}
          </div>
        </div>

        <div className="editorial-card p-3.5 md:p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#4A5260]">
              <span className="inline-flex items-center gap-1.5">
                <Warehouse className="w-3.5 h-3.5 text-[#139A78]" />
                <span>{t.areaPool.hubReserve}</span>
              </span>
              <span className="font-mono tabular-nums">{hubUtilizationPct}%</span>
            </div>
            <div className="font-mono text-2xl md:text-3xl font-bold mt-1 tabular-nums text-[#2A2F38]">
              {allocationRatePct}%{' '}
              <span className="text-xs font-sans font-medium text-[#6B7280]">
                {t.areaPool.routedLabel}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#F3EFE7] rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-[#139A78] transition-all duration-300"
                style={{ width: `${hubUtilizationPct}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-[#6B7280] mt-2.5 pt-2 border-t border-[#EAE6DD] flex items-center justify-between tabular-nums">
            <span>
              {t.areaPool.expectedStepA}: {expectedTotal}
            </span>
            <span>
              {t.common.expired}: {expiredBatches.length}
            </span>
          </div>
        </div>

        <div className="editorial-card p-3.5 md:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-semibold text-[#2A2F38]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#139A78]" />
              <span>{t.areaPool.safeWindowFilter}</span>
            </span>
            {horizonFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setHorizonFilter('all')}
                className="text-[11px] font-semibold text-[#EA6C53] hover:underline cursor-pointer"
              >
                {t.common.clear}
              </button>
            )}
          </div>
          <div className="space-y-1.5 mt-2 text-xs tabular-nums">
            <button
              type="button"
              onClick={() =>
                setHorizonFilter((h) => (h === 'over2h' ? 'all' : 'over2h'))
              }
              className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-left transition-colors cursor-pointer ${
                horizonFilter === 'over2h'
                  ? 'bg-[#E6F8F3] font-semibold'
                  : 'hover:bg-[#F5F2EC]'
              }`}
            >
              <span className="text-[#139A78]">{t.areaPool.over2hSafe}</span>
              <span className="font-mono font-bold text-[#2A2F38]">
                {safeBuckets.over2h}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                setHorizonFilter((h) => (h === 'oneToTwo' ? 'all' : 'oneToTwo'))
              }
              className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-left transition-colors cursor-pointer ${
                horizonFilter === 'oneToTwo'
                  ? 'bg-[#FEF3C7]/60 font-semibold'
                  : 'hover:bg-[#F5F2EC]'
              }`}
            >
              <span className="text-[#D97706]">{t.areaPool.oneToTwoUrgent}</span>
              <span className="font-mono font-bold text-[#2A2F38]">
                {safeBuckets.oneToTwo}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                setHorizonFilter((h) => (h === 'under1h' ? 'all' : 'under1h'))
              }
              className={`w-full flex items-center justify-between px-2 py-1 rounded-md text-left transition-colors cursor-pointer ${
                horizonFilter === 'under1h'
                  ? 'bg-[#FEE2E2]/60 font-semibold'
                  : 'hover:bg-[#F5F2EC]'
              }`}
            >
              <span className="text-[#DC2626]">{t.areaPool.under1hDirect}</span>
              <span className="font-mono font-bold text-[#2A2F38]">
                {safeBuckets.under1h}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 3-Column Live Pool Allocation Pipeline (Replaces Static Box SVG) */}
      <div className="editorial-card p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base md:text-lg font-bold text-[#2A2F38] flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#139A78]" />
              <span>{t.areaPool.pipelineTitle}</span>
            </h3>
            <p className="text-xs text-[#6B7280]">{t.areaPool.pipelineSub}</p>
          </div>

          <div className="flex items-center gap-0.5 p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
            {(
              [
                ['all', t.common.all],
                ['veg', t.common.veg],
                ['non-veg', t.common.nonVeg],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDietFilter(key)}
                className={`min-h-[32px] px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dietFilter === key
                    ? 'bg-white text-[#2A2F38] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Flow Toggle (< md) */}
        <div className="md:hidden space-y-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
            <button
              type="button"
              onClick={() => setMobileFlowSide('inbound')}
              className={`min-h-[36px] rounded-md text-xs font-semibold ${
                mobileFlowSide === 'inbound'
                  ? 'bg-white text-[#2A2F38] shadow-xs'
                  : 'text-[#6B7280]'
              }`}
            >
              {t.areaPool.inboundKitchens} ({flowSupplyNodes.length})
            </button>
            <button
              type="button"
              onClick={() => setMobileFlowSide('outbound')}
              className={`min-h-[36px] rounded-md text-xs font-semibold ${
                mobileFlowSide === 'outbound'
                  ? 'bg-white text-[#2A2F38] shadow-xs'
                  : 'text-[#6B7280]'
              }`}
            >
              {t.areaPool.outboundRequests} ({flowDemandNodes.length})
            </button>
          </div>

          {mobileFlowSide === 'inbound' ? (
            <div className="space-y-2">
              <div className="rounded-lg bg-[#EFF7F4] border border-[#DCECE5] px-3 py-2 flex items-center justify-between text-xs">
                <span className="text-[#4A5260] font-mono truncate">{additionEquation}</span>
                <span className="font-mono font-bold text-[#139A78] shrink-0">
                  {confirmedTotal} {t.common.servShort}
                </span>
              </div>
              <div className="divide-y divide-[#EAE6DD] border border-[#EAE6DD] rounded-xl bg-[#FBF9F5]">
                {flowSupplyNodes.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#6B7280]">
                    {t.areaPool.emptyLedgerTitle}
                  </div>
                ) : (
                  flowSupplyNodes.map(({ batch, spoilage }) => (
                    <button
                      key={`mob-in-${batch.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedBatchId(batch.id);
                        openBatchTwin(batch.id);
                        onOpenTwin(batch.id);
                      }}
                      className="w-full p-3 flex items-center justify-between gap-2 text-left active:bg-[#F3EFE7]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#2A2F38] truncate">
                          {batch.restaurantName}
                        </div>
                        <div className="text-[11px] font-mono text-[#6B7280] tabular-nums">
                          {batch.id} · {localizeDiet(batch.diet, lang)} ·{' '}
                          {spoilage.safeTimeLeftMinutes}m {t.common.safeLeft}
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#139A78] shrink-0 tabular-nums">
                        +{batch.confirmedServings}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE6DD] border border-[#EAE6DD] rounded-xl bg-[#FBF9F5]">
              {flowDemandNodes.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#6B7280]">
                  {t.areaPool.allRequestsMatched}
                </div>
              ) : (
                flowDemandNodes.map((req) => (
                  <div
                    key={`mob-out-${req.id}`}
                    className="p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#2A2F38] truncate">
                        {req.centreName}
                      </div>
                      <div className="text-[11px] text-[#6B7280] tabular-nums">
                        {localizeCentreType(req.centreType, lang)} ·{' '}
                        {localizeDietNeed(req.dietNeed, lang)} ·{' '}
                        {localizeRequestStatus(req.status, lang)}
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#EA6C53] shrink-0 tabular-nums">
                      {req.servingsAllocated}/{req.servingsNeeded}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Desktop Executive 3-Column Interactive Operations Grid (md+) */}
        <div className="hidden md:grid grid-cols-12 gap-4 items-stretch">
          {/* Column 1: Inbound Verified Kitchens */}
          <div className="col-span-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-0.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              <span>
                {t.areaPool.inboundKitchens} ({flowSupplyNodes.length})
              </span>
              <span className="font-mono tabular-nums text-[#139A78]">
                {confirmedTotal} {t.common.servShort}
              </span>
            </div>

            {flowSupplyNodes.length === 0 ? (
              <div className="flex-1 rounded-xl border border-dashed border-[#EAE6DD] bg-[#FBF9F5] p-6 flex items-center justify-center text-center text-xs text-[#6B7280]">
                {t.areaPool.emptyLedgerTitle}
              </div>
            ) : (
              <div className="space-y-2">
                {flowSupplyNodes.map(({ batch, spoilage }) => {
                  const isSelected = selectedBatchItem?.batch.id === batch.id;
                  const freeServ = Math.max(
                    0,
                    batch.confirmedServings - batch.allocatedServings,
                  );
                  const lifePct = Math.max(
                    4,
                    Math.min(100, Math.round((spoilage.safeTimeLeftMinutes / 240) * 100)),
                  );
                  const barColor =
                    spoilage.status === 'SAFE'
                      ? 'bg-[#139A78]'
                      : spoilage.status === 'USE_NOW'
                        ? 'bg-[#D97706]'
                        : 'bg-[#DC2626]';

                  return (
                    <div
                      key={`pipe-in-${batch.id}`}
                      onClick={() => setSelectedBatchId(batch.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedBatchId(batch.id);
                        }
                      }}
                      className={`w-full rounded-xl border p-3 transition-all cursor-pointer space-y-2 ${
                        isSelected
                          ? 'bg-[#EFF7F4] border-[#139A78] shadow-xs'
                          : 'bg-[#FBF9F5] border-[#EAE6DD] hover:border-[#C5BDB0] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2A2F38] leading-snug">
                            {batch.restaurantName}
                          </div>
                          <div className="text-[11px] text-[#6B7280] truncate">
                            {batch.dishSummary}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="text-right font-mono tabular-nums">
                            <span className="text-sm font-bold text-[#139A78]">
                              {freeServ}
                            </span>
                            <span className="text-[11px] text-[#6B7280]">
                              /{batch.confirmedServings}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openBatchTwin(batch.id);
                              onOpenTwin(batch.id);
                            }}
                            title={t.common.inspect3d}
                            className="p-1.5 rounded-md border border-[#EAE6DD] bg-white hover:border-[#2A2F38] text-[#EA6C53] cursor-pointer"
                          >
                            <Box className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono text-[#4A5260] tabular-nums">
                        <span>
                          {batch.id} · {localizeDiet(batch.diet, lang)}
                        </span>
                        <span
                          className={
                            spoilage.safeTimeLeftMinutes < 60
                              ? 'text-[#DC2626] font-semibold'
                              : ''
                          }
                        >
                          {spoilage.safeTimeLeftMinutes}m · {spoilage.tempC.toFixed(1)}°C
                        </span>
                      </div>

                      <div className="w-full h-1 rounded-full bg-[#EAE6DD] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${lifePct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 2: Hub Pool Reserve Donut + 4-Hour Shelf-Life Forecast Curve */}
          <div className="col-span-4 rounded-2xl bg-[#F4FAF7] border border-[#DCECE5] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#139A78] text-center">
                {t.areaPool.hubCoreTitle}
              </div>

              {/* Radial SVG Donut + Core Numbers */}
              <div className="flex items-center justify-center gap-4">
                <div className="relative w-[118px] h-[118px] shrink-0">
                  <svg
                    viewBox="0 0 118 118"
                    className="w-full h-full -rotate-90"
                    role="img"
                    aria-label={`${confirmedTotal} ${t.areaPool.verifiedServings}`}
                  >
                    <circle
                      cx="59"
                      cy="59"
                      r={donutRadius}
                      fill="none"
                      stroke="#E3ECE7"
                      strokeWidth="11"
                    />
                    {vegArc > 0 && (
                      <circle
                        cx="59"
                        cy="59"
                        r={donutRadius}
                        fill="none"
                        stroke="#139A78"
                        strokeWidth="11"
                        strokeDasharray={`${vegArc.toFixed(1)} ${donutCirc.toFixed(1)}`}
                        strokeLinecap="round"
                      />
                    )}
                    {nonVegArc > 0 && (
                      <circle
                        cx="59"
                        cy="59"
                        r={donutRadius}
                        fill="none"
                        stroke="#EA6C53"
                        strokeWidth="11"
                        strokeDasharray={`${nonVegArc.toFixed(1)} ${donutCirc.toFixed(1)}`}
                        strokeDashoffset={(-vegArc).toFixed(1)}
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-2xl font-bold text-[#2A2F38] tabular-nums leading-none">
                      {unallocatedTotal}
                    </span>
                    <span className="text-[10px] font-semibold text-[#139A78] mt-1">
                      {t.common.free}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs tabular-nums flex-1 min-w-0">
                  <div>
                    <div className="text-[11px] text-[#6B7280]">
                      {t.areaPool.verifiedServings}
                    </div>
                    <div className="font-mono text-lg font-bold text-[#2A2F38]">
                      {confirmedTotal}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#139A78] shrink-0" />
                      <span className="text-[#4A5260] truncate">{t.common.veg}</span>
                      <strong className="font-mono ml-auto">{vegConfirmed}</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#EA6C53] shrink-0" />
                      <span className="text-[#4A5260] truncate">{t.common.nonVeg}</span>
                      <strong className="font-mono ml-auto">{nonVegConfirmed}</strong>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-[#DCECE5] flex items-center justify-between text-[#4A5260]">
                      <span>{t.areaPool.capLabel}</span>
                      <strong className="font-mono text-[#2A2F38]">
                        {hubUtilizationPct}% ({hubCapacity})
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live 4-Hour Pool Shelf-Life Forecast Area Chart */}
            <div className="rounded-xl bg-white border border-[#DCECE5] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[#2A2F38]">
                    {t.areaPool.horizonTitle}
                  </div>
                  <div className="text-[10px] text-[#6B7280]">
                    {t.areaPool.horizonSub}
                  </div>
                </div>
              </div>

              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
                <defs>
                  <linearGradient id="poolSafeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#139A78" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#139A78" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const gy = padTop + (1 - frac) * innerH;
                  return (
                    <line
                      key={frac}
                      x1={padX}
                      y1={gy}
                      x2={chartW - padX}
                      y2={gy}
                      stroke="#EAE6DD"
                      strokeDasharray="3 3"
                    />
                  );
                })}

                {forecastAreaPath && (
                  <path d={forecastAreaPath} fill="url(#poolSafeGrad)" />
                )}
                {forecastLinePath && (
                  <path
                    d={forecastLinePath}
                    fill="none"
                    stroke="#139A78"
                    strokeWidth="2.25"
                    strokeLinejoin="round"
                  />
                )}

                {forecastCoords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.5"
                      fill={pt.servings === 0 ? '#EA6C53' : '#139A78'}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 7}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                      fill="#2A2F38"
                    >
                      {pt.servings}
                    </text>
                    <text
                      x={pt.x}
                      y={chartH - 4}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="monospace"
                      fill="#6B7280"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <button
              type="button"
              onClick={runAutoMatching}
              className="w-full min-h-[38px] px-4 py-2 rounded-xl bg-[#139A78] hover:bg-[#0F7D61] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{t.areaPool.runSmartMatch}</span>
            </button>
          </div>

          {/* Column 3: Community Demand Queue (Ashrams, Temples & Individuals) */}
          <div className="col-span-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-0.5 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
              <span>
                {t.areaPool.outboundRequests} ({flowDemandNodes.length})
              </span>
              <span className="font-mono tabular-nums text-[#EA6C53]">
                {openDemandRemaining} {t.areaPool.openLabel}
              </span>
            </div>

            {flowDemandNodes.length === 0 ? (
              <div className="flex-1 rounded-xl border border-dashed border-[#EAE6DD] bg-[#FBF9F5] p-6 flex items-center justify-center text-center text-xs text-[#6B7280]">
                {t.areaPool.allRequestsMatched}
              </div>
            ) : (
              <div className="space-y-2">
                {flowDemandNodes.map((req) => {
                  const remainingNeed = Math.max(
                    0,
                    req.servingsNeeded - req.servingsAllocated,
                  );
                  const isFull = remainingNeed === 0 || req.status === 'Delivered';
                  const fillPct = Math.min(
                    100,
                    Math.round((req.servingsAllocated / Math.max(1, req.servingsNeeded)) * 100),
                  );

                  const selectedFree = selectedBatchItem
                    ? Math.max(
                        0,
                        selectedBatchItem.batch.confirmedServings -
                          selectedBatchItem.batch.allocatedServings,
                      )
                    : 0;
                  const batchAllergensLower = new Set(
                    (selectedBatchItem?.batch.allergens ?? []).map((a) => a.toLowerCase()),
                  );
                  const reqAllergenConflict = req.allergies.some((a) =>
                    batchAllergensLower.has(a.toLowerCase()),
                  );
                  const isCompatibleWithSelected =
                    Boolean(selectedBatchItem) &&
                    !isFull &&
                    selectedFree > 0 &&
                    isDietCompatible(selectedBatchItem!.batch.diet, req.dietNeed) &&
                    !reqAllergenConflict;

                  return (
                    <div
                      key={`pipe-out-${req.id}`}
                      className={`rounded-xl border p-3 space-y-2 transition-all ${
                        isCompatibleWithSelected
                          ? 'bg-[#EFF7F4]/80 border-[#139A78]/60'
                          : isFull
                            ? 'bg-white border-[#DCECE5]'
                            : 'bg-[#FBF9F5] border-[#EAE6DD]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2A2F38] leading-snug">
                            {req.centreName}
                          </div>
                          <div className="text-[11px] text-[#6B7280]">
                            {localizeCentreType(req.centreType, lang)} ·{' '}
                            {localizeDietNeed(req.dietNeed, lang)} ·{' '}
                            {localizeRequestStatus(req.status, lang)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              isFull ? 'text-[#139A78]' : 'text-[#EA6C53]'
                            }`}
                          >
                            {req.servingsAllocated}/{req.servingsNeeded}
                          </span>
                          {isCompatibleWithSelected ? (
                            <button
                              type="button"
                              onClick={() => handlePipelineQuickMatch(req.id, remainingNeed)}
                              className="px-2 py-1 rounded-md bg-[#139A78] hover:bg-[#0F7D61] text-white text-[11px] font-bold cursor-pointer transition-colors"
                            >
                              {t.areaPool.matchNowShort}
                            </button>
                          ) : isFull ? (
                            <CheckCircle2 className="w-4 h-4 text-[#139A78]" />
                          ) : null}
                        </div>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-[#EAE6DD] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isFull ? 'bg-[#139A78]' : 'bg-[#EA6C53]'
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Selected Batch Inspector Strip */}
        {selectedBatchItem && (
          <div className="pt-3 border-t border-[#EAE6DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-mono font-bold text-[#2A2F38]">
                {selectedBatchItem.batch.id}
              </span>
              <span className="font-semibold text-[#2A2F38]">
                {selectedBatchItem.batch.restaurantName}
              </span>
              <span className="text-[#6B7280]">
                {selectedBatchItem.batch.dishSummary}
              </span>
              <span className="font-mono text-[#139A78] font-semibold tabular-nums">
                {selectedBatchItem.spoilage.safeTimeLeftMinutes}m {t.common.safeLeft} ·{' '}
                {selectedBatchItem.spoilage.tempC.toFixed(1)}°C
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                openBatchTwin(selectedBatchItem.batch.id);
                onOpenTwin(selectedBatchItem.batch.id);
              }}
              className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#2A2F38] hover:bg-[#1E2229] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Box className="w-3.5 h-3.5" />
              <span>{t.common.inspect3d}</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Pool Actions: Request from Pool + Direct Batch-to-Request Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={handleQuickPoolRequest}
          className="editorial-card p-4 md:p-5 space-y-3.5"
        >
          <div>
            <h3 className="font-display text-base font-bold text-[#2A2F38] flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-[#EA6C53]" />
              <span>{t.areaPool.requestFromPoolTitle}</span>
            </h3>
            <p className="text-xs text-[#6B7280]">{t.areaPool.requestFromPoolSub}</p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
            <button
              type="button"
              onClick={() => setReqKind('ashram')}
              className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                reqKind === 'ashram'
                  ? 'bg-white text-[#2A2F38] shadow-xs'
                  : 'text-[#6B7280]'
              }`}
            >
              {t.areaPool.ashramTemple}
            </button>
            <button
              type="button"
              onClick={() => setReqKind('individual')}
              className={`min-h-[34px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                reqKind === 'individual'
                  ? 'bg-white text-[#2A2F38] shadow-xs'
                  : 'text-[#6B7280]'
              }`}
            >
              {t.areaPool.individualFamily}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.recipient}
              </label>
              <select
                value={reqExistingId}
                onChange={(e) => setReqExistingId(e.target.value)}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-medium text-[#2A2F38]"
              >
                <option value="custom">
                  {t.areaPool.newWalkIn} (
                  {reqKind === 'ashram'
                    ? t.areaPool.ashramTemple
                    : t.areaPool.individualFamily}
                  )
                </option>
                {areaCentres.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.neighbourhood})
                  </option>
                ))}
              </select>
            </div>

            {reqExistingId === 'custom' && (
              <div className="sm:col-span-6">
                <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                  {t.areaPool.nameOptional}
                </label>
                <input
                  type="text"
                  value={reqCustomName}
                  onChange={(e) => setReqCustomName(e.target.value)}
                  placeholder={reqKind === 'individual' ? 'Ramesh K.' : 'Seva Ashram'}
                  className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
                />
              </div>
            )}

            <div className={reqExistingId === 'custom' ? 'sm:col-span-4' : 'sm:col-span-3'}>
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.mealsNeeded}
              </label>
              <input
                type="number"
                min={1}
                max={300}
                value={reqServings}
                onChange={(e) => setReqServings(Number(e.target.value))}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-mono tabular-nums"
              />
            </div>

            <div className={reqExistingId === 'custom' ? 'sm:col-span-4' : 'sm:col-span-3'}>
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.dietNeed}
              </label>
              <select
                value={reqDiet}
                onChange={(e) => setReqDiet(e.target.value as CentreDietNeed)}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
              >
                <option value="veg">{localizeDietNeed('veg', lang)}</option>
                <option value="soft-veg">{localizeDietNeed('soft-veg', lang)}</option>
                <option value="jain">{localizeDietNeed('jain', lang)}</option>
                <option value="non-veg-ok">{localizeDietNeed('non-veg-ok', lang)}</option>
              </select>
            </div>

            <div
              className={
                reqExistingId === 'custom'
                  ? 'sm:col-span-4 flex items-end'
                  : 'sm:col-span-12 flex items-end'
              }
            >
              <button
                type="submit"
                className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.areaPool.requestAndMatch}</span>
              </button>
            </div>
          </div>
        </form>

        <form
          onSubmit={handleDirectOverride}
          className="editorial-card p-4 md:p-5 space-y-3.5"
        >
          <div>
            <h3 className="font-display text-base font-bold text-[#2A2F38] flex items-center gap-1.5">
              <ArrowRight className="w-4 h-4 text-[#139A78]" />
              <span>{t.areaPool.directAllocTitle}</span>
            </h3>
            <p className="text-xs text-[#6B7280]">{t.areaPool.directAllocSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.sourceBatch} ({unallocatedBatches.length} {t.common.free})
              </label>
              <select
                value={effectiveOverrideBatchId}
                onChange={(e) => setOverrideBatchId(e.target.value)}
                disabled={unallocatedBatches.length === 0}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
              >
                {unallocatedBatches.length === 0 ? (
                  <option value="">{t.areaPool.noFreeBatches}</option>
                ) : (
                  unallocatedBatches.map(({ batch, spoilage }) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.id} · {batch.restaurantName} (
                      {batch.confirmedServings - batch.allocatedServings} {t.common.free} ·{' '}
                      {spoilage.safeTimeLeftMinutes}m)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.targetRequest} ({openRequestsForOverride.length}{' '}
                {t.areaPool.openLabel})
              </label>
              <select
                value={effectiveOverrideRequestId}
                onChange={(e) => setOverrideRequestId(e.target.value)}
                disabled={openRequestsForOverride.length === 0}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
              >
                {openRequestsForOverride.length === 0 ? (
                  <option value="">{t.areaPool.allRequestsMatched}</option>
                ) : (
                  openRequestsForOverride.map((req) => (
                    <option key={req.id} value={req.id}>
                      {req.centreName} ({t.common.needed}{' '}
                      {req.servingsNeeded - req.servingsAllocated} ·{' '}
                      {localizeDietNeed(req.dietNeed, lang)})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.servingsLabel}
              </label>
              <input
                type="number"
                min={1}
                max={300}
                value={overrideServings}
                onChange={(e) => setOverrideServings(Number(e.target.value))}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-mono tabular-nums"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold text-[#4A5260] mb-1">
                {t.areaPool.dispatchNote}
              </label>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
              />
            </div>

            <div className="sm:col-span-4 flex items-end">
              <button
                type="submit"
                disabled={!effectiveOverrideBatchId || !effectiveOverrideRequestId}
                className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-[#139A78] hover:bg-[#0F7D61] disabled:bg-[#9CA3AF]/40 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>{t.areaPool.allocateNow}</span>
              </button>
            </div>
          </div>

          {overrideError && (
            <p className="text-xs text-[#DC2626] font-medium">{overrideError}</p>
          )}
        </form>
      </div>

      {/* High-Density Searchable Pool Supply Ledger */}
      <div className="editorial-card p-4 md:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
            {(
              [
                ['ready', `${t.areaPool.tabReady} (${poolReadyBatches.length})`],
                ['transit', `${t.areaPool.tabTransit} (${inTransitBatches.length})`],
                ['expected', `${t.areaPool.tabExpected} (${expectedBatches.length})`],
                ['expired', `${t.areaPool.tabExpired} (${expiredBatches.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStageTab(key)}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  stageTab === key
                    ? 'bg-white text-[#2A2F38] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                className="w-full min-h-[38px] pl-8 pr-3 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs"
              />
            </div>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label={t.areaPool.sortShortSafe}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38]"
            >
              <option value="safeAsc">{t.areaPool.sortShortSafe}</option>
              <option value="servingsDesc">{t.areaPool.sortLargest}</option>
              <option value="newest">{t.areaPool.sortNewest}</option>
            </select>
          </div>
        </div>

        {ledgerRows.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#2A2F38]">
              {t.areaPool.emptyLedgerTitle}
            </p>
            <p className="text-xs text-[#6B7280]">{t.areaPool.emptyLedgerHint}</p>
          </div>
        ) : (
          <>
            {/* Compact Mobile Cards (< md) */}
            <div className="md:hidden divide-y divide-[#EAE6DD] border border-[#EAE6DD] rounded-xl bg-[#FBF9F5]">
              {ledgerRows.map(({ batch, spoilage }) => {
                const totalServ =
                  stageTab === 'expected' ? batch.expectedServings : batch.confirmedServings;
                const freeServ = Math.max(
                  0,
                  batch.confirmedServings - batch.allocatedServings,
                );
                return (
                  <div key={`m-row-${batch.id}`} className="p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono text-[#6B7280]">
                          {batch.id} · {localizeStage(batch.stage, lang)} ·{' '}
                          {localizeDiet(batch.diet, lang)}
                        </div>
                        <div className="text-sm font-bold text-[#2A2F38] truncate">
                          {batch.restaurantName}
                        </div>
                        <div className="text-xs text-[#4A5260] truncate">
                          {batch.dishSummary}
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-base font-bold text-[#139A78]">
                          {stageTab === 'expected' ? `~${totalServ}` : totalServ}
                        </div>
                        {stageTab !== 'expected' && (
                          <div className="text-[10px] text-[#6B7280]">
                            {freeServ} {t.common.free}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2 text-[11px] tabular-nums">
                        <StatusIndicator status={spoilage.status} compact />
                        <span className="font-mono text-[#4A5260]">
                          {spoilage.safeTimeLeftMinutes}m {t.common.safeLeft} ·{' '}
                          {spoilage.tempC.toFixed(0)}°C
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          openBatchTwin(batch.id);
                          onOpenTwin(batch.id);
                        }}
                        className="min-h-[32px] px-2.5 py-1 rounded-md border border-[#EAE6DD] bg-white text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1"
                      >
                        <Box className="w-3.5 h-3.5 text-[#139A78]" />
                        <span>{t.common.inspect3d}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop High-Density Table (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE6DD] text-[11px] font-semibold text-[#6B7280]">
                    <th className="py-2.5 pr-3">{t.areaPool.colBatchKitchen}</th>
                    <th className="py-2.5 px-3">{t.areaPool.colDishesDiet}</th>
                    <th className="py-2.5 px-3 text-right">{t.areaPool.colAllocation}</th>
                    <th className="py-2.5 px-3">{t.areaPool.colSafetyWindow}</th>
                    <th className="py-2.5 px-3">{t.areaPool.colRouting}</th>
                    <th className="py-2.5 pl-3 text-right">{t.areaPool.colInspect}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE6DD] text-xs">
                  {ledgerRows.map(({ batch, spoilage }) => {
                    const totalServ =
                      stageTab === 'expected'
                        ? batch.expectedServings
                        : batch.confirmedServings;
                    const freeServ = Math.max(
                      0,
                      batch.confirmedServings - batch.allocatedServings,
                    );
                    const allocPct =
                      batch.confirmedServings > 0
                        ? Math.round((batch.allocatedServings / batch.confirmedServings) * 100)
                        : 0;
                    const directRequired = spoilage.safeTimeLeftMinutes < 60;

                    return (
                      <tr
                        key={batch.id}
                        className="hover:bg-[#FBF9F5] transition-colors"
                      >
                        <td className="py-3 pr-3 align-middle">
                          <div className="font-mono text-[11px] text-[#6B7280]">
                            {batch.id} · {localizeStage(batch.stage, lang)}
                          </div>
                          <div className="font-semibold text-sm text-[#2A2F38]">
                            {batch.restaurantName}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-middle max-w-[260px]">
                          <div className="text-[#2A2F38] truncate">
                            {batch.dishSummary}
                          </div>
                          <div className="text-[11px] text-[#6B7280]">
                            {localizeDiet(batch.diet, lang)}
                            {batch.allergens.length > 0 &&
                              ` · ${t.areaPool.allergensLabel}: ${batch.allergens
                                .map((a) => localizeAllergen(a, lang))
                                .join(', ')}`}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-middle text-right font-mono tabular-nums">
                          {stageTab === 'expected' ? (
                            <span className="font-bold text-[#D97706]">~{totalServ}</span>
                          ) : (
                            <div className="inline-flex flex-col items-end gap-1">
                              <span>
                                <strong className="text-[#139A78]">
                                  {freeServ} {t.common.free}
                                </strong>
                                <span className="text-[#6B7280]"> / {totalServ}</span>
                              </span>
                              <div className="w-20 h-1.5 rounded-full bg-[#F3EFE7] overflow-hidden">
                                <div
                                  className="h-full bg-[#139A78]"
                                  style={{ width: `${allocPct}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-3 align-middle font-mono tabular-nums">
                          <div className="flex items-center gap-2">
                            <StatusIndicator status={spoilage.status} compact />
                            <span className="text-[#2A2F38] font-semibold">
                              {spoilage.safeTimeLeftMinutes}m
                            </span>
                            <span className="text-[#6B7280]">
                              {spoilage.tempC.toFixed(1)}°C
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 align-middle">
                          <span
                            className={`text-xs font-medium ${
                              directRequired ? 'text-[#EA6C53]' : 'text-[#4A5260]'
                            }`}
                          >
                            {directRequired
                              ? t.areaPool.directPriority
                              : t.areaPool.viaHubRecheck}
                          </span>
                        </td>

                        <td className="py-3 pl-3 align-middle text-right">
                          <button
                            type="button"
                            onClick={() => {
                              openBatchTwin(batch.id);
                              onOpenTwin(batch.id);
                            }}
                            className="min-h-[34px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-white hover:bg-[#F5F2EC] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Box className="w-3.5 h-3.5 text-[#139A78]" />
                            <span>{t.common.inspect3d}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
