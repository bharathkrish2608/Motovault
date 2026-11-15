import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Compass, Wrench, Shield, Sparkles } from 'lucide-react';
import Button from '../components/Button';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Hero Section
 * "Every Bike. One Place."
 * Features: Indian market badge, bold typography, dual CTAs, hero motorcycle photography, scroll indicator.
 */
export default function HeroSection({ onExploreClick, onGarageClick }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-24 pb-16 lg:py-0 overflow-hidden bg-[#0A0D14]"
      aria-label="Introduction and hero showcase"
    >
      {/* Background Radial Glow & Atmosphere */}
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-[#FF5722]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-[#101722] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center min-h-[calc(100vh-6rem)]">
          
          {/* Left Column: Headlines & Call to Actions */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-start text-left pt-6 lg:pt-0"
          >
            {/* Indian Market Focus Indicator */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#151C27] border border-white/10 text-xs font-mono font-medium text-[#F5F5F5] mb-6 shadow-sm hover:border-[#FF5722]/40 transition-colors">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5722] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF5722]" />
              </span>
              <span className="text-[#FF5722] font-semibold">INDIA</span>
              <span className="text-white/30">•</span>
              <span className="text-[#9CA3AF] tracking-wide">{SITE_CONFIG.regionBadge}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold text-[#F5F5F5] tracking-tight leading-[1.08] mb-6">
              Every Bike.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F5] via-[#F5F5F5] to-[#FF5722]">
                One Place.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="text-lg sm:text-xl text-[#9CA3AF] max-w-xl leading-relaxed font-sans mb-8">
              {SITE_CONFIG.subTagline}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-10">
              <Button
                variant="primary"
                size="lg"
                icon={Compass}
                onClick={onExploreClick || (() => scrollTo('explore'))}
                className="w-full sm:w-auto"
              >
                Explore Bikes
              </Button>
              <Button
                variant="outline"
                size="lg"
                icon={Wrench}
                onClick={onGarageClick || (() => scrollTo('garage'))}
                className="w-full sm:w-auto"
              >
                Build My Garage
              </Button>
            </div>

            {/* Mini Trust / Feature Strip */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 w-full max-w-lg">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">Focus</p>
                <p className="text-sm font-heading font-bold text-[#F5F5F5] mt-0.5">Indian Market</p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">Metrics</p>
                <p className="text-sm font-heading font-bold text-[#F5F5F5] mt-0.5">Dyno & Specs</p>
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#9CA3AF]">Ownership</p>
                <p className="text-sm font-heading font-bold text-[#F5F5F5] mt-0.5">Virtual Garage</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Hero Motorcycle Photography Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            {/* Visual Backplate Panel with Ambient Lighting */}
            <div className="relative w-full max-w-lg lg:max-w-none aspect-[4/3] rounded-2xl p-2 bg-gradient-to-br from-white/10 via-white/5 to-transparent border border-white/10 shadow-2xl overflow-hidden group">
              
              {/* Backplate internal dark glow */}
              <div className="absolute inset-0 bg-[#151C27]/90 backdrop-blur-md rounded-2xl -z-10" />
              
              {/* Image Container */}
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#101722]">
                <img
                  src={SITE_CONFIG.heroMotorcycleImage}
                  alt={SITE_CONFIG.heroMotorcycleAlt}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Vignette Shadow */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-transparent to-black/30 pointer-events-none" />
              </div>

              {/* Floating Spec Tag on Hero Image */}
              <div className="absolute bottom-5 left-5 right-5 p-3.5 rounded-xl bg-[#0A0D14]/85 backdrop-blur-md border border-white/15 flex items-center justify-between shadow-xl">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#9CA3AF]">Featured Machine</p>
                  <p className="text-sm font-heading font-bold text-[#F5F5F5]">Royal Enfield Himalayan 450</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#9CA3AF]">Sherpa 450</p>
                  <p className="text-sm font-mono font-bold text-[#FF5722]">40.02 PS • 40 Nm</p>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Subtle Scroll Down Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 select-none z-20">
        <span className="text-[10px] font-mono uppercase tracking-widest text-[#9CA3AF]">
          SCROLL TO EXPLORE
        </span>
        <button
          onClick={() => scrollTo('explore')}
          className="p-1.5 rounded-full border border-white/10 hover:border-[#FF5722] text-[#9CA3AF] hover:text-[#FF5722] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722]"
          aria-label="Scroll down to explore section"
        >
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </button>
      </div>
    </section>
  );
}
