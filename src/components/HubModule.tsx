import React, { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Clock,
  OctagonAlert,
  PackageCheck,
  Thermometer,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { BENGALURU_AREAS } from '../store/dataAccess';
import {
  TRANSLATIONS,
  localizeAreaName,
  localizeDiet,
  localizeJobStatus,
  localizeStage,
} from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';
import { ThaliTwinVignette } from './Illustrations';

interface HubModuleProps {
  onOpenTwin: (batchId: string) => void;
}

export const HubModule: React.FC<HubModuleProps> = ({ onOpenTwin }) => {
  const {
    state,
    referenceTimeMs,
    setActiveAreaId,
    openBatchTwin,
    hubReceiveBatch,
    hubReviewBatch,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];
  const lang = state.language;

  const activeHub =
    state.hubs.find((h) => h.areaId === state.activeAreaId) ?? state.hubs[0];
  const activeAreaId = activeHub?.areaId ?? state.activeAreaId;

  const areaBatches = useMemo(
    () => state.batches.filter((b) => b.areaId === activeAreaId),
    [state.batches, activeAreaId],
  );

  // 1. Physically at Hub awaiting safety inspection
  const atHubBatches = useMemo(
    () => areaBatches.filter((b) => b.stage === 'At hub' && !b.hubRecheck),
    [areaBatches],
  );

  // 2. Sent by kitchens (Confirmed, Matched, or Picked up by driver) en route to Hub
  const incomingBatches = useMemo(
    () =>
      areaBatches.filter(
        (b) =>
          b.stage === 'Confirmed' ||
          b.stage === 'Matched' ||
          b.stage === 'Picked up',
      ),
    [areaBatches],
  );

  // 3. Verified & stored in Hub Pool awaiting Ashram/Centre/Individual dispatch
  const verifiedPoolBatches = useMemo(
    () =>
      areaBatches.filter(
        (b) => b.stage === 'At hub' && b.hubRecheck?.decision === 'accepted',
      ),
    [areaBatches],
  );

  // 4. Step A pre-closing expected notices from kitchens
  const expectedBatches = useMemo(
    () => areaBatches.filter((b) => b.stage === 'Expected'),
    [areaBatches],
  );

  // Per-batch recheck inputs
  const [tempInputs, setTempInputs] = useState<Record<string, number>>({});
  const [visualChecks, setVisualChecks] = useState<Record<string, boolean>>({});
  const [pkgChecks, setPkgChecks] = useState<Record<string, boolean>>({});
  const [notesInputs, setNotesInputs] = useState<Record<string, string>>({});

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Light Architectural Hub Banner */}
      <div className="editorial-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="hidden md:flex md:col-span-4 bg-[#EFF7F4] border-r border-[#DCECE5] items-center justify-center p-4">
            <ThaliTwinVignette className="max-w-[200px]" />
          </div>
          <div className="md:col-span-8 p-3.5 md:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[11px] text-[#6B7280] truncate">
                  {activeHub?.name} · {activeHub?.neighbourhood} · {activeHub?.managerName}
                </div>
                <h2 className="font-display text-base md:text-xl font-bold text-[#2A2F38] leading-tight truncate">
                  {t.hub.heading}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#4A5260] shrink-0">
                <span>
                  {t.roles.hub}{' '}
                  <strong className="text-[#139A78]">
                    {atHubBatches.length + verifiedPoolBatches.length}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.common.active}{' '}
                  <strong className="text-[#EA6C53]">{incomingBatches.length}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE6DD]">
              <select
                value={state.activeAreaId}
                onChange={(e) => setActiveAreaId(e.target.value)}
                aria-label={t.landing.neighbourhood}
                className="min-h-[38px] px-2.5 py-1 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38]"
              >
                {BENGALURU_AREAS.map((area) => (
                  <option key={area.id} value={area.id}>
                    {localizeAreaName(area.id, area.name, lang)}
                  </option>
                ))}
              </select>

              <div className="text-[11px] font-mono text-[#6B7280] tabular-nums">
                {t.areaPool.capLabel}:{' '}
                <strong className="text-[#2A2F38]">
                  {activeHub?.capacityServings ?? 450} {t.common.servShort}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Incoming & Kitchen-Sent Batches (Confirmed, Matched, Picked up) */}
      <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 md:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#154334] inline-flex items-center gap-2">
            <Truck className="w-4.5 h-4.5" />
            <span>
              {t.hub.incomingTitle} ({incomingBatches.length})
            </span>
          </h3>
        </div>

        {incomingBatches.length === 0 ? (
          <p className="text-xs text-[#66756D]">{t.hub.noIncoming}</p>
        ) : (
          <div className="divide-y divide-[#E5DFD2]">
            {incomingBatches.map((b) => {
              const sp = evaluateBatchSpoilage(b, referenceTimeMs);
              const linkedJob = state.deliveries.find(
                (j) =>
                  j.batchId === b.id &&
                  j.status !== 'Cancelled' &&
                  j.status !== 'Delivered',
              );

              return (
                <div
                  key={b.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#66756D]">
                      <span className="font-mono font-bold text-[#154334]">{b.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#17231D]">
                        {localizeStage(b.stage, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {b.confirmedServings} {t.common.servings} ({localizeDiet(b.diet, lang)})
                      </span>
                      {linkedJob && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.hub.driverAssigned}:{' '}
                            <strong className="text-[#17231D]">{linkedJob.driverName}</strong> (
                            {localizeJobStatus(linkedJob.status, lang)})
                          </span>
                        </>
                      )}
                    </div>
                    <div className="font-display font-semibold text-sm text-[#17231D]">
                      {b.restaurantName} — {b.dishSummary}
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs tabular-nums text-[#4C5D54]">
                      <StatusIndicator status={sp.status} compact />
                      <span className="font-mono">
                        {sp.tempC}°C · {t.common.safeLeft} {sp.safeTimeLeftMinutes}m
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => hubReceiveBatch(b.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#139A78] hover:bg-[#0F7D61] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>{t.hub.markArrived}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        openBatchTwin(b.id);
                        onOpenTwin(b.id);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D8D1C2] hover:border-[#154334] text-[#154334] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>{t.common.inspect3d}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* At-Hub Safety Recheck Queue */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-[#17231D]">
          {t.hub.recheckTitle} ({atHubBatches.length})
        </h3>

        {atHubBatches.length === 0 ? (
          <div className="bg-white border border-[#E5DFD2] rounded-xl p-6 text-center text-sm text-[#66756D]">
            {t.hub.emptyQueue}
          </div>
        ) : (
          atHubBatches.map((batch) => {
            const sp = evaluateBatchSpoilage(batch, referenceTimeMs);
            const measuredTemp = tempInputs[batch.id] ?? sp.tempC;
            const visualOk = visualChecks[batch.id] ?? true;
            const pkgOk = pkgChecks[batch.id] ?? true;
            const note = notesInputs[batch.id] ?? '';
            const linkedJob = state.deliveries.find(
              (j) =>
                j.batchId === batch.id &&
                j.status === 'At Hub' &&
                j.stops.some((s) => s.kind === 'dropoff-centre'),
            );

            return (
              <div
                key={batch.id}
                className="bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-3 border-b border-[#E5DFD2]">
                  <div className="flex items-start gap-4">
                    <QrCodeBox value={batch.id} size={68} label={batch.id} />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#66756D]">
                        <span className="font-mono font-bold text-[#154334]">{batch.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {batch.confirmedServings} {t.common.servings} ({localizeDiet(batch.diet, lang)})
                        </span>
                        {linkedJob && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {t.hub.destination}:{' '}
                              <strong className="text-[#17231D]">{linkedJob.centreName}</strong>
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#17231D]">
                        {batch.restaurantName} — {batch.dishSummary}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                        <StatusIndicator status={sp.status} compact />
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.common.dangerClock}: <strong className="font-mono">{sp.dangerMinutes}m</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.common.safeLeft}: <strong className="font-mono">{sp.safeTimeLeftMinutes}m</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.common.gasIndex}: <strong className="font-mono">{sp.gasIndex}/100</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      openBatchTwin(batch.id);
                      onOpenTwin(batch.id);
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg border border-[#154334] text-[#154334] hover:bg-[#E6F0EC] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Box className="w-4 h-4" />
                    <span>{t.hub.inspectTwinBtn}</span>
                  </button>
                </div>

                {/* Recheck Inputs: Temperature, Look, Packaging */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.hub.probeTemp}
                    </label>
                    <div className="relative">
                      <Thermometer className="w-4 h-4 text-[#4C5D54] absolute left-2.5 top-3" />
                      <input
                        type="number"
                        step="0.5"
                        value={measuredTemp}
                        onChange={(e) =>
                          setTempInputs((prev) => ({
                            ...prev,
                            [batch.id]: Number(e.target.value),
                          }))
                        }
                        className="w-full min-h-[44px] pl-8 pr-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] font-mono text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <div className="text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.hub.lookAroma}
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setVisualChecks((p) => ({ ...p, [batch.id]: true }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          visualOk ? 'bg-white text-[#146C38] shadow-xs' : 'text-[#4C5D54]'
                        }`}
                      >
                        {t.hub.fresh}
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualChecks((p) => ({ ...p, [batch.id]: false }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          !visualOk ? 'bg-[#B91C1C] text-white' : 'text-[#4C5D54]'
                        }`}
                      >
                        {t.hub.concern}
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <div className="text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.hub.packagingSeal}
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setPkgChecks((p) => ({ ...p, [batch.id]: true }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          pkgOk ? 'bg-white text-[#146C38] shadow-xs' : 'text-[#4C5D54]'
                        }`}
                      >
                        {t.hub.intact}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPkgChecks((p) => ({ ...p, [batch.id]: false }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          !pkgOk ? 'bg-[#B91C1C] text-white' : 'text-[#4C5D54]'
                        }`}
                      >
                        {t.hub.damaged}
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      {t.hub.inspectorNotes}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) =>
                        setNotesInputs((prev) => ({
                          ...prev,
                          [batch.id]: e.target.value,
                        }))
                      }
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs"
                    />
                  </div>
                </div>

                {/* Accept / Dispatch vs Reject Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={sp.status === 'DO_NOT_SERVE' || !visualOk || !pkgOk}
                    onClick={() =>
                      hubReviewBatch({
                        batchId: batch.id,
                        measuredTempC: measuredTemp,
                        visualOk,
                        packagingOk: pkgOk,
                        decision: 'accepted',
                        notes: note || 'Cleared hub safety recheck.',
                      })
                    }
                    className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#154334] hover:bg-[#0E3125] disabled:bg-[#66756D]/40 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {linkedJob ? t.hub.acceptDispatch : t.hub.acceptToPool}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      hubReviewBatch({
                        batchId: batch.id,
                        measuredTempC: measuredTemp,
                        visualOk,
                        packagingOk: pkgOk,
                        decision: 'rejected',
                        notes: note || 'Rejected at Hub safety inspection.',
                      })
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <OctagonAlert className="w-4 h-4" />
                    <span>{t.hub.rejectSpoiled}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Verified & Pooled at Hub Reserve */}
      {verifiedPoolBatches.length > 0 && (
        <div className="bg-white border border-[#DCECE5] rounded-xl p-4 md:p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#139A78] inline-flex items-center gap-2">
            <Warehouse className="w-4.5 h-4.5" />
            <span>
              {t.hub.verifiedPoolTitle} ({verifiedPoolBatches.length})
            </span>
          </h3>
          <div className="divide-y divide-[#EAE6DD]">
            {verifiedPoolBatches.map((b) => {
              const sp = evaluateBatchSpoilage(b, referenceTimeMs);
              const freeServings = Math.max(0, b.confirmedServings - b.allocatedServings);
              return (
                <div
                  key={`pool-${b.id}`}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-[#154334]">{b.id}</span> ·{' '}
                    <strong>{b.restaurantName}</strong> — {b.dishSummary} ·{' '}
                    <span className="font-mono font-semibold text-[#139A78]">
                      {freeServings}/{b.confirmedServings} {t.common.free}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusIndicator status={sp.status} compact />
                    <span className="font-mono text-[#4C5D54]">
                      {sp.safeTimeLeftMinutes}m {t.common.safeLeft}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        openBatchTwin(b.id);
                        onOpenTwin(b.id);
                      }}
                      className="font-semibold text-[#154334] hover:underline cursor-pointer"
                    >
                      {t.common.inspect3d}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pre-Closing Expected Notices from Kitchens */}
      {expectedBatches.length > 0 && (
        <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 md:p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#C86D0B] inline-flex items-center gap-2">
            <Clock className="w-4.5 h-4.5" />
            <span>
              {t.hub.expectedUpcoming} ({expectedBatches.length})
            </span>
          </h3>
          <div className="divide-y divide-[#E5DFD2]">
            {expectedBatches.map((b) => (
              <div
                key={`exp-${b.id}`}
                className="py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#154334]">{b.id}</span> ·{' '}
                  <strong>{b.restaurantName}</strong> — {b.dishSummary}
                </div>
                <span className="font-mono font-semibold text-[#C86D0B] shrink-0">
                  ~{b.expectedServings} {t.common.servings}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
