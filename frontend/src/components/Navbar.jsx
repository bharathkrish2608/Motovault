import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Compass } from 'lucide-react';
import Button from './Button';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Premium Navigation Bar with frosted glass effect, responsive mobile drawer,
 * and active section tracking.
 */
export default function Navbar({ activeSection }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'glass-nav py-3.5 shadow-2xl'
          : 'bg-[#0A0D14]/60 backdrop-blur-md py-5 border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo */}
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, '#hero')}
            className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] rounded-md"
            aria-label="MotoVault Home"
          >
            {/* Visual Accent Monogram */}
            <div className="w-8 h-8 rounded-lg bg-[#151C27] border border-white/15 flex items-center justify-center group-hover:border-[#FF5722] transition-colors">
              <span className="font-heading font-bold text-base text-[#FF5722]">M</span>
            </div>
            
            <div className="flex flex-col">
              <span className="font-heading font-extrabold text-xl tracking-tight text-[#F5F5F5] group-hover:text-white transition-colors">
                MOTO<span className="text-[#FF5722]">VAULT</span>
              </span>
              <span className="text-[9px] font-mono tracking-widest text-[#9CA3AF] -mt-1 hidden sm:block">
                EVERY BIKE. ONE PLACE.
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary Navigation">
            {SITE_CONFIG.navigation.map((item) => {
              const secId = item.href.replace('#', '');
              const isActive = activeSection === secId;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`text-sm font-medium transition-all duration-200 relative py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722] rounded ${
                    isActive
                      ? 'text-[#FF5722]'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF5722] shadow-[0_0_8px_#FF5722] rounded-full" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Action CTA & Mobile Trigger */}
          <div className="flex items-center gap-3">
            {/* Visually Prominent Call-to-Action */}
            <Button
              href="#explore"
              onClick={(e) => handleNavClick(e, '#explore')}
              variant="primary"
              size="sm"
              icon={Compass}
              className="hidden sm:inline-flex"
            >
              Explore Bikes
            </Button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-[#151C27] border border-white/10 text-[#F5F5F5] hover:text-[#FF5722] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5722]"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/80 backdrop-blur-xl flex flex-col justify-between p-6 transition-all animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <span className="font-heading font-extrabold text-xl tracking-tight text-[#F5F5F5]">
              MOTO<span className="text-[#FF5722]">VAULT</span>
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg bg-[#151C27] border border-white/10 text-[#F5F5F5] hover:text-[#FF5722]"
              aria-label="Close menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Links List */}
          <nav className="flex flex-col gap-6 my-auto py-6" aria-label="Mobile Links">
            {SITE_CONFIG.navigation.map((item) => {
              const secId = item.href.replace('#', '');
              const isActive = activeSection === secId;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`text-2xl font-heading font-bold transition-colors flex items-center justify-between ${
                    isActive ? 'text-[#FF5722]' : 'text-[#F5F5F5] hover:text-[#FF5722]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-5 h-5 text-white/30" />
                </a>
              );
            })}
          </nav>

          {/* Bottom CTAs in Drawer */}
          <div className="flex flex-col gap-3 pt-6 border-t border-white/10">
            <Button
              href="#explore"
              onClick={(e) => handleNavClick(e, '#explore')}
              variant="primary"
              size="lg"
              className="w-full"
            >
              Explore Bikes
            </Button>
            <Button
              href="#garage"
              onClick={(e) => handleNavClick(e, '#garage')}
              variant="secondary"
              size="lg"
              className="w-full"
            >
              My Garage
            </Button>
            <p className="text-center text-xs font-mono text-[#9CA3AF] mt-3">
              {SITE_CONFIG.marketStatement}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
