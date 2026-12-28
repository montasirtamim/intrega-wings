import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { pauseLenis, resumeLenis } from './ScrollManager';

interface PaymentScreenshotLightboxProps {
  src: string | null;
  alt?: string;
  caption?: string;
  onClose: () => void;
}

export const PaymentScreenshotLightbox: React.FC<PaymentScreenshotLightboxProps> = ({
  src,
  alt = 'Payment screenshot proof',
  caption,
  onClose,
}) => {
  useEffect(() => {
    if (!src) return;
    pauseLenis();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      resumeLenis();
    };
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Payment screenshot preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#F6F5F0] dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] rounded-[4px] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#E2DFD7] dark:border-[#2B2A27] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#141517] dark:text-[#F4F3EF]">
                  Payment Proof Screenshot
                </p>
                {caption && (
                  <p className="text-[11px] font-mono text-[#575652] dark:text-neutral-400 truncate mt-0.5 tabular-nums">
                    {caption}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close screenshot preview"
                className="w-8 h-8 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              data-lenis-prevent
              className="max-h-[75vh] overflow-auto bg-[#141517] flex items-center justify-center p-3"
            >
              <img
                src={src}
                alt={alt}
                className="max-w-full max-h-[70vh] object-contain rounded-[4px]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
