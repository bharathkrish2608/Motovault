import React from 'react';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import SectionNavDots from '../components/SectionNavDots';
import ScrollExperienceBike from '../components/ScrollExperienceBike';
import Footer from '../components/Footer';

/**
 * LandingLayout provides the outer atmospheric shell:
 * Viewport progress bar, navigation, telemetry dots, signature scroll visual, and footer.
 */
export default function LandingLayout({ activeSection, sections, children }) {
  return (
    <div className="relative min-h-screen bg-[#0A0D14] text-[#F5F5F5] overflow-x-hidden selection:bg-[#FF5722] selection:text-white">
      {/* Viewport Top Scroll Progress Bar */}
      <ProgressBar />

      {/* Global Navigation Bar */}
      <Navbar activeSection={activeSection} />

      {/* Desktop Vertical Section Indicator Dots */}
      <SectionNavDots activeSection={activeSection} sections={sections} />

      {/* Signature Scroll-Driven Floating Hero Motorcycle Visual */}
      <ScrollExperienceBike activeSection={activeSection} />

      {/* Main Content Landmark */}
      <main id="main-content" className="relative z-10">
        {children}
      </main>

      {/* Global Minimalist Footer */}
      <Footer />
    </div>
  );
}
