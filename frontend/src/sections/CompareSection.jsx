import React, { useState } from 'react';
import { Gauge, Zap, Weight, ArrowDownUp, CheckCircle2, Shield, BadgeIndianRupee, Columns3, Flame } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import { MOCK_BIKES } from '../data/mockBikes';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Section 4 — Compare Section
 * "Specs That Matter."
 * Displays a mock side-by-side comparison matrix of 3 contrasting machines with accent highlights,
 * accompanied by 3 supporting feature cards.
 */
export default function CompareSection() {
  // Use first 3 bikes for mock side-by-side comparison
  const compareBikes = MOCK_BIKES.slice(0, 3);

  // Icon mapping for feature cards
  const getFeatureIcon = (id) => {
    switch (id) {
      case 'specs-that-matter':
        return Gauge;
      case 'price-and-variants':
        return BadgeIndianRupee;
      case 'clear-comparisons':
        return Columns3;
      default:
        return Flame;
    }
  };

  return (
    <section
      id="compare"
      className="relative py-24 sm:py-32 bg-[#101722] border-t border-white/5"
      aria-label="Side-by-side specification comparison preview"
    >
      {/* Background Lighting Elements */}
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-[#FF5722]/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <SectionHeading
          badge="SPECIFICATION ENGINE PREVIEW"
          title="Specs That Matter."
          description="Because choosing your next motorcycle should be easier."
          align="center"
        />

        {/* Side-by-Side Comparison Container */}
        <div className="bg-[#151C27] rounded-2xl border border-white/10 shadow-2xl overflow-hidden mb-16">
          
          {/* Header Bar */}
          <div className="p-4 sm:p-6 bg-[#0A0D14]/70 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#FF5722] font-semibold">
                HEAD-TO-HEAD MATRIX
              </span>
              <h3 className="text-lg font-heading font-bold text-[#F5F5F5]">
                3-Way Middleweight Showdown
              </h3>
            </div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#101722] border border-white/10 text-xs font-mono text-[#9CA3AF]">
              <span className="w-2 h-2 rounded-full bg-[#FF5722]" />
              <span>Accent tags indicate category leadership</span>
            </div>
          </div>

          {/* Responsive Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-white/10 bg-[#101722]/60">
                  <th scope="col" className="p-4 sm:p-5 text-xs font-mono uppercase tracking-wider text-[#9CA3AF] w-1/4">
                    Machine
                  </th>
                  {compareBikes.map((bike) => (
                    <th key={bike.id} scope="col" className="p-4 sm:p-5 w-1/4">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-mono uppercase text-[#9CA3AF] tracking-wider">
                          {bike.brand}
                        </span>
                        <span className="text-base sm:text-lg font-heading font-bold text-[#F5F5F5]">
                          {bike.model}
                        </span>
                        <span className="inline-block mt-1 text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[#9CA3AF] w-fit">
                          {bike.category}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5 font-mono text-xs sm:text-sm">
                
                {/* Engine Capacity */}
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Engine Capacity
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5] font-semibold">
                    <span className="text-[#FF5722] font-bold">452 cc</span> (Sherpa)
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    399 cc
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    312.2 cc
                  </td>
                </tr>

                {/* Maximum Power */}
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Maximum Power
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    40.02 PS @ 8,000 rpm
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5] font-semibold">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30 font-bold">
                      46.0 PS @ 8,500 rpm ★
                    </span>
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    38.0 PS @ 9,800 rpm
                  </td>
                </tr>

                {/* Torque */}
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Peak Torque
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5] font-semibold">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30 font-bold">
                      40 Nm @ 5,500 rpm ★
                    </span>
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    39 Nm @ 6,500 rpm
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    29 Nm @ 7,900 rpm
                  </td>
                </tr>

                {/* Kerb Weight */}
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Kerb Weight
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    196 kg
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5] font-semibold">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30 font-bold">
                      168 kg (Lightest) ★
                    </span>
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    174 kg
                  </td>
                </tr>

                {/* Seat Height */}
                <tr className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Seat Height
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    825 mm
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5] font-semibold">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30 font-bold">
                      800 mm (Lowest) ★
                    </span>
                  </td>
                  <td className="p-4 sm:p-5 text-[#F5F5F5]">
                    810 mm
                  </td>
                </tr>

                {/* Starting Price */}
                <tr className="hover:bg-white/[0.02] transition-colors bg-[#0A0D14]/40">
                  <td className="p-4 sm:p-5 text-[#9CA3AF] font-sans font-medium">
                    Est. Starting Price
                  </td>
                  <td className="p-4 sm:p-5 text-base sm:text-lg font-bold text-[#F5F5F5]">
                    {compareBikes[0].formattedPrice}
                  </td>
                  <td className="p-4 sm:p-5 text-base sm:text-lg font-bold text-[#F5F5F5]">
                    {compareBikes[1].formattedPrice}
                  </td>
                  <td className="p-4 sm:p-5 text-base sm:text-lg font-bold text-[#F5F5F5]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30">
                      {compareBikes[2].formattedPrice} (Entry)
                    </span>
                  </td>
                </tr>

              </tbody>
            </table>
          </div>

          {/* Table Footer Disclaimer */}
          <div className="p-4 bg-[#0A0D14]/80 border-t border-white/10 text-center sm:text-right">
            <p className="text-[11px] font-mono text-[#9CA3AF]">
              Interactive multi-bike comparison engine with custom metric sliders unlocks in Phase 6.
            </p>
          </div>
        </div>

        {/* 3 Supporting Feature Cards (Section 4 Requirement) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SITE_CONFIG.compareFeatures.map((feature) => {
            const Icon = getFeatureIcon(feature.id);
            return (
              <div
                key={feature.id}
                className="p-6 rounded-xl bg-[#151C27] border border-white/10 hover:border-[#FF5722]/40 transition-all duration-300 hover:-translate-y-1 shadow-card-subtle group"
              >
                <div className="w-10 h-10 rounded-lg bg-[#101722] border border-white/15 flex items-center justify-center mb-5 group-hover:border-[#FF5722] transition-colors">
                  <Icon className="w-5 h-5 text-[#FF5722]" />
                </div>
                
                <h4 className="text-lg font-heading font-bold text-[#F5F5F5] mb-2">
                  {feature.title}
                </h4>
                
                <p className="text-sm text-[#9CA3AF] leading-relaxed font-sans">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
