import React from 'react';

/**
 * Decorative road-inspired graphic line element
 * Adds automotive ambiance near the bottom of the landing page
 */
export default function RoadLine() {
  return (
    <div className="relative w-full py-12 overflow-hidden select-none" aria-hidden="true">
      {/* Outer Glow */}
      <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF5722]/30 to-transparent -translate-y-1/2" />
      
      {/* Dual Asphalt Boundary Lines */}
      <div className="max-w-6xl mx-auto px-4 flex flex-col gap-2 relative">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        {/* Dashed Center Road Line */}
        <div className="w-full flex items-center justify-between gap-6 py-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className={`h-[2px] flex-1 rounded-full transition-all duration-700 ${
                i % 3 === 0 
                  ? 'bg-[#FF5722]/60 shadow-[0_0_8px_rgba(255,87,34,0.5)]' 
                  : 'bg-white/20'
              }`}
            />
          ))}
        </div>
        
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* Subtle Road Marker Center Emblem */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-3 px-4 py-1 rounded-full bg-[#0A0D14] border border-white/10 shadow-lg">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5722] animate-ping" />
        <span className="text-[10px] font-mono tracking-widest uppercase text-[#9CA3AF]">
          KM 000 — THE OPEN ASPHALT AHEAD
        </span>
      </div>
    </div>
  );
}
