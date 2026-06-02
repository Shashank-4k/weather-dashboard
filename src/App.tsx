/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { User } from "firebase/auth";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  CloudAlert, 
  Compass, 
  Github, 
  MapPin, 
  RefreshCw, 
  Search, 
  Star, 
  Sun,
  Navigation,
  CloudCheck,
  Globe,
  Info
} from "lucide-react";

import { WeatherData, SavedCity } from "./types";
import { 
  initFirebase, 
  fetchFavorites, 
  addFavorite, 
  deleteFavorite, 
  subscribeToAuth 
} from "./lib/firebase";

// Modular Sub-Components
import MainWeatherCard from "./components/MainWeatherCard";
import ChanceOfRainChart from "./components/ChanceOfRainChart";
import FiveDayForecast from "./components/FiveDayForecast";
import SideCitiesList from "./components/SideCitiesList";
import RadarSimulation from "./components/RadarSimulation";
import WeatherAlerts from "./components/WeatherAlerts";

export default function App() {
  // Weather states
  const [cityName, setCityName] = React.useState("Dhaka, Bangladesh");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [weatherData, setWeatherData] = React.useState<WeatherData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [weatherError, setWeatherError] = React.useState<string | null>(null);
  const [tempUnit, setTempUnit] = React.useState<"C" | "F">("C");

  // Auth & Cloud storage states
  const [user, setUser] = React.useState<User | null>(null);
  const [isCloudActive, setIsCloudActive] = React.useState(false);
  const [favorites, setFavorites] = React.useState<SavedCity[]>([]);

  // Geolocation lookup state
  const [isLocating, setIsLocating] = React.useState(false);

  // Initialize Firebase connections & subscription listener
  React.useEffect(() => {
    let unsubscribe = () => {};

    const setupAuth = async () => {
      const { isCloudEnabled } = await initFirebase();
      setIsCloudActive(isCloudEnabled);

      unsubscribe = await subscribeToAuth(async (currentUser) => {
        setUser(currentUser);
        // Load favorites upon credential identification
        const favs = await fetchFavorites(currentUser);
        setFavorites(favs);
      });
    };

    setupAuth();
    return () => unsubscribe();
  }, []);

  // Sync favorites when user auth state stabilizes
  React.useEffect(() => {
    const loadFavs = async () => {
      const favs = await fetchFavorites(user);
      setFavorites(favs);
    };
    loadFavs();
  }, [user]);

  // Command to call Backend API for specific City Weather
  const fetchWeather = async (city: string) => {
    setLoading(true);
    setWeatherError(null);
    try {
      const resp = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      if (!resp.ok) {
        throw new Error(`Weather node unreachable: ${resp.statusText}`);
      }
      const data: WeatherData = await resp.json();
      setWeatherData(data);
      setCityName(`${data.city}, ${data.country}`);
    } catch (err: any) {
      console.error(err);
      setWeatherError(
        err.message || "Failed to fetch weather indicators. Try a different city or region."
      );
    } finally {
      setLoading(false);
    }
  };

  // On mount, load initial default city Dhaka weather
  React.useEffect(() => {
  if (!navigator.geolocation) {
    fetchWeather("Bengaluru, India");
    return;
  }

  setIsLocating(true);

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        const queryStr = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        await fetchWeather(queryStr);
      } catch (error) {
        console.error(error);
        await fetchWeather("Bengaluru, India");
      } finally {
        setIsLocating(false);
      }
    },
    async () => {
      await fetchWeather("Bengaluru, India");
      setIsLocating(false);
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    }
  );
}, []);

  // Form submission handler
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    fetchWeather(searchQuery);
    setSearchQuery("");
  };

  // Toggle user's favorite city state
  const isCurrentFavorite = React.useMemo(() => {
    if (!weatherData) return false;
    return favorites.some(
      (fav) => fav.cityName.toLowerCase() === weatherData.city.toLowerCase()
    );
  }, [favorites, weatherData]);

  const handleToggleFavorite = async () => {
    if (!weatherData) return;

    if (isCurrentFavorite) {
      const target = favorites.find(
        (f) => f.cityName.toLowerCase() === weatherData.city.toLowerCase()
      );
      if (target) {
        const updated = await deleteFavorite(user, target.id);
        setFavorites(updated);
      }
    } else {
      const updated = await addFavorite(user, weatherData.city, weatherData.country);
      setFavorites(updated);
    }
  };

  // Geolocation button handler
  const handleGeolocationQuery = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is unsupported by this browser layout.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Search city near lat-lng using general string
        const queryStr = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        await fetchWeather(queryStr);
        setIsLocating(false);
      },
      (err) => {
        console.warn("Geolocation permission rejected or timed out:", err);
        setIsLocating(false);
        // Fallback or explain gracefully
        alert("Geolocation query not permitted or timed out. Please look-up your city using the search bar.");
      },
      { timeout: 8000 }
    );
  };

  return (
    <div id="weather-app" className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col font-sans antialiased overflow-x-hidden">
      
      {/* Visual Navigation Header */}
      <header className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-50 p-4 shrink-0 transition" id="app-navigation-header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2" id="brand-logo-container">
            <div className="h-9 w-9 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center justify-center relative">
              <Sun className="h-5 w-5 text-amber-400 animate-pulse" />
              <div className="absolute top-0 right-0 h-2 w-2 bg-emerald-400 rounded-full border border-slate-950" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-sm tracking-tight text-white leading-none">
                Weather Dashboard
              </h1>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest leading-none mt-1 block">
                Meteorological Radar
              </span>
            </div>
          </div>

          {/* Search Box & Geolocation Button */}
          <form 
            onSubmit={handleSearchSubmit} 
            className="flex items-center gap-2 w-full max-w-md bg-slate-900 border border-slate-800 rounded-full py-1.5 pl-4 pr-1.5 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500/50 transition duration-200"
            id="search-and-nav-form"
          >
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              id="city-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city, country or code..."
              className="w-full text-xs text-white bg-transparent outline-none border-none placeholder-slate-500 font-sans"
            />
            
            {/* Find Me Geolocation Button */}
            <button
              type="button"
              id="find-me-btn"
              onClick={handleGeolocationQuery}
              disabled={isLocating}
              className="text-white hover:text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-55 rounded-full px-3.5 py-1.5 focus:outline-none transition-colors shrink-0 text-[11px] font-sans font-semibold flex items-center gap-1 cursor-pointer"
              title="Locate via browser coordinates"
            >
              <Navigation className={`h-3 w-3 ${isLocating ? 'animate-spin' : 'rotate-45'}`} />
              <span>{isLocating ? "Tying..." : "Current"}</span>
            </button>
          </form>

          {/* Dynamic Weather Source Info line */}
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-450" id="current-location-status">
            <MapPin className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="text-white font-semibold truncate max-w-[180px]">
              {cityName}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content View Frame */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-6 space-y-6" id="app-main-view">
        
        {/* Alerts Center: Always render alert panel above layout */}
        {weatherData && <WeatherAlerts alerts={weatherData.alerts} />}

        {/* Outer Layout Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="dashboard-matrix-layout">
          
          {/* Main Weather Sections (Left side - occupies 3 Cols) */}
          <div className="lg:col-span-3 space-y-6 flex flex-col" id="dashboard-primary-column">
            
            {/* Loading Cover Spinner Overlay */}
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading-frame"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-h-[400px] flex flex-col items-center justify-center bg-slate-900/10 border border-slate-900/40 rounded-2xl p-8 text-center space-y-4 shadow-inner"
                  id="loading-spinner-overlay"
                >
                  <div className="relative">
                    <RefreshCw className="h-10 w-10 text-sky-400 animate-spin" />
                    <div className="absolute inset-0 h-10 w-10 border border-sky-400/20 rounded-full scale-150 animate-ping duration-1000" />
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-white text-base">
                      Accessing Global Weather Network
                    </h3>
                    <p className="text-xs text-slate-500 font-sans mt-1">
                      Querying real-time atmospheric measurements & severe weather alerts...
                    </p>
                  </div>
                </motion.div>
              ) : weatherError ? (
                <motion.div
                  key="error-frame"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-h-[300px] bg-rose-950/20 border border-rose-500/20 p-8 rounded-2xl text-center space-y-4"
                  id="error-overlay-view"
                >
                  <div className="h-12 w-12 bg-rose-500/10 rounded-full border border-rose-500/25 flex items-center justify-center mx-auto text-rose-400">
                    <CloudAlert className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-rose-100 font-sans font-bold text-sm">
                      Atmospheric Sensor Timeout
                    </h3>
                    <p className="text-xs text-slate-400 font-sans max-w-md mx-auto leading-relaxed">
                      {weatherError}
                    </p>
                  </div>
                  <button
                    id="retry-weather-btn"
                    onClick={() => fetchWeather("Dhaka, Bangladesh")}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-sans text-sky-400 rounded-lg transition"
                  >
                    Load Default City Weather
                  </button>
                </motion.div>
              ) : weatherData ? (
                /* Beautiful Visual Widgets when Loaded */
                <motion.div
                  key="content-frame"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-6"
                  id="weather-display-grid-container"
                >
                  {/* Title Segment and Favorite Star Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/20 border border-slate-900/40 p-4 rounded-2xl" id="title-header-card">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider">
                        Current Coordinates Weather Assessment
                      </span>
                      <h2 className="text-xl font-sans font-bold text-white flex items-center gap-2 mt-0.5">
                        {weatherData.city}, <span className="text-slate-400 font-normal">{weatherData.country}</span>
                      </h2>
                    </div>
                    
                    <button
                      id="favorite-toggle-icon-btn"
                      onClick={handleToggleFavorite}
                      className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-sans font-semibold transition select-none cursor-pointer ${
                        isCurrentFavorite
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                      }`}
                      title={isCurrentFavorite ? "Remove from favorite list" : "Save location to cloud favorites"}
                    >
                      <Star className={`h-4 w-4 ${isCurrentFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                      <span>{isCurrentFavorite ? "In Favorites" : "Save Location"}</span>
                    </button>
                  </div>

                  {/* Primary Weather Widget Card */}
                  <MainWeatherCard
                    data={weatherData}
                    unit={tempUnit}
                    onToggleUnit={() => setTempUnit(u => u === "C" ? "F" : "C")}
                  />

                  {/* Chance of Rain / Hourly Forecast SVG curve graph */}
                  <ChanceOfRainChart hourly={weatherData.hourlyForecast} />

                  {/* Multi-Day 7-Days Outlook widget */}
                  <FiveDayForecast forecast={weatherData.dailyForecast} unit={tempUnit} />

                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Sidebar Area: Multi-Device Responsive sidebar lists (Right side or bottom on mobile - occupies 1 Col) */}
          <div className="space-y-6 flex flex-col" id="dashboard-secondary-column">
            
            {/* Dynamic Interactive Radar Sweep sweep simulator */}
            <RadarSimulation cityName={weatherData?.city || cityName} />

            {/* Favorite cities list sync module */}
            <div className="flex-1">
              <SideCitiesList
                favorites={favorites}
                user={user}
                isCloudActive={isCloudActive}
                onSelectCity={fetchWeather}
                onRemoveFavorite={async (id) => {
                  const updated = await deleteFavorite(user, id);
                  setFavorites(updated);
                }}
                currentCityName={weatherData?.city || ""}
              />
            </div>
          </div>

        </div>

        {/* Source ground Citations list (from Search Grounding, if loaded) */}
        {weatherData && weatherData.groundingSources && weatherData.groundingSources.length > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-slate-900/20 border border-slate-900/60 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
            id="citations-reference-panel"
          >
            <span className="font-mono text-slate-500 flex items-center gap-1.5 shrink-0">
              <Info className="h-3.5 w-3.5 text-slate-500" /> Met Grounding Citations:
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0 pr-2">
              {weatherData.groundingSources.map((source, idx) => (
                <a
                  id={`citation-link-${idx}`}
                  key={idx}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-sky-400 hover:text-sky-300 hover:underline flex items-center gap-1 truncate max-w-[280px]"
                >
                  <Globe className="h-3 w-3 inline text-slate-500" />
                  <span>{source.title}</span>
                </a>
              ))}
            </div>
            <span className="text-[10px] text-slate-500 self-end md:self-auto uppercase tracking-wide font-mono shrink-0 select-none">
              Verify Grounded Data
            </span>
          </motion.div>
        )}

      </main>

      {/* Humble Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/20 p-5 text-center shrink-0 mt-auto" id="app-footer">
        <p className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
          <span>Weather Dashboard Application</span>
          <span>•</span>
          <span>Powered by Gemini 3.5 & Google Search Grounding</span>
          <span>•</span>
          <span>Offline-First Synced Database</span>
        </p>
      </footer>

    </div>
  );
}
