/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Sun, Cloud, CloudRain, Snowflake, CloudLightning, Wind, CalendarDays } from "lucide-react";
import { DailyForecast } from "../types";

interface FiveDayForecastProps {
  forecast: DailyForecast[];
  unit: "C" | "F";
}

export default function FiveDayForecast({ forecast, unit }: FiveDayForecastProps) {
  const getConditionIcon = (code: string) => {
    const style = "h-7 w-7";
    switch (code) {
      case "sunny":
        return <Sun className={`${style} text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]`} />;
      case "cloudy":
        return <Cloud className={`${style} text-slate-400`} />;
      case "rainy":
        return <CloudRain className={`${style} text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.35)]`} />;
      case "snowy":
        return <Snowflake className={`${style} text-sky-200`} />;
      case "stormy":
        return <CloudLightning className={`${style} text-purple-400`} />;
      case "windy":
        return <Wind className={`${style} text-emerald-400`} />;
      default:
        return <Sun className={`${style} text-amber-400`} />;
    }
  };

  const formatTemp = (celsius: number) => {
    if (unit === "F") {
      return Math.round((celsius * 9) / 5 + 32);
    }
    return celsius;
  };

  return (
    <motion.div
      id="daily-forecast-panel"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
      className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md space-y-4"
    >
      <div className="flex items-center justify-between">
        <h4 className="font-sans font-semibold text-sm text-slate-100 flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-sky-400" /> Multi-Day Forecast
        </h4>
        <span className="text-[10px] font-mono text-slate-450">
          7 Days Outlook Trend
        </span>
      </div>

      {/* Grid listing the cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3" id="daily-cards-grid">
        {forecast.map((day, idx) => (
          <motion.div
            id={`daily-card-${day.dayName}-${idx}`}
            key={idx}
            whileHover={{ y: -4, backgroundColor: "rgba(30, 41, 59, 0.7)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl flex flex-col items-center justify-between text-center gap-3"
          >
            <div className="space-y-0.5">
              <span className="block text-xs font-sans font-bold text-white tracking-wide uppercase">
                {day.dayName}
              </span>
              <span className="block text-[10px] font-mono text-slate-500">
                {day.date}
              </span>
            </div>

            <div className="p-2 rounded-full bg-slate-900/50">
              {getConditionIcon(day.conditionCode)}
            </div>

            <div className="space-y-0.5">
              <span className="text-xs font-mono text-slate-400 block leading-tight text-center max-w-full truncate px-0.5" title={day.conditionText}>
                {day.conditionText}
              </span>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="text-xs font-mono font-bold text-white">
                  {formatTemp(day.tempMax)}°
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {formatTemp(day.tempMin)}°
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
