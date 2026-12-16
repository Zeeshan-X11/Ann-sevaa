import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActivityLogEntry,
  AlarmEvent,
  AllocationMatch,
  AnnaSevaState,
  BatchStage,
  Centre,
  CentreDietNeed,
  CentreType,
  DeliveryJob,
  DeliveryStop,
  DietType,
  FoodBatch,
  FoodCategory,
  GeminiPhotoAnalysis,
  Language,
  LatLng,
  LiveSensorReading,
  StorageMethod,
  UserRole,
} from '../types';
import {
  createDemoSeedPayload,
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
} from './dataAccess';
import { evaluateBatchSpoilage } from '../lib/spoilageEngine';
import {
  buildMatchExplanation,
  computeMatchScore,
  estimateRoadTravel,
  evaluateHardRules,
  runGreedySmartMatching,
} from '../lib/matchingEngine';

export interface ToastNotice {
  id: string;
  title: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

interface AnnaSevaContextValue {
  state: AnnaSevaState;
  referenceTimeMs: number;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastNotice, 'id'>) => void;
  setActiveRole: (role: UserRole) => void;
  setActiveAreaId: (areaId: string) => void;
  setActiveRestaurantId: (restaurantId: string) => void;
  setLanguage: (lang: Language) => void;
  openBatchTwin: (batchId: string) => void;
  resetDemo: () => void;

  // Restaurant actions
  addExpectedSurplus: (input: {
    restaurantId: string;
    dishSummary: string;
    diet: DietType;
    expectedServings: number;
    foodCategory: FoodCategory;
  }) => FoodBatch | null;
  confirmClosingBatch: (input: {
    existingBatchId?: string;
    restaurantId: string;
    dishSummary: string;
    dishes: string[];
    foodCategory: FoodCategory;
    diet: DietType;
    allergens: string[];
    confirmedServings: number;
    cookedAt: string;
    startTempC: number;
    roomTempC: number;
    humidity: number;
    storageMethod: StorageMethod;
    pickupWindowStart: string;
    pickupWindowEnd: string;
    photoDataUrl?: string;
    geminiAnalysis?: GeminiPhotoAnalysis;
  }) => {
    ok: boolean;
    batch?: FoodBatch;
    driverName?: string;
    matchesCreated?: number;
    error?: string;
  };

  // Twin actions
  updateBatchSensorMode: (
    batchId: string,
    mode: 'simulated' | 'live',
    reading?: LiveSensorReading,
  ) => void;
  triggerRedAlarm: (batchId: string, reason: string) => void;
  acknowledgeAlarm: (alarmId: string) => void;

  // Centre actions
  submitCentreRequest: (input: {
    centreId: string;
    servingsNeeded: number;
    dietNeed: CentreDietNeed;
    allergies: string[];
    neededByMinutes: number;
    neededByLabel: string;
    volunteerName?: string;
  }) => { ok: boolean; matchesCreated: number };
  confirmCentreReceipt: (input: {
    requestId: string;
    jobId: string;
    servingsReceived: number;
    issueReport?: string;
  }) => void;

  // Matching & Admin Override
  runAutoMatching: () => number;
  adminOverrideMatch: (input: {
    batchId: string;
    requestId: string;
    servings: number;
    reason: string;
  }) => { ok: boolean; error?: string };

  // Driver actions
  driverAcceptJob: (jobId: string) => void;
  driverDeclineJob: (jobId: string, reason?: string) => void;
  driverScanQrAndAdvance: (jobId: string, scannedBatchId: string) => { ok: boolean; error?: string };
  simulateDriverTimeout: (jobId: string) => void;

  // Hub actions
  hubReceiveBatch: (batchId: string) => void;
  hubReviewBatch: (input: {
    batchId: string;
    measuredTempC: number;
    visualOk: boolean;
    packagingOk: boolean;
    decision: 'accepted' | 'rejected';
    notes: string;
  }) => void;

  // Evening & Pool simulation controls
  startEveningSimulation: () => void;
  togglePauseEveningSimulation: () => void;
  setEveningSimSpeed: (speed: 1 | 2 | 5) => void;
  resetEveningSimulation: () => void;
  advanceSimClock: (deltaMinutes: number) => void;
  startHubPoolSimulation: () => void;
  togglePauseHubPoolSim: () => void;
  submitCustomPoolRequest: (input: {
    requesterKind: 'ashram' | 'individual';
    existingCentreId?: string;
    customName?: string;
    neighbourhood?: string;
    servingsNeeded: number;
    dietNeed: CentreDietNeed;
  }) => { ok: boolean; matchesCreated: number; centreId: string; location?: LatLng };
}

const AnnaSevaContext = createContext<AnnaSevaContextValue | null>(null);

function makeLog(
  role: UserRole | 'system',
  action: string,
  detail: string,
  batchId?: string,
): ActivityLogEntry {
  return {
    id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    role,
    action,
    detail,
    batchId,
  };
}

function interpolateLatLng(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  t: number,
) {
  const clamped = Math.max(0, Math.min(1, t));
  return {
    lat: from.lat + (to.lat - from.lat) * clamped,
    lng: from.lng + (to.lng - from.lng) * clamped,
  };
}

