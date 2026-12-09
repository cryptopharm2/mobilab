import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MessageCircle,
  PackageCheck,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { useCart } from '../context/CartContext.jsx';
import {
  BANK_TRANSFER_DETAILS,
  BRAND_INFO,
  PRICING_CONFIG,
  formatNaira,
} from '../data/products.js';

export default function OrderSuccessPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { savedOrders, clearCart, recordOrder } = useCart();

  const referenceParam = searchParams.get('reference') || searchParams.get('tx_ref') || '';
  const gatewayParam = searchParams.get('gateway') || '';
  const transactionIdParam = searchParams.get('transaction_id') || '';

  const initialOrder =
    location.state?.order ||
    savedOrders.find((o) => o.reference === referenceParam) ||
    savedOrders[0] ||
    null;

  const [order, setOrder] = useState(initialOrder);
  const [verifying, setVerifying] = useState(!initialOrder && Boolean(referenceParam));
  const [verifyError, setVerifyError] = useState('');

  useEffect(() => {
    if (order || !referenceParam || !gatewayParam) return;
    let active = true;
    fetch('/api/orders/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reference: referenceParam,
        gateway: gatewayParam,
        transactionId: transactionIdParam,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.verified) {
          throw new Error(data.error || 'Could not verify payment reference.');
        }
        return data.order;
      })
      .then((verifiedOrder) => {
        if (!active) return;
        setOrder(verifiedOrder);
        recordOrder(verifiedOrder);
        clearCart();
        setVerifying(false);
      })
      .catch((err) => {
        if (!active) return;
        setVerifyError(err.message);
        setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [order, referenceParam, gatewayParam, transactionIdParam, recordOrder, clearCart]);

  const whatsappReceiptUrl = order
    ? `${BRAND_INFO.whatsappBaseUrl}?text=${encodeURIComponent(
        `Hello Mobilab, I have completed a bank transfer to ${BANK_TRANSFER_DETAILS.bankName} (${BANK_TRANSFER_DETAILS.accountNumber} - ${BANK_TRANSFER_DETAILS.accountName}).\nOrder Ref: ${order.reference}\nAmount: ${formatNaira(order.totalAmount)}\nSender Name: ${order.transferSubmission?.senderName || order.customer.fullName}\nDelivery City: ${order.customer.city}, ${order.customer.state}`
      )}`
    : BRAND_INFO.whatsappProductEnquiry;

  return (
    <PageTransition>
      <section className="py-14 sm:py-20 bg-[#FDF8FC] min-h-[70vh]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {verifying ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#351078]/12 mobilab-soft-shadow">
              <p className="text-lg font-extrabold text-[#17105E]">
                Verifying your payment with Mobilab...
              </p>
              <p className="text-sm text-[#17133F]/70 mt-2">
                Please wait while we confirm reference {referenceParam}.
              </p>
            </div>
          ) : verifyError ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-red-200 mobilab-soft-shadow">
              <h1 className="text-2xl font-extrabold text-[#17105E]">Verification Incomplete</h1>
              <p className="text-sm text-red-700 mt-2">{verifyError}</p>
              <Link
                to="/checkout"
                className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[#D41486] text-white text-sm font-bold"
              >
                Return to Checkout
              </Link>
            </div>
          ) : !order ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#351078]/12 mobilab-soft-shadow">
              <h1 className="text-2xl font-extrabold text-[#17105E]">No Active Order Found</h1>
              <p className="text-sm text-[#17133F]/75 mt-2">
                Place an order from the Mobilab shop to view your confirmation summary.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-[#D41486] text-white text-sm font-bold"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#351078]/12 mobilab-soft-shadow space-y-7">
              <div className="text-center space-y-3 border-b border-[#351078]/10 pb-7">
                <div className="w-16 h-16 rounded-full bg-[#F8DDF0] text-[#D41486] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D41486]">
                  {order.paymentStatus === 'verified_live'
                    ? 'Payment Automatically Verified'
                    : order.mode === 'bank_transfer' || order.mode === 'monnify'
                    ? 'Transfer Submitted — Pending Bank Verification'
                    : 'Order Confirmed'}
                </p>
                <h1 className="text-3xl font-extrabold text-[#17105E]">
                  Thank You, {order.customer.fullName}
                </h1>
                <p className="text-sm text-[#17133F]/75">
                  Order Reference:{' '}
                  <strong className="text-[#17105E] font-extrabold tabular-nums">
                    {order.reference}
                  </strong>{' '}
                  · Method: {order.gateway}
                </p>
              </div>

              {order.mode === 'bank_transfer' && (
                <div className="rounded-2xl bg-[#F8DDF0]/35 border border-[#D41486]/25 p-5 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#17105E] font-extrabold text-sm">
                    <Building2 className="w-5 h-5 text-[#D41486]" />
                    <span>Moniepoint Bank Transfer Details</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-[#17133F]/60 block">Paid To</span>
                      <strong className="text-[#17105E] font-bold">
                        {order.bankDetails?.bankName || BANK_TRANSFER_DETAILS.bankName} ·{' '}
                        <span className="tabular-nums">
                          {order.bankDetails?.accountNumber || BANK_TRANSFER_DETAILS.accountNumber}
                        </span>
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#17133F]/60 block">Account Name</span>
                      <strong className="text-[#17105E] font-bold">
                        {order.bankDetails?.accountName || BANK_TRANSFER_DETAILS.accountName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#17133F]/60 block">Sender Name</span>
                      <strong className="text-[#17105E] font-bold">
                        {order.transferSubmission?.senderName || order.customer.fullName}
                      </strong>
                    </div>
                  </div>
                  <div className="pt-2">
                    <a
                      href={whatsappReceiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white text-xs font-extrabold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Send Payment Receipt on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="rounded-2xl bg-[#FDF8FC] p-5 border border-[#351078]/10 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#351078]">
                    Delivery Address
                  </p>
                  <p className="font-bold text-[#17105E]">{order.customer.fullName}</p>
                  <p className="text-[#17133F]/80">{order.customer.address}</p>
                  <p className="text-[#17133F]/80">
                    {order.customer.city}, {order.customer.state}
                  </p>
                  <p className="text-[#17133F]/80 tabular-nums">{order.customer.phone}</p>
                </div>

                <div className="rounded-2xl bg-[#FDF8FC] p-5 border border-[#351078]/10 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#351078]">
                    Order Summary
                  </p>
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span className="text-[#17133F]/85">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-bold text-[#17105E] tabular-nums">
                        {item.unitPrice !== null
                          ? formatNaira(item.unitPrice * item.quantity)
                          : PRICING_CONFIG.placeholderPriceLabel}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#351078]/10 flex justify-between font-extrabold text-[#17105E]">
                    <span>Total</span>
                    <span className="text-[#D41486] tabular-nums">
                      {order.totalAmount !== null
                        ? formatNaira(order.totalAmount)
                        : PRICING_CONFIG.placeholderPriceLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#351078]/20 text-[#17105E] hover:bg-[#F8DDF0]/40 text-sm font-bold transition-colors"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>View Order History</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
