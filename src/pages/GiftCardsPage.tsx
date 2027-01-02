import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Gift,
  ImageUp,
  Lock,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { PaymentIcon, PaymentMethodIcons, type PaymentBrand } from '../components/PaymentIcons';
import { PaymentScreenshotLightbox } from '../components/PaymentScreenshotLightbox';
import { EditorialDatePicker } from '../components/ui/EditorialDatePicker';
import {
  OFFICIAL_PAYMENT_ACCOUNTS,
  USD_TO_BDT_RATE,
} from '../services/paymentGatewayService';
import {
  addMonthsToISODate,
  formatEditorialDate,
  getLocalISODate,
  isExpired,
} from '../utils/dateUtils';

const STORAGE_KEY = 'intrega_gift_cards';
const MIN_AMOUNT_BDT = 10000;
const MAX_AMOUNT_BDT = 250000;
const MAX_MESSAGE_CHARS = 140;
const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const PRESET_DENOMINATIONS = [10000, 25000, 50000, 100000, 250000];

type CardEdition = 'obsidian' | 'alabaster';
type DeliveryTiming = 'immediate' | 'scheduled';
type GiftCardPaymentId = 'bkash' | 'nagad' | 'upay' | 'cards' | 'binance';

interface GiftCardPaymentOption {
  id: GiftCardPaymentId;
  label: string;
  brand: PaymentBrand;
  accountLabel: string;
  accountNumber: string;
  note: string;
}

const GIFT_CARD_PAYMENT_OPTIONS: GiftCardPaymentOption[] = [
  {
    id: 'bkash',
    label: 'bKash',
    brand: 'bkash',
    accountLabel: 'Official bKash Number',
    accountNumber:
      OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === 'bkash')?.number || '+8801785036880',
    note: 'Send Money / Payment',
  },
  {
    id: 'nagad',
    label: 'Nagad',
    brand: 'nagad',
    accountLabel: 'Official Nagad Number',
    accountNumber:
      OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === 'nagad')?.number || '01785036880',
    note: 'Send Money / Payment',
  },
  {
    id: 'upay',
    label: 'Upay',
    brand: 'upay',
    accountLabel: 'Official Upay Number',
    accountNumber:
      OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === 'upay')?.number || '01614218407',
    note: 'Send Money / Payment',
  },
  {
    id: 'cards',
    label: 'Cards (Visa / MC / Amex)',
    brand: 'visa',
    accountLabel: 'Intrega Settlement Desk',
    accountNumber: '+8801785036880',
    note: 'Card Invoice Reference',
  },
  {
    id: 'binance',
    label: 'Binance Pay',
    brand: 'binance',
    accountLabel: 'Official Binance Pay UID',
    accountNumber: '570428214',
    note: 'USDT Settlement',
  },
];

interface GiftCardRecord {
  id: string;
  serialCode: string;
  referenceId: string;
  status: 'PENDING_VERIFICATION' | 'CONFIRMED';
  isVerified: boolean;
  edition: CardEdition;
  amountBdt: number;
  remainingBalanceBdt: number;
  recipientName: string;
  recipientEmail: string;
  senderName: string;
  message: string;
  deliveryTiming: DeliveryTiming;
  scheduledDate?: string;
  validUntil?: string;
  paymentMethod: string;
  officialAccountNumber: string;
  senderNumber: string;
  submittedTxId: string;
  screenshotDataUrl: string;
  screenshotFileName: string;
  screenshotFileSize: number;
  createdAt: string;
}

