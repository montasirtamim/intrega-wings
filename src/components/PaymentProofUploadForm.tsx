import React, { useRef, useState } from 'react';
import { Check, Copy, ImageUp, Trash2, Upload } from 'lucide-react';
import {
  OFFICIAL_PAYMENT_ACCOUNTS,
  type OfficialPaymentAccount,
} from '../services/paymentGatewayService';

const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export interface PaymentProofPayload {
  senderNumber: string;
  submittedTxId: string;
  screenshotDataUrl: string;
  screenshotFileName: string;
  screenshotFileSize: number;
  paymentMethodLabel: string;
  officialAccountNumber: string;
}

interface PaymentProofUploadFormProps {
  /** Expected BDT amount to display with tabular-nums */
  expectedBdtAmount: number;
  /** Optional channel id ('bkash' | 'nagad' | 'upay') to preselect official account */
  selectedChannel?: string;
  /** Optional reference TxID to compare case-insensitively (for existing pending bookings) */
  expectedTxId?: string;
  /** Initial sender mobile number (e.g., from user profile / passenger info) */
  initialSenderNumber?: string;
  /** Initial TxID value */
  initialTxId?: string;
  /** Show official account cards inside this panel (set false if already shown right above) */
  showOfficialAccounts?: boolean;
  /** Label for secondary back button (optional) */
  backLabel?: string;
  onBack?: () => void;
  onSubmit: (payload: PaymentProofPayload) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PaymentProofUploadForm: React.FC<PaymentProofUploadFormProps> = ({
  expectedBdtAmount,
  selectedChannel,
  expectedTxId,
  initialSenderNumber = '',
  initialTxId = '',
  showOfficialAccounts = true,
  backLabel,
  onBack,
  onSubmit,
}) => {
  const initialAccount =
    OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === selectedChannel?.toLowerCase()) ||
    OFFICIAL_PAYMENT_ACCOUNTS[0];

