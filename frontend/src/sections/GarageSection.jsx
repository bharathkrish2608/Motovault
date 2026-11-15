import React, { useState } from 'react';
import { 
  Wrench, 
  Heart, 
  Calendar, 
  Fuel, 
  DollarSign, 
  TrendingUp, 
  Compass, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import Button from '../components/Button';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Section 5 — My Garage Preview Section
 * "Your Bikes. Your Story."
 * Realistic mock garage dashboard preview featuring 2 owned bikes, 1 wishlist card,
 * 1 service reminder, and a responsive monthly expense chart.
 */
export default function GarageSection({ onBrowseBikes }) {
  const [toastMessage, setToastMessage] = useState(null);
  const garageData = SITE_CONFIG.mockGarage;

  const handleStartGarage = () => {
    setToastMessage("Garage Account Creation opens in Milestone 6 (Authentication & Garage MVP). Explore the live preview below!");
    setTimeout(() => setToastMessage(null), 5000);
  };

  const scrollToExplore = () => {
    if (onBrowseBikes) {
      onBrowseBikes();
    } else {
      const el = document.getElementById('explore');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="garage"
      className="relative py-24 sm:py-32 bg-[#0A0D14] border-t border-white/5"
      aria-label="Personal garage and ownership tracking preview"
    >
      {/* Background Radial Glow */}
      <div className="absolute bottom-10 right-0 w-[500px] h-[500px] bg-[#FF5722]/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <SectionHeading
          badge="DIGITAL OWNERSHIP COCKPIT"
          title="Your Bikes. Your Story."
          description="Keep your motorcycles, dream rides and ownership journey organised in one place."
          align="center"
        />

        {/* Garage Cockpit Mock Dashboard Surface */}
        <div className="bg-[#101722] rounded-2xl border border-white/10 p-6 sm:p-8 shadow-2xl mb-12">
          
          {/* Top User Profile Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-white/10 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#151C27] border border-white/15 flex items-center justify-center font-heading font-bold text-lg text-[#FF5722]">
                AV
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-heading font-bold text-[#F5F5F5]">{garageData.user.name}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active Rider
                  </span>
                </div>
                <p className="text-xs font-mono text-[#9CA3AF]">{garageData.user.handle} • Bangalore, India</p>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-6 text-xs font-mono">
              <div className="bg-[#151C27] px-3.5 py-2 rounded-lg border border-white/10">
                <span className="text-[#9CA3AF] block uppercase text-[10px]">Total Odometer</span>
                <span className="text-sm font-semibold text-[#F5F5F5]">18,450 km</span>
              </div>
              <div className="bg-[#151C27] px-3.5 py-2 rounded-lg border border-white/10">
                <span className="text-[#9CA3AF] block uppercase text-[10px]">In Garage</span>
                <span className="text-sm font-semibold text-[#FF5722]">2 Machines</span>
              </div>
            </div>
          </div>

          {/* Main Grid: Owned Bikes (Left) vs Reminders & Expenses (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: 2 Owned Bikes & 1 Wishlist Card (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Owned Bikes Header */}
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Owned Machines ({garageData.ownedBikes.length})
                </h4>
                <span className="text-[11px] font-mono text-[#9CA3AF]">Sync: Connected</span>
              </div>

              {/* 2 Sample Owned Motorcycles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {garageData.ownedBikes.map((bike) => (
                  <div
                    key={bike.id}
                    className="p-4 rounded-xl bg-[#151C27] border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#9CA3AF]">
                          {bike.brand}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                          bike.status === 'Healthy'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {bike.status}
                        </span>
                      </div>

                      <h5 className="text-base font-heading font-bold text-[#F5F5F5]">
                        {bike.model}
                      </h5>
                      <p className="text-xs text-[#9CA3AF] font-sans mb-3">{bike.variant}</p>
                    </div>

                    <div className="pt-3 border-t border-white/5 space-y-1.5 text-xs font-mono">
                      <div className="flex justify-between text-[#9CA3AF]">
                        <span>Reg No:</span>
                        <span className="text-[#F5F5F5]">{bike.regNumber}</span>
                      </div>
                      <div className="flex justify-between text-[#9CA3AF]">
                        <span>Odometer:</span>
                        <span className="text-[#F5F5F5] font-semibold">{bike.odometerKm.toLocaleString()} km</span>
                      </div>
                      <div className="flex justify-between text-[#9CA3AF]">
                        <span>Last Service:</span>
                        <span className="text-[#F5F5F5]">{bike.lastService}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 1 Dream-Bike Wishlist Card */}
              <div className="pt-2">
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] font-semibold mb-3 flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-[#FF5722]" />
                  Dream Wishlist Target (1 Machine)
                </h4>

                <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-[#151C27] via-[#151C27] to-[#1C2636] border border-[#FF5722]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF5722] font-semibold">
                      Target Goal
                    </span>
                    <h5 className="text-lg font-heading font-bold text-[#F5F5F5]">
                      {garageData.wishlistBike.brand} {garageData.wishlistBike.model}
                    </h5>
                    <p className="text-xs text-[#9CA3AF] font-sans">
                      {garageData.wishlistBike.variant} • Est. {garageData.wishlistBike.targetPrice}
                    </p>
                  </div>

                  <div className="w-full sm:w-44">
                    <div className="flex justify-between text-xs font-mono mb-1.5">
                      <span className="text-[#9CA3AF]">Savings Goal</span>
                      <span className="text-[#FF5722] font-semibold">{garageData.wishlistBike.savingsProgress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#0A0D14] overflow-hidden border border-white/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#FF5722] to-[#FF8A65] rounded-full shadow-[0_0_8px_#FF5722]"
                        style={{ width: `${garageData.wishlistBike.savingsProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: 1 Service Reminder + Expense Chart (5 Cols) */}
            <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
              
              {/* 1 Upcoming Service Reminder Card */}
              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] font-semibold mb-3 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Service Dispatch Alert
                </h4>

                <div className="p-5 rounded-xl bg-[#151C27] border border-amber-500/30 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-mono uppercase font-bold text-amber-400">
                      {garageData.serviceReminder.dueDate}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#F5F5F5]">
                      Est. {garageData.serviceReminder.estimatedCost}
                    </span>
                  </div>

                  <h5 className="text-base font-heading font-bold text-[#F5F5F5] mb-1">
                    {garageData.serviceReminder.bike}
                  </h5>
                  <p className="text-xs text-[#9CA3AF] font-sans mb-3">
                    {garageData.serviceReminder.serviceType}
                  </p>
                  
                  <p className="text-[11px] font-mono text-[#9CA3AF]/80 flex items-center gap-1.5 pt-2 border-t border-white/5">
                    <Wrench className="w-3.5 h-3.5 text-[#FF5722]" />
                    {garageData.serviceReminder.center}
                  </p>
                </div>
              </div>

              {/* Monthly Expense Chart Preview */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-[#9CA3AF] font-semibold flex items-center gap-2">
                    <Fuel className="w-3.5 h-3.5 text-[#FF5722]" />
                    Monthly Operating Expenses (INR)
                  </h4>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="flex items-center gap-1 text-[#9CA3AF]">
                      <span className="w-2 h-2 rounded-full bg-[#FF5722]" /> Fuel
                    </span>
                    <span className="flex items-center gap-1 text-[#9CA3AF]">
                      <span className="w-2 h-2 rounded-full bg-white/40" /> Maint.
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#151C27] border border-white/10">
                  {/* SVG Bar Chart */}
                  <div className="h-32 flex items-end justify-between gap-3 pt-4 px-2">
                    {garageData.expenseData.map((item) => {
                      const maxVal = 8000;
                      const fuelHeight = Math.min(100, (item.fuel / maxVal) * 100);
                      const maintHeight = Math.min(100, (item.maintenance / maxVal) * 100);

                      return (
                        <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                          {/* Stacked Bars */}
                          <div className="w-full max-w-[28px] flex flex-col justify-end gap-1 h-24 items-center">
                            {/* Maintenance Bar */}
                            {maintHeight > 0 && (
                              <div
                                style={{ height: `${maintHeight}%` }}
                                className="w-full bg-white/30 rounded-t-sm group-hover:bg-white/50 transition-all"
                                title={`${item.month} Maintenance: ₹${item.maintenance}`}
                              />
                            )}
                            {/* Fuel Bar */}
                            <div
                              style={{ height: `${fuelHeight}%` }}
                              className="w-full bg-[#FF5722] rounded-t-sm group-hover:bg-[#E64A19] transition-all shadow-sm"
                              title={`${item.month} Fuel: ₹${item.fuel}`}
                            />
                          </div>

                          <span className="text-[10px] font-mono text-[#9CA3AF] uppercase">
                            {item.month}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[11px] font-mono text-center text-[#9CA3AF] mt-3 pt-2 border-t border-white/5">
                    Average monthly running cost: <span className="text-white font-semibold">₹3,450 / month</span>
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Section Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <Button
            variant="primary"
            size="lg"
            icon={Sparkles}
            onClick={handleStartGarage}
            className="w-full sm:w-auto"
          >
            Start My Garage
          </Button>
          <Button
            variant="outline"
            size="lg"
            icon={Compass}
            onClick={scrollToExplore}
            className="w-full sm:w-auto"
          >
            Browse Bikes
          </Button>
        </div>

        {/* Informative Toast / Notification on Start Click */}
        {toastMessage && (
          <div className="mt-6 max-w-lg mx-auto p-4 rounded-xl bg-[#151C27] border border-[#FF5722] shadow-accent-glow text-center text-xs font-mono text-[#F5F5F5] animate-in fade-in duration-300">
            {toastMessage}
          </div>
        )}

      </div>
    </section>
  );
}
