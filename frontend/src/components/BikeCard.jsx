import React, { useState } from 'react';
import { Gauge, Zap, Tag, ArrowRight, Eye, ShieldCheck } from 'lucide-react';
import Button from './Button';

/**
 * Motorcycle Preview Card
 * Features: hover zoom, elevation lift, spec strip, Indian currency format, keyboard accessibility.
 */
export default function BikeCard({ bike, onQuickView }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <div
      tabIndex={0}
      role="article"
      aria-label={`${bike.brand} ${bike.model} motorcycle card`}
      className="group relative flex flex-col bg-[#151C27] rounded-xl border border-white/10 hover:border-[#FF5722]/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] overflow-hidden"
    >
      {/* Category & Status Badge Strip */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        <span className="px-2.5 py-1 rounded-md text-[11px] font-mono tracking-wider uppercase font-semibold bg-[#0A0D14]/80 backdrop-blur-md text-[#F5F5F5] border border-white/15">
          {bike.category}
        </span>
        <span className="px-2 py-0.5 rounded text-[10px] font-mono tracking-wider uppercase bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30">
          Sample Data
        </span>
      </div>

      {/* Image Container with Hover Zoom */}
      <div className="relative w-full aspect-[16/10] bg-[#101722] overflow-hidden">
        {/* Placeholder gradient / fallback if image is loading or fails */}
        <div
          className={`absolute inset-0 bg-gradient-to-tr from-[#101722] via-[#151C27] to-[#1C2636] transition-opacity duration-500 ${
            imageLoaded && !imageError ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {!imageError ? (
          <img
            src={bike.image}
            alt={`${bike.brand} ${bike.model} in profile`}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-[#9CA3AF]">
            <Gauge className="w-12 h-12 text-[#FF5722]/40 mb-2" />
            <span className="text-xs font-mono">{bike.brand} {bike.model}</span>
          </div>
        )}

        {/* Ambient Dark Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#151C27] via-transparent to-black/20 pointer-events-none" />
      </div>

      {/* Content Container */}
      <div className="flex flex-col flex-1 p-5">
        {/* Brand & Model Title */}
        <div className="mb-3">
          <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] mb-1">
            {bike.brand}
          </p>
          <h3 className="text-xl font-heading font-bold text-[#F5F5F5] group-hover:text-[#FF5722] transition-colors line-clamp-1">
            {bike.model}
          </h3>
          <p className="text-xs text-[#9CA3AF] mt-1 line-clamp-1 italic font-sans">
            "{bike.tagline}"
          </p>
        </div>

        {/* Technical Specs Strip */}
        <div className="grid grid-cols-2 gap-2.5 py-3.5 my-auto border-y border-white/10 bg-[#101722]/50 rounded-lg px-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#FF5722] shrink-0" />
            <div>
              <p className="text-[10px] font-mono uppercase text-[#9CA3AF]">Engine</p>
              <p className="text-xs font-mono font-semibold text-[#F5F5F5]">{bike.displacementFormatted}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#FF5722] shrink-0" />
            <div>
              <p className="text-[10px] font-mono uppercase text-[#9CA3AF]">Max Power</p>
              <p className="text-xs font-mono font-semibold text-[#F5F5F5]">{bike.powerFormatted}</p>
            </div>
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="mt-4 pt-2 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase text-[#9CA3AF]">Starting Ex-Showroom</p>
            <p className="text-lg font-mono font-bold text-[#F5F5F5] tracking-tight">
              {bike.formattedPrice}
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (onQuickView) onQuickView(bike);
            }}
            icon={ArrowRight}
            className="group-hover:border-[#FF5722] group-hover:text-[#FF5722]"
            aria-label={`View quick specs for ${bike.brand} ${bike.model}`}
          >
            Quick Specs
          </Button>
        </div>
      </div>
    </div>
  );
}
