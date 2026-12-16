import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronRight,
  GitBranch,
  HeartHandshake,
  Map as MapIcon,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Warehouse,
} from 'lucide-react';
import type { UserRole } from '../types';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';

interface OverviewLandingProps {
  onSelectRole: (role: UserRole) => void;
  onOpenTab: (tab: 'workspace' | 'foodTwin' | 'areaPool' | 'bengaluruMap') => void;
  onOpenBatchTwin: (batchId: string) => void;
  onRunEveningSim: () => void;
}

const PHOTO_COMMUNITY_FEAST =
  '/src/assets/images/bengaluru_community_feast_1797334427404.jpg';
const PHOTO_VOLUNTEER_SCOOTER =
  '/src/assets/images/bengaluru_volunteer_delivery_1797334427381.jpg';
const PHOTO_HUB_CHECK =
  '/src/assets/images/bengaluru_hub_inspection_1797334427897.jpg';
const PHOTO_TEMPLE_ANNADANA =
  '/src/assets/images/bengaluru_temple_annadana_1797334430372.jpg';
const PHOTO_KITCHEN_TRAYS =
  '/src/assets/images/surplus_meal_sample_1797331991059.jpg';

export const OverviewLanding: React.FC<OverviewLandingProps> = ({
  onSelectRole,
  onOpenTab,
  onOpenBatchTwin,
  onRunEveningSim,
}) => {
  const { state, referenceTimeMs, runAutoMatching } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const liveData = useMemo(() => {
    const areaBatches = state.batches.filter(
      (b) => b.areaId === state.activeAreaId,
    );
    const activeBatches = areaBatches
      .filter(
        (b) =>
          b.stage !== 'Expired' &&
          b.stage !== 'Cancelled' &&
          b.stage !== 'Delivered',
      )
      .map((batch) => ({
        batch,
        spoilage: evaluateBatchSpoilage(batch, referenceTimeMs),
      }))
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE');

    const confirmedServings = areaBatches
      .filter((b) => b.stage === 'Confirmed' || b.stage === 'Matched')
      .reduce((s, b) => s + b.confirmedServings, 0);
    const expectedServings = areaBatches
      .filter((b) => b.stage === 'Expected')
      .reduce((s, b) => s + b.expectedServings, 0);
    const deliveredServings = state.deliveries
      .filter((d) => d.status === 'Delivered')
      .reduce((s, d) => s + d.servings, 0);
    const openRequestsCount = state.requests.filter(
      (r) => r.status !== 'Delivered' && r.servingsNeeded > r.servingsAllocated,
    ).length;

    return {
      activeBatches: activeBatches.slice(0, 4),
      confirmedServings,
      expectedServings,
      deliveredServings,
      openRequestsCount,
    };
  }, [state, referenceTimeMs]);

  const moduleCards = [
    {
      title: '3D Food Spoilage Twin',
      shortTitle: '3D Food Twin',
      desc: 'Live cooling curves, VOC gas sensor, 300x spoilage simulation, and IoT JSON.',
      shortDesc: 'Live cooling, gas sensor & 300x simulation',
      image: PHOTO_KITCHEN_TRAYS,
      alt: 'Freshly prepared South Indian stainless steel trays ready for spoilage simulation',
      cta: 'Open 3D Twin',
      icon: Box,
      onClick: () => onOpenTab('foodTwin'),
    },
    {
      title: 'Area Pool & Temple Points',
      shortTitle: 'Area Pool',
      desc: 'Connected kitchens stream servings into one pool split by diet and safe window.',
      shortDesc: `${liveData.confirmedServings} confirmed · ${liveData.expectedServings} expected`,
      image: PHOTO_TEMPLE_ANNADANA,
      alt: 'Volunteers serving fresh hot rice and sambar at a Bengaluru granite temple courtyard',
      cta: 'View Area Pool',
      icon: GitBranch,
      onClick: () => onOpenTab('areaPool'),
    },
    {
      title: 'Bengaluru Rescue Map',
      shortTitle: 'Bengaluru Map',
      desc: '8 kitchens, 1 hub, 9 community centres, and moving volunteer scooters.',
      shortDesc: 'Basavanagudi–Jayanagar live routes',
      image: PHOTO_VOLUNTEER_SCOOTER,
      alt: 'Volunteer preparing insulated stainless steel tiffins for delivery in Basavanagudi',
      cta: 'Open Live Map',
      icon: MapIcon,
      onClick: () => onOpenTab('bengaluruMap'),
    },
  ];

  const roleShortcuts = [
    ['restaurant', t.roles.restaurant, Store],
    ['centre', t.roles.centre, HeartHandshake],
    ['driver', t.roles.driver, Truck],
    ['hub', t.roles.hub, Warehouse],
    ['admin', t.roles.admin, ShieldCheck],
  ] as const;

  return (
    <>
      {/* ===================================================================== */}
      {/* DEDICATED COMPACT MOBILE VIEW (< md) — Standard Small App Cards       */}
      {/* ===================================================================== */}
      <div className="md:hidden space-y-4 pb-4">
        {/* Compact Mobile Hero Card */}
        <section className="relative rounded-2xl overflow-hidden min-h-[176px] flex flex-col justify-end shadow-sm">
          <img
            src={PHOTO_COMMUNITY_FEAST}
            alt="Bengaluru community dining hall sharing freshly cooked meals"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A]/95 via-[#0F2D23]/65 to-[#0B221A]/25" />

          <div className="relative z-10 p-4 space-y-2.5">
            <div className="text-[11px] font-semibold text-[#F5A623]">
              Basavanagudi–Jayanagar · {t.demoDataLabel}
            </div>
            <h1 className="font-display text-xl font-bold leading-snug text-white">
              <span className="text-[#F5A623]">Good food,</span> to the right people, in time.
            </h1>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={onRunEveningSim}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#E68A12] active:bg-[#CF7809] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Evening Sim</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  runAutoMatching();
                  onOpenTab('bengaluruMap');
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/15 active:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Match Now</span>
              </button>
            </div>
          </div>
        </section>

        {/* Compact 3-Tile Live Metrics Row */}
        <section className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onOpenTab('areaPool')}
            className="rounded-xl bg-[#0F2D23] text-white p-2.5 text-left"
          >
            <div className="text-[10px] text-[#C7DDD4]">Confirmed</div>
            <div className="font-mono text-xl font-bold text-[#F5A623] leading-tight mt-0.5 tabular-nums">
              {liveData.confirmedServings}
            </div>
            <div className="text-[10px] text-[#C7DDD4]">servings</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('areaPool')}
            className="rounded-xl bg-white border border-[#E7E1D5] p-2.5 text-left"
          >
            <div className="text-[10px] text-[#66756D]">Expected</div>
            <div className="font-mono text-xl font-bold text-[#C86D0B] leading-tight mt-0.5 tabular-nums">
              {liveData.expectedServings}
            </div>
            <div className="text-[10px] text-[#66756D]">pre-close</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('bengaluruMap')}
            className="rounded-xl bg-white border border-[#E7E1D5] p-2.5 text-left"
          >
            <div className="text-[10px] text-[#66756D]">Served</div>
            <div className="font-mono text-xl font-bold text-[#146C38] leading-tight mt-0.5 tabular-nums">
              {liveData.deliveredServings}
            </div>
            <div className="text-[10px] text-[#66756D]">{liveData.openRequestsCount} open req</div>
          </button>
        </section>

        {/* Compact Horizontal Scroll Role Shortcuts */}
        <section className="space-y-1.5">
          <div className="text-xs font-bold text-[#16241E] px-0.5">Role Desks</div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {roleShortcuts.map(([role, label, Icon]) => (
              <button
                key={role}
                type="button"
                onClick={() => onSelectRole(role)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E7E1D5] active:bg-[#F2F7F5] text-xs font-semibold text-[#16241E] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                <Icon className="w-3.5 h-3.5 text-[#E68A12]" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Compact Module List Cards (Small Horizontal Thumbnail Rows) */}
        <section className="space-y-2">
          <div className="text-xs font-bold text-[#16241E] px-0.5">Live Modules</div>
          <div className="space-y-2">
            {moduleCards.map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="w-full rounded-xl bg-white border border-[#E7E1D5] active:bg-[#FAF8F3] p-2.5 flex items-center gap-3 text-left transition-colors"
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="w-13 h-13 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-sm text-[#16241E] truncate">
                    {card.shortTitle}
                  </div>
                  <div className="text-[11px] text-[#4B5D54] truncate mt-0.5">
                    {card.shortDesc}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#66756D] shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* Compact Live Rescue Batches List */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <div className="text-xs font-bold text-[#16241E]">Live Surplus Batches</div>
            <button
              type="button"
              onClick={() => onOpenTab('areaPool')}
              className="text-[11px] font-semibold text-[#C86D0B]"
            >
              See all
            </button>
          </div>
          <div className="rounded-xl bg-white border border-[#E7E1D5] divide-y divide-[#EFEAE0]">
            {liveData.activeBatches.map(({ batch, spoilage }) => (
              <div
                key={batch.id}
                className="p-2.5 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#66756D]">
                    <span className="font-bold text-[#154334]">{batch.id}</span>
                    <span>·</span>
                    <span>{spoilage.tempC}°C</span>
                    <span>·</span>
                    <span>{spoilage.safeTimeLeftMinutes}m left</span>
                  </div>
                  <div className="text-xs font-semibold text-[#16241E] truncate mt-0.5">
                    {batch.restaurantName}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusIndicator status={spoilage.status} compact />
                    <span className="text-[11px] text-[#4B5D54] truncate">
                      {batch.confirmedServings || batch.expectedServings} serv
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenBatchTwin(batch.id)}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#154334]/30 text-[11px] font-semibold text-[#154334] inline-flex items-center gap-1 shrink-0"
                >
                  <Box className="w-3 h-3" />
                  <span>3D</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP EDITORIAL VIEW (md+) — Clean, Balanced Proportions            */}
      {/* ===================================================================== */}
      <div className="hidden md:block space-y-12 pb-8">
        {/* 1. CLEAN FULL-BLEED DOCUMENTARY HERO */}
        <section className="relative rounded-[24px] overflow-hidden min-h-[400px] lg:min-h-[440px] flex flex-col justify-between shadow-[0_20px_50px_-24px_rgba(12,37,29,0.4)]">
          <img
            src={PHOTO_COMMUNITY_FEAST}
            alt="Bengaluru community dining hall where elders and volunteers share freshly cooked South Indian meals"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B221A]/90 via-[#123328]/72 to-[#0B221A]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A]/88 via-transparent to-[#0B221A]/20" />

          <div className="relative z-10 max-w-2xl px-8 lg:px-12 pt-10 lg:pt-12 pb-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F5A623]">
              <HeartHandshake className="w-4 h-4" />
              <span>Basavanagudi–Jayanagar · {t.demoDataLabel}</span>
            </div>

            <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-tight text-white">
              <span className="text-[#F5A623]">Good food,</span> to the right people, in time.
            </h1>

            <p className="text-sm text-[#E5EFEA] leading-relaxed max-w-lg">
              Real-time surplus rescue across Bengaluru kitchens, hubs, and community dining
              halls—guided by a live 3D cooling and spoilage twin.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onRunEveningSim}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#E68A12] hover:bg-[#CF7809] text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-[#E68A12]/25 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{t.common.runEveningSim}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenTab('foodTwin')}
                className="min-h-[44px] pl-1.5 pr-4 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-[#E68A12] text-white flex items-center justify-center shrink-0">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>3D Food Twin</span>
              </button>
            </div>
          </div>

          {/* Clean Live Footer Bar inside Hero */}
          <div className="relative z-10 px-8 lg:px-12 py-3.5 border-t border-white/15 bg-[#0B221A]/55 flex items-center justify-between gap-3">
            <div className="flex items-center gap-6 text-xs text-[#E5EFEA]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                <span>5°C–60°C Danger Clock Enforced</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                <span>Expired Batches Auto-Blocked</span>
              </span>
            </div>

            <div className="text-xs text-[#E5EFEA] font-mono tabular-nums">
              <strong className="text-[#F5A623] text-sm">{liveData.confirmedServings}</strong>{' '}
              confirmed · <strong>{liveData.expectedServings}</strong> expected ·{' '}
              <strong>{liveData.deliveredServings}</strong> served
            </div>
          </div>
        </section>

        {/* 2. LIVE BENGALURU PULSE */}
        <section className="grid grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Authentic 2-photo Documentary Collage + Live Pool Counter */}
          <div className="col-span-6 relative">
            <div className="grid grid-cols-12 gap-3.5 items-end">
              <div className="col-span-7">
                <div className="rounded-2xl overflow-hidden shadow-[0_14px_30px_-14px_rgba(21,67,52,0.2)] border-4 border-white">
                  <img
                    src={PHOTO_VOLUNTEER_SCOOTER}
                    alt="Bengaluru NGO volunteer strapping clean stainless steel food carriers onto a scooter beneath leafy trees"
                    referrerPolicy="no-referrer"
                    className="w-full h-48 object-cover"
                  />
                </div>
              </div>

              <div className="col-span-5">
                <motion.div
                  key={liveData.confirmedServings}
                  initial={{ scale: 0.96, opacity: 0.85 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="rounded-2xl bg-[#E68A12] text-white p-4 shadow-[0_12px_26px_-10px_rgba(230,138,18,0.38)]"
                >
                  <div className="text-xs font-medium text-white/90">Live Area Pool</div>
                  <div className="font-mono text-3xl font-bold mt-1 tabular-nums">
                    {liveData.confirmedServings}
                  </div>
                  <div className="text-[11px] text-white/90 mt-0.5">
                    servings ready right now
                  </div>
                </motion.div>
              </div>

              <div className="col-span-8 col-start-2 -mt-5 relative z-10">
                <div className="rounded-2xl overflow-hidden shadow-[0_16px_34px_-14px_rgba(21,67,52,0.22)] border-4 border-white">
                  <img
                    src={PHOTO_HUB_CHECK}
                    alt="Food safety coordinator checking hot dal temperature with a digital probe at the Bengaluru sort hub"
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover"
                  />
                </div>
              </div>

              <div className="col-span-3 flex justify-end pb-2">
                <div className="w-14 h-12 dot-pattern-saffron opacity-55" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Right: Live Interactive Surplus Feed */}
          <div className="col-span-6 space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C86D0B]">
                <ShieldCheck className="w-4 h-4" />
                <span>Live Rescue Feed</span>
              </div>
              <h2 className="font-display text-2xl lg:text-3xl font-bold text-[#16241E] leading-tight">
                Every batch tracked live from kitchen to table
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5D54] leading-relaxed">
                Select any active Bengaluru batch to open its live 3D cooling twin, or match{' '}
                {liveData.openRequestsCount} open centre requests.
              </p>
            </div>

            <div className="divide-y divide-[#E7E1D5] border-y border-[#E7E1D5]">
              {liveData.activeBatches.map(({ batch, spoilage }) => (
                <div
                  key={batch.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#66756D] font-mono">
                      <span className="font-bold text-[#154334]">{batch.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{batch.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{spoilage.tempC}°C</span>
                    </div>
                    <div className="font-semibold text-sm text-[#16241E] truncate">
                      {batch.restaurantName} —{' '}
                      <span className="font-normal text-[#4B5D54]">{batch.dishSummary}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs tabular-nums">
                      <StatusIndicator status={spoilage.status} compact />
                      <span className="text-[#4B5D54]">
                        Safe left {spoilage.safeTimeLeftMinutes}m
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenBatchTwin(batch.id)}
                    className="min-h-[36px] px-3 py-1.5 rounded-full border border-[#154334]/25 hover:border-[#154334] hover:bg-[#F2F7F5] text-xs font-semibold text-[#154334] inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D Twin</span>
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  runAutoMatching();
                  onOpenTab('bengaluruMap');
                }}
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#154334] hover:bg-[#0C251D] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#F5A623]" />
                <span>Match &amp; Dispatch Now</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenTab('areaPool')}
                className="min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#C86D0B] hover:text-[#154334] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Inspect Area Pool</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. WELL-PROPORTIONED 3-CARD MODULE SHOWCASE */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <div className="text-xs font-semibold text-[#C86D0B]">Explore Live Modules</div>
            <h2 className="font-display text-2xl font-bold text-[#16241E]">
              Three connected lenses on every evening rescue
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-5">
            {moduleCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  onClick={card.onClick}
                  className="editorial-card p-5 flex flex-col items-center text-center justify-between space-y-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
                >
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-bold text-[#16241E]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#4B5D54] leading-relaxed">{card.desc}</p>
                  </div>

                  <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-[#F4F0E7] shadow-sm">
                    <img
                      src={card.image}
                      alt={card.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <span className="min-h-[36px] px-3 py-1 text-xs font-bold text-[#C86D0B] group-hover:text-[#154334] inline-flex items-center gap-1.5 transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                    <span>{card.cta}</span>
                    <span className="w-5 h-5 rounded-full bg-[#E68A12] text-white flex items-center justify-center">
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. COMPACT 5-ROLE QUICK JUMP STRIP */}
        <section className="pt-4 border-t border-[#E7E1D5]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#16241E]">
                Switch directly into any role desk
              </h2>
              <p className="text-xs text-[#4B5D54]">
                Every upload, match, QR scan, or hub recheck syncs instantly across roles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {roleShortcuts.map(([role, label, Icon]) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => onSelectRole(role)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-white hover:bg-[#154334] text-[#16241E] hover:text-white border border-[#E7E1D5] hover:border-[#154334] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon className="w-3.5 h-3.5 text-[#E68A12]" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
