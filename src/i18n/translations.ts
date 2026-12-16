import type {
  BatchStage,
  CentreDietNeed,
  CentreType,
  DeliveryJob,
  DietType,
  FoodCategory,
  Language,
  SafetyStatus,
  UserRole,
} from '../types';

export interface TranslationBundle {
  appName: string;
  tagline: string;
  demoDataLabel: string;
  safetyNote: string;
  roles: Record<UserRole, string>;
  tabs: {
    home: string;
    workspace: string;
    deskByRole: Record<UserRole, string>;
    mobileDesk: string;
    foodTwin: string;
    myFoodTwin: string;
    mobileTwin: string;
    areaPool: string;
    mobilePool: string;
    bengaluruMap: string;
    routeMap: string;
    deliveryMap: string;
    hubMap: string;
    mobileMap: string;
  };
  nav: {
    eveningSim: string;
    pool: string;
    alarm: string;
    alarms: string;
    rolesTitle: string;
    modulesTitle: string;
    mapAndSim: string;
    backTo: string;
  };
  status: Record<SafetyStatus, string>;
  common: {
    servings: string;
    servShort: string;
    meals: string;
    free: string;
    routed: string;
    safeLeft: string;
    safeTimeLeft: string;
    minutes: string;
    veg: string;
    nonVeg: string;
    mixed: string;
    inspect3d: string;
    resetDemo: string;
    startDemo: string;
    runEveningSim: string;
    pauseSim: string;
    resumeSim: string;
    speed: string;
    open: string;
    closed: string;
    dangerClock: string;
    temperature: string;
    gasIndex: string;
    humidity: string;
    expected: string;
    confirmed: string;
    expired: string;
    allAreas: string;
    volunteerAssisted: string;
    noPhonePoint: string;
    simulatedPartner: string;
    active: string;
    searchPlaceholder: string;
    clear: string;
    all: string;
    closes: string;
    needed: string;
    allocated: string;
    received: string;
    completed: string;
    status: string;
  };
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    kitchens: string;
    confirmedServingsLabel: string;
    expectedLabel: string;
    communityCentres: string;
    tabSurplusRescue: string;
    tabFoodTwin: string;
    neighbourhood: string;
    dietaryFilter: string;
    allDiets: string;
    vegOnly: string;
    nonVegMixed: string;
    activeNeed: string;
    centresOpen: string;
    served: string;
    matchFoodBtn: string;
    matchNowBtn: string;
    inspect3dBtn: string;
    featuredModules: string;
    curatedAcross: string;
    cardTwinTitle: string;
    cardTwinDesc: string;
    cardTwinCta: string;
    cardPoolTitle: string;
    cardPoolDesc: string;
    cardPoolCta: string;
    cardMapTitle: string;
    cardMapDesc: string;
    cardMapCta: string;
    liveBatchesTitle: string;
    liveBatchesSub: string;
    mobileConfirmed: string;
    mobileExpected: string;
    mobilePreClose: string;
    mobileServed: string;
    mobileOpen: string;
    mobileRoleDesks: string;
    mobileCuratedBatches: string;
    mobileRunSim: string;
    switchRoleDeskTitle: string;
    switchRoleDeskSub: string;
    runSmartAcross: string;
  };
  roleHome: {
    activeDeskBadge: string;
    roleHeroSubtitle: Record<UserRole, string>;
    roleQueueTitle: Record<UserRole, string>;
    roleQueueSub: Record<UserRole, string>;
    roleActionTitle: Record<UserRole, string>;
    roleActionSub: Record<UserRole, string>;
    cardKitchenTitle: string;
    cardKitchenDesc: string;
    cardKitchenCta: string;
    cardMyTwinTitle: string;
    cardMyTwinDesc: string;
    cardMyTwinCta: string;
    cardRequestsTitle: string;
    cardRequestsDesc: string;
    cardRequestsCta: string;
    cardDeliveryMapTitle: string;
    cardDeliveryMapDesc: string;
    cardDeliveryMapCta: string;
    cardDriverDeskTitle: string;
    cardDriverDeskDesc: string;
    cardDriverDeskCta: string;
    cardRouteMapTitle: string;
    cardRouteMapDesc: string;
    cardRouteMapCta: string;
    cardHubDeskTitle: string;
    cardHubDeskDesc: string;
    cardHubDeskCta: string;
    cardHubMapTitle: string;
    cardHubMapDesc: string;
    cardHubMapCta: string;
    openDeskBtn: string;
    openMapBtn: string;
    noQueueItems: string;
    yourKitchenLabel: string;
    yourCentreLabel: string;
    yourDriverLabel: string;
  };
  areaPool: {
    title: string;
    subtitle: string;
    clockLabel: string;
    simulateWave: string;
    pauseWave: string;
    resumeWave: string;
    runSmartMatch: string;
    plus15m: string;
    mapBtn: string;
    unallocated: string;
    matched: string;
    communityDemand: string;
    openLabel: string;
    activeRequests: string;
    poolBuffer: string;
    shortfall: string;
    hubReserve: string;
    routedLabel: string;
    expectedStepA: string;
    safeWindowFilter: string;
    over2hSafe: string;
    oneToTwoUrgent: string;
    under1hDirect: string;
    pipelineTitle: string;
    pipelineSub: string;
    inboundKitchens: string;
    outboundRequests: string;
    hubCoreTitle: string;
    verifiedServings: string;
    capLabel: string;
    horizonTitle: string;
    horizonSub: string;
    nowLabel: string;
    matchNowShort: string;
    matchedFull: string;
    compatibleHint: string;
    noCompatibleNeed: string;
    requestFromPoolTitle: string;
    requestFromPoolSub: string;
    ashramTemple: string;
    individualFamily: string;
    recipient: string;
    newWalkIn: string;
    nameOptional: string;
    mealsNeeded: string;
    dietNeed: string;
    requestAndMatch: string;
    directAllocTitle: string;
    directAllocSub: string;
    sourceBatch: string;
    noFreeBatches: string;
    targetRequest: string;
    allRequestsMatched: string;
    servingsLabel: string;
    dispatchNote: string;
    allocateNow: string;
    ledgerTitle: string;
    tabReady: string;
    tabTransit: string;
    tabExpected: string;
    tabExpired: string;
    sortShortSafe: string;
    sortLargest: string;
    sortNewest: string;
    emptyLedgerTitle: string;
    emptyLedgerHint: string;
    colBatchKitchen: string;
    colDishesDiet: string;
    colAllocation: string;
    colSafetyWindow: string;
    colRouting: string;
    colInspect: string;
    directPriority: string;
    viaHubRecheck: string;
    allergensLabel: string;
  };
  restaurant: {
    heading: string;
    stepATitle: string;
    stepADesc: string;
    stepBTitle: string;
    stepBDesc: string;
    analyzePhoto: string;
    tryDemoPhoto: string;
    manualEntry: string;
    blockRedWarning: string;
    listBatch: string;
    uploadPhoto: string;
    analyzingGemini: string;
    expectedDishLabel: string;
    dietLabel: string;
    estPeopleLabel: string;
    foodCategoryLabel: string;
    flagExpectedBtn: string;
    goToStepB: string;
    pendingExpectedTitle: string;
    confirmedDishesLabel: string;
    finalServingsLabel: string;
    dietClassLabel: string;
    cookedAgoLabel: string;
    minAgo: string;
    storageAndTempLabel: string;
    coveredVessel: string;
    insulatedHotbox: string;
    uncovered: string;
    coolingProfileLabel: string;
    pickupWindowLabel: string;
    allergensPresentLabel: string;
    yourKitchenBatches: string;
    scopedHint: string;
    noBatchesYet: string;
    confirmStepB: string;
    blockedRedBtn: string;
    confirmationBannerTitle: string;
    confirmationBannerPool: string;
    confirmationBannerDriver: string;
    dishPlaceholder: string;
    stepADishPlaceholder: string;
  };
  centre: {
    heading: string;
    dignityCaption: string;
    nearbyFood: string;
    nearbySub: string;
    safeBatchesCount: string;
    noNearbyMsg: string;
    requestForm: string;
    requestSub: string;
    peopleCount: string;
    neededWithin: string;
    dietRequirements: string;
    allergiesExclude: string;
    submitRequest: string;
    liveDeliveriesTitle: string;
    liveDeliveriesSub: string;
    noDeliveriesMsg: string;
    servingsReceived: string;
    issueOptional: string;
    confirmReceipt: string;
    receiptConfirmedMsg: string;
    templePointBanner: string;
    templePointDesc: string;
    capacityPeople: string;
    openUntil: string;
    availableServings: string;
  };
  driver: {
    heading: string;
    bannerSub: string;
    signedInAs: string;
    noPickupsTitle: string;
    noPickupsSub: string;
    incomingAlert: string;
    accept: string;
    decline: string;
    scanQr: string;
    confirmPickup: string;
    confirmDrop: string;
    autoReassignNote: string;
    autoReassignIn: string;
    simulateTimeout: string;
    orderedStops: string;
    qrHandoverTitle: string;
    scanLabelFor: string;
    deliveredVerified: string;
    awaitingHubTitle: string;
    awaitingHubSub: string;
    acceptToUnlock: string;
    directExpress: string;
    viaHubLeg: string;
    nextStopPrompt: string;
    completedStopPrompt: string;
    upcomingStopPrompt: string;
    pickupAlertMessage: string;
  };
  hub: {
    heading: string;
    recheckTitle: string;
    acceptDispatch: string;
    rejectSpoiled: string;
    emptyQueue: string;
    destination: string;
    probeTemp: string;
    lookAroma: string;
    fresh: string;
    concern: string;
    packagingSeal: string;
    intact: string;
    damaged: string;
    inspectorNotes: string;
    incomingTitle: string;
    noIncoming: string;
    inspectTwinBtn: string;
    markArrived: string;
    acceptToPool: string;
    verifiedPoolTitle: string;
    driverAssigned: string;
    expectedUpcoming: string;
  };
  admin: {
    heading: string;
    subtitle: string;
    servingsRescued: string;
    peopleServed: string;
    foodExpired: string;
    activeDrivers: string;
    avgDeliveryTime: string;
    unmetRequests: string;
    runAutoMatch: string;
    overrideTitle: string;
    overrideSub: string;
    safetyAlarms: string;
    unacknowledged: string;
    acknowledge: string;
    acknowledged: string;
    matchingDecisions: string;
    matchingWeights: string;
    selectBatch: string;
    selectRequest: string;
    servingsAllocate: string;
    overrideReason: string;
    validateOverrideBtn: string;
    fullBatchHistory: string;
    activityLog: string;
    eventsCount: string;
    matchesCount: string;
  };
  foodTwin: {
    yourKitchenBatch: string;
    inspectBatch: string;
    noKitchenBatches: string;
    play: string;
    pause: string;
    reset0h: string;
    muted: string;
    soundOn: string;
    elapsedCooked: string;
    until240m: string;
    insideDangerZone: string;
    above60Hot: string;
    coolingCurveTitle: string;
    gasCurveTitle: string;
    alertThreshold: string;
    sensorSourceTitle: string;
    simulated: string;
    liveDevice: string;
    liveJsonHint: string;
    applyLiveReading: string;
    simParamsTitle: string;
    foodTypeLabel: string;
    cookedTimeLabel: string;
    vesselLidLabel: string;
    covered: string;
    uncovered: string;
    startTempLabel: string;
    roomTempLabel: string;
    ambientHumidityLabel: string;
    reheatRuleNote: string;
    reheatBtn: string;
    doNotServeTitle: string;
    doNotServeSuffix: string;
    muteAlarm: string;
    alarmMuted: string;
    webglPaused: string;
    telemetryActiveBelow: string;
    orbitHint: string;
    thaliPlateSummary: string;
    coveredK: string;
    uncoveredK: string;
  };
  map: {
    poolSimMode: string;
    dispatchMode: string;
    searchPlaceholder: string;
    sim7Kitchens: string;
    poolingProgress: string;
    plus30mAge: string;
    matchPool: string;
    activeSurplusOnly: string;
    allKitchens: string;
    paperStyle: string;
    blueprintStyle: string;
    layersBtn: string;
    layersLegendTitle: string;
    tabPool: string;
    tabInspector: string;
    tabRoutes: string;
    focusBtn: string;
    liveHubPoolDash: string;
    mealsAvailable: string;
    pooledLabel: string;
    dispatchedLabel: string;
    requestMealsHubTitle: string;
    ashramBtn: string;
    individualBtn: string;
    requestMealsCta: string;
    donatingKitchens: string;
    expiredPruned: string;
    selectMarkerTitle: string;
    selectMarkerDesc: string;
    activeFoodBatches: string;
    batchesAtHub: string;
    requestsAndDeliveries: string;
    assignedDeliveries: string;
    noActiveRoutes: string;
    quickInspectBatches: string;
    kitchensCount: string;
    poolCount: string;
    needCount: string;
    routesCount: string;
    readyPromptTitle: string;
    readyPromptSub: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    appName: 'Anna Seva',
    tagline: 'Good food, to the right people, in time.',
    demoDataLabel: 'Demo data',
    safetyNote:
      'Simulation and sensor readings are a guide, not proof that food is safe. When in doubt, throw it out.',
    roles: {
      restaurant: 'Restaurant',
      centre: 'Centre',
      driver: 'Driver / Volunteer',
      hub: 'Hub',
      admin: 'Admin',
    },
    tabs: {
      home: 'Home',
      workspace: 'Role Desk',
      deskByRole: {
        restaurant: 'My Kitchen',
        centre: 'Meal Requests',
        driver: 'My Dispatches',
        hub: 'Hub Desk',
        admin: 'Admin Desk',
      },
      mobileDesk: 'Desk',
      foodTwin: '3D Food Twin',
      myFoodTwin: 'My 3D Twin',
      mobileTwin: '3D Twin',
      areaPool: 'Area Pool',
      mobilePool: 'Pool',
      bengaluruMap: 'Bengaluru Map',
      routeMap: 'Route Map',
      deliveryMap: 'Delivery Map',
      hubMap: 'Hub Map',
      mobileMap: 'Map',
    },
    nav: {
      eveningSim: 'Start Demo',
      pool: 'Pool',
      alarm: 'alarm',
      alarms: 'alarms',
      rolesTitle: 'Roles',
      modulesTitle: 'Modules',
      mapAndSim: 'Bengaluru Map & Simulation',
      backTo: 'Back to',
    },
    status: {
      SAFE: 'SAFE',
      USE_NOW: 'USE NOW',
      DO_NOT_SERVE: 'DO NOT SERVE',
    },
    common: {
      servings: 'servings',
      servShort: 'serv',
      meals: 'meals',
      free: 'free',
      routed: 'routed',
      safeLeft: 'Safe left',
      safeTimeLeft: 'Safe time left',
      minutes: 'min',
      veg: 'Veg',
      nonVeg: 'Non-Veg',
      mixed: 'Mixed',
      inspect3d: '3D Twin',
      resetDemo: 'Reset Demo',
      startDemo: 'Start Demo',
      runEveningSim: 'Start Demo',
      pauseSim: 'Pause',
      resumeSim: 'Resume',
      speed: 'Speed',
      open: 'Open',
      closed: 'Closed',
      dangerClock: 'Danger clock',
      temperature: 'Temperature',
      gasIndex: 'Gas index',
      humidity: 'Humidity',
      expected: 'Expected',
      confirmed: 'Confirmed',
      expired: 'Expired',
      allAreas: 'Area',
      volunteerAssisted: 'Volunteer-assisted',
      noPhonePoint: 'No phone at serving point',
      simulatedPartner: 'Simulated partner',
      active: 'active',
      searchPlaceholder: 'Search batch ID, kitchen, or dish...',
      clear: 'Clear',
      all: 'All',
      closes: 'Closes',
      needed: 'Needed',
      allocated: 'Allocated',
      received: 'Received',
      completed: 'completed',
      status: 'Status',
    },
    landing: {
      heroTitle: 'Bengaluru City',
      heroSubtitle:
        'Live surplus food rescue across Bengaluru guided by a 3D cooling & spoilage twin.',
      kitchens: 'Kitchens',
      confirmedServingsLabel: 'Confirmed Servings',
      expectedLabel: 'Expected',
      communityCentres: 'Community Centres',
      tabSurplusRescue: 'Surplus Rescue',
      tabFoodTwin: '3D Food Twin',
      neighbourhood: 'Neighbourhood',
      dietaryFilter: 'Dietary Filter',
      allDiets: 'All Diets',
      vegOnly: 'Veg Only',
      nonVegMixed: 'Non-Veg / Mixed',
      activeNeed: 'Active Need',
      centresOpen: 'centres',
      served: 'served',
      matchFoodBtn: 'MATCH FOOD',
      matchNowBtn: 'Match Now',
      inspect3dBtn: 'INSPECT 3D',
      featuredModules: 'Featured Modules',
      curatedAcross: 'Curated across Bengaluru',
      cardTwinTitle: '3D Food Twin',
      cardTwinDesc:
        'Orbit a live steel thali with cooling curves, VOC gas sensor, 300x simulation, and live device JSON.',
      cardTwinCta: 'Open 3D Twin',
      cardPoolTitle: 'Area Pool',
      cardPoolDesc:
        'See connected kitchens stream servings into one live pool split by diet and remaining safe window.',
      cardPoolCta: 'Inspect Pool',
      cardMapTitle: 'Bengaluru Map',
      cardMapDesc:
        'Follow 8 kitchens, 1 hub, 9 centres, and moving volunteer scooters across Basavanagudi–Jayanagar.',
      cardMapCta: 'Open Live Map',
      liveBatchesTitle: 'Live Bengaluru Surplus Batches',
      liveBatchesSub:
        'Safety computed from 5°C–60°C danger clock & cooling profile—never guessed from photos.',
      mobileConfirmed: 'Confirmed',
      mobileExpected: 'Expected',
      mobilePreClose: 'pre-close',
      mobileServed: 'Served',
      mobileOpen: 'open',
      mobileRoleDesks: 'Role Desks',
      mobileCuratedBatches: 'Curated Live Batches',
      mobileRunSim: 'Run Sim',
      switchRoleDeskTitle: 'Switch Role Desk',
      switchRoleDeskSub:
        'Every action syncs immediately across all 5 operational views.',
      runSmartAcross: 'Run Smart Matching Across Bengaluru',
    },
    roleHome: {
      activeDeskBadge: 'Active Role Workspace',
      roleHeroSubtitle: {
        restaurant: 'List expected surplus early, confirm closing batches, and track your kitchen’s 3D cooling twin.',
        centre: 'Request safe meals for your dining hall and track live deliveries to your doorstep.',
        driver: 'Accept nearby rescue pickups, scan batch QR codes, and complete safe handovers.',
        hub: 'Verify inbound batches, balance the Bengaluru zone pool, and coordinate Leg 2 dispatches.',
        admin: 'Live surplus food rescue across Bengaluru guided by a 3D cooling & spoilage twin.',
      },
      roleQueueTitle: {
        restaurant: 'Your Kitchen’s Active Batches',
        centre: 'Safe Surplus Near Your Centre',
        driver: 'Your Assigned Dispatches',
        hub: 'Hub Intake & Zone Pool Batches',
        admin: 'Live Bengaluru Surplus Batches',
      },
      roleQueueSub: {
        restaurant: 'Scoped strictly to your selected kitchen — safety computed from 5°C–60°C danger clock.',
        centre: 'Verified batches currently safe and within delivery reach of your centre.',
        driver: 'Active pickup and drop-off stops assigned to your vehicle.',
        hub: 'Inbound batches awaiting cold-chain recheck or allocation in this zone.',
        admin: 'Safety computed from 5°C–60°C danger clock & cooling profile—never guessed from photos.',
      },
      roleActionTitle: {
        restaurant: 'Your Kitchen Controls',
        centre: 'Centre Actions',
        driver: 'Driver Actions',
        hub: 'Hub Coordinator Controls',
        admin: 'Switch Role Desk',
      },
      roleActionSub: {
        restaurant: 'Every batch confirmed here syncs instantly with hubs and matching.',
        centre: 'Submit requests anytime or track incoming volunteer deliveries.',
        driver: 'Jump straight to your pickup QR scanner or live Bengaluru route map.',
        hub: 'Inspect inbound crates, run the zone pool, or trigger smart matching.',
        admin: 'Every action syncs immediately across all 5 operational views.',
      },
      cardKitchenTitle: 'My Kitchen Desk',
      cardKitchenDesc: 'Flag expected surplus 2–3 hours before closing and confirm batches with photo estimation & QR labels.',
      cardKitchenCta: 'Open My Kitchen',
      cardMyTwinTitle: 'My 3D Food Twin',
      cardMyTwinDesc: 'Inspect your kitchen’s cooling curve, VOC gas index, and 240-minute danger clock in 3D.',
      cardMyTwinCta: 'Open My 3D Twin',
      cardRequestsTitle: 'Meal Requests',
      cardRequestsDesc: 'Request meals for your residents, filter allergies, and confirm delivery receipt.',
      cardRequestsCta: 'Open Meal Requests',
      cardDeliveryMapTitle: 'Delivery Map',
      cardDeliveryMapDesc: 'Track incoming volunteer scooters and view verified deliveries headed to your centre.',
      cardDeliveryMapCta: 'Open Delivery Map',
      cardDriverDeskTitle: 'My Dispatches',
      cardDriverDeskDesc: 'Review pickup alerts, verify QR handovers at restaurants and centres, and complete stops.',
      cardDriverDeskCta: 'Open My Dispatches',
      cardRouteMapTitle: 'Route Map',
      cardRouteMapDesc: 'Navigate live Bengaluru pickup and drop-off routes between kitchens, hubs, and centres.',
      cardRouteMapCta: 'Open Route Map',
      cardHubDeskTitle: 'Hub Desk',
      cardHubDeskDesc: 'Run probe temperature and aroma checks on inbound food crates before Leg 2 dispatch.',
      cardHubDeskCta: 'Open Hub Desk',
      cardHubMapTitle: 'Hub Map',
      cardHubMapDesc: 'Monitor inbound restaurants, the Hub pool reserve, and live delivery scooters across the zone.',
      cardHubMapCta: 'Open Hub Map',
      openDeskBtn: 'Open Desk',
      openMapBtn: 'Open Map',
      noQueueItems: 'No active items in this queue right now.',
      yourKitchenLabel: 'Your Kitchen',
      yourCentreLabel: 'Your Centre',
      yourDriverLabel: 'Active Driver',
    },
    areaPool: {
      title: 'Area Pool Command & Flow Pipeline',
      subtitle:
        'Aggregates verified surplus from local kitchens into one shared reserve, removes unsafe batches automatically, and allocates meals to Ashrams and individuals.',
      clockLabel: 'Clock',
      simulateWave: 'Simulate 455-Meal Wave',
      pauseWave: 'Pause Wave',
      resumeWave: 'Resume Wave',
      runSmartMatch: 'Run Smart Match',
      plus15m: '+15m Clock',
      mapBtn: 'Map',
      unallocated: 'unallocated',
      matched: 'matched',
      communityDemand: 'Community Demand',
      openLabel: 'open',
      activeRequests: 'active requests',
      poolBuffer: 'servings pool buffer',
      shortfall: 'servings shortfall',
      hubReserve: 'Hub Reserve',
      routedLabel: 'routed',
      expectedStepA: 'Expected Step A',
      safeWindowFilter: 'Safe Window Filter',
      over2hSafe: '> 2h Safe',
      oneToTwoUrgent: '1–2h Urgent',
      under1hDirect: '< 1h Direct-Only',
      pipelineTitle: 'Live Pool Allocation Pipeline',
      pipelineSub:
        'Select any kitchen batch on the left to inspect compatible requests, or dispatch directly to open Ashrams and individuals.',
      inboundKitchens: 'Inbound Kitchens',
      outboundRequests: 'Community Requests',
      hubCoreTitle: 'Verified Pool Reserve',
      verifiedServings: 'verified servings',
      capLabel: 'Hub capacity',
      horizonTitle: '4-Hour Pool Shelf-Life Forecast',
      horizonSub: 'Safe servings remaining if not dispatched',
      nowLabel: 'Now',
      matchNowShort: 'Match',
      matchedFull: 'Matched',
      compatibleHint: 'Diet & safety compatible with selected batch',
      noCompatibleNeed: 'Check diet or open requests',
      requestFromPoolTitle: 'Request Meals from Area Pool',
      requestFromPoolSub:
        'Ashrams or individuals pull directly from the verified pool and trigger smart dispatch.',
      ashramTemple: 'Ashram / Temple',
      individualFamily: 'Individual / Family',
      recipient: 'Recipient',
      newWalkIn: 'New / Walk-in',
      nameOptional: 'Name (Optional)',
      mealsNeeded: 'Meals Needed',
      dietNeed: 'Diet Need',
      requestAndMatch: 'Request & Match',
      directAllocTitle: 'Direct Batch-to-Request Allocation',
      directAllocSub:
        'Assign a specific unallocated batch to an open request. Spoilage, diet, and allergen rules remain strictly enforced.',
      sourceBatch: 'Source Batch',
      noFreeBatches: 'No unallocated batches',
      targetRequest: 'Target Request',
      allRequestsMatched: 'All requests matched',
      servingsLabel: 'Servings',
      dispatchNote: 'Dispatch Note',
      allocateNow: 'Allocate Now',
      ledgerTitle: 'Pool Supply Ledger',
      tabReady: 'Pool Ready',
      tabTransit: 'In Transit / Done',
      tabExpected: 'Expected Step A',
      tabExpired: 'Expired',
      sortShortSafe: 'Shortest Safe Window',
      sortLargest: 'Largest Servings',
      sortNewest: 'Most Recent',
      emptyLedgerTitle: 'No batches match your filters in this zone.',
      emptyLedgerHint:
        'Clear your filters or click "Simulate 455-Meal Wave" above to stream fresh batches into the Hub Pool.',
      colBatchKitchen: 'Batch & Kitchen',
      colDishesDiet: 'Dishes & Diet',
      colAllocation: 'Allocation',
      colSafetyWindow: 'Safety Window',
      colRouting: 'Routing',
      colInspect: 'Inspect',
      directPriority: 'Direct Priority',
      viaHubRecheck: 'Via Hub Recheck',
      allergensLabel: 'Allergens',
    },
    restaurant: {
      heading: 'Kitchen Surplus Desk',
      stepATitle: 'Step A · 2–3 Hours Before Closing',
      stepADesc: 'Flag expected surplus early so nearby centres and hubs can prepare.',
      stepBTitle: 'Step B · At Closing Confirmation',
      stepBDesc:
        'Upload or take a photo for Gemini dish estimation, then verify cooked time, storage, and temperature.',
      analyzePhoto: 'Analyze Photo with Gemini',
      tryDemoPhoto: 'Use Sample Kitchen Photo',
      manualEntry: 'Enter Manually',
      blockRedWarning:
        'Blocked: Danger clock exceeds 240 min or gas index is critical. Red batches cannot be listed.',
      listBatch: 'Confirm & List Surplus Batch',
      uploadPhoto: 'Upload / Take Photo',
      analyzingGemini: 'Analyzing with Gemini...',
      expectedDishLabel: 'Expected Dish Summary',
      dietLabel: 'Veg / Non-Veg',
      estPeopleLabel: 'Estimated People Served',
      foodCategoryLabel: 'Food Category',
      flagExpectedBtn: 'Flag Expected Surplus in Area Pool',
      goToStepB: 'Go to Step B',
      pendingExpectedTitle: 'Your expected batches awaiting closing confirmation',
      confirmedDishesLabel: 'Confirmed Dishes (Review & Edit)',
      finalServingsLabel: 'Final Servings',
      dietClassLabel: 'Diet Classification',
      cookedAgoLabel: 'Cooked How Long Ago? (Mandatory)',
      minAgo: 'min ago',
      storageAndTempLabel: 'Storage Method & Start Temp',
      coveredVessel: 'Covered Vessel',
      insulatedHotbox: 'Insulated Hot-Box',
      uncovered: 'Uncovered',
      coolingProfileLabel: 'Food Type (Cooling Profile)',
      pickupWindowLabel: 'Pickup Window',
      allergensPresentLabel: 'Allergens Present',
      yourKitchenBatches: "Your Kitchen's Batches & QR Labels",
      scopedHint: 'Only batches and pickup QR codes for this kitchen are shown here.',
      noBatchesYet: 'No active batches listed from this kitchen yet. Use Step A or Step B to list surplus food.',
      confirmStepB: 'Confirm Step B',
      blockedRedBtn: 'Blocked — Red Batch Cannot Be Listed',
      confirmationBannerTitle: 'Confirmed & Dispatched to Area Pool',
      confirmationBannerPool: 'Added to Area Pool',
      confirmationBannerDriver: 'Pickup message sent to driver',
      dishPlaceholder: 'e.g. Steamed Rice, Dal Tadka, Veg Sabzi, Chapati',
      stepADishPlaceholder: 'e.g. Steamed Rice, Sambar, Beans Palya & Roti',
    },
    centre: {
      heading: 'Community Dining & Requests',
      dignityCaption: 'Fresh, warm meals served with dignity across Bengaluru.',
      nearbyFood: 'Food Available Nearby',
      nearbySub: 'Live surplus sorted by road distance from',
      safeBatchesCount: 'safe batches',
      noNearbyMsg:
        'No unallocated confirmed batches nearby right now. Submit a request and you will be matched as soon as restaurants confirm.',
      requestForm: 'Request Meals',
      requestSub:
        'Submitting automatically matches safe nearby batches and alerts a volunteer or partner driver.',
      peopleCount: 'Number of People',
      neededWithin: 'Needed Within',
      dietRequirements: 'Dietary Requirements',
      allergiesExclude: 'Allergies to Exclude (Hard Safety Rule)',
      submitRequest: 'Submit Meal Request',
      liveDeliveriesTitle: 'Live Incoming Deliveries & Receipt Confirmation',
      liveDeliveriesSub: 'Track matched batches in transit and confirm receipt upon arrival.',
      noDeliveriesMsg:
        'No deliveries currently assigned to this centre. Submit a request above to start a tracked delivery.',
      servingsReceived: 'Servings Received',
      issueOptional: 'Optional Issue Report',
      confirmReceipt: 'Confirm Receipt',
      receiptConfirmedMsg: 'Delivery received and confirmed.',
      templePointBanner: 'Temple-Side Serving Point · Volunteer Proxy Request',
      templePointDesc:
        'This serving point has no dedicated smartphone user. Log your volunteer name below to coordinate receipt on site.',
      capacityPeople: 'Capacity',
      openUntil: 'Open until',
      availableServings: 'servings available',
    },
    driver: {
      heading: 'Volunteer & Delivery Dispatch',
      bannerSub: 'NGO Volunteers & Simulated Bike/Cab Partners',
      signedInAs: 'Signed in as',
      noPickupsTitle: 'No pickups assigned to you right now',
      noPickupsSub:
        'New pickup alerts appear here automatically with a 3-minute accept countdown as soon as the Hub or Coordinator assigns a route.',
      incomingAlert: 'New Rescue Dispatch',
      accept: 'Accept Pickup',
      decline: 'Decline',
      scanQr: 'Scan Batch QR',
      confirmPickup: 'Confirm Pickup',
      confirmDrop: 'Confirm Drop-Off',
      autoReassignNote: 'Auto-reassigns if no response within 3 minutes.',
      autoReassignIn: 'Auto-reassign in',
      simulateTimeout: 'Simulate 3-Min No-Response Reassign',
      orderedStops: 'Ordered Stops',
      qrHandoverTitle: 'QR Handover Verification',
      scanLabelFor: 'Scan label for',
      deliveredVerified: 'Delivered & QR Verified',
      awaitingHubTitle: 'Awaiting Hub Safety Recheck',
      awaitingHubSub:
        'Switch to the Hub role to verify temperature and dispatch Leg 2 to the centre.',
      acceptToUnlock: 'Accept the dispatch alert above to unlock QR pickup scanning.',
      directExpress: 'Direct Express (Skips Hub — Short Safe Window)',
      viaHubLeg: 'Via Hub · Leg',
      nextStopPrompt: 'Next stop · Scan QR to confirm handover',
      completedStopPrompt: 'scanned & verified',
      upcomingStopPrompt: 'Upcoming stop',
      pickupAlertMessage: 'New surplus uploaded to Area Pool — ready for pickup at kitchen.',
    },
    hub: {
      heading: 'Basavanagudi Cold-Chain & Sort Hub',
      recheckTitle: 'Incoming Safety Recheck',
      acceptDispatch: 'Accept & Dispatch Leg 2',
      rejectSpoiled: 'Reject & Mark Expired',
      emptyQueue:
        'All batches at the hub have been inspected and dispatched. Incoming Leg 1 pickups will appear here as drivers drop them off.',
      destination: 'Destination',
      probeTemp: 'Probe Temp (°C)',
      lookAroma: 'Look & Aroma Check',
      fresh: 'Fresh',
      concern: 'Concern',
      packagingSeal: 'Packaging Seal',
      intact: 'Intact',
      damaged: 'Damaged',
      inspectorNotes: 'Inspector Notes',
      incomingTitle: 'Incoming & Kitchen-Sent Batches',
      noIncoming: 'No batches currently inbound to the hub.',
      inspectTwinBtn: 'Inspect 3D Twin',
      markArrived: 'Mark Arrived at Hub',
      acceptToPool: 'Approve into Hub Pool',
      verifiedPoolTitle: 'Verified & Pooled at Hub',
      driverAssigned: 'Driver',
      expectedUpcoming: 'Expected from Kitchens',
    },
    admin: {
      heading: 'Bengaluru Rescue Operations',
      subtitle:
        'Real-time overview across kitchens, hubs, centres, volunteers, and safety alarms.',
      servingsRescued: 'Servings rescued',
      peopleServed: 'People served',
      foodExpired: 'Food expired',
      activeDrivers: 'Active drivers',
      avgDeliveryTime: 'Avg delivery time',
      unmetRequests: 'Unmet requests',
      runAutoMatch: 'Run Smart Matching',
      overrideTitle: 'Admin Score Override (Safety Rules Always Enforced)',
      overrideSub:
        'Override score ranking to prioritize a centre. Diet, allergen, open-status, and 240-min arrival safety rules can never be bypassed.',
      safetyAlarms: 'Safety Alarms',
      unacknowledged: 'unacknowledged',
      acknowledge: 'Acknowledge',
      acknowledged: 'Acknowledged',
      matchingDecisions: 'Matching Decisions & Explanations',
      matchingWeights:
        'Weights: Urgency 35% · Safe time left 30% · Distance 20% · Quantity fit 15%. Supports splitting batches across centres.',
      selectBatch: 'Select Batch',
      selectRequest: 'Select Centre Request',
      servingsAllocate: 'Servings to Allocate',
      overrideReason: 'Override Reason',
      validateOverrideBtn: 'Validate Safety & Apply Override',
      fullBatchHistory: 'Full Batch History',
      activityLog: 'Activity Log',
      eventsCount: 'events',
      matchesCount: 'matches',
    },
    foodTwin: {
      yourKitchenBatch: 'Your Kitchen Batch',
      inspectBatch: 'Inspect Batch',
      noKitchenBatches:
        'No batches listed for this kitchen yet — list one in My Kitchen first.',
      play: 'Play',
      pause: 'Pause',
      reset0h: 'Reset 0h',
      muted: 'Muted',
      soundOn: 'Sound on',
      elapsedCooked: 'Elapsed since cooked',
      until240m: 'Until 240m limit',
      insideDangerZone: 'Inside 5–60°C danger zone',
      above60Hot: 'Above 60°C hot zone',
      coolingCurveTitle: 'Cooling Curve (°C) · 5–60°C Danger Band',
      gasCurveTitle: 'VOC Gas Index (0–100) Over Time',
      alertThreshold: 'Alert ≥ 65',
      sensorSourceTitle: 'Sensor Data Source',
      simulated: 'Simulated',
      liveDevice: 'Live device',
      liveJsonHint:
        'Paste a live IoT reading JSON below. High gas readings can escalate status to amber or red, never make it safer.',
      applyLiveReading: 'Apply Live Device Reading',
      simParamsTitle: 'Simulation Parameters',
      foodTypeLabel: 'Food Type',
      cookedTimeLabel: 'Cooked Time',
      vesselLidLabel: 'Vessel Lid',
      covered: 'Covered',
      uncovered: 'Uncovered',
      startTempLabel: 'Start Temp',
      roomTempLabel: 'Room Temp',
      ambientHumidityLabel: 'Ambient Humidity',
      reheatRuleNote: 'Reheating raises temperature, never resets danger clock',
      reheatBtn: 'Reheat to 82°C',
      doNotServeTitle: 'DO NOT SERVE — Spoilage Threshold Crossed',
      doNotServeSuffix:
        'Discard immediately. This batch is blocked from matching and delivery.',
      muteAlarm: 'Mute Alarm',
      alarmMuted: 'Alarm Muted',
      webglPaused: '3D Viewport Paused (WebGL Unavailable)',
      telemetryActiveBelow: 'Live cooling and spoilage telemetry remains active below.',
      orbitHint: 'Drag to orbit · Scroll or pinch to zoom',
      thaliPlateSummary: 'Rice · Dal · Sabzi · Roti',
      coveredK: 'Covered (k=0.012)',
      uncoveredK: 'Uncovered (k=0.020)',
    },
    map: {
      poolSimMode: 'Pool Sim',
      dispatchMode: 'Dispatch',
      searchPlaceholder: 'Find kitchen, centre, driver, batch...',
      sim7Kitchens: 'Simulate 7 Kitchens → Hub (455 Meals)',
      poolingProgress: 'Pooling',
      plus30mAge: '+30m Age',
      matchPool: 'Match Pool',
      activeSurplusOnly: 'Active Surplus Only',
      allKitchens: 'All Kitchens',
      paperStyle: 'Street',
      blueprintStyle: 'OSM',
      layersBtn: 'Layers',
      layersLegendTitle: 'Map Layers & Legend',
      tabPool: 'Pool',
      tabInspector: 'Inspector',
      tabRoutes: 'Routes',
      focusBtn: 'Focus',
      liveHubPoolDash: 'Live Hub Pool Dashboard',
      mealsAvailable: 'meals available',
      pooledLabel: 'pooled',
      dispatchedLabel: 'dispatched',
      requestMealsHubTitle: 'Request Meals from Hub Pool',
      ashramBtn: 'Ashram',
      individualBtn: 'Individual',
      requestMealsCta: 'Request Meals from Hub',
      donatingKitchens: 'Donating Kitchens',
      expiredPruned: 'Expired pruned',
      selectMarkerTitle: 'Select any marker or route',
      selectMarkerDesc:
        'Tap a kitchen, Area Pool hub, centre, or driver on the map to inspect road distance, batches, and 3D food twins.',
      activeFoodBatches: 'Active Food Batches',
      batchesAtHub: 'Batches at Hub',
      requestsAndDeliveries: 'Requests & Deliveries',
      assignedDeliveries: 'Assigned Deliveries',
      noActiveRoutes:
        'No active routes yet. Click Start Demo or Match Pool to begin.',
      quickInspectBatches: 'Quick Inspect Active Batches',
      kitchensCount: 'Kitchens',
      poolCount: 'Pool',
      needCount: 'Need',
      routesCount: 'Routes',
      readyPromptTitle: 'Bengaluru Map Ready',
      readyPromptSub: 'Click Start Demo to begin live surplus pooling and rescue routes.',
    },
  },
  hi: {
    appName: 'अन्न सेवा',
    tagline: 'अच्छा भोजन, सही लोगों तक, समय पर।',
    demoDataLabel: 'डेमो डेटा',
    safetyNote:
      'सिमुलेशन और सेंसर रीडिंग केवल मार्गदर्शन हैं, भोजन की सुरक्षा का प्रमाण नहीं। संदेह होने पर भोजन न परोसें।',
    roles: {
      restaurant: 'रेस्तरां',
      centre: 'केंद्र',
      driver: 'ड्राइवर / स्वयंसेवक',
      hub: 'हब',
      admin: 'एडमिन',
    },
    tabs: {
      home: 'होम',
      workspace: 'कार्य डेस्क',
      deskByRole: {
        restaurant: 'मेरी रसोई',
        centre: 'भोजन अनुरोध',
        driver: 'मेरे कार्य',
        hub: 'हब डेस्क',
        admin: 'एडमिन डेस्क',
      },
      mobileDesk: 'डेस्क',
      foodTwin: '3D फ़ूड ट्विन',
      myFoodTwin: 'मेरा 3D ट्विन',
      mobileTwin: '3D ट्विन',
      areaPool: 'एरिया पूल',
      mobilePool: 'पूल',
      bengaluruMap: 'बेंगलुरु मैप',
      routeMap: 'रूट मैप',
      deliveryMap: 'डिलीवरी मैप',
      hubMap: 'हब मैप',
      mobileMap: 'मैप',
    },
    nav: {
      eveningSim: 'डेमो शुरू करें',
      pool: 'पूल',
      alarm: 'अलार्म',
      alarms: 'अलार्म',
      rolesTitle: 'भूमिकाएँ',
      modulesTitle: 'मॉड्यूल',
      mapAndSim: 'बेंगलुरु मैप और सिमुलेशन',
      backTo: 'वापस जाएं:',
    },
    status: {
      SAFE: 'सुरक्षित (SAFE)',
      USE_NOW: 'अभी उपयोग करें (USE NOW)',
      DO_NOT_SERVE: 'न परोसें (DO NOT SERVE)',
    },
    common: {
      servings: 'थालियाँ',
      servShort: 'थाली',
      meals: 'भोजन',
      free: 'उपलब्ध',
      routed: 'भेजा गया',
      safeLeft: 'शेष सुरक्षित',
      safeTimeLeft: 'शेष सुरक्षित समय',
      minutes: 'मिनट',
      veg: 'शाकाहारी',
      nonVeg: 'मांसाहारी',
      mixed: 'मिश्रित',
      inspect3d: '3D ट्विन',
      resetDemo: 'डेमो रीसेट',
      startDemo: 'डेमो शुरू करें',
      runEveningSim: 'डेमो शुरू करें',
      pauseSim: 'रोकें',
      resumeSim: 'जारी रखें',
      speed: 'गति',
      open: 'खुला',
      closed: 'बंद',
      dangerClock: 'खतरा घड़ी',
      temperature: 'तापमान',
      gasIndex: 'गैस सूचकांक',
      humidity: 'नमी',
      expected: 'अपेक्षित',
      confirmed: 'पुष्ट',
      expired: 'समाप्त',
      allAreas: 'क्षेत्र',
      volunteerAssisted: 'स्वयंसेवक द्वारा सहायता',
      noPhonePoint: 'स्थल पर फोन नहीं',
      simulatedPartner: 'सिमुलेटेड पार्टनर',
      active: 'सक्रिय',
      searchPlaceholder: 'बैच आईडी, रसोई या व्यंजन खोजें...',
      clear: 'साफ़ करें',
      all: 'सभी',
      closes: 'बंद होने का समय',
      needed: 'आवश्यक',
      allocated: 'आवंटित',
      received: 'प्राप्त',
      completed: 'पूर्ण',
      status: 'स्थिति',
    },
    landing: {
      heroTitle: 'बेंगलुरु नगर',
      heroSubtitle:
        '3D कूलिंग और खराब होने की निगरानी के साथ बेंगलुरु में लाइव अतिरिक्त भोजन बचाव प्रणाली।',
      kitchens: 'रसोइयाँ',
      confirmedServingsLabel: 'पुष्ट थालियाँ',
      expectedLabel: 'अपेक्षित',
      communityCentres: 'सामुदायिक केंद्र',
      tabSurplusRescue: 'भोजन बचाव',
      tabFoodTwin: '3D फ़ूड ट्विन',
      neighbourhood: 'इलाका',
      dietaryFilter: 'आहार फ़िल्टर',
      allDiets: 'सभी आहार',
      vegOnly: 'केवल शाकाहारी',
      nonVegMixed: 'मांसाहारी / मिश्रित',
      activeNeed: 'सक्रिय मांग',
      centresOpen: 'केंद्र',
      served: 'परोसा गया',
      matchFoodBtn: 'भोजन मिलाएँ',
      matchNowBtn: 'अभी मिलाएँ',
      inspect3dBtn: '3D देखें',
      featuredModules: 'मुख्य मॉड्यूल',
      curatedAcross: 'बेंगलुरु भर में समन्वित',
      cardTwinTitle: '3D फ़ूड ट्विन',
      cardTwinDesc:
        'कूलिंग वक्र, गैस सेंसर, 300x सिमुलेशन और लाइव डिवाइस JSON के साथ 3D थाली देखें।',
      cardTwinCta: '3D ट्विन खोलें',
      cardPoolTitle: 'एरिया पूल',
      cardPoolDesc:
        'जुड़ी रसोइयों से लाइव पूल में भोजन का प्रवाह, आहार विभाजन और सुरक्षित समय देखें।',
      cardPoolCta: 'पूल देखें',
      cardMapTitle: 'बेंगलुरु मैप',
      cardMapDesc:
        'बसवनागुड़ी–जयनगर में 8 रसोइयाँ, 1 हब, केंद्र और चलते स्वयंसेवक वाहन देखें।',
      cardMapCta: 'लाइव मैप खोलें',
      liveBatchesTitle: 'लाइव बेंगलुरु अतिरिक्त बैच',
      liveBatchesSub:
        'सुरक्षा 5°C–60°C खतरा घड़ी और कूलिंग प्रोफ़ाइल से तय होती है—फ़ोटो से नहीं।',
      mobileConfirmed: 'पुष्ट',
      mobileExpected: 'अपेक्षित',
      mobilePreClose: 'बंद से पहले',
      mobileServed: 'परोसा गया',
      mobileOpen: 'खुले',
      mobileRoleDesks: 'भूमिका डेस्क',
      mobileCuratedBatches: 'लाइव बैच',
      mobileRunSim: 'सिम चलाएँ',
      switchRoleDeskTitle: 'भूमिका डेस्क बदलें',
      switchRoleDeskSub: 'हर कार्य सभी 5 संचालन दृश्यों में तुरंत सिंक होता है।',
      runSmartAcross: 'पूरे बेंगलुरु में स्मार्ट मैचिंग चलाएँ',
    },
    roleHome: {
      activeDeskBadge: 'सक्रिय भूमिका कार्यक्षेत्र',
      roleHeroSubtitle: {
        restaurant: 'बंद होने से पहले संभावित भोजन दर्ज करें और अपनी रसोई का 3D कूलिंग ट्विन देखें।',
        centre: 'अपने केंद्र के लिए सुरक्षित भोजन का अनुरोध करें और लाइव डिलीवरी ट्रैक करें।',
        driver: 'पास के पिकअप स्वीकार करें, बैच QR कोड स्कैन करें और सुरक्षित डिलीवरी पूरी करें।',
        hub: 'आने वाले बैच की जाँच करें, एरिया पूल संतुलित करें और चरण 2 डिस्पैच चलाएँ।',
        admin: '3D कूलिंग और खराब होने की निगरानी के साथ बेंगलुरु में लाइव अतिरिक्त भोजन बचाव प्रणाली।',
      },
      roleQueueTitle: {
        restaurant: 'आपकी रसोई के सक्रिय बैच',
        centre: 'आपके केंद्र के पास सुरक्षित भोजन',
        driver: 'आपके निर्धारित डिस्पैच कार्य',
        hub: 'हब जांच और ज़ोन पूल बैच',
        admin: 'लाइव बेंगलुरु अतिरिक्त बैच',
      },
      roleQueueSub: {
        restaurant: 'केवल आपकी चुनी हुई रसोई के बैच — 5°C–60°C खतरा घड़ी से सुरक्षा आंकी जाती है।',
        centre: 'आपके केंद्र के पास उपलब्ध सुरक्षित और सत्यापित भोजन बैच।',
        driver: 'आपके वाहन को सौंपे गए सक्रिय पिकअप और डिलीवरी पड़ाव।',
        hub: 'इस क्षेत्र में हब सुरक्षा जांच या आवंटन के लिए प्रतीक्षारत बैच।',
        admin: 'सुरक्षा 5°C–60°C खतरा घड़ी और कूलिंग प्रोफ़ाइल से तय होती है—फ़ोटो से नहीं।',
      },
      roleActionTitle: {
        restaurant: 'आपकी रसोई नियंत्रण',
        centre: 'केंद्र कार्य',
        driver: 'ड्राइवर कार्य',
        hub: 'हब समन्वयक नियंत्रण',
        admin: 'भूमिका डेस्क बदलें',
      },
      roleActionSub: {
        restaurant: 'यहाँ पुष्ट किया गया हर बैच हब और मैचिंग में तुरंत दिखता है।',
        centre: 'कभी भी भोजन का अनुरोध करें या आने वाली डिलीवरी देखें।',
        driver: 'सीधे QR स्कैनर या लाइव बेंगलुरु रूट मैप खोलें।',
        hub: 'आने वाले बैच जांचें, एरिया पूल देखें या स्मार्ट मैचिंग चलाएँ।',
        admin: 'हर कार्य सभी 5 संचालन दृश्यों में तुरंत सिंक होता है।',
      },
      cardKitchenTitle: 'मेरी रसोई डेस्क',
      cardKitchenDesc: 'बंद होने से पहले संभावित भोजन दर्ज करें और फ़ोटो व QR लेबल से पुष्टि करें।',
      cardKitchenCta: 'मेरी रसोई खोलें',
      cardMyTwinTitle: 'मेरा 3D फ़ूड ट्विन',
      cardMyTwinDesc: 'अपनी रसोई का कूलिंग वक्र, गैस सूचकांक और 240-मिनट खतरा घड़ी 3D में देखें।',
      cardMyTwinCta: 'मेरा 3D ट्विन खोलें',
      cardRequestsTitle: 'भोजन अनुरोध',
      cardRequestsDesc: 'अपने केंद्र के लिए भोजन मांगें, एलर्जी फ़िल्टर लगाएँ और प्राप्ति की पुष्टि करें।',
      cardRequestsCta: 'भोजन अनुरोध खोलें',
      cardDeliveryMapTitle: 'डिलीवरी मैप',
      cardDeliveryMapDesc: 'आपके केंद्र की ओर आ रहे स्वयंसेवक वाहनों और डिलीवरी को लाइव देखें।',
      cardDeliveryMapCta: 'डिलीवरी मैप खोलें',
      cardDriverDeskTitle: 'मेरे कार्य',
      cardDriverDeskDesc: 'नए पिकअप अलर्ट देखें, QR स्कैन से हैंडओवर सत्यापित करें और रूट पूरा करें।',
      cardDriverDeskCta: 'मेरे कार्य खोलें',
      cardRouteMapTitle: 'रूट मैप',
      cardRouteMapDesc: 'रसोई, हब और केंद्रों के बीच लाइव बेंगलुरु पिकअप और डिलीवरी मार्ग देखें।',
      cardRouteMapCta: 'रूट मैप खोलें',
      cardHubDeskTitle: 'हब डेस्क',
      cardHubDeskDesc: 'आने वाले भोजन बैचों का तापमान और गंध जांचकर चरण 2 के लिए भेजें।',
      cardHubDeskCta: 'हब डेस्क खोलें',
      cardHubMapTitle: 'हब मैप',
      cardHubMapDesc: 'दान करने वाली रसोइयाँ, हब पूल भंडार और लाइव डिलीवरी वाहन देखें।',
      cardHubMapCta: 'हब मैप खोलें',
      openDeskBtn: 'डेस्क खोलें',
      openMapBtn: 'मैप खोलें',
      noQueueItems: 'इस सूची में अभी कोई सक्रिय आइटम नहीं है।',
      yourKitchenLabel: 'आपकी रसोई',
      yourCentreLabel: 'आपका केंद्र',
      yourDriverLabel: 'सक्रिय ड्राइवर',
    },
    areaPool: {
      title: 'एरिया पूल कमांड और फ़्लो पाइपलाइन',
      subtitle:
        'स्थानीय रसोइयों से पुष्ट अतिरिक्त भोजन को एक साझा पूल में एकत्र करता है, असुरक्षित बैच हटाता है, और आश्रमों व व्यक्तियों को आवंटित करता है।',
      clockLabel: 'घड़ी',
      simulateWave: '455-भोजन वेव चलाएँ',
      pauseWave: 'वेव रोकें',
      resumeWave: 'वेव जारी रखें',
      runSmartMatch: 'स्मार्ट मैच चलाएँ',
      plus15m: '+15 मिनट घड़ी',
      mapBtn: 'मैप',
      unallocated: 'शेष',
      matched: 'मिलान हुआ',
      communityDemand: 'सामुदायिक मांग',
      openLabel: 'खुला',
      activeRequests: 'सक्रिय अनुरोध',
      poolBuffer: 'थालियाँ अधिशेष',
      shortfall: 'थालियाँ कमी',
      hubReserve: 'हब भंडार',
      routedLabel: 'भेजा गया',
      expectedStepA: 'अपेक्षित चरण A',
      safeWindowFilter: 'सुरक्षित समय फ़िल्टर',
      over2hSafe: '> 2 घंटे सुरक्षित',
      oneToTwoUrgent: '1–2 घंटे शीघ्र',
      under1hDirect: '< 1 घंटा सीधा वितरण',
      pipelineTitle: 'लाइव पूल आवंटन पाइपलाइन',
      pipelineSub:
        'संगत अनुरोध देखने के लिए किसी रसोई बैच को चुनें, या खुले आश्रमों और व्यक्तियों को सीधे आवंटित करें।',
      inboundKitchens: 'आने वाली रसोइयाँ',
      outboundRequests: 'सामुदायिक अनुरोध',
      hubCoreTitle: 'पुष्ट पूल भंडार',
      verifiedServings: 'पुष्ट थालियाँ',
      capLabel: 'हब क्षमता',
      horizonTitle: '4-घंटे सुरक्षित शेल्फ-लाइफ़ पूर्वानुमान',
      horizonSub: 'यदि वितरण न हो तो शेष सुरक्षित थालियाँ',
      nowLabel: 'अभी',
      matchNowShort: 'मिलाएँ',
      matchedFull: 'पूर्ण मिलान',
      compatibleHint: 'चुने हुए बैच के अनुकूल',
      noCompatibleNeed: 'आहार या खुले अनुरोध देखें',
      requestFromPoolTitle: 'एरिया पूल से भोजन अनुरोध करें',
      requestFromPoolSub:
        'आश्रम या व्यक्ति सीधे पुष्ट पूल से भोजन मांग सकते हैं और तुरंत डिस्पैच शुरू कर सकते हैं।',
      ashramTemple: 'आश्रम / मंदिर',
      individualFamily: 'व्यक्ति / परिवार',
      recipient: 'प्राप्तकर्ता',
      newWalkIn: 'नया / सीधे अनुरोध',
      nameOptional: 'नाम (वैकल्पिक)',
      mealsNeeded: 'आवश्यक भोजन',
      dietNeed: 'आहार आवश्यकता',
      requestAndMatch: 'अनुरोध और मिलान करें',
      directAllocTitle: 'सीधा बैच-से-अनुरोध आवंटन',
      directAllocSub:
        'किसी उपलब्ध बैच को सीधे खुले अनुरोध से जोड़ें। सुरक्षा, आहार और एलर्जी नियम हमेशा लागू रहेंगे।',
      sourceBatch: 'स्रोत बैच',
      noFreeBatches: 'कोई मुक्त बैच नहीं',
      targetRequest: 'लक्ष्य अनुरोध',
      allRequestsMatched: 'सभी अनुरोध पूर्ण',
      servingsLabel: 'थालियाँ',
      dispatchNote: 'प्रेषण नोट',
      allocateNow: 'अभी आवंटित करें',
      ledgerTitle: 'पूल आपूर्ति खाता',
      tabReady: 'पूल में तैयार',
      tabTransit: 'रास्ते में / पूर्ण',
      tabExpected: 'अपेक्षित चरण A',
      tabExpired: 'समाप्त',
      sortShortSafe: 'सबसे कम सुरक्षित समय',
      sortLargest: 'अधिकतम थालियाँ',
      sortNewest: 'नवीनतम',
      emptyLedgerTitle: 'इस क्षेत्र में फ़िल्टर से कोई बैच नहीं मिला।',
      emptyLedgerHint:
        'फ़िल्टर हटाएँ या नए बैच जोड़ने के लिए ऊपर "455-भोजन वेव चलाएँ" पर क्लिक करें।',
      colBatchKitchen: 'बैच और रसोई',
      colDishesDiet: 'व्यंजन और आहार',
      colAllocation: 'आवंटन',
      colSafetyWindow: 'सुरक्षा समय',
      colRouting: 'मार्ग',
      colInspect: 'निरीक्षण',
      directPriority: 'सीधी प्राथमिकता',
      viaHubRecheck: 'हब जांच द्वारा',
      allergensLabel: 'एलर्जी',
    },
    restaurant: {
      heading: 'रसोई अतिरिक्त भोजन डेस्क',
      stepATitle: 'चरण A · बंद होने से 2–3 घंटे पहले',
      stepADesc: 'संभावित अतिरिक्त भोजन पहले दर्ज करें ताकि केंद्र और हब तैयार रहें।',
      stepBTitle: 'चरण B · बंद होने के समय पुष्टि',
      stepBDesc: 'फ़ोटो अपलोड करें, फिर पकाने का समय, भंडारण और तापमान सत्यापित करें।',
      analyzePhoto: 'Gemini से फ़ोटो विश्लेषण करें',
      tryDemoPhoto: 'नमूना रसोई फ़ोटो आज़माएँ',
      manualEntry: 'मैन्युअल दर्ज करें',
      blockRedWarning:
        'अवरुद्ध: खतरा घड़ी 240 मिनट से अधिक है। लाल बैच सूचीबद्ध नहीं हो सकते।',
      listBatch: 'बैच की पुष्टि और सूचीबद्ध करें',
      uploadPhoto: 'फ़ोटो अपलोड / लें',
      analyzingGemini: 'Gemini से विश्लेषण हो रहा है...',
      expectedDishLabel: 'अपेक्षित व्यंजन विवरण',
      dietLabel: 'शाकाहारी / मांसाहारी',
      estPeopleLabel: 'अनुमानित व्यक्ति',
      foodCategoryLabel: 'भोजन श्रेणी',
      flagExpectedBtn: 'एरिया पूल में अपेक्षित भोजन दर्ज करें',
      goToStepB: 'चरण B पर जाएँ',
      pendingExpectedTitle: 'पुष्टि के लिए प्रतीक्षारत अपेक्षित बैच',
      confirmedDishesLabel: 'पुष्ट व्यंजन (समीक्षा और संपादन)',
      finalServingsLabel: 'अंतिम थालियाँ',
      dietClassLabel: 'आहार प्रकार',
      cookedAgoLabel: 'कितनी देर पहले पकाया गया? (अनिवार्य)',
      minAgo: 'मिनट पहले',
      storageAndTempLabel: 'भंडारण और प्रारंभिक तापमान',
      coveredVessel: 'ढका हुआ बर्तन',
      insulatedHotbox: 'इंसुलेटेड हॉट-बॉक्स',
      uncovered: 'खुला बर्तन',
      coolingProfileLabel: 'भोजन प्रकार (कूलिंग प्रोफ़ाइल)',
      pickupWindowLabel: 'पिकअप समय',
      allergensPresentLabel: 'मौजूद एलर्जी तत्व',
      yourKitchenBatches: 'आपकी रसोई के बैच और QR लेबल',
      scopedHint: 'यहाँ केवल आपकी चुनी हुई रसोई के बैच और QR कोड दिखते हैं।',
      noBatchesYet: 'इस रसोई से अभी कोई सक्रिय बैच नहीं है।',
      confirmStepB: 'चरण B पुष्टि करें',
      blockedRedBtn: 'अवरुद्ध — लाल बैच सूचीबद्ध नहीं हो सकता',
      confirmationBannerTitle: 'पुष्ट और एरिया पूल में भेजा गया',
      confirmationBannerPool: 'एरिया पूल में जोड़ा गया',
      confirmationBannerDriver: 'डिलीवरी पार्टनर को संदेश भेजा गया',
      dishPlaceholder: 'उदा. स्टीम्ड राइस, दाल तड़का, सब्ज़ी, चपाती',
      stepADishPlaceholder: 'उदा. स्टीम्ड राइस, सांबर, बीन्स पल्या और रोटी',
    },
    centre: {
      heading: 'सामुदायिक भोजन एवं अनुरोध',
      dignityCaption: 'बेंगलुरु भर में सम्मान के साथ ताज़ा और पौष्टिक भोजन।',
      nearbyFood: 'पास में उपलब्ध भोजन',
      nearbySub: 'सड़क दूरी के अनुसार क्रमबद्ध उपलब्ध भोजन:',
      safeBatchesCount: 'सुरक्षित बैच',
      noNearbyMsg:
        'पास में कोई मुक्त पुष्ट बैच उपलब्ध नहीं है। अनुरोध दर्ज करें ताकि उपलब्ध होते ही मिलान हो सके।',
      requestForm: 'भोजन का अनुरोध करें',
      requestSub:
        'अनुरोध भेजने पर सुरक्षित बैच से स्वतः मिलान होता है और ड्राइवर को सूचना भेजी जाती है।',
      peopleCount: 'लोगों की संख्या',
      neededWithin: 'आवश्यक समय सीमा',
      dietRequirements: 'आहार आवश्यकताएँ',
      allergiesExclude: 'छोड़ी जाने वाली एलर्जी (अनिवार्य सुरक्षा)',
      submitRequest: 'अनुरोध भेजें',
      liveDeliveriesTitle: 'लाइव आने वाली डिलीवरी और प्राप्ति पुष्टि',
      liveDeliveriesSub: 'रास्ते में मौजूद बैच ट्रैक करें और पहुँचने पर पुष्टि करें।',
      noDeliveriesMsg: 'इस केंद्र के लिए अभी कोई सक्रिय डिलीवरी नहीं है।',
      servingsReceived: 'प्राप्त थालियाँ',
      issueOptional: 'वैकल्पिक समस्या विवरण',
      confirmReceipt: 'प्राप्ति की पुष्टि करें',
      receiptConfirmedMsg: 'डिलीवरी प्राप्त और पुष्ट की गई।',
      templePointBanner: 'मंदिर वितरण केंद्र · स्वयंसेवक सहायता अनुरोध',
      templePointDesc:
        'इस केंद्र पर समर्पित स्मार्टफोन उपयोगकर्ता नहीं है। समन्वय के लिए नीचे स्वयंसेवक का नाम दर्ज करें।',
      capacityPeople: 'क्षमता',
      openUntil: 'खुला समय',
      availableServings: 'थालियाँ उपलब्ध',
    },
    driver: {
      heading: 'स्वयंसेवक और डिलीवरी डिस्पैच',
      bannerSub: 'NGO स्वयंसेवक और सिमुलेटेड बाइक/कैब पार्टनर',
      signedInAs: 'लॉग इन:',
      noPickupsTitle: 'आपके लिए अभी कोई पिकअप निर्धारित नहीं है',
      noPickupsSub:
        'हब या समन्वयक द्वारा रूट सौंपे जाने पर 3-मिनट की समय-सीमा के साथ नया अलर्ट यहाँ दिखेगा।',
      incomingAlert: 'नया भोजन बचाव कार्य',
      accept: 'स्वीकार करें',
      decline: 'अस्वीकार करें',
      scanQr: 'QR कोड स्कैन करें',
      confirmPickup: 'पिकअप की पुष्टि करें',
      confirmDrop: 'डिलीवरी की पुष्टि करें',
      autoReassignNote: '3 मिनट में उत्तर न मिलने पर स्वतः दूसरे ड्राइवर को सौंपा जाएगा।',
      autoReassignIn: 'स्वतः मरु-नियोजन:',
      simulateTimeout: '3-मिनट समय-समाप्ति सिमुलेट करें',
      orderedStops: 'क्रमबद्ध पड़ाव',
      qrHandoverTitle: 'QR हैंडओवर सत्यापन',
      scanLabelFor: 'इसके लिए लेबल स्कैन करें:',
      deliveredVerified: 'डिलीवरी और QR सत्यापित',
      awaitingHubTitle: 'हब सुरक्षा जांच की प्रतीक्षा',
      awaitingHubSub: 'तापमान सत्यापित करने और चरण 2 भेजने के लिए हब भूमिका खोलें।',
      acceptToUnlock: 'QR स्कैन अनलॉक करने के लिए ऊपर दिया कार्य स्वीकार करें।',
      directExpress: 'सीधा एक्सप्रेस (हब के बिना — कम समय)',
      viaHubLeg: 'हब द्वारा · चरण',
      nextStopPrompt: 'अगला पड़ाव · हैंडओवर के लिए QR स्कैन करें',
      completedStopPrompt: 'स्कैन और सत्यापित',
      upcomingStopPrompt: 'आगामी पड़ाव',
      pickupAlertMessage: 'एरिया पूल में नया अतिरिक्त भोजन अपलोड किया गया — रसोई से पिकअप के लिए तैयार।',
    },
    hub: {
      heading: 'बसवनागुड़ी हब और सुरक्षा जाँच',
      recheckTitle: 'आने वाले बैच की सुरक्षा पुनर्जाँच',
      acceptDispatch: 'स्वीकार करें और भेजें',
      rejectSpoiled: 'अस्वीकार करें (समाप्त)',
      emptyQueue: 'हब में सभी बैचों की जांच हो चुकी है।',
      destination: 'गंतव्य',
      probeTemp: 'प्रोब तापमान (°C)',
      lookAroma: 'दिखावट और गंध जांच',
      fresh: 'ताज़ा',
      concern: 'संदेह',
      packagingSeal: 'पैकेजिंग सील',
      intact: 'सही',
      damaged: 'क्षतिग्रस्त',
      inspectorNotes: 'निरीक्षक नोट्स',
      incomingTitle: 'आने वाले और रसोई से भेजे गए बैच',
      noIncoming: 'हब की ओर आ रहे कोई बैच नहीं हैं।',
      inspectTwinBtn: '3D ट्विन देखें',
      markArrived: 'हब पर आगमन दर्ज करें',
      acceptToPool: 'हब पूल में स्वीकृत करें',
      verifiedPoolTitle: 'हब पूल में सत्यापित और उपलब्ध',
      driverAssigned: 'ड्राइवर',
      expectedUpcoming: 'रसोइयों से संभावित',
    },
    admin: {
      heading: 'बेंगलुरु बचाव संचालन',
      subtitle: 'रसोइयों, हब, केंद्रों, स्वयंसेवकों और सुरक्षा अलार्म का लाइव विवरण।',
      servingsRescued: 'बचाई गई थालियाँ',
      peopleServed: 'भोजन प्राप्त लोग',
      foodExpired: 'समाप्त भोजन',
      activeDrivers: 'सक्रिय ड्राइवर',
      avgDeliveryTime: 'औसत डिलीवरी समय',
      unmetRequests: 'लंबित अनुरोध',
      runAutoMatch: 'स्मार्ट मैचिंग चलाएँ',
      overrideTitle: 'एडमिन स्कोर ओवरराइड (सुरक्षा नियम हमेशा लागू)',
      overrideSub:
        'किसी केंद्र को प्राथमिकता देने के लिए स्कोर बदलें। आहार, एलर्जी और 240-मिनट सुरक्षा नियम कभी नहीं टाले जा सकते।',
      safetyAlarms: 'सुरक्षा अलार्म',
      unacknowledged: 'अपठित',
      acknowledge: 'स्वीकार करें',
      acknowledged: 'स्वीकृत',
      matchingDecisions: 'मैचिंग निर्णय और कारण',
      matchingWeights:
        'भार: तात्कालिकता 35% · शेष सुरक्षित समय 30% · दूरी 20% · मात्रा मिलान 15%।',
      selectBatch: 'बैच चुनें',
      selectRequest: 'केंद्र अनुरोध चुनें',
      servingsAllocate: 'आवंटित थालियाँ',
      overrideReason: 'ओवरराइड कारण',
      validateOverrideBtn: 'सुरक्षा जांचें और लागू करें',
      fullBatchHistory: 'पूर्ण बैच इतिहास',
      activityLog: 'गतिविधि लॉग',
      eventsCount: 'घटनाएँ',
      matchesCount: 'मिलान',
    },
    foodTwin: {
      yourKitchenBatch: 'आपकी रसोई का बैच',
      inspectBatch: 'बैच निरीक्षण',
      noKitchenBatches: 'इस रसोई के लिए अभी कोई बैच नहीं है।',
      play: 'चलाएँ',
      pause: 'रोकें',
      reset0h: '0h रीसेट',
      muted: 'म्यूट',
      soundOn: 'ध्वनि चालू',
      elapsedCooked: 'पकाने के बाद बीता समय',
      until240m: '240 मिनट की सीमा तक',
      insideDangerZone: '5–60°C खतरे के क्षेत्र में',
      above60Hot: '60°C से ऊपर सुरक्षित गर्म',
      coolingCurveTitle: 'कूलिंग वक्र (°C) · 5–60°C खतरा क्षेत्र',
      gasCurveTitle: 'समय के साथ VOC गैस सूचकांक (0–100)',
      alertThreshold: 'चेतावनी ≥ 65',
      sensorSourceTitle: 'सेंसर डेटा स्रोत',
      simulated: 'सिमुलेटेड',
      liveDevice: 'लाइव डिवाइस',
      liveJsonHint: 'नीचे लाइव IoT JSON पेस्ट करें। अधिक गैस रीडिंग स्थिति को केवल सख्त कर सकती है।',
      applyLiveReading: 'लाइव रीडिंग लागू करें',
      simParamsTitle: 'सिमुलेशन पैरामीटर',
      foodTypeLabel: 'भोजन प्रकार',
      cookedTimeLabel: 'पकाने का समय',
      vesselLidLabel: 'बर्तन का ढक्कन',
      covered: 'ढका हुआ',
      uncovered: 'खुला',
      startTempLabel: 'प्रारंभिक तापमान',
      roomTempLabel: 'कमरे का तापमान',
      ambientHumidityLabel: 'परिवेश नमी',
      reheatRuleNote: 'दोबारा गर्म करने से तापमान बढ़ता है, खतरा घड़ी रीसेट नहीं होती',
      reheatBtn: '82°C तक गर्म करें',
      doNotServeTitle: 'न परोसें — खराब होने की सीमा पार',
      doNotServeSuffix: 'तुरंत नष्ट करें। यह बैच वितरण से अवरुद्ध है।',
      muteAlarm: 'अलार्म बंद करें',
      alarmMuted: 'अलार्म शांत',
      webglPaused: '3D व्यूपोर्ट रुका हुआ (WebGL अनुपलब्ध)',
      telemetryActiveBelow: 'लाइव कूलिंग और खराब होने का डेटा नीचे सक्रिय है।',
      orbitHint: 'घुमाने के लिए खींचें · ज़ूम करने के लिए स्क्रॉल/पिंच करें',
      thaliPlateSummary: 'चावल · दाल · सब्ज़ी · रोटी',
      coveredK: 'ढका हुआ (k=0.012)',
      uncoveredK: 'खुला (k=0.020)',
    },
    map: {
      poolSimMode: 'पूल सिम',
      dispatchMode: 'डिस्पैच',
      searchPlaceholder: 'रसोई, केंद्र, ड्राइवर, बैच खोजें...',
      sim7Kitchens: '7 रसोइयाँ → हब सिमुलेट करें (455 भोजन)',
      poolingProgress: 'पूलिंग',
      plus30mAge: '+30 मिनट',
      matchPool: 'पूल मिलाएँ',
      activeSurplusOnly: 'केवल सक्रिय अतिरिक्त',
      allKitchens: 'सभी रसोइयाँ',
      paperStyle: 'स्ट्रीट',
      blueprintStyle: 'OSM',
      layersBtn: 'परतें',
      layersLegendTitle: 'मैप परतें और संकेत',
      tabPool: 'पूल',
      tabInspector: 'निरीक्षक',
      tabRoutes: 'रूट',
      focusBtn: 'फ़ोकस',
      liveHubPoolDash: 'लाइव हब पूल डैशबोर्ड',
      mealsAvailable: 'भोजन उपलब्ध',
      pooledLabel: 'एकत्रित',
      dispatchedLabel: 'प्रेषित',
      requestMealsHubTitle: 'हब पूल से भोजन मांगें',
      ashramBtn: 'आश्रम',
      individualBtn: 'व्यक्ति',
      requestMealsCta: 'हब से भोजन मांगें',
      donatingKitchens: 'दान करने वाली रसोइयाँ',
      expiredPruned: 'समाप्त हटाए गए',
      selectMarkerTitle: 'कोई मार्कर या रूट चुनें',
      selectMarkerDesc: 'दूरी, बैच और 3D ट्विन देखने के लिए मैप पर किसी बिंदु पर टैप करें।',
      activeFoodBatches: 'सक्रिय भोजन बैच',
      batchesAtHub: 'हब पर बैच',
      requestsAndDeliveries: 'अनुरोध और डिलीवरी',
      assignedDeliveries: 'निर्धारित डिलीवरी',
      noActiveRoutes: 'अभी कोई सक्रिय रूट नहीं है। शुरू करने के लिए डेमो शुरू करें दबाएँ।',
      quickInspectBatches: 'सक्रिय बैच तुरंत देखें',
      kitchensCount: 'रसोइयाँ',
      poolCount: 'पूल',
      needCount: 'मांग',
      routesCount: 'रूट',
      readyPromptTitle: 'बेंगलुरु मैप तैयार',
      readyPromptSub: 'लाइव भोजन पूल और डिलीवरी शुरू करने के लिए डेमो शुरू करें दबाएँ।',
    },
  },
  kn: {
    appName: 'ಅನ್ನ ಸೇವಾ',
    tagline: 'ಉತ್ತಮ ಆಹಾರ, ಸರಿಯಾದ ಜನರಿಗೆ, ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ.',
    demoDataLabel: 'ಡೆಮೊ ಡೇಟಾ',
    safetyNote:
      'ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು ಸೆನ್ಸರ್ ರೀಡಿಂಗ್‌ಗಳು ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ, ಆಹಾರ ಸುರಕ್ಷಿತವೆಂಬ ಪುರಾವೆಯಲ್ಲ. ಅನುಮಾನವಿದ್ದರೆ ಬಿಸಾಡಿ.',
    roles: {
      restaurant: 'ರೆಸ್ಟೋರೆಂಟ್',
      centre: 'ಕೇಂದ್ರ',
      driver: 'ಚಾಲಕ / ಸ್ವಯಂಸೇವಕ',
      hub: 'ಹಬ್',
      admin: 'ಆಡಳಿತ',
    },
    tabs: {
      home: 'ಮುಖಪುಟ',
      workspace: 'ಕಾರ್ಯಪೀಠ',
      deskByRole: {
        restaurant: 'ನನ್ನ ಅಡುಗೆಮನೆ',
        centre: 'ಊಟದ ವಿನಂತಿಗಳು',
        driver: 'ನನ್ನ ವಿತರಣೆಗಳು',
        hub: 'ಹಬ್ ಕಾರ್ಯಪೀಠ',
        admin: 'ಆಡಳಿತ ಕಾರ್ಯಪೀಠ',
      },
      mobileDesk: 'ಕಾರ್ಯಪೀಠ',
      foodTwin: '3D ಆಹಾರ ಟ್ವಿನ್',
      myFoodTwin: 'ನನ್ನ 3D ಟ್ವಿನ್',
      mobileTwin: '3D ಟ್ವಿನ್',
      areaPool: 'ಪ್ರದೇಶ ಪೂಲ್',
      mobilePool: 'ಪೂಲ್',
      bengaluruMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
      routeMap: 'ಮಾರ್ಗ ನಕ್ಷೆ',
      deliveryMap: 'ವಿತರಣಾ ನಕ್ಷೆ',
      hubMap: 'ಹಬ್ ನಕ್ಷೆ',
      mobileMap: 'ನಕ್ಷೆ',
    },
    nav: {
      eveningSim: 'ಡೆಮೊ ಪ್ರಾರಂಭಿಸಿ',
      pool: 'ಪೂಲ್',
      alarm: 'ಎಚ್ಚರಿಕೆ',
      alarms: 'ಎಚ್ಚರಿಕೆಗಳು',
      rolesTitle: 'ಪಾತ್ರಗಳು',
      modulesTitle: 'ವಿಭಾಗಗಳು',
      mapAndSim: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ ಮತ್ತು ಸಿಮ್ಯುಲೇಶನ್',
      backTo: 'ಹಿಂತಿರುಗಿ:',
    },
    status: {
      SAFE: 'ಸುರಕ್ಷಿತ (SAFE)',
      USE_NOW: 'ತಕ್ಷಣ ಬಳಸಿ (USE NOW)',
      DO_NOT_SERVE: 'ಬಡಿಸಬೇಡಿ (DO NOT SERVE)',
    },
    common: {
      servings: 'ಊಟಗಳು',
      servShort: 'ಊಟ',
      meals: 'ಊಟಗಳು',
      free: 'ಲಭ್ಯ',
      routed: 'ಕಳುಹಿಸಿದ',
      safeLeft: 'ಉಳಿದ ಸುರಕ್ಷಿತ',
      safeTimeLeft: 'ಉಳಿದ ಸುರಕ್ಷಿತ ಸಮಯ',
      minutes: 'ನಿಮಿಷ',
      veg: 'ಸಸ್ಯಾಹಾರಿ',
      nonVeg: 'ಮಾಂಸಾಹಾರಿ',
      mixed: 'ಮಿಶ್ರ',
      inspect3d: '3D ಟ್ವಿನ್',
      resetDemo: 'ಡೆಮೊ ಮರುಹೊಂದಿಸಿ',
      startDemo: 'ಡೆಮೊ ಪ್ರಾರಂಭಿಸಿ',
      runEveningSim: 'ಡೆಮೊ ಪ್ರಾರಂಭಿಸಿ',
      pauseSim: 'ವಿರಾಮ',
      resumeSim: 'ಮುಂದುವರಿಸಿ',
      speed: 'ವೇಗ',
      open: 'ತೆರೆದಿದೆ',
      closed: 'ಮುಚ್ಚಿದೆ',
      dangerClock: 'ಅಪಾಯದ ಗಡಿಯಾರ',
      temperature: 'ತಾಪಮಾನ',
      gasIndex: 'ಅನಿಲ ಸೂಚ್ಯಂಕ',
      humidity: 'ತೇವಾಂಶ',
      expected: 'ನಿರೀಕ್ಷಿತ',
      confirmed: 'ದೃಢೀಕೃತ',
      expired: 'ಅವಧಿ ಮೀರಿದೆ',
      allAreas: 'ಪ್ರದೇಶ',
      volunteerAssisted: 'ಸ್ವಯಂಸೇವಕರ ಸಹಾಯ',
      noPhonePoint: 'ಸ್ಥಳದಲ್ಲಿ ಫೋನ್ ಇಲ್ಲ',
      simulatedPartner: 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಪಾಲುದಾರ',
      active: 'ಸಕ್ರಿಯ',
      searchPlaceholder: 'ಬ್ಯಾಚ್ ಸಂಖ್ಯೆ, ಅಡುಗೆಮನೆ ಅಥವಾ ಖಾದ್ಯ ಹುಡುಕಿ...',
      clear: 'ತೆರವುಗೊಳಿಸಿ',
      all: 'ಎಲ್ಲಾ',
      closes: 'ಮುಚ್ಚುವ ಸಮಯ',
      needed: 'ಅಗತ್ಯ',
      allocated: 'ಹಂಚಿಕೆ',
      received: 'ಸ್ವೀಕರಿಸಿದ',
      completed: 'ಪೂರ್ಣ',
      status: 'ಸ್ಥಿತಿ',
    },
    landing: {
      heroTitle: 'ಬೆಂಗಳೂರು ನಗರ',
      heroSubtitle:
        '3D ತಂಪಾಗುವಿಕೆ ಮತ್ತು ಹಾಳಾಗುವಿಕೆ ಮೇಲ್ವಿಚಾರಣೆಯೊಂದಿಗೆ ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ನೇರ ಹೆಚ್ಚುವರಿ ಆಹಾರ ರಕ್ಷಣಾ ವ್ಯವಸ್ಥೆ.',
      kitchens: 'ಅಡುಗೆಮನೆಗಳು',
      confirmedServingsLabel: 'ದೃಢೀಕೃತ ಊಟಗಳು',
      expectedLabel: 'ನಿರೀಕ್ಷಿತ',
      communityCentres: 'ಸಮುದಾಯ ಕೇಂದ್ರಗಳು',
      tabSurplusRescue: 'ಆಹಾರ ರಕ್ಷಣೆ',
      tabFoodTwin: '3D ಆಹಾರ ಟ್ವಿನ್',
      neighbourhood: 'ಪ್ರದೇಶ',
      dietaryFilter: 'ಆಹಾರ ವಿಧ',
      allDiets: 'ಎಲ್ಲಾ ಆಹಾರಗಳು',
      vegOnly: 'ಸಸ್ಯಾಹಾರಿ ಮಾತ್ರ',
      nonVegMixed: 'ಮಾಂಸಾಹಾರಿ / ಮಿಶ್ರ',
      activeNeed: 'ಪ್ರಸ್ತುತ ಬೇಡಿಕೆ',
      centresOpen: 'ಕೇಂದ್ರಗಳು',
      served: 'ಬಡಿಸಲಾಗಿದೆ',
      matchFoodBtn: 'ಆಹಾರ ಹೊಂದಿಸಿ',
      matchNowBtn: 'ಈಗ ಹೊಂದಿಸಿ',
      inspect3dBtn: '3D ವೀಕ್ಷಿಸಿ',
      featuredModules: 'ಪ್ರಮುಖ ವಿಭಾಗಗಳು',
      curatedAcross: 'ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ಸಂಯೋಜಿತ',
      cardTwinTitle: '3D ಆಹಾರ ಟ್ವಿನ್',
      cardTwinDesc:
        'ತಂಪಾಗುವಿಕೆ ವಕ್ರರೇಖೆ, VOC ಅನಿಲ ಸೆನ್ಸರ್, 300x ಸಿಮ್ಯುಲೇಶನ್ ಮತ್ತು ಲೈವ್ ಸಾಧನ JSON ನೊಂದಿಗೆ 3D ತಟ್ಟೆಯನ್ನು ವೀಕ್ಷಿಸಿ.',
      cardTwinCta: '3D ಟ್ವಿನ್ ತೆರೆಯಿರಿ',
      cardPoolTitle: 'ಪ್ರದೇಶ ಪೂಲ್',
      cardPoolDesc:
        'ಸಂಪರ್ಕಿತ ಅಡುಗೆಮನೆಗಳಿಂದ ಒಂದೇ ಪೂಲ್‌ಗೆ ಸೇರುವ ಊಟಗಳು, ಆಹಾರ ವಿಧ ಮತ್ತು ಸುರಕ್ಷಿತ ಸಮಯವನ್ನು ನೋಡಿ.',
      cardPoolCta: 'ಪೂಲ್ ವೀಕ್ಷಿಸಿ',
      cardMapTitle: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
      cardMapDesc:
        'ಬಸವನಗುಡಿ–ಜಯನಗರದಲ್ಲಿ 8 ಅಡುಗೆಮನೆಗಳು, 1 ಹಬ್, ಕೇಂದ್ರಗಳು ಮತ್ತು ಸ್ವಯಂಸೇವಕ ವಾಹನಗಳನ್ನು ಅನುಸರಿಸಿ.',
      cardMapCta: 'ನೇರ ನಕ್ಷೆ ತೆರೆಯಿರಿ',
      liveBatchesTitle: 'ಬೆಂಗಳೂರು ನೇರ ಹೆಚ್ಚುವರಿ ಆಹಾರ ಬ್ಯಾಚ್‌ಗಳು',
      liveBatchesSub:
        '5°C–60°C ಅಪಾಯದ ಗಡಿಯಾರ ಮತ್ತು ತಂಪಾಗುವಿಕೆಯಿಂದ ಸುರಕ್ಷತೆ ಅಳೆಯಲಾಗುತ್ತದೆ—ಫೋಟೋಗಳಿಂದಲ್ಲ.',
      mobileConfirmed: 'ದೃಢೀಕೃತ',
      mobileExpected: 'ನಿರೀಕ್ಷಿತ',
      mobilePreClose: 'ಮುಚ್ಚುವ ಮೊದಲು',
      mobileServed: 'ಬಡಿಸಿದ',
      mobileOpen: 'ತೆರೆದಿವೆ',
      mobileRoleDesks: 'ಪಾತ್ರ ಕಾರ್ಯಪೀಠಗಳು',
      mobileCuratedBatches: 'ನೇರ ಬ್ಯಾಚ್‌ಗಳು',
      mobileRunSim: 'ಸಿಮ್ ಚಾಲಿಸಿ',
      switchRoleDeskTitle: 'ಪಾತ್ರ ಕಾರ್ಯಪೀಠ ಬದಲಾಯಿಸಿ',
      switchRoleDeskSub: 'ಪ್ರತಿ ಕ್ರಿಯೆಯೂ ಎಲ್ಲಾ 5 ಕಾರ್ಯಪೀಠಗಳಲ್ಲಿ ತಕ್ಷಣ ಸಿಂಕ್ ಆಗುತ್ತದೆ.',
      runSmartAcross: 'ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ಸ್ಮಾರ್ಟ್ ಮ್ಯಾಚಿಂಗ್ ಚಾಲಿಸಿ',
    },
    roleHome: {
      activeDeskBadge: 'ಸಕ್ರಿಯ ಪಾತ್ರ ಕಾರ್ಯಕ್ಷೇತ್ರ',
      roleHeroSubtitle: {
        restaurant: 'ಮುಚ್ಚುವ ಮೊದಲು ನಿರೀಕ್ಷಿತ ಆಹಾರ ದಾಖಲಿಸಿ, ಬ್ಯಾಚ್ ದೃಢೀಕರಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ 3D ಟ್ವಿನ್ ನೋಡಿ.',
        centre: 'ನಿಮ್ಮ ಕೇಂದ್ರಕ್ಕೆ ಸುರಕ್ಷಿತ ಊಟವನ್ನು ವಿನಂತಿಸಿ ಮತ್ತು ಬರುವ ವಿತರಣೆಗಳನ್ನು ನೇರವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
        driver: 'ಹತ್ತಿರದ ಪಿಕಪ್‌ಗಳನ್ನು ಸ್ವೀಕರಿಸಿ, ಬ್ಯಾಚ್ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಮತ್ತು ಸುರಕ್ಷಿತ ವಿತರಣೆ ಪೂರ್ಣಗೊಳಿಸಿ.',
        hub: 'ಒಳಬರುವ ಬ್ಯಾಚ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಪ್ರದೇಶ ಪೂಲ್ ಸಮತೋಲನಗೊಳಿಸಿ ಮತ್ತು ಹಂತ 2 ರವಾನೆ ನಡೆಸಿ.',
        admin: '3D ತಂಪಾಗುವಿಕೆ ಮತ್ತು ಹಾಳಾಗುವಿಕೆ ಮೇಲ್ವಿಚಾರಣೆಯೊಂದಿಗೆ ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ನೇರ ಹೆಚ್ಚುವರಿ ಆಹಾರ ರಕ್ಷಣಾ ವ್ಯವಸ್ಥೆ.',
      },
      roleQueueTitle: {
        restaurant: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ ಸಕ್ರಿಯ ಬ್ಯಾಚ್‌ಗಳು',
        centre: 'ನಿಮ್ಮ ಕೇಂದ್ರದ ಹತ್ತಿರದ ಸುರಕ್ಷಿತ ಆಹಾರ',
        driver: 'ನಿಮಗೆ ನಿಯೋಜಿತ ವಿತರಣೆಗಳು',
        hub: 'ಹಬ್ ಪರಿಶೀಲನೆ ಮತ್ತು ವಲಯ ಪೂಲ್ ಬ್ಯಾಚ್‌ಗಳು',
        admin: 'ಬೆಂಗಳೂರು ನೇರ ಹೆಚ್ಚುವರಿ ಆಹಾರ ಬ್ಯಾಚ್‌ಗಳು',
      },
      roleQueueSub: {
        restaurant: 'ಕೇವಲ ನಿಮ್ಮ ಆಯ್ಕೆಯ ಅಡುಗೆಮನೆಗೆ ಮಾತ್ರ ಸೀಮಿತ — 5°C–60°C ಅಪಾಯದ ಗಡಿಯಾರದಿಂದ ಸುರಕ್ಷತೆ ಅಳೆಯಲಾಗುತ್ತದೆ.',
        centre: 'ನಿಮ್ಮ ಕೇಂದ್ರಕ್ಕೆ ವಿತರಿಸಲು ಲಭ್ಯವಿರುವ ದೃಢೀಕೃತ ಸುರಕ್ಷಿತ ಬ್ಯಾಚ್‌ಗಳು.',
        driver: 'ನಿಮ್ಮ ವಾಹನಕ್ಕೆ ನಿಯೋಜಿಸಲಾದ ಸಕ್ರಿಯ ಪಿಕಪ್ ಮತ್ತು ವಿತರಣಾ ನಿಲ್ದಾಣಗಳು.',
        hub: 'ಈ ವಲಯದಲ್ಲಿ ಹಬ್ ಮರುಪರಿಶೀಲನೆ ಅಥವಾ ಹಂಚಿಕೆಗಾಗಿ ಕಾಯುತ್ತಿರುವ ಬ್ಯಾಚ್‌ಗಳು.',
        admin: '5°C–60°C ಅಪಾಯದ ಗಡಿಯಾರ ಮತ್ತು ತಂಪಾಗುವಿಕೆಯಿಂದ ಸುರಕ್ಷತೆ ಅಳೆಯಲಾಗುತ್ತದೆ—ಫೋಟೋಗಳಿಂದಲ್ಲ.',
      },
      roleActionTitle: {
        restaurant: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆ ನಿಯಂತ್ರಣಗಳು',
        centre: 'ಕೇಂದ್ರದ ಕ್ರಿಯೆಗಳು',
        driver: 'ಚಾಲಕ ಕ್ರಿಯೆಗಳು',
        hub: 'ಹಬ್ ಸಂಯೋಜಕ ನಿಯಂತ್ರಣಗಳು',
        admin: 'ಪಾತ್ರ ಕಾರ್ಯಪೀಠ ಬದಲಾಯಿಸಿ',
      },
      roleActionSub: {
        restaurant: 'ಇಲ್ಲಿ ದೃಢೀಕರಿಸಿದ ಪ್ರತಿ ಬ್ಯಾಚ್ ಹಬ್‌ಗಳು ಮತ್ತು ಮ್ಯಾಚಿಂಗ್‌ನೊಂದಿಗೆ ತಕ್ಷಣ ಸಿಂಕ್ ಆಗುತ್ತದೆ.',
        centre: 'ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಊಟ ವಿನಂತಿಸಿ ಅಥವಾ ಬರುತ್ತಿರುವ ವಿತರಣೆಗಳನ್ನು ಗಮನಿಸಿ.',
        driver: 'ನೇರವಾಗಿ ನಿಮ್ಮ QR ಸ್ಕ್ಯಾನರ್ ಅಥವಾ ಬೆಂಗಳೂರು ಮಾರ್ಗ ನಕ್ಷೆಯನ್ನು ತೆರೆಯಿರಿ.',
        hub: 'ಒಳಬರುವ ಆಹಾರವನ್ನು ಪರಿಶೀಲಿಸಿ, ಪ್ರದೇಶ ಪೂಲ್ ನಿರ್ವಹಿಸಿ ಅಥವಾ ಸ್ಮಾರ್ಟ್ ಮ್ಯಾಚಿಂಗ್ ಚಾಲಿಸಿ.',
        admin: 'ಪ್ರತಿ ಕ್ರಿಯೆಯೂ ಎಲ್ಲಾ 5 ಕಾರ್ಯಪೀಠಗಳಲ್ಲಿ ತಕ್ಷಣ ಸಿಂಕ್ ಆಗುತ್ತದೆ.',
      },
      cardKitchenTitle: 'ನನ್ನ ಅಡುಗೆಮನೆ ಕಾರ್ಯಪೀಠ',
      cardKitchenDesc: 'ಮುಚ್ಚುವ 2–3 ಗಂಟೆ ಮೊದಲು ನಿರೀಕ್ಷಿತ ಆಹಾರ ದಾಖಲಿಸಿ ಮತ್ತು ಫೋಟೋ ಹಾಗೂ QR ಲೇಬಲ್‌ನೊಂದಿಗೆ ದೃಢೀಕರಿಸಿ.',
      cardKitchenCta: 'ನನ್ನ ಅಡುಗೆಮನೆ ತೆರೆಯಿರಿ',
      cardMyTwinTitle: 'ನನ್ನ 3D ಆಹಾರ ಟ್ವಿನ್',
      cardMyTwinDesc: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ ತಂಪಾಗುವಿಕೆ ವಕ್ರರೇಖೆ, ಅನಿಲ ಮಟ್ಟ ಮತ್ತು 240-ನಿಮಿಷದ ಗಡಿಯಾರವನ್ನು 3D ಯಲ್ಲಿ ನೋಡಿ.',
      cardMyTwinCta: 'ನನ್ನ 3D ಟ್ವಿನ್ ತೆರೆಯಿರಿ',
      cardRequestsTitle: 'ಊಟದ ವಿನಂತಿಗಳು',
      cardRequestsDesc: 'ನಿಮ್ಮ ಕೇಂದ್ರಕ್ಕೆ ಊಟ ವಿನಂತಿಸಿ, ಅಲರ್ಜಿ ಫಿಲ್ಟರ್ ಹಾಕಿ ಮತ್ತು ವಿತರಣೆ ಸ್ವೀಕೃತಿ ದೃಢೀಕರಿಸಿ.',
      cardRequestsCta: 'ಊಟದ ವಿನಂತಿ ತೆರೆಯಿರಿ',
      cardDeliveryMapTitle: 'ವಿತರಣಾ ನಕ್ಷೆ',
      cardDeliveryMapDesc: 'ನಿಮ್ಮ ಕೇಂದ್ರದ ಕಡೆಗೆ ಬರುತ್ತಿರುವ ಸ್ವಯಂಸೇವಕ ವಾಹನಗಳು ಮತ್ತು ವಿತರಣೆಗಳನ್ನು ನೇರವಾಗಿ ನೋಡಿ.',
      cardDeliveryMapCta: 'ವಿತರಣಾ ನಕ್ಷೆ ತೆರೆಯಿರಿ',
      cardDriverDeskTitle: 'ನನ್ನ ವಿತರಣೆಗಳು',
      cardDriverDeskDesc: 'ಹೊಸ ಪಿಕಪ್ ಎಚ್ಚರಿಕೆಗಳನ್ನು ನೋಡಿ, QR ಸ್ಕ್ಯಾನ್ ಮೂಲಕ ಹಸ್ತಾಂತರ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿಲ್ದಾಣ ಪೂರ್ಣಗೊಳಿಸಿ.',
      cardDriverDeskCta: 'ನನ್ನ ವಿತರಣೆ ತೆರೆಯಿರಿ',
      cardRouteMapTitle: 'ಮಾರ್ಗ ನಕ್ಷೆ',
      cardRouteMapDesc: 'ಅಡುಗೆಮನೆಗಳು, ಹಬ್‌ಗಳು ಮತ್ತು ಕೇಂದ್ರಗಳ ನಡುವಿನ ನೇರ ಬೆಂಗಳೂರು ಪಿಕಪ್ ಮತ್ತು ವಿತರಣಾ ಮಾರ್ಗಗಳನ್ನು ನೋಡಿ.',
      cardRouteMapCta: 'ಮಾರ್ಗ ನಕ್ಷೆ ತೆರೆಯಿರಿ',
      cardHubDeskTitle: 'ಹಬ್ ಕಾರ್ಯಪೀಠ',
      cardHubDeskDesc: 'ಒಳಬರುವ ಆಹಾರ ಪಾತ್ರೆಗಳ ತಾಪಮಾನ ಮತ್ತು ವಾಸನೆ ಪರಿಶೀಲಿಸಿ ಹಂತ 2 ಕ್ಕೆ ರವಾನಿಸಿ.',
      cardHubDeskCta: 'ಹಬ್ ಕಾರ್ಯಪೀಠ ತೆರೆಯಿರಿ',
      cardHubMapTitle: 'ಹಬ್ ನಕ್ಷೆ',
      cardHubMapDesc: 'ದಾನ ಮಾಡುವ ಅಡುಗೆಮನೆಗಳು, ಹಬ್ ಪೂಲ್ ಮೀಸಲು ಮತ್ತು ನೇರ ವಿತರಣಾ ವಾಹನಗಳನ್ನು ವೀಕ್ಷಿಸಿ.',
      cardHubMapCta: 'ಹಬ್ ನಕ್ಷೆ ತೆರೆಯಿರಿ',
      openDeskBtn: 'ಕಾರ್ಯಪೀಠ ತೆರೆಯಿರಿ',
      openMapBtn: 'ನಕ್ಷೆ ತೆರೆಯಿರಿ',
      noQueueItems: 'ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸಕ್ರಿಯ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ.',
      yourKitchenLabel: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆ',
      yourCentreLabel: 'ನಿಮ್ಮ ಕೇಂದ್ರ',
      yourDriverLabel: 'ಸಕ್ರಿಯ ಚಾಲಕ',
    },
    areaPool: {
      title: 'ಪ್ರದೇಶ ಪೂಲ್ ನಿಯಂತ್ರಣ ಮತ್ತು ಹರಿವು',
      subtitle:
        'ಸ್ಥಳೀಯ ಅಡುಗೆಮನೆಗಳಿಂದ ದೃಢೀಕೃತ ಆಹಾರವನ್ನು ಒಂದೇ ಮೀಸಲಿನಲ್ಲಿ ಸಂಗ್ರಹಿಸುತ್ತದೆ, ಅಸುರಕ್ಷಿತ ಬ್ಯಾಚ್‌ಗಳನ್ನು ತೆಗೆದುಹಾಕುತ್ತದೆ ಮತ್ತು ಆಶ್ರಮಗಳು ಹಾಗೂ ವ್ಯಕ್ತಿಗಳಿಗೆ ಹಂಚುತ್ತದೆ.',
      clockLabel: 'ಸಮಯ',
      simulateWave: '455-ಊಟಗಳ ಅಲೆ ಚಾಲಿಸಿ',
      pauseWave: 'ಅಲೆ ನಿಲ್ಲಿಸಿ',
      resumeWave: 'ಅಲೆ ಮುಂದುವರಿಸಿ',
      runSmartMatch: 'ಸ್ಮಾರ್ಟ್ ಮ್ಯಾಚ್ ಚಾಲಿಸಿ',
      plus15m: '+15ನಿ ಸಮಯ',
      mapBtn: 'ನಕ್ಷೆ',
      unallocated: 'ಹಂಚದ',
      matched: 'ಹೊಂದಿಸಿದ',
      communityDemand: 'ಸಮುದಾಯದ ಬೇಡಿಕೆ',
      openLabel: 'ಬಾಕಿ',
      activeRequests: 'ಸಕ್ರಿಯ ವಿನಂತಿಗಳು',
      poolBuffer: 'ಊಟಗಳ ಹೆಚ್ಚುವರಿ ಮೀಸಲು',
      shortfall: 'ಊಟಗಳ ಕೊರತೆ',
      hubReserve: 'ಹಬ್ ಸಂಗ್ರಹಣೆ',
      routedLabel: 'ರವಾನಿಸಲಾಗಿದೆ',
      expectedStepA: 'ನಿರೀಕ್ಷಿತ ಹಂತ A',
      safeWindowFilter: 'ಸುರಕ್ಷಿತ ಸಮಯದ ಫಿಲ್ಟರ್',
      over2hSafe: '> 2 ಗಂಟೆ ಸುರಕ್ಷಿತ',
      oneToTwoUrgent: '1–2 ಗಂಟೆ ತುರ್ತು',
      under1hDirect: '< 1 ಗಂಟೆ ನೇರ ವಿತರಣೆ',
      pipelineTitle: 'ನೇರ ಪೂಲ್ ಹಂಚಿಕೆ ಪೈಪ್‌ಲೈನ್',
      pipelineSub:
        'ಹೊಂದಾಣಿಕೆಯಾಗುವ ವಿನಂತಿಗಳನ್ನು ನೋಡಲು ಎಡಭಾಗದ ಅಡುಗೆಮನೆ ಬ್ಯಾಚ್ ಆಯ್ಕೆಮಾಡಿ, ಅಥವಾ ಆಶ್ರಮಗಳು ಮತ್ತು ವ್ಯಕ್ತಿಗಳಿಗೆ ತಕ್ಷಣ ಹಂಚಿಕೆ ಮಾಡಿ.',
      inboundKitchens: 'ಒಳಬರುವ ಅಡುಗೆಮನೆಗಳು',
      outboundRequests: 'ಸಮುದಾಯದ ವಿನಂತಿಗಳು',
      hubCoreTitle: 'ದೃಢೀಕೃತ ಪೂಲ್ ಮೀಸಲು',
      verifiedServings: 'ದೃಢೀಕೃತ ಊಟಗಳು',
      capLabel: 'ಹಬ್ ಸಾಮರ್ಥ್ಯ',
      horizonTitle: '4-ಗಂಟೆಗಳ ಪೂಲ್ ಸುರಕ್ಷಿತ ಅವಧಿ ಮುನ್ಸೂಚನೆ',
      horizonSub: 'ವಿತರಿಸದಿದ್ದರೆ ಉಳಿಯುವ ಸುರಕ್ಷಿತ ಊಟಗಳು',
      nowLabel: 'ಈಗ',
      matchNowShort: 'ಹೊಂದಿಸಿ',
      matchedFull: 'ಹೊಂದಿಸಲಾಗಿದೆ',
      compatibleHint: 'ಆಯ್ದ ಬ್ಯಾಚ್‌ಗೆ ಆಹಾರ ಮತ್ತು ಸುರಕ್ಷತೆ ಹೊಂದಿಕೊಳ್ಳುತ್ತದೆ',
      noCompatibleNeed: 'ಆಹಾರ ವಿಧ ಅಥವಾ ವಿನಂತಿ ಪರಿಶೀಲಿಸಿ',
      requestFromPoolTitle: 'ಪ್ರದೇಶ ಪೂಲ್‌ನಿಂದ ಊಟ ವಿನಂತಿಸಿ',
      requestFromPoolSub:
        'ಆಶ್ರಮಗಳು ಅಥವಾ ವ್ಯಕ್ತಿಗಳು ದೃಢೀಕೃತ ಪೂಲ್‌ನಿಂದ ನೇರವಾಗಿ ಊಟ ಪಡೆದು ವಿತರಣೆ ಆರಂಭಿಸಬಹುದು.',
      ashramTemple: 'ಆಶ್ರಮ / ದೇವಸ್ಥಾನ',
      individualFamily: 'ವ್ಯಕ್ತಿ / ಕುಟುಂಬ',
      recipient: 'ಪಡೆಯುವವರು',
      newWalkIn: 'ಹೊಸ / ನೇರ ವಿನಂತಿ',
      nameOptional: 'ಹೆಸರು (ಐಚ್ಛಿಕ)',
      mealsNeeded: 'ಅಗತ್ಯವಿರುವ ಊಟಗಳು',
      dietNeed: 'ಆಹಾರದ ಅವಶ್ಯಕತೆ',
      requestAndMatch: 'ವಿನಂತಿಸಿ ಮತ್ತು ಹೊಂದಿಸಿ',
      directAllocTitle: 'ನೇರ ಬ್ಯಾಚ್-ಟು-ವಿನಂತಿ ಹಂಚಿಕೆ',
      directAllocSub:
        'ಲಭ್ಯವಿರುವ ಬ್ಯಾಚ್ ಅನ್ನು ಮುಕ್ತ ವಿನಂತಿಗೆ ನೇರವಾಗಿ ನಿಯೋಜಿಸಿ. ಆಹಾರ ಸುರಕ್ಷತೆ ಮತ್ತು ಅಲರ್ಜಿ ನಿಯಮಗಳು ಕಡ್ಡಾಯವಾಗಿ ಜಾರಿಯಲ್ಲಿರುತ್ತವೆ.',
      sourceBatch: 'ಮೂಲ ಬ್ಯಾಚ್',
      noFreeBatches: 'ಲಭ್ಯವಿರುವ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ',
      targetRequest: 'ಗುರಿ ವಿನಂತಿ',
      allRequestsMatched: 'ಎಲ್ಲಾ ವಿನಂತಿಗಳು ಪೂರ್ಣ',
      servingsLabel: 'ಊಟಗಳು',
      dispatchNote: 'ರವಾನೆ ಟಿಪ್ಪಣಿ',
      allocateNow: 'ಈಗಲೇ ಹಂಚಿ',
      ledgerTitle: 'ಪೂಲ್ ಪೂರೈಕೆ ಪಟ್ಟಿ',
      tabReady: 'ಪೂಲ್‌ನಲ್ಲಿ ಸಿದ್ಧ',
      tabTransit: 'ಮಾರ್ಗದಲ್ಲಿ / ಪೂರ್ಣ',
      tabExpected: 'ನಿರೀಕ್ಷಿತ ಹಂತ A',
      tabExpired: 'ಅವಧಿ ಮೀರಿದೆ',
      sortShortSafe: 'ಕನಿಷ್ಠ ಸುರಕ್ಷಿತ ಸಮಯ',
      sortLargest: 'ಅತಿ ಹೆಚ್ಚು ಊಟಗಳು',
      sortNewest: 'ಇತ್ತೀಚಿನದು',
      emptyLedgerTitle: 'ಈ ವಲಯದಲ್ಲಿ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ.',
      emptyLedgerHint:
        'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಹೊಸ ಬ್ಯಾಚ್‌ಗಳನ್ನು ಸೇರಿಸಲು ಮೇಲೆ "455-ಊಟಗಳ ಅಲೆ ಚಾಲಿಸಿ" ಒತ್ತಿರಿ.',
      colBatchKitchen: 'ಬ್ಯಾಚ್ ಮತ್ತು ಅಡುಗೆಮನೆ',
      colDishesDiet: 'ಖಾದ್ಯಗಳು ಮತ್ತು ಆಹಾರ ವಿಧ',
      colAllocation: 'ಹಂಚಿಕೆ',
      colSafetyWindow: 'ಸುರಕ್ಷತಾ ಸಮಯ',
      colRouting: 'ಮಾರ್ಗ',
      colInspect: 'ಪರಿಶೀಲನೆ',
      directPriority: 'ನೇರ ಆದ್ಯತೆ',
      viaHubRecheck: 'ಹಬ್ ಪರಿಶೀಲನೆ ಮೂಲಕ',
      allergensLabel: 'ಅಲರ್ಜಿಗಳು',
    },
    restaurant: {
      heading: 'ಅಡುಗೆಮನೆ ಹೆಚ್ಚುವರಿ ಆಹಾರ ವಿಭಾಗ',
      stepATitle: 'ಹಂತ A · ಮುಚ್ಚುವ 2–3 ಗಂಟೆಗಳ ಮೊದಲು',
      stepADesc: 'ನಿರೀಕ್ಷಿತ ಹೆಚ್ಚುವರಿ ಆಹಾರವನ್ನು ಮೊದಲೇ ದಾಖಲಿಸಿ.',
      stepBTitle: 'ಹಂತ B · ಮುಚ್ಚುವ ಸಮಯದಲ್ಲಿ ದೃಢೀಕರಣ',
      stepBDesc: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಅಡುಗೆ ಸಮಯ, ಸಂಗ್ರಹಣೆ ಮತ್ತು ತಾಪಮಾನ ದೃಢೀಕರಿಸಿ.',
      analyzePhoto: 'Gemini ಮೂಲಕ ಫೋಟೋ ವಿಶ್ಲೇಷಿಸಿ',
      tryDemoPhoto: 'ಮಾದರಿ ಅಡುಗೆ ಫೋಟೋ ಬಳಸಿ',
      manualEntry: 'ಕೈಯಾರೆ ನಮೂದಿಸಿ',
      blockRedWarning: 'ತಡೆಯಲಾಗಿದೆ: ಅಪಾಯದ ಗಡಿಯಾರ 240 ನಿಮಿಷ ಮೀರಿದೆ.',
      listBatch: 'ಬ್ಯಾಚ್ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪಟ್ಟಿ ಮಾಡಿ',
      uploadPhoto: 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ / ತೆಗೆಯಿರಿ',
      analyzingGemini: 'Gemini ವಿಶ್ಲೇಷಿಸುತ್ತಿದೆ...',
      expectedDishLabel: 'ನಿರೀಕ್ಷಿತ ಖಾದ್ಯಗಳ ವಿವರ',
      dietLabel: 'ಸಸ್ಯಾಹಾರಿ / ಮಾಂಸಾಹಾರಿ',
      estPeopleLabel: 'ಅಂದಾಜು ಜನರ ಸಂಖ್ಯೆ',
      foodCategoryLabel: 'ಆಹಾರ ವಿಭಾಗ',
      flagExpectedBtn: 'ಪ್ರದೇಶ ಪೂಲ್‌ನಲ್ಲಿ ನಿರೀಕ್ಷಿತ ಆಹಾರ ದಾಖಲಿಸಿ',
      goToStepB: 'ಹಂತ B ಗೆ ಹೋಗಿ',
      pendingExpectedTitle: 'ದೃಢೀಕರಣಕ್ಕಾಗಿ ಕಾಯುತ್ತಿರುವ ನಿರೀಕ್ಷಿತ ಬ್ಯಾಚ್‌ಗಳು',
      confirmedDishesLabel: 'ದೃಢೀಕೃತ ಖಾದ್ಯಗಳು (ಪರಿಶೀಲಿಸಿ)',
      finalServingsLabel: 'ಅಂತಿಮ ಊಟಗಳು',
      dietClassLabel: 'ಆಹಾರ ವರ್ಗೀಕರಣ',
      cookedAgoLabel: 'ಎಷ್ಟು ಸಮಯದ ಹಿಂದೆ ಬೇಯಿಸಲಾಗಿದೆ? (ಕಡ್ಡಾಯ)',
      minAgo: 'ನಿಮಿಷಗಳ ಹಿಂದೆ',
      storageAndTempLabel: 'ಸಂಗ್ರಹಣೆ ವಿಧಾನ ಮತ್ತು ಆರಂಭಿಕ ತಾಪಮಾನ',
      coveredVessel: 'ಮುಚ್ಚಿದ ಪಾತ್ರೆ',
      insulatedHotbox: 'ಇನ್ಸುಲೇಟೆಡ್ ಹಾಟ್-ಬಾಕ್ಸ್',
      uncovered: 'ತೆರೆದ ಪಾತ್ರೆ',
      coolingProfileLabel: 'ಆಹಾರದ ಪ್ರಕಾರ (ತಂಪಾಗುವಿಕೆ ಪ್ರೊಫೈಲ್)',
      pickupWindowLabel: 'ಪಿಕಪ್ ಸಮಯ',
      allergensPresentLabel: 'ಇರುವ ಅಲರ್ಜಿಗಳು',
      yourKitchenBatches: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ ಬ್ಯಾಚ್‌ಗಳು ಮತ್ತು QR ಲೇಬಲ್‌ಗಳು',
      scopedHint: 'ಈ ಅಡುಗೆಮನೆಯ ಬ್ಯಾಚ್‌ಗಳು ಮತ್ತು ಪಿಕಪ್ QR ಕೋಡ್‌ಗಳು ಮಾತ್ರ ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.',
      noBatchesYet: 'ಈ ಅಡುಗೆಮನೆಯಿಂದ ಇನ್ನೂ ಯಾವುದೇ ಸಕ್ರಿಯ ಬ್ಯಾಚ್ ಇಲ್ಲ.',
      confirmStepB: 'ಹಂತ B ದೃಢೀಕರಿಸಿ',
      blockedRedBtn: 'ತಡೆಯಲಾಗಿದೆ — ಕೆಂಪು ಬ್ಯಾಚ್ ಪಟ್ಟಿ ಮಾಡಲಾಗದು',
      confirmationBannerTitle: 'ದೃಢೀಕರಿಸಿ ಪ್ರದೇಶ ಪೂಲ್‌ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ',
      confirmationBannerPool: 'ಪ್ರದೇಶ ಪೂಲ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ',
      confirmationBannerDriver: 'ವಿತರಣಾ ಪಾಲುದಾರರಿಗೆ ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ',
      dishPlaceholder: 'ಉದಾ. ಅನ್ನ, ದಾಲ್ ತಡ್ಕಾ, ಪಲ್ಯ, ಚಪಾತಿ',
      stepADishPlaceholder: 'ಉದಾ. ಅನ್ನ, ಸಾಂಬಾರ್, ಹುರುಳಿಕಾಯಿ ಪಲ್ಯ ಮತ್ತು ರೊಟ್ಟಿ',
    },
    centre: {
      heading: 'ಸಮುದಾಯ ಭೋಜನ ಮತ್ತು ವಿನಂತಿಗಳು',
      dignityCaption: 'ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ಗೌರವದಿಂದ ತಾಜಾ ಮತ್ತು ಬಿಸಿ ಊಟ.',
      nearbyFood: 'ಹತ್ತಿರ ಲಭ್ಯವಿರುವ ಆಹಾರ',
      nearbySub: 'ರಸ್ತೆ ದೂರದ ಪ್ರಕಾರ ಹತ್ತಿರವಿರುವ ಹೆಚ್ಚುವರಿ ಆಹಾರ:',
      safeBatchesCount: 'ಸುರಕ್ಷಿತ ಬ್ಯಾಚ್‌ಗಳು',
      noNearbyMsg:
        'ಹತ್ತಿರದಲ್ಲಿ ಹಂಚದ ದೃಢೀಕೃತ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ. ವಿನಂತಿ ಸಲ್ಲಿಸಿ, ಆಹಾರ ಲಭ್ಯವಾದ ತಕ್ಷಣ ಹೊಂದಿಸಲಾಗುತ್ತದೆ.',
      requestForm: 'ಊಟಕ್ಕಾಗಿ ವಿನಂತಿಸಿ',
      requestSub:
        'ವಿನಂತಿ ಸಲ್ಲಿಸಿದ ತಕ್ಷಣ ಹತ್ತಿರದ ಸುರಕ್ಷಿತ ಆಹಾರವನ್ನು ಹೊಂದಿಸಿ ಚಾಲಕರಿಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.',
      peopleCount: 'ಜನರ ಸಂಖ್ಯೆ',
      neededWithin: 'ಎಷ್ಟು ಸಮಯದೊಳಗೆ ಬೇಕು',
      dietRequirements: 'ಆಹಾರದ ಅವಶ್ಯಕತೆಗಳು',
      allergiesExclude: 'ಹೊರಗಿಡಬೇಕಾದ ಅಲರ್ಜಿಗಳು (ಕಡ್ಡಾಯ ಸುರಕ್ಷತೆ)',
      submitRequest: 'ವಿನಂತಿ ಸಲ್ಲಿಸಿ',
      liveDeliveriesTitle: 'ನೇರ ಒಳಬರುವ ವಿತರಣೆಗಳು ಮತ್ತು ಸ್ವೀಕೃತಿ ದೃಢೀಕರಣ',
      liveDeliveriesSub: 'ಬರುತ್ತಿರುವ ಬ್ಯಾಚ್‌ಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು ತಲುಪಿದ ನಂತರ ದೃಢೀಕರಿಸಿ.',
      noDeliveriesMsg: 'ಈ ಕೇಂದ್ರಕ್ಕೆ ಪ್ರಸ್ತುತ ಯಾವುದೇ ವಿತರಣೆ ನಿಗದಿಯಾಗಿಲ್ಲ.',
      servingsReceived: 'ಸ್ವೀಕರಿಸಿದ ಊಟಗಳು',
      issueOptional: 'ಐಚ್ಛಿಕ ಸಮಸ್ಯೆ ವರದಿ',
      confirmReceipt: 'ಸ್ವೀಕೃತಿ ದೃಢೀಕರಿಸಿ',
      receiptConfirmedMsg: 'ವಿತರಣೆ ಸ್ವೀಕರಿಸಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ.',
      templePointBanner: 'ದೇವಸ್ಥಾನದ ಅನ್ನದಾನ ಕೇಂದ್ರ · ಸ್ವಯಂಸೇವಕರ ವಿನಂತಿ',
      templePointDesc:
        'ಈ ಸ್ಥಳದಲ್ಲಿ ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ಬಳಕೆದಾರರಿಲ್ಲ. ಸ್ಥಳದಲ್ಲಿ ಸ್ವೀಕೃತಿ ಸಂಯೋಜಿಸಲು ಸ್ವಯಂಸೇವಕರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
      capacityPeople: 'ಸಾಮರ್ಥ್ಯ',
      openUntil: 'ತೆರೆದಿರುವ ಸಮಯ',
      availableServings: 'ಊಟಗಳು ಲಭ್ಯ',
    },
    driver: {
      heading: 'ಸ್ವಯಂಸೇವಕ ಮತ್ತು ವಿತರಣಾ ವಿಭಾಗ',
      bannerSub: 'NGO ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ಸಿಮ್ಯುಲೇಟೆಡ್ ಬೈಕ್/ಕ್ಯಾಬ್ ಪಾಲುದಾರರು',
      signedInAs: 'ಸೈನ್ ಇನ್:',
      noPickupsTitle: 'ಪ್ರಸ್ತುತ ನಿಮಗೆ ಯಾವುದೇ ಪಿಕಪ್ ನಿಯೋಜಿಸಲಾಗಿಲ್ಲ',
      noPickupsSub:
        'ಹಬ್ ಅಥವಾ ಸಂಯೋಜಕರು ಮಾರ್ಗವನ್ನು ನಿಯೋಜಿಸಿದ ತಕ್ಷಣ 3-ನಿಮಿಷಗಳ ಕೌಂಟ್‌ಡೌನ್‌ನೊಂದಿಗೆ ಇಲ್ಲಿ ಎಚ್ಚರಿಕೆ ಕಾಣಿಸುತ್ತದೆ.',
      incomingAlert: 'ಹೊಸ ಆಹಾರ ರಕ್ಷಣಾ ಕಾರ್ಯ',
      accept: 'ಸ್ವೀಕರಿಸಿ',
      decline: 'ನಿರಾಕರಿಸಿ',
      scanQr: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      confirmPickup: 'ಪಿಕಪ್ ದೃಢೀಕರಿಸಿ',
      confirmDrop: 'ವಿತರಣೆ ದೃಢೀಕರಿಸಿ',
      autoReassignNote: '3 ನಿಮಿಷಗಳಲ್ಲಿ ಪ್ರತಿಕ್ರಿಯೆ ಇಲ್ಲದಿದ್ದರೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮರುನಿಯೋಜಿಸಲಾಗುತ್ತದೆ.',
      autoReassignIn: 'ಮರುನಿಯೋಜನೆಗೆ ಬಾಕಿ:',
      simulateTimeout: '3-ನಿಮಿಷ ಪ್ರತಿಕ್ರಿಯೆಯಿಲ್ಲದ ಮರುನಿಯೋಜನೆ ಸಿಮುಲೇಟ್ ಮಾಡಿ',
      orderedStops: 'ಕ್ರಮಬದ್ಧ ನಿಲ್ದಾಣಗಳು',
      qrHandoverTitle: 'QR ಹಸ್ತಾಂತರ ಪರಿಶೀಲನೆ',
      scanLabelFor: 'ಇದಕ್ಕಾಗಿ ಲೇಬಲ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ:',
      deliveredVerified: 'ವಿತರಿಸಲಾಗಿದೆ ಮತ್ತು QR ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
      awaitingHubTitle: 'ಹಬ್ ಸುರಕ್ಷತಾ ಮರುಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ',
      awaitingHubSub: 'ತಾಪಮಾನ ಪರಿಶೀಲಿಸಲು ಮತ್ತು ಹಂತ 2 ಕಳುಹಿಸಲು ಹಬ್ ಪಾತ್ರಕ್ಕೆ ಬದಲಾಯಿಸಿ.',
      acceptToUnlock: 'QR ಪಿಕಪ್ ಸ್ಕ್ಯಾನಿಂಗ್ ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಮೇಲಿನ ಕಾರ್ಯವನ್ನು ಸ್ವೀಕರಿಸಿ.',
      directExpress: 'ನೇರ ಎಕ್ಸ್‌ಪ್ರೆಸ್ (ಹಬ್ ಇಲ್ಲದೆ — ಕಡಿಮೆ ಸುರಕ್ಷಿತ ಸಮಯ)',
      viaHubLeg: 'ಹಬ್ ಮೂಲಕ · ಹಂತ',
      nextStopPrompt: 'ಮುಂದಿನ ನಿಲ್ದಾಣ · ಹಸ್ತಾಂತರ ದೃಢೀಕರಿಸಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      completedStopPrompt: 'ಸ್ಕ್ಯಾನ್ ಮತ್ತು ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
      upcomingStopPrompt: 'ಮುಂಬರುವ ನಿಲ್ದಾಣ',
      pickupAlertMessage: 'ಪ್ರದೇಶ ಪೂಲ್‌ಗೆ ಹೊಸ ಹೆಚ್ಚುವರಿ ಆಹಾರ ಅಪ್‌ಲೋಡ್ ಆಗಿದೆ — ಅಡುಗೆಮನೆಯಿಂದ ಪಿಕಪ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ.',
    },
    hub: {
      heading: 'ಬಸವನಗುಡಿ ಹಬ್ ಮತ್ತು ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ',
      recheckTitle: 'ಒಳಬರುವ ಬ್ಯಾಚ್ ಸುರಕ್ಷತಾ ಮರುಪರಿಶೀಲನೆ',
      acceptDispatch: 'ಸ್ವೀಕರಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ',
      rejectSpoiled: 'ನಿರಾಕರಿಸಿ (ಅವಧಿ ಮೀರಿದೆ)',
      emptyQueue: 'ಹಬ್‌ನಲ್ಲಿರುವ ಎಲ್ಲಾ ಬ್ಯಾಚ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಕಳುಹಿಸಲಾಗಿದೆ.',
      destination: 'ಗಮ್ಯಸ್ಥಾನ',
      probeTemp: 'ಪ್ರೋಬ್ ತಾಪಮಾನ (°C)',
      lookAroma: 'ನೋಟ ಮತ್ತು ವಾಸನೆ ಪರಿಶೀಲನೆ',
      fresh: 'ತಾಜಾ',
      concern: 'ಸಂಶಯ',
      packagingSeal: 'ಪ್ಯಾಕೇಜಿಂಗ್ ಸೀಲ್',
      intact: 'ಭದ್ರವಾಗಿದೆ',
      damaged: 'ಹಾನಿಯಾಗಿದೆ',
      inspectorNotes: 'ಪರಿಶೀಲಕರ ಟಿಪ್ಪಣಿಗಳು',
      incomingTitle: 'ಒಳಬರುವ ಮತ್ತು ಅಡುಗೆಮನೆಯಿಂದ ಕಳುಹಿಸಿದ ಬ್ಯಾಚ್‌ಗಳು',
      noIncoming: 'ಪ್ರಸ್ತುತ ಹಬ್ ಕಡೆಗೆ ಬರುತ್ತಿರುವ ಬ್ಯಾಚ್‌ಗಳಿಲ್ಲ.',
      inspectTwinBtn: '3D ಟ್ವಿನ್ ಪರಿಶೀಲಿಸಿ',
      markArrived: 'ಹಬ್‌ಗೆ ತಲುಪಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      acceptToPool: 'ಹಬ್ ಪೂಲ್‌ಗೆ ಅನುಮೋದಿಸಿ',
      verifiedPoolTitle: 'ಹಬ್ ಪೂಲ್‌ನಲ್ಲಿ ದೃಢೀಕರಿಸಿದ ಆಹಾರ',
      driverAssigned: 'ಚಾಲಕ',
      expectedUpcoming: 'ಅಡುಗೆಮನೆಗಳಿಂದ ನಿರೀಕ್ಷಿತ',
    },
    admin: {
      heading: 'ಬೆಂಗಳೂರು ಆಹಾರ ರಕ್ಷಣಾ ಕಾರ್ಯಾಚರಣೆ',
      subtitle: 'ಅಡುಗೆಮನೆಗಳು, ಹಬ್‌ಗಳು, ಕೇಂದ್ರಗಳು, ಸ್ವಯಂಸೇವಕರು ಮತ್ತು ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಗಳ ನೇರ ನೋಟ.',
      servingsRescued: 'ಉಳಿಸಿದ ಊಟಗಳು',
      peopleServed: 'ಊಟ ಪಡೆದ ಜನರು',
      foodExpired: 'ಅವಧಿ ಮೀರಿದ ಆಹಾರ',
      activeDrivers: 'ಸಕ್ರಿಯ ಚಾಲಕರು',
      avgDeliveryTime: 'ಸರಾಸರಿ ವಿತರಣಾ ಸಮಯ',
      unmetRequests: 'ಬಾಕಿ ವಿನಂತಿಗಳು',
      runAutoMatch: 'ಸ್ಮಾರ್ಟ್ ಮ್ಯಾಚಿಂಗ್ ಚಾಲಿಸಿ',
      overrideTitle: 'ಆಡಳಿತ ಸ್ಕೋರ್ ಓವರ್‌ರೈಡ್ (ಸುರಕ್ಷತಾ ನಿಯಮಗಳು ಕಡ್ಡಾಯ)',
      overrideSub:
        'ಒಂದು ಕೇಂದ್ರಕ್ಕೆ ಆದ್ಯತೆ ನೀಡಲು ಸ್ಕೋರ್ ಬದಲಾಯಿಸಿ. ಆಹಾರ ವಿಧ, ಅಲರ್ಜಿ ಮತ್ತು 240-ನಿಮಿಷದ ಸುರಕ್ಷತಾ ನಿಯಮಗಳನ್ನು ಎಂದಿಗೂ ಮೀರುವಂತಿಲ್ಲ.',
      safetyAlarms: 'ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆಗಳು',
      unacknowledged: 'ದೃಢೀಕರಿಸದ',
      acknowledge: 'ದೃಢೀಕರಿಸಿ',
      acknowledged: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ',
      matchingDecisions: 'ಹೊಂದಾಣಿಕೆ ನಿರ್ಧಾರಗಳು ಮತ್ತು ವಿವರಣೆಗಳು',
      matchingWeights:
        'ತೂಕ: ತುರ್ತು 35% · ಉಳಿದ ಸುರಕ್ಷಿತ ಸಮಯ 30% · ದೂರ 20% · ಪ್ರಮಾಣ 15%.',
      selectBatch: 'ಬ್ಯಾಚ್ ಆಯ್ಕೆಮಾಡಿ',
      selectRequest: 'ಕೇಂದ್ರ ವಿನಂತಿ ಆಯ್ಕೆಮಾಡಿ',
      servingsAllocate: 'ಹಂಚಿಕೆ ಮಾಡಬೇಕಾದ ಊಟಗಳು',
      overrideReason: 'ಕಾರಣ',
      validateOverrideBtn: 'ಸುರಕ್ಷತೆ ಪರಿಶೀಲಿಸಿ ಅನ್ವಯಿಸಿ',
      fullBatchHistory: 'ಪೂರ್ಣ ಬ್ಯಾಚ್ ಇತಿಹಾಸ',
      activityLog: 'ಚಟುವಟಿಕೆ ದಾಖಲೆ',
      eventsCount: 'ಘಟನೆಗಳು',
      matchesCount: 'ಹೊಂದಾಣಿಕೆಗಳು',
    },
    foodTwin: {
      yourKitchenBatch: 'ನಿಮ್ಮ ಅಡುಗೆಮನೆ ಬ್ಯಾಚ್',
      inspectBatch: 'ಬ್ಯಾಚ್ ಪರಿಶೀಲಿಸಿ',
      noKitchenBatches: 'ಈ ಅಡುಗೆಮನೆಗೆ ಇನ್ನೂ ಯಾವುದೇ ಬ್ಯಾಚ್ ಪಟ್ಟಿ ಮಾಡಿಲ್ಲ.',
      play: 'ಪ್ಲೇ',
      pause: 'ವಿರಾಮ',
      reset0h: '0h ಮರುಹೊಂದಿಸಿ',
      muted: 'ಮ್ಯೂಟ್',
      soundOn: 'ಧ್ವನಿ ಆನ್',
      elapsedCooked: 'ಬೇಯಿಸಿದ ನಂತರ ಕಳೆದ ಸಮಯ',
      until240m: '240 ನಿಮಿಷದ ಮಿತಿಯವರೆಗೆ',
      insideDangerZone: '5–60°C ಅಪಾಯದ ವಲಯದಲ್ಲಿ',
      above60Hot: '60°C ಗಿಂತ ಹೆಚ್ಚು ಸುರಕ್ಷಿತ ಬಿಸಿ',
      coolingCurveTitle: 'ತಂಪಾಗುವಿಕೆ ವಕ್ರರೇಖೆ (°C) · 5–60°C ಅಪಾಯದ ವಲಯ',
      gasCurveTitle: 'ಸಮಯದೊಂದಿಗೆ VOC ಅನಿಲ ಸೂಚ್ಯಂಕ (0–100)',
      alertThreshold: 'ಎಚ್ಚರಿಕೆ ≥ 65',
      sensorSourceTitle: 'ಸೆನ್ಸರ್ ಡೇಟಾ ಮೂಲ',
      simulated: 'ಸಿಮ್ಯುಲೇಟೆಡ್',
      liveDevice: 'ಲೈವ್ ಸಾಧನ',
      liveJsonHint:
        'ಕೆಳಗೆ ಲೈವ್ IoT JSON ಅಂಟಿಸಿ. ಹೆಚ್ಚಿನ ಅನಿಲ ಮಟ್ಟವು ಸ್ಥಿತಿಯನ್ನು ಕಠಿಣಗೊಳಿಸಬಹುದು, ಸುರಕ್ಷಿತಗೊಳಿಸಲಾಗದು.',
      applyLiveReading: 'ಲೈವ್ ರೀಡಿಂಗ್ ಅನ್ವಯಿಸಿ',
      simParamsTitle: 'ಸಿಮ್ಯುಲೇಶನ್ ನಿಯತಾಂಕಗಳು',
      foodTypeLabel: 'ಆಹಾರ ಪ್ರಕಾರ',
      cookedTimeLabel: 'ಬೇಯಿಸಿದ ಸಮಯ',
      vesselLidLabel: 'ಪಾತ್ರೆಯ ಮುಚ್ಚಳ',
      covered: 'ಮುಚ್ಚಿದ',
      uncovered: 'ತೆರೆದ',
      startTempLabel: 'ಆರಂಭಿಕ ತಾಪಮಾನ',
      roomTempLabel: 'ಕೋಣೆಯ ತಾಪಮಾನ',
      ambientHumidityLabel: 'ಸುತ್ತಲಿನ ತೇವಾಂಶ',
      reheatRuleNote: 'ಮತ್ತೆ ಬಿಸಿ ಮಾಡುವುದರಿಂದ ತಾಪಮಾನ ಹೆಚ್ಚಾಗುತ್ತದೆ, ಅಪಾಯದ ಗಡಿಯಾರ ಮರುಹೊಂದುವುದಿಲ್ಲ',
      reheatBtn: '82°C ಗೆ ಬಿಸಿ ಮಾಡಿ',
      doNotServeTitle: 'ಬಡಿಸಬೇಡಿ — ಹಾಳಾಗುವ ಮಿತಿ ದಾಟಿದೆ',
      doNotServeSuffix: 'ತಕ್ಷಣ ವಿಲೇವಾರಿ ಮಾಡಿ. ಈ ಬ್ಯಾಚ್ ಹಂಚಿಕೆ ಮತ್ತು ವಿತರಣೆಯಿಂದ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.',
      muteAlarm: 'ಎಚ್ಚರಿಕೆ ಮ್ಯೂಟ್ ಮಾಡಿ',
      alarmMuted: 'ಎಚ್ಚರಿಕೆ ಮ್ಯೂಟ್ ಆಗಿದೆ',
      webglPaused: '3D ವೀಕ್ಷಣೆ ವಿರಾಮಗೊಂಡಿದೆ (WebGL ಲಭ್ಯವಿಲ್ಲ)',
      telemetryActiveBelow: 'ಲೈವ್ ತಂಪಾಗುವಿಕೆ ಮತ್ತು ಹಾಳಾಗುವಿಕೆ ದತ್ತಾಂಶ ಕೆಳಗೆ ಸಕ್ರಿಯವಾಗಿದೆ.',
      orbitHint: 'ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಜೂಮ್ ಮಾಡಲು ಸ್ಕ್ರಾಲ್/ಪಿಂಚ್ ಮಾಡಿ',
      thaliPlateSummary: 'ಅನ್ನ · ದಾಲ್ · ಪಲ್ಯ · ರೊಟ್ಟಿ',
      coveredK: 'ಮುಚ್ಚಿದ (k=0.012)',
      uncoveredK: 'ತೆರೆದ (k=0.020)',
    },
    map: {
      poolSimMode: 'ಪೂಲ್ ಸಿಮ್',
      dispatchMode: 'ವಿತರಣೆ',
      searchPlaceholder: 'ಅಡುಗೆಮನೆ, ಕೇಂದ್ರ, ಚಾಲಕ, ಬ್ಯಾಚ್ ಹುಡುಕಿ...',
      sim7Kitchens: '7 ಅಡುಗೆಮನೆ → ಹಬ್ ಸಿಮುಲೇಟ್ ಮಾಡಿ (455 ಊಟ)',
      poolingProgress: 'ಸಂಗ್ರಹಣೆ',
      plus30mAge: '+30ನಿ ಸಮಯ',
      matchPool: 'ಪೂಲ್ ಹೊಂದಿಸಿ',
      activeSurplusOnly: 'ಸಕ್ರಿಯ ಹೆಚ್ಚುವರಿ ಮಾತ್ರ',
      allKitchens: 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆಗಳು',
      paperStyle: 'ಬೀದಿ ನಕ್ಷೆ',
      blueprintStyle: 'OSM',
      layersBtn: 'ಪದರಗಳು',
      layersLegendTitle: 'ನಕ್ಷೆ ಪದರಗಳು ಮತ್ತು ಸೂಚಕ',
      tabPool: 'ಪೂಲ್',
      tabInspector: 'ಪರಿಶೀಲಕ',
      tabRoutes: 'ಮಾರ್ಗಗಳು',
      focusBtn: 'ಕೇಂದ್ರಿಕರಿಸಿ',
      liveHubPoolDash: 'ನೇರ ಹಬ್ ಪೂಲ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      mealsAvailable: 'ಊಟಗಳು ಲಭ್ಯ',
      pooledLabel: 'ಸಂಗ್ರಹಿಸಿದ',
      dispatchedLabel: 'ರವಾನಿಸಿದ',
      requestMealsHubTitle: 'ಹಬ್ ಪೂಲ್‌ನಿಂದ ಊಟ ವಿನಂತಿಸಿ',
      ashramBtn: 'ಆಶ್ರಮ',
      individualBtn: 'ವ್ಯಕ್ತಿ',
      requestMealsCta: 'ಹಬ್‌ನಿಂದ ಊಟ ವಿನಂತಿಸಿ',
      donatingKitchens: 'ದಾನ ಮಾಡುವ ಅಡುಗೆಮನೆಗಳು',
      expiredPruned: 'ಅವಧಿ ಮೀರಿದ ತೆಗೆದವು',
      selectMarkerTitle: 'ಯಾವುದೇ ಗುರುತು ಅಥವಾ ಮಾರ್ಗ ಆಯ್ಕೆಮಾಡಿ',
      selectMarkerDesc:
        'ರಸ್ತೆ ದೂರ, ಬ್ಯಾಚ್‌ಗಳು ಮತ್ತು 3D ಟ್ವಿನ್ ನೋಡಲು ನಕ್ಷೆಯಲ್ಲಿನ ಅಡುಗೆಮನೆ, ಹಬ್, ಕೇಂದ್ರ ಅಥವಾ ಚಾಲಕರನ್ನು ಒತ್ತಿರಿ.',
      activeFoodBatches: 'ಸಕ್ರಿಯ ಆಹಾರ ಬ್ಯಾಚ್‌ಗಳು',
      batchesAtHub: 'ಹಬ್‌ನಲ್ಲಿರುವ ಬ್ಯಾಚ್‌ಗಳು',
      requestsAndDeliveries: 'ವಿನಂತಿಗಳು ಮತ್ತು ವಿತರಣೆಗಳು',
      assignedDeliveries: 'ನಿಯೋಜಿತ ವಿತರಣೆಗಳು',
      noActiveRoutes: 'ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ ಮಾರ್ಗಗಳಿಲ್ಲ. ಪ್ರಾರಂಭಿಸಲು ಡೆಮೊ ಪ್ರಾರಂಭಿಸಿ ಒತ್ತಿರಿ.',
      quickInspectBatches: 'ಸಕ್ರಿಯ ಬ್ಯಾಚ್‌ಗಳ ತ್ವರಿತ ಪರಿಶೀಲನೆ',
      kitchensCount: 'ಅಡುಗೆಮನೆಗಳು',
      poolCount: 'ಪೂಲ್',
      needCount: 'ಬೇಡಿಕೆ',
      routesCount: 'ಮಾರ್ಗಗಳು',
      readyPromptTitle: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ ಸಿದ್ಧವಾಗಿದೆ',
      readyPromptSub: 'ನೇರ ಆಹಾರ ಪೂಲ್ ಮತ್ತು ವಿತರಣೆ ಪ್ರಾರಂಭಿಸಲು ಡೆಮೊ ಪ್ರಾರಂಭಿಸಿ ಒತ್ತಿರಿ.',
    },
  },
};

