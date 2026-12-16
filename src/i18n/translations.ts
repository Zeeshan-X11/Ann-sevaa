import type { Language, SafetyStatus, UserRole } from '../types';

export interface TranslationBundle {
  appName: string;
  tagline: string;
  demoDataLabel: string;
  safetyNote: string;
  roles: Record<UserRole, string>;
  tabs: {
    workspace: string;
    foodTwin: string;
    areaPool: string;
    bengaluruMap: string;
  };
  status: Record<SafetyStatus, string>;
  common: {
    servings: string;
    safeTimeLeft: string;
    minutes: string;
    veg: string;
    nonVeg: string;
    mixed: string;
    inspect3d: string;
    resetDemo: string;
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
  };
  centre: {
    heading: string;
    dignityCaption: string;
    nearbyFood: string;
    requestForm: string;
    submitRequest: string;
    confirmReceipt: string;
  };
  driver: {
    heading: string;
    incomingAlert: string;
    accept: string;
    decline: string;
    scanQr: string;
    confirmPickup: string;
    confirmDrop: string;
    autoReassignNote: string;
  };
  hub: {
    heading: string;
    recheckTitle: string;
    acceptDispatch: string;
    rejectSpoiled: string;
  };
  admin: {
    heading: string;
    servingsRescued: string;
    peopleServed: string;
    foodExpired: string;
    activeDrivers: string;
    avgDeliveryTime: string;
    unmetRequests: string;
    runAutoMatch: string;
    overrideTitle: string;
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
      workspace: 'Role Desk',
      foodTwin: '3D Food Twin',
      areaPool: 'Area Pool',
      bengaluruMap: 'Bengaluru Map',
    },
    status: {
      SAFE: 'SAFE',
      USE_NOW: 'USE NOW',
      DO_NOT_SERVE: 'DO NOT SERVE',
    },
    common: {
      servings: 'servings',
      safeTimeLeft: 'Safe time left',
      minutes: 'min',
      veg: 'Veg',
      nonVeg: 'Non-Veg',
      mixed: 'Mixed',
      inspect3d: '3D Twin',
      resetDemo: 'Reset Demo',
      runEveningSim: 'Run Evening Simulation',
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
    },
    centre: {
      heading: 'Community Dining & Requests',
      dignityCaption: 'Fresh, warm meals served with dignity across Bengaluru.',
      nearbyFood: 'Food Available Nearby',
      requestForm: 'Request Meals',
      submitRequest: 'Submit Meal Request',
      confirmReceipt: 'Confirm Receipt',
    },
    driver: {
      heading: 'Volunteer & Delivery Dispatch',
      incomingAlert: 'New Rescue Dispatch',
      accept: 'Accept Pickup',
      decline: 'Decline',
      scanQr: 'Scan Batch QR',
      confirmPickup: 'Confirm Pickup',
      confirmDrop: 'Confirm Drop-Off',
      autoReassignNote: 'Auto-reassigns if no response within 3 minutes.',
    },
    hub: {
      heading: 'Basavanagudi Cold-Chain & Sort Hub',
      recheckTitle: 'Incoming Safety Recheck',
      acceptDispatch: 'Accept & Dispatch Leg 2',
      rejectSpoiled: 'Reject & Mark Expired',
    },
    admin: {
      heading: 'Bengaluru Rescue Operations',
      servingsRescued: 'Servings rescued',
      peopleServed: 'People served',
      foodExpired: 'Food expired',
      activeDrivers: 'Active drivers',
      avgDeliveryTime: 'Avg delivery time',
      unmetRequests: 'Unmet requests',
      runAutoMatch: 'Run Smart Matching',
      overrideTitle: 'Admin Score Override (Safety Rules Always Enforced)',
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
      workspace: 'कार्य डेस्क',
      foodTwin: '3D फ़ूड ट्विन',
      areaPool: 'एरिया पूल',
      bengaluruMap: 'बेंगलुरु मैप',
    },
    status: {
      SAFE: 'सुरक्षित (SAFE)',
      USE_NOW: 'अभी उपयोग करें (USE NOW)',
      DO_NOT_SERVE: 'न परोसें (DO NOT SERVE)',
    },
    common: {
      servings: 'थालियाँ',
      safeTimeLeft: 'शेष सुरक्षित समय',
      minutes: 'मिनट',
      veg: 'शाकाहारी',
      nonVeg: 'मांसाहारी',
      mixed: 'मिश्रित',
      inspect3d: '3D ट्विन',
      resetDemo: 'डेमो रीसेट',
      runEveningSim: 'शाम का सिमुलेशन चलाएँ',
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
      blockRedWarning: 'अवरुद्ध: खतरा घड़ी 240 मिनट से अधिक है। लाल बैच सूचीबद्ध नहीं हो सकते।',
      listBatch: 'बैच की पुष्टि और सूचीबद्ध करें',
    },
    centre: {
      heading: 'सामुदायिक भोजन एवं अनुरोध',
      dignityCaption: 'बेंगलुरु भर में सम्मान के साथ ताज़ा और पौष्टिक भोजन।',
      nearbyFood: 'पास में उपलब्ध भोजन',
      requestForm: 'भोजन का अनुरोध करें',
      submitRequest: 'अनुरोध भेजें',
      confirmReceipt: 'प्राप्ति की पुष्टि करें',
    },
    driver: {
      heading: 'स्वयंसेवक और डिलीवरी डिस्पैच',
      incomingAlert: 'नया भोजन बचाव कार्य',
      accept: 'स्वीकार करें',
      decline: 'अस्वीकार करें',
      scanQr: 'QR कोड स्कैन करें',
      confirmPickup: 'पिकअप की पुष्टि करें',
      confirmDrop: 'डिलीवरी की पुष्टि करें',
      autoReassignNote: '3 मिनट में उत्तर न मिलने पर स्वतः दूसरे ड्राइवर को सौंपा जाएगा।',
    },
    hub: {
      heading: 'बसवनागुड़ी हब और सुरक्षा जाँच',
      recheckTitle: 'आने वाले बैच की सुरक्षा पुनर्जाँच',
      acceptDispatch: 'स्वीकार करें और भेजें',
      rejectSpoiled: 'अस्वीकार करें (समाप्त)',
    },
    admin: {
      heading: 'बेंगलुरु बचाव संचालन',
      servingsRescued: 'बचाई गई थालियाँ',
      peopleServed: 'भोजन प्राप्त लोग',
      foodExpired: 'समाप्त भोजन',
      activeDrivers: 'सक्रिय ड्राइवर',
      avgDeliveryTime: 'औसत डिलीवरी समय',
      unmetRequests: 'लंबित अनुरोध',
      runAutoMatch: 'स्मार्ट मैचिंग चलाएँ',
      overrideTitle: 'एडमिन स्कोर ओवरराइड (सुरक्षा नियम हमेशा लागू)',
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
      workspace: 'ಕಾರ್ಯಪೀಠ',
      foodTwin: '3D ಆಹಾರ ಟ್ವಿನ್',
      areaPool: 'ಪ್ರದೇಶ ಪೂಲ್',
      bengaluruMap: 'ಬೆಂಗಳೂರು ನಕ್ಷೆ',
    },
    status: {
      SAFE: 'ಸುರಕ್ಷಿತ (SAFE)',
      USE_NOW: 'ತಕ್ಷಣ ಬಳಸಿ (USE NOW)',
      DO_NOT_SERVE: 'ಬಡಿಸಬೇಡಿ (DO NOT SERVE)',
    },
    common: {
      servings: 'ಊಟಗಳು',
      safeTimeLeft: 'ಉಳಿದ ಸುರಕ್ಷಿತ ಸಮಯ',
      minutes: 'ನಿಮಿಷ',
      veg: 'ಸಸ್ಯಾಹಾರಿ',
      nonVeg: 'ಮಾಂಸಾಹಾರಿ',
      mixed: 'ಮಿಶ್ರ',
      inspect3d: '3D ಟ್ವಿನ್',
      resetDemo: 'ಡೆಮೊ ಮರುಹೊಂದಿಸಿ',
      runEveningSim: 'ಸಂಜೆಯ ಸಿಮ್ಯುಲೇಶನ್ ಚಾಲಿಸಿ',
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
    },
    centre: {
      heading: 'ಸಮುದಾಯ ಭೋಜನ ಮತ್ತು ವಿನಂತಿಗಳು',
      dignityCaption: 'ಬೆಂಗಳೂರಿನಾದ್ಯಂತ ಗೌರವದಿಂದ ತಾಜಾ ಮತ್ತು ಬಿಸಿ ಊಟ.',
      nearbyFood: 'ಹತ್ತಿರ ಲಭ್ಯವಿರುವ ಆಹಾರ',
      requestForm: 'ಊಟಕ್ಕಾಗಿ ವಿನಂತಿಸಿ',
      submitRequest: 'ವಿನಂತಿ ಸಲ್ಲಿಸಿ',
      confirmReceipt: 'ಸ್ವೀಕೃತಿ ದೃಢೀಕರಿಸಿ',
    },
    driver: {
      heading: 'ಸ್ವಯಂಸೇವಕ ಮತ್ತು ವಿತರಣಾ ವಿಭಾಗ',
      incomingAlert: 'ಹೊಸ ಆಹಾರ ರಕ್ಷಣಾ ಕಾರ್ಯ',
      accept: 'ಸ್ವೀಕರಿಸಿ',
      decline: 'ನಿರಾಕರಿಸಿ',
      scanQr: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      confirmPickup: 'ಪಿಕಪ್ ದೃಢೀಕರಿಸಿ',
      confirmDrop: 'ವಿತರಣೆ ದೃಢೀಕರಿಸಿ',
      autoReassignNote: '3 ನಿಮಿಷಗಳಲ್ಲಿ ಪ್ರತಿಕ್ರಿಯೆ ಇಲ್ಲದಿದ್ದರೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮರುನಿಯೋಜಿಸಲಾಗುತ್ತದೆ.',
    },
    hub: {
      heading: 'ಬಸವನಗುಡಿ ಹಬ್ ಮತ್ತು ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ',
      recheckTitle: 'ಒಳಬರುವ ಬ್ಯಾಚ್ ಸುರಕ್ಷತಾ ಮರುಪರಿಶೀಲನೆ',
      acceptDispatch: 'ಸ್ವೀಕರಿಸಿ ಮತ್ತು ಕಳುಹಿಸಿ',
      rejectSpoiled: 'ನಿರಾಕರಿಸಿ (ಅವಧಿ ಮೀರಿದೆ)',
    },
    admin: {
      heading: 'ಬೆಂಗಳೂರು ಆಹಾರ ರಕ್ಷಣಾ ಕಾರ್ಯಾಚರಣೆ',
      servingsRescued: 'ಉಳಿಸಿದ ಊಟಗಳು',
      peopleServed: 'ಊಟ ಪಡೆದ ಜನರು',
      foodExpired: 'ಅವಧಿ ಮೀರಿದ ಆಹಾರ',
      activeDrivers: 'ಸಕ್ರಿಯ ಚಾಲಕರು',
      avgDeliveryTime: 'ಸರಾಸರಿ ವಿತರಣಾ ಸಮಯ',
      unmetRequests: 'ಬಾಕಿ ವಿನಂತಿಗಳು',
      runAutoMatch: 'ಸ್ಮಾರ್ಟ್ ಮ್ಯಾಚಿಂಗ್ ಚಾಲಿಸಿ',
      overrideTitle: 'ಆಡಳಿತ ಸ್ಕೋರ್ ಓವರ್‌ರೈಡ್ (ಸುರಕ್ಷತಾ ನಿಯಮಗಳು ಕಡ್ಡಾಯ)',
    },
  },
};
