import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getAllScheduledFlights } from '../data/intregaWingsFlights';
import { searchInternationalFlights } from '../services/flightApiService';
import { getLocalISODate } from '../utils/dateUtils';
import type {
  Booking,
  CurrencyCode,
  Flight,
  FlightSearchParams,
  ThemeMode,
  UserProfile,
} from '../types';

export const DEFAULT_SEARCH_PARAMS: FlightSearchParams = {
  tripType: 'round-trip',
  origin: 'LHR',
  destination: 'DXB',
  departureDate: getLocalISODate(0),
  returnDate: getLocalISODate(7),
  passengers: { adults: 1, children: 0, infants: 0 },
  cabinClass: 'Business',
};

const STORAGE_KEYS = {
  THEME: 'intrega-wings-theme',
  CURRENCY: 'intrega-wings-currency',
  LEGACY_SHARED_BOOKINGS: 'intrega-wings-bookings-v1',
  AUTH_USER: 'intrega-wings-auth-user-v1',
  ACCOUNTS: 'intrega-wings-accounts-v1',
  SELECTED_FLIGHT: 'intrega-wings-selected-flight',
};

const USER_BOOKINGS_PREFIX = 'intrega_bookings_';

function getUserBookingsKey(email: string): string {
  return `${USER_BOOKINGS_PREFIX}${email.trim().toLowerCase()}`;
}

