import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Microscope,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import ProductCard from '../components/ProductCard.jsx';
import {
  BRAND_INFO,
  PRODUCTS,
  STORE_CATEGORIES,
  formatNaira,
} from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';

const STORE_ASSURANCES = [
  {
    icon: Lock,
    title: 'Discreet Private Packaging',
    subtitle: 'Confidential Nigerian delivery handling',
  },
  {
    icon: Truck,
    title: 'Nationwide Delivery',
    subtitle: 'Order online across all 36 states & FCT',
  },
  {
    icon: Microscope,
    title: 'HPV E6/E7 Oncoproteins',
    subtitle: 'Self-testing kit with official IFU',
  },
  {
    icon: Clock,
    title: 'Direct WhatsApp Care',
    subtitle: `Support line: ${BRAND_INFO.phoneDisplay}`,
  },
];

const HOW_ORDERING_WORKS = [
  {
    step: '01',
    title: 'Choose Your Kit & Order Online',
    description: 'Select your preferred Mobilab kit pack size and complete checkout in minutes.',
  },
  {
    step: '02',
    title: 'Follow Official Instructions',
    description: 'Read and follow the verified manufacturer Instructions for Use inside your sealed kit.',
  },
  {
    step: '03',
    title: 'Consult a Healthcare Professional',
    description:
      'Review your result per the official guide and seek medical advice for follow-up care.',
  },
];

