import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PRICING_CONFIG, formatNaira } from '../data/products.js';

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    shippingFee,
    total,
    hasUnpricedItems,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
            Your Order Bag
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
            Shopping Cart
          </h1>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="max-w-lg mx-auto text-center py-12 px-6 rounded-3xl bg-[#FDF8FC] border border-[#351078]/10 mobilab-soft-shadow">
              {/* Custom Empty Cart Illustration */}
              <div className="w-28 h-28 mx-auto mb-6 rounded-full bg-[#F8DDF0]/70 flex items-center justify-center">
                <svg
                  width="58"
                  height="58"
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M14 18H52L47 42H19L14 18Z"
                    fill="#FFFFFF"
                    stroke="#351078"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8 12H13L19 42H47"
                    stroke="#D41486"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="23" cy="50" r="3.5" fill="#17105E" />
                  <circle cx="43" cy="50" r="3.5" fill="#17105E" />
                  <path
                    d="M33 25C33 25 28 30.5 28 33.8C28 36.5 30.2 38.5 33 38.5C35.8 38.5 38 36.5 38 33.8C38 30.5 33 25 33 25Z"
                    fill="#F8DDF0"
                    stroke="#D41486"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-extrabold text-[#17105E]">Your cart is currently empty</h2>
              <p className="text-sm text-[#17133F]/75 mt-2.5 leading-relaxed">
                Explore the Mobilab HPV E6/E7 OncoProtein Rapid Test to begin your private,
                convenient diagnostic order.
              </p>
              <div className="mt-7">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Explore Shop</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Items List */}
              <div className="lg:col-span-8 space-y-4">
                {items.map((item) => (
                  <motion.div
                    layout
                    key={item.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-[#351078]/12 mobilab-soft-shadow flex flex-col sm:flex-row items-start sm:items-center gap-5"
                  >
                    <Link
                      to={item.route || '/product/hpv-test'}
                      className="w-24 h-24 rounded-2xl bg-[#FDF8FC] border border-[#351078]/10 p-2 shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={item.route || '/product/hpv-test'}
                        className="text-lg font-extrabold text-[#17105E] hover:text-[#D41486] transition-colors"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs font-semibold text-[#D41486] mt-0.5">{item.subtitle}</p>
                      <p className="text-sm font-bold text-[#351078] mt-2 tabular-nums">
                        Unit Price: {formatNaira(item.unitPrice)}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="inline-flex items-center rounded-full border border-[#351078]/20 bg-[#FDF8FC] p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-extrabold text-[#17105E] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="w-10 h-10 rounded-full flex items-center justify-center text-[#17133F]/55 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}

                <div className="pt-2">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#351078] hover:text-[#D41486] transition-colors"
                  >
                    <span>← Continue Shopping</span>
                  </Link>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-4 bg-[#FDF8FC] rounded-3xl p-6 sm:p-8 border border-[#351078]/12 space-y-5">
                <h2 className="text-xl font-extrabold text-[#17105E]">Order Summary</h2>

                <div className="space-y-3 text-sm border-b border-[#351078]/10 pb-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#17133F]/75">Items ({itemCount})</span>
                    <span className="font-bold text-[#17105E] tabular-nums">
                      {hasUnpricedItems ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#17133F]/75">Shipping Fee</span>
                    <span className="font-bold text-[#17105E] tabular-nums">
                      {shippingFee === null
                        ? PRICING_CONFIG.placeholderShippingLabel
                        : formatNaira(shippingFee)}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="text-base font-extrabold text-[#17105E]">Total Amount</span>
                  <span className="text-xl font-extrabold text-[#D41486] tabular-nums">
                    {total === null ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(total)}
                  </span>
                </div>

                {hasUnpricedItems && (
                  <p className="text-xs text-[#351078]/80 leading-relaxed bg-white p-3.5 rounded-2xl border border-[#351078]/10">
                    {PRICING_CONFIG.pricingNote} You can proceed to Checkout to submit a test/demo
                    order request with your delivery details.
                  </p>
                )}

                <Link
                  to="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors mobilab-glow-pink"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
