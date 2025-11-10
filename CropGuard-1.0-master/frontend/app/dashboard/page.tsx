"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Camera,
  History,
  Cloud,
  FlaskConical,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Users,
  Activity,
  Calendar,
  MapPin,
  Leaf,
  Bug,
  Droplets,
  Sun,
  Thermometer,
  Wind,
  Eye,
  RefreshCw,
  Zap,
  BarChart3,
  PieChart,
  LineChart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface DetectionRecord {
  timestamp: number;
  disease: string;
  crop_type: string;
  confidence: number;
  location?: {
    city?: string;
    latitude?: number;
    longitude?: number;
  };
}

interface DashboardStats {
  totalDetections: number;
  healthyCrops: number;
  diseasedCrops: number;
  averageConfidence: number;
  recentDetections: DetectionRecord[];
  diseaseFrequency: Record<string, number>;
}

interface WeatherData {
  temperature: number;
  humidity: number;
  condition: string;
  description: string;
  windSpeed: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  city: string;
}

const Dashboard = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalDetections: 0,
    healthyCrops: 0,
    diseasedCrops: 0,
    averageConfidence: 0,
    recentDetections: [],
    diseaseFrequency: {},
  });
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/register");
    }
  }, [isAuthenticated, loading, router]);

  const fetchDashboardStats = async () => {
    if (!user?.username) return;

    try {
      setIsLoadingStats(true);
      const response = await fetch(
        `/api/disease-history?user_id=${user.username}&days=30`,
      );

      if (response.ok) {
        const data = await response.json();
        const records = data.records || [];

        // Calculate statistics
        const totalDetections = records.length;
        let healthyCrops = 0;
        let diseasedCrops = 0;
        let totalConfidence = 0;

        records.forEach((record: DetectionRecord) => {
          if (
            record.disease &&
            (record.disease.toLowerCase().includes("healthy") ||
              record.disease.toLowerCase() === "healthy")
          ) {
            healthyCrops++;
          } else {
            diseasedCrops++;
          }
          totalConfidence += record.confidence || 0;
        });

        const averageConfidence =
          totalDetections > 0 ? totalConfidence / totalDetections : 0;
        const recentDetections = records
          .sort(
            (a: DetectionRecord, b: DetectionRecord) =>
              b.timestamp - a.timestamp,
          )
          .slice(0, 5);

        setDashboardStats({
          totalDetections,
          healthyCrops,
          diseasedCrops,
          averageConfidence: Math.round(averageConfidence * 100),
          recentDetections,
          diseaseFrequency: data.frequency_by_disease || {},
        });
      } else {
        // If no data available, show zero stats
        setDashboardStats({
          totalDetections: 0,
          healthyCrops: 0,
          diseasedCrops: 0,
          averageConfidence: 0,
          recentDetections: [],
          diseaseFrequency: {},
        });
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      // Set default stats on error
      setDashboardStats({
        totalDetections: 0,
        healthyCrops: 0,
        diseasedCrops: 0,
        averageConfidence: 0,
        recentDetections: [],
        diseaseFrequency: {},
      });
    } finally {
      setIsLoadingStats(false);
    }
  };

  const fetchWeatherData = async () => {
    try {
      setIsLoadingWeather(true);

      // Check if geolocation is available
      if (!navigator.geolocation) {
        console.warn("Geolocation is not supported by this browser");
        await getWeatherByCity("New Delhi");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            await getWeatherByCoords(latitude, longitude);
          } catch (error) {
            console.error("Error with geolocation data:", error);
            await getWeatherByCity("New Delhi");
          }
        },
        async (error) => {
          console.warn("Geolocation error:", error.message);
          await getWeatherByCity("New Delhi");
        },
        {
          timeout: 10000,
          enableHighAccuracy: false,
          maximumAge: 300000, // 5 minutes
        },
      );
    } catch (error) {
      console.error("Error fetching weather:", error);
      setIsLoadingWeather(false);
      // Set default weather data on error
      setWeatherData({
        temperature: 0,
        humidity: 0,
        condition: t("noData"),
        description: t("noData"),
        windSpeed: 0,
        pressure: 0,
        visibility: 0,
        uvIndex: 0,
        city: t("unknown"),
      });
    }
  };

  const getWeatherByCoords = async (lat: number, lon: number) => {
    try {
      // Validate coordinates
      if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
        throw new Error("Invalid coordinates");
      }

      const response = await fetch("/api/weather", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          latitude: lat,
          longitude: lon,
          language: language === "hi" ? "hi" : "en",
        }),
      });

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();

      // Validate response data
      if (!data || typeof data !== "object") {
        throw new Error("Invalid weather data received");
      }

      setWeatherData({
        temperature: Math.round(data.temperature || 0),
        humidity: data.humidity || 0,
        condition: data.description || t("unknown"),
        description: data.description || t("unknown"),
        windSpeed: Math.round(data.wind_speed || 0),
        pressure: data.pressure || 0,
        visibility: data.visibility || 0,
        uvIndex: data.uv_index || 0,
        city: data.city || t("unknown"),
      });
    } catch (error) {
      console.error("Error fetching weather by coords:", error);
      // Try fallback city on coord failure
      await getWeatherByCity("New Delhi");
    } finally {
      setIsLoadingWeather(false);
    }
  };

  const getWeatherByCity = async (city: string) => {
    try {
      // Validate city name
      if (!city || typeof city !== "string" || city.trim().length === 0) {
        throw new Error("Invalid city name");
      }

      const response = await fetch("/api/weather", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: city.trim(),
          language: language === "hi" ? "hi" : "en",
        }),
      });

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();

      // Validate response data
      if (!data || typeof data !== "object") {
        throw new Error("Invalid weather data received");
      }

      setWeatherData({
        temperature: Math.round(data.temperature || 0),
        humidity: data.humidity || 0,
        condition: data.description || t("unknown"),
        description: data.description || t("unknown"),
        windSpeed: Math.round(data.wind_speed || 0),
        pressure: data.pressure || 0,
        visibility: data.visibility || 0,
        uvIndex: data.uv_index || 0,
        city: data.city || city,
      });
    } catch (error) {
      console.error("Error fetching weather by city:", error);
      // Set fallback weather data on error
      setWeatherData({
        temperature: 0,
        humidity: 0,
        condition: t("noData"),
        description: t("noData"),
        windSpeed: 0,
        pressure: 0,
        visibility: 0,
        uvIndex: 0,
        city: city || t("unknown"),
      });
    } finally {
      setIsLoadingWeather(false);
    }
  };

  const refreshDashboard = async () => {
    setLastRefresh(new Date());
    await Promise.all([fetchDashboardStats(), fetchWeatherData()]);
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDashboardStats();
      fetchWeatherData();
    }
  }, [isAuthenticated, user]);

  const formatTimestamp = (timestamp: number): string => {
    try {
      if (!timestamp || isNaN(timestamp)) {
        return t("unknown");
      }

      const date = new Date(timestamp * 1000);
      const now = new Date();

      if (isNaN(date.getTime())) {
        return t("unknown");
      }

      const diffInHours = Math.floor(
        (now.getTime() - date.getTime()) / (1000 * 60 * 60),
      );

      if (diffInHours < 1) return `${t("hoursAgo")}`;
      if (diffInHours < 24) return `${diffInHours} ${t("hoursAgo")}`;
      if (diffInHours < 48) return t("yesterday");
      return date.toLocaleDateString();
    } catch (error) {
      console.warn("Error formatting timestamp:", error);
      return t("unknown");
    }
  };

  const formatDiseaseName = (disease: string): string => {
    // Basic disease name formatting
    let formatted = disease
      .split("___")
      .map((part) => part.replace(/_/g, " "))
      .join(" - ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");

    // If Hindi is selected, provide basic Hindi translations for common terms
    try {
      if (language === "hi") {
        // Check if Hindi is selected using language state directly
        formatted = formatted
          .replace(/Healthy/gi, "स्वस्थ")
          .replace(/Blight/gi, "झुलसा रोग")
          .replace(/Rust/gi, "रतुआ रोग")
          .replace(/Scab/gi, "पपड़ी रोग")
          .replace(/Rot/gi, "सड़न रोग")
          .replace(/Mildew/gi, "चूर्णी फफूंदी")
          .replace(/Spot/gi, "धब्बा रोग")
          .replace(/Wilt/gi, "मुरझाना रोग")
          .replace(/Mosaic/gi, "मोज़ेक रोग")
          .replace(/Leaf/gi, "पत्ती")
          .replace(/Early/gi, "प्रारंभिक")
          .replace(/Late/gi, "देर से")
          .replace(/Black/gi, "काला")
          .replace(/Brown/gi, "भूरा")
          .replace(/Yellow/gi, "पीला")
          .replace(/Tomato/gi, "टमाटर")
          .replace(/Potato/gi, "आलू")
          .replace(/Apple/gi, "सेब")
          .replace(/Corn/gi, "मक्का")
          .replace(/Wheat/gi, "गेहूं")
          .replace(/Rice/gi, "चावल");
      }
    } catch (error) {
      console.warn("Error translating disease name:", error);
    }

    return formatted;
  };

  const getHealthPercentage = (): number => {
    if (dashboardStats.totalDetections === 0) return 0;
    return Math.round(
      (dashboardStats.healthyCrops / dashboardStats.totalDetections) * 100,
    );
  };

  if (loading || isLoadingStats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const quickActions = [
    {
      title: t("detect"),
      description: t("detectDiseaseNow"),
      icon: Camera,
      href: "/detect",
      color: "bg-blue-500",
      stats: `${dashboardStats.averageConfidence}% ${t("averageConfidence")}`,
    },
    {
      title: t("history"),
      description: t("detectionHistory"),
      icon: History,
      href: "/history",
      color: "bg-green-500",
      stats: `${dashboardStats.totalDetections} ${t("totalScans")}`,
    },
    {
      title: t("weather"),
      description: t("weatherInsights"),
      icon: Cloud,
      href: "/weather",
      color: "bg-cyan-500",
      stats: weatherData ? `${weatherData.temperature}°C` : t("loading"),
    },
    {
      title: t("fertilizers"),
      description: t("fertilizerGuide"),
      icon: FlaskConical,
      href: "/fertilizer",
      color: "bg-orange-500",
      stats: t("fertilizerGuide"),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-green-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <LayoutDashboard size={32} className="text-green-600" />
              {t("welcomeBack")}, {user?.username}!
            </h1>
            <p className="text-gray-600 mt-2">
              {t("lastUpdated")}: {lastRefresh.toLocaleTimeString()}
            </p>
          </div>
          <Button
            onClick={refreshDashboard}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw size={16} />
            {t("refresh")}
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 border-l-4 border-amber-600 hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("totalScans")}
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {dashboardStats.totalDetections}
                </p>
                <p className="text-xs text-gray-500 mt-1">{t("last30Days")}</p>
              </div>
              <div className="bg-amber-100 p-3 rounded-full">
                <Activity className="text-amber-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("healthyCrops")}
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {dashboardStats.healthyCrops}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {getHealthPercentage()}% {t("totalScans").toLowerCase()}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <Leaf className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("issuesFound")}
                </p>
                <p className="text-3xl font-bold text-red-600">
                  {dashboardStats.diseasedCrops}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {100 - getHealthPercentage()}% {t("totalScans").toLowerCase()}
                </p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <Bug className="text-red-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {t("aiAccuracy")}
                </p>
                <p className="text-3xl font-bold text-purple-600">
                  {dashboardStats.averageConfidence}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t("averageConfidence")}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Zap className="text-purple-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Quick Actions & Recent Activity */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <Zap size={20} />
                {t("quickActions")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action) => (
                  <Link key={action.title} href={action.href}>
                    <div className="border rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer hover:border-gray-300">
                      <div className="flex items-start gap-3">
                        <div
                          className={`${action.color} p-3 rounded-lg text-white shadow-sm`}
                        >
                          <action.icon size={20} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {action.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {action.description}
                          </p>
                          <p className="text-xs font-medium text-blue-600">
                            {action.stats}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Detections */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <History size={20} />
                  {t("recentDetections")}
                </h2>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/history">{t("history")}</Link>
                </Button>
              </div>

              {dashboardStats.recentDetections.length > 0 ? (
                <div className="space-y-4">
                  {dashboardStats.recentDetections.map((detection, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-full ${
                            detection.disease.toLowerCase().includes("healthy")
                              ? "bg-green-100"
                              : "bg-red-100"
                          }`}
                        >
                          {detection.disease
                            .toLowerCase()
                            .includes("healthy") ? (
                            <CheckCircle className="text-green-600" size={16} />
                          ) : (
                            <AlertTriangle className="text-red-600" size={16} />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {detection.crop_type || t("unknown")}
                          </p>
                          <p className="text-sm text-gray-600">
                            {detection.disease
                              ? formatDiseaseName(detection.disease)
                              : t("unknown")}
                          </p>
                          {detection.location?.city && (
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                              <MapPin size={12} />
                              {detection.location.city}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">
                          {detection.confidence
                            ? Math.round(detection.confidence * 100)
                            : 0}
                          %
                        </p>
                        <p className="text-xs text-gray-500">
                          {detection.timestamp
                            ? formatTimestamp(detection.timestamp)
                            : t("unknown")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Camera className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    {t("noDetectionsYet")}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {t("startDetection")}
                  </p>
                  <div className="mt-6">
                    <Button asChild>
                      <Link href="/detect">
                        <Camera className="mr-2 h-4 w-4" />
                        {t("detect")}
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Disease Frequency Chart */}
            {Object.keys(dashboardStats.diseaseFrequency).length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <BarChart3 size={20} />
                  {t("diseaseAnalysis")}
                </h2>
                <div className="space-y-3">
                  {Object.entries(dashboardStats.diseaseFrequency)
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 5)
                    .map(([disease, count]) => (
                      <div
                        key={disease}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm font-medium text-gray-700 truncate">
                          {formatDiseaseName(disease)}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${(count / Math.max(...Object.values(dashboardStats.diseaseFrequency))) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 w-8 text-right">
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Weather Widget */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Cloud size={20} />
                {t("weatherToday")}
              </h3>

              {isLoadingWeather ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ) : weatherData ? (
                <div className="space-y-4">
                  <div className="text-center border-b pb-4">
                    <p className="text-2xl font-bold text-gray-900">
                      {weatherData.temperature}°C
                    </p>
                    <p className="text-sm text-gray-600">
                      {weatherData.condition}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center justify-center gap-1 mt-1">
                      <MapPin size={12} />
                      {weatherData.city}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Droplets size={16} className="text-blue-500" />
                        <span className="text-sm text-gray-600">
                          {t("humidity")}
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {weatherData.humidity}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wind size={16} className="text-gray-500" />
                        <span className="text-sm text-gray-600">
                          {t("windSpeed")}
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {weatherData.windSpeed} km/h
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Thermometer size={16} className="text-red-500" />
                        <span className="text-sm text-gray-600">
                          {t("pressure")}
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        {weatherData.pressure} hPa
                      </span>
                    </div>

                    {weatherData.visibility && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Eye size={16} className="text-purple-500" />
                          <span className="text-sm text-gray-600">
                            {t("visibility")}
                          </span>
                        </div>
                        <span className="text-sm font-medium">
                          {weatherData.visibility} km
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Cloud className="mx-auto h-8 w-8 text-gray-400" />
                  <p className="text-sm text-gray-500 mt-2">{t("noData")}</p>
                </div>
              )}

              <Button variant="outline" asChild className="w-full mt-4">
                <Link href="/weather">{t("detailedWeather")}</Link>
              </Button>
            </div>

            {/* Profile Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users size={20} />
                {t("profile")}
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-full flex items-center justify-center">
                  <span className="font-semibold">
                    {user?.username?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{user?.username}</p>
                  <p className="text-sm text-gray-600">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm border-t pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t("totalScans")}</span>
                  <span className="font-medium">
                    {dashboardStats.totalDetections}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    {t("averageConfidence")}
                  </span>
                  <span className="font-medium text-green-600">
                    {dashboardStats.averageConfidence}%
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow-md p-6 border border-green-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Leaf size={20} className="text-green-600" />
                {t("farmingTip")}
              </h3>
              <p className="text-sm text-gray-700 mb-3">
                {t("startDetection")}
              </p>
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                asChild
              >
                <Link href="/detect">
                  <Camera className="mr-2 h-4 w-4" />
                  {t("scanNow")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
