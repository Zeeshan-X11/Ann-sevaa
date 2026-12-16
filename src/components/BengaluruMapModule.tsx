import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Play,
  Pause,
  RotateCcw,
  Box,
  MapPin,
  Layers,
  Navigation,
  Search,
  Maximize2,
  Crosshair,
  ArrowRight,
  Clock,
  Route as RouteIcon,
  GitMerge,
  X,
  FastForward,
  Droplets,
  UserPlus,
  Building2,
} from 'lucide-react';
import { BENGALURU_AREAS } from '../store/dataAccess';
import { useAnnaSeva } from '../store/useAnnaSevaStore';
import {
  TRANSLATIONS,
  localizeAreaName,
  localizeCentreType,
  localizeDietNeed,
  localizeDriverStatus,
  localizeJobStatus,
  localizeRequestStatus,
  localizeStage,
} from '../i18n/translations';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import { estimateRoadTravel } from '../lib/matchingEngine';
import { StatusIndicator } from './StatusIndicator';
import { MapScooterVignette } from './Illustrations';
import {
  createBengaluruStreetTileLayer,
  createOfflineFallbackTileLayer,
  type LocalBasemapStyle,
} from '../lib/bengaluruBasemap';
import type { CentreDietNeed, CentreType, LatLng, SafetyStatus } from '../types';

interface BengaluruMapModuleProps {
  onOpenTwin: (batchId: string) => void;
}

type SelectedEntity =
  | { kind: 'restaurant'; id: string }
  | { kind: 'hub'; id: string }
  | { kind: 'centre'; id: string }
  | { kind: 'driver'; id: string }
  | null;

type MapViewMode = 'pool' | 'dispatch';

function createPinIcon(
  svgHtml: string,
  width: number,
  height: number,
  anchorX: number,
  anchorY: number,
): L.DivIcon {
  return L.divIcon({
    className: 'annaseva-marker-icon',
    html: svgHtml,
    iconSize: [width, height],
    iconAnchor: [anchorX, anchorY],
  });
}

/**
 * Generates a smooth quadratic Bezier arc between two coordinates
 * so overlapping flows separate cleanly instead of forming straight spiderwebs.
 */
function buildArcSegment(
  from: LatLng,
  to: LatLng,
  curveFactor = 0.16,
  steps = 20,
): { points: [number, number][]; midpoint: [number, number] } {
  const midLat = (from.lat + to.lat) / 2;
  const midLng = (from.lng + to.lng) / 2;
  const dLat = to.lat - from.lat;
  const dLng = to.lng - from.lng;
  const ctrlLat = midLat - dLng * curveFactor;
  const ctrlLng = midLng + dLat * curveFactor;

  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * from.lat + 2 * inv * t * ctrlLat + t * t * to.lat;
    const lng = inv * inv * from.lng + 2 * inv * t * ctrlLng + t * t * to.lng;
    points.push([lat, lng]);
  }
  const midpoint = points[Math.floor(steps / 2)];
  return { points, midpoint };
}

function bearingDegrees(from: LatLng, to: LatLng): number {
  const dLng = to.lng - from.lng;
  const dLat = to.lat - from.lat;
  const rad = Math.atan2(dLng, dLat);
  return (rad * 180) / Math.PI;
}

function restaurantSvg(
  servings: number,
  expectedServings: number,
  worstStatus: SafetyStatus | null,
  isSelected: boolean,
): string {
  const pinColor =
    worstStatus === 'USE_NOW'
      ? '#D97706'
      : worstStatus === 'SAFE'
        ? '#0F766E'
        : expectedServings > 0
          ? '#EA580C'
          : '#4B5563';
  const scale = isSelected ? 'transform:scale(1.16);transform-origin:bottom center;' : '';
  const chip =
    servings > 0
      ? `<span style="position:absolute;top:-5px;right:-8px;background:#111827;color:#FFFFFF;font-family:monospace;font-weight:700;font-size:9px;line-height:1;padding:2px 4px;border-radius:4px;border:1px solid #FFFFFF;box-shadow:0 1px 3px rgba(0,0,0,0.25);">${servings}</span>`
      : '';

  return `<div style="position:relative;width:28px;height:36px;display:flex;align-items:flex-end;justify-content:center;${scale}filter:drop-shadow(0 2px 3px rgba(0,0,0,0.28));">
    <svg width="26" height="34" viewBox="0 0 28 36" fill="none">
      <path d="M14 1C6.82 1 1 6.82 1 14c0 9.45 13 21 13 21s13-11.55 13-21C27 6.82 21.18 1 14 1z" fill="${pinColor}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="14" cy="13.5" r="5" fill="#FFFFFF" opacity="0.95"/>
    </svg>
    ${chip}
  </div>`;
}

function hubSvg(confirmedTotal: number, isSelected: boolean): string {
  const scale = isSelected ? 'transform:scale(1.14);transform-origin:bottom center;' : '';
  const chip =
    confirmedTotal > 0
      ? `<span style="position:absolute;top:-6px;right:-10px;background:#0F766E;color:#FFFFFF;font-family:monospace;font-weight:700;font-size:10px;line-height:1;padding:2px 5px;border-radius:4px;border:1.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.28);">${confirmedTotal}</span>`
      : '';

  return `<div style="position:relative;width:32px;height:40px;display:flex;align-items:flex-end;justify-content:center;${scale}filter:drop-shadow(0 2px 4px rgba(0,0,0,0.32));">
    <svg width="30" height="38" viewBox="0 0 32 40" fill="none">
      <path d="M16 1C7.72 1 1 7.72 1 16c0 10.6 15 23 15 23s15-12.4 15-23C31 7.72 24.28 1 16 1z" fill="#1F2937" stroke="#FFFFFF" stroke-width="2"/>
      <text x="16" y="19.5" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-weight="800" font-size="12">H</text>
    </svg>
    ${chip}
  </div>`;
}

function centreSvg(
  type: CentreType,
  hasOpenNeed: boolean,
  isOpen: boolean,
  isSelected: boolean,
): string {
  const pinColor = !isOpen
    ? '#9CA3AF'
    : type === 'vriddhashram'
      ? '#0D9488'
      : type === 'anathashram'
        ? '#DC2626'
        : type === 'individual'
          ? '#4338CA'
          : '#D97706';
  const letter =
    type === 'vriddhashram'
      ? 'V'
      : type === 'anathashram'
        ? 'A'
        : type === 'individual'
          ? 'I'
          : 'T';
  const scale = isSelected ? 'transform:scale(1.16);transform-origin:bottom center;' : '';
  const needDot = hasOpenNeed
    ? `<span style="position:absolute;top:-2px;right:-2px;width:8px;height:8px;border-radius:50%;background:#EF4444;border:1.5px solid #FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,0.25);"></span>`
    : '';
  return `<div style="position:relative;width:26px;height:34px;display:flex;align-items:flex-end;justify-content:center;${scale}filter:drop-shadow(0 2px 3px rgba(0,0,0,0.25));">
    <svg width="24" height="32" viewBox="0 0 26 34" fill="none">
      <path d="M13 1C6.37 1 1 6.37 1 13c0 8.65 12 20 12 20s12-11.35 12-20C25 6.37 19.63 1 13 1z" fill="${pinColor}" stroke="#FFFFFF" stroke-width="1.8"/>
      <text x="13" y="16.5" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-weight="700" font-size="10">${letter}</text>
    </svg>
    ${needDot}
  </div>`;
}

