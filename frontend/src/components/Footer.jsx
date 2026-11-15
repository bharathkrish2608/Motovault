import React from 'react';
import { ArrowUp, Heart } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Minimalist, premium footer adhering to MotoVault design standards
 */
export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (e, href) => {
    e.preventDefault();
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative bg-[#0A0D14] border-t border-white/10 pt-16 pb-12 overflow-hidden">
      {/* Background Ambient Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-[#FF5722]/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="md:col-span-6 flex flex-col items-start">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#151C27] border border-white/15 flex items-center justify-center">
                <span className="font-heading font-bold text-base text-[#FF5722]">M</span>
              </div>
              <span className="font-heading font-extrabold text-xl tracking-tight text-[#F5F5F5]">
                MOTO<span className="text-[#FF5722]">VAULT</span>
              </span>
            </div>
            
            <p className="text-sm text-[#9CA3AF] max-w-md leading-relaxed font-sans mb-4">
              The premier motorcycle discovery, technical spec comparison and virtual garage platform built specifically for riders in India.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151C27] border border-white/10 text-xs font-mono text-[#F5F5F5]">
              <span className="w-2 h-2 rounded-full bg-[#FF5722]" />
              <span>{SITE_CONFIG.regionBadge}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 flex flex-col">
            <h4 className="text-xs font-mono uppercase tracking-widest text-[#F5F5F5] font-semibold mb-4">
              Navigation
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-[#9CA3AF]">
              <li>
                <a
                  href="#hero"
                  onClick={(e) => handleNavClick(e, '#hero')}
                  className="hover:text-[#FF5722] transition-colors focus:outline-none focus-visible:underline"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#explore"
                  onClick={(e) => handleNavClick(e, '#explore')}
                  className="hover:text-[#FF5722] transition-colors focus:outline-none focus-visible:underline"
                >
                  Explore Catalogue
                </a>
              </li>
              <li>
                <a
                  href="#compare"
                  onClick={(e) => handleNavClick(e, '#compare')}
                  className="hover:text-[#FF5722] transition-colors focus:outline-none focus-visible:underline"
                >
                  Compare Specifications
                </a>
              </li>
              <li>
                <a
                  href="#garage"
                  onClick={(e) => handleNavClick(e, '#garage')}
                  className="hover:text-[#FF5722] transition-colors focus:outline-none focus-visible:underline"
                >
                  My Garage (Preview)
                </a>
              </li>
            </ul>
          </div>

          {/* Platform Status & Back to Top */}
          <div className="md:col-span-3 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#F5F5F5] font-semibold mb-4">
                Milestone 1 Status
              </h4>
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-sans mb-2">
                Frontend Landing Page MVP active. Backend architecture and PostgreSQL models scheduled for Phase 4.
              </p>
              <p className="text-[11px] font-mono text-[#FF5722]">
                Specification data: Illustrative Sample
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="mt-6 self-start inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#151C27] border border-white/10 hover:border-[#FF5722] text-xs font-mono text-[#F5F5F5] hover:text-[#FF5722] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722]"
              aria-label="Back to top of page"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Statement & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#9CA3AF]">
          <p className="flex items-center gap-1.5 text-center sm:text-left">
            <span>© {new Date().getFullYear()} MotoVault.</span>
            <span className="text-[#FF5722] font-semibold">{SITE_CONFIG.marketStatement}</span>
          </p>

          <p className="text-[11px] text-center sm:text-right text-[#9CA3AF]/70">
            Engineered with precision for the automotive enthusiast.
          </p>
        </div>
      </div>
    </footer>
  );
}