function generatePlaceholderSerial(): string {
  const part1 = Math.floor(1000 + Math.random() * 9000);
  const part2 = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `IW-GC-${part1}-${part2}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadGiftCards(): GiftCardRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GiftCardRecord[]) : [];
  } catch {
    return [];
  }
}

function saveGiftCards(records: GiftCardRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const GiftCardsPage: React.FC = () => {
  // Builder state
  const [edition, setEdition] = useState<CardEdition>('obsidian');
  const [amountBdt, setAmountBdt] = useState<number>(25000);
  const [customAmountInput, setCustomAmountInput] = useState<string>('25000');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');
  const [deliveryTiming, setDeliveryTiming] = useState<DeliveryTiming>('immediate');
  const [scheduledDate, setScheduledDate] = useState(() => getLocalISODate(0));
  const [builderError, setBuilderError] = useState('');
  const [serialPreview] = useState<string>(() => generatePlaceholderSerial());

  // Step state: 'configure' | 'payment' | 'submitted'
  const [stage, setStage] = useState<'configure' | 'payment' | 'submitted'>('configure');

  // Payment proof state
  const [paymentId, setPaymentId] = useState<GiftCardPaymentId>('bkash');
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [senderNumber, setSenderNumber] = useState('');
  const [txIdInput, setTxIdInput] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [screenshotFileName, setScreenshotFileName] = useState('');
  const [screenshotFileSize, setScreenshotFileSize] = useState(0);
  const [fileError, setFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<GiftCardRecord | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; caption: string } | null>(null);

  // Balance checker state
  const [checkCode, setCheckCode] = useState('');
  const [balanceResult, setBalanceResult] = useState<
    | { found: false; query: string }
    | { found: true; record: GiftCardRecord }
    | null
  >(null);

  const selectedPayment = useMemo(
    () =>
      GIFT_CARD_PAYMENT_OPTIONS.find((p) => p.id === paymentId) ||
      GIFT_CARD_PAYMENT_OPTIONS[0],
    [paymentId]
  );

  const estimatedUsdt = useMemo(
    () => (amountBdt / USD_TO_BDT_RATE).toFixed(2),
    [amountBdt]
  );

  const isAmountValid = amountBdt >= MIN_AMOUNT_BDT && amountBdt <= MAX_AMOUNT_BDT;

  const handleSelectPreset = (value: number) => {
    setAmountBdt(value);
    setCustomAmountInput(String(value));
    if (builderError) setBuilderError('');
  };

  const handleCustomAmountChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^0-9]/g, '');
    setCustomAmountInput(digitsOnly);
    const parsed = Number(digitsOnly);
    setAmountBdt(Number.isFinite(parsed) ? parsed : 0);
    if (builderError) setBuilderError('');
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAmountValid) {
      setBuilderError(
        `Please enter a gift card value between BDT ${MIN_AMOUNT_BDT.toLocaleString()} and BDT ${MAX_AMOUNT_BDT.toLocaleString()}.`
      );
      return;
    }
    if (!recipientName.trim() || !recipientEmail.trim() || !senderName.trim()) {
      setBuilderError('Please enter recipient name, recipient email, and sender name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())) {
      setBuilderError('Please enter a valid recipient email address.');
      return;
    }
    if (deliveryTiming === 'scheduled' && !scheduledDate) {
      setBuilderError('Please choose a delivery date for scheduled sending.');
      return;
    }

    setBuilderError('');
    setStage('payment');
  };

  const handleCopyOfficialNumber = async () => {
    try {
      await navigator.clipboard.writeText(selectedPayment.accountNumber);
      setCopiedAccount(true);
      window.setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      setCopiedAccount(false);
    }
  };

  const processFile = (file: File | null | undefined) => {
    if (!file) return;
    setFileError('');

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setFileError('Please upload a PNG, JPG, or WebP payment screenshot.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('Maximum allowed screenshot size is 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotDataUrl(reader.result);
        setScreenshotFileName(file.name);
        setScreenshotFileSize(file.size);
      }
    };
    reader.onerror = () => setFileError('Could not read the uploaded image. Please try again.');
    reader.readAsDataURL(file);
  };

  const canSubmitProof =
    senderNumber.trim().length >= 6 &&
    txIdInput.trim().length >= 3 &&
    Boolean(screenshotDataUrl);

  const effectiveIssueDate =
    deliveryTiming === 'scheduled' && scheduledDate ? scheduledDate : getLocalISODate(0);
  const validUntilIso = addMonthsToISODate(effectiveIssueDate, 18);

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitProof) return;

    const record: GiftCardRecord = {
      id: `gc-${Date.now()}`,
      serialCode: serialPreview,
      referenceId: `IW-GC-REF-${Date.now().toString().slice(-6)}`,
      // Strictly locked until manual SMS / statement verification flips isVerified: true & CONFIRMED
      status: 'PENDING_VERIFICATION',
      isVerified: false,
      edition,
      amountBdt,
      remainingBalanceBdt: amountBdt,
      recipientName: recipientName.trim(),
      recipientEmail: recipientEmail.trim(),
      senderName: senderName.trim(),
      message: message.trim(),
      deliveryTiming,
      scheduledDate: deliveryTiming === 'scheduled' ? scheduledDate : undefined,
      validUntil: validUntilIso,
      paymentMethod: selectedPayment.label,
      officialAccountNumber: selectedPayment.accountNumber,
      senderNumber: senderNumber.trim(),
      submittedTxId: txIdInput.trim().toUpperCase(),
      screenshotDataUrl,
      screenshotFileName,
      screenshotFileSize,
      createdAt: new Date().toISOString(),
    };

    const existing = loadGiftCards();
    saveGiftCards([record, ...existing]);
    setSubmittedRecord(record);
    setStage('submitted');
  };

  const handleCheckBalance = (e: React.FormEvent) => {
    e.preventDefault();
    const query = checkCode.trim().toUpperCase();
    if (!query) return;
    const records = loadGiftCards();
    const match = records.find(
      (r) => r.serialCode.toUpperCase() === query || r.referenceId.toUpperCase() === query
    );
    if (match) {
      setBalanceResult({ found: true, record: match });
    } else {
      setBalanceResult({ found: false, query });
    }
  };

  const handleStartNew = () => {
    setStage('configure');
    setSubmittedRecord(null);
    setSenderNumber('');
    setTxIdInput('');
    setScreenshotDataUrl('');
    setScreenshotFileName('');
    setScreenshotFileSize(0);
    setFileError('');
  };

  const isObsidian = edition === 'obsidian';

  return (
    <div className="min-h-screen bg-[#F6F5F0] dark:bg-[#141413] pb-24">
      {/* Editorial Header */}
      <section className="border-b border-[#E2DFD7] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
            Digital Gifting &middot; Intrega Wings
          </p>
          <div className="mt-3 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#141517] dark:text-[#F4F3EF]">
                Gift Cards
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#575652] dark:text-neutral-400 max-w-2xl leading-relaxed">
                Give the gift of travel that lasts a lifetime. Redeemable across all Intrega Wings
                flights, domestic &amp; international hotel stays, and curated expeditions with
                18-month validity.
              </p>
            </div>
            <div className="shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] tabular-nums">
              <Gift className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
              <span>BDT 10,000 – 250,000</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split 2-Column Gift Card Builder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN — Live Editorial Card Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            {/* Edition Toggle */}
            <div className="inline-flex items-center p-1 rounded-[4px] bg-[#EAE8E1] dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27]">
              {(
                [
                  { id: 'obsidian', label: 'Obsidian Edition' },
                  { id: 'alabaster', label: 'Alabaster Edition' },
                ] as { id: CardEdition; label: string }[]
              ).map((item) => {
                const active = edition === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEdition(item.id)}
                    className={`relative px-3.5 py-2 rounded-[4px] text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-white dark:text-[#141517]'
                        : 'text-[#575652] dark:text-neutral-400 hover:text-[#141517] dark:hover:text-[#F4F3EF]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="gift-card-edition-pill"
                        transition={{ duration: 0.25, ease: EASE }}
                        className="absolute inset-0 rounded-[4px] bg-[#141517] dark:bg-[#F4F3EF]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Digital Card */}
            <div
              className={`relative aspect-[1.586/1] w-full rounded-[6px] p-6 sm:p-7 flex flex-col justify-between border transition-colors duration-300 overflow-hidden ${
                isObsidian
                  ? 'bg-[#141517] text-[#F4F3EF] border-[#2B2A27]'
                  : 'bg-[#F6F5F0] text-[#141517] border-[#D4D2CA]'
              }`}
            >
              {/* Subtle Architectural Hairline Framing */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-3 rounded-[4px] border ${
                  isObsidian ? 'border-white/10' : 'border-black/8'
                }`}
              />

              {/* Top Row */}
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] opacity-80">
                    Intrega Wings
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.2em] opacity-50 mt-0.5">
                    International Air Agency
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-[4px] text-[10px] font-medium border ${
                    isObsidian
                      ? 'border-white/20 text-[#F4F3EF]/90 bg-white/5'
                      : 'border-[#D4D2CA] text-[#0F2942] bg-white/80'
                  }`}
                >
                  18-Month Validity
                </span>
              </div>

              {/* Middle — Value & Personalization */}
              <div className="relative z-10 space-y-2.5 my-auto py-3">
                <p className="font-serif text-3xl sm:text-4xl font-medium tracking-tight tabular-nums">
                  BDT {isAmountValid ? amountBdt.toLocaleString() : '—'}
                </p>
                {(recipientName.trim() || senderName.trim()) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs opacity-85">
                    {recipientName.trim() && (
                      <span>
                        <span className="opacity-60">For:</span>{' '}
                        <strong className="font-medium">{recipientName.trim()}</strong>
                      </span>
                    )}
                    {senderName.trim() && (
                      <span>
                        <span className="opacity-60">From:</span>{' '}
                        <strong className="font-medium">{senderName.trim()}</strong>
                      </span>
                    )}
                  </div>
                )}
                {message.trim() && (
                  <p className="text-[11px] italic opacity-75 line-clamp-2 max-w-[90%]">
                    &ldquo;{message.trim()}&rdquo;
                  </p>
                )}
              </div>

              {/* Bottom Row — Valid Until & Serial */}
              <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-current/15">
                <span className="text-[10px] uppercase tracking-[0.14em] opacity-70 tabular-nums">
                  Valid until {formatEditorialDate(validUntilIso).shortDate}
                </span>
                <code className="text-[11px] font-mono tracking-wider tabular-nums opacity-85">
                  {stage === 'submitted' ? 'IW-GC-••••-••••' : serialPreview}
                </code>
              </div>
            </div>

            <p className="text-xs text-[#575652] dark:text-neutral-400 leading-relaxed">
              The live redeemable serial code is locked until payment is verified against our
              official SMS or settlement statement. Delivery happens immediately upon confirmation
              or on your chosen date.
            </p>
          </div>

          {/* RIGHT COLUMN — Configuration / Payment / Confirmation */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {stage === 'configure' && (
                <motion.form
                  key="configure"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE }}
                  onSubmit={handleProceedToPayment}
                  className="rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-8 space-y-7"
                >
                  <div className="border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-4">
                    <h2 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF]">
                      Configure Your Gift Card
                    </h2>
                    <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1">
                      Select an amount between BDT 10,000 and BDT 250,000 and personalize delivery.
                    </p>
                  </div>

                  {/* Denomination Selector */}
                  <div className="space-y-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#575652] dark:text-neutral-400">
                      1. Select Denomination (BDT)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {PRESET_DENOMINATIONS.map((val) => {
                        const selected = amountBdt === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleSelectPreset(val)}
                            className={`h-10 rounded-[4px] border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#141517] text-white border-[#141517] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#F4F3EF]'
                                : 'bg-[#F6F5F0] dark:bg-[#161615] border-[#E2DFD7] dark:border-[#2B2A27] text-[#141517] dark:text-[#F4F3EF] hover:border-[#0F2942] dark:hover:border-[#8FA8C2]'
                            }`}
                          >
                            BDT {val.toLocaleString()}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-1">
                      <label
                        htmlFor="gc-custom-amount"
                        className="block text-[11px] font-medium text-[#575652] dark:text-neutral-400 mb-1.5"
                      >
                        Or enter a custom amount (BDT 10,000 – 250,000)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#575652] dark:text-neutral-400">
                          BDT
                        </span>
                        <input
                          id="gc-custom-amount"
                          type="text"
                          inputMode="numeric"
                          value={customAmountInput}
                          onChange={(e) => handleCustomAmountChange(e.target.value)}
                          placeholder="25000"
                          className="w-full h-11 pl-12 pr-4 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-mono font-semibold text-[#141517] dark:text-[#F4F3EF] tabular-nums focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                        />
                      </div>
                      {!isAmountValid && customAmountInput.length > 0 && (
                        <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                          Amount must be strictly between BDT 10,000 and BDT 250,000.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Recipient Details */}
                  <div className="space-y-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#575652] dark:text-neutral-400">
                      2. Recipient &amp; Sender Details
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="gc-recipient-name"
                          className="block text-xs font-medium text-[#141517] dark:text-[#F4F3EF] mb-1.5"
                        >
                          Recipient Full Name *
                        </label>
                        <input
                          id="gc-recipient-name"
                          type="text"
                          required
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="e.g., Nafisa Rahman"
                          className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="gc-recipient-email"
                          className="block text-xs font-medium text-[#141517] dark:text-[#F4F3EF] mb-1.5"
                        >
                          Recipient Email *
                        </label>
                        <input
                          id="gc-recipient-email"
                          type="email"
                          required
                          value={recipientEmail}
                          onChange={(e) => setRecipientEmail(e.target.value)}
                          placeholder="recipient@example.com"
                          className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="gc-sender-name"
                        className="block text-xs font-medium text-[#141517] dark:text-[#F4F3EF] mb-1.5"
                      >
                        From (Sender Name) *
                      </label>
                      <input
                        id="gc-sender-name"
                        type="text"
                        required
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="gc-message"
                          className="block text-xs font-medium text-[#141517] dark:text-[#F4F3EF]"
                        >
                          Personal Gift Message (Optional)
                        </label>
                        <span className="text-[11px] font-mono text-[#575652] dark:text-neutral-400 tabular-nums">
                          {message.length}/{MAX_MESSAGE_CHARS}
                        </span>
                      </div>
                      <textarea
                        id="gc-message"
                        rows={3}
                        maxLength={MAX_MESSAGE_CHARS}
                        value={message}
                        onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE_CHARS))}
                        placeholder="Wishing you safe skies and unforgettable journeys."
                        className="w-full px-3.5 py-2.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141517] dark:text-[#F4F3EF] focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] resize-none"
                      />
                    </div>
                  </div>

                  {/* Delivery Timing */}
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#575652] dark:text-neutral-400">
                      3. Delivery Timing
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDeliveryTiming('immediate')}
                        className={`h-11 px-4 rounded-[4px] border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          deliveryTiming === 'immediate'
                            ? 'bg-[#141517] text-white border-[#141517] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#F4F3EF]'
                            : 'bg-[#F6F5F0] dark:bg-[#161615] border-[#E2DFD7] dark:border-[#2B2A27] text-[#141517] dark:text-[#F4F3EF] hover:border-[#0F2942]'
                        }`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        Send Immediately
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryTiming('scheduled')}
                        className={`h-11 px-4 rounded-[4px] border text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          deliveryTiming === 'scheduled'
                            ? 'bg-[#141517] text-white border-[#141517] dark:bg-[#F4F3EF] dark:text-[#141517] dark:border-[#F4F3EF]'
                            : 'bg-[#F6F5F0] dark:bg-[#161615] border-[#E2DFD7] dark:border-[#2B2A27] text-[#141517] dark:text-[#F4F3EF] hover:border-[#0F2942]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        Schedule for Date
                      </button>
                    </div>

                    {deliveryTiming === 'scheduled' && (
                      <div className="pt-1">
                        <EditorialDatePicker
                          id="gc-scheduled-date"
                          label="Select Delivery Date"
                          required
                          value={scheduledDate}
                          minDate={getLocalISODate(0)}
                          showWeekday
                          onChange={setScheduledDate}
                        />
                        <p className="mt-1.5 text-[11px] text-[#575652] dark:text-neutral-400 tabular-nums">
                          Valid until <strong>{formatEditorialDate(validUntilIso).fullDate}</strong> (18 months from delivery)
                        </p>
                      </div>
                    )}
                  </div>

                  {builderError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {builderError}
                    </p>
                  )}

                  <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                        Total Payable
                      </p>
                      <p className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                        BDT {isAmountValid ? amountBdt.toLocaleString() : '—'}
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="h-11 px-6 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
                    >
                      <span>Proceed to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.form>
              )}

              {stage === 'payment' && (
                <motion.form
                  key="payment"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE }}
                  onSubmit={handleSubmitProof}
                  className="rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-8 space-y-6"
                >
                  <div className="border-b border-[#E2DFD7] dark:border-[#2B2A27] pb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2942] dark:text-[#8FA8C2]">
                        Step 2 · Manual Payment Verification
                      </p>
                      <h2 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-0.5">
                        Complete Payment Proof
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStage('configure')}
                      className="h-9 px-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Edit Card
                    </button>
                  </div>

                  {/* Accepted Payment Icons Strip */}
                  <div className="p-3 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#E2DFD7] dark:border-[#2B2A27]">
                    <PaymentMethodIcons label="Accepted Methods" />
                  </div>

                  {/* Method Selector */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {GIFT_CARD_PAYMENT_OPTIONS.map((opt) => {
                      const active = paymentId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPaymentId(opt.id);
                            setCopiedAccount(false);
                          }}
                          className={`p-2.5 rounded-[4px] border text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? 'border-[#141517] dark:border-[#F4F3EF] bg-[#F6F5F0] dark:bg-[#161615]'
                              : 'border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#A8A59C] dark:hover:border-neutral-500'
                          }`}
                        >
                          <PaymentIcon brand={opt.brand} />
                          <span className="text-[11px] font-semibold text-[#141517] dark:text-[#F4F3EF] leading-tight">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Official Number + Copy + Amount */}
                  <div className="p-4 sm:p-5 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#E2DFD7] dark:border-[#2B2A27] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#575652] dark:text-neutral-400">
                          {selectedPayment.accountLabel} &middot; {selectedPayment.note}
                        </p>
                        <code className="block mt-1 font-mono text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                          {selectedPayment.accountNumber}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyOfficialNumber}
                        className="h-9 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-semibold text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedAccount ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Number
                          </>
                        )}
                      </button>
                    </div>
                    <div className="pt-3 border-t border-[#E2DFD7] dark:border-[#2B2A27] flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="text-[#575652] dark:text-neutral-400">
                        Send the exact amount above, then enter your TxID and upload the screenshot.
                      </span>
                      <span className="font-mono font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                        {paymentId === 'binance'
                          ? `${estimatedUsdt} USDT (≈ BDT ${amountBdt.toLocaleString()})`
                          : `BDT ${amountBdt.toLocaleString()}`}
                      </span>
                    </div>
                  </div>

                  {/* Sender Number & TxID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="gc-pay-sender"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5"
                      >
                        Sender Number / Account *
                      </label>
                      <input
                        id="gc-pay-sender"
                        type="text"
                        required
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        placeholder={paymentId === 'binance' ? 'Binance Pay ID / Email' : '01XXXXXXXXX'}
                        className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-mono text-[#141517] dark:text-[#F4F3EF] tabular-nums focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gc-pay-txid"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5"
                      >
                        Transaction ID (TxID) *
                      </label>
                      <input
                        id="gc-pay-txid"
                        type="text"
                        required
                        value={txIdInput}
                        onChange={(e) => setTxIdInput(e.target.value.toUpperCase())}
                        placeholder="e.g., BKS7A94X2M"
                        className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-mono uppercase text-[#141517] dark:text-[#F4F3EF] placeholder:normal-case tabular-nums focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                      />
                    </div>
                  </div>

                  {/* Screenshot Upload */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5">
                      Payment Screenshot *
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        processFile(e.target.files?.[0]);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="hidden"
                    />
                    {!screenshotDataUrl ? (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          processFile(e.dataTransfer.files?.[0]);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        className={`p-6 rounded-[4px] border border-dashed text-center cursor-pointer transition-colors ${
                          isDragging
                            ? 'border-[#141517] dark:border-[#F4F3EF] bg-[#EAE8E1] dark:bg-[#272724]'
                            : 'border-[#C8C4B9] dark:border-[#3A3934] bg-[#F6F5F0] dark:bg-[#161615] hover:border-[#0F2942] dark:hover:border-[#8FA8C2]'
                        }`}
                      >
                        <ImageUp className="w-5 h-5 mx-auto mb-2 text-[#141517] dark:text-[#F4F3EF]" />
                        <p className="text-xs font-medium text-[#141517] dark:text-[#F4F3EF]">
                          Drag &amp; drop screenshot here, or{' '}
                          <span className="underline underline-offset-2">browse file</span>
                        </p>
                        <p className="text-[11px] text-[#575652] dark:text-neutral-400 mt-1">
                          PNG, JPG, or WebP &middot; Max 5MB
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#161615] flex flex-col sm:flex-row sm:items-center gap-4">
                        <img
                          src={screenshotDataUrl}
                          alt="Payment proof thumbnail"
                          className="w-20 h-20 object-cover rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#141517] dark:text-[#F4F3EF] truncate">
                            {screenshotFileName}
                          </p>
                          <p className="text-[11px] text-[#575652] dark:text-neutral-400 tabular-nums mt-0.5">
                            {formatFileSize(screenshotFileSize)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="h-9 px-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScreenshotDataUrl('');
                              setScreenshotFileName('');
                              setScreenshotFileSize(0);
                            }}
                            className="h-9 px-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-red-600 dark:text-red-400 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                    {fileError && (
                      <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {fileError}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                    <p className="text-[11px] text-[#575652] dark:text-neutral-400 inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      Redeemable code stays locked until verified.
                    </p>
                    <button
                      type="submit"
                      disabled={!canSubmitProof}
                      className="h-11 px-6 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <span>Submit Payment Proof</span>
                    </button>
                  </div>
                </motion.form>
              )}

              {stage === 'submitted' && submittedRecord && (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.26, ease: EASE }}
                  className="rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-8 space-y-6"
                >
                  <div className="flex items-start gap-3 pb-4 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
                    <div className="w-10 h-10 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#D4D2CA] dark:border-[#32322E] flex items-center justify-center text-[#0F2942] dark:text-[#8FA8C2] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-[#EAE8E1] dark:bg-[#272724] text-[#0F2942] dark:text-[#C2D1E0]">
                        STATUS: PENDING_VERIFICATION
                      </span>
                      <h2 className="font-serif text-2xl font-medium text-[#141517] dark:text-[#F4F3EF] mt-1">
                        Proof Submitted — Under Manual Verification
                      </h2>
                      <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1">
                        Your digital gift card order is logged. The redeemable code stays locked
                        until our team verifies your payment against our SMS / statement.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#E2DFD7] dark:border-[#2B2A27] text-xs">
                    <div>
                      <p className="text-[#575652] dark:text-neutral-400">Reference ID</p>
                      <p className="font-mono font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 tabular-nums">
                        {submittedRecord.referenceId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#575652] dark:text-neutral-400">Submitted TxID</p>
                      <p className="font-mono font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 tabular-nums truncate">
                        {submittedRecord.submittedTxId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#575652] dark:text-neutral-400">Card Value</p>
                      <p className="font-mono font-bold text-[#141517] dark:text-[#F4F3EF] mt-0.5 tabular-nums">
                        BDT {submittedRecord.amountBdt.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-[4px] border border-[#E2DFD7] dark:border-[#2B2A27]">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxSrc({
                          src: submittedRecord.screenshotDataUrl,
                          caption: `${submittedRecord.paymentMethod} · TxID: ${submittedRecord.submittedTxId}`,
                        })
                      }
                      className="w-24 h-24 rounded-[4px] overflow-hidden border border-[#D4D2CA] dark:border-[#32322E] bg-white shrink-0 cursor-pointer"
                    >
                      <img
                        src={submittedRecord.screenshotDataUrl}
                        alt="Uploaded gift card payment screenshot"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-[#141517] dark:text-[#F4F3EF]">
                        Recipient: {submittedRecord.recipientName} ({submittedRecord.recipientEmail})
                      </p>
                      <p className="text-[#575652] dark:text-neutral-400">
                        Paid via {submittedRecord.paymentMethod} ({submittedRecord.officialAccountNumber})
                      </p>
                      <p className="text-[#575652] dark:text-neutral-400 font-mono tabular-nums">
                        Sender: {submittedRecord.senderNumber}
                      </p>
                      <p className="text-[11px] text-[#575652] dark:text-neutral-400">
                        Click the thumbnail to preview the uploaded payment screenshot.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#EAE8E1] dark:bg-[#272724] text-[10px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-300">
                      <Lock className="w-3 h-3" />
                      Code Locked Until Verified
                    </span>
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="h-10 px-5 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white text-xs font-medium cursor-pointer"
                    >
                      Configure Another Gift Card
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Balance Checker & How Redemption Works Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-12 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* How Redemption Works */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              How Redemption Works
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  step: '01 · Purchase & Verify',
                  body: 'Select a value from BDT 10,000 to 250,000 and submit your manual payment proof for verification.',
                },
                {
                  step: '02 · Digital Delivery',
                  body: 'Once verified, the unique card code is unlocked and dispatched instantly or on your scheduled date.',
                },
                {
                  step: '03 · Redeem Anywhere',
                  body: 'Apply your balance across international flights, hotels, and curated Intrega Wings expeditions.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] space-y-2"
                >
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2]">
                    {item.step}
                  </p>
                  <p className="text-xs text-[#575652] dark:text-neutral-400 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#575652] dark:text-neutral-400 leading-relaxed">
              Terms: Intrega Wings Gift Cards carry an <strong>18-month validity</strong> from the
              date of verification across all flights, domestic and international hotel bookings,
              and curated expeditions. Gift cards are non-refundable and redeemable partially across
              multiple itineraries until the balance reaches zero.
            </p>
          </div>

          {/* Balance Checker */}
          <div className="lg:col-span-5 p-6 rounded-[4px] bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0F2942] dark:text-[#8FA8C2]">
                Check Gift Card Balance
              </p>
              <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1">
                Enter your card serial or order reference ID to inspect verification status and
                remaining balance.
              </p>
            </div>
            <form onSubmit={handleCheckBalance} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#575652] dark:text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={checkCode}
                  onChange={(e) => setCheckCode(e.target.value.toUpperCase())}
                  placeholder="IW-GC-..."
                  className="w-full h-11 pl-9 pr-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141413] text-sm font-mono uppercase text-[#141517] dark:text-[#F4F3EF] placeholder:normal-case focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-5 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
              >
                Check
              </button>
            </form>

            {balanceResult && (
              <div className="p-3.5 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#E2DFD7] dark:border-[#2B2A27] text-xs space-y-1">
                {balanceResult.found ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#141517] dark:text-[#F4F3EF]">
                        {balanceResult.record.referenceId}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-[#EAE8E1] dark:bg-[#272724] text-[#0F2942] dark:text-[#C2D1E0]">
                        {balanceResult.record.status}
                      </span>
                    </div>
                    <p className="text-[#575652] dark:text-neutral-400 tabular-nums">
                      Value: <strong>BDT {balanceResult.record.amountBdt.toLocaleString()}</strong>
                      {balanceResult.record.status === 'PENDING_VERIFICATION'
                        ? ' (Code locked pending manual verification)'
                        : ` · Remaining: BDT ${balanceResult.record.remainingBalanceBdt.toLocaleString()}`}
                    </p>
                    {balanceResult.record.validUntil && (
                      <p
                        className={`tabular-nums ${
                          isExpired(balanceResult.record.validUntil)
                            ? 'text-red-600 dark:text-red-400 font-medium'
                            : 'text-[#575652] dark:text-neutral-400'
                        }`}
                      >
                        {isExpired(balanceResult.record.validUntil) ? 'Expired on ' : 'Valid until '}
                        <strong>{formatEditorialDate(balanceResult.record.validUntil).shortDate}</strong>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-[#575652] dark:text-neutral-400">
                    No gift card found matching <code className="font-mono">{balanceResult.query}</code>.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <PaymentScreenshotLightbox
        src={lightboxSrc?.src || null}
        caption={lightboxSrc?.caption}
        onClose={() => setLightboxSrc(null)}
      />
    </div>
  );
};
