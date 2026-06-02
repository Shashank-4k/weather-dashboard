/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { Compass, Globe, Navigation, Radio } from "lucide-react";

interface RadarSimulationProps {
  cityName: string;
}

export default function RadarSimulation({ cityName }: RadarSimulationProps) {
  const [isScanning, setIsScanning] = React.useState(true);
  const [clicks, setClicks] = React.useState<{ x: number; y: number; id: number }[]>([]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Add custom sensor coordinates on user input
    setClicks(prev => [...prev, { x, y, id: Date.now() }]);
    
    // Auto-remove click ripple shortly
    setTimeout(() => {
      setClicks(prev => prev.filter(p => p.id !== p.id));
    }, 2000);
  };

  return (
    <motion.div
      id="radar-card-wrapper"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="relative rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden h-72 group backdrop-blur-md flex flex-col justify-between p-5"
    >
      {/* Background Grid Lines & Satellite Radar simulation */}
      <div 
        className="absolute inset-0 z-0 opacity-40 mix-blend-screen bg-cover cursor-crosshair flex items-center justify-center"
        onClick={handleCanvasClick}
        style={{
          backgroundImage: `
            radial-gradient(circle, rgba(30,58,138,0.15) 0%, transparent 80%),
            linear-gradient(rgba(15,23,42,0.95), rgba(15,23,42,0.95)),
            radial-gradient(ellipse at center, transparent 0%, #030712 90%)
          `
        }}
      >
        {/* Animated circular concentric radar bands */}
        <div className="absolute w-64 h-64 border border-sky-500/10 rounded-full flex items-center justify-center animate-pulse" />
        <div className="absolute w-44 h-44 border border-sky-500/10 rounded-full" />
        <div className="absolute w-24 h-24 border border-sky-500/15 rounded-full" />
        
        {/* Radar scope crosshairs */}
        <div className="absolute h-full w-[1px] bg-slate-800" />
        <div className="absolute w-full h-[1px] bg-slate-800" />

        {/* Dynamic Sweep scanning bar */}
        {isScanning && (
          <div 
            className="absolute top-1/2 left-1/2 w-40 h-40 origin-top-left bg-gradient-to-tr from-sky-500/15 to-transparent pointer-events-none rounded-tl-full"
            style={{
              animation: "spin 6s linear infinite",
              transformOrigin: "0 0"
            }}
          />
        )}

        {/* Preset Coordinate Sensors referencing Dhaka, Tokyo, London, Arabic Peninsula */}
        <div className="absolute top-1/4 left-1/3 w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
        <div className="absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-emerald-400" />
        <div className="absolute bottom-1/3 left-1/2 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />

        {/* User Clicks (Ripples) */}
        {clicks.map(click => (
          <div
            key={click.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ left: click.x, top: click.y }}
          >
            <span className="absolute h-8 w-8 rounded-full border border-sky-500 animate-ping opacity-75" />
            <span className="absolute h-2.5 w-2.5 rounded-full bg-sky-400" />
          </div>
        ))}
        
        {/* Simulated topographic wind lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
          <path d="M 10 50 Q 80 120 150 50 T 290 80 T 450 40" fill="none" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="5 5" />
          <path d="M 20 180 Q 120 220 220 120 T 420 150" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <path d="M 80 250 Q 180 150 320 240" fill="none" stroke="#22c55e" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      </div>

      {/* Styled Glass banner matching reference design */}
      <div className="relative z-10 space-y-1 backdrop-blur-sm bg-slate-900/40 p-3 rounded-xl border border-white/5 max-w-sm self-start">
        <span className="text-[10px] font-mono text-sky-400 font-bold uppercase tracking-widest flex items-center gap-1">
          <Radio className="h-3 w-3 text-sky-400 animate-pulse" /> Live Dynamic Radar
        </span>
        <h4 className="font-sans font-semibold text-xs text-white">
          Atmospheric circulation & sea conditions
        </h4>
        <p className="text-[9px] text-slate-400 font-sans leading-relaxed">
          Active target tracking near <span className="text-white font-medium">{cityName}</span>. Tap anywhere to plant virtual atmospheric telemetry sensors.
        </p>
      </div>

      {/* Controller buttons & parameters */}
      <div className="relative z-10 flex items-center justify-between pointer-events-auto mt-auto pt-4">
        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3 text-slate-500" /> SAT: Active
          </span>
          <span className="flex items-center gap-1 gap-x-1.5 border-l border-slate-800 pl-3">
            <Compass className="h-3 w-3 text-slate-500" /> Scan: HD-Mod
          </span>
        </div>

        <button
          id="toggle-radar-btn"
          onClick={() => setIsScanning(prev => !prev)}
          className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-950 font-sans font-semibold text-xs tracking-wide transition duration-200 flex items-center gap-1 shadow-lg shadow-black/40 hover:scale-[1.02] cursor-pointer"
        >
          <Navigation className="h-3 w-3 fill-current rotate-45" />
          <span>{isScanning ? "SILENCE SCAN" : "START SCANNER"}</span>
        </button>
      </div>
    </motion.div>
  );
}
