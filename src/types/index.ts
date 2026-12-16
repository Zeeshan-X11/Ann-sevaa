export type UserRole = 'restaurant' | 'centre' | 'driver' | 'hub' | 'admin';

export type Language = 'en' | 'hi' | 'kn';

export type DietType = 'veg' | 'non-veg' | 'mixed';

export type CentreDietNeed = 'veg' | 'non-veg-ok' | 'jain' | 'soft-veg';

export type FoodCategory =
  | 'South Indian Thali (Rice, Dal, Sabzi, Roti)'
  | 'Rice & Sambar'
  | 'Biryani / Pulav'
  | 'Non-Veg Curry & Rice'
  | 'Dry Sabzi & Chapati'
  | 'Curd Rice & Sides';

export type SafetyStatus = 'SAFE' | 'USE_NOW' | 'DO_NOT_SERVE';

export type StorageMethod = 'covered' | 'uncovered' | 'insulated-hotbox';

export type BatchStage =
  | 'Expected'
  | 'Confirmed'
  | 'Matched'
  | 'Picked up'
  | 'At hub'
  | 'Out for delivery'
  | 'Delivered'
  | 'Expired'
  | 'Cancelled';

export type CentreType = 'vriddhashram' | 'anathashram' | 'temple' | 'individual';

export type DriverPartnerType =
  | 'NGO Volunteer'
  | 'Simulated Bike Partner'
  | 'Simulated Cab Partner';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface AreaConfig {
  id: string;
  name: string;
  center: LatLng;
  zoom: number;
}

export interface LiveSensorReading {
  deviceId: string;
  batchId: string;
  tempC: number;
  humidity: number;
  gasIndex: number;
  timestamp: string;
}

export interface ReheatEvent {
  atElapsedMinutes: number;
  reheatedToC: number;
}

export interface GeminiPhotoAnalysis {
  dishes: string[];
  dietGuess: DietType;
  estimatedServings: number;
  visibleConcerns: string[];
  confidence: number;
  safetyDisclaimer: string;
}

export interface BatchHistoryEntry {
  timestamp: string;
  stage: BatchStage;
  actor: string;
  note: string;
}

export interface HubRecheckRecord {
  checkedAt: string;
  measuredTempC: number;
  visualOk: boolean;
  packagingOk: boolean;
  decision: 'accepted' | 'rejected';
  notes: string;
}

export interface FoodBatch {
  id: string;
  areaId: string;
  restaurantId: string;
  restaurantName: string;
  dishSummary: string;
  dishes: string[];
  foodCategory: FoodCategory;
  diet: DietType;
  allergens: string[];
  expectedServings: number;
  confirmedServings: number;
  allocatedServings: number;
  stage: BatchStage;
  cookedAt: string; // ISO string
  startTempC: number;
  roomTempC: number;
  humidity: number;
  storageMethod: StorageMethod;
  covered: boolean;
  reheatEvents: ReheatEvent[];
  pickupWindowStart: string;
  pickupWindowEnd: string;
  photoDataUrl?: string;
  geminiAnalysis?: GeminiPhotoAnalysis;
  sensorMode: 'simulated' | 'live';
  liveSensor?: LiveSensorReading;
  hubRecheck?: HubRecheckRecord;
  history: BatchHistoryEntry[];
  createdAt: string;
  isDemoData: boolean;
}

export interface Restaurant {
  id: string;
  areaId: string;
  name: string;
  neighbourhood: string;
  location: LatLng;
  closingTime: string;
  cuisine: string;
  contactName: string;
  phone: string;
}

export interface Hub {
  id: string;
  areaId: string;
  name: string;
  neighbourhood: string;
  location: LatLng;
  capacityServings: number;
  managerName: string;
}

export interface Centre {
  id: string;
  areaId: string;
  name: string;
  type: CentreType;
  neighbourhood: string;
  location: LatLng;
  capacity: number;
  isOpen: boolean;
  openUntil: string;
  hasPhoneUser: boolean; // false for temple-side serving points
  defaultVolunteerName?: string;
  dietPreference: CentreDietNeed;
  excludedAllergens: string[];
  contactName: string;
}

