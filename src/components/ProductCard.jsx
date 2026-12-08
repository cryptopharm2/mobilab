import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingBag, ShieldCheck } from 'lucide-react';
import { formatNaira } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleQuickBuy = () => {
    addToCart(product, 1, { showDrawer: false });
    navigate('/checkout');
  };

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="group bg-white rounded-3xl border border-[#351078]/12 mobilab-soft-shadow overflow-hidden flex flex-col"
    >
      <Link
        to={product.route}
        className="relative aspect-[4/3] bg-gradient-to-br from-[#FDF8FC] to-[#F8DDF0]/45 overflow-hidden flex items-center justify-center p-5"
      >
        {product.images?.[0]?.src ? (
          <img
            src={product.images[0].src}
            alt={product.images[0].alt || product.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain rounded-2xl transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full rounded-2xl bg-[#F8DDF0]/50 flex flex-col items-center justify-center text-[#17105E] p-6 text-center">
            <ShieldCheck className="w-10 h-10 text-[#D41486] mb-2" />
            <span className="font-bold text-sm">{product.name}</span>
          </div>
        )}
      </Link>

      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#351078]/75 mb-1.5">
          <span>{product.packLabel || product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#D41486]">{product.availability}</span>
        </div>

        <Link to={product.route} className="group/title">
          <h3 className="text-lg font-extrabold text-[#17105E] group-hover/title:text-[#D41486] transition-colors leading-snug">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-[#17133F]/75 mt-2 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-4 border-t border-[#351078]/10 flex items-baseline justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#17133F]/55 font-medium">
              Price ({product.sku})
            </span>
            <span className="text-lg font-extrabold text-[#17105E] tabular-nums">
              {formatNaira(product.unitPrice)}
            </span>
          </div>
          <Link
            to={product.route}
            className="text-xs font-bold text-[#351078] hover:text-[#D41486] underline underline-offset-4 whitespace-nowrap"
          >
            View Details
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={handleQuickBuy}
            className="inline-flex items-center justify-center px-4 py-3 rounded-full bg-[#17105E] hover:bg-[#351078] text-white text-xs sm:text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer"
          >
            Buy Now
          </button>
        </div>
      </div>
    </motion.article>
  );
}
