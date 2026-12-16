import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Play,
  Pause,
  RotateCcw,
  Box,
  MapPin,
  Filter,
  Navigation,
} from 'lucide-react';
import { BENGALURU_AREAS } from '../store/dataAccess';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import { TRANSLATIONS } from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { StatusIndicator } from './StatusIndicator';

interface BengaluruMapModuleProps {
  onOpenTwin: (batchId: string) => void;
}

type SelectedEntity =
  | { kind: 'restaurant'; id: string }
  | { kind: 'hub'; id: string }
  | { kind: 'centre'; id: string }
  | { kind: 'driver'; id: string }
  | null;

function createMarkerIcon(svgHtml: string, size = 34): L.DivIcon {
  return L.divIcon({
    className: 'annaseva-marker-icon',
    html: svgHtml,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function restaurantSvg(servings: number, hasConfirmed: boolean): string {
  const fill = hasConfirmed ? '#154334' : '#66756D';
  const badge =
    servings > 0
      ? `<span style="position:absolute;top:-7px;right:-8px;background:#E5A724;color:#17231D;font-family:monospace;font-weight:700;font-size:10px;padding:1px 4px;border-radius:6px;border:1.5px solid #fff;">${servings}</span>`
      : '';
  return `<div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
    <div style="width:28px;height:28px;border-radius:50%;background:${fill};border:2.5px solid #FAF8F3;box-shadow:0 3px 8px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#FAF8F3;font-weight:700;font-size:12px;">R</div>
    ${badge}
  </div>`;
}

function hubSvg(): string {
  return `<div style="width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
    <div style="width:28px;height:28px;transform:rotate(45deg);background:#154334;border:2.5px solid #F5C443;border-radius:5px;box-shadow:0 3px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(-45deg);color:#F5C443;font-weight:800;font-size:11px;">H</span>
    </div>
  </div>`;
}

function centreSvg(type: 'vriddhashram' | 'anathashram' | 'temple'): string {
  const bg =
    type === 'vriddhashram'
      ? '#1D6F63'
      : type === 'anathashram'
        ? '#B45309'
        : '#9A3412';
  const letter = type === 'vriddhashram' ? 'V' : type === 'anathashram' ? 'A' : 'T';
  return `<div style="width:30px;height:30px;display:flex;align-items:center;justify-content:center;">
    <div style="width:26px;height:26px;border-radius:7px;background:${bg};border:2px solid #FAF8F3;box-shadow:0 2px 8px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-weight:700;font-size:12px;">${letter}</div>
  </div>`;
}

function driverSvg(status: string): string {
  const bg = status === 'On Delivery' ? '#C9880C' : status === 'Alerted' ? '#B91C1C' : '#334155';
  return `<div style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
    <div style="width:24px;height:24px;border-radius:50%;background:${bg};border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-size:11px;font-weight:700;">▶</div>
  </div>`;
}

export const BengaluruMapModule: React.FC<BengaluruMapModuleProps> = ({
  onOpenTwin,
}) => {
  const {
    state,
    referenceTimeMs,
    setActiveAreaId,
    openBatchTwin,
    startEveningSimulation,
    togglePauseEveningSimulation,
    setEveningSimSpeed,
    resetEveningSimulation,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [selected, setSelected] = useState<SelectedEntity>({
    kind: 'restaurant',
    id: 'R-01',
  });
  const [filters, setFilters] = useState({
    restaurants: true,
    hubs: true,
    vriddhashram: true,
    anathashram: true,
    temple: true,
    drivers: true,
    routes: true,
  });

  const activeArea = useMemo(
    () =>
      BENGALURU_AREAS.find((a) => a.id === state.activeAreaId) ??
      BENGALURU_AREAS[0],
    [state.activeAreaId],
  );

  // Initialize Leaflet + OpenStreetMap once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [activeArea.center.lat, activeArea.center.lng],
      zoom: activeArea.zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-center map when Area Selector changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(
      [activeArea.center.lat, activeArea.center.lng],
      activeArea.zoom,
      { animate: true },
    );
  }, [activeArea]);

  // Sync markers and route polylines whenever store state or filters update
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    const areaRestaurants = state.restaurants.filter(
      (r) => r.areaId === state.activeAreaId,
    );
    const areaHubs = state.hubs.filter((h) => h.areaId === state.activeAreaId);
    const areaCentres = state.centres.filter((c) => c.areaId === state.activeAreaId);
    const areaDrivers = state.drivers.filter((d) => d.areaId === state.activeAreaId);

    // 1. Active delivery route polylines
    if (filters.routes) {
      state.deliveries
        .filter((j) => j.status !== 'Delivered' && j.status !== 'Cancelled')
        .forEach((job) => {
          const rest = state.restaurants.find((r) => r.id === job.restaurantId);
          const centre = state.centres.find((c) => c.id === job.centreId);
          const hub = areaHubs[0];
          if (!rest || !centre || rest.areaId !== state.activeAreaId) return;

          const pts: [number, number][] =
            job.routeMode === 'via-hub' && hub
              ? [
                  [rest.location.lat, rest.location.lng],
                  [hub.location.lat, hub.location.lng],
                  [centre.location.lat, centre.location.lng],
                ]
              : [
                  [rest.location.lat, rest.location.lng],
                  [centre.location.lat, centre.location.lng],
                ];

          L.polyline(pts, {
            color: job.routeMode === 'direct' ? '#C9880C' : '#154334',
            weight: 3.5,
            opacity: 0.78,
            dashArray: job.routeMode === 'direct' ? '6 6' : undefined,
          }).addTo(group);
        });
    }

    // 2. Restaurant markers
    if (filters.restaurants) {
      areaRestaurants.forEach((rest) => {
        const restBatches = state.batches.filter(
          (b) =>
            b.restaurantId === rest.id &&
            b.stage !== 'Expired' &&
            b.stage !== 'Delivered' &&
            b.stage !== 'Cancelled',
        );
        const confirmedSum = restBatches
          .filter((b) => b.stage !== 'Expected')
          .reduce((s, b) => s + b.confirmedServings, 0);
        const totalShow =
          confirmedSum > 0
            ? confirmedSum
            : restBatches.reduce((s, b) => s + b.expectedServings, 0);

        const marker = L.marker([rest.location.lat, rest.location.lng], {
          icon: createMarkerIcon(restaurantSvg(totalShow, confirmedSum > 0), 34),
        });
        marker.on('click', () => setSelected({ kind: 'restaurant', id: rest.id }));
        marker.bindTooltip(`${rest.name} (${totalShow} serv)`, {
          direction: 'top',
          offset: [0, -14],
        });
        marker.addTo(group);
      });
    }

    // 3. Hub markers
    if (filters.hubs) {
      areaHubs.forEach((hub) => {
        const marker = L.marker([hub.location.lat, hub.location.lng], {
          icon: createMarkerIcon(hubSvg(), 36),
        });
        marker.on('click', () => setSelected({ kind: 'hub', id: hub.id }));
        marker.bindTooltip(hub.name, { direction: 'top', offset: [0, -16] });
        marker.addTo(group);
      });
    }

    // 4. Centre markers (Vriddhashram, Anathashram, Temple-side)
    areaCentres.forEach((centre) => {
      if (centre.type === 'vriddhashram' && !filters.vriddhashram) return;
      if (centre.type === 'anathashram' && !filters.anathashram) return;
      if (centre.type === 'temple' && !filters.temple) return;

      const marker = L.marker([centre.location.lat, centre.location.lng], {
        icon: createMarkerIcon(centreSvg(centre.type), 30),
      });
      marker.on('click', () => setSelected({ kind: 'centre', id: centre.id }));
      marker.bindTooltip(centre.name, { direction: 'top', offset: [0, -14] });
      marker.addTo(group);
    });

    // 5. Moving driver markers
    if (filters.drivers) {
      areaDrivers.forEach((drv) => {
        const marker = L.marker([drv.location.lat, drv.location.lng], {
          icon: createMarkerIcon(driverSvg(drv.status), 32),
          zIndexOffset: 600,
        });
        marker.on('click', () => setSelected({ kind: 'driver', id: drv.id }));
        marker.bindTooltip(`${drv.name} · ${drv.status}`, {
          direction: 'top',
          offset: [0, -14],
        });
        marker.addTo(group);
      });
    }
  }, [state, filters]);

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Detail inspector lookup
  const selectedRestaurant =
    selected?.kind === 'restaurant'
      ? state.restaurants.find((r) => r.id === selected.id)
      : undefined;
  const selectedHub =
    selected?.kind === 'hub' ? state.hubs.find((h) => h.id === selected.id) : undefined;
  const selectedCentre =
    selected?.kind === 'centre'
      ? state.centres.find((c) => c.id === selected.id)
      : undefined;
  const selectedDriver =
    selected?.kind === 'driver'
      ? state.drivers.find((d) => d.id === selected.id)
      : undefined;

  return (
    <div className="space-y-4">
      {/* Evening Simulation Story Controller + Area Selector */}
      <div className="bg-[#154334] text-[#FAF8F3] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {!state.eveningSim.running ? (
              <button
                type="button"
                onClick={startEveningSimulation}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#E5A724] hover:bg-[#D49717] text-[#17231D] text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.common.runEveningSim}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={togglePauseEveningSimulation}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#E5A724] hover:bg-[#D49717] text-[#17231D] text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                {state.eveningSim.paused ? (
                  <Play className="w-4 h-4 fill-current" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
                <span>
                  {state.eveningSim.paused ? t.common.resumeSim : t.common.pauseSim}
                </span>
              </button>
            )}

            {/* Speed selector */}
            <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg">
              {([1, 2, 5] as const).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setEveningSimSpeed(spd)}
                  className={`min-h-[34px] px-2.5 rounded-md text-xs font-mono font-semibold transition-colors ${
                    state.eveningSim.speed === spd
                      ? 'bg-white text-[#154334]'
                      : 'text-[#D7E6DF] hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={resetEveningSimulation}
              className="min-h-[42px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Bengaluru Area Selector */}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F5C443] shrink-0" />
            <select
              value={state.activeAreaId}
              onChange={(e) => setActiveAreaId(e.target.value)}
              aria-label="Select Bengaluru area"
              className="min-h-[42px] px-3 py-1.5 rounded-lg bg-[#0E3125] border border-white/20 text-sm font-medium text-white focus:outline-none"
            >
              {BENGALURU_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Narrative Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="font-mono font-bold text-[#F5C443] tabular-nums">
              {state.eveningSim.clockLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FAF8F3]">{state.eveningSim.narrative}</span>
          </div>
          <span className="font-mono text-[#C7DDD4] tabular-nums">
            Stage {state.eveningSim.stepIndex}/7
          </span>
        </div>
      </div>

      {/* Filters & Legend Strip */}
      <div className="bg-white border border-[#E5DFD2] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[#4C5D54] inline-flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Layers:
          </span>
          {(
            [
              ['restaurants', 'Restaurants (R)', '#154334'],
              ['hubs', 'Hub (H)', '#154334'],
              ['vriddhashram', 'Vriddhashram (V)', '#1D6F63'],
              ['anathashram', 'Anathashram (A)', '#B45309'],
              ['temple', 'Temple Points (T)', '#9A3412'],
              ['drivers', 'Drivers (▶)', '#C9880C'],
              ['routes', 'Active Routes', '#4C5D54'],
            ] as const
          ).map(([key, label, swatch]) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleFilter(key)}
              className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                filters[key]
                  ? 'bg-[#FAF8F3] border-[#154334] text-[#17231D]'
                  : 'bg-white border-[#E5DFD2] text-[#66756D] opacity-60'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: swatch }}
              />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <span className="text-[11px] text-[#66756D]">
          {t.demoDataLabel} · Straight-line × 1.3 at 18 km/h
        </span>
      </div>

      {/* Map + Marker Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8">
          <div
            ref={mapContainerRef}
            className="w-full h-[440px] lg:h-[540px] rounded-xl border border-[#E5DFD2] overflow-hidden"
          />
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-4 bg-white border border-[#E5DFD2] rounded-xl p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#E5DFD2] flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#154334]">
                Map Selection Details
              </h3>
              <span className="text-xs text-[#66756D]">Click any marker</span>
            </div>

            {selectedRestaurant && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-[#66756D]">
                    Restaurant · {selectedRestaurant.neighbourhood}
                  </div>
                  <h4 className="font-display text-lg font-bold text-[#17231D]">
                    {selectedRestaurant.name}
                  </h4>
                  <p className="text-xs text-[#4C5D54]">
                    {selectedRestaurant.cuisine} · Closes {selectedRestaurant.closingTime} · Contact:{' '}
                    {selectedRestaurant.contactName}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#4C5D54]">
                    Active Food Batches
                  </div>
                  {state.batches.filter((b) => b.restaurantId === selectedRestaurant.id).length ===
                  0 ? (
                    <p className="text-xs text-[#66756D]">
                      No batches listed yet from this kitchen.
                    </p>
                  ) : (
                    state.batches
                      .filter((b) => b.restaurantId === selectedRestaurant.id)
                      .map((batch) => {
                        const sp = evaluateBatchSpoilage(batch, referenceTimeMs);
                        return (
                          <div
                            key={batch.id}
                            className="p-3 rounded-lg bg-[#FAF8F3] border border-[#E5DFD2] space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-bold text-[#154334]">
                                {batch.id} · {batch.stage}
                              </span>
                              <StatusIndicator status={sp.status} compact />
                            </div>
                            <p className="text-xs font-medium text-[#17231D]">
                              {batch.dishSummary}
                            </p>
                            <div className="flex items-center justify-between text-xs text-[#4C5D54] tabular-nums">
                              <span>
                                {batch.confirmedServings || batch.expectedServings} serv · Safe left{' '}
                                {sp.safeTimeLeftMinutes}m
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  openBatchTwin(batch.id);
                                  onOpenTwin(batch.id);
                                }}
                                className="font-semibold text-[#154334] hover:underline inline-flex items-center gap-1"
                              >
                                <Box className="w-3.5 h-3.5" />
                                <span>Open 3D Twin</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            )}

            {selectedHub && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-[#66756D]">Cold-Chain &amp; Sort Hub</div>
                  <h4 className="font-display text-lg font-bold text-[#17231D]">
                    {selectedHub.name}
                  </h4>
                  <p className="text-xs text-[#4C5D54]">
                    {selectedHub.neighbourhood} · Lead: {selectedHub.managerName} · Capacity{' '}
                    {selectedHub.capacityServings} servings
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#4C5D54]">Batches at Hub</div>
                  {state.batches.filter((b) => b.stage === 'At hub').length === 0 ? (
                    <p className="text-xs text-[#66756D]">No batches currently waiting at hub.</p>
                  ) : (
                    state.batches
                      .filter((b) => b.stage === 'At hub')
                      .map((b) => (
                        <div
                          key={b.id}
                          className="p-3 rounded-lg bg-[#FAF8F3] border border-[#E5DFD2] flex items-center justify-between gap-2"
                        >
                          <div className="text-xs">
                            <div className="font-mono font-bold text-[#154334]">{b.id}</div>
                            <div className="text-[#17231D]">{b.restaurantName}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              openBatchTwin(b.id);
                              onOpenTwin(b.id);
                            }}
                            className="text-xs font-semibold text-[#154334] hover:underline inline-flex items-center gap-1"
                          >
                            <Box className="w-3.5 h-3.5" />
                            <span>3D Twin</span>
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {selectedCentre && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-[#66756D]">
                    {selectedCentre.type === 'vriddhashram'
                      ? 'Old-Age Home (Vriddhashram)'
                      : selectedCentre.type === 'anathashram'
                        ? 'Orphanage (Anathashram)'
                        : 'Temple-Side Serving Point · Volunteer-assisted'}
                  </div>
                  <h4 className="font-display text-lg font-bold text-[#17231D]">
                    {selectedCentre.name}
                  </h4>
                  <p className="text-xs text-[#4C5D54]">
                    {selectedCentre.neighbourhood} · {selectedCentre.isOpen ? 'Open' : 'Closed'} until{' '}
                    {selectedCentre.openUntil} · Capacity {selectedCentre.capacity}
                  </p>
                  {!selectedCentre.hasPhoneUser && (
                    <p className="text-xs font-medium text-[#A16A06] mt-1">
                      No phone at point — {selectedCentre.defaultVolunteerName} requests on their behalf.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#4C5D54]">Requests &amp; Deliveries</div>
                  {state.requests.filter((r) => r.centreId === selectedCentre.id).length === 0 ? (
                    <p className="text-xs text-[#66756D]">No open meal requests yet.</p>
                  ) : (
                    state.requests
                      .filter((r) => r.centreId === selectedCentre.id)
                      .map((req) => (
                        <div
                          key={req.id}
                          className="p-3 rounded-lg bg-[#FAF8F3] border border-[#E5DFD2] text-xs space-y-1"
                        >
                          <div className="font-mono font-bold text-[#154334]">
                            {req.id} · {req.status}
                          </div>
                          <div className="text-[#17231D]">
                            Needed: {req.servingsNeeded} ({req.dietNeed}) · Allocated:{' '}
                            {req.servingsAllocated} · Received: {req.servingsReceived}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}

            {selectedDriver && (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-[#66756D]">{selectedDriver.partnerType}</div>
                  <h4 className="font-display text-lg font-bold text-[#17231D]">
                    {selectedDriver.name}
                  </h4>
                  <p className="text-xs text-[#4C5D54]">
                    {selectedDriver.vehicle} · Status: <strong>{selectedDriver.status}</strong> ·{' '}
                    {selectedDriver.completedDeliveries} completed rescues
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#4C5D54]">Assigned Deliveries</div>
                  {state.deliveries.filter(
                    (j) =>
                      j.driverId === selectedDriver.id &&
                      j.status !== 'Delivered' &&
                      j.status !== 'Cancelled',
                  ).length === 0 ? (
                    <p className="text-xs text-[#66756D]">Standing by for next safe match.</p>
                  ) : (
                    state.deliveries
                      .filter(
                        (j) =>
                          j.driverId === selectedDriver.id &&
                          j.status !== 'Delivered' &&
                          j.status !== 'Cancelled',
                      )
                      .map((job) => (
                        <div
                          key={job.id}
                          className="p-3 rounded-lg bg-[#FAF8F3] border border-[#E5DFD2] text-xs space-y-1"
                        >
                          <div className="font-mono font-bold text-[#154334]">
                            {job.id} · {job.status} ({job.routeMode})
                          </div>
                          <div className="text-[#17231D]">
                            {job.restaurantName} → {job.centreName} ({job.servings} serv)
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              openBatchTwin(job.batchId);
                              onOpenTwin(job.batchId);
                            }}
                            className="text-xs font-semibold text-[#154334] hover:underline inline-flex items-center gap-1"
                          >
                            <Box className="w-3.5 h-3.5" />
                            <span>Inspect Batch {job.batchId} 3D Twin</span>
                          </button>
                        </div>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Jump to Active Batches on Map */}
          <div className="pt-3 border-t border-[#E5DFD2] space-y-2">
            <div className="text-xs font-semibold text-[#4C5D54] flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-[#154334]" />
              <span>Quick Inspect Active Batches</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.batches
                .filter((b) => b.areaId === state.activeAreaId && b.stage !== 'Expired')
                .slice(0, 6)
                .map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      openBatchTwin(b.id);
                      onOpenTwin(b.id);
                    }}
                    className="px-2.5 py-1.5 rounded-md bg-[#F3EFE6] hover:bg-[#E6F0EC] text-xs font-mono font-semibold text-[#154334] transition-colors"
                  >
                    {b.id}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
