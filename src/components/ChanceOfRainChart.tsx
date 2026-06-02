/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { CloudRain, Compass, Percent, Wind } from "lucide-react";
import { HourlyForecast } from "../types";

interface ChanceOfRainChartProps {
  hourly: HourlyForecast[];
}

export default function ChanceOfRainChart({ hourly }: ChanceOfRainChartProps) {
  if (!hourly || hourly.length === 0) {
    return null;
  }

  // Draw smooth SVG path based on percentage values of rainChance (0 to 100)
  const width = 500;
  const height = 110;
  const paddingX = 35;
  const paddingY = 20;

  const pointsCount = hourly.length;
  const stepX = (width - paddingX * 2) / (pointsCount - 1);

  // Map each data point to its X and Y coordinates on our SVG plane
  const coordinates = hourly.map((item, index) => {
    const x = paddingX + index * stepX;
    // rainChance is 0 to 100. Lower on graph means higher probability, so we complement:
    const y = height - paddingY - (item.rainChance / 100) * (height - paddingY * 2);
    return { x, y };
  });

  // Assemble smooth cubic bezier path definitions for the line
  let dPath = "";
  if (coordinates.length > 0) {
    dPath = `M ${coordinates[0].x} ${coordinates[0].y}`;
    for (let i = 0; i < coordinates.length - 1; i++) {
      const p0 = coordinates[i];
      const p1 = coordinates[i + 1];
      const cpX1 = p0.x + stepX / 2;
      const cpY1 = p0.y;
      const cpX2 = p1.x - stepX / 2;
      const cpY2 = p1.y;
      dPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
  }

  // Draw bounding polygon to fill the gradient underneath the spline curve
  let dArea = "";
  if (coordinates.length > 0) {
    dArea = dPath;
    dArea += ` L ${coordinates[coordinates.length - 1].x} ${height - paddingY}`;
    dArea += ` L ${coordinates[0].x} ${height - paddingY} Z`;
  }

  return (
    <motion.div
      id="chance-of-rain-chart-wrapper"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="font-sans font-semibold text-sm text-slate-100 flex items-center gap-1.5">
              <CloudRain className="h-4 w-4 text-blue-400" /> Chance Of Rain
            </h4>
            <p className="text-[10px] text-slate-400 font-sans">
              Precipitation trajectory & wind vectors for upcoming hours
            </p>
          </div>
          <span className="text-[10px] font-mono font-medium text-slate-450 bg-slate-800 border border-slate-755/50 px-2 py-0.5 rounded flex items-center gap-1">
            <Percent className="h-2.5 w-2.5" /> Probability Index
          </span>
        </div>

        {/* Dynamic Responsive SVG Graph */}
        <div className="mt-6 relative w-full overflow-hidden" id="svg-chart-container">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible select-none"
            style={{ minHeight: "120px" }}
          >
            <defs>
              <linearGradient id="rainAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            <line
              x1={paddingX}
              y1={paddingY}
              x2={width - paddingX}
              y2={paddingY}
              stroke="#334155"
              strokeWidth="0.5"
              strokeDasharray="3 3"
            />
            <line
              x1={paddingX}
              y1={height / 2}
              x2={width - paddingX}
              y2={height / 2}
              stroke="#334155"
              strokeWidth="0.5"
              strokeDasharray="3 3"
            />
            <line
              x1={paddingX}
              y1={height - paddingY}
              x2={width - paddingX}
              y2={height - paddingY}
              stroke="#475569"
              strokeWidth="1"
            />

            {/* vertical vertical column bars indicating each point */}
            {coordinates.map((pt, i) => (
              <line
                key={`bar-${i}`}
                x1={pt.x}
                y1={height - paddingY}
                x2={pt.x}
                y2={pt.y}
                stroke="#1e293b"
                strokeWidth="2"
              />
            ))}

            {/* Shaded Area */}
            {dArea && (
              <motion.path
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                d={dArea}
                fill="url(#rainAreaGradient)"
              />
            )}

            {/* Main Spline line path */}
            {dPath && (
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                d={dPath}
                fill="none"
                stroke="#3982f6"
                strokeWidth="2.5"
              />
            )}

            {/* Glowing Dot overlay values */}
            {coordinates.map((pt, i) => (
              <g key={`group-${i}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#3682f6"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  className="transition duration-200 hover:scale-150 cursor-pointer"
                />
                <text
                  x={pt.x}
                  y={pt.y - 8}
                  textAnchor="middle"
                  className="font-mono text-[9px] fill-slate-300 font-bold"
                >
                  {hourly[i].rainChance}%
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Hourly Stats and Times List */}
      <div className="grid grid-cols-6 gap-2 mt-4 pt-4 border-t border-slate-800" id="hourly-times-row">
        {hourly.map((item, index) => (
          <div key={index} className="text-center space-y-1">
            <span className="block text-[10px] font-sans font-medium text-slate-400">
              {item.time}
            </span>
            <span className="block text-xs font-mono font-bold text-white">
              {item.temp}°
            </span>
            <div className="flex items-center justify-center gap-0.5 text-[9px] font-mono text-slate-500">
              <Wind className="h-2 w-2 text-slate-500 shrink-0" />
              <span>{item.windSpeed}</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
