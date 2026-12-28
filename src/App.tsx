import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { Footer } from './components/Footer';
import { IntroPreloader } from './components/IntroPreloader';
import { Navbar } from './components/Navbar';
import { PageTransition } from './components/PageTransition';
import { ScrollManager } from './components/ScrollManager';
import { AppProvider, useApp } from './context/AppContext';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const FlightsPage = lazy(() => import('./pages/FlightsPage').then((m) => ({ default: m.FlightsPage })));
const BookingPage = lazy(() => import('./pages/BookingPage').then((m) => ({ default: m.BookingPage })));
const ToursPage = lazy(() => import('./pages/ToursPage').then((m) => ({ default: m.ToursPage })));
const MyBookingsPage = lazy(() =>
  import('./pages/MyBookingsPage').then((m) => ({ default: m.MyBookingsPage }))
);
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignUpPage = lazy(() => import('./pages/SignUpPage').then((m) => ({ default: m.SignUpPage })));
const GiftCardsPage = lazy(() =>
  import('./pages/GiftCardsPage').then((m) => ({ default: m.GiftCardsPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F6F5F0] dark:bg-[#141413]">
      <div className="w-6 h-6 rounded-full border-2 border-[#D4D2CA] dark:border-[#2B2A27] border-t-[#141517] dark:border-t-[#F4F3EF] animate-spin" />
    </div>
  );
}

function GlobalAuthToast() {
  const { toastMessage, clearToast } = useApp();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.25 }}
          role="alert"
          className="fixed top-24 right-4 left-4 sm:left-auto sm:max-w-md z-50 px-4 py-3.5 rounded-xl bg-[#1B365D] dark:bg-[#1C1C1A] text-white border border-[#E2DFD7]/30 dark:border-[#2B2A27]  flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
            <Lock className="w-4 h-4 text-[#0F2942] dark:text-[#8FA8C2] shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <RouteErrorBoundary resetKey={location.pathname}>
    <Suspense fallback={<RouteFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <HomePage />
              </PageTransition>
            }
          />
        <Route
          path="/flights"
          element={
            <PageTransition>
              <FlightsPage />
            </PageTransition>
          }
        />
        <Route
          path="/booking"
          element={
            <PageTransition>
              <BookingPage />
            </PageTransition>
          }
        />
        <Route
          path="/booking/:flightId"
          element={
            <PageTransition>
              <BookingPage />
            </PageTransition>
          }
        />
        <Route
          path="/tours"
          element={
            <PageTransition>
              <ToursPage />
            </PageTransition>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <PageTransition>
              <MyBookingsPage />
            </PageTransition>
          }
        />
        <Route
          path="/profile"
          element={
            <PageTransition>
              <ProfilePage />
            </PageTransition>
          }
        />
        <Route
          path="/contact"
          element={
            <PageTransition>
              <ContactPage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/signup"
          element={
            <PageTransition>
              <SignUpPage />
            </PageTransition>
          }
        />
        <Route
          path="/gift-cards"
          element={
            <PageTransition>
              <GiftCardsPage />
            </PageTransition>
          }
        />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
    </RouteErrorBoundary>
  );
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Intrega Wings — International Air Agency',
  '/flights': 'Flights — Intrega Wings',
  '/tours': 'Tours — Intrega Wings',
  '/gift-cards': 'Gift Cards | Intrega Wings',
  '/my-bookings': 'My Bookings — Intrega Wings',
  '/profile': 'Profile — Intrega Wings',
  '/contact': 'Contact — Intrega Wings',
  '/login': 'Login — Intrega Wings',
  '/signup': 'Sign Up — Intrega Wings',
};

function AppShell() {
  const location = useLocation();
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/signup';

  useEffect(() => {
    if (location.pathname.startsWith('/booking')) {
      document.title = 'Ticket Booking — Intrega Wings';
      return;
    }
    document.title = ROUTE_TITLES[location.pathname] ?? 'Intrega Wings — International Air Agency';
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F0] dark:bg-[#141413] text-[#141413] dark:text-[#F2F0E9] transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        <AnimatedRoutes />
      </main>

      {!isAuthRoute && <Footer />}
    </div>
  );
}

const INTRO_SESSION_KEY = 'intrega_intro_played_v1';

export function App() {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setShowIntro(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollManager />
          <GlobalAuthToast />
          <AppShell />
          {showIntro && <IntroPreloader onComplete={handleIntroComplete} />}
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
