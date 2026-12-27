import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { Footer } from './components/Footer';
import { IntroPreloader } from './components/IntroPreloader';
import { Navbar } from './components/Navbar';
import { PageTransition } from './components/PageTransition';
import { ScrollManager } from './components/ScrollManager';
import { AppProvider, useApp } from './context/AppContext';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { FlightsPage } from './pages/FlightsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SignUpPage } from './pages/SignUpPage';
import { ToursPage } from './pages/ToursPage';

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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Intrega Wings — International Air Agency',
  '/flights': 'Flights — Intrega Wings',
  '/tours': 'Tours — Intrega Wings',
  '/my-bookings': 'My Bookings — Intrega Wings',
  '/profile': 'Profile — Intrega Wings',
  '/contact': 'Contact — Intrega Wings',
  '/login': 'Login — Intrega Wings',
  '/signup': 'Sign Up — Intrega Wings',
};

function AppShell({
  introExiting,
  showPreloader,
}: {
  introExiting: boolean;
  showPreloader: boolean;
}) {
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
    <motion.div
      initial={{ scale: 0.97 }}
      animate={{ scale: introExiting || !showPreloader ? 1 : 0.97 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col bg-[#F6F5F0] dark:bg-[#141413] text-[#141413] dark:text-[#F2F0E9] transition-colors duration-300"
    >
      <Navbar />

      <main className="flex-1">
        <AnimatedRoutes />
      </main>

      {!isAuthRoute && <Footer />}
    </motion.div>
  );
}

export function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [introExiting, setIntroExiting] = useState(false);

  const handleStartExit = useCallback(() => setIntroExiting(true), []);
  const handleComplete = useCallback(() => setShowPreloader(false), []);

  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        {showPreloader && (
          <IntroPreloader onStartExit={handleStartExit} onComplete={handleComplete} />
        )}
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollManager />
          <GlobalAuthToast />
          <AppShell introExiting={introExiting} showPreloader={showPreloader} />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