function driverSvg(status: string, bearingDeg: number, isSelected: boolean): string {
  const bg = status === 'On Delivery' ? '#EA580C' : status === 'Alerted' ? '#DC2626' : '#374151';
  const scale = isSelected ? 'transform:scale(1.16);' : '';
  return `<div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;${scale}filter:drop-shadow(0 2px 3px rgba(0,0,0,0.28));">
    <div style="width:22px;height:22px;border-radius:50%;background:${bg};border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;transform:rotate(${Math.round(bearingDeg)}deg);">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12 2L19 20L12 16.5L5 20L12 2Z"/></svg>
    </div>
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
    runAutoMatching,
    startEveningSimulation,
    togglePauseEveningSimulation,
    setEveningSimSpeed,
    resetEveningSimulation,
    advanceSimClock,
    startHubPoolSimulation,
    togglePauseHubPoolSim,
    submitCustomPoolRequest,
  } = useAnnaSeva();
  const t = TRANSLATIONS[state.language];

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.GridLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const isCoordinator =
    state.activeRole === 'admin' || state.activeRole === 'hub';
  const isDriverRole = state.activeRole === 'driver';
  const isCentreRole = state.activeRole === 'centre';

  const [mapViewMode, setMapViewMode] = useState<MapViewMode>(
    isDriverRole ? 'dispatch' : 'pool',
  );
  const [selected, setSelected] = useState<SelectedEntity>({
    kind: 'hub',
    id: 'H-01',
  });
  const [rightTab, setRightTab] = useState<'pool' | 'inspector' | 'routes'>(
    isDriverRole ? 'routes' : 'pool',
  );

  useEffect(() => {
    if (isDriverRole) {
      setMapViewMode('dispatch');
      setRightTab((prev) => (prev === 'pool' ? 'routes' : prev));
    } else if (isCentreRole) {
      setMapViewMode('pool');
      setRightTab((prev) => (prev === 'routes' ? 'pool' : prev));
    }
  }, [isDriverRole, isCentreRole]);

  const [basemapStyle, setBasemapStyle] = useState<LocalBasemapStyle>('paper');
  const [layersOpen, setLayersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyActiveSurplus, setOnlyActiveSurplus] = useState(false);

  // Interactive Ashram / Individual Request Form state inside Pool Workbench
  const [requesterKind, setRequesterKind] = useState<'ashram' | 'individual'>('ashram');
  const [selectedAshramId, setSelectedAshramId] = useState<string>('C-01');
  const [customRequesterName, setCustomRequesterName] = useState<string>('');
  const [customNeighbourhood, setCustomNeighbourhood] = useState<string>('Jayanagar');
  const [requestMealsCount, setRequestMealsCount] = useState<number>(40);
  const [requestDiet, setRequestDiet] = useState<CentreDietNeed>('veg');
  const [filters, setFilters] = useState({
    restaurants: true,
    hubs: true,
    vriddhashram: true,
    anathashram: true,
    temple: true,
    drivers: true,
    routes: true,
    catchment: false,
  });

  const activeArea = useMemo(
    () =>
      BENGALURU_AREAS.find((a) => a.id === state.activeAreaId) ??
      BENGALURU_AREAS[0],
    [state.activeAreaId],
  );

  const areaRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.areaId === state.activeAreaId),
    [state.restaurants, state.activeAreaId],
  );
  const areaHubs = useMemo(
    () => state.hubs.filter((h) => h.areaId === state.activeAreaId),
    [state.hubs, state.activeAreaId],
  );
  const areaCentres = useMemo(
    () => state.centres.filter((c) => c.areaId === state.activeAreaId),
    [state.centres, state.activeAreaId],
  );

  useEffect(() => {
    const firstAshram = areaCentres.find((c) => c.type !== 'individual');
    if (firstAshram && selectedAshramId !== '__custom__') {
      const stillInArea = areaCentres.some((c) => c.id === selectedAshramId);
      if (!stillInArea) setSelectedAshramId(firstAshram.id);
    }
  }, [areaCentres, selectedAshramId]);
  const areaDrivers = useMemo(
    () => state.drivers.filter((d) => d.areaId === state.activeAreaId),
    [state.drivers, state.activeAreaId],
  );
  const areaBatches = useMemo(
    () =>
      state.batches.filter(
        (b) =>
          b.areaId === state.activeAreaId &&
          b.stage !== 'Expired' &&
          b.stage !== 'Delivered' &&
          b.stage !== 'Cancelled',
      ),
    [state.batches, state.activeAreaId],
  );
  const areaActiveJobs = useMemo(
    () =>
      state.deliveries.filter((j) => {
        if (j.status === 'Delivered' || j.status === 'Cancelled') return false;
        const rest = state.restaurants.find((r) => r.id === j.restaurantId);
        return rest?.areaId === state.activeAreaId;
      }),
    [state.deliveries, state.restaurants, state.activeAreaId],
  );

  // Live Area Pool mathematical metrics (mirrors AreaPoolModule!)
  const poolStats = useMemo(() => {
    const activeEvaluated = areaBatches
      .map((b) => ({
        batch: b,
        spoilage: evaluateBatchSpoilage(b, referenceTimeMs),
      }))
      .filter(({ spoilage }) => spoilage.status !== 'DO_NOT_SERVE');

    const confirmedPoolNodes = activeEvaluated.filter(
      ({ batch }) =>
        batch.stage === 'Confirmed' || batch.stage === 'Matched',
    );
    const inTransitNodes = activeEvaluated.filter(
      ({ batch }) =>
        batch.stage === 'Picked up' ||
        batch.stage === 'At hub' ||
        batch.stage === 'Out for delivery',
    );
    const expectedNodes = activeEvaluated.filter(
      ({ batch }) => batch.stage === 'Expected',
    );

    const confirmedTotal = confirmedPoolNodes.reduce(
      (s, i) => s + i.batch.confirmedServings,
      0,
    );
    const expectedTotal = expectedNodes.reduce(
      (s, i) => s + i.batch.expectedServings,
      0,
    );
    const allocatedTotal = [...confirmedPoolNodes, ...inTransitNodes].reduce(
      (s, i) => s + i.batch.allocatedServings,
      0,
    );
    const vegConfirmed = confirmedPoolNodes
      .filter((i) => i.batch.diet === 'veg')
      .reduce((s, i) => s + i.batch.confirmedServings, 0);
    const nonVegConfirmed = confirmedPoolNodes
      .filter((i) => i.batch.diet !== 'veg')
      .reduce((s, i) => s + i.batch.confirmedServings, 0);

    let over2h = 0;
    let oneToTwo = 0;
    let under1h = 0;
    confirmedPoolNodes.forEach(({ batch, spoilage }) => {
      if (spoilage.safeTimeLeftMinutes >= 120) over2h += batch.confirmedServings;
      else if (spoilage.safeTimeLeftMinutes >= 60) oneToTwo += batch.confirmedServings;
      else under1h += batch.confirmedServings;
    });

    const equation =
      confirmedPoolNodes.length > 0
        ? `${confirmedPoolNodes.map((n) => n.batch.confirmedServings).join(' + ')} = ${confirmedTotal}`
        : '0';

    const expiredCount = state.batches.filter(
      (b) => b.areaId === state.activeAreaId && b.stage === 'Expired',
    ).length;

    const openNeed = state.requests
      .filter((r) => r.areaId === state.activeAreaId && r.status !== 'Delivered')
      .reduce((s, r) => s + Math.max(0, r.servingsNeeded - r.servingsAllocated), 0);

    return {
      confirmedPoolNodes,
      inTransitNodes,
      expectedNodes,
      confirmedTotal,
      expectedTotal,
      allocatedTotal,
      vegConfirmed,
      nonVegConfirmed,
      over2h,
      oneToTwo,
      under1h,
      equation,
      expiredCount,
      openNeed,
    };
  }, [areaBatches, referenceTimeMs, state.batches, state.requests, state.activeAreaId]);

  const flyToLocation = useCallback((loc: LatLng, zoom = 15) => {
    mapRef.current?.flyTo([loc.lat, loc.lng], zoom, { duration: 0.55 });
  }, []);

  const fitAreaBounds = useCallback(() => {
    if (!mapRef.current) return;
    const pts: [number, number][] = [
      ...areaRestaurants.map((r) => [r.location.lat, r.location.lng] as [number, number]),
      ...areaCentres.map((c) => [c.location.lat, c.location.lng] as [number, number]),
      ...areaHubs.map((h) => [h.location.lat, h.location.lng] as [number, number]),
    ];
    if (pts.length > 1) {
      mapRef.current.fitBounds(pts, { padding: [36, 36], animate: true });
    } else {
      mapRef.current.setView([activeArea.center.lat, activeArea.center.lng], activeArea.zoom, {
        animate: true,
      });
    }
  }, [areaRestaurants, areaCentres, areaHubs, activeArea]);

  // Search results across restaurants, centres, drivers, batches
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      label: string;
      sub: string;
      entity: SelectedEntity;
      location: LatLng;
    }> = [];

    areaRestaurants.forEach((r) => {
      if (r.name.toLowerCase().includes(q) || r.neighbourhood.toLowerCase().includes(q)) {
        results.push({
          label: r.name,
          sub: `Kitchen · ${r.neighbourhood}`,
          entity: { kind: 'restaurant', id: r.id },
          location: r.location,
        });
      }
    });
    areaCentres.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.neighbourhood.toLowerCase().includes(q)) {
        results.push({
          label: c.name,
          sub: `${c.type} · ${c.neighbourhood}`,
          entity: { kind: 'centre', id: c.id },
          location: c.location,
        });
      }
    });
    areaDrivers.forEach((d) => {
      if (d.name.toLowerCase().includes(q) || d.vehicle.toLowerCase().includes(q)) {
        results.push({
          label: d.name,
          sub: `${d.vehicle} · ${d.status}`,
          entity: { kind: 'driver', id: d.id },
          location: d.location,
        });
      }
    });
    areaBatches.forEach((b) => {
      if (b.id.toLowerCase().includes(q) || b.dishSummary.toLowerCase().includes(q)) {
        const rest = areaRestaurants.find((r) => r.id === b.restaurantId);
        if (rest) {
          results.push({
            label: `${b.id} · ${b.dishSummary}`,
            sub: `${rest.name} (${b.confirmedServings || b.expectedServings} serv)`,
            entity: { kind: 'restaurant', id: rest.id },
            location: rest.location,
          });
        }
      }
    });
    return results.slice(0, 6);
  }, [searchQuery, areaRestaurants, areaCentres, areaDrivers, areaBatches]);

  // Initialize Leaflet map once with real Bengaluru street tiles
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [activeArea.center.lat, activeArea.center.lng],
      zoom: activeArea.zoom,
      minZoom: 12,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const group = L.layerGroup().addTo(map);
    map.on('click', () => setSelected(null));
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Switch real street basemap cleanly (with automatic offline canvas fallback only on tile error)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const streetLayer = createBengaluruStreetTileLayer(basemapStyle, () => {
      if (!mapRef.current) return;
      if (tileLayerRef.current) {
        mapRef.current.removeLayer(tileLayerRef.current);
      }
      tileLayerRef.current = createOfflineFallbackTileLayer(basemapStyle).addTo(
        mapRef.current,
      );
      tileLayerRef.current.bringToBack();
    });
    tileLayerRef.current = streetLayer.addTo(map);
    tileLayerRef.current.bringToBack();
  }, [basemapStyle]);

  // Re-center map when Area Selector changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(
      [activeArea.center.lat, activeArea.center.lng],
      activeArea.zoom,
      { animate: true },
    );
  }, [activeArea]);

  // Render map layers: Pool Flow Simulation OR Dispatch Routes + Markers
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    const poolHub = areaHubs[0];

    // 0. Subtle Hub Radius Line (only shown if explicitly enabled in Layers)
    if (filters.catchment && filters.hubs && poolHub) {
      L.circle([poolHub.location.lat, poolHub.location.lng], {
        radius: 1500,
        color: '#0F766E',
        weight: 1,
        opacity: 0.35,
        dashArray: '4 4',
        fill: false,
        interactive: false,
      }).addTo(group);
    }

    // 1A. POOL FLOW MODE: Clean route lines from contributing kitchens -> Hub -> Centres (no glowing halos or floating badges)
    if (mapViewMode === 'pool' && filters.routes && poolHub) {
      poolStats.confirmedPoolNodes.forEach(({ batch, spoilage }, idx) => {
        const rest = areaRestaurants.find((r) => r.id === batch.restaurantId);
        if (!rest) return;

        const isFocused =
          !selected ||
          selected.kind === 'hub' ||
          (selected.kind === 'restaurant' && selected.id === rest.id);
        const curveSign = idx % 2 === 0 ? 1 : -1;
        const { points } = buildArcSegment(
          rest.location,
          poolHub.location,
          0.12 * curveSign,
        );
        const color = spoilage.status === 'SAFE' ? '#0F766E' : '#D97706';

        const inflow = L.polyline(points, {
          color,
          weight: isFocused ? 3.2 : 1.8,
          opacity: isFocused ? 0.85 : 0.25,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(group);

        inflow.bindTooltip(
          `${rest.name} → ${poolHub.name} (+${batch.confirmedServings} ${t.common.servShort} · ${spoilage.safeTimeLeftMinutes}m)`,
          { sticky: true, className: 'annaseva-tooltip' },
        );
        inflow.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelected({ kind: 'restaurant', id: rest.id });
          setRightTab('inspector');
        });
      });

      poolStats.expectedNodes.forEach(({ batch }, idx) => {
        const rest = areaRestaurants.find((r) => r.id === batch.restaurantId);
        if (!rest) return;
        const curveSign = idx % 2 === 0 ? -1 : 1;
        const { points } = buildArcSegment(
          rest.location,
          poolHub.location,
          0.16 * curveSign,
        );

        const expLine = L.polyline(points, {
          color: '#EA580C',
          weight: 2,
          opacity: 0.55,
          dashArray: '4 6',
          lineCap: 'round',
        }).addTo(group);

        expLine.bindTooltip(
          `${rest.name} (~${batch.expectedServings} ${t.common.expected})`,
          { sticky: true, className: 'annaseva-tooltip' },
        );
        expLine.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelected({ kind: 'restaurant', id: rest.id });
          setRightTab('inspector');
        });
      });

      areaActiveJobs.forEach((job, idx) => {
        const centre = areaCentres.find((c) => c.id === job.centreId);
        const rest = areaRestaurants.find((r) => r.id === job.restaurantId);
        if (!centre) return;
        const origin = job.routeMode === 'direct' && rest ? rest.location : poolHub.location;
        const curveSign = idx % 2 === 0 ? 1 : -1;
        const { points } = buildArcSegment(
          origin,
          centre.location,
          0.14 * curveSign,
        );

        const outflow = L.polyline(points, {
          color: '#2563EB',
          weight: 3,
          opacity: 0.8,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(group);

        outflow.bindTooltip(
          `${job.servings} ${t.common.servShort} → ${centre.name} (${job.estimatedMinutes}m)`,
          { sticky: true, className: 'annaseva-tooltip' },
        );
        outflow.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          setSelected({ kind: 'centre', id: centre.id });
          setRightTab('inspector');
        });
      });
    }

    // 1B. DISPATCH MODE: Individual Driver Delivery Routes
    if (mapViewMode === 'dispatch' && filters.routes) {
      const hasFocusedRoute = areaActiveJobs.some(
        (job) =>
          (selected?.kind === 'restaurant' && selected.id === job.restaurantId) ||
          (selected?.kind === 'centre' && selected.id === job.centreId) ||
          (selected?.kind === 'driver' && selected.id === job.driverId) ||
          (selected?.kind === 'hub' && job.routeMode === 'via-hub'),
      );

      areaActiveJobs.forEach((job, idx) => {
        const rest = state.restaurants.find((r) => r.id === job.restaurantId);
        const centre = state.centres.find((c) => c.id === job.centreId);
        if (!rest || !centre) return;

        const isFocused =
          !hasFocusedRoute ||
          (selected?.kind === 'restaurant' && selected.id === job.restaurantId) ||
          (selected?.kind === 'centre' && selected.id === job.centreId) ||
          (selected?.kind === 'driver' && selected.id === job.driverId) ||
          (selected?.kind === 'hub' && job.routeMode === 'via-hub');

        const routeOpacity = isFocused ? 0.88 : 0.22;
        const routeWeight = isFocused ? 3.5 : 2;
        const curveSign = idx % 2 === 0 ? 1 : -1;
        const color = job.routeMode === 'direct' ? '#EA580C' : '#0F766E';

        const drawSegment = (from: LatLng, to: LatLng) => {
          const { points } = buildArcSegment(from, to, 0.13 * curveSign);
          const poly = L.polyline(points, {
            color,
            weight: routeWeight,
            opacity: routeOpacity,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(group);

          poly.bindTooltip(
            `${job.driverName} · ${job.servings} ${t.common.servShort} (${job.estimatedMinutes}m)`,
            { sticky: true, className: 'annaseva-tooltip' },
          );
          poly.on('click', (e) => {
            L.DomEvent.stopPropagation(e);
            setSelected({ kind: 'driver', id: job.driverId });
            setRightTab('inspector');
          });
        };

        if (job.routeMode === 'via-hub' && poolHub) {
          drawSegment(rest.location, poolHub.location);
          drawSegment(poolHub.location, centre.location);
        } else {
          drawSegment(rest.location, centre.location);
        }
      });
    }

    // 2. Restaurant markers (clean map pins)
    if (filters.restaurants) {
      areaRestaurants.forEach((rest) => {
        const restBatches = areaBatches.filter((b) => b.restaurantId === rest.id);
        const confirmedSum = restBatches
          .filter((b) => b.stage !== 'Expected')
          .reduce((s, b) => s + b.confirmedServings, 0);
        const expectedSum = restBatches
          .filter((b) => b.stage === 'Expected')
          .reduce((s, b) => s + b.expectedServings, 0);

        if (onlyActiveSurplus && confirmedSum === 0 && expectedSum === 0) return;

        let worstStatus: SafetyStatus | null = null;
        restBatches.forEach((b) => {
          const sp = evaluateBatchSpoilage(b, referenceTimeMs);
          if (sp.status === 'USE_NOW') worstStatus = 'USE_NOW';
          else if (sp.status === 'SAFE' && worstStatus !== 'USE_NOW') worstStatus = 'SAFE';
        });

        const isSelected = selected?.kind === 'restaurant' && selected.id === rest.id;
        const marker = L.marker([rest.location.lat, rest.location.lng], {
          icon: createPinIcon(
            restaurantSvg(confirmedSum, expectedSum, worstStatus, isSelected),
            28,
            36,
            14,
            35,
          ),
          zIndexOffset: isSelected ? 750 : confirmedSum > 0 ? 320 : 120,
        });
        marker.on('click', () => {
          setSelected({ kind: 'restaurant', id: rest.id });
          setRightTab('inspector');
        });
        marker.bindTooltip(
          `${rest.name}${
            confirmedSum > 0
              ? ` · ${confirmedSum} ${t.common.confirmed}`
              : expectedSum > 0
                ? ` · ~${expectedSum} ${t.common.expected}`
                : ''
          }`,
          { direction: 'top', offset: [0, -34], className: 'annaseva-tooltip' },
        );
        marker.addTo(group);
      });
    }

    // 3. Hub Marker (clean crisp pin instead of giant glowing orb)
    if (filters.hubs) {
      areaHubs.forEach((hub) => {
        const isSelected = selected?.kind === 'hub' && selected.id === hub.id;
        const marker = L.marker([hub.location.lat, hub.location.lng], {
          icon: createPinIcon(hubSvg(poolStats.confirmedTotal, isSelected), 32, 40, 16, 39),
          zIndexOffset: isSelected ? 780 : 540,
        });
        marker.on('click', () => {
          setSelected({ kind: 'hub', id: hub.id });
          setRightTab(mapViewMode === 'pool' ? 'pool' : 'inspector');
        });
        marker.bindTooltip(
          poolStats.confirmedTotal > 0
            ? `${hub.name} · ${poolStats.confirmedTotal} ${t.common.confirmed}`
            : `${hub.name} · ${t.roles.hub}`,
          {
            direction: 'top',
            offset: [0, -38],
            className: 'annaseva-tooltip',
          },
        );
        marker.addTo(group);
      });
    }

    // 4. Centre markers (clean pins)
    areaCentres.forEach((centre) => {
      if (centre.type === 'vriddhashram' && !filters.vriddhashram) return;
      if (centre.type === 'anathashram' && !filters.anathashram) return;
      if (centre.type === 'temple' && !filters.temple) return;

      const openReq = state.requests.find(
        (r) =>
          r.centreId === centre.id &&
          r.status !== 'Delivered' &&
          r.servingsNeeded > r.servingsAllocated,
      );
      const isSelected = selected?.kind === 'centre' && selected.id === centre.id;
      const marker = L.marker([centre.location.lat, centre.location.lng], {
        icon: createPinIcon(
          centreSvg(centre.type, Boolean(openReq), centre.isOpen, isSelected),
          26,
          34,
          13,
          33,
        ),
        zIndexOffset: isSelected ? 740 : openReq ? 280 : 120,
      });
      marker.on('click', () => {
        setSelected({ kind: 'centre', id: centre.id });
        setRightTab('inspector');
      });
      marker.bindTooltip(
        `${centre.name}${openReq ? ` · ${t.common.needed} ${openReq.servingsNeeded - openReq.servingsAllocated}` : ''}`,
        { direction: 'top', offset: [0, -32], className: 'annaseva-tooltip' },
      );
      marker.addTo(group);
    });

    // 5. Bearing-rotated Driver markers (always visible in Dispatch mode, or active drivers in Pool mode)
    if (filters.drivers) {
      areaDrivers.forEach((drv) => {
        if (mapViewMode === 'pool' && drv.status === 'Available') return;
        const activeJob = areaActiveJobs.find((j) => j.driverId === drv.id);
        const nextStop = activeJob?.stops.find((s) => !s.completed);
        const bearing = nextStop ? bearingDegrees(drv.location, nextStop.location) : 0;
        const isSelected = selected?.kind === 'driver' && selected.id === drv.id;

        const marker = L.marker([drv.location.lat, drv.location.lng], {
          icon: createPinIcon(driverSvg(drv.status, bearing, isSelected), 24, 24, 12, 12),
          zIndexOffset: isSelected ? 820 : 650,
        });
        marker.on('click', () => {
          setSelected({ kind: 'driver', id: drv.id });
          setRightTab('inspector');
        });
        marker.bindTooltip(
          `${drv.name} (${drv.vehicle}) · ${localizeDriverStatus(drv.status, state.language)}`,
          {
            direction: 'top',
            offset: [0, -14],
            className: 'annaseva-tooltip',
          },
        );
        marker.addTo(group);
      });
    }
  }, [
    state,
    t,
    mapViewMode,
    filters,
    selected,
    onlyActiveSurplus,
    referenceTimeMs,
    areaRestaurants,
    areaHubs,
    areaCentres,
    areaDrivers,
    areaBatches,
    areaActiveJobs,
    poolStats,
  ]);

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeLayerCount = Object.values(filters).filter(Boolean).length;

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

  const currentAreaHub = areaHubs[0];
  const selectedLocation =
    selectedRestaurant?.location ??
    selectedHub?.location ??
    selectedCentre?.location ??
    selectedDriver?.location;

  const travelToHub =
    currentAreaHub &&
    selectedLocation &&
    selected?.kind !== 'hub'
      ? estimateRoadTravel(selectedLocation, currentAreaHub.location)
      : null;

  return (
    <div className="space-y-3.5">
      {/* Unified Slim Command Bar */}
      <div className="floating-search-bar p-2.5 md:p-3 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
        {/* Left: Mode Switch + Area + Live Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 min-w-0">
          {/* Map Mode Switcher: Pool Sim vs Dispatch (Admin/Hub only) */}
          {isCoordinator && (
            <div className="flex items-center gap-0.5 p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMapViewMode('pool');
                  setRightTab('pool');
                }}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  mapViewMode === 'pool'
                    ? 'bg-[#2A2F38] text-white shadow-xs'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                <Droplets className="w-3.5 h-3.5 text-[#1BBF96]" />
                <span>{t.map.poolSimMode}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMapViewMode('dispatch');
                  setRightTab('routes');
                }}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  mapViewMode === 'dispatch'
                    ? 'bg-[#2A2F38] text-white shadow-xs'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                <RouteIcon className="w-3.5 h-3.5 text-[#EA6C53]" />
                <span>{t.map.dispatchMode}</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg bg-[#FBF9F5] border border-[#EAE6DD] shrink-0">
            <MapPin className="w-4 h-4 text-[#EA6C53] shrink-0" />
            <select
              value={state.activeAreaId}
              onChange={(e) => setActiveAreaId(e.target.value)}
              aria-label="Select Bengaluru area"
              className="bg-transparent text-xs md:text-sm font-semibold text-[#2A2F38] focus:outline-none cursor-pointer pr-1"
            >
              {BENGALURU_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {localizeAreaName(area.id, area.name, state.language)}
                </option>
              ))}
            </select>
          </div>

          {/* Search Jump Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.map.searchPlaceholder}
              className="w-full min-h-[38px] pl-8 pr-8 rounded-lg bg-[#FBF9F5] border border-[#EAE6DD] text-xs md:text-sm text-[#2A2F38] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#139A78]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#2A2F38] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white border border-[#EAE6DD] rounded-xl shadow-lg overflow-hidden">
                {searchResults.map((res, idx) => (
                  <button
                    key={`${res.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelected(res.entity);
                      setRightTab('inspector');
                      flyToLocation(res.location, 15);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#FBF9F5] border-b border-[#EAE6DD] last:border-b-0 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#2A2F38] truncate">
                        {res.label}
                      </div>
                      <div className="text-[11px] text-[#6B7280] truncate">{res.sub}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#EA6C53] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Start Demo & Coordinator Simulation Controls */}
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {!state.eveningSim.running ? (
            <button
              type="button"
              onClick={startEveningSimulation}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{t.common.startDemo}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={togglePauseEveningSimulation}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.eveningSim.paused ? (
                <Play className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
              <span>
                {state.eveningSim.paused ? t.common.resumeSim : t.common.pauseSim}
              </span>
            </button>
          )}

          {isCoordinator && (
            <>
              {!state.hubPoolSim?.running ? (
                <button
                  type="button"
                  onClick={() => {
                    setMapViewMode('pool');
                    setRightTab('pool');
                    startHubPoolSimulation();
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#139A78] hover:bg-[#0F8265] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>{t.map.sim7Kitchens}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={togglePauseHubPoolSim}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#139A78] hover:bg-[#0F8265] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {state.hubPoolSim.paused ? (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {t.map.poolingProgress} {state.hubPoolSim.step}/7 ({state.hubPoolSim.pooledMeals} {t.common.meals})
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => advanceSimClock(30)}
                title={t.map.plus30mAge}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#FCF2EC] hover:bg-[#F7E4DA] border border-[#EA6C53]/30 text-[#EA6C53] text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>{t.map.plus30mAge}</span>
              </button>

              <button
                type="button"
                onClick={() => runAutoMatching()}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#EFF7F4] hover:bg-[#DCECE5] border border-[#139A78]/30 text-[#139A78] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GitMerge className="w-3.5 h-3.5" />
                <span>{t.map.matchPool}</span>
              </button>

              <div className="flex items-center gap-0.5 p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
                {([1, 2, 5] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setEveningSimSpeed(spd)}
                    className={`min-h-[30px] px-2 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      state.eveningSim.speed === spd
                        ? 'bg-white text-[#2A2F38] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#2A2F38]'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={resetEveningSimulation}
            title={t.common.resetDemo}
            className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#F3EFE7] text-xs font-semibold text-[#4A5260] inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Spatial Split: Advanced Map Viewport + Pool & Dispatch Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 md:gap-5 items-stretch">
        {/* Map Canvas Container with Clean Floating Overlays */}
        <div className="lg:col-span-8 relative">
          <div
            ref={mapContainerRef}
            className="annaseva-map-tiles w-full h-[390px] sm:h-[480px] lg:h-[630px] rounded-2xl border border-[#EAE6DD] overflow-hidden shadow-xs"
          />

          {/* Floating Top-Left Live Pool Equation / Area Telemetry Strip */}
          <div className="pointer-events-none absolute top-3 left-3 right-36 z-[400] flex flex-wrap items-center gap-2">
            {mapViewMode === 'pool' ? (
              <div className="pointer-events-auto bg-white/95 backdrop-blur-sm border border-[#EAE6DD] rounded-xl px-3 py-2 shadow-sm flex flex-wrap items-center gap-2.5 sm:gap-3.5 text-xs">
                <div className="tabular-nums">
                  <span className="text-[#6B7280] mr-1">{t.nav.pool}:</span>
                  <span className="font-mono font-bold text-[#139A78]">
                    {poolStats.equation} {t.common.servShort}
                  </span>
                </div>
                <span aria-hidden="true" className="text-[#D1D5DB]">·</span>
                <div className="tabular-nums">
                  <span className="font-mono font-bold text-[#EA6C53]">
                    ~{poolStats.expectedTotal} {t.common.expected}
                  </span>
                </div>
                <span aria-hidden="true" className="text-[#D1D5DB] hidden sm:inline">·</span>
                <div className="tabular-nums hidden sm:block text-[#4A5260]">
                  {t.common.veg} <strong className="font-mono text-[#139A78]">{poolStats.vegConfirmed}</strong>
                  {' / '}
                  {t.common.nonVeg} <strong className="font-mono text-[#EA6C53]">{poolStats.nonVegConfirmed}</strong>
                </div>
                {state.simClockOffsetMinutes > 0 && (
                  <>
                    <span aria-hidden="true" className="text-[#D1D5DB]">·</span>
                    <span className="font-mono font-semibold text-[#D97706] tabular-nums">
                      +{state.simClockOffsetMinutes}m
                    </span>
                  </>
                )}
              </div>
            ) : (
              <div className="pointer-events-auto bg-white/95 backdrop-blur-sm border border-[#EAE6DD] rounded-xl px-3 py-2 shadow-sm flex items-center gap-3 sm:gap-4 text-xs">
                <div className="tabular-nums">
                  <span className="font-mono font-bold text-[#2A2F38]">
                    {areaRestaurants.length}
                  </span>{' '}
                  <span className="text-[#6B7280]">{t.map.kitchensCount}</span>
                </div>
                <span aria-hidden="true" className="text-[#D1D5DB]">·</span>
                <div className="tabular-nums">
                  <span className="font-mono font-bold text-[#139A78]">
                    {poolStats.confirmedTotal}
                  </span>{' '}
                  <span className="text-[#6B7280]">{t.map.poolCount}</span>
                </div>
                <span aria-hidden="true" className="text-[#D1D5DB]">·</span>
                <div className="tabular-nums">
                  <span className="font-mono font-bold text-[#EA6C53]">
                    {poolStats.openNeed}
                  </span>{' '}
                  <span className="text-[#6B7280]">{t.map.needCount}</span>
                </div>
                <span aria-hidden="true" className="text-[#D1D5DB] hidden sm:inline">·</span>
                <div className="tabular-nums hidden sm:block">
                  <span className="font-mono font-bold text-[#2A2F38]">
                    {areaActiveJobs.length}
                  </span>{' '}
                  <span className="text-[#6B7280]">{t.map.routesCount}</span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOnlyActiveSurplus((v) => !v)}
              className={`pointer-events-auto min-h-[34px] px-2.5 rounded-xl border text-[11px] font-semibold transition-colors shadow-sm cursor-pointer whitespace-nowrap ${
                onlyActiveSurplus
                  ? 'bg-[#2A2F38] text-white border-[#2A2F38]'
                  : 'bg-white/95 text-[#4A5260] border-[#EAE6DD] hover:bg-[#FBF9F5]'
              }`}
            >
              {onlyActiveSurplus ? t.map.activeSurplusOnly : t.map.allKitchens}
            </button>
          </div>

          {/* Floating Top-Right Local Basemap, Fit & Layers Popover */}
          <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
            <div className="bg-white/95 backdrop-blur-sm border border-[#EAE6DD] rounded-xl p-0.5 shadow-sm flex items-center">
              <button
                type="button"
                onClick={() => setBasemapStyle('paper')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  basemapStyle === 'paper'
                    ? 'bg-[#2A2F38] text-white'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                {t.map.paperStyle}
              </button>
              <button
                type="button"
                onClick={() => setBasemapStyle('blueprint')}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  basemapStyle === 'blueprint'
                    ? 'bg-[#2A2F38] text-white'
                    : 'text-[#6B7280] hover:text-[#2A2F38]'
                }`}
              >
                {t.map.blueprintStyle}
              </button>
            </div>

            <button
              type="button"
              onClick={fitAreaBounds}
              title="Fit all area markers"
              className="w-8 h-8 rounded-xl bg-white/95 backdrop-blur-sm border border-[#EAE6DD] shadow-sm flex items-center justify-center text-[#2A2F38] hover:bg-[#FBF9F5] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setLayersOpen((o) => !o)}
                className={`h-8 px-2.5 rounded-xl border shadow-sm inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  layersOpen
                    ? 'bg-[#2A2F38] text-white border-[#2A2F38]'
                    : 'bg-white/95 backdrop-blur-sm text-[#2A2F38] border-[#EAE6DD] hover:bg-[#FBF9F5]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.map.layersBtn}</span>
                <span className="font-mono text-[10px] opacity-80">
                  {activeLayerCount}/8
                </span>
              </button>

              {layersOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-[#EAE6DD] rounded-xl shadow-lg p-3 space-y-2 z-50">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#2A2F38] pb-1.5 border-b border-[#EAE6DD]">
                    <span>{t.map.layersLegendTitle}</span>
                    <button
                      type="button"
                      onClick={() => setLayersOpen(false)}
                      className="text-[#6B7280] hover:text-[#2A2F38] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {(
                      [
                        ['restaurants', t.map.kitchensCount, '#139A78', ''],
                        ['hubs', t.tabs.areaPool, '#139A78', ''],
                        ['vriddhashram', localizeCentreType('vriddhashram', state.language), '#139A78', 'V'],
                        ['anathashram', localizeCentreType('anathashram', state.language), '#EA6C53', 'A'],
                        ['temple', localizeCentreType('temple', state.language), '#D97706', 'T'],
                        ['drivers', t.roles.driver, '#EA6C53', ''],
                        ['routes', t.map.routesCount, '#139A78', ''],
                        ['catchment', '1.2 / 2.4 km', '#139A78', ''],
                      ] as const
                    ).map(([key, label, swatch, hint]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleFilter(key)}
                        className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-[#FBF9F5] text-left cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{
                              backgroundColor: filters[key] ? swatch : '#E5E7EB',
                            }}
                          />
                          <span
                            className={`text-xs truncate ${
                              filters[key]
                                ? 'font-medium text-[#2A2F38]'
                                : 'text-[#9CA3AF] line-through'
                            }`}
                          >
                            {label}
                          </span>
                        </span>
                        <span className="text-[10px] text-[#6B7280] shrink-0">{hint}</span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-1.5 border-t border-[#EAE6DD] text-[10px] text-[#6B7280]">
                    OpenStreetMap · CARTO
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Bottom-Left: Ready to Start Demo Prompt OR Live Stepper */}
          {!state.demoStarted && areaBatches.length === 0 && areaActiveJobs.length === 0 ? (
            <div className="pointer-events-none absolute bottom-3 left-3 right-14 z-[400]">
              <div className="pointer-events-auto max-w-md bg-white/95 backdrop-blur-sm border border-[#EAE6DD] rounded-xl px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#2A2F38]">
                    {t.map.readyPromptTitle}
                  </div>
                  <div className="text-[11px] text-[#6B7280] truncate">
                    {t.map.readyPromptSub}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startEveningSimulation}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{t.common.startDemo}</span>
                </button>
              </div>
            </div>
          ) : (
            (isCoordinator || state.eveningSim.running) && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-14 z-[400]">
                <div className="pointer-events-auto max-w-xl bg-white/95 backdrop-blur-sm border border-[#EAE6DD] rounded-xl px-3 py-2 shadow-sm space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-[#139A78] tabular-nums shrink-0">
                        {state.eveningSim.clockLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#D1D5DB]">·</span>
                      <span className="text-[#2A2F38] font-medium truncate">
                        {state.eveningSim.narrative}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#EA6C53] tabular-nums shrink-0">
                      {state.eveningSim.stepIndex}/7
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full transition-colors ${
                          step <= state.eveningSim.stepIndex
                            ? 'bg-[#139A78]'
                            : 'bg-[#EAE6DD]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Right-Hand Spatial Pool & Dispatch Workbench */}
        <div className="lg:col-span-4 editorial-card p-3.5 md:p-4 flex flex-col justify-between space-y-3.5">
          <div className="space-y-3.5">
            {/* Workbench Mode Tabs */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EAE6DD]">
              <div className="flex items-center gap-1 p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
                {!isDriverRole && (
                  <button
                    type="button"
                    onClick={() => setRightTab('pool')}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer ${
                      rightTab === 'pool'
                        ? 'bg-white text-[#2A2F38] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#2A2F38]'
                    }`}
                  >
                    <span>{t.map.tabPool}</span>
                    <span className="font-mono text-[10px] text-[#139A78] tabular-nums">
                      {poolStats.confirmedTotal}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRightTab('inspector')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    rightTab === 'inspector'
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  {t.map.tabInspector}
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('routes')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer ${
                    rightTab === 'routes'
                      ? 'bg-white text-[#2A2F38] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#2A2F38]'
                  }`}
                >
                  <span>{t.map.tabRoutes}</span>
                  <span className="font-mono text-[10px] text-[#EA6C53] tabular-nums">
                    {areaActiveJobs.length}
                  </span>
                </button>
              </div>

              {selectedLocation && rightTab === 'inspector' && (
                <button
                  type="button"
                  onClick={() => flyToLocation(selectedLocation, 15)}
                  title={t.map.focusBtn}
                  className="min-h-[32px] px-2 rounded-lg border border-[#EAE6DD] bg-[#FBF9F5] hover:bg-[#F3EFE7] text-[11px] font-semibold text-[#2A2F38] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#EA6C53]" />
                  <span>{t.map.focusBtn}</span>
                </button>
              )}
            </div>

            {/* TAB 1: LIVE HUB POOL DASHBOARD & REQUEST FOOD */}
            {rightTab === 'pool' && (
              <div className="space-y-3">
                {/* Hub Live Pool Dashboard Counter */}
                <div className="sage-editorial-card p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-[#139A78]">
                        {t.map.liveHubPoolDash}
                      </div>
                      <div className="font-mono text-2xl font-bold text-[#2A2F38] tabular-nums leading-tight mt-0.5">
                        {Math.max(0, poolStats.confirmedTotal - poolStats.allocatedTotal)}{' '}
                        <span className="text-xs font-sans font-medium text-[#4A5260]">
                          {t.map.mealsAvailable}
                        </span>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-mono text-xs font-bold text-[#139A78]">
                        {poolStats.confirmedTotal} {t.map.pooledLabel}
                      </div>
                      <div className="font-mono text-[10px] text-[#EA6C53]">
                        {poolStats.allocatedTotal} {t.map.dispatchedLabel}
                      </div>
                    </div>
                  </div>

                  {/* Wave Progress or Equation */}
                  {state.hubPoolSim?.running ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#139A78] tabular-nums">
                        <span>{t.map.poolingProgress} {state.hubPoolSim.step}/7</span>
                        <span>{state.hubPoolSim.pooledMeals} / 455 {t.common.meals}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-[#139A78] transition-all duration-300"
                          style={{
                            width: `${(state.hubPoolSim.step / state.hubPoolSim.totalSteps) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-[10px] font-mono text-[#4A5260] truncate tabular-nums">
                      {poolStats.equation} · {t.common.veg} {poolStats.vegConfirmed} / {t.common.nonVeg}{' '}
                      {poolStats.nonVegConfirmed}
                      {poolStats.expectedTotal > 0 ? ` · ~${poolStats.expectedTotal} ${t.common.expected}` : ''}
                    </div>
                  )}

                  {isCoordinator && !state.hubPoolSim?.running && poolStats.confirmedTotal < 300 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMapViewMode('pool');
                        startHubPoolSimulation();
                      }}
                      className="w-full min-h-[34px] px-3 py-1.5 rounded-lg bg-[#139A78] hover:bg-[#0F8265] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      <span>{t.map.sim7Kitchens}</span>
                    </button>
                  )}
                </div>

                {/* Request Food From Live Hub Pool (Ashram OR Individual) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = submitCustomPoolRequest({
                      requesterKind,
                      existingCentreId:
                        requesterKind === 'ashram' && selectedAshramId !== '__custom__'
                          ? selectedAshramId
                          : undefined,
                      customName:
                        requesterKind === 'individual' || selectedAshramId === '__custom__'
                          ? customRequesterName
                          : undefined,
                      neighbourhood: customNeighbourhood,
                      servingsNeeded: Math.max(1, requestMealsCount),
                      dietNeed: requestDiet,
                    });
                    if (res.centreId) {
                      setSelected({ kind: 'centre', id: res.centreId });
                      if (res.location) {
                        flyToLocation(res.location, 15);
                      }
                    }
                    setCustomRequesterName('');
                  }}
                  className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2A2F38]">
                      {t.map.requestMealsHubTitle}
                    </span>
                    <div className="flex items-center gap-0.5 p-0.5 bg-[#F3EFE7] rounded-lg border border-[#EAE6DD]">
                      <button
                        type="button"
                        onClick={() => {
                          setRequesterKind('ashram');
                          setRequestMealsCount(50);
                        }}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          requesterKind === 'ashram'
                            ? 'bg-white text-[#2A2F38] shadow-xs'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        <Building2 className="w-3 h-3 text-[#139A78]" />
                        <span>{t.map.ashramBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRequesterKind('individual');
                          setRequestMealsCount(4);
                        }}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          requesterKind === 'individual'
                            ? 'bg-white text-[#2A2F38] shadow-xs'
                            : 'text-[#6B7280]'
                        }`}
                      >
                        <UserPlus className="w-3 h-3 text-[#EA6C53]" />
                        <span>{t.map.individualBtn}</span>
                      </button>
                    </div>
                  </div>

                  {requesterKind === 'ashram' ? (
                    <div className="space-y-2">
                      <select
                        value={selectedAshramId}
                        onChange={(e) => setSelectedAshramId(e.target.value)}
                        aria-label="Select Ashram or Home"
                        className="w-full min-h-[36px] px-2.5 rounded-lg bg-white border border-[#EAE6DD] text-xs font-medium text-[#2A2F38]"
                      >
                        {areaCentres
                          .filter((c) => c.type !== 'individual')
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.neighbourhood})
                            </option>
                          ))}
                        <option value="__custom__">+ {t.areaPool.newWalkIn}</option>
                      </select>

                      {selectedAshramId === '__custom__' && (
                        <input
                          type="text"
                          value={customRequesterName}
                          onChange={(e) => setCustomRequesterName(e.target.value)}
                          placeholder={t.areaPool.nameOptional}
                          required
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-white border border-[#EAE6DD] text-xs text-[#2A2F38]"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={customRequesterName}
                        onChange={(e) => setCustomRequesterName(e.target.value)}
                        placeholder={t.areaPool.nameOptional}
                        required
                        className="min-h-[36px] px-2.5 rounded-lg bg-white border border-[#EAE6DD] text-xs text-[#2A2F38]"
                      />
                      <input
                        type="text"
                        value={customNeighbourhood}
                        onChange={(e) => setCustomNeighbourhood(e.target.value)}
                        placeholder={t.landing.neighbourhood}
                        className="min-h-[36px] px-2.5 rounded-lg bg-white border border-[#EAE6DD] text-xs text-[#2A2F38]"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center gap-1 bg-white border border-[#EAE6DD] rounded-lg px-2 min-h-[36px]">
                      <span className="text-[11px] text-[#6B7280]">{t.common.meals}:</span>
                      <input
                        type="number"
                        min={1}
                        max={requesterKind === 'individual' ? 25 : 200}
                        value={requestMealsCount}
                        onChange={(e) => setRequestMealsCount(Number(e.target.value) || 1)}
                        className="w-full font-mono text-xs font-bold text-[#2A2F38] bg-transparent focus:outline-none tabular-nums"
                      />
                    </div>
                    <select
                      value={requestDiet}
                      onChange={(e) => setRequestDiet(e.target.value as CentreDietNeed)}
                      aria-label="Dietary preference"
                      className="min-h-[36px] px-2 rounded-lg bg-white border border-[#EAE6DD] text-xs text-[#2A2F38]"
                    >
                      <option value="veg">{localizeDietNeed('veg', state.language)}</option>
                      <option value="soft-veg">{localizeDietNeed('soft-veg', state.language)}</option>
                      <option value="non-veg-ok">{localizeDietNeed('non-veg-ok', state.language)}</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={poolStats.confirmedTotal - poolStats.allocatedTotal <= 0}
                    className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EA6C53] hover:bg-[#D85840] disabled:opacity-45 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {t.map.requestMealsCta} ({requestMealsCount})
                  </button>
                </form>

                {/* Flowing Pool Nodes (Hub & Admin only) */}
                {isCoordinator && (
                  <div className="space-y-1.5 max-h-[165px] overflow-y-auto pr-0.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A5260]">
                      <span>
                        {t.map.donatingKitchens} ({poolStats.confirmedPoolNodes.length})
                      </span>
                      <span className="font-mono text-[10px] text-[#6B7280] tabular-nums">
                        {t.map.expiredPruned}: {poolStats.expiredCount}
                      </span>
                    </div>
                    {poolStats.confirmedPoolNodes.length === 0 ? (
                      <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs text-[#6B7280]">
                        {t.map.sim7Kitchens}
                      </div>
                    ) : (
                      poolStats.confirmedPoolNodes.map(({ batch, spoilage }) => {
                        const rest = areaRestaurants.find(
                          (r) => r.id === batch.restaurantId,
                        );
                        const isSel =
                          selected?.kind === 'restaurant' && selected.id === batch.restaurantId;
                        return (
                          <div
                            key={batch.id}
                            onClick={() => {
                              if (rest) {
                                setSelected({ kind: 'restaurant', id: rest.id });
                                flyToLocation(rest.location, 15);
                              }
                            }}
                            className={`p-2 rounded-xl border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              isSel
                                ? 'bg-[#EFF7F4] border-[#139A78]'
                                : 'bg-[#FBF9F5] border-[#EAE6DD] hover:border-[#2A2F38]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#2A2F38] truncate">
                                {batch.restaurantName}
                              </div>
                              <div className="text-[10px] font-mono text-[#6B7280] tabular-nums">
                                {batch.id} · {batch.allocatedServings}/{batch.confirmedServings} · {t.common.safeLeft} {spoilage.safeTimeLeftMinutes}m
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-2 py-0.5 rounded-md bg-[#E6F8F3] text-[#139A78] font-mono text-xs font-bold tabular-nums">
                                +{batch.confirmedServings}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openBatchTwin(batch.id);
                                  onOpenTwin(batch.id);
                                }}
                                title={t.common.inspect3d}
                                className="text-[#EA6C53] hover:text-[#D85840] cursor-pointer"
                              >
                                <Box className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: NODE INSPECTOR */}
            {rightTab === 'inspector' && (
              <>
                {!selected && (
                  <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-center space-y-2">
                    <MapPin className="w-5 h-5 text-[#EA6C53] mx-auto" />
                    <div className="text-xs font-semibold text-[#2A2F38]">
                      {t.map.selectMarkerTitle}
                    </div>
                    <p className="text-[11px] text-[#6B7280]">
                      {t.map.selectMarkerDesc}
                    </p>
                  </div>
                )}

                {selectedRestaurant && (
                  <div className="space-y-3">
                    <div className="sage-editorial-card p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-medium text-[#139A78]">
                            {t.roles.restaurant} · {selectedRestaurant.neighbourhood}
                          </div>
                          <h4 className="font-display text-base font-bold text-[#2A2F38]">
                            {selectedRestaurant.name}
                          </h4>
                        </div>
                        <div className="w-12 shrink-0 hidden sm:block">
                          <MapScooterVignette />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4A5260] tabular-nums">
                        <span>{selectedRestaurant.cuisine}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t.common.closes} {selectedRestaurant.closingTime}</span>
                        {travelToHub && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-[#139A78]">
                              {travelToHub.distanceKm} km ({travelToHub.minutes}m)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#4A5260]">
                        <span>{t.map.activeFoodBatches}</span>
                        <span className="font-mono text-[11px] text-[#6B7280] tabular-nums">
                          {
                            state.batches.filter(
                              (b) => b.restaurantId === selectedRestaurant.id,
                            ).length
                          }
                        </span>
                      </div>
                      {state.batches.filter(
                        (b) => b.restaurantId === selectedRestaurant.id,
                      ).length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs text-[#6B7280]">
                          {t.restaurant.noBatchesYet}
                        </div>
                      ) : (
                        state.batches
                          .filter((b) => b.restaurantId === selectedRestaurant.id)
                          .map((batch) => {
                            const sp = evaluateBatchSpoilage(batch, referenceTimeMs);
                            return (
                              <div
                                key={batch.id}
                                className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] space-y-1.5"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-mono font-bold text-[#139A78]">
                                    {batch.id} · {localizeStage(batch.stage, state.language)}
                                  </span>
                                  <StatusIndicator status={sp.status} compact />
                                </div>
                                <p className="text-xs font-medium text-[#2A2F38]">
                                  {batch.dishSummary}
                                </p>
                                <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                                  <span>
                                    {batch.confirmedServings || batch.expectedServings} {t.common.servShort} ·{' '}
                                    {t.common.safeLeft} {sp.safeTimeLeftMinutes}m
                                  </span>
                                  {isCoordinator && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        openBatchTwin(batch.id);
                                        onOpenTwin(batch.id);
                                      }}
                                      className="font-semibold text-[#EA6C53] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Box className="w-3.5 h-3.5" />
                                      <span>{t.common.inspect3d}</span>
                                    </button>
                                  )}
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
                    <div className="sage-editorial-card p-3 space-y-1.5">
                      <div className="text-[11px] font-medium text-[#139A78]">
                        {t.tabs.areaPool}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#2A2F38]">
                        {selectedHub.name}
                      </h4>
                      <p className="text-[11px] text-[#4A5260]">
                        {selectedHub.neighbourhood} · {selectedHub.managerName}
                      </p>
                      <div className="pt-1 text-xs font-mono font-semibold text-[#139A78] tabular-nums">
                        {t.nav.pool}: {poolStats.confirmedTotal} {t.common.servShort} · {selectedHub.capacityServings}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#4A5260]">
                        {t.map.batchesAtHub}
                      </div>
                      {state.batches.filter((b) => b.stage === 'At hub').length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs text-[#6B7280]">
                          {t.hub.noIncoming}
                        </div>
                      ) : (
                        state.batches
                          .filter((b) => b.stage === 'At hub')
                          .map((b) => (
                            <div
                              key={b.id}
                              className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] flex items-center justify-between gap-2"
                            >
                              <div className="text-xs">
                                <div className="font-mono font-bold text-[#139A78]">
                                  {b.id} · {b.confirmedServings} {t.common.servShort}
                                </div>
                                <div className="text-[#2A2F38]">{b.restaurantName}</div>
                              </div>
                              {isCoordinator && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openBatchTwin(b.id);
                                    onOpenTwin(b.id);
                                  }}
                                  className="text-xs font-semibold text-[#EA6C53] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Box className="w-3.5 h-3.5" />
                                  <span>{t.common.inspect3d}</span>
                                </button>
                              )}
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}

                {selectedCentre && (
                  <div className="space-y-3">
                    <div className="blush-editorial-card p-3 space-y-1.5">
                      <div className="text-[11px] font-medium text-[#EA6C53]">
                        {localizeCentreType(selectedCentre.type, state.language)}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#2A2F38]">
                        {selectedCentre.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#4A5260] tabular-nums">
                        <span>{selectedCentre.neighbourhood}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {selectedCentre.isOpen ? t.common.open : t.common.closed} ({selectedCentre.openUntil})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.centre.capacityPeople} {selectedCentre.capacity}</span>
                        {travelToHub && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-semibold text-[#EA6C53]">
                              {travelToHub.distanceKm} km
                            </span>
                          </>
                        )}
                      </div>
                      {!selectedCentre.hasPhoneUser && (
                        <p className="text-[11px] font-medium text-[#B45309] pt-0.5">
                          {t.common.noPhonePoint} · {selectedCentre.defaultVolunteerName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#4A5260]">
                        {t.map.requestsAndDeliveries}
                      </div>
                      {state.requests.filter((r) => r.centreId === selectedCentre.id)
                        .length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs text-[#6B7280]">
                          {t.centre.noDeliveriesMsg}
                        </div>
                      ) : (
                        state.requests
                          .filter((r) => r.centreId === selectedCentre.id)
                          .map((req) => (
                            <div
                              key={req.id}
                              className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs space-y-1 tabular-nums"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-[#139A78]">
                                  {req.id} · {localizeRequestStatus(req.status, state.language)}
                                </span>
                                <span className="text-[11px] text-[#6B7280]">
                                  {req.neededByLabel}
                                </span>
                              </div>
                              <div className="text-[#2A2F38]">
                                {t.common.needed}: {req.servingsNeeded} ({localizeDietNeed(req.dietNeed, state.language)}) · {t.common.allocated}:{' '}
                                {req.servingsAllocated} · {t.common.received}: {req.servingsReceived}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}

                {selectedDriver && (
                  <div className="space-y-3">
                    <div className="blush-editorial-card p-3 space-y-1.5">
                      <div className="text-[11px] font-medium text-[#EA6C53]">
                        {selectedDriver.partnerType}
                      </div>
                      <h4 className="font-display text-base font-bold text-[#2A2F38]">
                        {selectedDriver.name}
                      </h4>
                      <p className="text-[11px] text-[#4A5260] tabular-nums">
                        {selectedDriver.vehicle} · <strong>{localizeDriverStatus(selectedDriver.status, state.language)}</strong> ·{' '}
                        {selectedDriver.completedDeliveries} {t.common.completed}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#4A5260]">
                        {t.map.assignedDeliveries}
                      </div>
                      {areaActiveJobs.filter((j) => j.driverId === selectedDriver.id)
                        .length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs text-[#6B7280]">
                          {t.driver.noPickupsTitle}
                        </div>
                      ) : (
                        areaActiveJobs
                          .filter((j) => j.driverId === selectedDriver.id)
                          .map((job) => (
                            <div
                              key={job.id}
                              className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-xs space-y-2 tabular-nums"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-[#139A78]">
                                  {job.id} · {localizeJobStatus(job.status, state.language)}
                                </span>
                                <span className="text-[11px] text-[#6B7280]">
                                  {job.routeMode === 'via-hub' ? t.areaPool.viaHubRecheck : t.areaPool.directPriority} ·{' '}
                                  {job.estimatedMinutes}m
                                </span>
                              </div>
                              <div className="text-[#2A2F38] font-medium">
                                {job.restaurantName} → {job.centreName} ({job.servings} {t.common.servShort})
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-[#EAE6DD] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#139A78]"
                                  style={{
                                    width: `${Math.max(10, Math.round(job.progress * 100))}%`,
                                  }}
                                />
                              </div>
                              {isCoordinator && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openBatchTwin(job.batchId);
                                    onOpenTwin(job.batchId);
                                  }}
                                  className="text-xs font-semibold text-[#EA6C53] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Box className="w-3.5 h-3.5" />
                                  <span>{job.batchId} · {t.common.inspect3d}</span>
                                </button>
                              )}
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 3: ACTIVE DISPATCH ROUTES */}
            {rightTab === 'routes' && (
              <div className="space-y-2.5 max-h-[410px] overflow-y-auto pr-0.5">
                {areaActiveJobs.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#EAE6DD] text-center space-y-2">
                    <RouteIcon className="w-5 h-5 text-[#9CA3AF] mx-auto" />
                    <p className="text-xs text-[#6B7280]">
                      {t.map.noActiveRoutes}
                    </p>
                  </div>
                ) : (
                  areaActiveJobs.map((job) => {
                    const rest = state.restaurants.find((r) => r.id === job.restaurantId);
                    const isActiveDriver =
                      selected?.kind === 'driver' && selected.id === job.driverId;
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => {
                          setSelected({ kind: 'driver', id: job.driverId });
                          if (rest) flyToLocation(rest.location, 15);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border transition-colors space-y-1.5 cursor-pointer ${
                          isActiveDriver
                            ? 'bg-[#FCF2EC] border-[#EA6C53]'
                            : 'bg-[#FBF9F5] border-[#EAE6DD] hover:border-[#2A2F38]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-mono font-bold text-[#139A78]">
                            {job.batchId} · {job.servings} {t.common.servShort}
                          </span>
                          <span className="text-[11px] font-semibold text-[#EA6C53] inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{job.estimatedMinutes}m</span>
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#2A2F38] truncate">
                          {job.restaurantName} → {job.centreName}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                          <span>
                            {job.driverName} · {localizeJobStatus(job.status, state.language)}
                          </span>
                          <span className="font-mono">
                            {job.routeMode === 'via-hub' ? t.areaPool.viaHubRecheck : t.areaPool.directPriority}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Quick Jump to Active Batches (Hub & Admin only) */}
          {isCoordinator && (
            <div className="pt-3 border-t border-[#EAE6DD] space-y-2">
              <div className="text-xs font-semibold text-[#4A5260] flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#EA6C53]" />
                <span>{t.map.quickInspectBatches}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {areaBatches.slice(0, 6).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      openBatchTwin(b.id);
                      onOpenTwin(b.id);
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#F3EFE7] hover:bg-[#FCF2EC] border border-[#EAE6DD] text-xs font-mono font-semibold text-[#2A2F38] transition-colors cursor-pointer"
                  >
                    {b.id}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
