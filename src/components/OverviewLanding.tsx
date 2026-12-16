import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Box,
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
import {
  AnimatedNumber,
  EASE_PREMIUM,
  LiveDot,
  Magnetic,
  Marquee,
  Reveal,
  SafeRing,
  SplitWords,
  SpotlightCard,
  staggerChild,
  staggerParent,
} from './ui/motion';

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
      tickerBatches: activeBatches.slice(0, 10),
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

  // Rotating "now rescuing" spotlight in the hero
  const [spotIdx, setSpotIdx] = useState(0);
  const spotCount = liveData.activeBatches.length;
  useEffect(() => {
    if (spotCount < 2) return;
    const id = window.setInterval(() => setSpotIdx((i) => (i + 1) % spotCount), 3800);
    return () => window.clearInterval(id);
  }, [spotCount]);
  const spot = spotCount ? liveData.activeBatches[spotIdx % spotCount] : undefined;

  // Scroll-linked parallax
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], ['0%', '18%']);
  const heroTextY = useTransform(heroProgress, [0, 1], ['0%', '30%']);
  const heroFade = useTransform(heroProgress, [0, 0.8], [1, 0]);

  const collageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: collageProgress } = useScroll({
    target: collageRef,
    offset: ['start end', 'end start'],
  });
  const collageA = useTransform(collageProgress, [0, 1], [40, -40]);
  const collageB = useTransform(collageProgress, [0, 1], [-20, 50]);
  const collageC = useTransform(collageProgress, [0, 1], [70, -30]);

  const roleShortcuts = [
    ['restaurant', t.roles.restaurant, Store],
    ['centre', t.roles.centre, HeartHandshake],
    ['driver', t.roles.driver, Truck],
    ['hub', t.roles.hub, Warehouse],
    ['admin', t.roles.admin, ShieldCheck],
  ] as const;

  const ticker = (
    <Marquee speed={46} className="py-2.5">
      {liveData.tickerBatches.map(({ batch, spoilage }) => (
        <span
          key={batch.id}
          className="mx-5 inline-flex items-center gap-2 text-xs text-[#E5EFEA] whitespace-nowrap"
        >
          <LiveDot color={spoilage.status === 'SAFE' ? '#4ADE80' : '#F5A623'} />
          <span className="font-semibold text-white">{batch.restaurantName}</span>
          <span className="text-[#C7DDD4]">
            {batch.confirmedServings || batch.expectedServings} servings · {batch.stage}
          </span>
          <span className="font-mono text-[#F5A623] tabular-nums">{spoilage.tempC}°C</span>
          <span className="text-white/25 pl-3">✦</span>
        </span>
      ))}
    </Marquee>
  );

  return (
    <>
      {/* ===================================================================== */}
      {/* COMPACT MOBILE VIEW (< md)                                            */}
      {/* ===================================================================== */}
      <motion.div
        className="md:hidden space-y-4 pb-4"
        variants={staggerParent}
        initial="hidden"
        animate="show"
      >
        {/* Hero */}
        <motion.section
          variants={staggerChild}
          className="relative rounded-3xl overflow-hidden min-h-[210px] flex flex-col justify-end shadow-[0_18px_40px_-18px_rgba(12,37,29,0.55)]"
        >
          <img
            src={PHOTO_COMMUNITY_FEAST}
            alt="Bengaluru community dining hall sharing freshly cooked meals"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A] via-[#0F2D23]/70 to-[#0B221A]/10" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span className="glass-dark rounded-full px-2.5 py-1 text-[10px] font-semibold text-white inline-flex items-center gap-1.5 border border-white/10">
              <LiveDot color="#4ADE80" />
              Live · Basavanagudi
            </span>
            <span className="glass-dark rounded-full px-2.5 py-1 text-[10px] font-mono text-[#F5A623] border border-white/10">
              <AnimatedNumber value={liveData.confirmedServings} /> ready
            </span>
          </div>

          <div className="relative z-10 p-4 space-y-3">
            <h1 className="font-display text-[22px] font-bold leading-[1.15] text-white">
              <SplitWords
                text="Good food, to the right people, in time."
                wordClassName={(_, i) => (i < 2 ? 'text-shimmer' : undefined)}
                delay={0.15}
              />
            </h1>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={onRunEveningSim}
                className="btn-sheen min-h-[40px] px-4 py-1.5 rounded-full bg-gradient-to-r from-[#F5A623] to-[#E68A12] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(230,138,18,0.7)]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Evening Sim</span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => {
                  runAutoMatching();
                  onOpenTab('bengaluruMap');
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-full glass-dark border border-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Match Now</span>
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Metrics */}
        <motion.section variants={staggerChild} className="grid grid-cols-3 gap-2">
          {(
            [
              ['Confirmed', liveData.confirmedServings, 'servings', 'areaPool', true, '#F5A623'],
              ['Expected', liveData.expectedServings, 'pre-close', 'areaPool', false, '#C86D0B'],
              ['Served', liveData.deliveredServings, `${liveData.openRequestsCount} open req`, 'bengaluruMap', false, '#146C38'],
            ] as const
          ).map(([label, value, sub, tab, dark, color]) => (
            <motion.button
              key={label}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => onOpenTab(tab)}
              className={`relative overflow-hidden rounded-2xl p-2.5 text-left ${
                dark
                  ? 'bg-gradient-to-br from-[#154334] to-[#0C251D] text-white shadow-[0_10px_24px_-12px_rgba(12,37,29,0.7)]'
                  : 'editorial-card !rounded-2xl'
              }`}
            >
              {dark && (
                <span aria-hidden="true" className="absolute -right-6 -top-6 w-16 h-16 rounded-full bg-[#F5A623]/25 blur-xl" />
              )}
              <div className={`text-[10px] ${dark ? 'text-[#C7DDD4]' : 'text-[#66756D]'}`}>{label}</div>
              <div className="font-mono text-xl font-bold leading-tight mt-0.5" style={{ color }}>
                <AnimatedNumber value={value} />
              </div>
              <div className={`text-[10px] truncate ${dark ? 'text-[#C7DDD4]' : 'text-[#66756D]'}`}>{sub}</div>
            </motion.button>
          ))}
        </motion.section>

        {/* Roles */}
        <motion.section variants={staggerChild} className="space-y-1.5">
          <div className="text-xs font-bold text-[#16241E] px-0.5">Role Desks</div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3 px-3">
            {roleShortcuts.map(([role, label, Icon]) => (
              <motion.button
                key={role}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => onSelectRole(role)}
                className="min-h-[40px] pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-[#E7E1D5] text-xs font-semibold text-[#16241E] inline-flex items-center gap-2 shrink-0 whitespace-nowrap shadow-[0_4px_12px_-8px_rgba(21,67,52,0.3)]"
              >
                <span className="w-7 h-7 rounded-full bg-[#FEF1DC] flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 text-[#C86D0B]" />
                </span>
                <span>{label}</span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* Modules */}
        <motion.section variants={staggerChild} className="space-y-2">
          <div className="text-xs font-bold text-[#16241E] px-0.5">Live Modules</div>
          <div className="space-y-2">
            {moduleCards.map((card) => (
              <motion.button
                key={card.title}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={card.onClick}
                className="editorial-card w-full !rounded-2xl p-2.5 flex items-center gap-3 text-left"
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <img
                    src={card.image}
                    alt={card.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full glass flex items-center justify-center">
                    <card.icon className="w-3 h-3 text-[#154334]" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-sm text-[#16241E] truncate">
                    {card.shortTitle}
                  </div>
                  <div className="text-[11px] text-[#4B5D54] truncate mt-0.5">{card.shortDesc}</div>
                </div>
                <span className="w-7 h-7 rounded-full bg-[#F4F0E7] flex items-center justify-center shrink-0">
                  <ChevronRight className="w-4 h-4 text-[#154334]" />
                </span>
              </motion.button>
            ))}
          </div>
        </motion.section>

        {/* Live batches */}
        <motion.section variants={staggerChild} className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <div className="text-xs font-bold text-[#16241E] inline-flex items-center gap-1.5">
              <LiveDot color="#16A34A" /> Live Surplus Batches
            </div>
            <button
              type="button"
              onClick={() => onOpenTab('areaPool')}
              className="text-[11px] font-semibold text-[#C86D0B]"
            >
              See all
            </button>
          </div>
          <div className="editorial-card !rounded-2xl divide-y divide-[#EFEAE0] overflow-hidden">
            {liveData.activeBatches.map(({ batch, spoilage }) => (
              <div key={batch.id} className="p-2.5 flex items-center gap-2.5">
                <SafeRing minutesLeft={spoilage.safeTimeLeftMinutes} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#16241E] truncate">{batch.restaurantName}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusIndicator status={spoilage.status} compact />
                    <span className="text-[11px] text-[#4B5D54] font-mono truncate tabular-nums">
                      {batch.confirmedServings || batch.expectedServings} serv · {spoilage.tempC}°C
                    </span>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => onOpenBatchTwin(batch.id)}
                  className="min-h-[34px] px-2.5 py-1 rounded-full bg-[#154334] text-[11px] font-semibold text-white inline-flex items-center gap-1 shrink-0"
                >
                  <Box className="w-3 h-3" />
                  <span>3D</span>
                </motion.button>
              </div>
            ))}
          </div>
        </motion.section>
      </motion.div>

      {/* ===================================================================== */}
      {/* DESKTOP VIEW (md+)                                                    */}
      {/* ===================================================================== */}
      <div className="hidden md:block space-y-20 pb-8">
        {/* 1. CINEMATIC PARALLAX HERO */}
        <section
          ref={heroRef}
          className="relative rounded-[28px] overflow-hidden min-h-[520px] lg:min-h-[560px] flex flex-col justify-between shadow-[0_40px_80px_-40px_rgba(12,37,29,0.65)] ring-1 ring-black/5"
        >
          <motion.div className="absolute inset-x-0 -top-[10%] h-[120%]" style={{ y: heroImgY }}>
            <img
              src={PHOTO_COMMUNITY_FEAST}
              alt="Bengaluru community dining hall where elders and volunteers share freshly cooked South Indian meals"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center animate-ken-burns"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B221A]/95 via-[#123328]/70 to-[#0B221A]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A] via-transparent to-[#0B221A]/30" />

          <div className="relative z-10 grid grid-cols-12 gap-8 px-10 lg:px-14 pt-12 lg:pt-16">
            <motion.div className="col-span-7 space-y-6" style={{ y: heroTextY, opacity: heroFade }}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 rounded-full glass-dark border border-white/10 pl-2.5 pr-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <LiveDot color="#4ADE80" />
                <span>Live tonight · Basavanagudi–Jayanagar</span>
                <span className="text-white/30">|</span>
                <span className="text-[#F5A623]">{t.demoDataLabel}</span>
              </motion.div>

              <h1 className="font-display text-[clamp(2.4rem,4.6vw,4rem)] font-bold leading-[1.04] tracking-[-0.02em] text-white">
                <SplitWords
                  text="Good food, to the right people, in time."
                  wordClassName={(_, i) => (i < 2 ? 'text-shimmer' : undefined)}
                  delay={0.1}
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.55, ease: EASE_PREMIUM }}
                className="text-base text-[#E5EFEA]/90 leading-relaxed max-w-lg"
              >
                Real-time surplus rescue across Bengaluru kitchens, hubs and community dining
                halls — guided by a live 3D cooling and spoilage twin.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-4"
              >
                <Magnetic>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onRunEveningSim}
                    className="btn-sheen min-h-[50px] px-6 py-3 rounded-full bg-gradient-to-r from-[#F5A623] to-[#E68A12] text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_14px_34px_-10px_rgba(230,138,18,0.75)] whitespace-nowrap cursor-pointer"
                  >
                    <span>{t.common.runEveningSim}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Magnetic>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => onOpenTab('foodTwin')}
                  className="group min-h-[50px] pl-1.5 pr-5 py-1.5 rounded-full glass-dark border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-3 whitespace-nowrap cursor-pointer"
                >
                  <span className="relative w-10 h-10 rounded-full bg-white text-[#154334] flex items-center justify-center shrink-0">
                    <span className="absolute inset-0 rounded-full bg-white/60 animate-live-ping" />
                    <Play className="relative w-4 h-4 fill-current ml-0.5" />
                  </span>
                  <span>Explore 3D Food Twin</span>
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Floating live "now rescuing" card, cycles through batches */}
            <div className="col-span-5 flex justify-end items-start pt-6">
              <motion.div
                initial={{ opacity: 0, y: 30, rotate: 2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 1, delay: 0.5, ease: EASE_PREMIUM }}
                className="w-full max-w-[320px]"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="rounded-3xl glass border border-white/60 p-4 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.55)]"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#4B5D54]">
                    <span className="inline-flex items-center gap-1.5">
                      <LiveDot color="#16A34A" /> Now rescuing
                    </span>
                    <span className="font-mono text-[#66756D]">
                      {spotCount ? `${(spotIdx % spotCount) + 1}/${spotCount}` : '—'}
                    </span>
                  </div>
                  <div className="relative h-[112px] mt-3 overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {spot && (
                        <motion.div
                          key={spot.batch.id}
                          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                          transition={{ duration: 0.55, ease: EASE_PREMIUM }}
                          className="absolute inset-0 flex gap-3"
                        >
                          <SafeRing minutesLeft={spot.spoilage.safeTimeLeftMinutes} size={56} />
                          <div className="min-w-0 space-y-1">
                            <div className="font-mono text-[10px] text-[#66756D]">
                              {spot.batch.id} · {spot.batch.stage}
                            </div>
                            <div className="font-display font-bold text-[#16241E] leading-tight truncate">
                              {spot.batch.restaurantName}
                            </div>
                            <div className="text-xs text-[#4B5D54] line-clamp-2">{spot.batch.dishSummary}</div>
                            <div className="flex items-center gap-3 pt-0.5">
                              <StatusIndicator status={spot.spoilage.status} compact />
                              <span className="font-mono text-xs text-[#154334] font-bold tabular-nums">
                                {spot.spoilage.tempC}°C
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex gap-1 mt-1">
                    {liveData.activeBatches.map((b, i) => (
                      <span key={b.batch.id} className="h-1 flex-1 rounded-full bg-[#E7E1D5] overflow-hidden">
                        {i === spotIdx % Math.max(1, spotCount) && (
                          <motion.span
                            key={spotIdx}
                            className="block h-full bg-[#E68A12]"
                            initial={{ width: '0%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 3.8, ease: 'linear' }}
                          />
                        )}
                      </span>
                    ))}
                  </div>
                  {spot && (
                    <button
                      type="button"
                      onClick={() => onOpenBatchTwin(spot.batch.id)}
                      className="mt-3 w-full min-h-[38px] rounded-xl bg-[#154334] hover:bg-[#0C251D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" /> Open live 3D twin
                    </button>
                  )}
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Stat strip + live ticker */}
          <div className="relative z-10 mt-10">
            <div className="px-10 lg:px-14 pb-5 grid grid-cols-4 gap-4">
              {(
                [
                  ['Confirmed servings', liveData.confirmedServings, '#F5A623'],
                  ['Expected pre-close', liveData.expectedServings, '#FFFFFF'],
                  ['Served tonight', liveData.deliveredServings, '#4ADE80'],
                  ['Open centre requests', liveData.openRequestsCount, '#FFFFFF'],
                ] as const
              ).map(([label, value, color], i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.85 + i * 0.08, ease: EASE_PREMIUM }}
                  className="border-l border-white/15 pl-4"
                >
                  <div className="font-mono text-3xl font-bold" style={{ color }}>
                    <AnimatedNumber value={value} duration={1.6} />
                  </div>
                  <div className="text-[11px] text-[#C7DDD4] mt-0.5">{label}</div>
                </motion.div>
              ))}
            </div>
            <div className="border-t border-white/10 bg-[#0B221A]/60 backdrop-blur-md">{ticker}</div>
          </div>
        </section>

        {/* 2. LIVE BENGALURU PULSE */}
        <section className="grid grid-cols-12 gap-10 lg:gap-14 items-center">
          <div ref={collageRef} className="col-span-6 relative h-[420px]">
            <motion.div
              style={{ y: collageA }}
              className="absolute left-0 top-0 w-[62%] rounded-3xl overflow-hidden shadow-[0_30px_60px_-28px_rgba(21,67,52,0.45)] ring-4 ring-white"
            >
              <img
                src={PHOTO_VOLUNTEER_SCOOTER}
                alt="Bengaluru NGO volunteer strapping clean stainless steel food carriers onto a scooter beneath leafy trees"
                referrerPolicy="no-referrer"
                className="w-full h-60 object-cover hover:scale-105 transition-transform duration-[1.2s]"
              />
            </motion.div>

            <motion.div style={{ y: collageB }} className="absolute right-2 top-6 w-[34%] z-10">
              <SpotlightCard
                glow="rgba(255,255,255,0.35)"
                className="rounded-3xl bg-gradient-to-br from-[#F5A623] to-[#C86D0B] text-white p-5 shadow-[0_24px_50px_-18px_rgba(230,138,18,0.6)] overflow-hidden"
              >
                <div className="text-xs font-medium text-white/90 inline-flex items-center gap-1.5">
                  <LiveDot color="#FFFFFF" /> Live Area Pool
                </div>
                <div className="font-mono text-4xl font-bold mt-2">
                  <AnimatedNumber value={liveData.confirmedServings} />
                </div>
                <div className="text-[11px] text-white/90 mt-0.5">servings ready right now</div>
              </SpotlightCard>
            </motion.div>

            <motion.div
              style={{ y: collageC }}
              className="absolute left-[18%] bottom-0 w-[66%] rounded-3xl overflow-hidden shadow-[0_30px_60px_-24px_rgba(21,67,52,0.5)] ring-4 ring-white"
            >
              <img
                src={PHOTO_HUB_CHECK}
                alt="Food safety coordinator checking hot dal temperature with a digital probe at the Bengaluru sort hub"
                referrerPolicy="no-referrer"
                className="w-full h-48 object-cover hover:scale-105 transition-transform duration-[1.2s]"
              />
            </motion.div>

            <div className="absolute right-6 bottom-10 w-16 h-14 dot-pattern-saffron opacity-50" aria-hidden="true" />
          </div>

          <div className="col-span-6 space-y-6">
            <Reveal className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C86D0B] uppercase tracking-[0.14em]">
                <ShieldCheck className="w-4 h-4" />
                <span>Live Rescue Feed</span>
              </div>
              <h2 className="font-display text-3xl lg:text-[2.4rem] font-bold text-[#16241E] leading-[1.1] tracking-tight">
                Every batch tracked live, kitchen to table.
              </h2>
              <p className="text-sm text-[#4B5D54] leading-relaxed max-w-md">
                Open any active batch's live 3D cooling twin, or match{' '}
                <strong className="text-[#154334]">{liveData.openRequestsCount}</strong> open centre
                requests in one tap.
              </p>
            </Reveal>

            <motion.div
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="space-y-2"
            >
              {liveData.activeBatches.map(({ batch, spoilage }) => (
                <motion.div
                  key={batch.id}
                  layout
                  variants={staggerChild}
                  whileHover={{ x: 4 }}
                  className="group editorial-card !rounded-2xl p-3 flex items-center gap-3.5"
                >
                  <SafeRing minutesLeft={spoilage.safeTimeLeftMinutes} size={44} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2 text-[11px] text-[#66756D] font-mono">
                      <span className="font-bold text-[#154334]">{batch.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{batch.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{spoilage.tempC}°C</span>
                    </div>
                    <div className="font-semibold text-sm text-[#16241E] truncate">
                      {batch.restaurantName}{' '}
                      <span className="font-normal text-[#4B5D54]">— {batch.dishSummary}</span>
                    </div>
                    <StatusIndicator status={spoilage.status} compact />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenBatchTwin(batch.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-full border border-[#154334]/20 group-hover:bg-[#154334] group-hover:text-white group-hover:border-[#154334] text-xs font-semibold text-[#154334] inline-flex items-center gap-1.5 shrink-0 transition-colors duration-300 cursor-pointer"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D Twin</span>
                  </button>
                </motion.div>
              ))}
            </motion.div>

            <Reveal delay={0.1} className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.18}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => {
                    runAutoMatching();
                    onOpenTab('bengaluruMap');
                  }}
                  className="btn-sheen min-h-[46px] px-5 py-2 rounded-full bg-[#154334] hover:bg-[#0C251D] text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_12px_28px_-12px_rgba(12,37,29,0.7)] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F5A623]" />
                  <span>Match &amp; Dispatch Now</span>
                </motion.button>
              </Magnetic>

              <button
                type="button"
                onClick={() => onOpenTab('areaPool')}
                className="group min-h-[46px] px-4 py-2 rounded-full text-sm font-semibold text-[#C86D0B] hover:text-[#154334] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Inspect Area Pool</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </Reveal>
          </div>
        </section>

        {/* 3. MODULE SHOWCASE — spotlight cards */}
        <section className="space-y-8">
          <Reveal className="flex items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="text-xs font-semibold text-[#C86D0B] uppercase tracking-[0.14em]">
                Explore Live Modules
              </div>
              <h2 className="font-display text-3xl lg:text-[2.4rem] font-bold text-[#16241E] leading-[1.1] tracking-tight">
                Three connected lenses on every evening rescue.
              </h2>
            </div>
            <p className="text-sm text-[#4B5D54] max-w-xs leading-relaxed">
              All modules read from one shared live store — every change ripples everywhere instantly.
            </p>
          </Reveal>

          <motion.div
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-3 gap-5"
          >
            {moduleCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div key={card.title} variants={staggerChild}>
                  <SpotlightCard
                    onClick={card.onClick}
                    className="group editorial-card !rounded-3xl p-2.5 cursor-pointer h-full"
                  >
                    <div className="relative h-44 rounded-[18px] overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover scale-105 group-hover:scale-[1.15] transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A]/70 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 font-mono text-[11px] font-bold text-white/90 glass-dark rounded-full px-2 py-0.5 border border-white/10">
                        0{i + 1}
                      </span>
                      <span className="absolute bottom-3 left-3 w-9 h-9 rounded-xl glass flex items-center justify-center">
                        <Icon className="w-4.5 h-4.5 text-[#154334]" />
                      </span>
                    </div>
                    <div className="p-3 pt-4 space-y-1.5">
                      <h3 className="font-display text-lg font-bold text-[#16241E]">{card.title}</h3>
                      <p className="text-xs text-[#4B5D54] leading-relaxed">{card.desc}</p>
                      <div className="pt-2 text-xs font-bold text-[#C86D0B] group-hover:text-[#154334] inline-flex items-center gap-1.5 transition-colors">
                        <span>{card.cta}</span>
                        <span className="w-6 h-6 rounded-full bg-[#E68A12] group-hover:bg-[#154334] text-white flex items-center justify-center transition-all duration-500 group-hover:translate-x-1">
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* 4. ROLE DESKS — dark band */}
        <Reveal>
          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#154334] via-[#0F2D23] to-[#0C251D] px-10 py-9 text-white">
            <div aria-hidden="true" className="absolute -right-20 -top-24 w-80 h-80 rounded-full bg-[#F5A623]/20 blur-3xl" />
            <div aria-hidden="true" className="absolute -left-10 -bottom-32 w-72 h-72 rounded-full bg-[#4ADE80]/10 blur-3xl" />
            <div className="relative flex items-center justify-between gap-8">
              <div className="space-y-1.5 max-w-md">
                <h2 className="font-display text-2xl font-bold tracking-tight">Step into any role desk.</h2>
                <p className="text-sm text-[#C7DDD4]">
                  Every upload, match, QR scan or hub recheck syncs instantly across all five roles.
                </p>
              </div>

              <div className="flex flex-wrap justify-end items-center gap-2.5">
                {roleShortcuts.map(([role, label, Icon]) => (
                  <motion.button
                    key={role}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    type="button"
                    onClick={() => onSelectRole(role)}
                    className="group min-h-[44px] pl-1.5 pr-4 py-1.5 rounded-full bg-white/8 hover:bg-white border border-white/15 hover:border-white text-white hover:text-[#154334] text-xs font-semibold inline-flex items-center gap-2 transition-colors duration-300 cursor-pointer whitespace-nowrap"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#F5A623]/20 group-hover:bg-[#FEF1DC] flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4 text-[#F5A623] group-hover:text-[#C86D0B]" />
                    </span>
                    <span>{label}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </section>
        </Reveal>
      </div>
    </>
  );
};