function loadBookingsForUser(email: string): Booking[] {
  try {
    const raw = localStorage.getItem(getUserBookingsKey(email));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Booking[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookingsForUser(email: string, bookings: Booking[]): void {
  try {
    localStorage.setItem(getUserBookingsKey(email), JSON.stringify(bookings));
  } catch {
    // ignore storage errors
  }
}

interface StoredAccount extends UserProfile {
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

function generateTravelerId(): string {
  return `IW-${Math.floor(10000 + Math.random() * 90000)}`;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  searchParams: FlightSearchParams;
  updateSearchParams: (params: FlightSearchParams) => void;
  flights: Flight[];
  isSearching: boolean;
  executeSearch: (params: FlightSearchParams) => Promise<void>;
  selectedFlight: Flight | null;
  setSelectedFlight: (flight: Flight | null) => void;
  bookings: Booking[];
  activeBookingsCount: number;
  pendingBookingsCount: number;
  createPendingBooking: (booking: Booking) => boolean;
  submitBookingPaymentProof: (
    bookingId: string,
    proof: {
      senderNumber: string;
      submittedTxId: string;
      screenshotDataUrl: string;
      screenshotFileName?: string;
      screenshotFileSize?: number;
      paymentMethodLabel?: string;
      officialAccountNumber?: string;
    }
  ) => Booking | undefined;
  /** Backend webhook / admin verification hook: sets isVerified=true and unlocks E-Ticket PDF. */
  verifyBookingPayment: (bookingId: string, txId: string) => Booking | undefined;
  cancelBooking: (bookingId: string) => void;
  removeBooking: (bookingId: string) => void;
  clearAllBookings: () => void;
  user: UserProfile | null;
  login: (email: string, password: string) => AuthResult;
  signup: (fullName: string, email: string, phone: string, password: string) => AuthResult;
  updateProfile: (updates: Partial<UserProfile>) => AuthResult;
  socialAuth: (provider: 'google' | 'apple') => Promise<AuthResult>;
  logout: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENCY) as CurrencyCode | null;
      return saved || 'USD';
    } catch {
      return 'USD';
    }
  });

  const [searchParams, setSearchParams] = useState<FlightSearchParams>(DEFAULT_SEARCH_PARAMS);
  const [flights, setFlights] = useState<Flight[]>(() =>
    getAllScheduledFlights(
      DEFAULT_SEARCH_PARAMS.cabinClass,
      DEFAULT_SEARCH_PARAMS.departureDate
    )
  );
  const [isSearching, setIsSearching] = useState(false);

  const [selectedFlight, setSelectedFlightState] = useState<Flight | null>(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEYS.SELECTED_FLIGHT);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && typeof parsed.id === 'string'
        ? (parsed as Flight)
        : null;
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && typeof parsed.email === 'string'
        ? (parsed as UserProfile)
        : null;
    } catch {
      return null;
    }
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.LEGACY_SHARED_BOOKINGS);
      const rawUser = localStorage.getItem(STORAGE_KEYS.AUTH_USER);
      if (!rawUser) return [];
      const currentUser = JSON.parse(rawUser);
      return currentUser && typeof currentUser === 'object' && typeof currentUser.email === 'string'
        ? loadBookingsForUser(currentUser.email)
        : [];
    } catch {
      return [];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, c);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setBookings([]);
    } else {
      setBookings(loadBookingsForUser(user.email));
    }
  }, [user]);

  const setSelectedFlight = useCallback((flight: Flight | null) => {
    setSelectedFlightState(flight);
    try {
      if (flight) {
        sessionStorage.setItem(STORAGE_KEYS.SELECTED_FLIGHT, JSON.stringify(flight));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.SELECTED_FLIGHT);
      }
    } catch {
      // ignore
    }
  }, []);

  const updateSearchParams = useCallback((params: FlightSearchParams) => {
    setSearchParams(params);
  }, []);

  const executeSearch = useCallback(async (params: FlightSearchParams) => {
    setSearchParams(params);
    setIsSearching(true);
    try {
      const results = await searchInternationalFlights(params);
      setFlights(results);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const createPendingBooking = useCallback(
    (booking: Booking): boolean => {
      if (!user) return false;
      const ownedBooking: Booking = {
        ...booking,
        userId: user.id,
        userEmail: user.email,
      };
      setBookings((prev) => {
        const next = [ownedBooking, ...prev];
        saveBookingsForUser(user.email, next);
        return next;
      });
      return true;
    },
    [user]
  );

  const submitBookingPaymentProof = useCallback(
    (
      bookingId: string,
      proof: {
        senderNumber: string;
        submittedTxId: string;
        screenshotDataUrl: string;
        screenshotFileName?: string;
        screenshotFileSize?: number;
        paymentMethodLabel?: string;
        officialAccountNumber?: string;
      }
    ): Booking | undefined => {
      if (!user) return undefined;
      let updatedBooking: Booking | undefined;
      setBookings((prev) => {
        const next = prev.map((b) => {
          if (b.id !== bookingId) return b;
          updatedBooking = {
            ...b,
            // Strictly keep PENDING_VERIFICATION until real payment SMS/statement is verified
            status: 'PENDING_VERIFICATION',
            payment: {
              ...b.payment,
              senderNumber: proof.senderNumber.trim(),
              submittedTxId: proof.submittedTxId.trim().toUpperCase(),
              txId: proof.submittedTxId.trim().toUpperCase(),
              screenshotDataUrl: proof.screenshotDataUrl,
              screenshotFileName: proof.screenshotFileName,
              screenshotFileSize: proof.screenshotFileSize,
              paymentMethodLabel: proof.paymentMethodLabel || b.payment.paymentMethodLabel,
              officialAccountNumber: proof.officialAccountNumber || b.payment.officialAccountNumber,
              submittedAt: new Date().toISOString(),
              isVerified: false,
            },
          };
          return updatedBooking;
        });
        saveBookingsForUser(user.email, next);
        return next;
      });
      return updatedBooking;
    },
    [user]
  );

  /**
   * Backend webhook / admin verification hook.
   * When payment is confirmed against real SMS / bank statement / gateway IPN,
   * flip `isVerified: true` and `status: 'CONFIRMED'` to unlock E-Ticket PDF download.
   */
  const verifyBookingPayment = useCallback(
    (bookingId: string, txId: string): Booking | undefined => {
      if (!user) return undefined;
      let confirmedBooking: Booking | undefined;
      setBookings((prev) => {
        const next = prev.map((b) => {
          if (b.id !== bookingId) return b;
          confirmedBooking = {
            ...b,
            status: 'CONFIRMED',
            payment: {
              ...b.payment,
              txId,
              isVerified: true,
              verifiedAt: new Date().toISOString(),
              webhookEventId: `WH-IW-${Math.floor(100000 + Math.random() * 900000)}`,
            },
          };
          return confirmedBooking;
        });
        saveBookingsForUser(user.email, next);
        return next;
      });
      return confirmedBooking;
    },
    [user]
  );

  const cancelBooking = useCallback(
    (bookingId: string) => {
      if (!user) return;
      setBookings((prev) => {
        const next = prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: 'CANCELLED' as const, cancelledAt: new Date().toISOString() }
            : b
        );
        saveBookingsForUser(user.email, next);
        return next;
      });
    },
    [user]
  );

  const removeBooking = useCallback(
    (bookingId: string) => {
      if (!user) return;
      setBookings((prev) => {
        const next = prev.filter((b) => b.id !== bookingId);
        saveBookingsForUser(user.email, next);
        return next;
      });
    },
    [user]
  );

  const clearAllBookings = useCallback(() => {
    try {
      if (user) {
        localStorage.removeItem(getUserBookingsKey(user.email));
      }
      localStorage.removeItem(STORAGE_KEYS.LEGACY_SHARED_BOOKINGS);
    } catch {
      // ignore storage errors
    }
    setBookings([]);
  }, [user]);

  const login = useCallback((email: string, password: string): AuthResult => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: 'Please enter both email and password.' };
    }

    const accounts = getStoredAccounts();
    const match = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);
    if (!match) {
      return {
        ok: false,
        error: 'No account found with that email. Please create an account.',
      };
    }
    if (match.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    const { password: _pw, ...rest } = match;
    const profile: UserProfile = {
      ...rest,
      travelerId: rest.travelerId || generateTravelerId(),
    };
    setUser(profile);
    setBookings(loadBookingsForUser(profile.email));
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(profile));
    } catch {
      // ignore
    }
    return { ok: true };
  }, []);

  const signup = useCallback(
    (fullName: string, email: string, phone: string, password: string): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = getStoredAccounts();
      if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'An account with this email already exists. Please log in.' };
      }

      const newAccount: StoredAccount = {
        id: `usr-${Date.now()}`,
        travelerId: generateTravelerId(),
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        preferredCabin: 'Economy',
        seatPreference: 'Window',
        password,
        createdAt: new Date().toISOString(),
      };

      const nextAccounts = [...accounts, newAccount];
      const { password: _pw, ...profile } = newAccount;

      setUser(profile);
      setBookings([]);
      try {
        localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(nextAccounts));
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(profile));
      } catch {
        // ignore
      }
      return { ok: true };
    },
    []
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>): AuthResult => {
      if (!user) {
        return { ok: false, error: 'You must be logged in to update your profile.' };
      }

      const previousEmail = user.email.trim().toLowerCase();
      const nextEmail = (updates.email ?? user.email).trim().toLowerCase();

      const accounts = getStoredAccounts();
      if (
        nextEmail !== previousEmail &&
        accounts.some((a) => a.email.toLowerCase() === nextEmail && a.id !== user.id)
      ) {
        return { ok: false, error: 'Another account is already registered with that email address.' };
      }

      const updatedProfile: UserProfile = {
        ...user,
        ...updates,
        fullName: (updates.fullName ?? user.fullName).trim(),
        email: nextEmail,
        phone: (updates.phone ?? user.phone).trim(),
        travelerId: user.travelerId || generateTravelerId(),
      };

      setUser(updatedProfile);

      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(updatedProfile));
        const nextAccounts = accounts.map((acc) =>
          acc.id === user.id || acc.email.toLowerCase() === previousEmail
            ? { ...acc, ...updatedProfile }
            : acc
        );
        localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(nextAccounts));

        // Migrate user-specific bookings if email changed
        if (nextEmail !== previousEmail) {
          const existingBookings = loadBookingsForUser(previousEmail);
          saveBookingsForUser(nextEmail, existingBookings);
          localStorage.removeItem(getUserBookingsKey(previousEmail));
          setBookings(existingBookings);
        }
      } catch {
        // ignore storage errors
      }

      return { ok: true };
    },
    [user]
  );

  // Handle Google OAuth 2.0 implicit redirect callback (#access_token=... or #error=...)
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const hashParams = new URLSearchParams(hash.slice(1));
    if (hashParams.get('error')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      showToast('Google sign-in was cancelled or could not be completed.');
      return;
    }

    if (!hash.includes('access_token=')) return;

    const accessToken = hashParams.get('access_token');
    if (!accessToken) return;

    // Immediately clean token from browser URL bar
    window.history.replaceState(null, '', window.location.pathname + window.location.search);

    let cancelled = false;
    fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch Google user profile');
        return res.json() as Promise<{
          sub?: string;
          name?: string;
          email?: string;
          picture?: string;
        }>;
      })
      .then((info) => {
        if (cancelled || !info.email) return;

        const normalizedEmail = info.email.trim().toLowerCase();
        const accounts = getStoredAccounts();
        const existing = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);

        let profile: UserProfile;
        if (existing) {
          const { password: _pw, ...rest } = existing;
          profile = {
            ...rest,
            fullName: rest.fullName || info.name || 'Google Traveler',
            avatarDataUrl: rest.avatarDataUrl || info.picture,
            travelerId: rest.travelerId || generateTravelerId(),
          };
        } else {
          const newAccount: StoredAccount = {
            id: `usr-google-${info.sub || Date.now()}`,
            travelerId: generateTravelerId(),
            fullName: info.name || normalizedEmail.split('@')[0],
            email: normalizedEmail,
            phone: '',
            avatarDataUrl: info.picture,
            preferredCabin: 'Economy',
            seatPreference: 'Window',
            password: '',
            createdAt: new Date().toISOString(),
          };
          const { password: _pw, ...rest } = newAccount;
          profile = rest;
          try {
            localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify([...accounts, newAccount]));
          } catch {
            // ignore
          }
        }

        setUser(profile);
        setBookings(loadBookingsForUser(profile.email));
        try {
          localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(profile));
        } catch {
          // ignore
        }
        showToast(`Welcome, ${profile.fullName}! Signed in with Google.`);
      })
      .catch(() => {
        if (!cancelled) {
          showToast('Could not complete Google sign-in. Please try again.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const socialAuth = useCallback(
    async (provider: 'google' | 'apple'): Promise<AuthResult> => {
      // Production OAuth wiring:
      // Set VITE_GOOGLE_CLIENT_ID / VITE_APPLE_CLIENT_ID in .env to redirect to
      // Google Identity Services or Sign in with Apple OAuth 2.0 endpoints.
      const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
      const appleClientId = import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined;
      const hasLiveGoogle = Boolean(googleClientId && !googleClientId.startsWith('your_'));
      const hasLiveApple = Boolean(appleClientId && !appleClientId.startsWith('your_'));

      if (provider === 'google' && hasLiveGoogle && googleClientId) {
        const redirectUri = encodeURIComponent(`${window.location.origin}${import.meta.env.BASE_URL}login`);
        window.location.assign(
          `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
            googleClientId
          )}&redirect_uri=${redirectUri}&response_type=token&scope=openid%20email%20profile&prompt=select_account`
        );
        return { ok: true };
      }

      if (provider === 'apple' && hasLiveApple && appleClientId) {
        const redirectUri = encodeURIComponent(`${window.location.origin}${import.meta.env.BASE_URL}login`);
        window.location.assign(
          `https://appleid.apple.com/auth/authorize?client_id=${encodeURIComponent(
            appleClientId
          )}&redirect_uri=${redirectUri}&response_type=code&scope=name%20email`
        );
        return { ok: true };
      }

      // Frontend sandbox session fallback when OAuth client IDs are not configured
      await new Promise((resolve) => window.setTimeout(resolve, 420));

      const providerEmail =
        provider === 'google' ? 'traveler.google@intregawings.aero' : 'traveler.apple@intregawings.aero';
      const providerName = provider === 'google' ? 'Google Traveler' : 'Apple Traveler';

      const accounts = getStoredAccounts();
      const existing = accounts.find((a) => a.email.toLowerCase() === providerEmail);

      let profile: UserProfile;
      if (existing) {
        const { password: _pw, ...rest } = existing;
        profile = {
          ...rest,
          travelerId: rest.travelerId || generateTravelerId(),
        };
      } else {
        const newAccount: StoredAccount = {
          id: `usr-${provider}-${Date.now()}`,
          travelerId: generateTravelerId(),
          fullName: providerName,
          email: providerEmail,
          phone: '',
          preferredCabin: 'Economy',
          seatPreference: 'Window',
          password: '',
          createdAt: new Date().toISOString(),
        };
        const { password: _pw, ...rest } = newAccount;
        profile = rest;
        try {
          localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify([...accounts, newAccount]));
        } catch {
          // ignore
        }
      }

      setUser(profile);
      setBookings(loadBookingsForUser(profile.email));
      try {
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(profile));
      } catch {
        // ignore
      }

      showToast(
        provider === 'google'
          ? 'Signed in with Google.'
          : 'Signed in with Apple.'
      );
      return { ok: true };
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    setBookings([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    } catch {
      // ignore
    }
  }, []);

  const activeBookingsCount = user
    ? bookings.filter((b) => b.status !== 'CANCELLED').length
    : 0;
  const pendingBookingsCount = user
    ? bookings.filter((b) => b.status === 'PENDING_VERIFICATION').length
    : 0;

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        currency,
        setCurrency,
        searchParams,
        updateSearchParams,
        flights,
        isSearching,
        executeSearch,
        selectedFlight,
        setSelectedFlight,
        bookings: user ? bookings : [],
        activeBookingsCount,
        pendingBookingsCount,
        createPendingBooking,
        submitBookingPaymentProof,
        verifyBookingPayment,
        cancelBooking,
        removeBooking,
        clearAllBookings,
        user,
        login,
        signup,
        updateProfile,
        socialAuth,
        logout,
        toastMessage,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
