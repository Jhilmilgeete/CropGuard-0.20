"use client";
import type React from "react";
import { createContext, useContext, useMemo, useState } from "react";

type Lang = "en" | "hi";
type LanguageContextType = {
  language: Lang;
  setLanguage: (l: Lang) => void;
  t: (key: string, fallback?: string) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const translations: Record<Lang, Record<string, string>> = {
  en: {
    // App Name
    appName: "CropGuardAI",

    // Navigation
    home: "Home",
    dashboard: "Dashboard",
    detect: "Detect",
    weather: "Weather",
    fertilizers: "Fertilizers",
    cropRecommendation: "Crop Rec.",
    history: "History",
    settings: "Settings",
    logout: "Logout",
    loginRegister: "Login / Register",
    login: "Login",
    register: "Register",

    // Common Actions
    start: "Start",
    detectDiseaseNow: "Detect Disease Now",
    watchDemo: "Watch Demo",
    browse: "Browse",
    save: "Save",
    cancel: "Cancel",
    submit: "Submit",
    refresh: "Refresh",
    clear: "Clear",
    export: "Export",
    download: "Download",
    upload: "Upload",
    analyze: "Analyze",
    back: "Back",
    next: "Next",
    done: "Done",
    detectNow: "Detect Now",

    // Dashboard
    welcomeBack: "Welcome back",
    totalScans: "Total Scans",
    healthyCrops: "Healthy Crops",
    issuesFound: "Issues Found",
    aiAccuracy: "AI Accuracy",
    quickActions: "Quick Actions",
    recentDetections: "Recent Detections",
    diseaseAnalysis: "Disease Analysis",
    weatherToday: "Weather Today",
    profile: "Profile",
    farmingTip: "Farming Tip",
    scanNow: "Scan Now",
    lastUpdated: "Last updated",
    averageConfidence: "Average confidence",
    noDetectionsYet: "No detections yet",
    startDetection: "Start by uploading your first crop image for analysis",

    // Detection
    diseaseDetectionHub: "Disease Detection Hub",
    uploadHere: "Drag & drop image here",
    location: "Location",
    useGPS: "Use GPS",
    analyzeImage: "Analyze Image",
    results: "Results",
    saveToHistory: "Save to History",
    getFertilizers: "Get Fertilizers",
    confidence: "Confidence",
    healthy: "Healthy",
    unhealthy: "Unhealthy",
    cropType: "Crop Type",
    diseaseDetected: "Disease Detected",

    // Weather
    weatherRisk: "Weather & Risk Assessment",
    enterCity: "Enter city...",
    useGpsShort: "Use GPS",
    refreshWeather: "Refresh Weather",
    viewForecast: "View Forecast",
    temperature: "Temperature",
    humidity: "Humidity",
    windSpeed: "Wind Speed",
    pressure: "Pressure",
    visibility: "Visibility",
    condition: "Condition",
    detailedWeather: "Detailed Weather",
    weatherInsights: "Weather Insights",

    // Fertilizer
    fertilizerTitle: "Fertilizer Recommendations",
    selectCrop: "Search crops...",
    popular: "Popular",
    organic: "Organic",
    chemical: "Chemical",
    soilTips: "Soil Tips",
    dosageCalculator: "Dosage Calculator",
    areaHa: "Area (ha)",
    totalKg: "Total (kg)",
    downloadPdf: "Download PDF",
    saveRecommendations: "Save Recommendations",
    fertilizerGuide: "Fertilizer Guide",

    // History
    historyTitle: "Detection History & Analytics",
    filter: "Filter",
    last30Days: "Last 30 days",
    allCrops: "All Crops",
    searchDetections: "Search detections...",
    exportCsv: "Export CSV",
    clearHistory: "Clear History",
    detectionHistory: "Detection History",

    // Authentication
    username: "Username",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    otp: "OTP",
    sendOtp: "Send OTP",
    verifyOtp: "Verify OTP",
    loginSuccessful: "Login successful",
    registrationSuccessful: "Registration successful",

    // Footer
    quickAccess: "Quick Access",
    contactUs: "Contact Us",
    stayConnected: "Stay Connected",
    allRightsReserved: "All rights reserved",
    madeWithLove: "Made with love for farmers",
    privacy: "Privacy",
    terms: "Terms",

    // Features
    features: "Key Features",
    howItWorks: "How it works",
    step1: "1. Upload",
    step2: "2. Analyze",
    step3: "3. Treat",
    trustedBy: "Trusted by farmers",

    // Time & Date
    hoursAgo: "hours ago",
    daysAgo: "days ago",
    yesterday: "Yesterday",
    today: "Today",

    // Status & Messages
    loading: "Loading",
    error: "Error",
    success: "Success",
    warning: "Warning",
    info: "Information",
    noData: "No data available",
    tryAgain: "Try again",

    // Language
    language: "Language",
    english: "English",
    hindi: "हिंदी",

    // Additional UI Elements
    memberSince: "Member since",
    lastMonth: "Last 30 days",
    thisWeek: "This week",
    days: "days",
    hours: "hours",
    minutes: "minutes",
    seconds: "seconds",
    ago: "ago",
    unknown: "Unknown",
    na: "N/A",
  },
  hi: {
    // App Name
    appName: "क्रॉपगार्डएआई",

    // Navigation
    home: "होम",
    dashboard: "डैशबोर्ड",
    detect: "पहचान",
    weather: "मौसम",
    fertilizers: "उर्वरक",
    cropRecommendation: "फसल सुझाव",
    history: "इतिहास",
    settings: "सेटिंग्स",
    logout: "लॉगआउट",
    loginRegister: "लॉगिन / पंजीकरण",
    login: "लॉगिन",
    register: "पंजीकरण",

    // Common Actions
    start: "शुरू करें",
    detectDiseaseNow: "रोग पहचानें",
    watchDemo: "डेमो देखें",
    browse: "ब्राउज़ करें",
    save: "सहेजें",
    cancel: "रद्द करें",
    submit: "जमा करें",
    refresh: "ताज़ा करें",
    clear: "साफ़ करें",
    export: "निर्यात करें",
    download: "डाउनलोड करें",
    upload: "अपलोड करें",
    analyze: "विश्लेषण करें",
    back: "वापस",
    next: "आगे",
    done: "पूर्ण",
    detectNow: "अभी पहचानें",

    // Dashboard
    welcomeBack: "वापस स्वागत है",
    totalScans: "कुल स्कैन",
    healthyCrops: "स्वस्थ फसलें",
    issuesFound: "समस्याएं मिलीं",
    aiAccuracy: "एआई सटीकता",
    quickActions: "त्वरित क्रियाएं",
    recentDetections: "हाल की पहचान",
    diseaseAnalysis: "रोग विश्लेषण",
    weatherToday: "आज का मौसम",
    profile: "प्रोफ़ाइल",
    farmingTip: "खेती की सलाह",
    scanNow: "अभी स्कैन करें",
    lastUpdated: "अंतिम अपडेट",
    averageConfidence: "औसत विश्वसनीयता",
    noDetectionsYet: "अभी तक कोई पहचान नहीं",
    startDetection:
      "विश्लेषण के लिए अपनी पहली फसल की छवि अपलोड करके शुरुआत करें",

    // Detection
    diseaseDetectionHub: "रोग पहचान केंद्र",
    uploadHere: "यहाँ छवि खींचें और छोड़ें",
    location: "स्थान",
    useGPS: "जीपीएस का उपयोग करें",
    analyzeImage: "छवि का विश्लेषण करें",
    results: "परिणाम",
    saveToHistory: "इतिहास में सहेजें",
    getFertilizers: "उर्वरक प्राप्त करें",
    confidence: "विश्वसनीयता",
    healthy: "स्वस्थ",
    unhealthy: "अस्वस्थ",
    cropType: "फसल का प्रकार",
    diseaseDetected: "रोग की पहचान",

    // Weather
    weatherRisk: "मौसम और जोखिम आकलन",
    enterCity: "शहर दर्ज करें...",
    useGpsShort: "जीपीएस",
    refreshWeather: "मौसम ताज़ा करें",
    viewForecast: "पूर्वानुमान देखें",
    temperature: "तापमान",
    humidity: "आर्द्रता",
    windSpeed: "हवा की गति",
    pressure: "दबाव",
    visibility: "दृश्यता",
    condition: "स्थिति",
    detailedWeather: "विस्तृत मौसम",
    weatherInsights: "मौसम की जानकारी",

    // Fertilizer
    fertilizerTitle: "उर्वरक सिफारिशें",
    selectCrop: "फसलों को खोजें...",
    popular: "लोकप्रिय",
    organic: "जैविक",
    chemical: "रासायनिक",
    soilTips: "मिट्टी की सलाह",
    dosageCalculator: "खुराक कैलकुलेटर",
    areaHa: "क्षेत्र (हेक्टेयर)",
    totalKg: "कुल (किलोग्राम)",
    downloadPdf: "पीडीएफ डाउनलोड करें",
    saveRecommendations: "सिफारिशें सहेजें",
    fertilizerGuide: "उर्वरक गाइड",

    // History
    historyTitle: "पहचान इतिहास और विश्लेषिकी",
    filter: "फ़िल्टर",
    last30Days: "पिछले 30 दिन",
    allCrops: "सभी फसलें",
    searchDetections: "पहचान खोजें...",
    exportCsv: "CSV निर्यात करें",
    clearHistory: "इतिहास साफ़ करें",
    detectionHistory: "पहचान इतिहास",

    // Authentication
    username: "उपयोगकर्ता नाम",
    email: "ईमेल",
    password: "पासवर्ड",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    otp: "ओटीपी",
    sendOtp: "ओटीपी भेजें",
    verifyOtp: "ओटीपी सत्यापित करें",
    loginSuccessful: "लॉगिन सफल",
    registrationSuccessful: "पंजीकरण सफल",

    // Footer
    quickAccess: "त्वरित पहुंच",
    contactUs: "संपर्क करें",
    stayConnected: "जुड़े रहें",
    allRightsReserved: "सभी अधिकार सुरक्षित",
    madeWithLove: "किसानों के लिए प्रेम से बनाया गया",
    privacy: "गोपनीयता",
    terms: "नियम",

    // Features
    features: "मुख्य विशेषताएँ",
    howItWorks: "कैसे काम करता है",
    step1: "1. अपलोड करें",
    step2: "2. विश्लेषण करें",
    step3: "3. उपचार करें",
    trustedBy: "किसानों द्वारा भरोसेमंद",

    // Time & Date
    hoursAgo: "घंटे पहले",
    daysAgo: "दिन पहले",
    yesterday: "कल",
    today: "आज",

    // Status & Messages
    loading: "लोड हो रहा है",
    error: "त्रुटि",
    success: "सफलता",
    warning: "चेतावनी",
    info: "जानकारी",
    noData: "कोई डेटा उपलब्ध नहीं",
    tryAgain: "फिर कोशिश करें",

    // Language
    language: "भाषा",
    english: "English",
    hindi: "हिंदी",

    // Additional UI Elements
    memberSince: "से सदस्य",
    lastMonth: "पिछले 30 दिन",
    thisWeek: "इस सप्ताह",
    days: "दिन",
    hours: "घंटे",
    minutes: "मिनट",
    seconds: "सेकंड",
    ago: "पहले",
    unknown: "अज्ञात",
    na: "उपलब्ध नहीं",
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Lang>("en");

  const t = useMemo(
    () => (key: string, fallback?: string) => {
      try {
        const translation = translations[language]?.[key];
        if (translation && translation.trim()) {
          return translation;
        }

        // Fallback to English if Hindi translation is missing
        if (language === "hi" && translations.en[key]) {
          return translations.en[key];
        }

        return fallback ?? key;
      } catch (error) {
        console.warn(`Translation error for key "${key}":`, error);
        return fallback ?? key;
      }
    },
    [language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    console.error("useLanguage must be used within LanguageProvider");
    // Return a safe default instead of throwing
    return {
      language: "en" as Lang,
      setLanguage: () => {},
      t: (key: string, fallback?: string) => fallback ?? key,
    };
  }
  return ctx;
}
