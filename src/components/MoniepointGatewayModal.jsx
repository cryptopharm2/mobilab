import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatNaira } from '../data/products.js';

export default function MoniepointGatewayModal({
  isOpen,
  session,
  onConfirmTransfer,
  onAutoVerified,
  onClose,
}) {
  const [copiedField, setCopiedField] = useState('');
  const [senderName, setSenderName] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkingNow, setCheckingNow] = useState(false);
  const [autoDetectedOrder, setAutoDetectedOrder] = useState(null);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);

  const checkPaymentStatus = useCallback(
    async (manual = false) => {
      if (!session?.reference || !session?.sessionToken) return;
      if (manual) {
        setCheckingNow(true);
        setError('');
      }
      try {
        const res = await fetch(
          `/api/orders/status/${encodeURIComponent(session.reference)}`,
          {
            headers: {
              Authorization: `Bearer ${session.sessionToken}`,
            },
          }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (data.verified && data.order) {
          setAutoDetectedOrder(data.order);
        } else if (manual && session.autoDetectEnabled) {
          setError(
            'Payment not yet reflected by bank network. If you just sent the transfer, wait a few seconds and it will update automatically.'
          );
        }
      } catch {
        // Ignore transient network errors during background polling
      } finally {
        if (manual) setCheckingNow(false);
      }
    },
    [session]
  );

  useEffect(() => {
    if (!isOpen || !session) return undefined;
    setSenderName(session.order?.customer?.fullName || '');
    setTransferReference('');
    setError('');
    setAutoDetectedOrder(null);
    setSecondsLeft(30 * 60);

    const countdownInterval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const statusPollInterval = window.setInterval(() => {
      checkPaymentStatus(false);
    }, 4000);

    return () => {
      window.clearInterval(countdownInterval);
      window.clearInterval(statusPollInterval);
    };
  }, [isOpen, session, checkPaymentStatus]);

  useEffect(() => {
    if (!autoDetectedOrder || !onAutoVerified) return undefined;
    const timer = window.setTimeout(() => {
      onAutoVerified(autoDetectedOrder);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [autoDetectedOrder, onAutoVerified]);

  if (!session) return null;

  const { bankDetails, order, reference, autoDetectEnabled } = session;
  const amount = order?.totalAmount ?? 0;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!senderName.trim() || senderName.trim().length < 2) {
      setError('Please enter the sender / account name you transferred from.');
      return;
    }

    setSubmitting(true);
    try {
      await onConfirmTransfer({
        senderName: senderName.trim(),
        transferReference: transferReference.trim(),
      });
    } catch (err) {
      setError(err?.message || 'Unable to submit transfer confirmation.');
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#17105E]/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="moniepoint-gateway-title"
            className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#351078]/15 overflow-hidden my-auto"
          >
            {/* Gateway Top Bar */}
            <div className="bg-gradient-to-r from-[#17105E] via-[#351078] to-[#D41486] px-6 py-5 text-white flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#F8DDF0]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {autoDetectEnabled
                      ? 'Monnify Live Transfer · Auto-Detect Active'
                      : 'Mobilab Direct Pay · Nigeria Bank Transfer'}
                  </span>
                </div>
                <h2 id="moniepoint-gateway-title" className="text-xl font-extrabold mt-1">
                  Pay {formatNaira(amount)}
                </h2>
                <p className="text-xs text-white/80 mt-0.5 truncate max-w-xs">
                  {order?.customer?.email}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-bold tabular-nums flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F8DDF0]" />
                  <span>
                    {mins}:{secs}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close payment gateway"
                  className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Auto-Detected Payment Confirmation State */}
              {autoDetectedOrder ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#17105E]">
                    Payment Detected &amp; Verified!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#17133F]/80">
                    Your transfer of <strong>{formatNaira(amount)}</strong> has been automatically
                    confirmed. Redirecting to your order receipt...
                  </p>
                </div>
              ) : (
                <>
                  {/* Real-time Gateway Detection Banner */}
                  {autoDetectEnabled ? (
                    <div className="rounded-2xl bg-[#F8DDF0]/45 border border-[#D41486]/30 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-[#17105E]">
                        <Loader2 className="w-4 h-4 text-[#D41486] animate-spin shrink-0" />
                        <span>
                          <strong>Listening live for transfer:</strong> Checkout will automatically
                          confirm once your bank transfer lands.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => checkPaymentStatus(true)}
                        disabled={checkingNow}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#351078]/15 text-[11px] font-bold text-[#17105E] hover:text-[#D41486] shrink-0 cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${checkingNow ? 'animate-spin' : ''}`} />
                        <span>Check</span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#FDF8FC] border border-[#351078]/15 px-4 py-3 flex items-start gap-2.5 text-xs text-[#17133F]/85 leading-relaxed">
                      <Info className="w-4 h-4 text-[#D41486] shrink-0 mt-0.5" />
                      <span>
                        Transfer the exact amount to the Moniepoint account below, then click{' '}
                        <strong className="text-[#17105E]">
                          &ldquo;I Have Made the Transfer&rdquo;
                        </strong>{' '}
                        to submit your payment for immediate dispatch verification.
                      </span>
                    </div>
                  )}

                  {/* Moniepoint Account Details Card */}
                  <div className="rounded-2xl bg-[#FDF8FC] border border-[#351078]/15 p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#351078]/10">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#17105E] text-white flex items-center justify-center">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-[11px] font-semibold text-[#17133F]/60 block">
                            Bank Name
                          </span>
                          <span className="text-sm font-extrabold text-[#17105E]">
                            {bankDetails?.bankName || 'Moniepoint'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#D41486]">
                        {autoDetectEnabled ? 'Dynamic Transfer Account' : 'Official MDNL Account'}
                      </span>
                    </div>

                    {/* Account Number */}
                    <div className="flex items-center justify-between gap-3 bg-white rounded-xl p-3.5 border border-[#351078]/12">
                      <div>
                        <span className="text-[11px] font-semibold text-[#17133F]/60 block">
                          Account Number
                        </span>
                        <span className="text-xl font-extrabold text-[#17105E] tracking-wider tabular-nums">
                          {bankDetails?.accountNumber || '5333764998'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy('account', bankDetails?.accountNumber || '5333764998')
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8DDF0] hover:bg-[#D41486] text-[#17105E] hover:text-white text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        {copiedField === 'account' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Account Name */}
                    <div className="flex items-center justify-between gap-3 px-1">
                      <div>
                        <span className="text-[11px] font-semibold text-[#17133F]/60 block">
                          Account Name
                        </span>
                        <span className="text-sm font-extrabold text-[#17105E]">
                          {bankDetails?.accountName || 'Mobile diagnostic nig ltd'}
                        </span>
                      </div>
                    </div>

                    {/* Amount & Narration Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="bg-white rounded-xl p-3 border border-[#351078]/10 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold text-[#17133F]/60 block">
                            Exact Amount
                          </span>
                          <span className="text-sm font-extrabold text-[#D41486] tabular-nums">
                            {formatNaira(amount)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('amount', amount)}
                          aria-label="Copy exact transfer amount"
                          className="text-xs font-bold text-[#351078] hover:text-[#D41486] cursor-pointer px-2 py-1"
                        >
                          {copiedField === 'amount' ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <div className="bg-white rounded-xl p-3 border border-[#351078]/10 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-[#17133F]/60 block">
                            Narration / Ref
                          </span>
                          <span className="text-xs font-extrabold text-[#17105E] truncate block tabular-nums">
                            {reference}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('ref', reference)}
                          aria-label="Copy payment narration reference"
                          className="text-xs font-bold text-[#351078] hover:text-[#D41486] cursor-pointer px-2 py-1 shrink-0"
                        >
                          {copiedField === 'ref' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Automated Mode Action vs Static Transfer Confirmation Form */}
                  {autoDetectEnabled ? (
                    <div className="space-y-3">
                      {error && (
                        <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                          {error}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => checkPaymentStatus(true)}
                        disabled={checkingNow}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] disabled:opacity-60 text-white text-sm font-extrabold transition-colors cursor-pointer mobilab-glow-pink"
                      >
                        <RefreshCw className={`w-4 h-4 ${checkingNow ? 'animate-spin' : ''}`} />
                        <span>
                          {checkingNow
                            ? 'Checking Bank Network...'
                            : 'I Have Sent the Money — Verify Now'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2.5 text-xs font-bold text-[#351078] hover:text-[#D41486] cursor-pointer"
                      >
                        Cancel &amp; Return to Checkout
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3.5">
                      <div>
                        <label
                          htmlFor="senderName"
                          className="block text-xs font-bold text-[#17105E] mb-1"
                        >
                          Sender / Account Name Used for Transfer *
                        </label>
                        <input
                          id="senderName"
                          type="text"
                          required
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Name on the bank account you paid from"
                          className="w-full rounded-xl border border-[#351078]/20 px-4 py-2.5 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="transferReference"
                          className="block text-xs font-bold text-[#17105E] mb-1"
                        >
                          Bank Transfer Session / Reference ID (Optional)
                        </label>
                        <input
                          id="transferReference"
                          type="text"
                          value={transferReference}
                          onChange={(e) => setTransferReference(e.target.value)}
                          placeholder="e.g. Receipt / Session ID from your bank app"
                          className="w-full rounded-xl border border-[#351078]/20 px-4 py-2.5 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                        />
                      </div>

                      {error && (
                        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-2.5">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] disabled:opacity-60 text-white text-sm font-extrabold transition-colors cursor-pointer mobilab-glow-pink"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {submitting ? 'Confirming Submission...' : 'I Have Made the Transfer'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onClose}
                        className="w-full py-2.5 text-xs font-bold text-[#351078] hover:text-[#D41486] cursor-pointer"
                      >
                        Cancel &amp; Return to Checkout
                      </button>
                    </form>
                  )}

                  <div className="flex items-center justify-center gap-2 text-[11px] text-[#17133F]/60 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#351078]" />
                    <span>
                      {autoDetectEnabled
                        ? 'Secured by Monnify instant bank-transfer verification.'
                        : 'Orders are verified against Moniepoint alerts prior to dispatch.'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