export function localizeAreaName(areaId: string, fallback: string, lang: Language): string {
  if (lang === 'en') return fallback;
  const map: Record<string, { hi: string; kn: string }> = {
    'basavanagudi-jayanagar': {
      hi: 'बसवनागुड़ी – जयनगर',
      kn: 'ಬಸವನಗುಡಿ – ಜಯನಗರ',
    },
    'indiranagar-koramangala': {
      hi: 'इंदिरानगर – कोरमंगला',
      kn: 'ಇಂದಿರಾನಗರ – ಕೋರಮಂಗಲ',
    },
    'malleshwaram-rajajinagar': {
      hi: 'मल्लेश्वरम – राजाजीनगर',
      kn: 'ಮಲ್ಲೇಶ್ವರಂ – ರಾಜಾಜಿನಗರ',
    },
  };
  return map[areaId]?.[lang] ?? fallback;
}

export function localizeStage(stage: BatchStage, lang: Language): string {
  if (lang === 'en') return stage;
  const dict: Record<BatchStage, { hi: string; kn: string }> = {
    Expected: { hi: 'अपेक्षित', kn: 'ನಿರೀಕ್ಷಿತ' },
    Confirmed: { hi: 'पुष्ट', kn: 'ದೃಢೀಕೃತ' },
    Matched: { hi: 'मिलान हुआ', kn: 'ಹೊಂದಿಸಲಾಗಿದೆ' },
    'Picked up': { hi: 'पिकअप हुआ', kn: 'ಪಿಕಪ್ ಆಗಿದೆ' },
    'At hub': { hi: 'हब पर', kn: 'ಹಬ್‌ನಲ್ಲಿ' },
    'Out for delivery': { hi: 'वितरण हेतु निकला', kn: 'ವಿತರಣೆಗೆ ಹೊರಟಿದೆ' },
    Delivered: { hi: 'वितरित', kn: 'ವಿತರಿಸಲಾಗಿದೆ' },
    Expired: { hi: 'समाप्त', kn: 'ಅವಧಿ ಮೀರಿದೆ' },
    Cancelled: { hi: 'रद्द', kn: 'ರದ್ದಾಗಿದೆ' },
  };
  return dict[stage]?.[lang] ?? stage;
}

