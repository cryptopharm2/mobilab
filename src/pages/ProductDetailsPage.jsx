import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import {
  BRAND_INFO,
  PRICING_CONFIG,
  PRODUCTS,
  formatNaira,
  getProductBySlug,
} from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug || 'hpv-test') || PRODUCTS[0];
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState(0);

  const handleBuyNow = () => {
    addToCart(product, quantity, { showDrawer: false });
    navigate('/checkout');
  };

  return (
    <PageTransition>
      <div className="bg-white">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#351078] hover:text-[#D41486] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>
        </div>

        {/* Main Split Product Layout */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: Gallery */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
              <div className="bg-[#FDF8FC] rounded-3xl border border-[#351078]/10 mobilab-soft-shadow p-6 sm:p-10 aspect-[4/3] flex items-center justify-center overflow-hidden">
                {selectedImage < product.images.length ? (
                  <img
                    src={product.images[selectedImage].src}
                    alt={product.images[selectedImage].alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-2xl"
                  />
                ) : (
                  /* Cassette Visual Reference SVG */
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
                    <svg
                      viewBox="0 0 260 150"
                      className="w-full max-w-xs drop-shadow-md"
                      aria-label="Testing cassette layout diagram"
                    >
                      <rect x="65" y="10" width="130" height="130" rx="18" fill="#FFFFFF" stroke="#351078" strokeWidth="2.5" />
                      <text x="130" y="34" textAnchor="middle" fill="#17105E" fontSize="11" fontWeight="800">
                        Mobilab HPV E6/E7
                      </text>
                      <rect x="114" y="48" width="32" height="40" rx="4" fill="#F8DDF0" stroke="#351078" strokeWidth="1.5" />
                      <text x="98" y="63" textAnchor="end" fill="#17105E" fontSize="10" fontWeight="700">C</text>
                      <text x="98" y="81" textAnchor="end" fill="#17105E" fontSize="10" fontWeight="700">T</text>
                      <ellipse cx="130" cy="112" rx="12" ry="9" fill="#F8DDF0" stroke="#D41486" strokeWidth="1.5" />
                      <text x="104" y="116" textAnchor="end" fill="#17105E" fontSize="10" fontWeight="700">S</text>
                    </svg>
                    <p className="text-xs font-semibold text-[#351078] mt-3">
                      Cassette Reference (C: Control, T: Test, S: Sample) — Follow printed IFU for interpretation
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`rounded-2xl p-2 border transition-all cursor-pointer text-left ${
                      selectedImage === idx
                        ? 'border-[#D41486] bg-[#F8DDF0]/35'
                        : 'border-[#351078]/10 bg-white hover:border-[#351078]/30'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover rounded-xl bg-[#FDF8FC]"
                    />
                    <span className="block text-[11px] font-bold text-[#17105E] mt-1.5 truncate">
                      {img.caption}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedImage(product.images.length)}
                  className={`rounded-2xl p-2 border transition-all cursor-pointer text-left flex flex-col justify-between ${
                    selectedImage === product.images.length
                      ? 'border-[#D41486] bg-[#F8DDF0]/35'
                      : 'border-[#351078]/10 bg-white hover:border-[#351078]/30'
                  }`}
                >
                  <div className="w-full aspect-[4/3] rounded-xl bg-[#F8DDF0]/40 flex items-center justify-center text-[#351078] font-extrabold text-xs">
                    C / T / S
                  </div>
                  <span className="block text-[11px] font-bold text-[#17105E] mt-1.5 truncate">
                    Cassette Layout
                  </span>
                </button>
              </div>
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#D41486] mb-2">
                  <span>{product.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.subtitle}</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight leading-tight">
                  {product.name}
                </h1>
                <p className="text-base text-[#17133F]/80 mt-4 leading-relaxed">
                  {product.fullDescription}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FDF8FC] border border-[#351078]/10 space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-[#17133F]/60 block">
                      Price in Nigerian Naira
                    </span>
                    <span className="text-3xl font-extrabold text-[#17105E] tabular-nums">
                      {formatNaira(product.unitPrice)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#351078]">
                    <CheckCircle2 className="w-4 h-4 text-[#D41486]" />
                    {product.availability}
                  </span>
                </div>
                <p className="text-xs text-[#17133F]/60">{PRICING_CONFIG.pricingNote}</p>
              </div>

              {/* Pack Size Options */}
              <div>
                <span className="text-xs font-bold text-[#17105E] block mb-2">
                  Select Pack Option
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {PRODUCTS.map((pack) => {
                    const active = pack.id === product.id;
                    return (
                      <Link
                        key={pack.id}
                        to={pack.route}
                        className={`px-3 py-2.5 rounded-xl border text-center text-xs font-extrabold transition-all ${
                          active
                            ? 'border-[#D41486] bg-[#F8DDF0]/55 text-[#17105E]'
                            : 'border-[#351078]/15 bg-[#FDF8FC] text-[#17133F]/75 hover:border-[#351078]/40'
                        }`}
                      >
                        {pack.packLabel}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & CTAs */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-[#17105E]">Quantity</span>
                  <div className="inline-flex items-center rounded-full border border-[#351078]/20 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-base font-extrabold text-[#17105E] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                      aria-label="Increase quantity"
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => addToCart(product, quantity)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors cursor-pointer mobilab-glow-pink"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#17105E] hover:bg-[#351078] text-white text-sm font-extrabold transition-colors cursor-pointer"
                  >
                    <span>Buy Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <a
                  href={BRAND_INFO.whatsappProductEnquiry}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#351078]/20 text-[#17105E] hover:bg-[#F8DDF0]/40 text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Enquire via WhatsApp ({BRAND_INFO.phoneDisplay})</span>
                </a>
              </div>

              {/* Product Features */}
              <div className="pt-4 border-t border-[#351078]/10">
                <h2 className="text-lg font-extrabold text-[#17105E] mb-4">Product Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {product.features.map((feat) => (
                    <div
                      key={feat.title}
                      className="rounded-2xl p-4 bg-[#FDF8FC] border border-[#351078]/10"
                    >
                      <h3 className="text-sm font-bold text-[#17105E]">{feat.title}</h3>
                      <p className="text-xs text-[#17133F]/75 mt-1 leading-relaxed">
                        {feat.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Kit Information */}
        <section className="py-14 bg-[#FDF8FC] border-y border-[#351078]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#351078]/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-extrabold text-[#17105E]">What’s Included</h2>
              </div>
              <ul className="space-y-3 text-sm text-[#17133F]/80">
                {product.whatsIncluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#D41486] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#17133F]/60 mt-5 leading-relaxed">
                {product.whatsIncludedNote}
              </p>
            </div>

            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#351078]/10">
              <h2 className="text-xl font-extrabold text-[#17105E] mb-4">
                Official Usage Information
              </h2>
              <ol className="space-y-3 text-sm text-[#17133F]/80">
                {product.usageInformation.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#351078] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* FAQs & Medical Disclaimer */}
        <section className="py-14 sm:py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17105E] mb-6">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {product.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={faq.question}
                      className="rounded-2xl border border-[#351078]/12 bg-[#FDF8FC] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left font-bold text-[#17105E] text-sm sm:text-base cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#D41486] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="px-6 pb-5 text-sm text-[#17133F]/80 leading-relaxed">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-[#F8DDF0]/45 border border-[#D41486]/25 flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-[#D41486] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-[#17105E]">Medical Disclaimer</h3>
                <p className="text-sm text-[#17133F]/85 leading-relaxed">
                  {product.medicalDisclaimer}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
