import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Globe, LogIn, LogOut, Menu, Moon, Sun, Ticket, User, UserPlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CurrencyCode } from '../types';
import { CURRENCIES } from '../utils/currency';
import { BrandLogo } from './BrandLogo';
import { MegaMenuDrawer } from './MegaMenuDrawer';

export const Navbar: React.FC = () => {
  const {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    activeBookingsCount,
    user,
    logout,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  // Automatically close menus whenever the route or hash changes
  useEffect(() => {
    setMobileOpen(false);
    setMegaMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative text-sm font-medium tracking-wide transition-colors py-2 group ${
      isActive
        ? 'text-[#141413] dark:text-[#F4F3EF] font-semibold'
        : 'text-[#334155] hover:text-[#141413] dark:text-[#CBD5E1] dark:hover:text-[#F8FAFC]'
    }`;

  const initials = user
    ? user.fullName
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '';

  return (
    <header className="sticky top-0 z-50 bg-[#F6F5F0]/95 dark:bg-[#141413]/95 backdrop-blur-md border-b border-[#E2DFD7] dark:border-[#2B2A27] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo -> Home */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus:outline-none shrink-0 cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all"
            aria-label="Intrega Wings Home"
          >
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#141517] dark:bg-[#F4F3EF] transition-transform origin-left duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <NavLink to="/flights" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Flights</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#141517] dark:bg-[#F4F3EF] transition-transform origin-left duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <NavLink to="/tours" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Tours</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#141517] dark:bg-[#F4F3EF] transition-transform origin-left duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <NavLink to="/my-bookings" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span className="inline-flex items-center gap-2">
                    <span>My Bookings</span>
                    {activeBookingsCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full tabular-nums bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517]">
                        {activeBookingsCount}
                      </span>
                    )}
                  </span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#141517] dark:bg-[#F4F3EF] transition-transform origin-left duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </>
              )}
            </NavLink>

            <NavLink to="/contact" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Contact</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#141517] dark:bg-[#F4F3EF] transition-transform origin-left duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </>
              )}
            </NavLink>
          </nav>

          {/* Desktop Controls: Currency, Theme, Auth */}
          <div className="hidden lg:flex items-center gap-2.5">
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2] absolute left-2.5 pointer-events-none" />
              <select
                id="currency-selector-desktop"
                aria-label="Select Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="pl-8 pr-2.5 py-2 text-xs font-semibold tracking-wider uppercase rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141413] dark:text-[#F8FAFC] focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2] cursor-pointer transition-colors"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>

            <button
              id="theme-toggle-desktop"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141413] dark:text-[#F4F3EF] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <div className="h-5 w-[1px] bg-[#1B365D]/15 dark:bg-white/15 mx-0.5" />

            {user ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  id="user-profile-badge-btn"
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#1B365D]/6 dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-colors cursor-pointer"
                >
                  {user.avatarDataUrl ? (
                    <img
                      src={user.avatarDataUrl}
                      alt={user.fullName}
                      className="w-6 h-6 rounded-full object-cover border border-[#0F2942] dark:border-[#8FA8C2]/60"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517] text-[10px] font-bold flex items-center justify-center">
                      {initials}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-[#141413] dark:text-white max-w-[110px] truncate">
                    {user.fullName.split(' ')[0]}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-300 transition-transform ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27]  overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                        <p className="text-xs font-semibold text-[#141413] dark:text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
                          {user.travelerId}
                        </p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#141413] dark:text-slate-200 hover:bg-[#1B365D]/5 dark:hover:bg-white/5 transition-colors"
                        >
                          <User className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/my-bookings"
                          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#141413] dark:text-slate-200 hover:bg-[#1B365D]/5 dark:hover:bg-white/5 transition-colors"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Ticket className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                            <span>My Bookings</span>
                          </span>
                          {activeBookingsCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517]">
                              {activeBookingsCount}
                            </span>
                          )}
                        </Link>
                        <button
                          id="logout-btn-desktop"
                          type="button"
                          onClick={logout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-xs font-semibold tracking-wider uppercase text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
            {/* Desktop Mega-Menu Trigger */}
            <button
              id="desktop-mega-menu-toggle"
              type="button"
              onClick={() => setMegaMenuOpen(true)}
              aria-label="Open full navigation menu"
              title="Open menu"
              className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] hover:text-[#141517] dark:hover:bg-[#272724] dark:hover:text-white transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            {activeBookingsCount > 0 && (
              <Link
                to="/my-bookings"
                aria-label="My Bookings"
                className="px-2.5 py-1.5 rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517] text-xs font-bold tabular-nums"
              >
                {activeBookingsCount}
              </Link>
            )}
            <button
              id="theme-toggle-mobile"
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141413] dark:text-[#F4F3EF]"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() => setMegaMenuOpen(true)}
              aria-label="Toggle Menu"
              className="p-2 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141413] dark:text-[#F8FAFC] cursor-pointer"
            >
              {megaMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable 4-Column Mega-Menu Drawer */}
      <MegaMenuDrawer open={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden border-t border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413]"
          >
            <div className="px-4 py-5 space-y-4">
              <div className="flex flex-col space-y-1">
                {[
                  { label: 'Home', to: '/', end: true },
                  { label: 'Flights (Ticketing)', to: '/flights', end: false },
                  { label: 'Tours & Attractions', to: '/tours', end: false },
                  { label: 'My Bookings', to: '/my-bookings', end: false },
                  ...(user ? [{ label: 'My Profile', to: '/profile', end: false }] : []),
                  { label: 'Contact', to: '/contact', end: false },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#1B365D] text-white dark:bg-[#F4F3EF] dark:text-[#141517] font-semibold'
                          : 'text-[#141413] dark:text-[#F8FAFC] hover:bg-[#1B365D]/5 dark:hover:bg-white/5'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    {item.to === '/my-bookings' && activeBookingsCount > 0 && (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517]">
                        {activeBookingsCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>

              {/* Mobile Currency Selector */}
              <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Currency
                </span>
                <select
                  aria-label="Select Currency Mobile"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="px-3 py-2 text-xs font-semibold uppercase rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-[#141413] dark:text-[#F8FAFC]"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mobile Auth Actions */}
              <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                {user ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF] text-white dark:text-[#141517] text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#141413] dark:text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={logout}
                      className="px-3.5 py-2 rounded-lg border border-red-400/40 text-xs font-semibold text-red-600 dark:text-red-400 inline-flex items-center gap-1.5 shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      className="py-2.5 px-4 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] text-center text-xs font-semibold uppercase tracking-wider text-[#141413] dark:text-white inline-flex items-center justify-center gap-1.5"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="py-2.5 px-4 rounded-xl bg-[#1B365D] dark:bg-[#141517] dark:bg-[#F4F3EF] text-center text-xs font-semibold uppercase tracking-wider text-white dark:text-[#070F1D] inline-flex items-center justify-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
