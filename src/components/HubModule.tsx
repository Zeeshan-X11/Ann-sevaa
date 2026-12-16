import React, { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  OctagonAlert,
  ShieldAlert,
  Thermometer,
  Truck,
} from 'lucide-react';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';

interface HubModuleProps {
  onOpenTwin: (batchId: string) => void;
}

const HUB_INSPECTION_PHOTO =
  '/src/assets/images/bengaluru_hub_inspection_1797334427897.jpg';

export const HubModule: React.FC<HubModuleProps> = ({ onOpenTwin }) => {
  const { state, referenceTimeMs, openBatchTwin, hubReviewBatch } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const activeHub =
    state.hubs.find((h) => h.areaId === state.activeAreaId) ?? state.hubs[0];

  const atHubBatches = useMemo(
    () => state.batches.filter((b) => b.stage === 'At hub'),
    [state.batches],
  );

  const incomingBatches = useMemo(
    () => state.batches.filter((b) => b.stage === 'Picked up' || b.stage === 'Matched'),
    [state.batches],
  );

  const recentlyChecked = useMemo(
    () => state.batches.filter((b) => Boolean(b.hubRecheck)),
    [state.batches],
  );

  // Per-batch recheck inputs
  const [tempInputs, setTempInputs] = useState<Record<string, number>>({});
  const [visualChecks, setVisualChecks] = useState<Record<string, boolean>>({});
  const [pkgChecks, setPkgChecks] = useState<Record<string, boolean>>({});
  const [notesInputs, setNotesInputs] = useState<Record<string, string>>({});

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Documentary Hub Banner + Mandatory Safety Note (Compact on mobile, split on desktop) */}
      <div className="editorial-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="hidden md:block md:col-span-4 relative min-h-[150px]">
            <img
              src={HUB_INSPECTION_PHOTO}
              alt="Hub food safety coordinator checking hot dal temperature with a digital probe"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-8 p-3.5 md:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={HUB_INSPECTION_PHOTO}
                  alt="Hub temperature check"
                  referrerPolicy="no-referrer"
                  className="md:hidden w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#66756D] truncate">
                    {activeHub?.neighbourhood} · Lead: {activeHub?.managerName}
                  </div>
                  <h2 className="font-display text-base md:text-xl font-bold text-[#154334] leading-tight truncate">
                    {activeHub?.name ?? t.hub.heading}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#4B5D54] shrink-0">
                <span>
                  Hub <strong className="text-[#154334]">{atHubBatches.length}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  In <strong className="text-[#C86D0B]">{incomingBatches.length}</strong>
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF9EF] border border-[#F5A623]/40 px-3 py-2 text-[11px] md:text-xs font-medium text-[#6B4A08] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#C86D0B] shrink-0" />
              <span>{t.safetyNote}</span>
            </div>
          </div>
        </div>
      </div>

      {/* At-Hub Safety Recheck Queue */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-bold text-[#17231D]">
          {t.hub.recheckTitle} ({atHubBatches.length})
        </h3>

        {atHubBatches.length === 0 ? (
          <div className="bg-white border border-[#E5DFD2] rounded-xl p-8 text-center text-sm text-[#66756D]">
            All batches at the hub have been inspected and dispatched. Incoming Leg 1 pickups will appear here as drivers drop them off.
          </div>
        ) : (
          atHubBatches.map((batch) => {
            const sp = evaluateBatchSpoilage(batch, referenceTimeMs);
            const measuredTemp = tempInputs[batch.id] ?? sp.tempC;
            const visualOk = visualChecks[batch.id] ?? true;
            const pkgOk = pkgChecks[batch.id] ?? true;
            const note = notesInputs[batch.id] ?? '';
            const linkedJob = state.deliveries.find(
              (j) => j.batchId === batch.id && j.status === 'At Hub',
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
                        <span>{batch.confirmedServings} servings ({batch.diet})</span>
                        {linkedJob && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Destination: <strong className="text-[#17231D]">{linkedJob.centreName}</strong></span>
                          </>
                        )}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#17231D]">
                        {batch.restaurantName} — {batch.dishSummary}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                        <StatusIndicator status={sp.status} compact />
                        <span aria-hidden="true">·</span>
                        <span>Danger clock: <strong className="font-mono">{sp.dangerMinutes}m</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Safe left: <strong className="font-mono">{sp.safeTimeLeftMinutes}m</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Gas index: <strong className="font-mono">{sp.gasIndex}/100</strong></span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      openBatchTwin(batch.id);
                      onOpenTwin(batch.id);
                    }}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg border border-[#154334] text-[#154334] hover:bg-[#E6F0EC] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Box className="w-4 h-4" />
                    <span>Inspect 3D Twin</span>
                  </button>
                </div>

                {/* Recheck Inputs: Temperature, Look, Packaging */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Probe Temp (°C)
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
                      Look &amp; Aroma Check
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setVisualChecks((p) => ({ ...p, [batch.id]: true }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          visualOk ? 'bg-white text-[#146C38] shadow-xs' : 'text-[#4C5D54]'
                        }`}
                      >
                        Fresh
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisualChecks((p) => ({ ...p, [batch.id]: false }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          !visualOk ? 'bg-[#B91C1C] text-white' : 'text-[#4C5D54]'
                        }`}
                      >
                        Concern
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <div className="text-xs font-semibold text-[#4C5D54] mb-1">
                      Packaging Seal
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setPkgChecks((p) => ({ ...p, [batch.id]: true }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          pkgOk ? 'bg-white text-[#146C38] shadow-xs' : 'text-[#4C5D54]'
                        }`}
                      >
                        Intact
                      </button>
                      <button
                        type="button"
                        onClick={() => setPkgChecks((p) => ({ ...p, [batch.id]: false }))}
                        className={`min-h-[34px] rounded-md text-xs font-semibold ${
                          !pkgOk ? 'bg-[#B91C1C] text-white' : 'text-[#4C5D54]'
                        }`}
                      >
                        Damaged
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                      Inspector Notes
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
                      placeholder="Sealed steel vessels, fresh aroma"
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
                    className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#154334] hover:bg-[#0E3125] disabled:bg-[#66756D]/40 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.hub.acceptDispatch}</span>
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
                    className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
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

      {/* Incoming Leg 1 Batches */}
      <div className="bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-3">
        <h3 className="font-display text-base font-bold text-[#154334] inline-flex items-center gap-2">
          <Truck className="w-4.5 h-4.5" />
          <span>Incoming &amp; Matched Batches ({incomingBatches.length})</span>
        </h3>
        {incomingBatches.length === 0 ? (
          <p className="text-xs text-[#66756D]">No batches currently inbound to the hub.</p>
        ) : (
          <div className="divide-y divide-[#E5DFD2]">
            {incomingBatches.map((b) => {
              const sp = evaluateBatchSpoilage(b, referenceTimeMs);
              return (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-mono font-bold text-[#154334]">{b.id}</span> ·{' '}
                    <strong>{b.restaurantName}</strong> · {b.confirmedServings} servings ·{' '}
                    <span className="text-[#4C5D54]">{b.stage}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusIndicator status={sp.status} compact />
                    <button
                      type="button"
                      onClick={() => {
                        openBatchTwin(b.id);
                        onOpenTwin(b.id);
                      }}
                      className="font-semibold text-[#154334] hover:underline"
                    >
                      3D Twin
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
