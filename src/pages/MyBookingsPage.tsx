import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Image as ImageIcon,
  Lock,
  Plane,
  ShieldCheck,
  Ticket,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { PaymentScreenshotLightbox } from '../components/PaymentScreenshotLightbox';
import { pauseLenis, resumeLenis } from '../components/ScrollManager';
import { useApp } from '../context/AppContext';
import type { Booking } from '../types';
import { formatPrice } from '../utils/currency';
import { formatEditorialDate } from '../utils/dateUtils';
import { generateETicketPdf } from '../utils/pdfGenerator';

type StatusTab = 'ALL' | 'CONFIRMED' | 'PENDING_VERIFICATION' | 'CANCELLED';

export const MyBookingsPage: React.FC = () => {
  const {
    bookings,
    currency,
    cancelBooking,
    removeBooking,
    clearAllBookings,
    user,
    showToast,
  } = useApp();
  const [activeTab, setActiveTab] = useState<StatusTab>('ALL');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [copiedTxBookingId, setCopiedTxBookingId] = useState<string | null>(null);
  const [lightboxData, setLightboxData] = useState<{ src: string; caption: string } | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!showResetModal) return;
    pauseLenis();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowResetModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      resumeLenis();
    };
  }, [showResetModal]);

  const handleConfirmResetHistory = () => {
    clearAllBookings();
    setActiveTab('ALL');
    setShowResetModal(false);
    showToast('Booking history cleared.');
  };

  const handleCopyTxId = async (bookingId: string, txId: string) => {
    try {
      await navigator.clipboard.writeText(txId);
      setCopiedTxBookingId(bookingId);
      window.setTimeout(() => {
        setCopiedTxBookingId((prev) => (prev === bookingId ? null : prev));
      }, 2000);
    } catch {
      setCopiedTxBookingId(null);
    }
  };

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
            className="flex flex-wrap items-center gap-2.5 shrink-0"
          >
            {user && bookings.length > 0 && (
              <button
                id="reset-booking-history-btn"
                type="button"
                onClick={() => setShowResetModal(true)}
                className="h-11 px-4 rounded-[4px] border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset History</span>
              </button>
            )}
            <Link
              to="/flights"
              className="h-11 px-5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center gap-2 shrink-0 transition-colors"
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
          <div className="rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-14 text-center">
            <div className="w-12 h-12 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#161615] text-[#0F2942] dark:text-[#8FA8C2] flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl text-[#141517] dark:text-[#F4F3EF]">
              No bookings yet
            </h2>
            <p className="text-sm text-[#575652] dark:text-neutral-400 mt-2 max-w-md mx-auto">
              Search our international flights and submit your booking to track payment verification
              status and download verified PDF E-Tickets here.
            </p>
            <Link
              to="/flights"
              className="group inline-flex items-center gap-2 mt-6 h-11 px-6 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] transition-colors"
            >
              <span>Explore Flights</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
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
                    className={`px-5 py-3 flex items-center justify-between gap-2 text-xs font-semibold border-b ${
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
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold tabular-nums">PNR: {booking.pnr}</span>
                      <button
                        type="button"
                        onClick={() => {
                          removeBooking(booking.id);
                          showToast(`Removed booking ${booking.pnr}.`);
                        }}
                        title="Remove booking"
                        aria-label={`Remove booking ${booking.pnr}`}
                        className="p-1 rounded-[4px] border border-red-500/25 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {booking.flight.origin.city} to {booking.flight.destination.city} &bull;{' '}
                          {formatEditorialDate(booking.flight.departureDate).shortDate} ({formatEditorialDate(booking.flight.departureDate).weekday}) at {booking.flight.departureTime}
                          {booking.tripType === 'round-trip' && booking.returnDate
                            ? ` • Return ${formatEditorialDate(booking.returnDate).shortDate}`
                            : ''}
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

                    {(() => {
                      const paymentMethodLabel =
                        booking.payment.paymentMethodLabel ||
                        booking.payment.method.replace('_', ' ');
                      const accountNumber =
                        booking.payment.officialAccountNumber || booking.payment.depositTarget;
                      const displayTxId = booking.payment.submittedTxId || booking.payment.txId;
                      const isTxCopied = copiedTxBookingId === booking.id;

                      return (
                        <div className="p-3.5 rounded-[4px] bg-[#F6F5F0] dark:bg-[#141413] border border-[#E2DFD7] dark:border-white/8 text-xs space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <p className="text-slate-500">Passenger</p>
                              <p className="font-semibold text-[#141413] dark:text-white mt-0.5">
                                {booking.primaryPassenger.firstName} {booking.primaryPassenger.lastName}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-500">Payment Method &amp; Account</p>
                              <p className="font-semibold text-[#141413] dark:text-slate-200 mt-0.5 truncate tabular-nums">
                                {paymentMethodLabel}
                                {accountNumber ? ` · ${accountNumber}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-[#E2DFD7] dark:border-white/8 flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-slate-500">Transaction ID (TxID)</p>
                              <div className="mt-0.5 flex items-center gap-2">
                                <code className="font-mono font-semibold text-[#141413] dark:text-slate-200 truncate tabular-nums">
                                  {displayTxId}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopyTxId(booking.id, displayTxId)}
                                  title="Copy Transaction ID"
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[10px] font-semibold text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors shrink-0 cursor-pointer"
                                >
                                  {isTxCopied ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {booking.payment.screenshotDataUrl ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxData({
                                    src: booking.payment.screenshotDataUrl!,
                                    caption: `${paymentMethodLabel} · TxID: ${displayTxId}`,
                                  })
                                }
                                className="inline-flex items-center gap-2 px-2 py-1.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] hover:border-[#0F2942] dark:hover:border-[#8FA8C2] transition-colors cursor-pointer shrink-0"
                              >
                                <img
                                  src={booking.payment.screenshotDataUrl}
                                  alt={`Payment screenshot for ${booking.pnr}`}
                                  className="w-8 h-8 object-cover rounded-[2px] border border-[#E2DFD7] dark:border-[#2B2A27]"
                                />
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#141517] dark:text-[#F4F3EF]">
                                  View Proof
                                </span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27] text-[10px] font-medium text-[#575652] dark:text-neutral-400 shrink-0">
                                <ImageIcon className="w-3 h-3" />
                                No Screenshot
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}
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
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#EAE8E1] dark:bg-[#272724] text-[10px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-300">
                            <Lock className="w-3 h-3" />
                            Ticket Locked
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
                          {booking.payment.screenshotDataUrl ? 'View Proof' : 'Submit Proof'}
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-500 tabular-nums">
                        Cancelled on{' '}
                        {formatEditorialDate(
                          booking.cancelledAt || booking.bookingDate || booking.createdAt
                        ).fullDate}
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

      <PaymentScreenshotLightbox
        src={lightboxData?.src || null}
        caption={lightboxData?.caption}
        onClose={() => setLightboxData(null)}
      />

      {/* Reset Booking History Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-history-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowResetModal(false)}
            className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[4px] bg-[#F6F5F0] dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="reset-history-title"
                    className="font-serif text-xl font-medium text-[#141517] dark:text-[#F4F3EF]"
                  >
                    Clear All Booking History?
                  </h2>
                  <p className="mt-2 text-sm text-[#575652] dark:text-neutral-400 leading-relaxed">
                    This will permanently remove all saved bookings, pending payment proofs, and
                    uploaded screenshots from this browser&apos;s local storage. This action cannot
                    be undone.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close confirmation dialog"
                  onClick={() => setShowResetModal(false)}
                  className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="h-10 px-4 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#141517] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="confirm-reset-history-btn"
                  type="button"
                  onClick={handleConfirmResetHistory}
                  className="h-10 px-4 rounded-[4px] bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Yes, Reset History
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
