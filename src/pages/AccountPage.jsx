import { Link } from 'react-router-dom';
import { Package, ShoppingBag, ArrowRight } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PRICING_CONFIG, formatNaira } from '../data/products.js';

export default function AccountPage() {
  const { savedOrders } = useCart();

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
            Customer Activity
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
            Your Recent Orders
          </h1>
          <p className="text-sm text-[#17133F]/75 mt-2">
            Orders placed from this browser are saved locally for quick reference.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {savedOrders.length === 0 ? (
            <div className="rounded-3xl p-10 bg-[#FDF8FC] border border-[#351078]/10 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F8DDF0] text-[#D41486] flex items-center justify-center mx-auto">
                <Package className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-extrabold text-[#17105E]">No Orders Placed Yet</h2>
              <p className="text-sm text-[#17133F]/75 max-w-md mx-auto">
                Once you complete a checkout, your order reference and delivery summary will appear
                here.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D41486] text-white text-sm font-extrabold"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Start Shopping</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {savedOrders.map((order) => (
                <div
                  key={order.reference}
                  className="rounded-3xl p-6 border border-[#351078]/12 bg-[#FDF8FC] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#D41486]">{order.gateway}</p>
                    <h2 className="text-lg font-extrabold text-[#17105E] tabular-nums">
                      Reference: {order.reference}
                    </h2>
                    <p className="text-xs text-[#17133F]/70">
                      Deliver to: {order.customer.fullName} · {order.customer.city},{' '}
                      {order.customer.state}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-base font-extrabold text-[#17105E] tabular-nums">
                      {order.totalAmount !== null
                        ? formatNaira(order.totalAmount)
                        : PRICING_CONFIG.placeholderPriceLabel}
                    </span>
                    <Link
                      to={`/order-success?reference=${encodeURIComponent(order.reference)}`}
                      state={{ order }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#17105E] text-white text-xs font-bold"
                    >
                      <span>Receipt</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