export function localizeCentreType(type: CentreType, lang: Language): string {
  if (lang === 'en') {
    if (type === 'vriddhashram') return 'Vriddhashram';
    if (type === 'anathashram') return 'Anathashram';
    if (type === 'individual') return 'Individual';
    return 'Temple Point';
  }
  const dict: Record<CentreType, { hi: string; kn: string }> = {
    vriddhashram: { hi: 'वृद्धाश्रम', kn: 'ವೃದ್ಧಾಶ್ರಮ' },
    anathashram: { hi: 'अनाथालय', kn: 'ಅನಾಥಾಶ್ರಮ' },
    temple: { hi: 'मंदिर केंद्र', kn: 'ದೇವಸ್ಥಾನ ಕೇಂದ್ರ' },
    individual: { hi: 'व्यक्ति', kn: 'ವ್ಯಕ್ತಿ' },
  };
  return dict[type]?.[lang] ?? type;
}

export function localizeDiet(diet: DietType, lang: Language): string {
  const t = TRANSLATIONS[lang];
  if (diet === 'veg') return t.common.veg;
  if (diet === 'non-veg') return t.common.nonVeg;
  return t.common.mixed;
}

export function localizeDietNeed(need: CentreDietNeed, lang: Language): string {
  if (lang === 'en') {
    if (need === 'veg') return 'Pure Veg';
    if (need === 'soft-veg') return 'Soft Veg (Seniors)';
    if (need === 'jain') return 'Jain Veg';
    return 'Veg / Non-Veg OK';
  }
  const dict: Record<CentreDietNeed, { hi: string; kn: string }> = {
    veg: { hi: 'शुद्ध शाकाहारी', kn: 'ಶುದ್ಧ ಸಸ್ಯಾಹಾರಿ' },
    'soft-veg': { hi: 'नरम शाकाहारी (वरिष्ठ)', kn: 'ಮೃದು ಸಸ್ಯಾಹಾರಿ (ಹಿರಿಯರು)' },
    jain: { hi: 'जैन शाकाहारी', kn: 'ಜೈನ್ ಸಸ್ಯಾಹಾರಿ' },
    'non-veg-ok': { hi: 'शाकाहारी / मांसाहारी ठीक', kn: 'ಸಸ್ಯಾಹಾರಿ / ಮಾಂಸಾಹಾರಿ ಸರಿ' },
  };
  return dict[need]?.[lang] ?? need;
}

