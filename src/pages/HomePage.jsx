import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  HeartHandshake,
  Home,
  Lock,
  Microscope,
  Minus,
  PhoneCall,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import {
  BRAND_INFO,
  PLACEHOLDER_TESTIMONIALS,
  PRODUCTS,
  formatNaira,
} from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';

const BENEFITS = [
  {
    icon: Microscope,
    title: 'DETECTS HPV E6/E7 ONCOPROTEINS',
    description:
      'Designed to detect HPV E6/E7 oncoproteins associated with certain high-risk HPV types.',
  },
  {
    icon: Lock,
    title: 'PRIVATE SELF-TESTING',
    description: 'A convenient and private self-testing option.',
  },
  {
    icon: Clock,
    title: 'RAPID RESULTS',
    description:
      'Designed to provide results within the timeframe specified in the official product instructions.',
  },
  {
    icon: ShieldCheck,
    title: 'SUPPORTS EARLY ACTION',
    description:
      'Helps users take informed next steps regarding cervical health.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'ORDER YOUR TEST',
    description: 'Order the Mobilab HPV E6/E7 OncoProtein Rapid Test online.',
  },
  {
    step: '02',
    title: 'FOLLOW THE INSTRUCTIONS',
    description: 'Carefully follow the official product instructions supplied with the kit.',
  },
  {
    step: '03',
    title: 'TAKE YOUR NEXT STEP',
    description:
      'Follow the instructions for interpreting results and seek appropriate professional medical guidance.',
  },
];

const WHY_CHOOSE_POINTS = [
  {
    icon: ShoppingBag,
    title: 'Convenient Access to Diagnostic Products',
    text: 'Order authentic Mobilab rapid screening kits online from anywhere in Nigeria.',
  },
  {
    icon: Home,
    title: 'Privacy-Conscious Shopping',
    text: 'Discreet ordering and respectful delivery handling designed around personal comfort.',
  },
  {
    icon: PhoneCall,
    title: 'Dedicated Customer Support',
    text: `Reach our support desk directly on ${BRAND_INFO.phoneDisplay} or via WhatsApp for order assistance.`,
  },
  {
    icon: HeartHandshake,
    title: 'Commitment to Healthcare Awareness',
    text: 'Empowering proactive cervical health education and encouraging timely clinical guidance.',
  },
];

