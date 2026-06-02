/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CloudCheck, 
  LogIn, 
  LogOut, 
  MapPin, 
  Star, 
  Trash2, 
  User, 
  CloudAlert,
  Sun,
  Cloud as CloudIcon,
  CloudRain,
  Snowflake,
  CloudLightning,
  Wind,
  Globe
} from "lucide-react";
import { SavedCity } from "../types";
import { logInWithGoogle, logOut } from "../lib/firebase";

interface SideCitiesListProps {
  favorites: SavedCity[];
  user: any;
  isCloudActive: boolean;
  onSelectCity: (cityName: string) => void;
  onRemoveFavorite: (cityId: string) => void;
  currentCityName: string;
}

export default function SideCitiesList({
  favorites,
  user,
  isCloudActive,
  onSelectCity,
  onRemoveFavorite,
  currentCityName
}: SideCitiesListProps) {
  const [authLoading, setAuthLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await logInWithGoogle();
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || "Failed to initiate authenticating.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
    } catch (err) {
      console.error(err);
    }
  };

  const getSmallIcon = (code?: string) => {
    const style = "h-4 w-4 text-slate-400";
    if (!code) return <MapPin className={style} />;
    switch (code.toLowerCase()) {
      case "sunny":
        return <Sun className="h-4 w-4 text-amber-400 shrink-0" />;
      case "cloudy":
        return <CloudIcon className="h-4 w-4 text-slate-400 shrink-0" />;
      case "rainy":
        return <CloudRain className="h-4 w-4 text-blue-400 shrink-0" />;
      case "snowy":
        return <Snowflake className="h-4 w-4 text-sky-300 shrink-0" />;
      case "stormy":
        return <CloudLightning className="h-4 w-4 text-purple-400 shrink-0" />;
      case "windy":
        return <Wind className="h-4 w-4 text-emerald-400 shrink-0" />;
      default:
        return <MapPin className={style} />;
    }
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl backdrop-blur-md flex flex-col justify-between h-full" id="side-cities-root">
      {/* Top Banner & Sync credentials */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h4 className="font-sans font-semibold text-sm text-slate-100 flex items-center gap-1.5">
            <Star className="h-4 w-4 text-amber-400 fill-amber-400" /> Favorite Cities
          </h4>
          
          {isCloudActive ? (
            <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
              <CloudCheck className="h-3 w-3" /> Cloud
            </span>
          ) : (
            <span 
              className="text-[9px] font-mono text-amber-400 bg-amber-950/40 border border-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1 cursor-help"
              title="Save locally in your browser. Configure cloud parameters to synchronize."
            >
              <CloudAlert className="h-3 w-3" /> Offline
            </span>
          )}
        </div>

        {/* User Identity Banner or login buttons */}
        <div id="auth-banner" className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/60">
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-hidden">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Avatar"}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-slate-700 bg-slate-800"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                )}
                <div className="overflow-hidden">
                  <span className="block text-xs font-sans text-slate-200 font-medium truncate">
                    {user.displayName || "Active Citizen"}
                  </span>
                  <span id="user-email-tag" className="block text-[9px] font-mono text-slate-450 truncate">
                    {user.email || "cloud synced"}
                  </span>
                </div>
              </div>
              <button
                id="signout-button"
                onClick={handleSignOut}
                className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition duration-200"
                title="Log Out Sync Account"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-2 text-center py-1">
              <p className="text-[10px] font-sans text-slate-400 leading-relaxed max-w-xs mx-auto">
                Sync favorite locations dynamically across all of your personal computers and mobile monitors!
              </p>
              {isCloudActive ? (
                <button
                  id="google-login-btn"
                  onClick={handleSignIn}
                  disabled={authLoading}
                  className="w-full py-1.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-sans text-xs font-semibold flex items-center justify-center gap-1.5 transition duration-200 shadow-lg shadow-sky-600/10 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{authLoading ? "Initializing..." : "Sign In to Sync"}</span>
                </button>
              ) : (
                <div className="text-[10px] text-amber-400 bg-amber-500/5 border border-amber-500/10 py-1.5 px-2.5 rounded-lg text-left leading-tight">
                  <span className="font-semibold block mb-0.5">Firebase Not provisioned:</span>
                  Click cloud terms button in AI Studio to initialize real-time cross-device favorites!
                </div>
              )}
              {authError && (
                <p className="text-[9px] font-mono text-red-400 text-center leading-tight">
                  {authError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Renders list of cities */}
      <div className="flex-1 mt-6 overflow-y-auto max-h-[300px] pr-1 space-y-2.5" id="favorite-cities-list">
        <AnimatePresence>
          {favorites.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 px-2 space-y-2"
              id="empty-favorites-view"
            >
              <div className="h-10 w-10 bg-slate-800/60 rounded-full border border-slate-700 flex items-center justify-center mx-auto text-slate-400 opacity-60">
                <MapPin className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-sans text-slate-400 max-w-[190px] mx-auto leading-relaxed">
                Save your favorite locations! Search any city and click the <span className="text-amber-400 font-bold">Star</span> to populate your list.
              </p>
            </motion.div>
          ) : (
            favorites.map((city, index) => {
              const isSelected = city.cityName.toLowerCase() === currentCityName.toLowerCase();
              return (
                <motion.div
                  id={`favorite-item-${city.id}`}
                  key={city.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10, height: 0, margin: 0, padding: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={`group relative flex items-center justify-between p-3 rounded-xl border transition duration-200 ${
                    isSelected
                      ? "bg-slate-800/90 border-sky-500 text-white"
                      : "bg-slate-950/30 border-slate-850 hover:bg-slate-900/80 text-slate-300 hover:text-white"
                  }`}
                >
                  <button
                    id={`select-fav-${city.id}`}
                    onClick={() => onSelectCity(city.cityName)}
                    className="flex-1 text-left flex items-center gap-2.5 min-w-0 pr-2 cursor-pointer"
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? 'bg-sky-500/20' : 'bg-slate-800/40 group-hover:bg-slate-800/80 transition'}`}>
                      {getSmallIcon(city.conditionCode)}
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-sans font-semibold leading-tight truncate">
                        {city.cityName}
                      </span>
                      {city.country && (
                        <span className="block text-[9px] font-mono text-slate-500 truncate leading-none mt-0.5">
                          {city.country}
                        </span>
                      )}
                    </div>
                  </button>

                  <button
                    id={`delete-fav-btn-${city.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(city.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition duration-240"
                    title={`Delete ${city.cityName} from saved cities`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/60 text-center">
        <span className="text-[9px] font-mono text-slate-500 flex items-center justify-center gap-1">
          <Globe className="h-3 w-3 text-slate-500" /> Grounded Meteorological Synced System
        </span>
      </div>
    </div>
  );
}
