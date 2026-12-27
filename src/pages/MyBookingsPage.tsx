import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Plane,
  ShieldCheck,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Booking } from '../types';
import { formatPrice } from '../utils/currency';
import { generateETicketPdf } from '../utils/pdfGenerator';

type StatusTab = 'ALL' | 'CONFIRMED' | 'PENDING_VERIFICATION' | 'CANCELLED';

export const MyBookingsPage: React.FC = () => {
  const { bookings, currency, cancelBooking, user } = useApp();
  const [activeTab, setActiveTab] = useState<StatusTab>('ALL');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const navigate = useNavigate();

  const counts = useMemo(
    () => ({
      ALL: bookings.length,
      CONFIRMED: bookings.filter((b) => b.status === 'CONFIRMED').length,
      PENDING_VERIFICATION: bookings.filter((b) => b.status === 'PENDING_VERIFICATION').length,
      CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
    }),
    [bookings]
  );

  const visibleBookings = useMemo(() => {
    if (activeTab === 'ALL') return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleDownload = async (booking: Booking) => {
    if (booking.status !== 'CONFIRMED') return;
    setDownloadingId(booking.id);
    try {
      await generateETicketPdf(booking);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Page Header */}
      <section className="bg-[#1B365D] dark:bg-[#141413] text-white pt-12 pb-14 border-b border-[#0F2942] dark:border-[#8FA8C2]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0F2942] dark:text-[#8FA8C2]"
            >
              Passenger Ledger &amp; E-Ticket Vault
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="font-serif text-3xl sm:text-5xl font-medium mt-2"
            >
              My Bookings
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl"
            >
              {user
                ? `Welcome back, ${user.fullName}. Track payment verification status, manage reservations, and download verified PDF E-Tickets.`
                : 'Track payment verification status, manage reservations, and download verified PDF E-Tickets.'}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.16 }}
          >
            <Link
              to="/flights"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plane className="w-4 h-4" />
              Book New Flight
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {!user ? (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-12 sm:p-16 text-center max-w-2xl mx-auto shadow-sm"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="w-16 h-16 rounded-2xl bg-[#1B365D] dark:bg-[#0F2942]/15 text-[#0F2942] dark:text-[#8FA8C2] flex items-center justify-center mx-auto mb-5"
            >
              <Lock className="w-8 h-8" />
            </motion.div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Private Traveler Vault
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#141413] dark:text-white mt-2">
              Log in to view your bookings
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 max-w-md mx-auto leading-relaxed">
              You are currently browsing in Guest Demo Mode. Sign in to your Intrega Wings account
              to access your personal reservations, payment verification status, and PDF E-Tickets.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                id="my-bookings-login-cta"
                to="/login"
                state={{ from: '/my-bookings' }}
                className="px-6 py-3 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Log in to view your bookings
              </Link>
              <Link
                to="/signup"
                state={{ from: '/my-bookings' }}
                className="px-6 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-xs font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F4F3EF] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'ALL', label: `All Bookings (${counts.ALL})` },
                  { id: 'CONFIRMED', label: `Confirmed (${counts.CONFIRMED})` },
                  { id: 'PENDING_VERIFICATION', label: `Pending Verification (${counts.PENDING_VERIFICATION})` },
                  { id: 'CANCELLED', label: `Past / Cancelled (${counts.CANCELLED})` },
                ] as { id: StatusTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#1B365D] text-white dark:bg-[#F4F3EF] dark:text-[#141517]'
                      : 'bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] text-slate-600 dark:text-slate-300 hover:border-[#0F2942] dark:hover:border-neutral-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

        {/* Bookings Grid */}
        {visibleBookings.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-14 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#1B365D]/6 dark:bg-[#8FA8C2]/15 text-[#0F2942] dark:text-[#8FA8C2] flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl text-[#141413] dark:text-white">
              No Reservations Found
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
              Search our international flights and book with Binance Pay or crypto to see your
              reservations and downloadable PDF E-Tickets here.
            </p>
            <Link
              to="/flights"
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em]"
            >
              <Plane className="w-4 h-4" />
              Search Flights
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleBookings.map((booking) => {
              const isConfirmed = booking.status === 'CONFIRMED';
              const isPending = booking.status === 'PENDING_VERIFICATION';
              const isCancelled = booking.status === 'CANCELLED';

              return (
                <motion.article
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  {/* Top Status Banner */}
                  <div
                    className={`px-5 py-3 flex items-center justify-between text-xs font-semibold border-b ${
                      isConfirmed
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                        : isPending
                          ? 'bg-[#EAE8E1] dark:bg-[#8FA8C2]/10 border-[#D4D2CA] dark:border-[#0F2942] dark:border-[#8FA8C2]/25 text-[#0F2942] dark:text-[#C2D1E0]'
                          : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-[#2B2A27] text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
                      {isConfirmed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isPending ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      {booking.status}
                    </span>
                    <span className="font-mono font-bold">PNR: {booking.pnr}</span>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2]">
                          {booking.flight.airline} &bull; {booking.flight.flightNumber}
                        </p>
                        <h3 className="font-serif text-2xl text-[#141413] dark:text-white mt-0.5">
                          {booking.flight.origin.code} &rarr; {booking.flight.destination.code}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {booking.flight.origin.city} to {booking.flight.destination.city} &bull;{' '}
                          {booking.flight.departureDate} at {booking.flight.departureTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-xl font-bold text-[#141413] dark:text-white tabular-nums">
                          {formatPrice(booking.totalPriceUsd, currency)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Seat {booking.seatNumber} &bull; {booking.flight.cabinClass}
                        </p>
                      </div>
                    </div>

                    {/* Live 3-Stage Status Tracker */}
                    {!isCancelled && (
                      <div className="grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-wider">
                        <div className="space-y-1">
                          <div className="h-1.5 rounded-full bg-emerald-500" />
                          <span className="text-emerald-700 dark:text-emerald-400">1. Reserved</span>
                        </div>
                        <div className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              isConfirmed ? 'bg-emerald-500' : 'bg-[#0F2942] dark:bg-[#8FA8C2] animate-pulse'
                            }`}
                          />
                          <span
                            className={
                              isConfirmed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-[#0F2942] dark:text-[#C2D1E0]'
                            }
                          >
                            2. Verification
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              isConfirmed ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                            }`}
                          />
                          <span
                            className={
                              isConfirmed ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                            }
                          >
                            3. E-Ticket Issued
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F6F5F0] dark:bg-[#141413] border border-[#E2DFD7] dark:border-white/8 text-xs">
                      <div>
                        <p className="text-slate-500">Passenger</p>
                        <p className="font-semibold text-[#141413] dark:text-white mt-0.5">
                          {booking.primaryPassenger.firstName} {booking.primaryPassenger.lastName}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">
                          Payment ({booking.payment.method.replace('_', ' ')})
                        </p>
                        <p className="font-mono text-[#141413] dark:text-slate-200 mt-0.5 truncate">
                          {booking.payment.txId}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="px-5 py-4 bg-[#F6F5F0]/80 dark:bg-[#141413] border-t border-[#E2DFD7] dark:border-white/8 flex flex-wrap items-center justify-between gap-3">
                    {isConfirmed ? (
                      <>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                            <ShieldCheck className="w-4 h-4" />
                            Verified
                          </span>
                          {confirmCancelId === booking.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                cancelBooking(booking.id);
                                setConfirmCancelId(null);
                              }}
                              className="text-xs font-bold text-red-600 dark:text-red-400 underline cursor-pointer"
                            >
                              Confirm Cancel?
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(booking.id)}
                              className="text-xs font-medium text-slate-500 hover:text-red-500 cursor-pointer"
                            >
                              Cancel Trip
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={downloadingId === booking.id}
                          onClick={() => handleDownload(booking)}
                          className="px-4 py-2 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloadingId === booking.id ? 'Generating...' : 'Download E-Ticket (PDF)'}
                        </button>
                      </>
                    ) : isPending ? (
                      <>
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <Lock className="w-3.5 h-3.5" />
                            PDF Locked
                          </span>
                          <button
                            type="button"
                            onClick={() => cancelBooking(booking.id)}
                            className="text-xs font-medium text-slate-500 hover:text-red-500 cursor-pointer"
                          >
                            Cancel Hold
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/booking?verifyBookingId=${booking.id}`)}
                          className="px-4 py-2 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                        >
                          Verify Payment
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Cancelled on{' '}
                        {new Date(booking.cancelledAt || booking.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
};