export function localizeJobStatus(status: DeliveryJob['status'], lang: Language): string {
  if (lang === 'en') return status;
  const dict: Record<DeliveryJob['status'], { hi: string; kn: string }> = {
    'Awaiting Driver': { hi: 'ड्राइवर की प्रतीक्षा', kn: 'ಚಾಲಕರಿಗಾಗಿ ಕಾಯುತ್ತಿದೆ' },
    Accepted: { hi: 'स्वीकृत', kn: 'ಸ್ವೀಕರಿಸಲಾಗಿದೆ' },
    'Picked Up': { hi: 'पिकअप पूर्ण', kn: 'ಪಿಕಪ್ ಆಗಿದೆ' },
    'At Hub': { hi: 'हब पर', kn: 'ಹಬ್‌ನಲ್ಲಿ' },
    'Out for Delivery': { hi: 'वितरण रास्ते में', kn: 'ವಿತರಣೆ ಮಾರ್ಗದಲ್ಲಿ' },
    Delivered: { hi: 'वितरित', kn: 'ವಿತರಿಸಲಾಗಿದೆ' },
    Cancelled: { hi: 'रद्द', kn: 'ರದ್ದಾಗಿದೆ' },
  };
  return dict[status]?.[lang] ?? status;
}

export function localizeFoodCategory(cat: FoodCategory, lang: Language): string {
  if (lang === 'en') return cat;
  const dict: Record<FoodCategory, { hi: string; kn: string }> = {
    'South Indian Thali (Rice, Dal, Sabzi, Roti)': {
      hi: 'दक्षिण भारतीय थाली (चावल, दाल, सब्ज़ी, रोटी)',
      kn: 'ದಕ್ಷಿಣ ಭಾರತೀಯ ಊಟ (ಅನ್ನ, ಬೇಳೆ ಸಾರು, ಪಲ್ಯ, ರೊಟ್ಟಿ)',
    },
    'Rice & Sambar': { hi: 'चावल और सांबर', kn: 'ಅನ್ನ ಮತ್ತು ಸಾಂಬಾರ್' },
    'Biryani / Pulav': { hi: 'बिरयानी / पुलाव', kn: 'ಬಿರಿಯಾನಿ / ಪಲಾವ್' },
    'Non-Veg Curry & Rice': { hi: 'मांसाहारी करी और चावल', kn: 'ಮಾಂಸಾಹಾರಿ ಕರಿ ಮತ್ತು ಅನ್ನ' },
    'Dry Sabzi & Chapati': { hi: 'सूखी सब्ज़ी और चपाती', kn: 'ಒಣ ಪಲ್ಯ ಮತ್ತು ಚಪಾತಿ' },
    'Curd Rice & Sides': { hi: 'दही चावल', kn: 'ಮೊಸರನ್ನ ಮತ್ತು ಸೈಡ್ಸ್' },
  };
  return dict[cat]?.[lang] ?? cat;
}

