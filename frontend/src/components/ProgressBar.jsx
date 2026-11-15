import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Top viewport scroll progress indicator
 */
export default function ProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FF5722] via-[#FF8A65] to-[#FF5722] origin-left z-50 shadow-[0_0_12px_rgba(255,87,34,0.8)]"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}
