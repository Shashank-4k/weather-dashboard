/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, Bell, Info, ShieldAlert, X } from "lucide-react";
import { WeatherAlert } from "../types";

interface WeatherAlertsProps {
  alerts: WeatherAlert[];
}

export default function WeatherAlerts(props: WeatherAlertsProps) {
  const [closedIds, setClosedIds] = React.useState<string[]>([]);

  const activeAlerts = props.alerts.filter(alert => !closedIds.includes(alert.id));

  if (activeAlerts.length === 0) {
    return null;
  }

  const getAlertStyles = (severity: string) => {
    switch (severity) {
      case "extreme":
        return {
          bg: "bg-red-950/40 border-red-500/80 text-red-200",
          iconBg: "bg-red-500/20 text-red-400",
          icon: ShieldAlert,
          borderColor: "border-red-500/50"
        };
      case "severe":
        return {
          bg: "bg-orange-950/40 border-orange-500/80 text-orange-200",
          iconBg: "bg-orange-500/20 text-orange-400",
          icon: AlertTriangle,
          borderColor: "border-orange-500/50"
        };
      case "moderate":
        return {
          bg: "bg-amber-950/30 border-amber-600/60 text-amber-200",
          iconBg: "bg-amber-500/10 text-amber-400",
          icon: AlertTriangle,
          borderColor: "border-amber-500/30"
        };
      default:
        return {
          bg: "bg-blue-950/30 border-blue-500/40 text-blue-200",
          iconBg: "bg-blue-500/15 text-blue-400",
          icon: Info,
          borderColor: "border-blue-500/20"
        };
    }
  };

  const playSyntheticTick = () => {
    try {
      const actx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      
      osc.connect(gain);
      gain.connect(actx.destination);
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, actx.currentTime); // standard high chime
      
      gain.gain.setValueAtTime(0.05, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.3);
      
      osc.start();
      osc.stop(actx.currentTime + 0.35);
    } catch {
      // safe fallback if audio context blocked or unsupported
    }
  };

  return (
    <div className="space-y-3" id="weather-alerts-container">
      <AnimatePresence>
        {activeAlerts.map((alert, index) => {
          const styles = getAlertStyles(alert.severity);
          const IconComponent = styles.icon;

          return (
            <motion.div
              id={`alert-card-${alert.id}`}
              key={alert.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, height: 0, marginTop: 0, marginBottom: 0, paddingY: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`flex flex-col md:flex-row gap-4 p-4 rounded-xl border ${styles.bg} backdrop-blur-md relative overflow-hidden`}
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-current opacity-80" />
              
              <div className="flex items-start gap-4 flex-1">
                <div className={`p-2 rounded-lg ${styles.iconBg} shrink-0`}>
                  <IconComponent className="h-5 w-5" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium tracking-wide uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                      {alert.severity}
                    </span>
                    <h4 className="font-sans font-semibold text-sm leading-tight">
                      {alert.event}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans max-w-4xl">
                    {alert.description}
                  </p>
                  {alert.instruction && (
                    <div className="mt-2 text-xs text-opacity-90 font-sans border-t border-white/5 pt-1.5 flex items-center gap-1">
                      <span className="font-semibold text-white">Action Guide:</span>
                      <span className="text-slate-300">{alert.instruction}</span>
                    </div>
                  )}
                  <div className="text-[10px] font-mono opacity-65 flex items-center gap-1.5 mt-1">
                    <span>Source: {alert.sender}</span>
                    <span>•</span>
                    <span>Ends: {alert.endsAt}</span>
                  </div>
                </div>
              </div>

              <div className="flex md:flex-col items-center justify-between md:justify-start gap-2 self-stretch pt-2 md:pt-0 border-t md:border-t-0 border-white/5 md:pl-4">
                <button
                  id={`play-chime-btn-${alert.id}`}
                  onClick={playSyntheticTick}
                  className="flex items-center gap-1 text-[10px] font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition duration-200"
                  title="Play alert synth sound"
                >
                  <Bell className="h-3 w-3" />
                  <span>Alert Sound</span>
                </button>

                <button
                  id={`dismiss-alert-btn-${alert.id}`}
                  onClick={() => setClosedIds(prev => [...prev, alert.id])}
                  className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors ml-auto md:ml-0"
                  aria-label="Dismiss weather alert"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
