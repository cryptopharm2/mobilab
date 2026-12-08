import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { PRICING_CONFIG, formatNaira } from '../data/products.js';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    shippingFee,
    total,
    hasUnpricedItems,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const goTo = (path) => {
    closeDrawer();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#17105E]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Shopping Cart Drawer"
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-[#351078]/10"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#351078]/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#D41486]" />
                <h2 className="text-lg font-extrabold text-[#17105E]">
                  Your Cart <span className="text-sm font-bold text-[#351078]/70 tabular-nums">({itemCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close shopping cart"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F8DDF0]/70 text-[#D41486] flex items-center justify-center">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-extrabold text-[#17105E]">Your cart is empty</p>
                    <p className="text-xs text-[#17133F]/70 max-w-xs">
                      Add the Mobilab HPV E6/E7 OncoProtein Rapid Test kit to begin your order.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo('/shop')}
                    className="px-6 py-3 rounded-full bg-[#D41486] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Browse Store
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl p-3.5 border border-[#351078]/12 bg-[#FDF8FC] flex items-center gap-3.5"
                  >
                    <Link
                      to={item.route || '/product/hpv-test'}
                      onClick={closeDrawer}
                      className="w-18 h-18 rounded-xl bg-white border border-[#351078]/10 p-1.5 shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={item.route || '/product/hpv-test'}
                        onClick={closeDrawer}
                        className="text-sm font-extrabold text-[#17105E] hover:text-[#D41486] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#351078]/75 mt-0.5 tabular-nums">
                        {formatNaira(item.unitPrice)}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#351078]/20 bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Decrease ${item.name} quantity`}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-extrabold text-[#17105E] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            aria-label={`Increase ${item.name} quantity`}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#17133F]/50 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#351078]/10 bg-[#FDF8FC] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#17133F]/75">Subtotal</span>
                    <span className="font-bold text-[#17105E] tabular-nums">
                      {hasUnpricedItems ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#17133F]/75">Delivery</span>
                    <span className="font-semibold text-[#351078] tabular-nums">
                      {shippingFee === null
                        ? PRICING_CONFIG.placeholderShippingLabel
                        : formatNaira(shippingFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#351078]/10 flex justify-between items-baseline">
                    <span className="font-extrabold text-[#17105E]">Estimated Total</span>
                    <span className="text-lg font-extrabold text-[#D41486] tabular-nums">
                      {total === null ? PRICING_CONFIG.placeholderPriceLabel : formatNaira(total)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => goTo('/cart')}
                    className="px-4 py-3 rounded-full border border-[#351078]/20 bg-white text-[#17105E] hover:bg-[#F8DDF0]/30 text-xs font-extrabold cursor-pointer"
                  >
                    Full Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo('/checkout')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-xs font-extrabold cursor-pointer mobilab-glow-pink"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
