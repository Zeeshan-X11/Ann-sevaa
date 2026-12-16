import React, { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  Send,
  Truck,
  UserCheck,
} from 'lucide-react';
import type { CentreDietNeed } from '../types';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { estimateRoadTravel } from '../lib/matchingEngine';
import { StatusIndicator } from './StatusIndicator';

interface CentresModuleProps {
  onOpenTwin: (batchId: string) => void;
}

const COMMUNITY_PHOTO = '/src/assets/images/bengaluru_community_feast_1797334427404.jpg';
const TEMPLE_PHOTO = '/src/assets/images/bengaluru_temple_annadana_1797334430372.jpg';
const ALLERGIES = ['Peanuts', 'Nuts', 'Dairy', 'Gluten', 'Soy', 'Shellfish'];

export const CentresModule: React.FC<CentresModuleProps> = ({ onOpenTwin }) => {
  const {
    state,
    referenceTimeMs,
    openBatchTwin,
    submitCentreRequest,
    confirmCentreReceipt,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const areaCentres = useMemo(
    () => state.centres.filter((c) => c.areaId === state.activeAreaId),
    [state.centres, state.activeAreaId],
  );

  const [selectedCentreId, setSelectedCentreId] = useState<string>(
    areaCentres[0]?.id ?? 'C-01',
  );
  const activeCentre =
    areaCentres.find((c) => c.id === selectedCentreId) ?? areaCentres[0];

  // Request Form State
  const [servingsNeeded, setServingsNeeded] = useState<number>(40);
  const [dietNeed, setDietNeed] = useState<CentreDietNeed>(
    activeCentre?.dietPreference ?? 'veg',
  );
  const [allergies, setAllergies] = useState<string[]>(
    activeCentre?.excludedAllergens ?? [],
  );
  const [neededByMinutes, setNeededByMinutes] = useState<number>(50);
  const [volunteerName, setVolunteerName] = useState<string>(
    activeCentre?.defaultVolunteerName ?? 'Volunteer Arun K.',
  );

  // Receipt Confirmation inline form state
  const [receiptServings, setReceiptServings] = useState<Record<string, number>>({});
  const [receiptIssues, setReceiptIssues] = useState<Record<string, string>>({});

  const handleSelectCentre = (id: string) => {
    setSelectedCentreId(id);
    const c = state.centres.find((item) => item.id === id);
    if (c) {
      setDietNeed(c.dietPreference);
      setAllergies(c.excludedAllergens);
      setServingsNeeded(Math.min(55, c.capacity));
      if (c.defaultVolunteerName) setVolunteerName(c.defaultVolunteerName);
    }
  };

  // Nearby available confirmed food batches (auto-excluding expired/red!)
  const nearbyFood = useMemo(() => {
    if (!activeCentre) return [];
    return state.batches
      .filter(
        (b) =>
          b.areaId === state.activeAreaId &&
          (b.stage === 'Confirmed' || b.stage === 'Matched' || b.stage === 'At hub') &&
          b.confirmedServings - b.allocatedServings > 0,
      )
      .map((batch) => {
        const rest = state.restaurants.find((r) => r.id === batch.restaurantId);
        const spoilage = evaluateBatchSpoilage(batch, referenceTimeMs);
        const travel = rest
          ? estimateRoadTravel(rest.location, activeCentre.location)
          : { distanceKm: 1.8, minutes: 8 };
        return { batch, spoilage, travel };
      })
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE')
      .sort((a, b) => a.travel.distanceKm - b.travel.distanceKm);
  }, [state.batches, state.restaurants, state.activeAreaId, activeCentre, referenceTimeMs]);

  // Active deliveries & requests for selected centre (or all area centres)
  const centreDeliveries = useMemo(() => {
    if (!activeCentre) return [];
    return state.deliveries.filter(
      (j) => j.centreId === activeCentre.id && j.status !== 'Cancelled',
    );
  }, [state.deliveries, activeCentre]);

  const centreRequests = useMemo(() => {
    if (!activeCentre) return [];
    return state.requests.filter((r) => r.centreId === activeCentre.id);
  }, [state.requests, activeCentre]);

  const toggleAllergy = (a: string) => {
    setAllergies((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a],
    );
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCentre) return;
    const targetTime = new Date(referenceTimeMs + neededByMinutes * 60000);
    const label = `By ${targetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    submitCentreRequest({
      centreId: activeCentre.id,
      servingsNeeded: Math.max(5, servingsNeeded),
      dietNeed,
      allergies,
      neededByMinutes,
      neededByLabel: label,
      volunteerName: !activeCentre.hasPhoneUser ? volunteerName : undefined,
    });
  };

  const activeBannerPhoto =
    activeCentre?.type === 'temple' ? TEMPLE_PHOTO : COMMUNITY_PHOTO;

  return (
    <div className="space-y-3.5 md:space-y-6">
      {/* Desktop Community Dining Banner (md+) */}
      <div className="hidden md:block relative rounded-2xl overflow-hidden border border-[#EAE4D8] bg-[#0F2D23]">
        <img
          src={activeBannerPhoto}
          alt={
            activeCentre?.type === 'temple'
              ? 'Volunteers serving fresh steaming rice and sambar at a Bengaluru temple courtyard'
              : 'Elderly residents and volunteers sharing a fresh hot South Indian meal together with dignity'
          }
          referrerPolicy="no-referrer"
          className="w-full h-48 object-cover object-center transition-opacity duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B221A]/90 via-[#0B221A]/42 to-transparent flex flex-col justify-end p-6">
          <p className="text-xs font-semibold text-[#F5A623]">
            {activeCentre?.type === 'temple'
              ? 'Temple-Side Annadana Point · Volunteer-Assisted'
              : 'Vriddhashrams · Anathashrams · Community Dining'}
          </p>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5 max-w-2xl">
            {t.centre.dignityCaption}
          </h2>
        </div>
      </div>

      {/* Centre Switcher Card (Compact thumbnail header on mobile) */}
      <div className="editorial-card p-3.5 md:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={activeBannerPhoto}
            alt={activeCentre?.name ?? 'Community centre'}
            referrerPolicy="no-referrer"
            className="md:hidden w-12 h-12 rounded-xl object-cover shrink-0"
          />
          <div className="space-y-0.5 min-w-0">
            <div className="text-[11px] text-[#66756D]">
              {activeCentre?.neighbourhood} · Open until {activeCentre?.openUntil}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="font-display text-base md:text-lg font-bold text-[#154334] truncate">
                {activeCentre?.name}
              </h3>
              {activeCentre && !activeCentre.hasPhoneUser && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A16A06]">
                  <UserCheck className="w-3 h-3" />
                  <span>{t.common.volunteerAssisted}</span>
                </span>
              )}
            </div>
            <p className="text-[11px] md:text-xs text-[#4C5D54]">
              Capacity {activeCentre?.capacity} people
            </p>
          </div>
        </div>

        <select
          value={activeCentre?.id ?? ''}
          onChange={(e) => handleSelectCentre(e.target.value)}
          aria-label="Select Centre or Temple Serving Point"
          className="w-full md:w-auto min-h-[38px] md:min-h-[42px] px-2.5 py-1.5 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-xs md:text-sm font-medium text-[#17231D]"
        >
          {areaCentres.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.type === 'vriddhashram' ? 'Vriddhashram' : c.type === 'anathashram' ? 'Anathashram' : 'Temple'})
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Nearby Available Food + Meal Request Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 md:gap-5 items-start">
        {/* Left 7 cols: Food Available Nearby */}
        <div className="lg:col-span-7 editorial-card p-3.5 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#154334]">
                {t.centre.nearbyFood}
              </h3>
              <p className="text-xs text-[#4C5D54]">
                Live surplus sorted by road distance from {activeCentre?.name}.
              </p>
            </div>
            <span className="font-mono text-xs text-[#66756D] tabular-nums">
              {nearbyFood.length} safe batches
            </span>
          </div>

          {nearbyFood.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#66756D]">
              No unallocated confirmed batches nearby right now. Submit a request and you will be matched as soon as restaurants confirm.
            </div>
          ) : (
            <div className="divide-y divide-[#E5DFD2]">
              {nearbyFood.map(({ batch, spoilage, travel }) => {
                const avail = batch.confirmedServings - batch.allocatedServings;
                return (
                  <div
                    key={batch.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#66756D]">
                        <span className="font-mono font-semibold text-[#154334]">{batch.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{batch.diet === 'veg' ? 'Veg' : batch.diet === 'non-veg' ? 'Non-Veg' : 'Mixed'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <MapPin className="w-3 h-3" />
                          {travel.distanceKm} km (~{travel.minutes}m)
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-[#17231D]">
                        {batch.restaurantName} — {batch.dishSummary}
                      </h4>
                      <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                        <strong className="font-mono text-[#154334]">{avail} servings available</strong>
                        <span aria-hidden="true">·</span>
                        <StatusIndicator status={spoilage.status} compact />
                        <span aria-hidden="true">·</span>
                        <span className="text-[#4C5D54]">
                          Safe left {spoilage.safeTimeLeftMinutes}m
                        </span>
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
                      <span>{t.common.inspect3d}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 5 cols: Request Form (including Volunteer-on-behalf mode for Temple Points) */}
        <form
          onSubmit={handleRequestSubmit}
          className="lg:col-span-5 bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4"
        >
          <div className="pb-3 border-b border-[#E5DFD2]">
            <h3 className="font-display text-base font-bold text-[#154334] inline-flex items-center gap-2">
              <HeartHandshake className="w-4.5 h-4.5 text-[#C9880C]" />
              <span>{t.centre.requestForm}</span>
            </h3>
            <p className="text-xs text-[#4C5D54] mt-1">
              Submitting automatically matches safe nearby batches and alerts a volunteer or partner driver.
            </p>
          </div>

          {activeCentre && !activeCentre.hasPhoneUser && (
            <div className="rounded-lg bg-[#FEF9EC] border border-[#F0D99C] p-3 space-y-2">
              <div className="text-xs font-semibold text-[#8E5B05]">
                Temple-Side Serving Point · Volunteer Proxy Request
              </div>
              <p className="text-xs text-[#6B4A08]">
                This serving point has no dedicated smartphone user. Log your volunteer name below to coordinate receipt on site.
              </p>
              <input
                type="text"
                required
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                placeholder="Volunteer Name"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-[#D8D1C2] bg-white text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                Number of People
              </label>
              <input
                type="number"
                min={5}
                max={250}
                required
                value={servingsNeeded}
                onChange={(e) => setServingsNeeded(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
                Needed Within
              </label>
              <select
                value={neededByMinutes}
                onChange={(e) => setNeededByMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
              >
                <option value={30}>30 minutes (Urgent)</option>
                <option value={50}>50 minutes (High)</option>
                <option value={75}>75 minutes (Medium)</option>
                <option value={120}>2 hours (Normal)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4C5D54] mb-1">
              Dietary Requirements
            </label>
            <select
              value={dietNeed}
              onChange={(e) => setDietNeed(e.target.value as CentreDietNeed)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#D8D1C2] bg-[#FAF8F3] text-sm"
            >
              <option value="veg">Strictly Vegetarian</option>
              <option value="soft-veg">Soft Vegetarian (Senior-Friendly)</option>
              <option value="jain">Jain Vegetarian</option>
              <option value="non-veg-ok">Veg or Non-Veg Welcome</option>
            </select>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#4C5D54] mb-1.5">
              Allergies to Exclude (Hard Safety Rule)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGIES.map((a) => {
                const selected = allergies.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergy(a)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                        : 'bg-[#FAF8F3] text-[#4C5D54] border-[#D8D1C2]'
                    }`}
                  >
                    No {a}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>{t.centre.submitRequest}</span>
          </button>
        </form>
      </div>

      {/* Live Tracking & Receipt Confirmation */}
      <div className="bg-white border border-[#E5DFD2] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#154334]">
              Live Incoming Deliveries &amp; Receipt Confirmation
            </h3>
            <p className="text-xs text-[#4C5D54]">
              Track matched batches in transit to {activeCentre?.name} and confirm receipt upon arrival.
            </p>
          </div>
          <span className="font-mono text-xs text-[#66756D] tabular-nums">
            {centreRequests.length} requests · {centreDeliveries.length} deliveries
          </span>
        </div>

        {centreDeliveries.length === 0 ? (
          <p className="text-sm text-[#66756D] py-4">
            No deliveries currently assigned to {activeCentre?.name}. Submit a request above or run Smart Matching to start a tracked delivery.
          </p>
        ) : (
          <div className="space-y-3">
            {centreDeliveries.map((job) => {
              const recvVal = receiptServings[job.id] ?? job.servings;
              const issueVal = receiptIssues[job.id] ?? '';
              return (
                <div
                  key={job.id}
                  className="p-4 rounded-xl bg-[#FAF8F3] border border-[#E5DFD2] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-[#66756D]">
                        {job.id} · Batch {job.batchId} · {job.routeMode === 'direct' ? 'Direct Express' : 'Via Hub'}
                      </div>
                      <h4 className="font-display font-semibold text-base text-[#17231D]">
                        {job.servings} servings from {job.restaurantName}
                      </h4>
                      <div className="text-xs text-[#4C5D54] inline-flex items-center gap-2 mt-0.5">
                        <Truck className="w-3.5 h-3.5 text-[#154334]" />
                        <span>
                          Driver: <strong>{job.driverName}</strong> ({job.driverPartnerType}) · Status:{' '}
                          <strong className="text-[#154334]">{job.status}</strong>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        openBatchTwin(job.batchId);
                        onOpenTwin(job.batchId);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#154334] text-[#154334] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D Twin</span>
                    </button>
                  </div>

                  {/* Delivery progress bar */}
                  <div className="space-y-1">
                    <div className="w-full h-2 bg-[#E5DFD2] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#154334] transition-all duration-300"
                        style={{ width: `${Math.round(job.progress * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-[#66756D] font-mono tabular-nums">
                      <span>Matched</span>
                      <span>Picked up</span>
                      <span>{job.routeMode === 'via-hub' ? 'At Hub' : 'Direct'}</span>
                      <span>Delivered</span>
                    </div>
                  </div>

                  {job.status !== 'Delivered' ? (
                    <div className="pt-2 border-t border-[#E5DFD2] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-[#4C5D54] mb-1">
                          Servings Received
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={job.servings + 20}
                          value={recvVal}
                          onChange={(e) =>
                            setReceiptServings((prev) => ({
                              ...prev,
                              [job.id]: Number(e.target.value),
                            }))
                          }
                          className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#D8D1C2] bg-white text-sm font-mono tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-semibold text-[#4C5D54] mb-1">
                          Optional Issue Report
                        </label>
                        <input
                          type="text"
                          value={issueVal}
                          onChange={(e) =>
                            setReceiptIssues((prev) => ({
                              ...prev,
                              [job.id]: e.target.value,
                            }))
                          }
                          placeholder="e.g., Container lid slightly loose (optional)"
                          className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#D8D1C2] bg-white text-xs"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <button
                          type="button"
                          onClick={() =>
                            confirmCentreReceipt({
                              requestId: job.requestId,
                              jobId: job.id,
                              servingsReceived: recvVal,
                              issueReport: issueVal,
                            })
                          }
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#154334] hover:bg-[#0E3125] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t.centre.confirmReceipt}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold text-[#146C38] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Delivery received and confirmed.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
