import React from 'react';
import LandingLayout from './layouts/LandingLayout';
import HeroSection from './sections/HeroSection';
import ExploreSection from './sections/ExploreSection';
import CompareSection from './sections/CompareSection';
import GarageSection from './sections/GarageSection';
import RoadLine from './components/RoadLine';

import { useScrollSpy } from './hooks/useScrollSpy';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'compare', label: 'Compare' },
  { id: 'garage', label: 'My Garage' },
];

const SECTION_IDS = SECTIONS.map((s) => s.id);

export default function App() {
  const activeSection = useScrollSpy(SECTION_IDS, 'hero');

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <LandingLayout activeSection={activeSection} sections={SECTIONS}>
      {/* Section 1 & 2: Hero */}
      <HeroSection
        onExploreClick={() => scrollTo('explore')}
        onGarageClick={() => scrollTo('garage')}
      />

      {/* Section 3: Explore */}
      <ExploreSection />

      {/* Section 4: Compare */}
      <CompareSection />

      {/* Section 5: My Garage */}
      <GarageSection
        onBrowseBikes={() => scrollTo('explore')}
      />

      {/* Decorative Road-Inspired Speed Line */}
      <RoadLine />
    </LandingLayout>
  );
}
