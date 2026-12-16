import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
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
import { BENGALURU_AREAS } from '../store/dataAccess';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import {
  TRANSLATIONS,
  localizeAreaName,
  localizeJobStatus,
  localizeStage,
} from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { estimateRoadTravel } from '../lib/matchingEngine';
import { StatusIndicator } from './StatusIndicator';
import {
  AreaPoolVignette,
  BengaluruSkylineIllustration,
  MapScooterVignette,
  ThaliTwinVignette,
} from './Illustrations';

interface OverviewLandingProps {
  onSelectRole: (role: UserRole) => void;
  onOpenTab: (tab: 'workspace' | 'foodTwin' | 'areaPool' | 'bengaluruMap') => void;
  onOpenBatchTwin: (batchId: string) => void;
  onRunEveningSim: () => void;
}

export const OverviewLanding: React.FC<OverviewLandingProps> = ({
  onSelectRole,
  onOpenTab,
  onOpenBatchTwin,
  onRunEveningSim,
}) => {
  const {
    state,
    referenceTimeMs,
    setActiveAreaId,
    setActiveRestaurantId,
    runAutoMatching,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];
  const lang = state.language;
  const role = state.activeRole;

  const [barTab, setBarTab] = useState<'rescue' | 'twin'>('rescue');
  const [dietQuery, setDietQuery] = useState<'all' | 'veg' | 'non-veg'>('all');

  const isCoordinator = role === 'admin' || role === 'hub';

  const areaRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.areaId === state.activeAreaId),
    [state.restaurants, state.activeAreaId],
  );
  const activeRest = useMemo(
    () =>
      areaRestaurants.find((r) => r.id === state.activeRestaurantId) ??
      areaRestaurants[0],
    [areaRestaurants, state.activeRestaurantId],
  );

  const areaCentres = useMemo(
    () => state.centres.filter((c) => c.areaId === state.activeAreaId),
    [state.centres, state.activeAreaId],
  );
  const activeCentre = areaCentres[0];

  const areaDrivers = useMemo(
    () => state.drivers.filter((d) => d.areaId === state.activeAreaId),
    [state.drivers, state.activeAreaId],
  );
  const activeDriver = areaDrivers[0] ?? state.drivers[0];

  const liveData = useMemo(() => {
    const areaBatches = state.batches.filter(
      (b) => b.areaId === state.activeAreaId,
    );

    const restBatches = activeRest
      ? state.batches.filter(
          (b) =>
            b.restaurantId === activeRest.id &&
            b.stage !== 'Expired' &&
            b.stage !== 'Cancelled',
        )
      : [];

    const restEnriched = restBatches
      .filter((b) =>
        dietQuery === 'all'
          ? true
          : dietQuery === 'veg'
            ? b.diet === 'veg'
            : b.diet !== 'veg',
      )
      .map((batch) => ({
        batch,
        spoilage: evaluateBatchSpoilage(batch, referenceTimeMs),
      }));

    const restConfirmed = restBatches
      .filter((b) => b.stage === 'Confirmed' || b.stage === 'Matched')
      .reduce((s, b) => s + b.confirmedServings, 0);
    const restExpected = restBatches
      .filter((b) => b.stage === 'Expected')
      .reduce((s, b) => s + b.expectedServings, 0);

    const nearbyCentreBatches = activeCentre
      ? areaBatches
          .filter(
            (b) =>
              (b.stage === 'Confirmed' || b.stage === 'Matched' || b.stage === 'At hub') &&
              b.confirmedServings - b.allocatedServings > 0,
          )
          .filter((b) =>
            dietQuery === 'all'
              ? true
              : dietQuery === 'veg'
                ? b.diet === 'veg'
                : b.diet !== 'veg',
          )
          .map((batch) => {
            const rest = state.restaurants.find((r) => r.id === batch.restaurantId);
            const spoilage = evaluateBatchSpoilage(batch, referenceTimeMs);
            const travel = rest
              ? estimateRoadTravel(rest.location, activeCentre.location)
              : { distanceKm: 1.5, minutes: 7 };
            return { batch, spoilage, travel };
          })
          .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE')
          .sort((a, b) => a.travel.distanceKm - b.travel.distanceKm)
      : [];

    const centreDeliveries = activeCentre
      ? state.deliveries.filter(
          (j) => j.centreId === activeCentre.id && j.status !== 'Cancelled',
        )
      : [];

    const driverJobs = activeDriver
      ? state.deliveries.filter(
          (j) => j.driverId === activeDriver.id && j.status !== 'Cancelled',
        )
      : [];

    const zoneActiveBatches = areaBatches
      .filter(
        (b) =>
          b.stage !== 'Expired' &&
          b.stage !== 'Cancelled' &&
          b.stage !== 'Delivered',
      )
      .filter((b) =>
        dietQuery === 'all'
          ? true
          : dietQuery === 'veg'
            ? b.diet === 'veg'
            : b.diet !== 'veg',
      )
      .map((batch) => ({
        batch,
        spoilage: evaluateBatchSpoilage(batch, referenceTimeMs),
      }))
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE');

    const confirmedServings = areaBatches
      .filter(
        (b) =>
          b.stage === 'Confirmed' ||
          b.stage === 'Matched' ||
          b.stage === 'Picked up' ||
          b.stage === 'At hub',
      )
      .reduce((s, b) => s + b.confirmedServings, 0);
    const expectedServings = areaBatches
      .filter((b) => b.stage === 'Expected')
      .reduce((s, b) => s + b.expectedServings, 0);
    const deliveredServings = state.deliveries
      .filter((d) => d.status === 'Delivered')
      .reduce((s, d) => s + d.servings, 0);
    const openRequestsCount = state.requests.filter(
      (r) =>
        r.areaId === state.activeAreaId &&
        r.status !== 'Delivered' &&
        r.servingsNeeded > r.servingsAllocated,
    ).length;

    const scopedBatches =
      role === 'restaurant'
        ? restEnriched
        : role === 'centre'
          ? nearbyCentreBatches
          : zoneActiveBatches;

    return {
      scopedBatches: scopedBatches.slice(0, 4),
      restConfirmed,
      restExpected,
      restTotalBatches: restBatches.length,
      nearbyCount: nearbyCentreBatches.length,
      centreDeliveries,
      driverJobs: driverJobs.slice(0, 4),
      driverActiveCount: driverJobs.filter((j) => j.status !== 'Delivered').length,
      confirmedServings,
      expectedServings,
      deliveredServings,
      openRequestsCount,
      areaKitchenCount: areaRestaurants.length,
      areaCentreCount: areaCentres.length,
    };
  }, [
    state,
    referenceTimeMs,
    dietQuery,
    role,
    activeRest,
    activeCentre,
    activeDriver,
    areaRestaurants.length,
    areaCentres.length,
  ]);

  // Role-Scoped Featured Module Cards (Zero out-of-scope cards!)
  const featuredCards = useMemo(() => {
    if (role === 'restaurant') {
      return [
        {
          key: 'kitchen',
          title: t.roleHome.cardKitchenTitle,
          desc: t.roleHome.cardKitchenDesc,
          bgClass: 'blush-editorial-card',
          vignette: <ThaliTwinVignette />,
          cta: t.roleHome.cardKitchenCta,
          onClick: () => onOpenTab('workspace'),
        },
        {
          key: 'mytwin',
          title: t.roleHome.cardMyTwinTitle,
          desc: t.roleHome.cardMyTwinDesc,
          bgClass: 'sage-editorial-card',
          vignette: <AreaPoolVignette />,
          cta: t.roleHome.cardMyTwinCta,
          onClick: () => {
            const firstOwnId = liveData.scopedBatches[0]?.batch.id;
            if (firstOwnId) onOpenBatchTwin(firstOwnId);
            else onOpenTab('foodTwin');
          },
        },
      ];
    }

    if (role === 'centre') {
      return [
        {
          key: 'requests',
          title: t.roleHome.cardRequestsTitle,
          desc: t.roleHome.cardRequestsDesc,
          bgClass: 'sage-editorial-card',
          vignette: <AreaPoolVignette />,
          cta: t.roleHome.cardRequestsCta,
          onClick: () => onOpenTab('workspace'),
        },
        {
          key: 'deliveryMap',
          title: t.roleHome.cardDeliveryMapTitle,
          desc: t.roleHome.cardDeliveryMapDesc,
          bgClass: 'blush-editorial-card',
          vignette: <MapScooterVignette />,
          cta: t.roleHome.cardDeliveryMapCta,
          onClick: () => onOpenTab('bengaluruMap'),
        },
      ];
    }

    if (role === 'driver') {
      return [
        {
          key: 'driverDesk',
          title: t.roleHome.cardDriverDeskTitle,
          desc: t.roleHome.cardDriverDeskDesc,
          bgClass: 'blush-editorial-card',
          vignette: <MapScooterVignette />,
          cta: t.roleHome.cardDriverDeskCta,
          onClick: () => onOpenTab('workspace'),
        },
        {
          key: 'routeMap',
          title: t.roleHome.cardRouteMapTitle,
          desc: t.roleHome.cardRouteMapDesc,
          bgClass: 'sage-editorial-card',
          vignette: <AreaPoolVignette />,
          cta: t.roleHome.cardRouteMapCta,
          onClick: () => onOpenTab('bengaluruMap'),
        },
      ];
    }

    if (role === 'hub') {
      return [
        {
          key: 'hubDesk',
          title: t.roleHome.cardHubDeskTitle,
          desc: t.roleHome.cardHubDeskDesc,
          bgClass: 'blush-editorial-card',
          vignette: <ThaliTwinVignette />,
          cta: t.roleHome.cardHubDeskCta,
          onClick: () => onOpenTab('workspace'),
        },
        {
          key: 'pool',
          title: t.landing.cardPoolTitle,
          desc: t.landing.cardPoolDesc,
          bgClass: 'sage-editorial-card',
          vignette: <AreaPoolVignette />,
          cta: t.landing.cardPoolCta,
          onClick: () => onOpenTab('areaPool'),
        },
        {
          key: 'hubMap',
          title: t.roleHome.cardHubMapTitle,
          desc: t.roleHome.cardHubMapDesc,
          bgClass: 'blush-editorial-card',
          vignette: <MapScooterVignette />,
          cta: t.roleHome.cardHubMapCta,
          onClick: () => onOpenTab('bengaluruMap'),
        },
      ];
    }

    // Admin sees all 3 core platform modules
    return [
      {
        key: 'twin',
        title: t.landing.cardTwinTitle,
        desc: t.landing.cardTwinDesc,
        bgClass: 'blush-editorial-card',
        vignette: <ThaliTwinVignette />,
        cta: t.landing.cardTwinCta,
        onClick: () => onOpenTab('foodTwin'),
      },
      {
        key: 'pool',
        title: t.landing.cardPoolTitle,
        desc: t.landing.cardPoolDesc,
        bgClass: 'sage-editorial-card',
        vignette: <AreaPoolVignette />,
        cta: t.landing.cardPoolCta,
        onClick: () => onOpenTab('areaPool'),
      },
      {
        key: 'map',
        title: t.landing.cardMapTitle,
        desc: t.landing.cardMapDesc,
        bgClass: 'blush-editorial-card',
        vignette: <MapScooterVignette />,
        cta: t.landing.cardMapCta,
        onClick: () => onOpenTab('bengaluruMap'),
      },
    ];
  }, [role, t, liveData.scopedBatches, onOpenTab, onOpenBatchTwin]);

  const roleShortcuts = [
    ['restaurant', t.roles.restaurant, Store],
    ['centre', t.roles.centre, HeartHandshake],
    ['driver', t.roles.driver, Truck],
    ['hub', t.roles.hub, Warehouse],
    ['admin', t.roles.admin, ShieldCheck],
  ] as const;

  const handleHeroBarSubmit = () => {
    if (role === 'restaurant') {
      if (barTab === 'twin') {
        const ownBatchId = liveData.scopedBatches[0]?.batch.id;
        if (ownBatchId) onOpenBatchTwin(ownBatchId);
        else onOpenTab('foodTwin');
      } else {
        onOpenTab('workspace');
      }
      return;
    }

    if (role === 'centre' || role === 'driver') {
      onOpenTab('workspace');
      return;
    }

    if (barTab === 'twin') {
      const firstId = liveData.scopedBatches[0]?.batch.id ?? 'B-101';
      onOpenBatchTwin(firstId);
    } else {
      runAutoMatching();
      onOpenTab('bengaluruMap');
    }
  };

  const heroStatsLine = useMemo(() => {
    if (role === 'restaurant') {
      return `${activeRest?.name ?? t.roleHome.yourKitchenLabel} · ${liveData.restConfirmed} ${t.landing.confirmedServingsLabel} · ${liveData.restExpected} ${t.landing.expectedLabel}`;
    }
    if (role === 'centre') {
      return `${activeCentre?.name ?? t.roleHome.yourCentreLabel} · ${liveData.nearbyCount} ${t.centre.safeBatchesCount} · ${liveData.centreDeliveries.length} ${t.tabs.deliveryMap}`;
    }
    if (role === 'driver') {
      return `${activeDriver?.name ?? t.roleHome.yourDriverLabel} · ${liveData.driverActiveCount} ${t.common.active} · ${activeDriver?.completedDeliveries ?? 0} ${t.common.completed}`;
    }
    return `${liveData.areaKitchenCount} ${t.landing.kitchens} · ${liveData.confirmedServings} ${t.landing.confirmedServingsLabel} · ${liveData.expectedServings} ${t.landing.expectedLabel} · ${liveData.areaCentreCount} ${t.landing.communityCentres}`;
  }, [role, activeRest, activeCentre, activeDriver, liveData, t]);

  const primaryBarCtaLabel = useMemo(() => {
    if (role === 'restaurant') {
      return barTab === 'twin' ? t.landing.inspect3dBtn : t.roleHome.cardKitchenCta;
    }
    if (role === 'centre') return t.roleHome.cardRequestsCta;
    if (role === 'driver') return t.roleHome.cardDriverDeskCta;
    return barTab === 'twin' ? t.landing.inspect3dBtn : t.landing.matchFoodBtn;
  }, [role, barTab, t]);

  return (
    <>
      {/* ===================================================================== */}
      {/* MOBILE ARCHITECTURAL LANDING EDITION (< md)                           */}
      {/* ===================================================================== */}
      <div className="md:hidden space-y-4 pb-6">
        {/* 1. Mobile Hero Sheet */}
        <section className="rounded-2xl bg-white border border-[#EAE6DD] overflow-hidden shadow-[0_14px_34px_-20px_rgba(42,47,56,0.16)]">
          <div className="px-4 pt-5 pb-3 text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#139A78]">
              <span>{t.roles[role]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.roleHome.activeDeskBadge}</span>
            </div>

            <h1 className="font-display font-bold text-[#2A2F38] tracking-tight text-[1.95rem] leading-[1.15] py-0.5">
              {t.landing.heroTitle}
            </h1>

            <p className="text-xs text-[#6B7280] leading-relaxed max-w-sm mx-auto">
              {t.roleHome.roleHeroSubtitle[role]}
            </p>
          </div>

          {/* Mobile Quick Selector & Primary CTA Box */}
          <div className="px-3.5 pb-3">
            <div className="rounded-xl border border-[#EAE6DD] bg-[#FBF9F5] p-3 space-y-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="mobile-hero-select"
                  className="block text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]"
                >
                  {role === 'restaurant'
                    ? t.roleHome.yourKitchenLabel
                    : t.landing.neighbourhood}
                </label>
                {role === 'restaurant' ? (
                  <select
                    id="mobile-hero-select"
                    value={activeRest?.id ?? ''}
                    onChange={(e) => setActiveRestaurantId(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-white text-xs font-semibold text-[#2A2F38] focus:outline-none focus:border-[#139A78]"
                  >
                    {areaRestaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    id="mobile-hero-select"
                    value={state.activeAreaId}
                    onChange={(e) => setActiveAreaId(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-lg border border-[#EAE6DD] bg-white text-xs font-semibold text-[#2A2F38] focus:outline-none focus:border-[#139A78]"
                  >
                    {BENGALURU_AREAS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {localizeAreaName(a.id, a.name, lang)}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleHeroBarSubmit}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#EA6C53] active:bg-[#D85840] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{primaryBarCtaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>

                {(role === 'restaurant' || role === 'hub') && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = liveData.scopedBatches[0]?.batch.id;
                      if (id) onOpenBatchTwin(id);
                      else onOpenTab('foodTwin');
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-[#EAE6DD] bg-white text-[#2A2F38] text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Box className="w-3.5 h-3.5 text-[#139A78]" />
                    <span>3D</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-b from-white to-[#FBF9F5] pt-1">
            <BengaluruSkylineIllustration className="w-full -mb-1" />
          </div>
        </section>

        {/* 2. Clean Unified 3-Metric Strip */}
        <section className="rounded-2xl bg-white border border-[#EAE6DD] grid grid-cols-3 divide-x divide-[#EAE6DD] overflow-hidden">
          {role === 'restaurant' ? (
            <>
              <button
                type="button"
                onClick={() => onOpenTab('workspace')}
                className="p-3 text-center active:bg-[#EFF7F4] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.landing.mobileConfirmed}
                </div>
                <div className="font-mono text-xl font-bold text-[#139A78] mt-0.5 tabular-nums">
                  {liveData.restConfirmed}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.common.servings}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('workspace')}
                className="p-3 text-center active:bg-[#FCF2EC] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.landing.mobileExpected}
                </div>
                <div className="font-mono text-xl font-bold text-[#EA6C53] mt-0.5 tabular-nums">
                  {liveData.restExpected}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.landing.mobilePreClose}
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = liveData.scopedBatches[0]?.batch.id;
                  if (id) onOpenBatchTwin(id);
                  else onOpenTab('foodTwin');
                }}
                className="p-3 text-center active:bg-[#FBF9F5] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.tabs.mobileTwin}
                </div>
                <div className="font-mono text-xl font-bold text-[#2A2F38] mt-0.5 tabular-nums">
                  {liveData.restTotalBatches}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.common.active}
                </div>
              </button>
            </>
          ) : role === 'driver' ? (
            <>
              <button
                type="button"
                onClick={() => onOpenTab('workspace')}
                className="p-3 text-center active:bg-[#EFF7F4] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.tabs.mobileDesk}
                </div>
                <div className="font-mono text-xl font-bold text-[#139A78] mt-0.5 tabular-nums">
                  {liveData.driverActiveCount}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.common.active}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('workspace')}
                className="p-3 text-center active:bg-[#FCF2EC] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.common.completed}
                </div>
                <div className="font-mono text-xl font-bold text-[#EA6C53] mt-0.5 tabular-nums">
                  {activeDriver?.completedDeliveries ?? 0}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.common.meals}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('bengaluruMap')}
                className="p-3 text-center active:bg-[#FBF9F5] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.tabs.mobileMap}
                </div>
                <div className="font-mono text-xl font-bold text-[#2A2F38] mt-0.5 tabular-nums">
                  {liveData.driverJobs.length}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.map.routesCount}
                </div>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  onOpenTab(role === 'centre' ? 'workspace' : 'areaPool')
                }
                className="p-3 text-center active:bg-[#EFF7F4] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {role === 'centre'
                    ? t.centre.safeBatchesCount
                    : t.landing.mobileConfirmed}
                </div>
                <div className="font-mono text-xl font-bold text-[#139A78] mt-0.5 tabular-nums">
                  {role === 'centre'
                    ? liveData.nearbyCount
                    : liveData.confirmedServings}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {t.common.servings}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenTab(role === 'centre' ? 'bengaluruMap' : 'areaPool')
                }
                className="p-3 text-center active:bg-[#FCF2EC] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {role === 'centre'
                    ? t.tabs.mobileMap
                    : t.landing.mobileExpected}
                </div>
                <div className="font-mono text-xl font-bold text-[#EA6C53] mt-0.5 tabular-nums">
                  {role === 'centre'
                    ? liveData.centreDeliveries.length
                    : liveData.expectedServings}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {role === 'centre'
                    ? t.common.active
                    : t.landing.mobilePreClose}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenTab('bengaluruMap')}
                className="p-3 text-center active:bg-[#FBF9F5] transition-colors"
              >
                <div className="text-[10px] font-medium text-[#6B7280] truncate">
                  {t.landing.mobileServed}
                </div>
                <div className="font-mono text-xl font-bold text-[#2A2F38] mt-0.5 tabular-nums">
                  {liveData.deliveredServings}
                </div>
                <div className="text-[10px] text-[#6B7280] truncate">
                  {liveData.openRequestsCount} {t.landing.mobileOpen}
                </div>
              </button>
            </>
          )}
        </section>

        {/* 3. Role-Scoped Featured Modules (Readable 2-line Cards) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-[#EA6C53] rounded-full" />
              <h2 className="font-display text-sm font-bold text-[#2A2F38]">
                {t.landing.featuredModules}
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[#6B7280]">
              {t.roles[role]}
            </span>
          </div>

          <div className="space-y-2.5">
            {featuredCards.map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={card.onClick}
                className={`w-full ${card.bgClass} p-3.5 flex items-start gap-3.5 text-left active:scale-[0.99] transition-transform`}
              >
                <div className="w-20 h-14 bg-white/90 rounded-xl border border-[#EAE6DD] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  {card.vignette}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="font-display font-bold text-[15px] text-[#2A2F38] leading-snug">
                    {card.title}
                  </div>
                  <p className="text-[11px] text-[#4A5260] leading-relaxed line-clamp-2">
                    {card.desc}
                  </p>
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#EA6C53] pt-0.5">
                    <span>{card.cta}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Role-Scoped Queue List */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-[#2A2F38] truncate">
                {t.roleHome.roleQueueTitle[role]}
              </div>
              <div className="text-[11px] text-[#6B7280] line-clamp-1">
                {t.roleHome.roleQueueSub[role]}
              </div>
            </div>
            {isCoordinator && (
              <button
                type="button"
                onClick={onRunEveningSim}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#FCEEE7] text-[#EA6C53] text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{t.landing.mobileRunSim}</span>
              </button>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-[#EAE6DD] divide-y divide-[#EFEAE0] overflow-hidden">
            {role === 'driver' ? (
              liveData.driverJobs.length === 0 ? (
                <div className="p-5 text-center text-xs text-[#6B7280]">
                  {t.roleHome.noQueueItems}
                </div>
              ) : (
                liveData.driverJobs.map((job) => (
                  <div
                    key={job.id}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[10px] font-mono text-[#6B7280]">
                        <span className="font-bold text-[#139A78]">{job.id}</span> ·{' '}
                        {localizeJobStatus(job.status, lang)} · {job.estimatedMinutes}m
                      </div>
                      <div className="text-xs font-semibold text-[#2A2F38] truncate">
                        {job.restaurantName} → {job.centreName}
                      </div>
                      <div className="text-[11px] text-[#6B7280] tabular-nums">
                        {job.servings} {t.common.servings} · {job.estimatedDistanceKm} km
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTab('workspace')}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38] shrink-0"
                    >
                      {t.roleHome.openDeskBtn}
                    </button>
                  </div>
                ))
              )
            ) : liveData.scopedBatches.length === 0 ? (
              <div className="p-5 text-center text-xs text-[#6B7280]">
                {t.roleHome.noQueueItems}
              </div>
            ) : (
              liveData.scopedBatches.map(({ batch, spoilage }) => (
                <div
                  key={batch.id}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#6B7280]">
                      <span className="font-bold text-[#139A78]">{batch.id}</span>
                      <span>·</span>
                      <span>{localizeStage(batch.stage, lang)}</span>
                      <span>·</span>
                      <span className="tabular-nums">{spoilage.tempC}°C</span>
                    </div>
                    <div className="text-xs font-semibold text-[#2A2F38] truncate">
                      {batch.restaurantName}
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIndicator status={spoilage.status} compact />
                      <span className="text-[11px] text-[#6B7280] truncate tabular-nums">
                        {batch.confirmedServings || batch.expectedServings}{' '}
                        {t.common.servShort} · {spoilage.safeTimeLeftMinutes}m
                      </span>
                    </div>
                  </div>
                  {role === 'centre' ? (
                    <button
                      type="button"
                      onClick={() => onOpenTab('workspace')}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38] shrink-0"
                    >
                      {t.roleHome.openDeskBtn}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenBatchTwin(batch.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1 shrink-0"
                    >
                      <Box className="w-3.5 h-3.5 text-[#EA6C53]" />
                      <span>3D</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* 5. Mobile Quick Role Desk Switcher (Admin) & Smart Match CTA */}
        {role === 'admin' && (
          <section className="rounded-2xl bg-white border border-[#EAE6DD] p-3.5 space-y-2.5">
            <div>
              <div className="font-display text-sm font-bold text-[#2A2F38]">
                {t.roleHome.roleActionTitle.admin}
              </div>
              <div className="text-[11px] text-[#6B7280]">
                {t.roleHome.roleActionSub.admin}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {roleShortcuts.map(([r, label, Icon]) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSelectRole(r)}
                  className="min-h-[42px] px-2.5 py-2 rounded-xl border border-[#EAE6DD] bg-[#FBF9F5] text-[11px] font-semibold text-[#2A2F38] flex items-center gap-2 text-left"
                >
                  <Icon className="w-3.5 h-3.5 text-[#EA6C53] shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                runAutoMatching();
                onOpenTab('bengaluruMap');
              }}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#139A78] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.landing.runSmartAcross}</span>
            </button>
          </section>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP ARCHITECTURAL ILLUSTRATION EDITION (md+)                      */}
      {/* ===================================================================== */}
      <div className="hidden md:block space-y-12 pb-8">
        {/* 1. HERO SHEET */}
        <section className="rounded-2xl bg-white border border-[#EAE6DD] shadow-[0_24px_60px_-28px_rgba(42,47,56,0.12)] overflow-hidden">
          <div className="pt-10 lg:pt-12 px-8 text-center max-w-3xl mx-auto space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#139A78]">
              {t.roles[role]} · {t.roleHome.activeDeskBadge}
            </div>
            <h1 className="font-display font-bold tracking-tight text-[#2A2F38] leading-[1.12] text-[clamp(2.4rem,4.2vw,3.4rem)]">
              {t.landing.heroTitle}
            </h1>
            <p className="text-sm text-[#6B7280]">
              {t.roleHome.roleHeroSubtitle[role]}
            </p>
            <div className="pt-1 text-xs font-semibold text-[#EA6C53] tabular-nums">
              {heroStatsLine}
            </div>
          </div>

          {/* Floating Search/Dispatch Bar (Role-Scoped Tabs & Action) */}
          <div className="max-w-3xl mx-auto px-6 mt-7 relative z-10">
            <div className="inline-flex items-center">
              <button
                type="button"
                onClick={() => setBarTab('rescue')}
                className={`px-4 py-2 rounded-t-lg text-xs font-bold transition-colors cursor-pointer ${
                  barTab === 'rescue'
                    ? 'bg-[#2A2F38] text-white'
                    : 'bg-[#F3EFE7] text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                {role === 'restaurant'
                  ? t.tabs.deskByRole.restaurant
                  : role === 'centre'
                    ? t.tabs.deskByRole.centre
                    : role === 'driver'
                      ? t.tabs.deskByRole.driver
                      : t.landing.tabSurplusRescue}
              </button>
              {(role === 'restaurant' || isCoordinator) && (
                <button
                  type="button"
                  onClick={() => setBarTab('twin')}
                  className={`px-4 py-2 rounded-t-lg text-xs font-bold transition-colors cursor-pointer ${
                    barTab === 'twin'
                      ? 'bg-[#2A2F38] text-white'
                      : 'bg-[#F3EFE7] text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  {role === 'restaurant' ? t.tabs.myFoodTwin : t.landing.tabFoodTwin}
                </button>
              )}
            </div>

            <div className="floating-search-bar rounded-tl-none p-2 sm:p-2.5 grid grid-cols-12 items-center gap-2">
              <div className="col-span-4 px-3 py-1 border-r border-[#EAE6DD]">
                {role === 'restaurant' ? (
                  <>
                    <label
                      htmlFor="hero-kitchen"
                      className="block text-[11px] font-medium text-[#6B7280]"
                    >
                      {t.roleHome.yourKitchenLabel}
                    </label>
                    <select
                      id="hero-kitchen"
                      value={activeRest?.id ?? ''}
                      onChange={(e) => setActiveRestaurantId(e.target.value)}
                      className="w-full text-xs font-semibold text-[#2A2F38] bg-transparent focus:outline-none mt-0.5 cursor-pointer truncate"
                    >
                      {areaRestaurants.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <>
                    <label
                      htmlFor="hero-area"
                      className="block text-[11px] font-medium text-[#6B7280]"
                    >
                      {t.landing.neighbourhood}
                    </label>
                    <select
                      id="hero-area"
                      value={state.activeAreaId}
                      onChange={(e) => setActiveAreaId(e.target.value)}
                      className="w-full text-xs font-semibold text-[#2A2F38] bg-transparent focus:outline-none mt-0.5 cursor-pointer"
                    >
                      {BENGALURU_AREAS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {localizeAreaName(a.id, a.name, lang)}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>

              <div className="col-span-3 px-3 py-1 border-r border-[#EAE6DD]">
                <label
                  htmlFor="hero-diet"
                  className="block text-[11px] font-medium text-[#6B7280]"
                >
                  {t.landing.dietaryFilter}
                </label>
                <select
                  id="hero-diet"
                  value={dietQuery}
                  onChange={(e) =>
                    setDietQuery(e.target.value as 'all' | 'veg' | 'non-veg')
                  }
                  className="w-full text-xs font-semibold text-[#2A2F38] bg-transparent focus:outline-none mt-0.5 cursor-pointer"
                >
                  <option value="all">{t.landing.allDiets}</option>
                  <option value="veg">{t.landing.vegOnly}</option>
                  <option value="non-veg">{t.landing.nonVegMixed}</option>
                </select>
              </div>

              <div className="col-span-3 px-3 py-1">
                <div className="text-[11px] font-medium text-[#6B7280]">
                  {role === 'restaurant'
                    ? t.common.confirmed
                    : role === 'driver'
                      ? t.tabs.deskByRole.driver
                      : t.landing.activeNeed}
                </div>
                <div className="text-xs font-semibold text-[#2A2F38] mt-0.5 tabular-nums truncate">
                  {role === 'restaurant'
                    ? `${liveData.restConfirmed} ${t.common.servShort} · ${liveData.restExpected} ${t.common.expected}`
                    : role === 'driver'
                      ? `${liveData.driverActiveCount} ${t.common.active} · ${activeDriver?.completedDeliveries ?? 0} ${t.common.completed}`
                      : `${liveData.openRequestsCount} ${t.landing.centresOpen} · ${liveData.deliveredServings} ${t.landing.served}`}
                </div>
              </div>

              <div className="col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleHeroBarSubmit}
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer truncate"
                >
                  {primaryBarCtaLabel}
                </button>
              </div>
            </div>
          </div>

          <div className="-mt-6">
            <BengaluruSkylineIllustration />
          </div>
        </section>

        {/* 2. FEATURED MODULES (Strictly Role-Scoped Cards) */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <div className="text-xs font-medium text-[#6B7280]">
              {t.landing.featuredModules}
            </div>
            <div className="w-6 h-0.5 bg-[#EA6C53] mx-auto rounded-full" />
            <h2 className="font-display text-2xl font-bold text-[#2A2F38]">
              {t.roles[role]} · {t.landing.curatedAcross}
            </h2>
          </div>

          <div
            className={`grid gap-5 ${
              featuredCards.length === 2 ? 'grid-cols-2 max-w-4xl mx-auto' : 'grid-cols-3'
            }`}
          >
            {featuredCards.map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={card.onClick}
                className={`${card.bgClass} p-6 pb-4 flex flex-col justify-between text-left hover:-translate-y-0.5 transition-transform cursor-pointer group`}
              >
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-[#2A2F38]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#4A5260] leading-relaxed">{card.desc}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EA6C53] pt-1">
                    <span>{card.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>

                <div className="pt-5">{card.vignette}</div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. ROLE-SCOPED QUEUE + ROLE ACTIONS */}
        <section className="editorial-card p-6 grid grid-cols-12 gap-8 items-start">
          <div className="col-span-7 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#2A2F38]">
                  {t.roleHome.roleQueueTitle[role]}
                </h2>
                <p className="text-xs text-[#6B7280]">
                  {t.roleHome.roleQueueSub[role]}
                </p>
              </div>
              {isCoordinator && (
                <button
                  type="button"
                  onClick={onRunEveningSim}
                  className="min-h-[34px] px-3 py-1 rounded-md bg-[#E6F8F3] text-[#139A78] hover:bg-[#D4F3EA] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{t.common.runEveningSim}</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-[#EAE6DD] border-y border-[#EAE6DD]">
              {role === 'driver' ? (
                liveData.driverJobs.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6B7280]">
                    {t.roleHome.noQueueItems}
                  </div>
                ) : (
                  liveData.driverJobs.map((job) => (
                    <div
                      key={job.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#6B7280]">
                          <span className="font-bold text-[#139A78]">{job.id}</span>
                          <span>·</span>
                          <span>{localizeJobStatus(job.status, lang)}</span>
                          <span>·</span>
                          <span className="tabular-nums">{job.estimatedMinutes}m</span>
                        </div>
                        <div className="text-sm font-semibold text-[#2A2F38] truncate">
                          {job.restaurantName} → {job.centreName}
                        </div>
                        <div className="text-xs text-[#6B7280] tabular-nums">
                          {job.servings} {t.common.servings} · {job.estimatedDistanceKm} km
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenTab('workspace')}
                        className="min-h-[36px] px-3 py-1.5 rounded-md border border-[#EAE6DD] bg-[#FBF9F5] hover:border-[#2A2F38] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5 text-[#EA6C53]" />
                        <span>{t.roleHome.openDeskBtn}</span>
                      </button>
                    </div>
                  ))
                )
              ) : liveData.scopedBatches.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6B7280]">
                  {t.roleHome.noQueueItems}
                </div>
              ) : (
                liveData.scopedBatches.map(({ batch, spoilage }) => (
                  <div
                    key={batch.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#6B7280]">
                        <span className="font-bold text-[#139A78]">{batch.id}</span>
                        <span>·</span>
                        <span>{localizeStage(batch.stage, lang)}</span>
                        <span>·</span>
                        <span className="tabular-nums">{spoilage.tempC}°C</span>
                      </div>
                      <div className="text-sm font-semibold text-[#2A2F38] truncate">
                        {batch.restaurantName} —{' '}
                        <span className="font-normal text-[#6B7280]">
                          {batch.dishSummary}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs tabular-nums">
                        <StatusIndicator status={spoilage.status} compact />
                        <span className="text-[#6B7280]">
                          {t.common.safeLeft} {spoilage.safeTimeLeftMinutes}m
                        </span>
                      </div>
                    </div>

                    {role === 'centre' ? (
                      <button
                        type="button"
                        onClick={() => onOpenTab('workspace')}
                        className="min-h-[36px] px-3 py-1.5 rounded-md border border-[#EAE6DD] bg-[#FBF9F5] hover:border-[#2A2F38] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <HeartHandshake className="w-3.5 h-3.5 text-[#139A78]" />
                        <span>{t.roleHome.openDeskBtn}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenBatchTwin(batch.id)}
                        className="min-h-[36px] px-3 py-1.5 rounded-md border border-[#EAE6DD] bg-[#FBF9F5] hover:border-[#2A2F38] text-xs font-semibold text-[#2A2F38] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <Box className="w-3.5 h-3.5 text-[#EA6C53]" />
                        <span>{t.common.inspect3d}</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="col-span-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#2A2F38]">
                {t.roleHome.roleActionTitle[role]}
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {t.roleHome.roleActionSub[role]}
              </p>
            </div>

            {role === 'admin' ? (
              <div className="space-y-2">
                {roleShortcuts.map(([r, label, Icon]) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onSelectRole(r)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#FCF2EC] hover:border-[#F3E2D8] text-xs font-semibold text-[#2A2F38] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#EA6C53]" />
                      <span>{label}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onOpenTab('workspace')}
                  className="w-full min-h-[46px] px-4 py-2 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>{t.tabs.deskByRole[role]}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {(role === 'restaurant' || role === 'hub') && (
                  <button
                    type="button"
                    onClick={() => {
                      const id = liveData.scopedBatches[0]?.batch.id;
                      if (id) onOpenBatchTwin(id);
                      else onOpenTab('foodTwin');
                    }}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#EFF7F4] text-xs font-semibold text-[#2A2F38] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Box className="w-4 h-4 text-[#139A78]" />
                      <span>
                        {role === 'restaurant' ? t.tabs.myFoodTwin : t.tabs.foodTwin}
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B7280]" />
                  </button>
                )}

                {role === 'hub' && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('areaPool')}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#EFF7F4] text-xs font-semibold text-[#2A2F38] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>{t.tabs.areaPool}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B7280]" />
                  </button>
                )}

                {(role === 'centre' || role === 'driver' || role === 'hub') && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('bengaluruMap')}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#FCF2EC] text-xs font-semibold text-[#2A2F38] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MapIcon className="w-4 h-4 text-[#EA6C53]" />
                      <span>
                        {role === 'driver'
                          ? t.tabs.routeMap
                          : role === 'centre'
                            ? t.tabs.deliveryMap
                            : t.tabs.hubMap}
                      </span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B7280]" />
                  </button>
                )}
              </div>
            )}

            {isCoordinator && (
              <button
                type="button"
                onClick={() => {
                  runAutoMatching();
                  onOpenTab('bengaluruMap');
                }}
                className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#139A78] hover:bg-[#0F7D61] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.landing.runSmartAcross}</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  );
};
