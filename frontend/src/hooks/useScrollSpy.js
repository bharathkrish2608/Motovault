import { useState, useEffect } from 'react';

/**
 * Custom hook to track active section based on viewport intersection
 * 
 * @param {string[]} sectionIds Array of section element IDs
 * @param {string} defaultSection Default active section ID
 * @param {string} rootMargin Intersection observer root margin
 * @returns {string} activeSection
 */
export function useScrollSpy(sectionIds, defaultSection = 'hero', rootMargin = '-30% 0px -40% 0px') {
  const [activeSection, setActiveSection] = useState(defaultSection);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { root: null, rootMargin, threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionIds, rootMargin]);

  return activeSection;
}
