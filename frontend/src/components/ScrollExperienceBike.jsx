import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Signature Cinematic Scroll Motorcycle Visual
 * Transforms smoothly across sections on desktop:
 * - Hero: Large on right
 * - Explore: Scaled down, upper-center ambient watermark
 * - Compare: Right-aligned with dynamic perspective tilt
 * - Garage: Centered, softly diffused behind dashboard
 * 
 * Disabled automatically on mobile and when prefers-reduced-motion is active.
 */
export default function ScrollExperienceBike({ activeSection }) {
  const shouldReduceMotion = useReducedMotion();

  // If user requests reduced motion, do not render floating scroll bike
  if (shouldReduceMotion) {
    return null;
  }

  // Position and transform variants for each section
  const variants = {
    hero: {
      opacity: 0, // In hero section, the HeroSection itself renders the primary interactive card
      scale: 0.9,
      x: '30%',
      y: '0%',
      rotate: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    },
    explore: {
      opacity: 0.18,
      scale: 0.65,
      x: '0%',
      y: '-25%',
      rotate: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    },
    compare: {
      opacity: 0.22,
      scale: 0.8,
      x: '25%',
      y: '-10%',
      rotate: -3.5,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    },
    garage: {
      opacity: 0.14,
      scale: 1.15,
      x: '0%',
      y: '5%',
      rotate: 0,
      transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
    }
  };

  // Only active after hero
  const isAmbientMode = activeSection !== 'hero';

  return (
    <div
      className="hidden lg:block fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <motion.div
          variants={variants}
          animate={activeSection}
          className="relative max-w-4xl w-full aspect-[16/9] flex items-center justify-center filter drop-shadow-[0_20px_50px_rgba(255,87,34,0.15)]"
        >
          <img
            src={SITE_CONFIG.heroMotorcycleImage}
            alt=""
            className="w-full h-full object-contain select-none"
          />
        </motion.div>
      </div>
    </div>
  );
}