export default function HomePage() {
  const product = PRODUCTS[0];
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [featuredQty, setFeaturedQty] = useState(1);
  const [featuredImgIndex, setFeaturedImgIndex] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const handleBuyNow = () => {
    addToCart(product, featuredQty);
    navigate('/checkout');
  };

  const nextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % PLACEHOLDER_TESTIMONIALS.length);
  };

  const prevTestimonial = () => {
    setTestimonialIdx(
      (prev) => (prev - 1 + PLACEHOLDER_TESTIMONIALS.length) % PLACEHOLDER_TESTIMONIALS.length
    );
  };

  return (
    <PageTransition>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden mobilab-hero-gradient border-b border-[#351078]/10">
        {/* Decorative soft pink & purple accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[10%] w-80 h-80 rounded-full bg-[#D41486]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-[5%] w-72 h-72 rounded-full bg-[#351078]/10 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="font-handwritten text-2xl sm:text-3xl font-bold text-[#351078]">
                Know Your Status. Protect Your Future.
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#17105E] tracking-tight leading-[1.08] text-balance">
                Your Health Matters.
              </h1>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#351078] tracking-tight leading-snug text-balance">
                HPV E6/E7 OncoProtein Rapid Test
              </h2>

              <div className="pt-1">
                <span className="inline-flex items-center px-5 py-2 rounded-full bg-[#D41486] text-white text-xs sm:text-sm font-extrabold tracking-wide shadow-sm">
                  SELF TESTING – DO IT YOURSELF
                </span>
              </div>

              <p className="font-handwritten text-4xl sm:text-5xl font-bold text-[#17105E] leading-none pt-1">
                Cervical Cancer
              </p>

              <p className="text-base sm:text-lg text-[#17133F]/80 leading-relaxed max-w-xl">
                Early detection saves lives. Take a proactive step towards protecting your cervical
                health.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <Link
                  to={product.route}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold tracking-wide whitespace-nowrap transition-all duration-150 mobilab-glow-pink"
                >
                  <span>SHOP PRODUCT</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#F8DDF0]/50 text-[#17105E] border border-[#351078]/25 text-sm font-extrabold tracking-wide whitespace-nowrap transition-colors duration-150"
                >
                  <span>LEARN HOW IT WORKS</span>
                </Link>
              </div>
            </motion.div>

            {/* RIGHT SIDE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Main portrait container */}
                <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-b from-[#F8DDF0]/50 to-[#351078]/10 border border-[#351078]/10 mobilab-soft-shadow aspect-[4/4.5] sm:aspect-[5/5]">
                  <img
                    src="/src/assets/images/mobilab_hero_woman_purple_1796738410952.jpg"
                    alt="Confident African woman wearing a purple sweater smiling"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />

                  {/* Handwritten Magenta Ribbon Callout matching reference artwork */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-[#D41486] text-white px-4 py-2.5 rounded-2xl shadow-lg rotate-3"
                  >
                    <p className="font-handwritten text-xl sm:text-2xl font-bold leading-tight text-center">
                      Your Health
                      <br />
                      Matters ♡
                    </p>
                  </motion.div>
                </div>

                {/* Prominent Foreground Product Box + Cassette Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 sm:w-[64%] bg-white rounded-2xl p-3 sm:p-4 border border-[#351078]/12 mobilab-soft-shadow"
                >
                  <Link to={product.route} className="block group">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#FDF8FC]">
                      <img
                        src="/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg"
                        alt="Mobilab HPV E6/E7 OncoProtein Rapid Test kit box and testing cassette"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#D41486]">Self Testing Kit</p>
                        <p className="text-sm font-extrabold text-[#17105E] truncate">
                          HPV E6/E7 OncoProtein Rapid Test
                        </p>
                      </div>
                      <span className="shrink-0 w-8 h-8 rounded-full bg-[#F8DDF0] text-[#17105E] flex items-center justify-center group-hover:bg-[#D41486] group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. TRUST AND BENEFITS SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
              Designed for Clarity & Privacy
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight text-balance">
              Focused on Proactive Cervical Health Awareness
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="bg-[#FDF9FC] rounded-3xl p-6 sm:p-7 border border-[#351078]/10 transition-shadow hover:shadow-lg"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#D41486] to-[#351078] text-white flex items-center justify-center shadow-md mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-extrabold text-[#17105E] tracking-wide leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#17133F]/75 mt-2.5 leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCT SECTION */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-[#FDF8FC] to-white border-y border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left Image Column */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="flex-1 bg-white rounded-3xl border border-[#351078]/10 mobilab-soft-shadow p-6 sm:p-8 flex items-center justify-center min-h-[340px]">
                <img
                  src={product.images[featuredImgIndex].src}
                  alt={product.images[featuredImgIndex].alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[420px] w-full object-contain rounded-2xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setFeaturedImgIndex(i)}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      featuredImgIndex === i
                        ? 'border-[#D41486] bg-[#F8DDF0]/35'
                        : 'border-[#351078]/10 bg-white hover:border-[#351078]/30'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#FDF8FC]"
                    />
                    <span className="text-xs font-bold text-[#17105E] line-clamp-2">
                      {img.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Purchase Module */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#351078]/10 mobilab-soft-shadow space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D41486] mb-2">
                    <span>Featured Diagnostic Kit</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.availability}</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight leading-tight">
                    {product.name}
                  </h2>
                  <p className="text-sm sm:text-base text-[#17133F]/80 mt-3 leading-relaxed">
                    {product.shortDescription}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FDF8FC] border border-[#351078]/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs font-semibold text-[#17133F]/60">
                      Price (NGN)
                    </span>
                    <span className="text-2xl font-extrabold text-[#17105E] tabular-nums">
                      {formatNaira(product.unitPrice)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#351078]">
                      <CheckCircle2 className="w-4 h-4 text-[#D41486]" />
                      {product.availability}
                    </span>
                    <p className="text-[11px] text-[#17133F]/55 mt-0.5">
                      Editable price placeholder
                    </p>
                  </div>
                </div>

                {/* Quantity + Actions */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-[#17105E]">Quantity</span>
                    <div className="inline-flex items-center rounded-full border border-[#351078]/20 bg-white p-1">
                      <button
                        type="button"
                        onClick={() => setFeaturedQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-extrabold text-[#17105E] tabular-nums">
                        {featuredQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFeaturedQty((q) => Math.min(50, q + 1))}
                        aria-label="Increase quantity"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => addToCart(product, featuredQty)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer mobilab-glow-pink"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#17105E] hover:bg-[#351078] text-white text-sm font-extrabold whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <span>Buy Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#351078]/10 flex items-center justify-between gap-4 text-sm">
                  <span className="font-handwritten text-2xl font-bold text-[#D41486]">
                    Your Health Matters.
                  </span>
                  <Link
                    to={product.route}
                    className="text-xs font-bold text-[#351078] hover:text-[#D41486] underline underline-offset-4"
                  >
                    Full Product Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
                Simple & Guided Process
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
                How It Works
              </h2>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#351078] hover:text-[#D41486] transition-colors"
            >
              <span>Read Official Usage Guidance</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative rounded-3xl p-7 sm:p-8 bg-gradient-to-br from-[#FDF8FC] to-[#F8DDF0]/35 border border-[#351078]/10"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#17105E] text-white text-sm font-extrabold tabular-nums mb-5">
                  {item.step}
                </span>
                <h3 className="text-lg font-extrabold text-[#17105E] tracking-tight">
                  {item.title}
                </h3>
                <p className="text-sm text-[#17133F]/80 mt-2.5 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE MOBILAB SECTION */}
      <section className="py-16 sm:py-20 bg-[#FDF8FC] border-y border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[320px] rounded-3xl overflow-hidden border border-[#351078]/10 mobilab-soft-shadow">
                <img
                  src="/src/assets/images/mobilab_healthcare_editorial_1796738411574.jpg"
                  alt="Nigerian female healthcare specialist in a modern Mobilab wellness environment"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
                  Why Choose Mobilab
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight text-balance">
                  Because Your Health Matters.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {WHY_CHOOSE_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div
                      key={point.title}
                      className="bg-white rounded-2xl p-5 border border-[#351078]/10"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center mb-3.5">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-extrabold text-[#17105E]">{point.title}</h3>
                      <p className="text-sm text-[#17133F]/75 mt-1.5 leading-relaxed">
                        {point.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
              Customer Experience
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
              Privacy-First Ordering Experience
            </h2>
            <p className="text-xs text-[#17133F]/60 mt-2">
              Sample review placeholders shown below until verified Mobilab customer reviews are supplied.
            </p>
          </div>

          <div className="relative bg-[#FDF8FC] rounded-3xl p-7 sm:p-10 border border-[#351078]/10 mobilab-soft-shadow">
            <AnimatePresence mode="wait">
              <motion.div
                key={PLACEHOLDER_TESTIMONIALS[testimonialIdx].id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.22 }}
                className="text-center max-w-2xl mx-auto space-y-4"
              >
                <p className="text-xs font-semibold text-[#351078]">
                  {PLACEHOLDER_TESTIMONIALS[testimonialIdx].label}
                </p>
                <blockquote className="text-lg sm:text-xl font-semibold text-[#17105E] leading-relaxed">
                  “{PLACEHOLDER_TESTIMONIALS[testimonialIdx].quote}”
                </blockquote>
                <div className="text-sm font-bold text-[#D41486]">
                  {PLACEHOLDER_TESTIMONIALS[testimonialIdx].name} ·{' '}
                  <span className="text-[#17133F]/70 font-medium">
                    {PLACEHOLDER_TESTIMONIALS[testimonialIdx].location}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={prevTestimonial}
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full bg-white border border-[#351078]/15 flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                {PLACEHOLDER_TESTIMONIALS.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTestimonialIdx(idx)}
                    aria-label={`View testimonial ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === testimonialIdx ? 'w-7 bg-[#D41486]' : 'w-2.5 bg-[#351078]/20'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextTestimonial}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full bg-white border border-[#351078]/15 flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CALL TO ACTION SECTION */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto rounded-[2rem] mobilab-cta-gradient px-6 py-12 sm:px-12 sm:py-16 text-center text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#F8DDF0]/15 blur-2xl"
          />
          <div className="relative max-w-2xl mx-auto space-y-5">
            <Sparkles className="w-8 h-8 text-[#F8DDF0] mx-auto" />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              Take a Step Towards Protecting Your Health.
            </h2>
            <p className="text-base sm:text-lg text-[#F8DDF0]">
              Explore the Mobilab HPV E6/E7 OncoProtein Rapid Test.
            </p>
            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white text-[#17105E] hover:bg-[#F8DDF0] text-sm font-extrabold tracking-wide transition-colors shadow-lg"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
