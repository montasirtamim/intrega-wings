import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  FileCheck,
  Gift,
  LogOut,
  Palmtree,
  Plane,
  Shield,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { pauseLenis, resumeLenis } from './ScrollManager';

interface MegaMenuDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const MegaMenuDrawer: React.FC<MegaMenuDrawerProps> = ({ open, onClose }) => {
  const { user, logout, showToast } = useApp();
  const navigate = useNavigate();

  // Lock body scrolling, pause Lenis, and close on Escape
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pauseLenis();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      resumeLenis();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleSignOut = () => {
    logout();
    onClose();
    showToast('Signed out of Intrega Wings.');
    navigate('/');
  };

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'Traveler';

  const linkClass =
    'group flex items-center gap-3 py-2 text-sm font-medium text-[#141517] dark:text-[#F4F3EF] hover:translate-x-1 transition-all duration-150 cursor-pointer';
  const iconClass =
    'w-4 h-4 text-[#575652] dark:text-neutral-400 group-hover:text-[#0F2942] dark:group-hover:text-white transition-colors shrink-0';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Navigation menu">
          {/* Translucent Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* Full-Width Top Slide-Down Drawer */}
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 inset-x-0 z-50 bg-white dark:bg-[#161615] border-b border-[#E2DFD7] dark:border-[#2B2A27] max-h-[90vh] overflow-y-auto will-change-transform"
          >
            {/* Top Bar Inside Drawer */}
            <div className="border-b border-[#E2DFD7] dark:border-[#2B2A27]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <Link
                  to="/"
                  onClick={onClose}
                  aria-label="Intrega Wings Home"
                  className="hover:opacity-90 transition-opacity"
                >
                  <BrandLogo compact />
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-[4px] text-[#141517] dark:text-[#F4F3EF] hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 4-Column Content Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
                {/* Column 1 — Travel */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#575652] dark:text-neutral-400 mb-3.5">
                    Travel
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/flights')}
                        className={linkClass}
                      >
                        <Plane className={iconClass} />
                        <span>Flight</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/?service=hotel')}
                        className={linkClass}
                      >
                        <Building2 className={iconClass} />
                        <span>Hotel</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/tours')}
                        className={linkClass}
                      >
                        <Palmtree className={iconClass} />
                        <span>Tour</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/?service=visa')}
                        className={linkClass}
                      >
                        <FileCheck className={iconClass} />
                        <span>Visa</span>
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Column 2 — Extras */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#575652] dark:text-neutral-400 mb-3.5">
                    Extras
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/#gift-cards')}
                        className={linkClass}
                      >
                        <Gift className={iconClass} />
                        <span>Gift Card</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/contact')}
                        className={linkClass}
                      >
                        <Briefcase className={iconClass} />
                        <span>Corporate Solutions</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/my-bookings')}
                        className={linkClass}
                      >
                        <Ticket className={iconClass} />
                        <span>My Bookings</span>
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Column 3 — Rewards */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#575652] dark:text-neutral-400 mb-3.5">
                    Rewards
                  </p>
                  <ul className="space-y-1">
                    <li>
                      <button
                        type="button"
                        onClick={() => handleNavigate('/#club-limitless')}
                        className={linkClass}
                      >
                        <Shield className={iconClass} />
                        <span>Club Limitless</span>
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Column 4 — Traveler Account Card (Dynamic Auth State) */}
                <div className="bg-[#141517] dark:bg-[#1C1C1A] border border-neutral-800 rounded-[6px] p-5 text-white">
                  {user ? (
                    <>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                        Verified Member
                      </p>
                      <h3 className="font-serif text-xl font-medium text-white mt-1">
                        Hello, {firstName}
                      </h3>
                      <p className="text-xs text-neutral-300 mt-1.5 truncate">{user.email}</p>
                      <p className="text-[11px] font-mono text-neutral-400 mt-0.5 tabular-nums">
                        {user.travelerId}
                      </p>
                      <div className="mt-5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleNavigate('/profile')}
                          className="h-9 px-4 rounded-[4px] bg-[#F4F3EF] text-[#141517] hover:bg-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>My Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="h-9 px-3.5 rounded-[4px] border border-neutral-700 text-neutral-200 hover:bg-neutral-800 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                        Member Access
                      </p>
                      <h3 className="font-serif text-xl font-medium text-white mt-1">
                        Hello, Traveler
                      </h3>
                      <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                        Get exclusive deals, saved itineraries, and faster E-ticket checkout.
                      </p>
                      <div className="mt-5">
                        <button
                          type="button"
                          onClick={() => handleNavigate('/login')}
                          className="h-9 px-5 rounded-[4px] bg-[#F4F3EF] text-[#141517] hover:bg-white text-sm font-medium transition-colors cursor-pointer"
                        >
                          Sign In
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
