import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CreditCard, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { useCart } from '../context/CartContext.jsx';
import { NIGERIAN_STATES, PRICING_CONFIG, formatNaira } from '../data/products.js';

export default function CheckoutPage() {
  const { items, subtotal, shippingFee, total, hasUnpricedItems, clearCart, recordOrder } =
    useCart();
  const navigate = useNavigate();

  const [paymentConfig, setPaymentConfig] = useState({
    paystackConfigured: false,
    flutterwaveConfigured: false,
    priceConfigured: false,
    demoMode: true,
  });

  const [paymentMethod, setPaymentMethod] = useState('paystack');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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
        // Keep default safe demoMode configuration
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Please add a diagnostic kit before checking out.');
      return;
    }

    setSubmitting(true);
    try {
      const sessionRes = await fetch('/api/orders/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: form,
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
          paymentMethod,
        }),
      });
      const sessionData = await sessionRes.json();

      if (!sessionRes.ok) {
        setErrorMessage(sessionData.error || 'Could not initiate checkout.');
        setSubmitting(false);
        return;
      }

      if (sessionData.mode === 'live' && sessionData.authorizationUrl) {
        window.location.assign(sessionData.authorizationUrl);
        return;
      }

      // Verify server-issued demo checkout token
      const verifyRes = await fetch('/api/orders/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: sessionData.reference,
          gateway: paymentMethod,
          demoToken: sessionData.demoToken,
        }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.verified) {
        setErrorMessage(verifyData.error || 'Unable to verify checkout session.');
        setSubmitting(false);
        return;
      }

      recordOrder(verifyData.order);
      clearCart();
      navigate(`/order-success?reference=${encodeURIComponent(verifyData.order.reference)}`, {
        state: { order: verifyData.order },
      });
    } catch {
      setErrorMessage('Network error while connecting to checkout service. Please try again.');
      setSubmitting(false);
    }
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
          {paymentConfig.demoMode && (
            <div className="mb-8 rounded-2xl bg-[#F8DDF0]/50 border border-[#D41486]/30 p-4 sm:p-5 flex items-start gap-3.5">
              <AlertCircle className="w-5 h-5 text-[#D41486] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#17105E] leading-relaxed">
                <strong className="font-extrabold">Test / Demo Checkout Mode:</strong> Live
                Paystack/Flutterwave payment keys or official product pricing are not yet active in
                this environment. Submitting this form runs a clearly labelled test/demo order
                verification without processing real funds.
              </div>
            </div>
          )}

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
                  <h2 className="text-xl font-extrabold text-[#17105E]">Payment Option (Nigeria)</h2>
                  <Lock className="w-4 h-4 text-[#351078]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      Naira Debit Cards, Bank Transfer, USSD
                    </p>
                    <p className="text-[11px] font-semibold text-[#351078] mt-2">
                      {paymentConfig.paystackConfigured && paymentConfig.priceConfigured
                        ? 'Live gateway ready'
                        : 'Test / Demo mode active'}
                    </p>
                  </button>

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
                      Cards, Nigerian Bank Account, Mobile Money
                    </p>
                    <p className="text-[11px] font-semibold text-[#351078] mt-2">
                      {paymentConfig.flutterwaveConfigured && paymentConfig.priceConfigured
                        ? 'Live gateway ready'
                        : 'Test / Demo mode active'}
                    </p>
                  </button>
                </div>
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
                    ? 'Verifying Order...'
                    : paymentConfig.demoMode
                    ? 'Complete Test / Demo Order'
                    : `Pay with ${paymentMethod === 'paystack' ? 'Paystack' : 'Flutterwave'}`}
                </span>
              </button>

              <p className="text-[11px] text-[#17133F]/60 text-center leading-relaxed">
                All payment verification happens securely on the Mobilab server. Secret gateway keys
                are never exposed in browser code.
              </p>
            </div>
          </form>
        </div>
      </section>
    </PageTransition>
  );
}