export const AnnaSevaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<AnnaSevaState>(() => loadPersistedState());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());
  const stateRef = useRef(state);
  stateRef.current = state;

  const pushToast = useCallback((toast: Omit<ToastNotice, 'id'>) => {
    const id = `T-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 5500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Persist to single dataAccess layer on changes
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const referenceTimeMs = nowTickMs + state.simClockOffsetMinutes * 60000;

  // Helper to create a DeliveryJob from a Match using best available driver
  const createDeliveryJobForMatch = useCallback(
    (
      match: AllocationMatch,
      currentState: AnnaSevaState,
      nowMs: number,
      excludeDriverIds: string[] = [],
    ): DeliveryJob | null => {
      const restaurant = currentState.restaurants.find(
        (r) => r.id === match.restaurantId,
      );
      const centre = currentState.centres.find((c) => c.id === match.centreId);
      const hub = currentState.hubs.find((h) => h.areaId === (restaurant?.areaId ?? currentState.activeAreaId));
      if (!restaurant || !centre) return null;

      const areaDrivers = currentState.drivers.filter(
        (d) =>
          (d.areaId === restaurant.areaId || currentState.drivers.length > 0) &&
          !excludeDriverIds.includes(d.id),
      );
      const candidate =
        areaDrivers.find((d) => d.status === 'Available') ?? areaDrivers[0];
      if (!candidate) return null;

      const stops: DeliveryStop[] =
        match.routeMode === 'via-hub' && hub
          ? [
              {
                id: `ST-${match.id}-1`,
                kind: 'pickup-restaurant',
                label: `Pickup · ${restaurant.name}`,
                location: restaurant.location,
                batchId: match.batchId,
                targetId: restaurant.id,
                completed: false,
                qrScanned: false,
              },
              {
                id: `ST-${match.id}-2`,
                kind: 'dropoff-hub',
                label: `Leg 1 Drop · ${hub.name}`,
                location: hub.location,
                batchId: match.batchId,
                targetId: hub.id,
                completed: false,
                qrScanned: false,
              },
              {
                id: `ST-${match.id}-3`,
                kind: 'dropoff-centre',
                label: `Leg 2 Deliver · ${centre.name}`,
                location: centre.location,
                batchId: match.batchId,
                targetId: centre.id,
                completed: false,
                qrScanned: false,
              },
            ]
          : [
              {
                id: `ST-${match.id}-1`,
                kind: 'pickup-restaurant',
                label: `Pickup · ${restaurant.name}`,
                location: restaurant.location,
                batchId: match.batchId,
                targetId: restaurant.id,
                completed: false,
                qrScanned: false,
              },
              {
                id: `ST-${match.id}-2`,
                kind: 'dropoff-centre',
                label: `Direct Deliver · ${centre.name}`,
                location: centre.location,
                batchId: match.batchId,
                targetId: centre.id,
                completed: false,
                qrScanned: false,
              },
            ];

      return {
        id: `JOB-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
        matchId: match.id,
        batchId: match.batchId,
        requestId: match.requestId,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        centreId: centre.id,
        centreName: centre.name,
        servings: match.servings,
        routeMode: match.routeMode,
        leg: 1,
        driverId: candidate.id,
        driverName: candidate.name,
        driverPartnerType: candidate.partnerType,
        declinedDriverIds: excludeDriverIds,
        status: 'Awaiting Driver',
        alertedAtMs: nowMs,
        responseDeadlineMs: nowMs + 180000, // 3 minutes auto-reassign timer
        estimatedDistanceKm: match.estimatedDistanceKm,
        estimatedMinutes: match.estimatedArrivalMinutes,
        progress: 0,
        stops,
      };
    },
    [],
  );

  // Core periodic ticker:
  // 1) Auto-expire any batch crossing 240 danger minutes or critical gas
  // 2) Auto-reassign driver jobs with no response after 3 minutes
  // 3) Smoothly move active drivers along their route segments on the Bengaluru map
  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentRealMs = Date.now();
      setNowTickMs(currentRealMs);

      setState((prev) => {
        const refMs = currentRealMs + prev.simClockOffsetMinutes * 60000;
        let changed = false;
        const newAlarms: AlarmEvent[] = [];
        const newLogs: ActivityLogEntry[] = [];

        // 1. Auto-expire batches crossing red threshold
        const nextBatches = prev.batches.map((batch) => {
          if (
            batch.stage === 'Delivered' ||
            batch.stage === 'Expired' ||
            batch.stage === 'Cancelled'
          ) {
            return batch;
          }
          const metrics = evaluateBatchSpoilage(batch, refMs);
          if (metrics.status === 'DO_NOT_SERVE') {
            changed = true;
            newAlarms.push({
              id: `ALM-${batch.id}-${currentRealMs}`,
              batchId: batch.id,
              title: `Batch ${batch.id} Expired (DO NOT SERVE)`,
              message: `${batch.restaurantName}: ${metrics.statusReason} Automatically removed from active pool.`,
              severity: 'critical',
              timestamp: new Date(refMs).toISOString(),
              acknowledged: false,
            });
            newLogs.push(
              makeLog(
                'system',
                'Auto-Expired Batch',
                `Batch ${batch.id} (${batch.dishSummary}) removed from pool: ${metrics.statusReason}`,
                batch.id,
              ),
            );
            return {
              ...batch,
              stage: 'Expired' as BatchStage,
              history: [
                ...batch.history,
                {
                  timestamp: new Date(refMs).toISOString(),
                  stage: 'Expired' as BatchStage,
                  actor: 'Safety Watchdog',
                  note: metrics.statusReason,
                },
              ],
            };
          }
          return batch;
        });

        const expiredBatchIds = new Set(
          nextBatches.filter((b) => b.stage === 'Expired').map((b) => b.id),
        );

        // 2. Check driver 3-minute response timeout & animate active drivers
        const nextDrivers = prev.drivers.map((d) => ({ ...d }));
        const nextDeliveries = prev.deliveries.map((job) => {
          if (job.status === 'Delivered' || job.status === 'Cancelled') return job;

          // Cancel active delivery if its batch expired!
          if (expiredBatchIds.has(job.batchId)) {
            changed = true;
            const drv = nextDrivers.find((d) => d.id === job.driverId);
            if (drv) drv.status = 'Available';
            newLogs.push(
              makeLog(
                'system',
                'Delivery Halted (Safety)',
                `Delivery ${job.id} cancelled because batch ${job.batchId} expired.`,
                job.batchId,
              ),
            );
            return { ...job, status: 'Cancelled' as const };
          }

          // Auto-reassign if no response in 3 minutes
          if (
            job.status === 'Awaiting Driver' &&
            currentRealMs >= job.responseDeadlineMs
          ) {
            const declined = [...job.declinedDriverIds, job.driverId];
            const nextDrv =
              nextDrivers.find((d) => !declined.includes(d.id) && d.status === 'Available') ??
              nextDrivers.find((d) => !declined.includes(d.id)) ??
              nextDrivers[0];
            if (nextDrv && nextDrv.id !== job.driverId) {
              changed = true;
              const oldDrv = nextDrivers.find((d) => d.id === job.driverId);
              if (oldDrv) oldDrv.status = 'Available';
              nextDrv.status = 'Alerted';
              newLogs.push(
                makeLog(
                  'driver',
                  'Auto-Reassigned (3m Timeout)',
                  `Job ${job.id} reassigned from ${job.driverName} to ${nextDrv.name} after 3-minute timeout.`,
                  job.batchId,
                ),
              );
              return {
                ...job,
                driverId: nextDrv.id,
                driverName: nextDrv.name,
                driverPartnerType: nextDrv.partnerType,
                declinedDriverIds: declined,
                alertedAtMs: currentRealMs,
                responseDeadlineMs: currentRealMs + 180000,
              };
            }
          }

          // Smoothly advance driver markers along active legs
          if (
            job.status === 'Accepted' ||
            job.status === 'Picked Up' ||
            job.status === 'Out for Delivery'
          ) {
            const drv = nextDrivers.find((d) => d.id === job.driverId);
            const activeStop = job.stops.find((s) => !s.completed);
            if (drv && activeStop) {
              changed = true;
              const stepFraction = prev.eveningSim.running
                ? 0.14 * prev.eveningSim.speed
                : 0.08;
              drv.location = interpolateLatLng(
                drv.location,
                activeStop.location,
                Math.min(0.45, stepFraction),
              );
              const nextProg = Math.min(0.95, job.progress + 0.04);
              return { ...job, progress: nextProg };
            }
          }

          return job;
        });

        if (!changed) return prev;
        return {
          ...prev,
          batches: nextBatches,
          drivers: nextDrivers,
          deliveries: nextDeliveries,
          alarms: [...newAlarms, ...prev.alarms].slice(0, 40),
          logs: [...newLogs, ...prev.logs].slice(0, 120),
        };
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, []);

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const setActiveAreaId = useCallback((areaId: string) => {
    setState((prev) => {
      const firstInArea = prev.restaurants.find((r) => r.areaId === areaId);
      return {
        ...prev,
        activeAreaId: areaId,
        activeRestaurantId: firstInArea?.id ?? prev.activeRestaurantId,
      };
    });
  }, []);

  const setActiveRestaurantId = useCallback((restaurantId: string) => {
    setState((prev) => ({ ...prev, activeRestaurantId: restaurantId }));
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const openBatchTwin = useCallback((batchId: string) => {
    setState((prev) => ({ ...prev, selectedTwinBatchId: batchId }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = resetPersistedState();
    setState(fresh);
    pushToast({
      title: 'Demo Reset',
      message: 'Map and queues cleared. Click Start Demo whenever ready.',
      tone: 'info',
    });
  }, [pushToast]);

  const addExpectedSurplus = useCallback(
    (input: {
      restaurantId: string;
      dishSummary: string;
      diet: DietType;
      expectedServings: number;
      foodCategory: FoodCategory;
    }) => {
      let created: FoodBatch | null = null;
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;

      setState((prev) => {
        const rest = prev.restaurants.find((r) => r.id === input.restaurantId);
        if (!rest) return prev;
        const nextNum = 101 + prev.batches.length;
        const batch: FoodBatch = {
          id: `B-${nextNum}`,
          areaId: rest.areaId,
          restaurantId: rest.id,
          restaurantName: rest.name,
          dishSummary: input.dishSummary,
          dishes: input.dishSummary.split(',').map((s) => s.trim()).filter(Boolean),
          foodCategory: input.foodCategory,
          diet: input.diet,
          allergens: [],
          expectedServings: input.expectedServings,
          confirmedServings: 0,
          allocatedServings: 0,
          stage: 'Expected',
          cookedAt: new Date(refMs - 20 * 60000).toISOString(),
          startTempC: 80,
          roomTempC: 27,
          humidity: 60,
          storageMethod: 'covered',
          covered: true,
          reheatEvents: [],
          pickupWindowStart: '21:30',
          pickupWindowEnd: rest.closingTime,
          sensorMode: 'simulated',
          history: [
            {
              timestamp: new Date(refMs).toISOString(),
              stage: 'Expected',
              actor: rest.name,
              note: `Step A pre-closing surplus flagged (${input.expectedServings} servings).`,
            },
          ],
          createdAt: new Date(refMs).toISOString(),
          isDemoData: false,
        };
        created = batch;
        return {
          ...prev,
          batches: [batch, ...prev.batches],
          logs: [
            makeLog(
              'restaurant',
              'Expected Surplus Flagged',
              `${rest.name} flagged ${input.expectedServings} expected ${input.diet} servings (${input.dishSummary}).`,
              batch.id,
            ),
            ...prev.logs,
          ],
        };
      });

      if (created) {
        pushToast({
          title: 'Expected Surplus Logged',
          message: `${input.expectedServings} expected servings added to Area Pool.`,
          tone: 'success',
        });
      }
      return created;
    },
    [pushToast],
  );

  const applyMatchesToState = useCallback(
    (prev: AnnaSevaState, newMatches: AllocationMatch[], refMs: number): AnnaSevaState => {
      if (newMatches.length === 0) return prev;

      const nextBatches = prev.batches.map((b) => ({ ...b }));
      const nextRequests = prev.requests.map((r) => ({ ...r }));
      const nextDrivers = prev.drivers.map((d) => ({ ...d }));
      const newJobs: DeliveryJob[] = [];
      const newLogs: ActivityLogEntry[] = [];

      for (const m of newMatches) {
        const b = nextBatches.find((item) => item.id === m.batchId);
        const r = nextRequests.find((item) => item.id === m.requestId);
        if (!b || !r) continue;

        b.allocatedServings = Math.min(b.confirmedServings, b.allocatedServings + m.servings);
        if (b.stage === 'Confirmed') {
          b.stage = 'Matched';
          b.history = [
            ...b.history,
            {
              timestamp: new Date(refMs).toISOString(),
              stage: 'Matched',
              actor: m.isAdminOverride ? 'Admin Override' : 'Smart Matching Engine',
              note: m.explanation,
            },
          ];
        }

        r.servingsAllocated = Math.min(r.servingsNeeded, r.servingsAllocated + m.servings);
        r.status =
          r.servingsAllocated >= r.servingsNeeded ? 'Matched' : 'Partially Matched';

        const tempState: AnnaSevaState = { ...prev, drivers: nextDrivers };
        const job = createDeliveryJobForMatch(m, tempState, Date.now());
        if (job) {
          newJobs.push(job);
          const drv = nextDrivers.find((d) => d.id === job.driverId);
          if (drv && drv.status === 'Available') drv.status = 'Alerted';
          newLogs.push(
            makeLog(
              'admin',
              m.isAdminOverride ? 'Admin Override Match Created' : 'Match & Driver Alert Created',
              `${m.explanation} Dispatched to ${job.driverName} (${job.driverPartnerType}).`,
              m.batchId,
            ),
          );
        }
      }

      return {
        ...prev,
        batches: nextBatches,
        requests: nextRequests,
        drivers: nextDrivers,
        matches: [...newMatches, ...prev.matches],
        deliveries: [...newJobs, ...prev.deliveries],
        logs: [...newLogs, ...prev.logs].slice(0, 120),
      };
    },
    [createDeliveryJobForMatch],
  );

  const confirmClosingBatch = useCallback(
    (input: {
      existingBatchId?: string;
      restaurantId: string;
      dishSummary: string;
      dishes: string[];
      foodCategory: FoodCategory;
      diet: DietType;
      allergens: string[];
      confirmedServings: number;
      cookedAt: string;
      startTempC: number;
      roomTempC: number;
      humidity: number;
      storageMethod: StorageMethod;
      pickupWindowStart: string;
      pickupWindowEnd: string;
      photoDataUrl?: string;
      geminiAnalysis?: GeminiPhotoAnalysis;
    }) => {
      if (!input.cookedAt) {
        return { ok: false, error: 'Cooked time is mandatory before listing a batch.' };
      }

      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;
      const covered = input.storageMethod !== 'uncovered';
      const draftBatch: FoodBatch = {
        id: input.existingBatchId || `B-${101 + stateRef.current.batches.length}`,
        areaId:
          stateRef.current.restaurants.find((r) => r.id === input.restaurantId)?.areaId ??
          stateRef.current.activeAreaId,
        restaurantId: input.restaurantId,
        restaurantName:
          stateRef.current.restaurants.find((r) => r.id === input.restaurantId)?.name ??
          'Restaurant',
        dishSummary: input.dishSummary,
        dishes: input.dishes.length > 0 ? input.dishes : [input.dishSummary],
        foodCategory: input.foodCategory,
        diet: input.diet,
        allergens: input.allergens,
        expectedServings: input.confirmedServings,
        confirmedServings: input.confirmedServings,
        allocatedServings: 0,
        stage: 'Confirmed',
        cookedAt: input.cookedAt,
        startTempC: input.startTempC,
        roomTempC: input.roomTempC,
        humidity: input.humidity,
        storageMethod: input.storageMethod,
        covered,
        reheatEvents: [],
        pickupWindowStart: input.pickupWindowStart,
        pickupWindowEnd: input.pickupWindowEnd,
        photoDataUrl: input.photoDataUrl,
        geminiAnalysis: input.geminiAnalysis,
        sensorMode: 'simulated',
        history: [],
        createdAt: new Date(refMs).toISOString(),
        isDemoData: false,
      };

      const check = evaluateBatchSpoilage(draftBatch, refMs);
      if (check.status === 'DO_NOT_SERVE') {
        pushToast({
          title: 'Batch Blocked by Safety Engine',
          message: `Cannot list ${draftBatch.id}: ${check.statusReason}`,
          tone: 'danger',
        });
        return {
          ok: false,
          error: `Blocked: ${check.statusReason} Red batches cannot be listed.`,
        };
      }

      const snap = stateRef.current;
      const snapRest = snap.restaurants.find((r) => r.id === input.restaurantId);
      const actor = snapRest?.name ?? 'Restaurant';
      const existingSnap = input.existingBatchId
        ? snap.batches.find((b) => b.id === input.existingBatchId)
        : undefined;

      const finalBatch: FoodBatch = {
        ...draftBatch,
        id: existingSnap ? existingSnap.id : `B-${101 + snap.batches.length}`,
        restaurantName: actor,
        history: [
          ...(existingSnap?.history ?? []),
          {
            timestamp: new Date(refMs).toISOString(),
            stage: 'Confirmed',
            actor,
            note: `Confirmed ${input.confirmedServings} servings · ${check.status} (${check.safeTimeLeftMinutes} min safe window left).`,
          },
        ],
      };

      const withBatchSnap: AnnaSevaState = {
        ...snap,
        selectedTwinBatchId: finalBatch.id,
        batches: existingSnap
          ? snap.batches.map((b) => (b.id === existingSnap.id ? finalBatch : b))
          : [finalBatch, ...snap.batches],
      };

      // Immediately match against open community/centre requests OR alert a driver for Hub Pool pickup
      const immediateMatches = runGreedySmartMatching({
        batches: withBatchSnap.batches,
        requests: withBatchSnap.requests,
        restaurants: withBatchSnap.restaurants,
        centres: withBatchSnap.centres,
        hubs: withBatchSnap.hubs,
        referenceTimeMs: refMs,
      }).filter((m) => m.batchId === finalBatch.id || m.servings > 0);

      const areaHub =
        snap.hubs.find((h) => h.areaId === finalBatch.areaId) ?? snap.hubs[0];
      const areaDrivers = snap.drivers.filter(
        (d) => d.areaId === finalBatch.areaId || snap.drivers.length > 0,
      );
      const fallbackDriver =
        areaDrivers.find((d) => d.status === 'Available') ?? areaDrivers[0];

      let notifiedDriverName = fallbackDriver?.name ?? 'Delivery Partner';
      let matchesCreated = 0;

      if (immediateMatches.length > 0) {
        matchesCreated = immediateMatches.length;
        const afterMatches = applyMatchesToState(withBatchSnap, immediateMatches, refMs);
        const createdJob = afterMatches.deliveries.find(
          (j) => j.batchId === finalBatch.id,
        );
        if (createdJob) {
          notifiedDriverName = createdJob.driverName;
        }
      }

      setState((prev) => {
        const rest = prev.restaurants.find((r) => r.id === input.restaurantId);
        const restName = rest?.name ?? actor;
        const existing = input.existingBatchId
          ? prev.batches.find((b) => b.id === input.existingBatchId)
          : undefined;

        const batchForState: FoodBatch = {
          ...finalBatch,
          id: existing ? existing.id : finalBatch.id,
          restaurantName: restName,
          history: [
            ...(existing?.history ?? []),
            {
              timestamp: new Date(refMs).toISOString(),
              stage: 'Confirmed',
              actor: restName,
              note: `Confirmed ${input.confirmedServings} servings · ${check.status} (${check.safeTimeLeftMinutes} min safe window left).`,
            },
          ],
        };

        const nextBatches = existing
          ? prev.batches.map((b) => (b.id === existing.id ? batchForState : b))
          : [batchForState, ...prev.batches];

        const baseState: AnnaSevaState = {
          ...prev,
          selectedTwinBatchId: batchForState.id,
          batches: nextBatches,
          logs: [
            makeLog(
              'restaurant',
              'Batch Confirmed in Area Pool',
              `${restName} uploaded ${batchForState.id} (${batchForState.confirmedServings} ${batchForState.diet} servings · ${check.safeTimeLeftMinutes}m safe left).`,
              batchForState.id,
            ),
            ...prev.logs,
          ],
        };

        if (immediateMatches.length > 0) {
          return applyMatchesToState(baseState, immediateMatches, refMs);
        }

        // No open centre request matched yet -> send Hub Pool pickup alert directly to an available delivery partner
        if (!rest || !areaHub || !fallbackDriver) {
          return baseState;
        }

        const nowRealMs = Date.now();
        const travel = estimateRoadTravel(rest.location, areaHub.location);
        const pickupJob: DeliveryJob = {
          id: `JOB-${nowRealMs.toString().slice(-4)}-${Math.floor(Math.random() * 90 + 10)}`,
          matchId: `POOL-${batchForState.id}`,
          batchId: batchForState.id,
          requestId: 'HUB-POOL',
          restaurantId: rest.id,
          restaurantName: rest.name,
          centreId: areaHub.id,
          centreName: areaHub.name,
          servings: batchForState.confirmedServings,
          routeMode: 'via-hub',
          leg: 1,
          driverId: fallbackDriver.id,
          driverName: fallbackDriver.name,
          driverPartnerType: fallbackDriver.partnerType,
          declinedDriverIds: [],
          status: 'Awaiting Driver',
          alertedAtMs: nowRealMs,
          responseDeadlineMs: nowRealMs + 180000,
          estimatedDistanceKm: travel.distanceKm,
          estimatedMinutes: travel.minutes,
          progress: 0,
          stops: [
            {
              id: `ST-${batchForState.id}-1`,
              kind: 'pickup-restaurant',
              label: `Pickup · ${rest.name}`,
              location: rest.location,
              batchId: batchForState.id,
              targetId: rest.id,
              completed: false,
              qrScanned: false,
            },
            {
              id: `ST-${batchForState.id}-2`,
              kind: 'dropoff-hub',
              label: `Pool Intake · ${areaHub.name}`,
              location: areaHub.location,
              batchId: batchForState.id,
              targetId: areaHub.id,
              completed: false,
              qrScanned: false,
            },
          ],
        };

        return {
          ...baseState,
          drivers: baseState.drivers.map((d) =>
            d.id === fallbackDriver.id ? { ...d, status: 'Alerted' } : d,
          ),
          deliveries: [pickupJob, ...baseState.deliveries],
          logs: [
            makeLog(
              'driver',
              'Pool & Driver Pickup Alert Sent',
              `Message sent to ${fallbackDriver.name} (${fallbackDriver.partnerType}): pick up ${batchForState.confirmedServings} servings (${batchForState.id}) from ${rest.name} to ${areaHub.name}.`,
              batchForState.id,
            ),
            ...baseState.logs,
          ],
        };
      });

      pushToast({
        title: `Batch ${finalBatch.id} Live in Area Pool`,
        message: `${input.confirmedServings} servings added to Pool · Pickup message sent to ${notifiedDriverName}.`,
        tone: 'success',
      });

      return {
        ok: true,
        batch: finalBatch,
        driverName: notifiedDriverName,
        matchesCreated,
      };
    },
    [applyMatchesToState, pushToast],
  );

  const updateBatchSensorMode = useCallback(
    (batchId: string, mode: 'simulated' | 'live', reading?: LiveSensorReading) => {
      setState((prev) => ({
        ...prev,
        batches: prev.batches.map((b) =>
          b.id === batchId
            ? {
                ...b,
                sensorMode: mode,
                liveSensor: reading ?? b.liveSensor,
              }
            : b,
        ),
        logs: [
          makeLog(
            'system',
            mode === 'live' ? 'Live Sensor Reading Applied' : 'Switched to Simulated Twin',
            mode === 'live' && reading
              ? `Device ${reading.deviceId} on ${batchId}: ${reading.tempC}°C, ${reading.humidity}% RH, Gas ${reading.gasIndex}/100.`
              : `Batch ${batchId} returned to physics simulation model.`,
            batchId,
          ),
          ...prev.logs,
        ],
      }));
    },
    [],
  );

  const triggerRedAlarm = useCallback(
    (batchId: string, reason: string) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const recentSame = prev.alarms.find(
          (a) => a.batchId === batchId && !a.acknowledged,
        );
        if (recentSame) return prev;
        return {
          ...prev,
          alarms: [
            {
              id: `ALM-${Date.now()}`,
              batchId,
              title: `DO NOT SERVE Alarm · ${batchId}`,
              message: reason,
              severity: 'critical',
              timestamp: nowIso,
              acknowledged: false,
            },
            ...prev.alarms,
          ],
        };
      });
      pushToast({
        title: `SPOILAGE ALARM · ${batchId}`,
        message: reason,
        tone: 'danger',
      });
    },
    [pushToast],
  );

  const acknowledgeAlarm = useCallback((alarmId: string) => {
    setState((prev) => ({
      ...prev,
      alarms: prev.alarms.map((a) =>
        a.id === alarmId ? { ...a, acknowledged: true } : a,
      ),
    }));
  }, []);

  const runAutoMatching = useCallback(() => {
    let createdCount = 0;
    const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;

    setState((prev) => {
      const matches = runGreedySmartMatching({
        batches: prev.batches,
        requests: prev.requests,
        restaurants: prev.restaurants,
        centres: prev.centres,
        hubs: prev.hubs,
        referenceTimeMs: refMs,
      });
      createdCount = matches.length;
      if (matches.length === 0) return prev;
      return applyMatchesToState(prev, matches, refMs);
    });

    if (createdCount > 0) {
      pushToast({
        title: `${createdCount} Smart Match${createdCount > 1 ? 'es' : ''} Created`,
        message: 'Drivers alerted and routes plotted on the Bengaluru map.',
        tone: 'success',
      });
    } else {
      pushToast({
        title: 'No Additional Safe Matches',
        message: 'All eligible servings are matched or blocked by safety/diet rules.',
        tone: 'info',
      });
    }
    return createdCount;
  }, [applyMatchesToState, pushToast]);

  const submitCentreRequest = useCallback(
    (input: {
      centreId: string;
      servingsNeeded: number;
      dietNeed: CentreDietNeed;
      allergies: string[];
      neededByMinutes: number;
      neededByLabel: string;
      volunteerName?: string;
    }) => {
      let matchesCreated = 0;
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;

      setState((prev) => {
        const centre = prev.centres.find((c) => c.id === input.centreId);
        if (!centre) return prev;

        const reqId = `REQ-${String(prev.requests.length + 1).padStart(2, '0')}`;
        const newReq = {
          id: reqId,
          areaId: centre.areaId,
          centreId: centre.id,
          centreName: centre.name,
          centreType: centre.type,
          requestedBy: centre.hasPhoneUser
            ? centre.contactName
            : `${input.volunteerName || centre.defaultVolunteerName || 'Volunteer'} (on behalf of point)`,
          isVolunteerAssisted: !centre.hasPhoneUser,
          servingsNeeded: input.servingsNeeded,
          servingsAllocated: 0,
          servingsReceived: 0,
          dietNeed: input.dietNeed,
          allergies: input.allergies,
          neededByMinutes: input.neededByMinutes,
          neededByLabel: input.neededByLabel,
          urgency:
            input.neededByMinutes <= 50
              ? ('high' as const)
              : input.neededByMinutes <= 90
                ? ('medium' as const)
                : ('normal' as const),
          status: 'Open' as const,
          createdAt: new Date(refMs).toISOString(),
        };

        const withReq: AnnaSevaState = {
          ...prev,
          requests: [newReq, ...prev.requests],
          logs: [
            makeLog(
              'centre',
              'Meal Request Submitted',
              `${centre.name} requested ${input.servingsNeeded} ${input.dietNeed} servings (${input.neededByLabel}).`,
            ),
            ...prev.logs,
          ],
        };

        // Immediately run matching so a request creates a match, driver alert & tracked delivery!
        const matches = runGreedySmartMatching({
          batches: withReq.batches,
          requests: withReq.requests,
          restaurants: withReq.restaurants,
          centres: withReq.centres,
          hubs: withReq.hubs,
          referenceTimeMs: refMs,
        });
        matchesCreated = matches.length;
        return applyMatchesToState(withReq, matches, refMs);
      });

      pushToast({
        title: matchesCreated > 0 ? 'Request Matched & Driver Alerted' : 'Meal Request Logged',
        message:
          matchesCreated > 0
            ? `Created ${matchesCreated} safe match(es) and dispatched driver alert.`
            : 'Request saved. Waiting for matching surplus in your area.',
        tone: matchesCreated > 0 ? 'success' : 'info',
      });

      return { ok: true, matchesCreated };
    },
    [applyMatchesToState, pushToast],
  );

  const adminOverrideMatch = useCallback(
    (input: {
      batchId: string;
      requestId: string;
      servings: number;
      reason: string;
    }) => {
      const prev = stateRef.current;
      const refMs = Date.now() + prev.simClockOffsetMinutes * 60000;
      const batch = prev.batches.find((b) => b.id === input.batchId);
      const request = prev.requests.find((r) => r.id === input.requestId);
      if (!batch || !request) {
        return { ok: false, error: 'Select both a valid batch and an open request.' };
      }

      const restaurant = prev.restaurants.find((r) => r.id === batch.restaurantId);
      const centre = prev.centres.find((c) => c.id === request.centreId);
      const hub = prev.hubs.find((h) => h.areaId === batch.areaId);
      if (!restaurant || !centre) {
        return { ok: false, error: 'Restaurant or centre metadata missing.' };
      }

      // Admin can override SCORE, NEVER hard safety/diet/allergen/open rules!
      const hardCheck = evaluateHardRules(
        batch,
        request,
        restaurant,
        centre,
        hub,
        refMs,
      );
      if (!hardCheck.allowed) {
        pushToast({
          title: 'Safety Rule Cannot Be Overridden',
          message: hardCheck.reason ?? 'Blocked by hard safety check.',
          tone: 'danger',
        });
        return { ok: false, error: hardCheck.reason };
      }

      const available = batch.confirmedServings - batch.allocatedServings;
      const remainingNeed = request.servingsNeeded - request.servingsAllocated;
      const alloc = Math.min(input.servings, available, remainingNeed);
      if (alloc <= 0) {
        return { ok: false, error: 'No unallocated servings or remaining need left.' };
      }

      const score = computeMatchScore(
        request,
        available,
        remainingNeed,
        hardCheck.currentSafeTimeLeft,
        hardCheck.estimatedDistanceKm,
      );

      const overrideMatch: AllocationMatch = {
        id: `M-OVR-${Date.now().toString().slice(-4)}`,
        batchId: batch.id,
        requestId: request.id,
        restaurantId: batch.restaurantId,
        centreId: centre.id,
        servings: alloc,
        routeMode: hardCheck.routeMode,
        estimatedDistanceKm: hardCheck.estimatedDistanceKm,
        estimatedArrivalMinutes: hardCheck.estimatedArrivalMinutes,
        projectedDangerAtArrival: hardCheck.projectedDangerAtArrival,
        score,
        explanation: `Admin Score Override (${input.reason || 'Priority dispatch'}): ${buildMatchExplanation(batch, centre, alloc, hardCheck, score)}`,
        isAdminOverride: true,
        overrideReason: input.reason || 'Admin priority override',
        createdAt: new Date(refMs).toISOString(),
      };

      setState((curr) => applyMatchesToState(curr, [overrideMatch], refMs));
      pushToast({
        title: 'Admin Override Dispatched',
        message: `${alloc} servings from ${batch.id} matched to ${centre.name} (all hard safety checks passed).`,
        tone: 'success',
      });
      return { ok: true };
    },
    [applyMatchesToState, pushToast],
  );

  const driverAcceptJob = useCallback(
    (jobId: string) => {
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;
      setState((prev) => {
        const job = prev.deliveries.find((j) => j.id === jobId);
        if (!job) return prev;
        return {
          ...prev,
          drivers: prev.drivers.map((d) =>
            d.id === job.driverId ? { ...d, status: 'On Delivery' } : d,
          ),
          deliveries: prev.deliveries.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: 'Accepted',
                  startedAt: new Date(refMs).toISOString(),
                  progress: 0.15,
                }
              : j,
          ),
          logs: [
            makeLog(
              'driver',
              'Pickup Accepted',
              `${job.driverName} accepted job ${job.id} (${job.servings} servings, ${job.routeMode}).`,
              job.batchId,
            ),
            ...prev.logs,
          ],
        };
      });
      pushToast({
        title: 'Job Accepted',
        message: 'En route to pickup stop. Scan QR code on arrival.',
        tone: 'success',
      });
    },
    [pushToast],
  );

  const driverDeclineJob = useCallback(
    (jobId: string, reason = 'Driver declined') => {
      const nowMs = Date.now();
      setState((prev) => {
        const job = prev.deliveries.find((j) => j.id === jobId);
        if (!job) return prev;
        const declined = [...job.declinedDriverIds, job.driverId];
        const nextDrv =
          prev.drivers.find((d) => !declined.includes(d.id) && d.status === 'Available') ??
          prev.drivers.find((d) => !declined.includes(d.id)) ??
          prev.drivers[0];

        return {
          ...prev,
          drivers: prev.drivers.map((d) => {
            if (d.id === job.driverId) return { ...d, status: 'Available' };
            if (nextDrv && d.id === nextDrv.id) return { ...d, status: 'Alerted' };
            return d;
          }),
          deliveries: prev.deliveries.map((j) =>
            j.id === jobId && nextDrv
              ? {
                  ...j,
                  driverId: nextDrv.id,
                  driverName: nextDrv.name,
                  driverPartnerType: nextDrv.partnerType,
                  declinedDriverIds: declined,
                  alertedAtMs: nowMs,
                  responseDeadlineMs: nowMs + 180000,
                }
              : j,
          ),
          logs: [
            makeLog(
              'driver',
              'Job Reassigned',
              `${reason}. Job ${job.id} reassigned from ${job.driverName} to ${nextDrv?.name ?? 'pool'}.`,
              job.batchId,
            ),
            ...prev.logs,
          ],
        };
      });
      pushToast({
        title: 'Reassigned to Next Driver',
        message: `${reason}. Alert sent to next available driver.`,
        tone: 'warning',
      });
    },
    [pushToast],
  );

  const simulateDriverTimeout = useCallback(
    (jobId: string) => {
      driverDeclineJob(jobId, 'No response in 3 minutes (timeout)');
    },
    [driverDeclineJob],
  );

  const driverScanQrAndAdvance = useCallback(
    (jobId: string, scannedBatchId: string) => {
      const prev = stateRef.current;
      const refMs = Date.now() + prev.simClockOffsetMinutes * 60000;
      const job = prev.deliveries.find((j) => j.id === jobId);
      if (!job) return { ok: false, error: 'Delivery job not found.' };

      const batch = prev.batches.find((b) => b.id === job.batchId);
      if (!batch) return { ok: false, error: 'Batch not found.' };

      // Safety guard: never allow expired food to be picked up or delivered!
      const spoilage = evaluateBatchSpoilage(batch, refMs);
      if (batch.stage === 'Expired' || spoilage.status === 'DO_NOT_SERVE') {
        return {
          ok: false,
          error: `Safety Block: Batch ${batch.id} is DO NOT SERVE / Expired and cannot be transported.`,
        };
      }

      if (scannedBatchId.trim().toUpperCase() !== job.batchId.toUpperCase()) {
        return {
          ok: false,
          error: `QR mismatch: scanned "${scannedBatchId}", expected "${job.batchId}".`,
        };
      }

      const activeStopIdx = job.stops.findIndex((s) => !s.completed);
      if (activeStopIdx === -1) return { ok: false, error: 'All stops already completed.' };
      const stop = job.stops[activeStopIdx];

      setState((curr) => {
        const updatedStops = job.stops.map((s, idx) =>
          idx === activeStopIdx
            ? {
                ...s,
                completed: true,
                qrScanned: true,
                completedAt: new Date(refMs).toISOString(),
              }
            : s,
        );

        let nextJobStatus = job.status;
        let nextBatchStage: BatchStage = batch.stage;
        let nextLeg = job.leg;
        let nextProgress = job.progress;
        let deliveredAt = job.deliveredAt;
        let actualDurationMinutes = job.actualDurationMinutes;

        if (stop.kind === 'pickup-restaurant') {
          nextJobStatus = job.routeMode === 'direct' ? 'Out for Delivery' : 'Picked Up';
          nextBatchStage = job.routeMode === 'direct' ? 'Out for delivery' : 'Picked up';
          nextProgress = 0.45;
        } else if (stop.kind === 'dropoff-hub') {
          const hasCentreStop = updatedStops.some((s) => s.kind === 'dropoff-centre');
          nextBatchStage = 'At hub';
          if (hasCentreStop) {
            nextJobStatus = 'At Hub';
            nextLeg = 2;
            nextProgress = 0.6;
          } else {
            nextJobStatus = 'Delivered';
            nextProgress = 1;
            deliveredAt = new Date(refMs).toISOString();
            const startMs = job.startedAt ? new Date(job.startedAt).getTime() : refMs - 14 * 60000;
            actualDurationMinutes = Math.max(6, Math.round((refMs - startMs) / 60000));
          }
        } else if (stop.kind === 'dropoff-centre') {
          nextJobStatus = 'Delivered';
          nextBatchStage = 'Delivered';
          nextProgress = 1;
          deliveredAt = new Date(refMs).toISOString();
          const startMs = job.startedAt ? new Date(job.startedAt).getTime() : refMs - 22 * 60000;
          actualDurationMinutes = Math.max(8, Math.round((refMs - startMs) / 60000));
        }

        return {
          ...curr,
          drivers: curr.drivers.map((d) =>
            d.id === job.driverId
              ? {
                  ...d,
                  location: stop.location,
                  status:
                    nextJobStatus === 'Delivered' || nextJobStatus === 'At Hub'
                      ? 'Available'
                      : 'On Delivery',
                  completedDeliveries:
                    nextJobStatus === 'Delivered'
                      ? d.completedDeliveries + 1
                      : d.completedDeliveries,
                }
              : d,
          ),
          deliveries: curr.deliveries.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: nextJobStatus,
                  leg: nextLeg,
                  progress: nextProgress,
                  stops: updatedStops,
                  deliveredAt,
                  actualDurationMinutes,
                }
              : j,
          ),
          batches: curr.batches.map((b) =>
            b.id === job.batchId
              ? {
                  ...b,
                  stage: nextBatchStage,
                  history: [
                    ...b.history,
                    {
                      timestamp: new Date(refMs).toISOString(),
                      stage: nextBatchStage,
                      actor: job.driverName,
                      note: `QR ${job.batchId} verified at ${stop.label}.`,
                    },
                  ],
                }
              : b,
          ),
          requests: curr.requests.map((r) =>
            r.id === job.requestId && nextJobStatus === 'Delivered'
              ? {
                  ...r,
                  servingsReceived: Math.min(
                    r.servingsNeeded,
                    r.servingsReceived + job.servings,
                  ),
                  status: 'Delivered',
                }
              : r,
          ),
          logs: [
            makeLog(
              'driver',
              stop.kind === 'dropoff-centre' ? 'Delivery Completed' : 'Stop Verified (QR)',
              `${job.driverName} verified QR ${job.batchId} at ${stop.label} -> ${nextBatchStage}.`,
              job.batchId,
            ),
            ...curr.logs,
          ],
        };
      });

      pushToast({
        title: `QR Verified · ${job.batchId}`,
        message: `${stop.label} completed.`,
        tone: 'success',
      });
      return { ok: true };
    },
    [pushToast],
  );

  const hubReceiveBatch = useCallback(
    (batchId: string) => {
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;
      let batchTitle = batchId;

      setState((prev) => {
        const batch = prev.batches.find((b) => b.id === batchId);
        if (!batch || batch.stage === 'At hub' || batch.stage === 'Expired' || batch.stage === 'Delivered') {
          return prev;
        }
        const hub = prev.hubs.find((h) => h.areaId === batch.areaId) ?? prev.hubs[0];
        batchTitle = `${batch.id} (${batch.restaurantName})`;

        const freedDriverIds = new Set<string>();
        const nextDeliveries = prev.deliveries.map((job) => {
          if (job.batchId !== batchId || job.status === 'Cancelled' || job.status === 'Delivered') {
            return job;
          }
          const hasCentreStop = job.stops.some((s) => s.kind === 'dropoff-centre');
          const updatedStops = job.stops.map((s) =>
            s.kind === 'pickup-restaurant' || s.kind === 'dropoff-hub'
              ? {
                  ...s,
                  completed: true,
                  qrScanned: true,
                  completedAt: s.completedAt ?? new Date(refMs).toISOString(),
                }
              : s,
          );

          if (!hasCentreStop) {
            freedDriverIds.add(job.driverId);
            return {
              ...job,
              status: 'Delivered' as const,
              progress: 1,
              deliveredAt: new Date(refMs).toISOString(),
              stops: updatedStops,
            };
          }

          freedDriverIds.add(job.driverId);
          return {
            ...job,
            status: 'At Hub' as const,
            leg: 2 as const,
            progress: 0.6,
            stops: updatedStops,
          };
        });

        return {
          ...prev,
          batches: prev.batches.map((b) =>
            b.id === batchId
              ? {
                  ...b,
                  stage: 'At hub',
                  history: [
                    ...b.history,
                    {
                      timestamp: new Date(refMs).toISOString(),
                      stage: 'At hub',
                      actor: hub?.name ?? 'Zone Hub',
                      note: `Logged intake at ${hub?.name ?? 'Zone Hub'} — queued for safety recheck.`,
                    },
                  ],
                }
              : b,
          ),
          deliveries: nextDeliveries,
          drivers: prev.drivers.map((d) =>
            freedDriverIds.has(d.id)
              ? {
                  ...d,
                  location: hub?.location ?? d.location,
                  status: 'Available',
                }
              : d,
          ),
          logs: [
            makeLog(
              'hub',
              'Batch Received at Hub',
              `${batch.id} (${batch.confirmedServings} servings from ${batch.restaurantName}) checked into ${hub?.name ?? 'Zone Hub'}.`,
              batch.id,
            ),
            ...prev.logs,
          ],
        };
      });

      pushToast({
        title: `Checked In at Hub · ${batchId}`,
        message: `${batchTitle} is now in the At-Hub Safety Recheck queue.`,
        tone: 'success',
      });
    },
    [pushToast],
  );

  const hubReviewBatch = useCallback(
    (input: {
      batchId: string;
      measuredTempC: number;
      visualOk: boolean;
      packagingOk: boolean;
      decision: 'accepted' | 'rejected';
      notes: string;
    }) => {
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;
      const snap = stateRef.current;
      const hasMatchedCentreJob = snap.deliveries.some(
        (j) =>
          j.batchId === input.batchId &&
          j.status === 'At Hub' &&
          j.stops.some((s) => s.kind === 'dropoff-centre'),
      );

      setState((prev) => {
        const batch = prev.batches.find((b) => b.id === input.batchId);
        if (!batch) return prev;
        const hub = prev.hubs.find((h) => h.areaId === batch.areaId) ?? prev.hubs[0];
        const spoilage = evaluateBatchSpoilage(batch, refMs);
        const forceReject =
          input.decision === 'rejected' ||
          spoilage.status === 'DO_NOT_SERVE' ||
          !input.visualOk ||
          !input.packagingOk;

        const hasLeg2CentreJob = prev.deliveries.some(
          (j) =>
            j.batchId === input.batchId &&
            j.status === 'At Hub' &&
            j.stops.some((s) => s.kind === 'dropoff-centre'),
        );

        const nextStage: BatchStage = forceReject
          ? 'Expired'
          : hasLeg2CentreJob
            ? 'Out for delivery'
            : 'At hub';

        const nextDeliveries = prev.deliveries.map((job) => {
          if (job.batchId !== input.batchId) return job;
          if (forceReject) {
            return { ...job, status: 'Cancelled' as const };
          }
          if (job.status === 'At Hub' && job.stops.some((s) => s.kind === 'dropoff-centre')) {
            return {
              ...job,
              status: 'Out for Delivery' as const,
              leg: 2 as const,
              progress: 0.7,
            };
          }
          return job;
        });

        const activeJob = nextDeliveries.find(
          (j) => j.batchId === input.batchId && j.status === 'Out for Delivery',
        );

        return {
          ...prev,
          batches: prev.batches.map((b) =>
            b.id === input.batchId
              ? {
                  ...b,
                  stage: nextStage,
                  hubRecheck: {
                    checkedAt: new Date(refMs).toISOString(),
                    measuredTempC: input.measuredTempC,
                    visualOk: input.visualOk,
                    packagingOk: input.packagingOk,
                    decision: forceReject ? 'rejected' : 'accepted',
                    notes: input.notes,
                  },
                  history: [
                    ...b.history,
                    {
                      timestamp: new Date(refMs).toISOString(),
                      stage: nextStage,
                      actor: hub?.name ?? 'Zone Hub',
                      note: forceReject
                        ? `Rejected at Hub safety recheck (${input.measuredTempC}°C): ${input.notes || 'Failed visual/safety check'}.`
                        : hasLeg2CentreJob
                          ? `Passed Hub recheck (${input.measuredTempC}°C). Dispatched on Leg 2.`
                          : `Passed Hub recheck (${input.measuredTempC}°C). Verified and ready in Hub Pool.`,
                    },
                  ],
                }
              : b,
          ),
          deliveries: nextDeliveries,
          drivers: prev.drivers.map((d) =>
            activeJob && d.id === activeJob.driverId
              ? { ...d, status: 'On Delivery' }
              : d,
          ),
          alarms: forceReject
            ? [
                {
                  id: `ALM-HUB-${Date.now()}`,
                  batchId: input.batchId,
                  title: `Hub Rejected Batch ${input.batchId}`,
                  message: `Marked Expired at ${hub?.name ?? 'Zone Hub'} (${input.measuredTempC}°C). ${input.notes}`,
                  severity: 'critical',
                  timestamp: new Date(refMs).toISOString(),
                  acknowledged: false,
                },
                ...prev.alarms,
              ]
            : prev.alarms,
          logs: [
            makeLog(
              'hub',
              forceReject
                ? 'Hub Rejected Batch'
                : hasLeg2CentreJob
                  ? 'Hub Dispatched Leg 2'
                  : 'Hub Verified & Pooled',
              forceReject
                ? `Batch ${input.batchId} rejected at Hub (${input.measuredTempC}°C) and marked Expired.`
                : hasLeg2CentreJob
                  ? `Batch ${input.batchId} cleared Hub recheck (${input.measuredTempC}°C) and dispatched to centre.`
                  : `Batch ${input.batchId} cleared Hub recheck (${input.measuredTempC}°C) and is verified in the Hub Pool.`,
              input.batchId,
            ),
            ...prev.logs,
          ],
        };
      });

      pushToast({
        title:
          input.decision === 'rejected'
            ? `Batch ${input.batchId} Rejected`
            : hasMatchedCentreJob
              ? `Leg 2 Dispatched · ${input.batchId}`
              : `Approved in Hub Pool · ${input.batchId}`,
        message:
          input.decision === 'rejected'
            ? 'Marked Expired and logged to Admin.'
            : hasMatchedCentreJob
              ? 'Driver en route from Hub to Centre.'
              : 'Safety verified and ready for centre or individual requests.',
        tone: input.decision === 'rejected' ? 'danger' : 'success',
      });
    },
    [pushToast],
  );

  const confirmCentreReceipt = useCallback(
    (input: {
      requestId: string;
      jobId: string;
      servingsReceived: number;
      issueReport?: string;
    }) => {
      const refMs = Date.now() + stateRef.current.simClockOffsetMinutes * 60000;
      setState((prev) => {
        const job = prev.deliveries.find((j) => j.id === input.jobId);
        return {
          ...prev,
          requests: prev.requests.map((r) =>
            r.id === input.requestId
              ? {
                  ...r,
                  servingsReceived: input.servingsReceived,
                  status: 'Delivered',
                  receiptNote: `Confirmed ${input.servingsReceived} servings received.`,
                  issueReport: input.issueReport?.trim() || undefined,
                }
              : r,
          ),
          deliveries: prev.deliveries.map((j) =>
            j.id === input.jobId
              ? {
                  ...j,
                  status: 'Delivered',
                  progress: 1,
                  deliveredAt: j.deliveredAt ?? new Date(refMs).toISOString(),
                  stops: j.stops.map((s) => ({ ...s, completed: true, qrScanned: true })),
                }
              : j,
          ),
          batches: job
            ? prev.batches.map((b) =>
                b.id === job.batchId
                  ? {
                      ...b,
                      stage: 'Delivered',
                      history: [
                        ...b.history,
                        {
                          timestamp: new Date(refMs).toISOString(),
                          stage: 'Delivered',
                          actor: job.centreName,
                          note: `Centre confirmed receipt of ${input.servingsReceived} servings.${input.issueReport ? ` Issue noted: ${input.issueReport}` : ''}`,
                        },
                      ],
                    }
                  : b,
              )
            : prev.batches,
          logs: [
            makeLog(
              'centre',
              'Receipt Confirmed',
              `Confirmed ${input.servingsReceived} servings received${input.issueReport ? ` (Issue: ${input.issueReport})` : ''}.`,
              job?.batchId,
            ),
            ...prev.logs,
          ],
        };
      });

      pushToast({
        title: 'Receipt Confirmed',
        message: `${input.servingsReceived} servings logged as served with dignity.`,
        tone: 'success',
      });
    },
    [pushToast],
  );

  // Module 4: "Run Evening Simulation" full narrative engine
  useEffect(() => {
    if (!state.eveningSim.running || state.eveningSim.paused) return;

    const intervalMs = Math.max(900, Math.round(3200 / state.eveningSim.speed));
    const handle = window.setInterval(() => {
      const curr = stateRef.current;
      const step = curr.eveningSim.stepIndex;
      const refMs = Date.now() + curr.simClockOffsetMinutes * 60000;

      if (step === 0) {
        // Step 1: Restaurants flag additional expected surplus
        addExpectedSurplus({
          restaurantId: 'R-08',
          dishSummary: 'Bisibele Bath, Curd Rice & Vegetable Fry',
          diet: 'veg',
          expectedServings: 40,
          foodCategory: 'Rice & Sambar',
        });
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 1,
            clockLabel: '7:45 PM',
            narrative: 'Step 1/7 · Kaveri Kitchens flagged 40 expected servings before closing.',
          },
        }));
      } else if (step === 1) {
        // Step 2: Closing photo uploaded & Chamundi Mess confirms its 45 expected servings
        confirmClosingBatch({
          existingBatchId: 'B-106',
          restaurantId: 'R-06',
          dishSummary: 'Ragi Mudde, Sambar, Rice & Veg Palya',
          dishes: ['Ragi Mudde', 'Sambar', 'Steamed Rice', 'Veg Palya'],
          foodCategory: 'Rice & Sambar',
          diet: 'veg',
          allergens: [],
          confirmedServings: 45,
          cookedAt: new Date(refMs - 55 * 60000).toISOString(),
          startTempC: 81,
          roomTempC: 27,
          humidity: 60,
          storageMethod: 'covered',
          pickupWindowStart: '21:15',
          pickupWindowEnd: '22:15',
          photoDataUrl: '/src/assets/images/surplus_meal_sample_1797331991059.jpg',
        });
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 2,
            clockLabel: '8:15 PM',
            narrative:
              'Step 2/7 · Chamundi Mess uploaded closing photo & confirmed 45 servings. Area Pool grows to 215 confirmed servings.',
          },
        }));
      } else if (step === 2) {
        // Step 3: Temple volunteer submits request for Ragigudda Hill Foot Serving Point
        submitCentreRequest({
          centreId: 'C-08',
          servingsNeeded: 40,
          dietNeed: 'veg',
          allergies: [],
          neededByMinutes: 50,
          neededByLabel: 'By 9:50 PM',
          volunteerName: 'Volunteer Divya S.',
        });
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 3,
            clockLabel: '8:30 PM',
            narrative:
              'Step 3/7 · Volunteer Divya S. submitted 40-serving request for Ragigudda Temple Point; Smart Matching runs automatically.',
          },
        }));
      } else if (step === 3) {
        // Step 4: Run auto-matching across all remaining open requests
        runAutoMatching();
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 4,
            clockLabel: '8:42 PM',
            narrative:
              'Step 4/7 · Matching engine split batches across Vriddhashram, Anathashram & Temple points and alerted drivers.',
          },
        }));
      } else if (step === 4) {
        // Step 5: Drivers accept alerts and pick up meals with QR scan
        const awaiting = curr.deliveries.filter((j) => j.status === 'Awaiting Driver');
        awaiting.slice(0, 3).forEach((j) => driverAcceptJob(j.id));
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 5,
            clockLabel: '8:55 PM',
            narrative:
              'Step 5/7 · Volunteers & simulated bike/cab partners accepted dispatches and are moving toward restaurants on the map.',
          },
        }));
      } else if (step === 5) {
        // Step 6: Hub clears B-108 & drivers scan QR for pickups
        const accepted = curr.deliveries.filter((j) => j.status === 'Accepted');
        accepted.slice(0, 3).forEach((j) => driverScanQrAndAdvance(j.id, j.batchId));
        if (curr.batches.some((b) => b.id === 'B-108' && b.stage === 'At hub')) {
          hubReviewBatch({
            batchId: 'B-108',
            measuredTempC: 61.5,
            visualOk: true,
            packagingOk: true,
            decision: 'accepted',
            notes: 'Hot-box seal intact; aroma fresh. Cleared for Leg 2.',
          });
        }
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            stepIndex: 6,
            clockLabel: '9:12 PM',
            narrative:
              'Step 6/7 · QR codes scanned at pickup; Basavanagudi Hub verified B-108 and dispatched Leg 2 while short-window batches go direct.',
          },
        }));
      } else if (step === 6) {
        // Step 7: Deliveries arrive at centres & receipts confirmed!
        const enRoute = curr.deliveries.filter(
          (j) => j.status === 'Out for Delivery' || j.status === 'Picked Up',
        );
        enRoute.forEach((j) => {
          driverScanQrAndAdvance(j.id, j.batchId);
        });
        setState((prev) => ({
          ...prev,
          eveningSim: {
            ...prev.eveningSim,
            running: false,
            stepIndex: 7,
            clockLabel: '9:35 PM',
            narrative:
              'Evening rescue complete · Warm meals delivered safely under the 240-minute danger limit across Basavanagudi–Jayanagar.',
          },
        }));
        pushToast({
          title: 'Evening Simulation Complete',
          message: 'Meals rescued, tracked, and delivered across Basavanagudi–Jayanagar.',
          tone: 'success',
        });
      }
    }, intervalMs);

    return () => window.clearInterval(handle);
  }, [
    state.eveningSim.running,
    state.eveningSim.paused,
    state.eveningSim.speed,
    addExpectedSurplus,
    confirmClosingBatch,
    submitCentreRequest,
    runAutoMatching,
    driverAcceptJob,
    driverScanQrAndAdvance,
    hubReviewBatch,
    pushToast,
  ]);

  const startEveningSimulation = useCallback(() => {
    setState((prev) => {
      const seed = !prev.demoStarted ? createDemoSeedPayload(Date.now()) : null;
      const existingBatchIds = new Set(prev.batches.map((b) => b.id));
      const existingReqIds = new Set(prev.requests.map((r) => r.id));
      const existingMatchIds = new Set(prev.matches.map((m) => m.id));
      const existingJobIds = new Set(prev.deliveries.map((j) => j.id));

      return {
        ...prev,
        demoStarted: true,
        activeAreaId: 'basavanagudi-jayanagar',
        selectedTwinBatchId: prev.selectedTwinBatchId ?? seed?.selectedTwinBatchId ?? null,
        batches: seed
          ? [...prev.batches, ...seed.batches.filter((b) => !existingBatchIds.has(b.id))]
          : prev.batches,
        requests: seed
          ? [...prev.requests, ...seed.requests.filter((r) => !existingReqIds.has(r.id))]
          : prev.requests,
        matches: seed
          ? [...prev.matches, ...seed.matches.filter((m) => !existingMatchIds.has(m.id))]
          : prev.matches,
        deliveries: seed
          ? [...prev.deliveries, ...seed.deliveries.filter((d) => !existingJobIds.has(d.id))]
          : prev.deliveries,
        logs: seed ? [...seed.logs, ...prev.logs].slice(0, 120) : prev.logs,
        eveningSim: {
          ...prev.eveningSim,
          running: true,
          paused: false,
          stepIndex: prev.eveningSim.stepIndex >= 7 ? 0 : prev.eveningSim.stepIndex,
          clockLabel: '7:30 PM',
          narrative: 'Demo started · Streaming Basavanagudi–Jayanagar surplus & rescue...',
        },
      };
    });
  }, []);

  const togglePauseEveningSimulation = useCallback(() => {
    setState((prev) => ({
      ...prev,
      eveningSim: {
        ...prev.eveningSim,
        paused: !prev.eveningSim.paused,
      },
    }));
  }, []);

  const setEveningSimSpeed = useCallback((speed: 1 | 2 | 5) => {
    setState((prev) => ({
      ...prev,
      eveningSim: {
        ...prev.eveningSim,
        speed,
      },
    }));
  }, []);

  const resetEveningSimulation = useCallback(() => {
    resetDemo();
  }, [resetDemo]);

  const advanceSimClock = useCallback((deltaMinutes: number) => {
    setState((prev) => ({
      ...prev,
      simClockOffsetMinutes: Math.max(0, prev.simClockOffsetMinutes + deltaMinutes),
    }));
  }, []);

  // Hub Pool Wave Simulation: 7 Restaurants donate 50-80 meals each -> 455 total meals at Hub
  useEffect(() => {
    const sim = state.hubPoolSim;
    if (!sim?.running || sim.paused) return;

    const waveSpec: Array<{ servings: number; dish: string; diet: DietType; category: FoodCategory }> = [
      { servings: 65, dish: 'Steamed Rice, Toor Dal Sambar & Beans Palya', diet: 'veg', category: 'South Indian Thali (Rice, Dal, Sabzi, Roti)' },
      { servings: 75, dish: 'Jeera Rice, Dal Fry & Mixed Veg Curry', diet: 'veg', category: 'South Indian Thali (Rice, Dal, Sabzi, Roti)' },
      { servings: 80, dish: 'Karnataka Veg Thali, Bisibele Bath & Chapati', diet: 'veg', category: 'Rice & Sambar' },
      { servings: 55, dish: 'Curd Rice, Vegetable Pulav & Kosambari', diet: 'veg', category: 'Biryani / Pulav' },
      { servings: 60, dish: 'Malnad Veg Curry, Steamed Rice & Roti', diet: 'veg', category: 'South Indian Thali (Rice, Dal, Sabzi, Roti)' },
      { servings: 70, dish: 'Ragi Mudde, Sambar, Rice & Veg Palya', diet: 'veg', category: 'Rice & Sambar' },
      { servings: 50, dish: 'Udupi Veg Meals, Rasam & Sabzi', diet: 'veg', category: 'South Indian Thali (Rice, Dal, Sabzi, Roti)' },
    ];

    const intervalMs = Math.max(420, Math.round(900 / state.eveningSim.speed));
    const handle = window.setInterval(() => {
      const curr = stateRef.current;
      const curSim = curr.hubPoolSim;
      if (!curSim?.running || curSim.paused) return;

      const idx = curSim.step;
      if (idx >= waveSpec.length) return;

      const spec = waveSpec[idx];
      const areaRests = curr.restaurants.filter((r) => r.areaId === curr.activeAreaId);
      const rest = areaRests[idx % Math.max(1, areaRests.length)] ?? curr.restaurants[0];
      const refMs = Date.now() + curr.simClockOffsetMinutes * 60000;
      const nextStep = idx + 1;
      const newTotal = curSim.pooledMeals + spec.servings;
      const done = nextStep >= waveSpec.length;

      const batchId = `HP-${idx + 1}0${Math.floor(Math.random() * 9 + 1)}`;
      const newBatch: FoodBatch = {
        id: batchId,
        areaId: curr.activeAreaId,
        restaurantId: rest.id,
        restaurantName: rest.name,
        dishSummary: spec.dish,
        dishes: spec.dish.split(',').map((s) => s.trim()),
        foodCategory: spec.category,
        diet: spec.diet,
        allergens: [],
        expectedServings: spec.servings,
        confirmedServings: spec.servings,
        allocatedServings: 0,
        stage: 'Confirmed',
        cookedAt: new Date(refMs - (25 + idx * 4) * 60000).toISOString(),
        startTempC: 83,
        roomTempC: 27,
        humidity: 58,
        storageMethod: 'insulated-hotbox',
        covered: true,
        reheatEvents: [],
        pickupWindowStart: '21:00',
        pickupWindowEnd: rest.closingTime,
        sensorMode: 'simulated',
        history: [
          {
            timestamp: new Date(refMs).toISOString(),
            stage: 'Confirmed',
            actor: rest.name,
            note: `Donated ${spec.servings} meals into Hub Pool (${newTotal} total meals pooled).`,
          },
        ],
        createdAt: new Date(refMs).toISOString(),
        isDemoData: false,
      };

      setState((prev) => ({
        ...prev,
        batches: [newBatch, ...prev.batches],
        hubPoolSim: {
          running: !done,
          paused: false,
          completed: done,
          step: nextStep,
          totalSteps: waveSpec.length,
          pooledMeals: newTotal,
          targetMeals: 455,
          statusLabel: done
            ? `Hub Pool ready: ${newTotal} meals from ${waveSpec.length} restaurants — Ashrams & Individuals can request now.`
            : `${rest.name} donated +${spec.servings} meals to Hub (${newTotal} / 455)...`,
        },
        eveningSim: {
          ...prev.eveningSim,
          clockLabel: `8:${String(10 + idx * 5).padStart(2, '0')} PM`,
          narrative: done
            ? `Pool Wave Complete · ${newTotal} meals live on Hub Dashboard. Ready for Ashram & Individual requests.`
            : `Hub Pool Wave ${nextStep}/7 · ${rest.name} donated +${spec.servings} meals → ${newTotal} total at Hub`,
        },
        logs: [
          makeLog(
            'restaurant',
            'Hub Pool Donation',
            `${rest.name} donated ${spec.servings} meals to Area Hub Pool (Total: ${newTotal} meals).`,
            batchId,
          ),
          ...prev.logs,
        ].slice(0, 120),
      }));

      if (done) {
        pushToast({
          title: `Hub Pool Ready · ${newTotal} Meals`,
          message: '7 restaurants pooled 50–80 meals each. Ashrams & Individuals can now request food!',
          tone: 'success',
        });
      }
    }, intervalMs);

    return () => window.clearInterval(handle);
  }, [state.hubPoolSim?.running, state.hubPoolSim?.paused, state.eveningSim.speed, pushToast]);

  const startHubPoolSimulation = useCallback(() => {
    setState((prev) => ({
      ...prev,
      demoStarted: true,
      simClockOffsetMinutes: 0,
      batches: prev.batches.filter((b) => b.areaId !== prev.activeAreaId),
      requests: prev.requests.filter((r) => r.areaId !== prev.activeAreaId),
      matches: prev.matches.filter((m) => {
        const rest = prev.restaurants.find((r) => r.id === m.restaurantId);
        return rest?.areaId !== prev.activeAreaId;
      }),
      deliveries: prev.deliveries.filter((j) => {
        const rest = prev.restaurants.find((r) => r.id === j.restaurantId);
        return rest?.areaId !== prev.activeAreaId;
      }),
      drivers: prev.drivers.map((d) =>
        d.areaId === prev.activeAreaId ? { ...d, status: 'Available' } : d,
      ),
      hubPoolSim: {
        running: true,
        paused: false,
        completed: false,
        step: 0,
        totalSteps: 7,
        pooledMeals: 0,
        targetMeals: 455,
        statusLabel: 'Starting 7-restaurant donation wave (50–80 meals each) to Hub...',
      },
      eveningSim: {
        ...prev.eveningSim,
        running: false,
        paused: false,
        stepIndex: 0,
        clockLabel: '8:05 PM',
        narrative: 'Simulating 7 restaurants donating 50–80 meals each into the Hub Pool...',
      },
    }));
  }, []);

  const togglePauseHubPoolSim = useCallback(() => {
    setState((prev) => {
      if (!prev.hubPoolSim) return prev;
      return {
        ...prev,
        hubPoolSim: {
          ...prev.hubPoolSim,
          paused: !prev.hubPoolSim.paused,
        },
      };
    });
  }, []);

  const submitCustomPoolRequest = useCallback(
    (input: {
      requesterKind: 'ashram' | 'individual';
      existingCentreId?: string;
      customName?: string;
      neighbourhood?: string;
      servingsNeeded: number;
      dietNeed: CentreDietNeed;
    }) => {
      const prev = stateRef.current;
      const refMs = Date.now() + prev.simClockOffsetMinutes * 60000;
      let nextCentres = prev.centres;
      let centre = prev.centres.find((c) => c.id === input.existingCentreId);

      if (!centre) {
        const areaHub =
          prev.hubs.find((h) => h.areaId === prev.activeAreaId) ?? prev.hubs[0];
        const existingCustomCount = prev.centres.filter(
          (c) => c.id.startsWith('IND-') || c.id.startsWith('ASH-'),
        ).length;
        const angle = (existingCustomCount * 137.5 * Math.PI) / 180;
        const dist = 0.0085 + (existingCustomCount % 3) * 0.0045;
        const newId = `${input.requesterKind === 'individual' ? 'IND' : 'ASH'}-${Date.now().toString().slice(-4)}`;
        const cType: CentreType =
          input.requesterKind === 'individual' ? 'individual' : 'vriddhashram';
        const createdName =
          input.customName?.trim() ||
          (input.requesterKind === 'individual'
            ? `Community Member #${existingCustomCount + 1}`
            : `Seva Ashram #${existingCustomCount + 1}`);

        centre = {
          id: newId,
          areaId: prev.activeAreaId,
          name: createdName,
          type: cType,
          neighbourhood: input.neighbourhood?.trim() || areaHub.neighbourhood,
          location: {
            lat: Number((areaHub.location.lat + Math.cos(angle) * dist).toFixed(5)),
            lng: Number((areaHub.location.lng + Math.sin(angle) * dist * 1.15).toFixed(5)),
          },
          capacity: Math.max(input.servingsNeeded, 10),
          isOpen: true,
          openUntil: '23:00',
          hasPhoneUser: true,
          dietPreference: input.dietNeed,
          excludedAllergens: [],
          contactName: createdName,
        };
        nextCentres = [...prev.centres, centre];
      }

      const targetCentreId = centre.id;
      const targetLocation = centre.location;
      const reqId = `REQ-${String(prev.requests.length + 1).padStart(2, '0')}`;
      const newReq = {
        id: reqId,
        areaId: centre.areaId,
        centreId: centre.id,
        centreName: centre.name,
        centreType: centre.type,
        requestedBy:
          input.requesterKind === 'individual'
            ? `${centre.name} (Individual)`
            : centre.contactName,
        isVolunteerAssisted: false,
        servingsNeeded: Math.max(1, input.servingsNeeded),
        servingsAllocated: 0,
        servingsReceived: 0,
        dietNeed: input.dietNeed,
        allergies: [],
        neededByMinutes: 45,
        neededByLabel: 'ASAP from Hub',
        urgency: 'high' as const,
        status: 'Open' as const,
        createdAt: new Date(refMs).toISOString(),
      };

      const withReq: AnnaSevaState = {
        ...prev,
        centres: nextCentres,
        requests: [newReq, ...prev.requests],
        logs: [
          makeLog(
            'centre',
            input.requesterKind === 'individual'
              ? 'Individual Food Request'
              : 'Ashram Food Request',
            `${centre.name} requested ${input.servingsNeeded} ${input.dietNeed} meals from Hub Pool.`,
          ),
          ...prev.logs,
        ],
      };

      const matches = runGreedySmartMatching({
        batches: withReq.batches,
        requests: withReq.requests,
        restaurants: withReq.restaurants,
        centres: withReq.centres,
        hubs: withReq.hubs,
        referenceTimeMs: refMs,
      });
      const matchesCreated = matches.length;
      const nextState = applyMatchesToState(withReq, matches, refMs);
      setState(nextState);

      pushToast({
        title:
          matchesCreated > 0
            ? `Dispatched ${input.servingsNeeded} Meals from Hub`
            : 'Request Logged in Queue',
        message:
          matchesCreated > 0
            ? 'Allocated from live Hub Pool and plotted outflow on the map.'
            : 'Waiting for available meals matching diet preference.',
        tone: matchesCreated > 0 ? 'success' : 'info',
      });

      return { ok: true, matchesCreated, centreId: targetCentreId, location: targetLocation };
    },
    [applyMatchesToState, pushToast],
  );

  const value = useMemo<AnnaSevaContextValue>(
    () => ({
      state,
      referenceTimeMs,
      toasts,
      dismissToast,
      pushToast,
      setActiveRole,
      setActiveAreaId,
      setActiveRestaurantId,
      setLanguage,
      openBatchTwin,
      resetDemo,
      addExpectedSurplus,
      confirmClosingBatch,
      updateBatchSensorMode,
      triggerRedAlarm,
      acknowledgeAlarm,
      submitCentreRequest,
      confirmCentreReceipt,
      runAutoMatching,
      adminOverrideMatch,
      driverAcceptJob,
      driverDeclineJob,
      driverScanQrAndAdvance,
      simulateDriverTimeout,
      hubReceiveBatch,
      hubReviewBatch,
      startEveningSimulation,
      togglePauseEveningSimulation,
      setEveningSimSpeed,
      resetEveningSimulation,
      advanceSimClock,
      startHubPoolSimulation,
      togglePauseHubPoolSim,
      submitCustomPoolRequest,
    }),
    [
      state,
      referenceTimeMs,
      toasts,
      dismissToast,
      pushToast,
      setActiveRole,
      setActiveAreaId,
      setActiveRestaurantId,
      setLanguage,
      openBatchTwin,
      resetDemo,
      addExpectedSurplus,
      confirmClosingBatch,
      updateBatchSensorMode,
      triggerRedAlarm,
      acknowledgeAlarm,
      submitCentreRequest,
      confirmCentreReceipt,
      runAutoMatching,
      adminOverrideMatch,
      driverAcceptJob,
      driverDeclineJob,
      driverScanQrAndAdvance,
      simulateDriverTimeout,
      hubReceiveBatch,
      hubReviewBatch,
      startEveningSimulation,
      togglePauseEveningSimulation,
      setEveningSimSpeed,
      resetEveningSimulation,
      advanceSimClock,
      startHubPoolSimulation,
      togglePauseHubPoolSim,
      submitCustomPoolRequest,
    ],
  );

  return (
    <AnnaSevaContext.Provider value={value}>
      {children}
    </AnnaSevaContext.Provider>
  );
};

export function useAnnaSeva(): AnnaSevaContextValue {
  const ctx = useContext(AnnaSevaContext);
  if (!ctx) {
    throw new Error('useAnnaSeva must be used inside AnnaSevaProvider');
  }
  return ctx;
}
