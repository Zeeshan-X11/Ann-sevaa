import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  Navigation,
  QrCode,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import {
  TRANSLATIONS,
  localizeDriverStatus,
  localizeJobStatus,
} from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';
import { MapScooterVignette } from './Illustrations';

interface DriverModuleProps {
  onOpenTwin?: (batchId: string) => void;
}

export const DriverModule: React.FC<DriverModuleProps> = () => {
  const {
    state,
    referenceTimeMs,
    driverAcceptJob,
    driverDeclineJob,
    driverScanQrAndAdvance,
    simulateDriverTimeout,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const [selectedDriverId, setSelectedDriverId] = useState<string>(() => {
    const alertedJob = state.deliveries.find((j) => j.status === 'Awaiting Driver');
    if (alertedJob) return alertedJob.driverId;
    return state.drivers[0]?.id ?? 'D-01';
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [qrInputMap, setQrInputMap] = useState<Record<string, string>>({});
  const [scanErrorMap, setScanErrorMap] = useState<Record<string, string>>({});

  // 1s countdown ticker for 3-minute driver response deadline
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeDriver =
    state.drivers.find((d) => d.id === selectedDriverId) ?? state.drivers[0];

  const visibleJobs = useMemo(() => {
    if (!activeDriver) return [];
    return state.deliveries.filter(
      (job) => job.status !== 'Cancelled' && job.driverId === activeDriver.id,
    );
  }, [state.deliveries, activeDriver]);

  const formatCountdown = (deadlineMs: number) => {
    const remSec = Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleScanStop = (jobId: string, expectedBatchId: string, quickFill = false) => {
    const code = quickFill ? expectedBatchId : (qrInputMap[jobId] ?? expectedBatchId);
    const res = driverScanQrAndAdvance(jobId, code);
    if (!res.ok) {
      setScanErrorMap((prev) => ({ ...prev, [jobId]: res.error ?? 'QR verification failed.' }));
    } else {
      setScanErrorMap((prev) => ({ ...prev, [jobId]: '' }));
    }
  };

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Light Architectural Volunteer & Fleet Banner */}
      <div className="editorial-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="hidden md:flex md:col-span-4 bg-[#FCF2EC] border-r border-[#F3E2D8] items-center justify-center p-4">
            <MapScooterVignette className="max-w-[200px]" />
          </div>
          <div className="md:col-span-8 p-3.5 md:p-5 flex flex-col justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#EA6C53] truncate">
                {t.driver.bannerSub}
              </div>
              <h2 className="font-display text-base md:text-xl font-bold text-[#2A2F38] leading-tight">
                {t.driver.heading}
              </h2>
              <p className="text-[11px] md:text-xs text-[#6B7280] mt-0.5 hidden sm:block">
                {t.driver.autoReassignNote}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#EFEAE0]">
              <div className="text-xs text-[#4C5D54] tabular-nums">
                {t.driver.signedInAs}{' '}
                <strong className="text-[#17231D]">{activeDriver?.name}</strong> ·{' '}
                <span>{activeDriver?.vehicle}</span> ·{' '}
                <span className="font-mono font-semibold text-[#139A78]">
                  {activeDriver?.completedDeliveries ?? 0} {t.common.completed}
                </span>
              </div>

              <select
                value={activeDriver?.id ?? ''}
                onChange={(e) => setSelectedDriverId(e.target.value)}
                aria-label="Switch Active Driver"
                className="w-full sm:w-auto min-h-[38px] px-2.5 py-1 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs md:text-sm font-medium"
              >
                {state.drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} · {d.partnerType} ({localizeDriverStatus(d.status, state.language)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Active Dispatch Cards for Signed-In Driver */}
      {visibleJobs.length === 0 ? (
        <div className="bg-white border border-[#E5DFD2] rounded-xl p-8 text-center space-y-2">
          <p className="font-display text-base font-bold text-[#17231D]">
            {t.driver.noPickupsTitle}
          </p>
          <p className="text-xs text-[#4C5D54] max-w-md mx-auto">
            {t.driver.noPickupsSub}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleJobs.map((job) => {
            const batch = state.batches.find((b) => b.id === job.batchId);
            const sp = batch ? evaluateBatchSpoilage(batch, referenceTimeMs) : null;
            const nextStop = job.stops.find((s) => !s.completed);
            const scanErr = scanErrorMap[job.id];

            return (
              <div
                key={job.id}
                className="bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4"
              >
                {/* Job Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E5DFD2]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#66756D] font-mono">
                      <span className="font-bold text-[#154334]">{job.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.batchId}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {job.routeMode === 'direct'
                          ? t.driver.directExpress
                          : `${t.driver.viaHubLeg} ${job.leg}`}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#17231D]">
                      {job.restaurantName} → {job.centreName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4C5D54] tabular-nums">
                      <span>
                        <strong>{job.driverName}</strong> ({job.driverPartnerType})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        <strong className="font-mono text-[#17231D]">{job.servings}</strong> {t.common.servings}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {job.estimatedDistanceKm} km (~{job.estimatedMinutes}m)
                      </span>
                      {sp && (
                        <>
                          <span aria-hidden="true">·</span>
                          <StatusIndicator status={sp.status} compact />
                        </>
                      )}
                    </div>
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#139A78]">
                    {localizeJobStatus(job.status, state.language)}
                  </span>
                </div>

                {/* State 1: Awaiting Driver Acceptance (with 3-min Auto-Reassign Timer) */}
                {job.status === 'Awaiting Driver' && (
                  <div className="rounded-xl bg-[#FEF9EC] border border-[#F0D99C] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#8E5B05]">
                        <BellRing className="w-4.5 h-4.5" />
                        <span>{t.driver.incomingAlert}</span>
                      </div>
                      <div className="font-mono text-sm font-bold text-[#B91C1C] inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="w-4 h-4" />
                        <span>{t.driver.autoReassignIn} {formatCountdown(job.responseDeadlineMs)}</span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#78350F] bg-white/80 border border-[#F0D99C] rounded-lg px-3 py-2">
                      {t.driver.pickupAlertMessage}{' '}
                      <strong className="text-[#17231D]">
                        {job.restaurantName} ({job.batchId} · {job.servings} {t.common.servings})
                      </strong>
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => driverAcceptJob(job.id)}
                        className="min-h-[44px] px-5 py-2 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-sm font-semibold inline-flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t.driver.accept}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => driverDeclineJob(job.id)}
                        className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D8D1C2] bg-white hover:bg-[#FEF2F2] text-[#B91C1C] text-sm font-semibold inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>{t.driver.decline}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => simulateDriverTimeout(job.id)}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E5A724] text-[#78350F] hover:bg-[#FDE68A]/50 text-xs font-semibold"
                      >
                        {t.driver.simulateTimeout}
                      </button>
                    </div>
                  </div>
                )}

                {/* Ordered Stop List + QR Scan Handover */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-7 space-y-2">
                    <div className="text-xs font-semibold text-[#4C5D54] flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 text-[#154334]" />
                      <span>{t.driver.orderedStops}</span>
                    </div>
                    <ol className="space-y-2">
                      {job.stops.map((stop, idx) => (
                        <li
                          key={stop.id}
                          className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                            stop.completed
                              ? 'bg-[#F2F7F5] border-[#B7D7C8] text-[#146C38]'
                              : nextStop?.id === stop.id
                                ? 'bg-[#FAF8F3] border-[#154334] text-[#17231D]'
                                : 'bg-white border-[#E5DFD2] text-[#66756D]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono font-bold w-5 h-5 rounded-full bg-white border border-current flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="font-semibold">{stop.label}</div>
                              <div className="text-[11px] opacity-80">
                                {stop.completed
                                  ? `QR ${stop.batchId} · ${t.driver.completedStopPrompt}`
                                  : nextStop?.id === stop.id
                                    ? t.driver.nextStopPrompt
                                    : t.driver.upcomingStopPrompt}
                              </div>
                            </div>
                          </div>
                          {stop.completed && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* QR Verification Box */}
                  <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#E5DFD2] rounded-xl p-4 space-y-3">
                    {job.status === 'Delivered' ? (
                      <div className="text-center py-4 space-y-1">
                        <CheckCircle2 className="w-8 h-8 text-[#146C38] mx-auto" />
                        <div className="font-display font-bold text-sm text-[#146C38]">
                          {t.driver.deliveredVerified}
                        </div>
                        <p className="text-xs text-[#4C5D54]">
                          {job.servings} {t.common.servings} → {job.centreName}
                        </p>
                      </div>
                    ) : job.status === 'At Hub' ? (
                      <div className="text-center py-3 space-y-1.5">
                        <AlertTriangle className="w-7 h-7 text-[#C9880C] mx-auto" />
                        <div className="font-display font-bold text-sm text-[#17231D]">
                          {t.driver.awaitingHubTitle}
                        </div>
                        <p className="text-xs text-[#4C5D54]">
                          {t.driver.awaitingHubSub}
                        </p>
                      </div>
                    ) : job.status !== 'Awaiting Driver' && nextStop ? (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#154334] inline-flex items-center gap-1.5">
                              <QrCode className="w-4 h-4" />
                              <span>{t.driver.qrHandoverTitle}</span>
                            </div>
                            <p className="text-[11px] text-[#4C5D54] mt-0.5">
                              {t.driver.scanLabelFor} <strong>{nextStop.label}</strong>
                            </p>
                          </div>
                          <QrCodeBox value={job.batchId} size={58} />
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={qrInputMap[job.id] ?? job.batchId}
                            onChange={(e) =>
                              setQrInputMap((prev) => ({
                                ...prev,
                                [job.id]: e.target.value,
                              }))
                            }
                            placeholder={job.batchId}
                            className="flex-1 min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#D8D1C2] bg-white font-mono text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleScanStop(job.id, job.batchId, false)}
                            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-xs font-semibold whitespace-nowrap"
                          >
                            {nextStop.kind === 'pickup-restaurant'
                              ? t.driver.confirmPickup
                              : t.driver.confirmDrop}
                          </button>
                        </div>

                        {scanErr && (
                          <p className="text-xs font-semibold text-[#B91C1C]">{scanErr}</p>
                        )}
                      </>
                    ) : (
                      <div className="text-xs text-[#66756D] text-center py-4">
                        {t.driver.acceptToUnlock}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
