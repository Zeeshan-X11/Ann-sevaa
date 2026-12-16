import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Flame,
  AlertOctagon,
  Radio,
  Cpu,
  ArrowLeft,
} from 'lucide-react';
import type { FoodCategory, LiveSensorReading, ReheatEvent } from '../types';
import {
  computeSpoilage,
  generateSpoilageSeries,
  parseLiveSensorJson,
} from '../lib/spoilageEngine';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import {
  TRANSLATIONS,
  localizeDiet,
  localizeFoodCategory,
  localizeStage,
} from '../i18n/translations';
import { FoodTwin3D } from './FoodTwin3D';
import { StatusIndicator } from './StatusIndicator';
import { QrCodeBox } from './QrCodeBox';

const FOOD_CATEGORIES: FoodCategory[] = [
  'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  'Rice & Sambar',
  'Biryani / Pulav',
  'Non-Veg Curry & Rice',
  'Dry Sabzi & Chapati',
  'Curd Rice & Sides',
];

const DEFAULT_LIVE_JSON = JSON.stringify(
  {
    deviceId: 'AS-001',
    batchId: 'B-101',
    tempC: 54.2,
    humidity: 61,
    gasIndex: 22,
    timestamp: 'ISO-8601',
  },
  null,
  2,
);

function playAlarmBeep(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(780, ctx.currentTime);
    osc.frequency.setValueAtTime(590, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.34);
  } catch {
    // Audio playback blocked before interaction
  }
}

interface FoodTwinModuleProps {
  deskLabel?: string;
  onBackToDesk?: () => void;
}

