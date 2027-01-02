import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SocialAuthButtonsProps {
  onSuccess: () => void;
  onError?: (msg: string) => void;
  disabled?: boolean;
}

const GoogleIcon: React.FC = () => (
  <svg
    className="w-[18px] h-[18px] shrink-0"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const AppleIcon: React.FC = () => (
  <svg
    className="w-[18px] h-[18px] shrink-0 fill-current"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);

export const SocialAuthButtons: React.FC<SocialAuthButtonsProps> = ({
  onSuccess,
  onError,
  disabled = false,
}) => {
  const { socialAuth } = useApp();
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'apple' | null>(null);

  const handleGoogleAuth = async () => {
    setLoadingProvider('google');
    try {
      const res = await socialAuth('google');
      if (!res.ok) {
        onError?.(res.error || 'Google authentication failed.');
        return;
      }
      onSuccess();
    } catch {
      onError?.('Authentication failed. Please try again.');
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleAppleAuth = async () => {
    setLoadingProvider('apple');
    try {
      const res = await socialAuth('apple');
      if (!res.ok) {
        onError?.(res.error || 'Apple authentication failed.');
        return;
      }
      onSuccess();
    } catch {
      onError?.('Authentication failed. Please try again.');
    } finally {
      setLoadingProvider(null);
    }
  };

  const isBusy = disabled || loadingProvider !== null;

  return (
    <div className="space-y-4">
      {/* Horizontal Divider */}
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#E2DFD7] dark:border-neutral-800" />
        <span className="shrink-0 px-3 text-[11px] font-medium uppercase tracking-[0.15em] text-neutral-500">
          Or continue with
        </span>
        <div className="flex-grow border-t border-[#E2DFD7] dark:border-neutral-800" />
      </div>

      {/* Equal-Width Social Auth Buttons */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={isBusy}
          className="h-11 rounded-[4px] w-full flex items-center justify-center gap-2.5 text-sm font-medium bg-white border border-[#D4D2CA] text-[#141517] hover:bg-[#F6F5F0] dark:bg-[#141517] dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800 dark:hover:border-neutral-500 dark:hover:text-white active:scale-[0.99] transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loadingProvider === 'google' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <GoogleIcon />
              <span>Continue with Google</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleAppleAuth}
          disabled={isBusy}
          className="h-11 rounded-[4px] w-full flex items-center justify-center gap-2.5 text-sm font-medium bg-white border border-[#D4D2CA] text-[#141517] hover:bg-[#F6F5F0] dark:bg-[#141517] dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-800 dark:hover:border-neutral-500 dark:hover:text-white active:scale-[0.99] transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loadingProvider === 'apple' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Connecting to Apple...</span>
            </>
          ) : (
            <>
              <AppleIcon />
              <span>Continue with Apple</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
