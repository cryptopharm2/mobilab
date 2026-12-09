import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import MoniepointGatewayModal from '../components/MoniepointGatewayModal.jsx';
import { useCart } from '../context/CartContext.jsx';
import {
  BANK_TRANSFER_DETAILS,
  NIGERIAN_STATES,
  PRICING_CONFIG,
  formatNaira,
} from '../data/products.js';

export default function CheckoutPage() {
  const { items, subtotal, shippingFee, total, hasUnpricedItems, clearCart, recordOrder } =
    useCart();
  const navigate = useNavigate();

  const [paymentConfig, setPaymentConfig] = useState({
    bankTransfer: { enabled: true, ...BANK_TRANSFER_DETAILS },
    monnifyConfigured: false,
    autoDetectBankTransfer: false,
    paystackConfigured: false,
    flutterwaveConfigured: false,
    priceConfigured: true,
  });

  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [gatewaySession, setGatewaySession] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    state: 'Lagos',
    city: '',
    instructions: '',
  });

  useEffect(() => {
    fetch('/api/config/payment')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setPaymentConfig(data);
      })
      .catch(() => {
        // Keep safe default configuration
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildDirectBankSession = () => {
    const reference = `MLB-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;

    const orderItems = items.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }));

    return {
      mode: 'bank_transfer',
      gateway: 'bank_transfer',
      autoDetectEnabled: false,
      localFallback: true,
      reference,
      bankDetails: BANK_TRANSFER_DETAILS,
      order: {
        reference,
        mode: 'bank_transfer',
        paymentStatus: 'awaiting_transfer',
        gateway: 'Moniepoint Bank Transfer',
        isAutomatedGateway: false,
        createdAt: new Date().toISOString(),
        customer: { ...form },
        items: orderItems,
        subtotal,
        shippingFee: shippingFee ?? 0,
        totalAmount: total,
        bankDetails: BANK_TRANSFER_DETAILS,
      },
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Please add a diagnostic kit before checking out.');
      return;
    }

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setErrorMessage('Please provide your full name.');
      return;
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      setErrorMessage('Please provide a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }
    if (!form.address.trim() || !form.state.trim() || !form.city.trim()) {
      setErrorMessage('Please complete your delivery address, state, and city.');
      return;
    }

    setSubmitting(true);

    const requestPayload = JSON.stringify({
      customer: form,
      items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
      paymentMethod,
    });

    const attemptCreateSession = async () => {
      const res = await fetch('/api/orders/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestPayload,
      });
      const rawText = await res.text();
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : null;
      } catch {
        parsed = null;
      }
      return { res, parsed };
    };

    try {
      let attempt;
      try {
        attempt = await attemptCreateSession();
        if (attempt.res.status >= 502 && attempt.res.status <= 504) {
          await new Promise((resolve) => window.setTimeout(resolve, 450));
          attempt = await attemptCreateSession();
        }
      } catch {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        attempt = await attemptCreateSession();
      }

      const { res: sessionRes, parsed: sessionData } = attempt;

      if (!sessionRes.ok) {
        if (sessionData?.error) {
          setErrorMessage(sessionData.error);
          setSubmitting(false);
          return;
        }
        // Static hosts (e.g. Netlify without backend API) return 404/405 HTML for /api/*
        if (paymentMethod === 'bank_transfer' && (sessionRes.status === 404 || sessionRes.status === 405 || !sessionData)) {
          setGatewaySession(buildDirectBankSession());
          setSubmitting(false);
          return;
        }
        setErrorMessage(`Checkout service returned HTTP ${sessionRes.status}. Please refresh and try again.`);
        setSubmitting(false);
        return;
      }

      if (sessionData?.mode === 'bank_transfer') {
        setGatewaySession(sessionData);
        setSubmitting(false);
        return;
      }

      if (sessionData?.mode === 'live' && sessionData.authorizationUrl) {
        window.location.assign(sessionData.authorizationUrl);
        return;
      }

      if (paymentMethod === 'bank_transfer') {
        setGatewaySession(buildDirectBankSession());
        setSubmitting(false);
        return;
      }

      setErrorMessage('Unable to launch payment gateway. Please try again.');
      setSubmitting(false);
    } catch {
      if (paymentMethod === 'bank_transfer') {
        setGatewaySession(buildDirectBankSession());
        setSubmitting(false);
        return;
      }
      setErrorMessage('Unable to reach the payment server. Please check your connection or pay with Moniepoint Bank Transfer.');
      setSubmitting(false);
    }
  };

  const handleConfirmBankTransfer = async ({ senderName, transferReference }) => {
    if (!gatewaySession) return;

    if (gatewaySession.localFallback) {
      const completedOrder = {
        ...gatewaySession.order,
        paymentStatus: 'transfer_submitted',
        transferSubmission: {
          senderName,
          transferReference: transferReference || 'Not provided',
          submittedAt: new Date().toISOString(),
        },
      };
      setGatewaySession(null);
      recordOrder(completedOrder);
      clearCart();
      navigate(`/order-success?reference=${encodeURIComponent(completedOrder.reference)}`, {
        state: { order: completedOrder },
      });
      return;
    }

    const verifyRes = await fetch('/api/orders/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference: gatewaySession.reference,
        gateway: 'bank_transfer',
        sessionToken: gatewaySession.sessionToken,
        senderName,
        transferReference,
      }),
    });
    const rawVerify = await verifyRes.text();
    let verifyData = null;
    try {
      verifyData = rawVerify ? JSON.parse(rawVerify) : null;
    } catch {
      verifyData = null;
    }

    if (!verifyRes.ok || !verifyData?.verified) {
      if (verifyRes.status === 404 || verifyRes.status === 405) {
        const completedOrder = {
          ...gatewaySession.order,
          paymentStatus: 'transfer_submitted',
          transferSubmission: {
            senderName,
            transferReference: transferReference || 'Not provided',
            submittedAt: new Date().toISOString(),
          },
        };
        setGatewaySession(null);
        recordOrder(completedOrder);
        clearCart();
        navigate(`/order-success?reference=${encodeURIComponent(completedOrder.reference)}`, {
          state: { order: completedOrder },
        });
        return;
      }
      throw new Error(verifyData?.error || 'Could not submit bank transfer confirmation.');
    }

    setGatewaySession(null);
    recordOrder(verifyData.order);
    clearCart();
    navigate(`/order-success?reference=${encodeURIComponent(verifyData.order.reference)}`, {
      state: { order: verifyData.order },
    });
  };

  const handleAutoVerifiedTransfer = (verifiedOrder) => {
    setGatewaySession(null);
    recordOrder(verifiedOrder);
    clearCart();
    navigate(`/order-success?reference=${encodeURIComponent(verifiedOrder.reference)}`, {
      state: { order: verifiedOrder },
    });
  };

  if (items.length === 0) {
    return (
      <PageTransition>
        <section className="py-20 px-4 text-center max-w-lg mx-auto">
          <h1 className="text-2xl font-extrabold text-[#17105E]">Your Cart is Empty</h1>
          <p className="text-sm text-[#17133F]/75 mt-2">
            Add the HPV E6/E7 OncoProtein Rapid Test to your cart to proceed to checkout.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 mt-6 px-7 py-3.5 rounded-full bg-[#D41486] text-white text-sm font-bold"
          >
            <span>Go to Shop</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
            Discreet Nigerian Delivery
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
            Checkout
          </h1>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
          >
            {/* Customer & Delivery Details */}
            <div className="lg:col-span-7 space-y-8">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#351078]/12 mobilab-soft-shadow space-y-5">
                <h2 className="text-xl font-extrabold text-[#17105E]">Delivery Information</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="fullName" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      Customer Full Name *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="e.g. Amina Bello"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="e.g. 0803 000 0000"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      Delivery Address *
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      required
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Street address, apartment, or landmark"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      State *
                    </label>
                    <select
                      id="state"
                      name="state"
                      required
                      value={form.state}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] bg-white focus:outline-none focus:border-[#D41486]"
                    >
                      {NIGERIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      City *
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      required
                      value={form.city}
                      onChange={handleChange}
                      placeholder="e.g. Ikeja, Wuse, Port Harcourt"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="instructions"
                      className="block text-xs font-bold text-[#17105E] mb-1.5"
                    >
                      Additional Delivery Instructions (Optional)
                    </label>
                    <textarea
                      id="instructions"
                      name="instructions"
                      rows={3}
                      value={form.instructions}
                      onChange={handleChange}
                      placeholder="Discreet drop-off notes, preferred delivery hours, etc."
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm text-[#17133F] focus:outline-none focus:border-[#D41486]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#351078]/12 mobilab-soft-shadow space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-[#17105E]">
                    Payment Gateway (Nigeria)
                  </h2>
                  <Lock className="w-4 h-4 text-[#351078]" />
                </div>

                {/* Primary Moniepoint Bank Transfer Card */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`w-full p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#D41486] bg-[#F8DDF0]/40'
                      : 'border-[#351078]/15 hover:border-[#351078]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#17105E] text-white flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-extrabold text-base text-[#17105E] block">
                          Moniepoint Bank Transfer (Direct Pay)
                        </span>
                        <span className="text-xs font-semibold text-[#D41486]">
                          {paymentConfig.autoDetectBankTransfer
                            ? 'Live Auto-Detection Active · Instant Confirmation via Monnify'
                            : 'Official Nigerian Bank Transfer · Instant Confirmation Form'}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-[#351078] shrink-0">Active</span>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-[#351078]/10 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[#17133F]/60 block">Bank</span>
                      <strong className="text-[#17105E] font-extrabold">
                        {BANK_TRANSFER_DETAILS.bankName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#17133F]/60 block">Account Number</span>
                      <strong className="text-[#17105E] font-extrabold tabular-nums">
                        {paymentConfig.autoDetectBankTransfer
                          ? 'Generated at Checkout'
                          : BANK_TRANSFER_DETAILS.accountNumber}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#17133F]/60 block">Account Name</span>
                      <strong className="text-[#17105E] font-extrabold">
                        {BANK_TRANSFER_DETAILS.accountName}
                      </strong>
                    </div>
                  </div>
                </button>

                {/* Active Card Gateways (rendered only when live keys are connected) */}
                {(paymentConfig.paystackConfigured || paymentConfig.flutterwaveConfigured) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {paymentConfig.paystackConfigured && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('paystack')}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          paymentMethod === 'paystack'
                            ? 'border-[#D41486] bg-[#F8DDF0]/35'
                            : 'border-[#351078]/15 hover:border-[#351078]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-[#17105E]">Paystack</span>
                          <CreditCard className="w-4 h-4 text-[#D41486]" />
                        </div>
                        <p className="text-xs text-[#17133F]/70 mt-1">
                          Pay with Transfer (Auto-Detect), Cards, USSD
                        </p>
                        <p className="text-[11px] font-semibold text-[#351078] mt-2">
                          Live auto-detect ready
                        </p>
                      </button>
                    )}

                    {paymentConfig.flutterwaveConfigured && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('flutterwave')}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          paymentMethod === 'flutterwave'
                            ? 'border-[#D41486] bg-[#F8DDF0]/35'
                            : 'border-[#351078]/15 hover:border-[#351078]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-[#17105E]">Flutterwave</span>
                          <CreditCard className="w-4 h-4 text-[#D41486]" />
                        </div>
                        <p className="text-xs text-[#17133F]/70 mt-1">
                          Cards, Mobile Money
                        </p>
                        <p className="text-[11px] font-semibold text-[#351078] mt-2">
                          Live gateway ready
                        </p>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-5 bg-[#FDF8FC] rounded-3xl p-6 sm:p-8 border border-[#351078]/12 space-y-5 lg:sticky lg:top-24">
              <h2 className="text-xl font-extrabold text-[#17105E]">Order Summary</h2>

              <div className="space-y-3 border-b border-[#351078]/10 pb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-contain bg-white border border-[#351078]/10 p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#17105E] truncate">{item.name}</p>
                      <p className="text-xs text-[#17133F]/70 tabular-nums">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-bold text-[#17105E] tabular-nums">
                      {item.unitPrice !== null
                        ? formatNaira(item.unitPrice * item.quantity)
                        : PRICING_CONFIG.placeholderPriceLabel}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 text-sm border-b border-[#351078]/10 pb-4">
                <div className="flex justify-between">
                  <span className="text-[#17133F]/75">Subtotal</span>
                  <span className="font-bold text-[#17105E] tabular-nums">
                    {hasUnpricedItems ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#17133F]/75">Shipping Fee</span>
                  <span className="font-bold text-[#17105E] tabular-nums">
                    {shippingFee === null
                      ? PRICING_CONFIG.placeholderShippingLabel
                      : formatNaira(shippingFee)}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-base font-extrabold text-[#17105E]">Total</span>
                <span className="text-xl font-extrabold text-[#D41486] tabular-nums">
                  {total === null ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(total)}
                </span>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] disabled:opacity-60 text-white text-sm font-extrabold transition-colors cursor-pointer mobilab-glow-pink"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Opening Payment Gateway...'
                    : paymentMethod === 'bank_transfer'
                    ? `Pay ${formatNaira(total)} via Moniepoint`
                    : `Pay ${formatNaira(total)} with ${paymentMethod === 'paystack' ? 'Paystack' : 'Flutterwave'}`}
                </span>
              </button>

              <p className="text-[11px] text-[#17133F]/60 text-center leading-relaxed">
                All order references and amounts are calculated and verified on the Mobilab server.
              </p>
            </div>
          </form>
        </div>
      </section>

      <MoniepointGatewayModal
        isOpen={Boolean(gatewaySession)}
        session={gatewaySession}
        onConfirmTransfer={handleConfirmBankTransfer}
        onAutoVerified={handleAutoVerifiedTransfer}
        onClose={() => setGatewaySession(null)}
      />
    </PageTransition>
  );
}
