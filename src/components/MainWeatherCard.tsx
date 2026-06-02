/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  Snowflake, 
  CloudLightning, 
  Wind, 
  Sunrise, 
  Sunset, 
  Droplet, 
  Gauge, 
  Eye, 
  Compass,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { WeatherData } from "../types";

interface MainWeatherCardProps {
  data: WeatherData;
  unit: "C" | "F";
  onToggleUnit: () => void;
}

export default function MainWeatherCard({ data, unit, onToggleUnit }: MainWeatherCardProps) {
  const getConditionIcon = (code: string) => {
    const defaultStyle = "w-16 h-16 text-sky-400";
    switch (code) {
      case "sunny":
        return <Sun className={`${defaultStyle} text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.35)]`} />;
      case "cloudy":
        return <Cloud className={`${defaultStyle} text-slate-400 drop-shadow-[0_0_15px_rgba(148,163,184,0.2)]`} />;
      case "rainy":
        return <CloudRain className={`${defaultStyle} text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.3)]`} />;
      case "snowy":
        return <Snowflake className={`${defaultStyle} text-sky-200 drop-shadow-[0_0_15px_rgba(186,230,253,0.3)]`} />;
      case "stormy":
        return <CloudLightning className={`${defaultStyle} text-purple-400 drop-shadow-[0_0_15px_rgba(192,132,252,0.35)]`} />;
      case "windy":
        return <Wind className={`${defaultStyle} text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.25)]`} />;
      default:
        return <Sun className={`${defaultStyle} text-amber-400`} />;
    }
  };

  const formatTemp = (celsius: number) => {
    if (unit === "F") {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return celsius;
  };

  const currentHour = new Date().getHours();
  const isNight = currentHour < 6 || currentHour > 19;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="weather-main-grid">
      {/* Visual Primary Hero Card */}
      <motion.div
        id="hero-weather-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="lg:col-span-1 bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 p-6 rounded-2xl relative overflow-hidden backdrop-blur-xl flex flex-col justify-between"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl" />
        
        <div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-sans font-semibold text-slate-300">
              {data.localTime ? data.localTime.split(",")[0] : "Today"}
            </span>
            <span className="text-[11px] font-mono text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">
              {data.localTime ? data.localTime.split(",")[2] || "10:15 AM" : "10:15 AM"}
            </span>
          </div>

          <div className="mt-6 flex items-center gap-6">
            {getConditionIcon(data.condition.code)}
            <div>
              <div className="flex items-start">
                <span className="text-6xl font-sans font-bold tracking-tighter text-white">
                  {formatTemp(data.temp)}
                </span>
                <button
                  id="toggle-unit-btn"
                  onClick={onToggleUnit}
                  className="text-xs font-mono text-sky-400 hover:text-sky-300 border border-sky-500/20 hover:border-sky-500/50 bg-sky-500/5 hover:bg-sky-500/15 select-none px-2 py-0.5 ml-1.5 rounded"
                  title="Switch Celsius / Fahrenheit"
                >
                  °{unit}
                </button>
              </div>
              <p className="text-slate-300 font-sans font-medium text-sm mt-1">
                {data.condition.text}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 font-sans">
            <span className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-slate-500" /> Feels Like
            </span>
            <span className="font-mono text-white font-semibold">
              {formatTemp(data.feelsLike)}°{unit}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-sans">
            <span className="flex items-center gap-1.5">
              <ArrowUp className="h-3.5 w-3.5 text-red-500/70" /> Daily High / Low
            </span>
            <span className="font-mono text-white">
              {formatTemp(data.tempHigh)}°{unit} / {formatTemp(data.tempLow)}°{unit}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-sans">
            <span className="flex items-center gap-1.5">
              <Droplet className="h-3.5 w-3.5 text-blue-500/70" /> Dew Point
            </span>
            <span className="font-mono text-white">
              {formatTemp(data.dewPoint)}°{unit}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Sub-Metric Cards Grid (Highlights) */}
      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4" id="highlights-container">
        {/* Wind Status Card */}
        <motion.div
          id="wind-metric-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-slate-900/60 hover:bg-slate-900/85 transition duration-300 border border-slate-800 p-5 rounded-xl backdrop-blur-md flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider">
              Wind Status
            </h5>
            <Wind className="h-4 w-4 text-emerald-400" />
          </div>
          
          <div className="my-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-sans font-bold text-white">
                {data.windSpeed}
              </span>
              <span className="text-xs font-sans text-slate-400">km/h</span>
            </div>
            <p className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-1">
              Direction: <span className="text-white font-bold">{data.windDirection}</span>
            </p>
          </div>

          {/* Wind visual indicator graph / mockup bars */}
          <div className="flex items-end justify-between gap-1.5 pt-2 h-10 w-full">
            {[30, 45, 60, 50, 40, 55, 75, 90, 80, 65, 50, 45, 30, 45, 60].map((h, i) => (
              <div 
                key={i} 
                style={{ height: `${h}%` }} 
                className={`w-full rounded-t-sm transition-all duration-300 ${
                  i % 3 === 0 ? "bg-emerald-500" : "bg-slate-800"
                }`} 
              />
            ))}
          </div>
        </motion.div>

        {/* Humidity Card */}
        <motion.div
          id="humidity-metric-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="bg-slate-900/60 hover:bg-slate-900/85 transition duration-300 border border-slate-800 p-5 rounded-xl backdrop-blur-md flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider">
              Humidity / AQI
            </h5>
            <Droplet className="h-4 w-4 text-sky-400" />
          </div>
          
          <div className="my-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-sans font-bold text-white">
                {data.humidity}%
              </span>
              <span className="text-xs font-sans text-slate-400">Relative</span>
            </div>
            {data.airQuality && (
              <p className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-1">
                Air Quality: <span className={`font-semibold ${data.airQuality.aqi > 3 ? 'text-rose-400' : 'text-emerald-400'}`}>{data.airQuality.status}</span>
              </p>
            )}
          </div>

          {/* Simple gauge track animation */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-sky-500 to-blue-500 h-full rounded-full transition-all duration-700" 
              style={{ width: `${data.humidity}%` }}
            />
          </div>
        </motion.div>

        {/* UV Index Arc Gauge Card */}
        <motion.div
          id="uv-metric-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-slate-900/60 hover:bg-slate-900/85 transition duration-300 border border-slate-800 p-5 rounded-xl backdrop-blur-md flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider">
              UV Index
            </h5>
            <Sun className="h-4 w-4 text-amber-400" />
          </div>
          
          <div className="my-3 flex items-center gap-6">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-sans font-bold text-white">
                {data.uvIndex}
              </span>
              <span className="text-xs font-sans text-slate-400">UV</span>
            </div>
            <p className="text-[11px] font-sans text-slate-400 leading-tight">
              {data.uvIndex <= 2 ? "Very Low" : data.uvIndex <= 5 ? "Moderate" : data.uvIndex <= 7 ? "High Risk" : "Extreme Risk!"}
            </p>
          </div>

          {/* Visual Arc indicator */}
          <div className="relative pt-2">
            <div className="w-full bg-slate-800 h-1 rounded flex gap-0.5 overflow-hidden">
              {[...Array(11)].map((_, i) => (
                <div 
                  key={i} 
                  className={`h-full flex-1 ${
                    i < data.uvIndex 
                      ? data.uvIndex > 7 
                        ? "bg-rose-500" 
                        : data.uvIndex > 4 
                        ? "bg-amber-500" 
                        : "bg-emerald-500" 
                      : "bg-slate-800"
                  }`} 
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Visibility & Atmospheric Pressure */}
        <motion.div
          id="visibility-metric-card"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="bg-slate-900/60 hover:bg-slate-900/85 transition duration-300 border border-slate-800 p-5 rounded-xl backdrop-blur-md flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-sans font-semibold text-slate-400 uppercase tracking-wider">
              Visibility & Air
            </h5>
            <Eye className="h-4 w-4 text-sky-400" />
          </div>
          
          <div className="my-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-sans font-bold text-white">
                {data.visibility}
              </span>
              <span className="text-xs font-sans text-slate-400">km</span>
            </div>
            <p className="text-xs font-mono text-slate-500 mt-1 flex items-center gap-1">
              Pressure: <span className="text-white">{data.pressure} hPa</span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-800/80 pt-2 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Sunrise className="h-3.5 w-3.5 text-amber-500/70" /> Sunrise: {data.sunrise}
            </span>
            <span className="flex items-center gap-1">
              <Sunset className="h-3.5 w-3.5 text-fuchsia-400/70" /> Sunset: {data.sunset}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