  const [selectedAccountId, setSelectedAccountId] = useState<OfficialPaymentAccount['id']>(
    initialAccount.id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [senderNumber, setSenderNumber] = useState(initialSenderNumber);
  const [txId, setTxId] = useState(initialTxId);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string>('');
  const [screenshotFileName, setScreenshotFileName] = useState<string>('');
  const [screenshotFileSize, setScreenshotFileSize] = useState<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState('');
  const [txError, setTxError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeAccount =
    OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === (selectedChannel?.toLowerCase() || selectedAccountId)) ||
    OFFICIAL_PAYMENT_ACCOUNTS.find((a) => a.id === selectedAccountId) ||
    OFFICIAL_PAYMENT_ACCOUNTS[0];

  const handleCopyNumber = async (account: OfficialPaymentAccount) => {
    try {
      await navigator.clipboard.writeText(account.number);
      setCopiedId(account.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === account.id ? null : prev));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const processFile = (file: File | null | undefined) => {
    if (!file) return;
    setFileError('');

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setFileError('Unsupported file format. Please upload a PNG, JPG, or WebP screenshot.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError('File is too large. Maximum allowed screenshot size is 5MB.');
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
    reader.onerror = () => {
      setFileError('Could not read the selected image file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setScreenshotDataUrl('');
    setScreenshotFileName('');
    setScreenshotFileSize(0);
    setFileError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const canSubmit =
    senderNumber.trim().length >= 6 &&
    txId.trim().length >= 3 &&
    Boolean(screenshotDataUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTxError('');

    const cleanedSender = senderNumber.trim();
    const cleanedTx = txId.trim().toUpperCase();

    if (expectedTxId && expectedTxId.trim().length > 0) {
      if (cleanedTx.toLowerCase() !== expectedTxId.trim().toLowerCase()) {
        setTxError(
          'Transaction ID does not match. Please double-check your payment SMS/screenshot.'
        );
        return;
      }
    }

    if (!cleanedSender || !cleanedTx || !screenshotDataUrl) return;

    onSubmit({
      senderNumber: cleanedSender,
      submittedTxId: cleanedTx,
      screenshotDataUrl,
      screenshotFileName,
      screenshotFileSize,
      paymentMethodLabel: activeAccount.label,
      officialAccountNumber: activeAccount.number,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {showOfficialAccounts && (
        <div className="p-4 sm:p-5 rounded-[4px] bg-[#F6F5F0] dark:bg-[#161615] border border-[#E2DFD7] dark:border-[#2B2A27] space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E2DFD7] dark:border-[#2B2A27]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0F2942] dark:text-[#8FA8C2]">
                Official Send Money / Payment Accounts
              </p>
              <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1">
                Send the exact amount to the official number above, then enter your Transaction ID
                (TxID) and upload the payment screenshot below.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                Expected Amount
              </p>
              <p className="font-mono text-lg font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums">
                BDT {expectedBdtAmount.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {OFFICIAL_PAYMENT_ACCOUNTS.map((account) => {
              const isSelected = activeAccount.id === account.id;
              const isCopied = copiedId === account.id;
              return (
                <div
                  key={account.id}
                  onClick={() => setSelectedAccountId(account.id)}
                  className={`p-3 rounded-[4px] border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-[#141517] dark:border-[#F4F3EF] bg-white dark:bg-[#1C1C1A]'
                      : 'border-[#E2DFD7] dark:border-[#2B2A27] bg-white/70 dark:bg-[#1C1C1A]/60 hover:border-[#A8A59C] dark:hover:border-neutral-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#141517] dark:text-[#F4F3EF]">
                      {account.label}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-[#575652] dark:text-neutral-400">
                      {account.note}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="text-xs font-mono font-bold text-[#141517] dark:text-[#F4F3EF] tabular-nums truncate">
                      {account.number}
                    </code>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyNumber(account);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#141517] text-[10px] font-semibold uppercase tracking-wider text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied!</span>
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
              );
            })}
          </div>
        </div>
      )}

      {/* Sender Number + TxID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="proof-sender-number"
            className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5"
          >
            Sender Mobile Number *
          </label>
          <input
            id="proof-sender-number"
            type="tel"
            required
            value={senderNumber}
            onChange={(e) => setSenderNumber(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-sm font-mono text-[#141517] dark:text-[#F4F3EF] placeholder:text-neutral-400 focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] tabular-nums"
          />
        </div>

        <div>
          <label
            htmlFor="proof-txid-input"
            className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5"
          >
            Transaction ID (TxID) *
          </label>
          <input
            id="proof-txid-input"
            type="text"
            required
            value={txId}
            onChange={(e) => {
              setTxId(e.target.value.toUpperCase());
              if (txError) setTxError('');
            }}
            placeholder="e.g., BKS7A94X2M"
            className="w-full h-11 px-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-sm font-mono uppercase text-[#141517] dark:text-[#F4F3EF] placeholder:text-neutral-400 placeholder:normal-case focus:outline-none focus:border-[#0F2942] dark:focus:border-[#8FA8C2] tabular-nums"
          />
          {txError && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {txError}
            </p>
          )}
        </div>
      </div>

      {/* Drag & Drop Screenshot Upload */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#575652] dark:text-neutral-400 mb-1.5">
          Payment Screenshot *
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
          id="proof-screenshot-input"
        />

        {!screenshotDataUrl ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`p-6 rounded-[4px] border border-dashed transition-colors text-center cursor-pointer ${
              isDragging
                ? 'border-[#141517] dark:border-[#F4F3EF] bg-[#EAE8E1] dark:bg-[#272724]'
                : 'border-[#C8C4B9] dark:border-[#3A3934] bg-[#F6F5F0] dark:bg-[#161615] hover:border-[#0F2942] dark:hover:border-[#8FA8C2]'
            }`}
          >
            <div className="w-10 h-10 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-[#141517] dark:text-[#F4F3EF] flex items-center justify-center mx-auto mb-3">
              <ImageUp className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-[#141517] dark:text-[#F4F3EF]">
              Drag &amp; drop payment screenshot here, or{' '}
              <span className="underline underline-offset-2">browse file</span>
            </p>
            <p className="text-xs text-[#575652] dark:text-neutral-400 mt-1">
              Accepted formats: PNG, JPG, WebP &middot; Max size 5MB
            </p>
          </div>
        ) : (
          <div className="p-3.5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-[#F6F5F0] dark:bg-[#161615] flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={screenshotDataUrl}
              alt="Uploaded payment screenshot preview"
              className="w-24 h-24 object-cover rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-sm font-medium text-[#141517] dark:text-[#F4F3EF] truncate">
                {screenshotFileName}
              </p>
              <p className="text-xs text-[#575652] dark:text-neutral-400 tabular-nums">
                {formatFileSize(screenshotFileSize)} &middot; Ready for verification
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="h-9 px-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] bg-white dark:bg-[#1C1C1A] text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-5 rounded-[4px] border border-[#D4D2CA] dark:border-[#32322E] text-sm font-medium text-[#141517] dark:text-[#F4F3EF] hover:bg-[#EAE8E1] dark:hover:bg-[#272724] transition-colors cursor-pointer"
          >
            {backLabel || '← Back'}
          </button>
        ) : (
          <span />
        )}

        <button
          id="submit-payment-proof-btn"
          type="submit"
          disabled={!canSubmit}
          className="h-11 px-6 rounded-[4px] bg-[#141517] text-white hover:bg-[#27292D] hover:text-white dark:bg-[#F4F3EF] dark:text-[#141517] dark:hover:bg-white dark:hover:text-[#141517] text-sm font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <span>Submit Payment Proof</span>
        </button>
      </div>
    </form>
  );
};