export function localizeAllergen(allergen: string, lang: Language): string {
  if (lang === 'en') return allergen;
  const dict: Record<string, { hi: string; kn: string }> = {
    Gluten: { hi: 'ग्लूटेन', kn: 'ಗ್ಲುಟೆನ್' },
    Dairy: { hi: 'डेयरी', kn: 'ಹಾಲು / ಡೈರಿ' },
    Peanuts: { hi: 'मूंगफली', kn: 'ಶೇಂಗಾ (ಕಡಲೆಕಾಯಿ)' },
    Nuts: { hi: 'मेवे (नट्स)', kn: 'ಬೀಜಗಳು (ನಟ್ಸ್)' },
    Soy: { hi: 'सोया', kn: 'ಸೋಯಾ' },
    Shellfish: { hi: 'शेलफ़िश', kn: 'ಚಿಪ್ಪುಮೀನು' },
  };
  return dict[allergen]?.[lang] ?? allergen;
}

export function localizeDriverStatus(status: string, lang: Language): string {
  if (lang === 'en') return status;
  const dict: Record<string, { hi: string; kn: string }> = {
    Available: { hi: 'उपलब्ध', kn: 'ಲಭ್ಯ' },
    Alerted: { hi: 'सूचित', kn: 'ಎಚ್ಚರಿಕೆ' },
    'On Delivery': { hi: 'डिलीवरी पर', kn: 'ವಿತರಣೆಯಲ್ಲಿ' },
    Offline: { hi: 'ऑफ़लाइन', kn: 'ಆಫ್‌ಲೈನ್' },
  };
  return dict[status]?.[lang] ?? status;
}

export function localizeRequestStatus(status: string, lang: Language): string {
  if (lang === 'en') return status;
  const dict: Record<string, { hi: string; kn: string }> = {
    Open: { hi: 'खुला', kn: 'ತೆರೆದಿದೆ' },
    Matched: { hi: 'मिलान हुआ', kn: 'ಹೊಂದಿಸಲಾಗಿದೆ' },
    'Partially Matched': { hi: 'आंशिक मिलान', kn: 'ಭಾಗಶಃ ಹೊಂದಿಕೆ' },
    'In Transit': { hi: 'रास्ते में', kn: 'ಮಾರ್ಗದಲ್ಲಿದೆ' },
    Delivered: { hi: 'वितरित', kn: 'ವಿತರಿಸಲಾಗಿದೆ' },
  };
  return dict[status]?.[lang] ?? status;
}
