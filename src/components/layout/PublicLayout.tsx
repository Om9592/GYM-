import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { fetchGymSettings } from '../../lib/db';
import { DEFAULT_GYM_SETTINGS } from '../../lib/defaults';
import type { GymSettings } from '../../lib/types';

export function PublicLayout() {
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settings, setSettings] = useState<GymSettings>(DEFAULT_GYM_SETTINGS);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    let mounted = true;
    fetchGymSettings().then((s) => {
      if (mounted && s) setSettings(s);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const navItems = [
    { to: '/about', label: 'About' },
    { to: '/plans', label: 'Memberships' },
    { to: '/trainers', label: 'Trainers' },
    { to: '/facilities', label: 'Facilities' },
    { to: '/contact', label: 'Contact' },
  ];

  const dashboardHref = isAdmin ? '/admin' : '/member';

  return (
    <div className="min-h-screen bg-[#090B0A] text-white flex flex-col">
      {/* Floating Rounded Glass Top Bar — Strict 3-Zone Contract */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
        <div
          className={`pointer-events-auto max-w-[1160px] mx-auto h-14 sm:h-16 pl-5 sm:pl-7 pr-2 sm:pr-2.5 rounded-full flex items-center justify-between gap-6 transition-all duration-300 backdrop-blur-2xl ${
            scrolled
              ? 'bg-[#0C0F0D]/88 border border-white/[0.14] shadow-[0_14px_44px_rgba(0,0,0,0.58)]'
              : 'bg-[#111512]/65 border border-white/[0.10] shadow-[0_10px_32px_rgba(0,0,0,0.38)]'
          }`}
        >
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="font-display text-xl sm:text-2xl font-bold tracking-[0.06em] uppercase text-white whitespace-nowrap shrink-0 hover:text-[#C6FF3D] transition-colors"
          >
            IRONHOUSE
          </Link>

          {/* Zone 2: 5 concise single-line links with sliding lime underline */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-[#A2AAA1] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="public-nav-indicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#C6FF3D]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Rounded primary action */}
          <div className="hidden lg:flex items-center shrink-0">
            {user ? (
              <Link
                to={dashboardHref}
                className="px-6 py-2.5 rounded-full bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                {isAdmin ? 'Admin Console' : 'Member Portal'}
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-6 py-2.5 rounded-full bg-[#C6FF3D] text-[#090B0A] text-sm font-semibold hover:bg-[#D4FF66] transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Join Now
              </Link>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setDrawerOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white transition-colors shrink-0"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Floating Rounded Mobile Navigation Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto lg:hidden mt-2.5 max-w-[1160px] mx-auto rounded-3xl bg-[#0D100E]/96 backdrop-blur-2xl border border-white/[0.12] shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-5 max-h-[calc(100svh-5.5rem)] overflow-y-auto"
            >
              <nav className="flex flex-col divide-y divide-white/[0.07]">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/about', label: 'About Us' },
                  { to: '/plans', label: 'Membership Plans' },
                  { to: '/trainers', label: 'Trainers' },
                  { to: '/facilities', label: 'Facilities' },
                  { to: '/gallery', label: 'Gallery' },
                  { to: '/contact', label: 'Contact Us' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="py-3.5 px-2 font-display text-2xl font-bold tracking-tight text-white hover:text-[#C6FF3D] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-5 grid grid-cols-1 gap-2.5">
                {user ? (
                  <Link
                    to={dashboardHref}
                    className="w-full py-3.5 rounded-full bg-[#C6FF3D] text-[#090B0A] text-center text-sm font-semibold"
                  >
                    Open {isAdmin ? 'Admin Console' : 'Member Portal'}
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="w-full py-3.5 rounded-full bg-[#C6FF3D] text-[#090B0A] text-center text-sm font-semibold"
                    >
                      Join Ironhouse
                    </Link>
                    <Link
                      to="/login"
                      className="w-full py-3.5 rounded-full border border-white/[0.16] text-white text-center text-sm font-medium hover:bg-white/[0.05] transition-colors"
                    >
                      Member Login
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Route Viewport */}
      <main className="flex-1">
        <Outlet context={{ settings }} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#0B0E0C] border-t border-white/[0.09] mt-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
            <div className="md:col-span-5">
              <Link
                to="/"
                className="font-display text-3xl font-bold tracking-[0.04em] uppercase text-white inline-block"
              >
                {settings.gymName || 'IRONHOUSE'}
              </Link>
              <p className="text-sm text-[#929A91] leading-relaxed mt-4 max-w-sm">
                {settings.tagline || DEFAULT_GYM_SETTINGS.tagline}
              </p>
              <div className="mt-6 text-xs text-[#929A91] space-y-1.5 leading-relaxed">
                <p>{settings.address}, {settings.city}</p>
                <p className="tabular-nums">{settings.openingHours}</p>
                <p>
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">
                    {settings.email}
                  </a>
                  <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                  <span className="tabular-nums">{settings.phone}</span>
                </p>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-white mb-4">Club</h3>
              <ul className="space-y-2.5 text-sm text-[#929A91]">
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/plans" className="hover:text-white transition-colors">Membership Plans</Link></li>
                <li><Link to="/trainers" className="hover:text-white transition-colors">Trainers</Link></li>
                <li><Link to="/facilities" className="hover:text-white transition-colors">Facilities</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold text-white mb-4">Explore</h3>
              <ul className="space-y-2.5 text-sm text-[#929A91]">
                <li><Link to="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
                <li><Link to="/forgot-password" className="hover:text-white transition-colors">Reset Password</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold text-white mb-4">Account Access</h3>
              <ul className="space-y-2.5 text-sm text-[#929A91]">
                <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
                <li><Link to="/member" className="hover:text-white transition-colors">Member Dashboard</Link></li>
                <li><Link to="/admin" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#929A91]">
            <p>© {new Date().getFullYear()} {settings.gymName || 'Ironhouse'} Performance Club. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/contact" className="hover:text-white transition-colors">Club Policies</Link>
              <span aria-hidden="true" className="text-white/20">·</span>
              <Link to="/plans" className="hover:text-white transition-colors">Membership Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
