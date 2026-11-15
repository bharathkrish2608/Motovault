import React from 'react';

/**
 * Vertical section navigation dots for desktop viewports
 * Displays active section and allows instant smooth scrolling
 */
export default function SectionNavDots({ activeSection, sections = [] }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div 
      className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-5 bg-[#151C27]/60 backdrop-blur-md p-2.5 rounded-full border border-white/10 shadow-2xl"
      aria-label="Section navigation"
      role="navigation"
    >
      {sections.map((sec) => {
        const isActive = activeSection === sec.id;
        return (
          <button
            key={sec.id}
            onClick={() => scrollTo(sec.id)}
            className="group relative flex items-center justify-center p-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] rounded-full transition-transform"
            aria-label={`Scroll to ${sec.label}`}
            aria-current={isActive ? 'true' : undefined}
          >
            {/* Dot */}
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-3 h-3 bg-[#FF5722] shadow-[0_0_10px_#FF5722]'
                  : 'w-2 h-2 bg-white/30 group-hover:bg-white/70 group-hover:scale-125'
              }`}
            />

            {/* Tooltip Label */}
            <span className="absolute right-8 px-2.5 py-1 rounded-md text-xs font-mono tracking-wider uppercase text-white bg-[#101722] border border-white/15 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap shadow-lg">
              {sec.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
