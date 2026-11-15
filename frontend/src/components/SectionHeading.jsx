import React from 'react';

/**
 * Reusable Section Heading adhering to MotoVault design standards
 * 
 * @param {string} badge Optional tag above headline
 * @param {string} title Main section headline
 * @param {string} description Supporting subtitle
 * @param {'center' | 'left'} align Layout alignment
 */
export default function SectionHeading({
  badge,
  title,
  description,
  align = 'center',
  className = ''
}) {
  const isCenter = align === 'center';

  return (
    <div className={`mb-12 md:mb-16 ${isCenter ? 'text-center mx-auto max-w-3xl' : 'text-left max-w-2xl'} ${className}`}>
      {badge && (
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wider uppercase mb-3.5 bg-[#FF5722]/10 text-[#FF5722] border border-[#FF5722]/20 ${isCenter ? 'mx-auto' : ''}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF5722] animate-pulse" />
          <span>{badge}</span>
        </div>
      )}
      
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-[#F5F5F5] tracking-tight leading-tight">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base sm:text-lg text-[#9CA3AF] leading-relaxed font-sans">
          {description}
        </p>
      )}
    </div>
  );
}
