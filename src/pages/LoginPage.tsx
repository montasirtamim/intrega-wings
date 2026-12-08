import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginPage: React.FC = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as { from?: string; authMessage?: string } | null;
  const fromPath = locationState?.from || '/my-bookings';
  const authMessage = locationState?.authMessage;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const res = login(trimmedEmail, password);
      setIsSubmitting(false);
      if (!res.ok) {
        setError(res.error || 'Invalid email or password. Please check your credentials and try again.');
        return;
      }
      navigate(res.role === 'admin' ? '/admin' : fromPath, { replace: true });
    }, 220);
  };

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-14 bg-[#F8FAFC] dark:bg-[#070D19]">
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 0.4, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[320px] rounded-full bg-[#C5A059]/10 blur-3xl"
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#111C2E] border border-[#0B1F3A]/12 dark:border-[#D4AF37]/25 shadow-2xl overflow-hidden"
      >
        {/* Top Luxury Aviation Header */}
        <div className="px-7 py-7 bg-[#070D19] text-white border-b border-[#D4AF37]/30 text-center space-y-3">
          <div className="flex justify-center">
            <Link to="/" aria-label="Intrega Wings Home" className="hover:opacity-90 transition-opacity">
              <BrandLogo inverted compact />
            </Link>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight">
            Welcome Back
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Access your Intrega Wings itineraries, verified E-Tickets, and member privileges.
          </p>
        </div>

        <div className="p-7 space-y-5">
          {authMessage && !error && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-[#D4AF37]/12 border border-amber-300/70 dark:border-[#D4AF37]/35 text-xs font-medium text-amber-900 dark:text-[#F3D77D] flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>{authMessage}</span>
            </div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="name@domain.com"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-[#0B1F3A]/15 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#070D19] text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#C5A059] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#0B1F3A]/15 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#070D19] text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#C5A059] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded accent-[#C5A059]"
                />
                <span>Remember me</span>
              </label>
              <Link
                to="/contact"
                className="text-[#9E7E3E] dark:text-[#D8B774] hover:underline font-medium"
              >
                Need assistance?
              </Link>
            </div>

            <motion.button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132E54] dark:bg-[#D4AF37] dark:hover:bg-[#E0BE52] disabled:opacity-70 text-white dark:text-[#070D19] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to Intrega Wings</span>
              )}
            </motion.button>
          </form>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-2">
            New to Intrega Wings?{' '}
            <Link
              to="/signup"
              state={{ from: fromPath }}
              className="font-semibold text-[#0B1F3A] dark:text-[#D4AF37] hover:underline"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