export default function HomePage() {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [selectedHeroProductId, setSelectedHeroProductId] = useState(PRODUCTS[0].id);
  const [heroQty, setHeroQty] = useState(1);
  const [activeCategory, setActiveCategory] = useState('all');
  const [storeQuery, setStoreQuery] = useState('');

  const heroProduct =
    PRODUCTS.find((p) => p.id === selectedHeroProductId) || PRODUCTS[0];

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      activeCategory === 'all' || product.categoryId === activeCategory;
    const q = storeQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.shortDescription.toLowerCase().includes(q) ||
      product.packLabel.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleHeroBuyNow = () => {
    addToCart(heroProduct, heroQty, { showDrawer: false });
    navigate('/checkout');
  };

  return (
    <PageTransition>
      {/* 1. STOREFRONT HERO WITH DIRECT BUY BOX */}
      <section className="relative overflow-hidden mobilab-hero-gradient border-b border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT: Direct Store Buy Box */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#D41486] text-white text-xs font-extrabold tracking-wide">
                  SELF TESTING – DO IT YOURSELF
                </span>
                <span className="text-xs font-bold text-[#351078]">
                  {heroProduct.availability}
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="font-handwritten text-2xl sm:text-3xl text-[#351078]">
                  Know Your Status. Protect Your Future.
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#17105E] tracking-tight leading-[1.1] text-balance">
                  HPV E6/E7 OncoProtein Rapid Test
                </h1>
              </div>

              <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed max-w-xl">
                Private, convenient cervical health screening kit from Mobilab – Mobile
                Diagnostics Lab. Designed to detect HPV E6/E7 oncoproteins associated with certain
                high-risk HPV types.
              </p>

              {/* Store Purchase Widget directly above the fold */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#351078]/12 mobilab-soft-shadow space-y-4">
                {/* Pack Size Selector */}
                <div>
                  <span className="block text-xs font-bold text-[#17105E] mb-2">
                    Select Pack Option
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {PRODUCTS.map((pack) => {
                      const active = pack.id === heroProduct.id;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setSelectedHeroProductId(pack.id)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                            active
                              ? 'border-[#D41486] bg-[#F8DDF0]/55 text-[#17105E]'
                              : 'border-[#351078]/15 bg-[#FDF8FC] text-[#17133F]/75 hover:border-[#351078]/40'
                          }`}
                        >
                          {pack.packLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Price & Quantity Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-[#351078]/10">
                  <div>
                    <span className="block text-[11px] font-semibold text-[#17133F]/60">
                      Price ({heroProduct.sku})
                    </span>
                    <span className="text-2xl font-extrabold text-[#17105E] tabular-nums">
                      {formatNaira(heroProduct.unitPrice)}
                    </span>
                  </div>

                  <div className="inline-flex items-center rounded-full border border-[#351078]/20 bg-[#FDF8FC] p-1">
                    <button
                      type="button"
                      onClick={() => setHeroQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-extrabold text-[#17105E] tabular-nums">
                      {heroQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHeroQty((q) => Math.min(50, q + 1))}
                      aria-label="Increase quantity"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Primary Store Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => addToCart(heroProduct, heroQty)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer mobilab-glow-pink"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleHeroBuyNow}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#17105E] hover:bg-[#351078] text-white text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <span>Buy Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#17133F]/65">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#351078]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D41486]" />
                    Discreet delivery across Nigeria
                  </span>
                  <Link
                    to={heroProduct.route}
                    className="font-bold text-[#351078] hover:text-[#D41486] underline underline-offset-4"
                  >
                    View Specifications & FAQ
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* RIGHT: Unblocked Side-by-Side Product Box & Portrait */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="order-2 sm:order-1 sm:col-span-5 bg-white rounded-3xl p-4 border border-[#351078]/12 mobilab-soft-shadow">
                  <Link to={heroProduct.route} className="block group">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#FDF8FC]">
                      <img
                        src="/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg"
                        alt="Mobilab HPV E6/E7 OncoProtein Rapid Test kit box and testing cassette"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#D41486]">
                          {heroProduct.packLabel}
                        </p>
                        <p className="text-sm font-extrabold text-[#17105E] leading-snug">
                          Mobilab Rapid Test Kit
                        </p>
                      </div>
                      <span className="shrink-0 w-8 h-8 rounded-full bg-[#F8DDF0] text-[#17105E] flex items-center justify-center group-hover:bg-[#D41486] group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </div>

                <div className="order-1 sm:order-2 sm:col-span-7 relative rounded-[2rem] overflow-hidden bg-gradient-to-b from-[#F8DDF0]/50 to-[#351078]/10 border border-[#351078]/10 mobilab-soft-shadow aspect-[3/4]">
                  <img
                    src="/src/assets/images/mobilab_hero_woman_purple_1796738410952.jpg"
                    alt="Confident African woman wearing a purple sweater smiling"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-[#D41486] text-white px-3.5 py-2 rounded-2xl shadow-lg rotate-2">
                    <p className="font-handwritten text-lg sm:text-xl leading-tight text-center">
                      Your Health
                      <br />
                      Matters ♡
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. STORE ASSURANCE STRIP */}
      <section className="bg-white border-b border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STORE_ASSURANCES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#F8DDF0]/75 text-[#D41486] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#17105E]">{item.title}</h2>
                  <p className="text-xs text-[#17133F]/70">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP CATALOG SECTION */}
      <section className="py-14 sm:py-16 bg-[#FDF8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
                Mobilab Online Store
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
                Shop Diagnostic Kits & Packs
              </h2>
            </div>

            {/* Category Tabs + Search Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#351078]/12">
                {STORE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      activeCategory === cat.id
                        ? 'bg-[#17105E] text-white'
                        : 'text-[#17133F]/75 hover:text-[#17105E]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#351078]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={storeQuery}
                  onChange={(e) => setStoreQuery(e.target.value)}
                  placeholder="Filter kits..."
                  aria-label="Filter store products"
                  className="w-full sm:w-48 pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#351078]/15 text-xs font-medium text-[#17133F] focus:outline-none focus:border-[#D41486]"
                />
              </div>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#351078]/10">
              <p className="text-sm font-bold text-[#17105E]">
                No diagnostic kits matched your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setStoreQuery('');
                }}
                className="mt-3 text-xs font-extrabold text-[#D41486] underline underline-offset-4 cursor-pointer"
              >
                Show all kits
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW ORDERING & SCREENING WORKS */}
      <section className="py-14 sm:py-16 bg-white border-t border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
                Simple Ordering & Responsible Care
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17105E]">
                How Mobilab Works
              </h2>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#351078] hover:text-[#D41486]"
            >
              <span>Read Official Guide & Medical Notice</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_ORDERING_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl p-6 sm:p-7 bg-[#FDF8FC] border border-[#351078]/10"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#17105E] text-white text-xs font-extrabold tabular-nums mb-4">
                  {item.step}
                </span>
                <h3 className="text-base font-extrabold text-[#17105E]">{item.title}</h3>
                <p className="text-sm text-[#17133F]/75 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl bg-[#F8DDF0]/40 border border-[#D41486]/20 p-5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#D41486] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#17133F]/85 leading-relaxed">
              <strong>Screening Notice:</strong> The Mobilab HPV E6/E7 OncoProtein Rapid Test does
              not diagnose cervical cancer, and a negative result does not rule out cervical cancer.
              Always follow the manufacturer’s enclosed Instructions for Use and consult a qualified
              healthcare professional.
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