export const FoodTwinModule: React.FC<FoodTwinModuleProps> = ({
  deskLabel,
  onBackToDesk,
}) => {
  const {
    state,
    referenceTimeMs,
    openBatchTwin,
    updateBatchSensorMode,
    triggerRedAlarm,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const availableBatches = useMemo(() => {
    if (state.activeRole === 'restaurant') {
      const restId =
        state.activeRestaurantId ??
        state.restaurants.find((r) => r.areaId === state.activeAreaId)?.id ??
        'R-01';
      return state.batches.filter((b) => b.restaurantId === restId);
    }
    if (state.activeRole === 'hub') {
      return state.batches.filter(
        (b) => b.areaId === state.activeAreaId || b.id === state.selectedTwinBatchId,
      );
    }
    return state.batches;
  }, [
    state.activeRole,
    state.activeRestaurantId,
    state.activeAreaId,
    state.selectedTwinBatchId,
    state.restaurants,
    state.batches,
  ]);

  const selectedBatch = useMemo(
    () =>
      availableBatches.find((b) => b.id === state.selectedTwinBatchId) ??
      availableBatches[0],
    [availableBatches, state.selectedTwinBatchId],
  );

  // Local interactive simulator parameters synced when selectedBatch changes
  const [foodCategory, setFoodCategory] = useState<FoodCategory>(
    selectedBatch?.foodCategory ?? 'South Indian Thali (Rice, Dal, Sabzi, Roti)',
  );
  const [cookedTimeInput, setCookedTimeInput] = useState<string>('19:30');
  const [startTempC, setStartTempC] = useState<number>(selectedBatch?.startTempC ?? 80);
  const [roomTempC, setRoomTempC] = useState<number>(selectedBatch?.roomTempC ?? 27);
  const [humidity, setHumidity] = useState<number>(selectedBatch?.humidity ?? 61);
  const [covered, setCovered] = useState<boolean>(selectedBatch?.covered ?? true);
  const [reheatEvents, setReheatEvents] = useState<ReheatEvent[]>([]);

  // Playback & elapsed slider (0..720 minutes = 0..12 hours)
  const [elapsedMinutes, setElapsedMinutes] = useState<number>(45);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 60 | 300>(60);
  const [muted, setMuted] = useState<boolean>(false);

  // Data source toggle: Simulated vs Live device
  const [dataSource, setDataSource] = useState<'simulated' | 'live'>('simulated');
  const [liveJsonText, setLiveJsonText] = useState<string>(DEFAULT_LIVE_JSON);
  const [liveReading, setLiveReading] = useState<LiveSensorReading | undefined>(undefined);
  const [liveJsonError, setLiveJsonError] = useState<string>('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const prevStatusRef = useRef<string>('SAFE');

  // Sync twin inputs whenever user clicks a different batch from Map/Restaurant/Centre/Hub
  useEffect(() => {
    if (!selectedBatch) return;
    setFoodCategory(selectedBatch.foodCategory);
    setStartTempC(selectedBatch.startTempC);
    setRoomTempC(selectedBatch.roomTempC);
    setHumidity(selectedBatch.humidity);
    setCovered(selectedBatch.covered);
    setReheatEvents(selectedBatch.reheatEvents);
    setDataSource(selectedBatch.sensorMode);
    if (selectedBatch.liveSensor) {
      setLiveReading(selectedBatch.liveSensor);
      setLiveJsonText(JSON.stringify(selectedBatch.liveSensor, null, 2));
    } else {
      setLiveJsonText(
        JSON.stringify(
          {
            deviceId: 'AS-001',
            batchId: selectedBatch.id,
            tempC: 54.2,
            humidity: selectedBatch.humidity,
            gasIndex: 22,
            timestamp: 'ISO-8601',
          },
          null,
          2,
        ),
      );
    }
    const cookedDate = new Date(selectedBatch.cookedAt);
    const hh = String(cookedDate.getHours()).padStart(2, '0');
    const mm = String(cookedDate.getMinutes()).padStart(2, '0');
    setCookedTimeInput(`${hh}:${mm}`);
    const diffMin = Math.max(
      0,
      Math.min(720, Math.round((referenceTimeMs - cookedDate.getTime()) / 60000)),
    );
    setElapsedMinutes(diffMin);
    setIsPlaying(false);
  }, [selectedBatch?.id]);

  // Playback timer: at 1x = 1 sim min per 60 real sec; 60x = 1 sim min/sec; 300x = 5 sim min/sec!
  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = 100;
    const id = window.setInterval(() => {
      setElapsedMinutes((prev) => {
        const deltaSimMin = (tickMs / 60000) * speedMultiplier;
        const next = prev + deltaSimMin;
        if (next >= 720) {
          setIsPlaying(false);
          return 720;
        }
        return next;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speedMultiplier]);

  const metrics = useMemo(
    () =>
      computeSpoilage({
        foodCategory,
        startTempC,
        roomTempC,
        humidity,
        covered,
        elapsedMinutes,
        reheatEvents,
        sensorMode: dataSource,
        liveSensor: liveReading,
      }),
    [
      foodCategory,
      startTempC,
      roomTempC,
      humidity,
      covered,
      elapsedMinutes,
      reheatEvents,
      dataSource,
      liveReading,
    ],
  );

  const series = useMemo(
    () =>
      generateSpoilageSeries({
        foodCategory,
        startTempC,
        roomTempC,
        humidity,
        covered,
        reheatEvents,
      }),
    [foodCategory, startTempC, roomTempC, humidity, covered, reheatEvents],
  );

  // Fire alarm notification + sound when entering DO_NOT_SERVE (Red)
  useEffect(() => {
    if (metrics.status === 'DO_NOT_SERVE' && prevStatusRef.current !== 'DO_NOT_SERVE') {
      triggerRedAlarm(selectedBatch?.id ?? 'TWIN-SIM', metrics.statusReason);
      if (!muted) {
        playAlarmBeep(audioCtxRef);
      }
    }
    prevStatusRef.current = metrics.status;
  }, [metrics.status, metrics.statusReason, muted, selectedBatch?.id, triggerRedAlarm]);

  // Periodic gentle beep while in red alarm unless muted
  useEffect(() => {
    if (metrics.status !== 'DO_NOT_SERVE' || muted) return;
    const interval = window.setInterval(() => {
      playAlarmBeep(audioCtxRef);
    }, 3500);
    return () => window.clearInterval(interval);
  }, [metrics.status, muted]);

  const handleApplyLiveJson = () => {
    const parsed = parseLiveSensorJson(liveJsonText);
    if (parsed.error || !parsed.reading) {
      setLiveJsonError(parsed.error ?? 'Invalid sensor reading JSON.');
      return;
    }
    setLiveJsonError('');
    setLiveReading(parsed.reading);
    setDataSource('live');
    if (selectedBatch) {
      updateBatchSensorMode(selectedBatch.id, 'live', parsed.reading);
    }
  };

  const handleApplyPreset = (preset: 'safe' | 'warn' | 'red') => {
    const bId = selectedBatch?.id ?? 'B-101';
    const sample =
      preset === 'safe'
        ? { deviceId: 'AS-001', batchId: bId, tempC: 58.4, humidity: 58, gasIndex: 16, timestamp: new Date().toISOString() }
        : preset === 'warn'
          ? { deviceId: 'AS-001', batchId: bId, tempC: 37.8, humidity: 71, gasIndex: 44, timestamp: new Date().toISOString() }
          : { deviceId: 'AS-001', batchId: bId, tempC: 31.2, humidity: 78, gasIndex: 74, timestamp: new Date().toISOString() };
    const text = JSON.stringify(sample, null, 2);
    setLiveJsonText(text);
    setLiveJsonError('');
    setLiveReading(sample);
    setDataSource('live');
    if (selectedBatch) {
      updateBatchSensorMode(selectedBatch.id, 'live', sample);
    }
  };

  const handleReheat = () => {
    if (elapsedMinutes < 5) return;
    setReheatEvents((prev) => [
      ...prev,
      { atElapsedMinutes: Math.round(elapsedMinutes), reheatedToC: 82 },
    ]);
  };

  const formatHoursMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  // SVG Chart helper path builder
  const chartW = 460;
  const chartH = 150;
  const padL = 36;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const tempPath = series
    .map((pt, i) => {
      const x = padL + (pt.minute / 720) * plotW;
      const y = padT + (1 - Math.max(0, Math.min(100, pt.tempC)) / 100) * plotH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const gasPath = series
    .map((pt, i) => {
      const x = padL + (pt.minute / 720) * plotW;
      const y = padT + (1 - Math.max(0, Math.min(100, pt.gasIndex)) / 100) * plotH;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const cursorX = padL + (elapsedMinutes / 720) * plotW;
  const dangerTopY = padT + (1 - 60 / 100) * plotH;
  const dangerBotY = padT + (1 - 5 / 100) * plotH;

  return (
    <div className="space-y-5">
      {/* Red Spoilage Alarm Banner */}
      {metrics.status === 'DO_NOT_SERVE' && (
        <div
          role="alert"
          className="rounded-xl bg-[#B91C1C] text-white px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-6 h-6 shrink-0 mt-0.5 animate-alarm-flash" />
            <div>
              <p className="font-display font-bold text-base">
                {t.foodTwin.doNotServeTitle}
              </p>
              <p className="text-sm text-white/90">
                {metrics.statusReason} {t.foodTwin.doNotServeSuffix}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? t.foodTwin.alarmMuted : t.foodTwin.muteAlarm}</span>
          </button>
        </div>
      )}

      {/* Top Batch Picker & Mandatory Safety Note */}
      <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {onBackToDesk && (
            <button
              type="button"
              onClick={onBackToDesk}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#F3EFE7] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#139A78]" />
              <span>{t.nav.backTo} {deskLabel ?? t.tabs.mobileDesk}</span>
            </button>
          )}
          <label className="text-xs font-semibold text-[#4C5D54]" htmlFor="twin-batch-select">
            {state.activeRole === 'restaurant' ? t.foodTwin.yourKitchenBatch : t.foodTwin.inspectBatch}
          </label>
          {availableBatches.length === 0 ? (
            <span className="text-xs font-medium text-[#6B7280] bg-[#FAF8F3] border border-[#E5DFD2] rounded-lg px-3 py-2">
              {t.foodTwin.noKitchenBatches}
            </span>
          ) : (
            <select
              id="twin-batch-select"
              value={selectedBatch?.id ?? ''}
              onChange={(e) => openBatchTwin(e.target.value)}
              className="min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-medium text-[#17231D] focus:outline-none focus:ring-2 focus:ring-[#154334]"
            >
              {availableBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} · {b.restaurantName} ({b.confirmedServings || b.expectedServings} {t.common.servShort} · {localizeStage(b.stage, state.language)})
                </option>
              ))}
            </select>
          )}
          <StatusIndicator status={metrics.status} />
        </div>
      </div>

      {/* Primary Split: 3D Viewport + Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 7 cols: 3D Scene + Time Bar + Live Telemetry Strip */}
        <div className="xl:col-span-7 space-y-4">
          <FoodTwin3D
            metrics={metrics}
            covered={covered}
            batchId={selectedBatch?.id ?? 'B-101'}
            deviceId={liveReading?.deviceId ?? 'AS-001'}
            elapsedMinutes={elapsedMinutes}
          />

          {/* Time Controls Bar */}
          <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPlaying ? t.foodTwin.pause : t.foodTwin.play}</span>
                </button>

                <div className="flex items-center gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                  {([1, 60, 300] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpeedMultiplier(spd)}
                      className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold transition-colors tabular-nums ${
                        speedMultiplier === spd
                          ? 'bg-white text-[#154334] shadow-xs'
                          : 'text-[#4C5D54] hover:text-[#17231D]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setElapsedMinutes(0);
                    setReheatEvents([]);
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-lg border border-[#E5DFD2] hover:bg-[#F3EFE6] text-xs font-semibold text-[#17231D] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.foodTwin.reset0h}</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#E5DFD2] hover:bg-[#F3EFE6] text-xs font-medium text-[#4C5D54] inline-flex items-center gap-1.5"
                  aria-label="Toggle alarm sound"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{muted ? t.foodTwin.muted : t.foodTwin.soundOn}</span>
                </button>
                <div className="text-right tabular-nums">
                  <div className="text-[11px] text-[#66756D]">{t.foodTwin.elapsedCooked}</div>
                  <div className="font-mono text-base font-bold text-[#154334]">
                    {formatHoursMins(elapsedMinutes)} / 12h
                  </div>
                </div>
              </div>
            </div>

            {/* 0-12 Hour Slider */}
            <div className="space-y-1">
              <input
                type="range"
                min={0}
                max={720}
                step={1}
                value={Math.round(elapsedMinutes)}
                onChange={(e) => {
                  setIsPlaying(false);
                  setElapsedMinutes(Number(e.target.value));
                }}
                aria-label="Time elapsed in minutes (0 to 12 hours)"
                className="w-full accent-[#154334] h-2 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#66756D] tabular-nums">
                <span>0h</span>
                <span>2h</span>
                <span>4h</span>
                <span>6h</span>
                <span>8h</span>
                <span>10h</span>
                <span>12h</span>
              </div>
            </div>
          </div>

          {/* 4 Live Readout Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-[#E5DFD2] rounded-xl p-3.5">
              <div className="text-xs text-[#66756D]">{t.common.safeTimeLeft}</div>
              <div
                className={`font-mono text-2xl font-bold mt-1 tabular-nums ${
                  metrics.status === 'DO_NOT_SERVE'
                    ? 'text-[#B91C1C]'
                    : metrics.status === 'USE_NOW'
                      ? 'text-[#B45309]'
                      : 'text-[#154334]'
                }`}
              >
                {metrics.safeTimeLeftMinutes > 0
                  ? formatHoursMins(metrics.safeTimeLeftMinutes)
                  : '0m'}
              </div>
              <div className="text-[11px] text-[#66756D] mt-0.5">{t.foodTwin.until240m}</div>
            </div>

            <div className="bg-white border border-[#E5DFD2] rounded-xl p-3.5">
              <div className="text-xs text-[#66756D]">{t.common.temperature}</div>
              <div className="font-mono text-2xl font-bold mt-1 text-[#17231D] tabular-nums">
                {metrics.tempC.toFixed(1)}°C
              </div>
              <div className="text-[11px] text-[#66756D] mt-0.5">
                {metrics.tempC >= 5 && metrics.tempC <= 60
                  ? t.foodTwin.insideDangerZone
                  : t.foodTwin.above60Hot}
              </div>
            </div>

            <div className="bg-white border border-[#E5DFD2] rounded-xl p-3.5">
              <div className="text-xs text-[#66756D]">{t.common.dangerClock}</div>
              <div className="font-mono text-2xl font-bold mt-1 text-[#17231D] tabular-nums">
                {metrics.dangerMinutes}m
              </div>
              <div className="text-[11px] text-[#66756D] mt-0.5">
                120m · 240m
              </div>
            </div>

            <div className="bg-white border border-[#E5DFD2] rounded-xl p-3.5">
              <div className="text-xs text-[#66756D]">{t.common.gasIndex}</div>
              <div className="font-mono text-2xl font-bold mt-1 text-[#17231D] tabular-nums">
                {metrics.gasIndex.toFixed(0)}/100
              </div>
              <div className="text-[11px] text-[#66756D] mt-0.5">
                RH {metrics.humidity}% · {dataSource === 'live' ? t.foodTwin.liveDevice : t.foodTwin.simulated}
              </div>
            </div>
          </div>

          {/* Charts: Temperature & Gas Index over 0–12 hours */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Temperature Cooling Curve */}
            <div className="bg-white border border-[#E5DFD2] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-sm font-semibold text-[#17231D]">
                  {t.foodTwin.coolingCurveTitle}
                </h3>
                <span className="font-mono text-xs text-[#66756D] tabular-nums">
                  k={covered ? '0.012' : '0.020'}
                </span>
              </div>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
                {/* 5-60C Danger Zone shaded band */}
                <rect
                  x={padL}
                  y={dangerTopY}
                  width={plotW}
                  height={dangerBotY - dangerTopY}
                  fill="#FEF3C7"
                  opacity="0.7"
                />
                <text x={padL + 6} y={dangerTopY + 13} fontSize="10" fill="#92400E" fontFamily="monospace">
                  5°C – 60°C Danger Zone
                </text>

                {/* Horizontal gridlines */}
                {[0, 25, 60, 80, 100].map((val) => {
                  const y = padT + (1 - val / 100) * plotH;
                  return (
                    <g key={val}>
                      <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#E5DFD2" strokeDasharray={val === 60 ? '4 3' : undefined} />
                      <text x={padL - 6} y={y + 3} fontSize="10" textAnchor="end" fill="#66756D" fontFamily="monospace">
                        {val}°
                      </text>
                    </g>
                  );
                })}

                {/* Cooling path */}
                <path d={tempPath} fill="none" stroke="#154334" strokeWidth="2.5" />

                {/* Current time cursor */}
                <line x1={cursorX} y1={padT} x2={cursorX} y2={padT + plotH} stroke="#C9880C" strokeWidth="2" strokeDasharray="3 2" />
                <circle
                  cx={cursorX}
                  cy={padT + (1 - Math.max(0, Math.min(100, metrics.tempC)) / 100) * plotH}
                  r="4.5"
                  fill="#C9880C"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                {[0, 3, 6, 9, 12].map((hr) => {
                  const x = padL + (hr / 12) * plotW;
                  return (
                    <text key={hr} x={x} y={chartH - 6} fontSize="10" textAnchor="middle" fill="#66756D" fontFamily="monospace">
                      {hr}h
                    </text>
                  );
                })}
              </svg>
            </div>

            {/* Gas Index Curve */}
            <div className="bg-white border border-[#E5DFD2] rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-sm font-semibold text-[#17231D]">
                  {t.foodTwin.gasCurveTitle}
                </h3>
                <span className="font-mono text-xs text-[#66756D] tabular-nums">
                  {t.foodTwin.alertThreshold}
                </span>
              </div>
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto">
                {/* Critical red threshold band */}
                <rect
                  x={padL}
                  y={padT}
                  width={plotW}
                  height={(1 - 65 / 100) * plotH}
                  fill="#FEE2E2"
                  opacity="0.65"
                />
                {[0, 38, 65, 100].map((val) => {
                  const y = padT + (1 - val / 100) * plotH;
                  return (
                    <g key={val}>
                      <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#E5DFD2" strokeDasharray={val === 65 ? '4 3' : undefined} />
                      <text x={padL - 6} y={y + 3} fontSize="10" textAnchor="end" fill="#66756D" fontFamily="monospace">
                        {val}
                      </text>
                    </g>
                  );
                })}

                <path d={gasPath} fill="none" stroke="#B45309" strokeWidth="2.5" />

                <line x1={cursorX} y1={padT} x2={cursorX} y2={padT + plotH} stroke="#154334" strokeWidth="2" strokeDasharray="3 2" />
                <circle
                  cx={cursorX}
                  cy={padT + (1 - Math.max(0, Math.min(100, metrics.gasIndex)) / 100) * plotH}
                  r="4.5"
                  fill={metrics.gasIndex >= 65 ? '#B91C1C' : '#B45309'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                {[0, 3, 6, 9, 12].map((hr) => {
                  const x = padL + (hr / 12) * plotW;
                  return (
                    <text key={hr} x={x} y={chartH - 6} fontSize="10" textAnchor="middle" fill="#66756D" fontFamily="monospace">
                      {hr}h
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Inputs, Reheat Proof, Data Source Toggle (Simulated / Live Device JSON), QR */}
        <div className="xl:col-span-5 space-y-4">
          {/* Data Source Toggle */}
          <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-[#17231D]">
                {t.foodTwin.sensorSourceTitle}
              </h3>
              <div className="flex items-center gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setDataSource('simulated');
                    if (selectedBatch) updateBatchSensorMode(selectedBatch.id, 'simulated');
                  }}
                  className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    dataSource === 'simulated'
                      ? 'bg-white text-[#154334] shadow-xs'
                      : 'text-[#4C5D54]'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{t.foodTwin.simulated}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDataSource('live')}
                  className={`min-h-[36px] px-3 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    dataSource === 'live'
                      ? 'bg-white text-[#154334] shadow-xs'
                      : 'text-[#4C5D54]'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>{t.foodTwin.liveDevice}</span>
                </button>
              </div>
            </div>

            {dataSource === 'live' && (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-[#4C5D54]">
                  {t.foodTwin.liveJsonHint}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('safe')}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E5DFD2] hover:bg-[#F3EFE6]"
                  >
                    {t.status.SAFE}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('warn')}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E5DFD2] hover:bg-[#F3EFE6]"
                  >
                    {t.status.USE_NOW}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('red')}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    {t.status.DO_NOT_SERVE}
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={liveJsonText}
                  onChange={(e) => setLiveJsonText(e.target.value)}
                  className="w-full font-mono text-xs p-2.5 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-[#17231D] focus:outline-none focus:ring-2 focus:ring-[#154334]"
                />
                {liveJsonError && (
                  <p className="text-xs text-[#B91C1C] font-medium">{liveJsonError}</p>
                )}
                <button
                  type="button"
                  onClick={handleApplyLiveJson}
                  className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-xs font-semibold transition-colors"
                >
                  {t.foodTwin.applyLiveReading}
                </button>
              </div>
            )}
          </div>

          {/* Food & Environment Parameters */}
          <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 space-y-3.5">
            <h3 className="font-display text-sm font-semibold text-[#17231D]">
              {t.foodTwin.simParamsTitle}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4C5D54] mb-1">
                  {t.foodTwin.foodTypeLabel}
                </label>
                <select
                  value={foodCategory}
                  onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {localizeFoodCategory(cat, state.language)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4C5D54] mb-1">
                  {t.foodTwin.cookedTimeLabel}
                </label>
                <input
                  type="time"
                  value={cookedTimeInput}
                  onChange={(e) => setCookedTimeInput(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4C5D54] mb-1">
                  {t.foodTwin.vesselLidLabel}
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE6] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setCovered(true)}
                    className={`min-h-[34px] rounded-md text-xs font-semibold ${
                      covered ? 'bg-white text-[#154334] shadow-xs' : 'text-[#4C5D54]'
                    }`}
                  >
                    {t.foodTwin.covered}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCovered(false)}
                    className={`min-h-[34px] rounded-md text-xs font-semibold ${
                      !covered ? 'bg-white text-[#154334] shadow-xs' : 'text-[#4C5D54]'
                    }`}
                  >
                    {t.foodTwin.uncovered}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#4C5D54]">{t.foodTwin.startTempLabel}</span>
                  <span className="font-mono font-semibold tabular-nums">{startTempC}°C</span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={95}
                  value={startTempC}
                  onChange={(e) => setStartTempC(Number(e.target.value))}
                  className="w-full accent-[#154334]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#4C5D54]">{t.foodTwin.roomTempLabel}</span>
                  <span className="font-mono font-semibold tabular-nums">{roomTempC}°C</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={40}
                  value={roomTempC}
                  onChange={(e) => setRoomTempC(Number(e.target.value))}
                  className="w-full accent-[#154334]"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#4C5D54]">{t.foodTwin.ambientHumidityLabel}</span>
                  <span className="font-mono font-semibold tabular-nums">{humidity}% RH</span>
                </div>
                <input
                  type="range"
                  min={25}
                  max={95}
                  value={humidity}
                  onChange={(e) => setHumidity(Number(e.target.value))}
                  className="w-full accent-[#154334]"
                />
              </div>
            </div>

            {/* Reheat Demonstration Button */}
            <div className="pt-2 border-t border-[#E5DFD2] flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[#4C5D54]">
                {t.foodTwin.reheatRuleNote}
                {reheatEvents.length > 0 && (
                  <span className="font-mono text-[#A16A06]"> · {reheatEvents.length}x</span>
                )}
              </div>
              <button
                type="button"
                onClick={handleReheat}
                className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#C9880C] text-[#8E5B05] hover:bg-[#FEF9EC] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5" />
                <span>{t.foodTwin.reheatBtn}</span>
              </button>
            </div>
          </div>

          {/* Batch Identity & QR Card */}
          {selectedBatch && (
            <div className="bg-white border border-[#E5DFD2] rounded-xl p-4 flex items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-[#66756D]">
                  {selectedBatch.id} · {localizeStage(selectedBatch.stage, state.language)} · {localizeDiet(selectedBatch.diet, state.language)}
                </div>
                <h4 className="font-display font-semibold text-base text-[#17231D] truncate">
                  {selectedBatch.restaurantName}
                </h4>
                <p className="text-xs text-[#4C5D54] line-clamp-2">
                  {selectedBatch.dishSummary}
                </p>
                <p className="text-xs text-[#66756D] tabular-nums">
                  {selectedBatch.confirmedServings || selectedBatch.expectedServings} {t.common.servings} · {selectedBatch.pickupWindowStart}–{selectedBatch.pickupWindowEnd}
                </p>
              </div>
              <QrCodeBox value={selectedBatch.id} size={76} label={selectedBatch.id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
