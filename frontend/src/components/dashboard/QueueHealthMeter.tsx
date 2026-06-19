import React from 'react';
import GlassCard from '../shared/GlassCard';

interface QueueHealthMeterProps {
  stats: {
    totalWaiting: number;
    healthStatus: string;
    healthColor: string;
  };
}

export default function QueueHealthMeter({ stats }: QueueHealthMeterProps) {
  const count = stats.totalWaiting;
  
  // Calculate load percentage (cap at 20 patients for 100% load)
  const maxCapacity = 15;
  const percentage = Math.min(100, Math.round((count / maxCapacity) * 100));

  // Determine SVG circle stroke array
  const radius = 40;
  const strokeDash = 2 * Math.PI * radius; // ~251.2
  const strokeOffset = strokeDash - (percentage / 100) * strokeDash;

  // Determine dynamic colors for UI
  const colors: Record<string, { text: string; bg: string; stroke: string }> = {
    danger: {
      text: 'text-red-400',
      bg: 'bg-red-500/10',
      stroke: 'stroke-red-500'
    },
    warning: {
      text: 'text-amber-400',
      bg: 'bg-amber-500/10',
      stroke: 'stroke-amber-500'
    },
    success: {
      text: 'text-teal-400',
      bg: 'bg-teal-500/10',
      stroke: 'stroke-teal-500'
    }
  };

  const scheme = colors[stats.healthColor] || colors.success;

  return (
    <GlassCard className="flex flex-col items-center justify-center p-6 text-center">
      <h3 className="text-sm font-medium text-slate-400 self-start">Queue Congestion</h3>
      
      <div className="relative flex items-center justify-center my-4 h-32 w-32">
        {/* Gauge Circle SVG */}
        <svg className="w-full h-full transform -rotate-90">
          {/* Base track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            className="stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          {/* Active track */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            className={`${scheme.stroke} transition-all duration-500 ease-out`}
            strokeWidth="8"
            strokeDasharray={strokeDash}
            strokeDashoffset={strokeOffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{count}</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">Waiting</span>
        </div>
      </div>

      <div className={`px-4 py-1.5 rounded-full ${scheme.bg} ${scheme.text} font-bold text-xs uppercase tracking-widest`}>
        {stats.healthStatus}
      </div>

      <p className="text-[11px] text-slate-400 mt-2">
        {count <= 5 
          ? 'Smooth operations. Patient waits are brief.' 
          : count <= 12 
            ? 'Moderate traffic. Clinic is currently busy.' 
            : 'Heavy traffic. Congested waiting room.'
        }
      </p>
    </GlassCard>
  );
}
