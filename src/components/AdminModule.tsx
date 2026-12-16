import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Box,
  CheckCircle2,
  History,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';

interface AdminModuleProps {
  onOpenTwin: (batchId: string) => void;
  onJumpToMap: () => void;
}

export const AdminModule: React.FC<AdminModuleProps> = ({
  onOpenTwin,
  onJumpToMap,
}) => {
  const {
    state,
    referenceTimeMs,
    openBatchTwin,
    runAutoMatching,
    adminOverrideMatch,
    acknowledgeAlarm,
    startEveningSimulation,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  // Admin Override Form state
  const [overrideBatchId, setOverrideBatchId] = useState<string>(
    state.batches.find((b) => b.stage === 'Confirmed')?.id ?? state.batches[0]?.id ?? '',
  );
  const [overrideReqId, setOverrideReqId] = useState<string>(
    state.requests.find((r) => r.status !== 'Delivered')?.id ?? state.requests[0]?.id ?? '',
  );
  const [overrideServings, setOverrideServings] = useState<number>(20);
  const [overrideReason, setOverrideReason] = useState<string>(
    'Senior residence early dinner priority',
  );
  const [overrideError, setOverrideError] = useState<string>('');

  // History inspector batch selector
  const [historyBatchId, setHistoryBatchId] = useState<string>(
    state.batches[0]?.id ?? 'B-101',
  );

  // Live KPI Calculations
  const metrics = useMemo(() => {
    const servingsRescued = state.batches
      .filter((b) => b.stage !== 'Expected' && b.stage !== 'Expired' && b.stage !== 'Cancelled')
      .reduce((sum, b) => sum + b.confirmedServings, 0);

    const peopleServed = state.deliveries
      .filter((j) => j.status === 'Delivered')
      .reduce((sum, j) => sum + j.servings, 0);

    const foodExpiredServings = state.batches
      .filter((b) => b.stage === 'Expired')
      .reduce((sum, b) => sum + (b.confirmedServings || b.expectedServings), 0);

    const activeDriversCount = state.drivers.filter(
      (d) => d.status === 'On Delivery' || d.status === 'Alerted',
    ).length;

    const completedWithTime = state.deliveries.filter(
      (j) => j.status === 'Delivered' && typeof j.actualDurationMinutes === 'number',
    );
    const avgDeliveryMin =
      completedWithTime.length > 0
        ? Math.round(
            completedWithTime.reduce(
              (s, j) => s + (j.actualDurationMinutes ?? 20),
              0,
            ) / completedWithTime.length,
          )
        : 21;

    const unmetReqs = state.requests.filter(
      (r) => r.status !== 'Delivered' && r.servingsNeeded > r.servingsAllocated,
    );
    const unmetServings = unmetReqs.reduce(
      (s, r) => s + Math.max(0, r.servingsNeeded - r.servingsAllocated),
      0,
    );

    return {
      servingsRescued,
      peopleServed,
      foodExpiredServings,
      activeDriversCount,
      avgDeliveryMin,
      unmetCount: unmetReqs.length,
      unmetServings,
    };
  }, [state.batches, state.deliveries, state.drivers, state.requests]);

  const inspectedBatch =
    state.batches.find((b) => b.id === historyBatchId) ?? state.batches[0];

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOverrideError('');
    const res = adminOverrideMatch({
      batchId: overrideBatchId,
      requestId: overrideReqId,
      servings: Math.max(1, overrideServings),
      reason: overrideReason,
    });
    if (!res.ok) {
      setOverrideError(res.error ?? 'Blocked by hard safety rules.');
    }
  };

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Header & Quick Actions */}
      <div className="editorial-card p-3.5 md:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base md:text-xl font-bold text-[#154334]">
            {t.admin.heading}
          </h2>
          <p className="text-[11px] md:text-xs text-[#4C5D54] mt-0.5">
            Real-time overview across kitchens, hubs, centres, volunteers, and safety alarms.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={runAutoMatching}
            className="min-h-[38px] md:min-h-[42px] px-3 md:px-4 py-1.5 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-xs md:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F5C443]" />
            <span>{t.admin.runAutoMatch}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              startEveningSimulation();
              onJumpToMap();
            }}
            className="min-h-[38px] md:min-h-[42px] px-3 md:px-4 py-1.5 rounded-lg bg-[#E5A724] hover:bg-[#D49717] text-[#17231D] text-xs md:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Evening Sim</span>
          </button>
        </div>
      </div>

      {/* 6 Live KPI Strip (Compact 3x2 grid on mobile, 6-col on desktop) */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 md:gap-3">
        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.servingsRescued}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#154334] mt-0.5 tabular-nums">
            {metrics.servingsRescued}
          </div>
          <div className="text-[10px] text-[#66756D] hidden sm:block">Confirmed active</div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.peopleServed}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#146C38] mt-0.5 tabular-nums">
            {metrics.peopleServed}
          </div>
          <div className="text-[10px] text-[#66756D] hidden sm:block">Delivered meals</div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.foodExpired}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#B91C1C] mt-0.5 tabular-nums">
            {metrics.foodExpiredServings}
          </div>
          <div className="text-[10px] text-[#66756D] hidden sm:block">Blocked / discarded</div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.activeDrivers}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#17231D] mt-0.5 tabular-nums">
            {metrics.activeDriversCount}/{state.drivers.length}
          </div>
          <div className="text-[10px] text-[#66756D] hidden sm:block">En route / alerted</div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.avgDeliveryTime}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#17231D] mt-0.5 tabular-nums">
            {metrics.avgDeliveryMin}m
          </div>
          <div className="text-[10px] text-[#66756D] hidden sm:block">Target &lt; 35m</div>
        </div>

        <div className="bg-white border border-[#E5DFD2] rounded-xl p-2.5 md:p-3.5">
          <div className="text-[10px] md:text-xs text-[#66756D] truncate">{t.admin.unmetRequests}</div>
          <div className="font-mono text-lg md:text-2xl font-bold text-[#B45309] mt-0.5 tabular-nums">
            {metrics.unmetCount}
          </div>
          <div className="text-[10px] text-[#66756D] tabular-nums truncate">
            {metrics.unmetServings} open
          </div>
        </div>
      </div>

      {/* Alarms Banner if any active */}
      {state.alarms.length > 0 && (
        <div className="bg-white border border-[#FCA5A5] rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#B91C1C] inline-flex items-center gap-2">
              <AlertOctagon className="w-5 h-5" />
              <span>Safety Alarms ({state.alarms.filter((a) => !a.acknowledged).length} unacknowledged)</span>
            </h3>
          </div>
          <div className="divide-y divide-[#FEE2E2]">
            {state.alarms.slice(0, 6).map((alm) => (
              <div
                key={alm.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#991B1B]">{alm.title}</div>
                  <div className="text-[#4C5D54]">{alm.message}</div>
                </div>
                {!alm.acknowledged ? (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlarm(alm.id)}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] text-[#B91C1C] font-semibold"
                  >
                    Acknowledge
                  </button>
                ) : (
                  <span className="text-[#66756D]">Acknowledged</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Matching Decisions + Admin Score Override */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 cols: Why Each Match Was Made */}
        <div className="lg:col-span-7 bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#154334]">
                Matching Decisions &amp; Explanations
              </h3>
              <p className="text-xs text-[#4C5D54]">
                Weights: Urgency 35% · Safe time left 30% · Distance 20% · Quantity fit 15%. Supports splitting batches across centres.
              </p>
            </div>
            <span className="font-mono text-xs text-[#66756D] tabular-nums">
              {state.matches.length} matches
            </span>
          </div>

          <div className="divide-y divide-[#E5DFD2] max-h-[380px] overflow-y-auto pr-1">
            {state.matches.map((m) => (
              <div key={m.id} className="py-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-mono font-bold text-[#154334]">
                    {m.id} · Batch {m.batchId} · {m.servings} servings ·{' '}
                    {m.routeMode === 'direct' ? 'Direct' : 'Via Hub'}
                    {m.isAdminOverride && ' · Admin Override'}
                  </div>
                  <span className="font-mono font-bold text-[#17231D] tabular-nums">
                    Score {m.score.total}/100
                  </span>
                </div>
                <p className="text-xs text-[#4C5D54] leading-relaxed">{m.explanation}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 cols: Admin Score Override (Hard Safety Rules Locked) */}
        <form
          onSubmit={handleOverrideSubmit}
          className="lg:col-span-5 bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-3.5"
        >
          <div className="pb-2 border-b border-[#E5DFD2]">
            <h3 className="font-display text-base font-bold text-[#154334]">
              {t.admin.overrideTitle}
            </h3>
            <p className="text-xs text-[#4C5D54] mt-0.5">
              Override score ranking to prioritize a centre. Diet, allergen, open-status, and 240-min arrival safety rules can <strong>never</strong> be bypassed.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
              Select Batch
            </label>
            <select
              value={overrideBatchId}
              onChange={(e) => setOverrideBatchId(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
            >
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.restaurantName} ({b.diet}, {Math.max(0, b.confirmedServings - b.allocatedServings)} avail, {b.stage})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
              Select Centre Request
            </label>
            <select
              value={overrideReqId}
              onChange={(e) => setOverrideReqId(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-medium"
            >
              {state.requests.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} · {r.centreName} ({r.dietNeed}, {Math.max(0, r.servingsNeeded - r.servingsAllocated)} open)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                Servings to Allocate
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={overrideServings}
                onChange={(e) => setOverrideServings(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                Override Reason
              </label>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs"
              />
            </div>
          </div>

          {overrideError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] p-3 text-xs font-semibold text-[#B91C1C]">
              {overrideError}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Validate Safety &amp; Apply Override</span>
          </button>
        </form>
      </div>

      {/* Batch Lifecycle History + Live Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Batch History */}
        <div className="lg:col-span-6 bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold text-[#154334] inline-flex items-center gap-2">
              <History className="w-4.5 h-4.5" />
              <span>Full Batch History</span>
            </h3>
            <select
              value={inspectedBatch?.id ?? ''}
              onChange={(e) => setHistoryBatchId(e.target.value)}
              className="min-h-[38px] px-2.5 py-1 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs font-mono"
            >
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.restaurantName} ({b.stage})
                </option>
              ))}
            </select>
          </div>

          {inspectedBatch && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FAF8F3] border border-[#E5DFD2] rounded-lg p-3">
                <div>
                  <span className="font-mono font-bold text-[#154334]">{inspectedBatch.id}</span> ·{' '}
                  <strong>{inspectedBatch.stage}</strong> · {inspectedBatch.dishSummary}
                </div>
                <div className="flex items-center gap-2">
                  <StatusIndicator
                    status={evaluateBatchSpoilage(inspectedBatch, referenceTimeMs).status}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => {
                      openBatchTwin(inspectedBatch.id);
                      onOpenTwin(inspectedBatch.id);
                    }}
                    className="font-semibold text-[#154334] hover:underline inline-flex items-center gap-1"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D Twin</span>
                  </button>
                </div>
              </div>

              <ol className="space-y-2.5">
                {inspectedBatch.history.map((h, i) => (
                  <li key={`${h.timestamp}-${i}`} className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-[#154334] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#17231D]">
                        {h.stage} · <span className="font-normal text-[#4C5D54]">{h.actor}</span>
                      </div>
                      <div className="text-[#4C5D54]">{h.note}</div>
                      <div className="font-mono text-[10px] text-[#66756D]">
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Live System Activity Log */}
        <div className="lg:col-span-6 bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#154334]">
              Activity Log
            </h3>
            <span className="font-mono text-xs text-[#66756D] tabular-nums">
              {state.logs.length} events
            </span>
          </div>

          <div className="divide-y divide-[#E5DFD2] max-h-[340px] overflow-y-auto pr-1">
            {state.logs.map((entry) => (
              <div key={entry.id} className="py-2.5 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#17231D]">
                    {entry.action}{' '}
                    <span className="font-normal text-[#66756D]">· {entry.role}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#66756D] tabular-nums">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-[#4C5D54]">{entry.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
