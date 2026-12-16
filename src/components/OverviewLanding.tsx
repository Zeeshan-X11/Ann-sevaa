import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Users,
  Utensils,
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
const PHOTO_DIGNITY =
  '/src/assets/images/community_meal_dignity_1797331991320.jpg';
const CAUSE_PHOTOS = [
  PHOTO_KITCHEN_TRAYS,
  PHOTO_TEMPLE_ANNADANA,
  PHOTO_DIGNITY,
  PHOTO_VOLUNTEER_SCOOTER,
];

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
  const heroTextY = useTransform(heroProgress, [0, 1], ['0%', '22%']);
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
      {/* DESKTOP VIEW (md+) — warm charity-landing layout                      */}
      {/* ===================================================================== */}
      <div className="hidden md:block pb-4">
        {/* 1. FULL-BLEED HERO */}
        <section
          ref={heroRef}
          className="relative mx-[calc(50%-50vw)] -mt-1 min-h-[600px] lg:min-h-[640px] overflow-hidden flex items-center"
        >
          <motion.div className="absolute inset-x-0 -top-[8%] h-[116%]" style={{ y: heroImgY }}>
            <img
              src={PHOTO_COMMUNITY_FEAST}
              alt="Bengaluru community dining hall where elders and volunteers share freshly cooked South Indian meals"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center animate-ken-burns"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#1B0F06]/90 via-[#1B0F06]/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#1B0F06]/70 to-transparent" />

          <motion.div
            style={{ y: heroTextY, opacity: heroFade }}
            className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-10 py-20"
          >
            <div className="max-w-[640px] space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE_PREMIUM }}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white"
              >
                <HeartHandshake className="w-4 h-4 text-[#F5A623]" />
                Welcome to Anna Seva
              </motion.div>

              <h1 className="font-display text-[clamp(2.6rem,5vw,4.2rem)] font-bold leading-[1.06] tracking-[-0.02em] text-white">
                <SplitWords
                  text="Rescue surplus food, one warm meal at a time"
                  wordClassName={(_, i) => (i < 3 ? 'text-[#F5A623]' : undefined)}
                  delay={0.1}
                />
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.55, ease: EASE_PREMIUM }}
                className="text-base text-white/85 leading-relaxed max-w-lg"
              >
                We connect Bengaluru kitchens with old-age homes, orphanages and temple
                serving points, so good food reaches the right people while it is still safe.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.7, ease: EASE_PREMIUM }}
                className="flex flex-wrap items-center gap-6 pt-1"
              >
                <Magnetic>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={onRunEveningSim}
                    className="btn-sheen min-h-[52px] px-7 rounded-full bg-[#EE7A12] hover:bg-[#D96A08] text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_14px_34px_-10px_rgba(238,122,18,0.8)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.common.runEveningSim}
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </Magnetic>

                <button
                  type="button"
                  onClick={() => onOpenTab('foodTwin')}
                  className="group inline-flex items-center gap-3 text-white text-sm font-bold cursor-pointer"
                >
                  Watch 3D Food Twin
                  <span className="relative w-12 h-12 rounded-full bg-[#EE7A12] flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(238,122,18,0.9)] group-hover:scale-110 transition-transform">
                    <span className="absolute inset-0 rounded-full bg-[#EE7A12]/60 animate-live-ping" />
                    <Play className="relative w-4 h-4 fill-current ml-0.5" />
                  </span>
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.95 }}
                className="flex flex-wrap items-start gap-x-12 gap-y-4 pt-8"
              >
                <ul className="space-y-2.5 text-sm text-white font-medium">
                  {['5°C–60°C danger clock enforced', 'Expired batches auto-blocked'].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EE7A12] flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="max-w-[230px] min-h-[64px]">
                  <div className="font-bold text-white text-sm inline-flex items-center gap-2">
                    <LiveDot color="#4ADE80" /> Tonight in Bengaluru
                  </div>
                  <div className="relative mt-1 h-10 overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {spot && (
                        <motion.p
                          key={spot.batch.id}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -20, opacity: 0 }}
                          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
                          className="absolute inset-0 text-xs text-white/80 leading-relaxed"
                        >
                          {spot.batch.restaurantName} is sharing{' '}
                          {spot.batch.confirmedServings || spot.batch.expectedServings} servings at{' '}
                          {spot.spoilage.tempC}°C
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* 2. ABOUT — photo collage + stat card */}
        <section className="py-24 grid grid-cols-12 gap-12 lg:gap-16 items-center">
          <div ref={collageRef} className="col-span-6 relative h-[460px]">
            <motion.div
              style={{ y: collageA }}
              className="absolute right-0 top-0 w-[58%] h-[290px] rounded-[22px] overflow-hidden shadow-[0_24px_50px_-24px_rgba(27,15,6,0.45)]"
            >
              <img src={PHOTO_TEMPLE_ANNADANA} alt="Volunteers serving hot rice and sambar in a Bengaluru temple courtyard" referrerPolicy="no-referrer" className="w-full h-full object-cover hover:scale-105 transition-transform duration-[1.2s]" />
            </motion.div>
            <motion.div
              style={{ y: collageC }}
              className="absolute left-0 bottom-0 w-[60%] h-[270px] rounded-[22px] overflow-hidden ring-[6px] ring-[#FAF8F3] shadow-[0_30px_60px_-24px_rgba(27,15,6,0.5)] z-10"
            >
              <img src={PHOTO_DIGNITY} alt="Elders sharing a freshly cooked community meal" referrerPolicy="no-referrer" className="w-full h-full object-cover hover:scale-105 transition-transform duration-[1.2s]" />
            </motion.div>
            <motion.div
              style={{ y: collageB }}
              className="absolute left-[63%] bottom-6 w-[30%] rounded-[18px] bg-[#EE7A12] text-white p-4 text-center shadow-[0_20px_40px_-16px_rgba(238,122,18,0.7)] z-20"
            >
              <HeartHandshake className="w-8 h-8 mx-auto mb-1.5" />
              <div className="text-[11px] font-semibold text-white/90">We're rescuing</div>
              <div className="font-display text-2xl font-bold">
                <AnimatedNumber value={liveData.confirmedServings + liveData.deliveredServings} />
              </div>
              <div className="text-[11px] font-semibold text-white/90">meals tonight</div>
            </motion.div>
            <div className="absolute left-2 top-6 w-24 h-20 dot-pattern-saffron opacity-40" aria-hidden="true" />
          </div>

          <div className="col-span-6 space-y-6">
            <Reveal className="space-y-3">
              <Eyebrow>About Anna Seva</Eyebrow>
              <h2 className="font-display text-[2.6rem] font-bold text-[#1B1B1B] leading-[1.1] tracking-tight">
                United by food, guided by safety
              </h2>
              <p className="text-[15px] text-[#5F6B66] leading-relaxed max-w-md">
                Every evening restaurants have fresh surplus while nearby centres still need
                meals. We rescue it with real-time food-safety rules, never guesswork.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="grid grid-cols-2 gap-5 items-stretch">
              <div className="space-y-3 pr-2">
                <span className="w-12 h-12 rounded-2xl bg-[#FEF1DC] flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-[#EE7A12]" />
                </span>
                <h3 className="font-display font-bold text-lg text-[#1B1B1B]">Safety-first rescue</h3>
                <p className="text-sm text-[#5F6B66] leading-relaxed">
                  A live 3D twin tracks cooling, the danger clock and gas readings for every batch.
                </p>
              </div>
              <SpotlightCard className="editorial-card !rounded-3xl p-5 text-center">
                <img src={PHOTO_VOLUNTEER_SCOOTER} alt="Volunteer loading insulated tiffins onto a scooter" referrerPolicy="no-referrer" className="w-16 h-16 rounded-full object-cover mx-auto ring-4 ring-[#FEF1DC]" />
                <div className="font-display text-3xl font-bold text-[#EE7A12] mt-3">
                  <AnimatedNumber value={liveData.confirmedServings} />
                </div>
                <div className="font-bold text-[#1B1B1B] text-sm">Servings ready now</div>
                <div className="text-xs text-[#5F6B66] mt-1">
                  plus {liveData.expectedServings} expected before close
                </div>
              </SpotlightCard>
            </Reveal>

            <Reveal delay={0.15}>
              <OrangeButton onClick={() => onOpenTab('areaPool')}>Inspect Area Pool</OrangeButton>
            </Reveal>
          </div>
        </section>

        {/* 3. SERVICES — module cards with circular photos */}
        <section className="relative mx-[calc(50%-50vw)] bg-[#F1ECE3] py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
            <Reveal className="text-center max-w-xl mx-auto space-y-3">
              <Eyebrow center>What we do</Eyebrow>
              <h2 className="font-display text-[2.6rem] font-bold text-[#1B1B1B] leading-[1.1] tracking-tight">
                Our connected rescue modules
              </h2>
              <p className="text-[15px] text-[#5F6B66] leading-relaxed">
                Three live views on every evening rescue, all reading from one shared store.
              </p>
            </Reveal>

            <motion.div
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-80px' }}
              className="grid grid-cols-3 gap-6"
            >
              {moduleCards.map((card) => (
                <motion.div key={card.title} variants={staggerChild}>
                  <SpotlightCard
                    onClick={card.onClick}
                    className="group h-full rounded-[22px] bg-white p-7 text-center cursor-pointer shadow-[0_10px_30px_-18px_rgba(27,15,6,0.25)] hover:shadow-[0_30px_60px_-28px_rgba(27,15,6,0.35)] transition-shadow duration-500"
                  >
                    <h3 className="font-display text-lg font-bold text-[#1B1B1B]">{card.title}</h3>
                    <p className="text-sm text-[#5F6B66] leading-relaxed mt-2 min-h-[44px]">{card.desc}</p>
                    <div className="relative w-36 h-36 mx-auto my-6">
                      <span className="absolute -inset-2 rounded-full border-2 border-dashed border-[#EE7A12]/40 group-hover:rotate-90 transition-transform duration-[1.5s]" />
                      <img src={card.image} alt={card.alt} referrerPolicy="no-referrer" className="relative w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                    <span className="text-sm font-bold text-[#EE7A12] inline-flex items-center gap-2">
                      {card.cta}
                      <span className="w-6 h-6 rounded-full bg-[#EE7A12] text-white flex items-center justify-center group-hover:translate-x-1 transition-transform">
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </span>
                  </SpotlightCard>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 4. LIVE CAUSES — active batches with safe-time progress */}
        <section className="py-24 space-y-12">
          <Reveal className="flex items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <Eyebrow>Live rescues</Eyebrow>
              <h2 className="font-display text-[2.6rem] font-bold text-[#1B1B1B] leading-[1.1] tracking-tight">
                Batches waiting for a table tonight
              </h2>
            </div>
            <OrangeButton
              onClick={() => {
                runAutoMatching();
                onOpenTab('bengaluruMap');
              }}
            >
              Match &amp; dispatch now
            </OrangeButton>
          </Reveal>

          <motion.div
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {liveData.activeBatches.map(({ batch, spoilage }, i) => {
              const pct = Math.max(0, Math.min(100, (spoilage.safeTimeLeftMinutes / 240) * 100));
              return (
                <motion.div key={batch.id} variants={staggerChild} whileHover={{ y: -6 }} className="group rounded-[22px] bg-white overflow-hidden shadow-[0_10px_30px_-18px_rgba(27,15,6,0.3)]">
                  <div className="relative h-40 overflow-hidden">
                    <img src={CAUSE_PHOTOS[i % CAUSE_PHOTOS.length]} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.2s]" />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1">
                      <StatusIndicator status={spoilage.status} compact />
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <div className="font-mono text-[11px] text-[#8A938E]">{batch.id} · {spoilage.tempC}°C</div>
                      <h3 className="font-display font-bold text-[#1B1B1B] truncate">{batch.restaurantName}</h3>
                      <p className="text-xs text-[#5F6B66] truncate">{batch.dishSummary}</p>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span className="text-[#5F6B66]">Safe time left</span>
                        <span className="text-[#EE7A12]">{spoilage.safeTimeLeftMinutes} min</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F4F1EB] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-[#EE7A12]"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.4, ease: EASE_PREMIUM }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-[#8A938E]">
                        <span>{batch.confirmedServings || batch.expectedServings} servings</span>
                        <span>{batch.stage}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenBatchTwin(batch.id)}
                      className="w-full min-h-[40px] rounded-full bg-[#EE7A12]/10 text-[#D96A08] group-hover:bg-[#EE7A12] group-hover:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors duration-300 cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" /> Open 3D twin
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        {/* 5. ORANGE MARQUEE BAND */}
        <section className="mx-[calc(50%-50vw)] bg-[#EE7A12] -rotate-1 py-5 shadow-[0_20px_40px_-20px_rgba(238,122,18,0.6)]">
          <Marquee speed={30}>
            {['Food safety first', 'Zero waste evenings', 'Temple annadana', 'Vriddhashram meals', 'Anathashram support', 'Live 3D twin'].map((w) => (
              <span key={w} className="mx-8 inline-flex items-center gap-8 font-display text-3xl font-bold text-white whitespace-nowrap">
                {w}
                <Sparkles className="w-6 h-6 text-[#FFE2B8]" />
              </span>
            ))}
          </Marquee>
        </section>

        {/* 6. IMPACT — why we stand out */}
        <section className="py-24 grid grid-cols-12 gap-12 items-center">
          <Reveal className="col-span-5 relative">
            <div className="relative w-full aspect-square max-w-[440px] mx-auto">
              <div className="absolute inset-0 rounded-full bg-[#FEF1DC]" />
              <img src={PHOTO_HUB_CHECK} alt="Food safety coordinator checking dal temperature at the hub" referrerPolicy="no-referrer" className="absolute inset-6 w-[calc(100%-3rem)] h-[calc(100%-3rem)] rounded-full object-cover" />
              <motion.img
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                src={PHOTO_KITCHEN_TRAYS}
                alt="Fresh South Indian meal trays"
                referrerPolicy="no-referrer"
                className="absolute -right-2 bottom-6 w-32 h-32 rounded-full object-cover ring-[6px] ring-[#FAF8F3] shadow-xl"
              />
            </div>
          </Reveal>
          <div className="col-span-7 space-y-8">
            <Reveal className="space-y-3">
              <Eyebrow>Why we stand out</Eyebrow>
              <h2 className="font-display text-[2.6rem] font-bold text-[#1B1B1B] leading-[1.1] tracking-tight">
                Rules a photo can never override
              </h2>
              <p className="text-[15px] text-[#5F6B66] leading-relaxed max-w-lg">
                AI helps estimate dishes and servings, but only cooked time, temperature and
                sensors decide if food is safe. Expired batches never reach a plate.
              </p>
            </Reveal>
            <motion.div
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-3 gap-4"
            >
              {(
                [
                  [liveData.confirmedServings, 'Confirmed servings', Utensils],
                  [liveData.openRequestsCount, 'Open centre requests', Users],
                  [240, 'Max danger minutes', Clock],
                ] as const
              ).map(([value, label, Icon]) => (
                <motion.div key={label} variants={staggerChild} className="editorial-card !rounded-[20px] p-5">
                  <Icon className="w-6 h-6 text-[#EE7A12]" />
                  <div className="font-display text-3xl font-bold text-[#1B1B1B] mt-3">
                    <AnimatedNumber value={value} />
                    <span className="text-[#EE7A12]">+</span>
                  </div>
                  <div className="text-xs text-[#5F6B66] mt-1">{label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 7. STEP-BY-STEP PROCESS */}
        <section className="relative mx-[calc(50%-50vw)] bg-[#F1ECE3] py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-14">
            <Reveal className="text-center max-w-xl mx-auto space-y-3">
              <Eyebrow center>How it works</Eyebrow>
              <h2 className="font-display text-[2.6rem] font-bold text-[#1B1B1B] leading-[1.1] tracking-tight">
                Step-by-step rescue process
              </h2>
            </Reveal>
            <motion.div
              variants={staggerParent}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-80px' }}
              className="relative grid grid-cols-4 gap-6"
            >
              <div className="absolute left-[12%] right-[12%] top-[60px] border-t-2 border-dashed border-[#EE7A12]/40" aria-hidden="true" />
              {(
                [
                  ['Flag surplus', 'Kitchens flag expected food 2–3 hours before closing.', PHOTO_KITCHEN_TRAYS, 'restaurant'],
                  ['Confirm & photo', 'At closing, a photo and cooked time confirm each batch.', PHOTO_COMMUNITY_FEAST, 'restaurant'],
                  ['Safe match', 'Safety rules first, then urgency, distance and fit.', PHOTO_HUB_CHECK, 'hub'],
                  ['Deliver warm', 'Volunteers scan QR at pickup and drop-off.', PHOTO_VOLUNTEER_SCOOTER, 'driver'],
                ] as const
              ).map(([title, desc, img, role], i) => (
                <motion.button
                  key={title}
                  type="button"
                  variants={staggerChild}
                  onClick={() => onSelectRole(role)}
                  className="group relative text-center cursor-pointer"
                >
                  <div className="relative w-[120px] h-[120px] mx-auto">
                    <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full rounded-full object-cover ring-[6px] ring-white shadow-lg group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-[#EE7A12] text-white font-display font-bold text-sm flex items-center justify-center ring-4 ring-[#F4F1EB]">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#1B1B1B] mt-5 group-hover:text-[#EE7A12] transition-colors">{title}</h3>
                  <p className="text-sm text-[#5F6B66] leading-relaxed mt-1.5 max-w-[220px] mx-auto">{desc}</p>
                </motion.button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* 8. ROLE DESK CTA over photo */}
        <section className="py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] min-h-[300px] flex items-center">
              <img src={PHOTO_TEMPLE_ANNADANA} alt="" referrerPolicy="no-referrer" className="absolute inset-0 w-full h-full object-cover animate-ken-burns" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1B0F06]/90 via-[#1B0F06]/70 to-[#1B0F06]/30" />
              <div className="relative z-10 grid grid-cols-2 gap-10 items-center w-full px-12 py-12">
                <div className="space-y-3 text-white">
                  <Eyebrow light>Join the rescue</Eyebrow>
                  <h2 className="font-display text-4xl font-bold leading-tight">Step into any role desk</h2>
                  <p className="text-sm text-white/80 max-w-sm">
                    Every upload, match, QR scan or hub recheck syncs instantly across all five roles.
                  </p>
                </div>
                <div className="flex flex-wrap justify-end gap-3">
                  {roleShortcuts.map(([role, label, Icon]) => (
                    <motion.button
                      key={role}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => onSelectRole(role)}
                      className="min-h-[48px] pl-2 pr-5 rounded-full bg-white/95 hover:bg-[#EE7A12] text-[#1B1B1B] hover:text-white text-sm font-bold inline-flex items-center gap-2.5 transition-colors duration-300 cursor-pointer whitespace-nowrap group"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#FEF1DC] group-hover:bg-white/20 flex items-center justify-center transition-colors">
                        <Icon className="w-4 h-4 text-[#EE7A12] group-hover:text-white" />
                      </span>
                      {label}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </>
  );
};

const Eyebrow: React.FC<{ children: React.ReactNode; center?: boolean; light?: boolean }> = ({
  children,
  center,
  light,
}) => (
  <div
    className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${
      center ? 'justify-center' : ''
    } ${light ? 'text-white' : 'text-[#1B1B1B]'}`}
  >
    <HeartHandshake className="w-4 h-4 text-[#EE7A12]" />
    {children}
  </div>
);

const OrangeButton: React.FC<{ children: React.ReactNode; onClick: () => void }> = ({
  children,
  onClick,
}) => (
  <motion.button
    whileHover={{ scale: 1.04 }}
    whileTap={{ scale: 0.97 }}
    type="button"
    onClick={onClick}
    className="btn-sheen min-h-[50px] px-7 rounded-full bg-[#EE7A12] hover:bg-[#D96A08] text-white text-sm font-bold inline-flex items-center gap-2 shadow-[0_12px_28px_-10px_rgba(238,122,18,0.75)] transition-colors whitespace-nowrap cursor-pointer"
  >
    {children}
    <ArrowRight className="w-4 h-4" />
  </motion.button>
);
