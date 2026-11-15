import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, X, Info, Gauge, Zap, Weight, ShieldCheck } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import BikeCard from '../components/BikeCard';
import Button from '../components/Button';
import { MOCK_BIKES, CATEGORIES } from '../data/mockBikes';

/**
 * Section 3 — Explore Section
 * "Find Your Ride."
 * Interactive search & category filter preview with responsive motorcycle cards and quick specs modal.
 */
export default function ExploreSection() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalBike, setActiveModalBike] = useState(null);

  // Filter bikes based on search query and selected category
  const filteredBikes = useMemo(() => {
    return MOCK_BIKES.filter((bike) => {
      const matchesCategory = 
        selectedCategory === "All" || 
        bike.category.toLowerCase() === selectedCategory.toLowerCase();

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = 
        !query || 
        bike.brand.toLowerCase().includes(query) ||
        bike.model.toLowerCase().includes(query) ||
        bike.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section
      id="explore"
      className="relative py-24 sm:py-32 bg-[#0A0D14] border-t border-white/5"
      aria-label="Motorcycle catalogue exploration"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#FF5722]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <SectionHeading
          badge="CATALOGUE PREVIEW"
          title="Find Your Ride."
          description="From everyday machines to adventure-ready motorcycles, discover your next ride."
          align="center"
        />

        {/* Search & Filter Control Bar */}
        <div className="max-w-4xl mx-auto mb-10 space-y-4">
          
          {/* Search Input Bar */}
          <div className="relative flex items-center w-full">
            <Search className="w-5 h-5 absolute left-4 text-[#9CA3AF] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by brand, model or riding style (e.g. Himalayan, KTM, Sport)..."
              className="w-full pl-12 pr-10 py-3.5 rounded-xl bg-[#151C27] border border-white/10 text-[#F5F5F5] placeholder-[#9CA3AF] focus:outline-none focus:border-[#FF5722] focus:ring-1 focus:ring-[#FF5722] text-sm font-sans transition-all shadow-inner"
              aria-label="Search motorcycles"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-4 text-[#9CA3AF] hover:text-white"
                aria-label="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none pt-1">
            <SlidersHorizontal className="w-4 h-4 text-[#9CA3AF] shrink-0 mr-1 hidden sm:block" />
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] ${
                    isSelected
                      ? 'bg-[#FF5722] text-white shadow-accent-glow'
                      : 'bg-[#151C27] text-[#9CA3AF] border border-white/10 hover:border-white/20 hover:text-white'
                  }`}
                  aria-pressed={isSelected}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Informative Sample Data Notice */}
        <div className="flex items-center justify-between max-w-4xl mx-auto mb-8 text-xs font-mono text-[#9CA3AF] px-1">
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#FF5722]" />
            Showing {filteredBikes.length} {filteredBikes.length === 1 ? 'motorcycle' : 'motorcycles'} (Illustrative Preview Dataset)
          </span>
          <span className="hidden sm:inline">Ex-showroom pricing in INR</span>
        </div>

        {/* Motorcycle Card Grid */}
        {filteredBikes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredBikes.map((bike) => (
              <BikeCard
                key={bike.id}
                bike={bike}
                onQuickView={(selected) => setActiveModalBike(selected)}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-[#151C27]/40 rounded-xl border border-white/10 max-w-md mx-auto">
            <p className="text-base font-semibold text-[#F5F5F5] mb-2">No motorcycles found</p>
            <p className="text-xs text-[#9CA3AF] mb-4">Try selecting another category or clear your search term.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}

      </div>

      {/* Quick Specs Modal / Drawer */}
      {activeModalBike && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-specs-title"
        >
          <div className="relative w-full max-w-xl bg-[#151C27] border border-white/15 rounded-2xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setActiveModalBike(null)}
              className="absolute top-5 right-5 p-2 rounded-lg bg-[#0A0D14] border border-white/10 text-[#9CA3AF] hover:text-white hover:border-[#FF5722]"
              aria-label="Close specification modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="mb-6">
              <span className="px-2.5 py-1 rounded text-[10px] font-mono tracking-wider uppercase bg-[#FF5722]/15 text-[#FF5722] border border-[#FF5722]/30 mb-2 inline-block">
                {activeModalBike.category} • Sample Specification Sheet
              </span>
              <p className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF]">
                {activeModalBike.brand}
              </p>
              <h3 id="quick-specs-title" className="text-2xl font-heading font-bold text-[#F5F5F5]">
                {activeModalBike.model}
              </h3>
              <p className="text-lg font-mono font-bold text-[#FF5722] mt-1">
                {activeModalBike.formattedPrice} <span className="text-xs text-[#9CA3AF] font-sans font-normal">(Est. Ex-Showroom)</span>
              </p>
            </div>

            {/* Detailed Spec Matrix */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-[#101722] p-4 rounded-xl border border-white/10 mb-6">
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Displacement</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.displacementFormatted}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Peak Power</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.powerFormatted}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Peak Torque</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.torqueFormatted}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Kerb Weight</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.weightFormatted}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Seat Height</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.seatHeightFormatted}</span>
              </div>
              <div>
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Braking / ABS</span>
                <span className="text-sm font-semibold text-white">{activeModalBike.abs}</span>
              </div>
            </div>

            {/* Note & Action */}
            <div className="flex items-center justify-between pt-2">
              <p className="text-[11px] text-[#9CA3AF] max-w-xs">
                Comprehensive multi-variant specification sheets and 3D visualizers unlock in Phase 6.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveModalBike(null)}
              >
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