export interface CentreRequest {
  id: string;
  areaId: string;
  centreId: string;
  centreName: string;
  centreType: CentreType;
  requestedBy: string; // Centre coordinator or Volunteer on behalf of temple point
  isVolunteerAssisted: boolean;
  servingsNeeded: number;
  servingsAllocated: number;
  servingsReceived: number;
  dietNeed: CentreDietNeed;
  allergies: string[];
  neededByMinutes: number; // minutes from current reference time
  neededByLabel: string;
  urgency: 'high' | 'medium' | 'normal';
  status: 'Open' | 'Partially Matched' | 'Matched' | 'Delivered';
  createdAt: string;
  receiptNote?: string;
  issueReport?: string;
}

export interface MatchScoreBreakdown {
  urgencyScore: number; // out of 35
  safeTimeScore: number; // out of 30
  distanceScore: number; // out of 20
  quantityFitScore: number; // out of 15
  total: number; // 0-100
}

export interface AllocationMatch {
  id: string;
  batchId: string;
  requestId: string;
  restaurantId: string;
  centreId: string;
  servings: number;
  routeMode: 'via-hub' | 'direct';
  estimatedDistanceKm: number;
  estimatedArrivalMinutes: number;
  projectedDangerAtArrival: number;
  score: MatchScoreBreakdown;
  explanation: string;
  isAdminOverride: boolean;
  overrideReason?: string;
  createdAt: string;
}

export interface Driver {
  id: string;
  areaId: string;
  name: string;
  partnerType: DriverPartnerType;
  vehicle: string;
  location: LatLng;
  status: 'Available' | 'Alerted' | 'On Delivery';
  completedDeliveries: number;
}

export interface DeliveryStop {
  id: string;
  kind: 'pickup-restaurant' | 'dropoff-hub' | 'pickup-hub' | 'dropoff-centre';
  label: string;
  location: LatLng;
  batchId: string;
  targetId: string;
  completed: boolean;
  qrScanned: boolean;
  completedAt?: string;
}

export interface DeliveryJob {
  id: string;
  matchId: string;
  batchId: string;
  requestId: string;
  restaurantId: string;
  restaurantName: string;
  centreId: string;
  centreName: string;
  servings: number;
  routeMode: 'via-hub' | 'direct';
  leg: 1 | 2;
  driverId: string;
  driverName: string;
  driverPartnerType: DriverPartnerType;
  declinedDriverIds: string[];
  status:
    | 'Awaiting Driver'
    | 'Accepted'
    | 'Picked Up'
    | 'At Hub'
    | 'Out for Delivery'
    | 'Delivered'
    | 'Cancelled';
  alertedAtMs: number;
  responseDeadlineMs: number;
  estimatedDistanceKm: number;
  estimatedMinutes: number;
  progress: number; // 0..1 along active leg
  stops: DeliveryStop[];
  startedAt?: string;
  deliveredAt?: string;
  actualDurationMinutes?: number;
}

export interface AlarmEvent {
  id: string;
  batchId: string;
  title: string;
  message: string;
  severity: 'critical' | 'warning';
  timestamp: string;
  acknowledged: boolean;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  role: UserRole | 'system';
  action: string;
  detail: string;
  batchId?: string;
}

export interface EveningSimState {
  running: boolean;
  paused: boolean;
  speed: 1 | 2 | 5;
  stepIndex: number;
  clockLabel: string;
  narrative: string;
}

export interface HubPoolSimState {
  running: boolean;
  paused: boolean;
  completed: boolean;
  step: number;
  totalSteps: number;
  pooledMeals: number;
  targetMeals: number;
  statusLabel: string;
}

export interface AnnaSevaState {
  activeRole: UserRole;
  activeAreaId: string;
  activeRestaurantId?: string;
  language: Language;
  demoStarted?: boolean;
  simClockOffsetMinutes: number; // Global simulated minutes offset from base time
  selectedTwinBatchId: string | null;
  restaurants: Restaurant[];
  hubs: Hub[];
  centres: Centre[];
  drivers: Driver[];
  batches: FoodBatch[];
  requests: CentreRequest[];
  matches: AllocationMatch[];
  deliveries: DeliveryJob[];
  alarms: AlarmEvent[];
  logs: ActivityLogEntry[];
  eveningSim: EveningSimState;
  hubPoolSim?: HubPoolSimState;
  lastSavedAt: string;
}
