import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  ChevronDown,
  Microscope,
  Stethoscope,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { PRODUCTS } from '../data/products.js';

export default function HowItWorksPage() {
  const product = PRODUCTS[0];
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D41486]">
              Educational Guide
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#17105E] tracking-tight text-balance">
              Understanding the HPV E6/E7 OncoProtein Rapid Test
            </h1>
            <p className="text-base sm:text-lg text-[#17133F]/80 leading-relaxed">
              Learn what HPV E6/E7 oncoproteins are, what this screening kit is designed to detect,
              and why following the manufacturer’s official instructions and consulting a healthcare
              provider are essential.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-5 border border-[#351078]/10 mobilab-soft-shadow">
              <img
                src="/src/assets/images/mobilab_product_kit_studio_1796738411283.jpg"
                alt="Mobilab HPV E6/E7 OncoProtein Rapid Test kit box and cassette"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-contain rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl p-7 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center">
                <Microscope className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-extrabold text-[#17105E]">What the Product Is</h2>
              <p className="text-sm text-[#17133F]/80 leading-relaxed">
                The Mobilab HPV E6/E7 OncoProtein Rapid Test is a self-testing rapid diagnostic kit
                designed for convenient, private personal screening in accordance with the enclosed
                manufacturer instructions.
              </p>
            </div>

            <div className="rounded-3xl p-7 bg-[#FDF8FC] border border-[#351078]/10 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F8DDF0] text-[#351078] flex items-center justify-center">
                <BookOpenCheck className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-extrabold text-[#17105E]">
                What HPV E6/E7 Oncoproteins Are
              </h2>
              <p className="text-sm text-[#17133F]/80 leading-relaxed">
                E6 and E7 are specific proteins (oncoproteins) produced by certain high-risk types
                of human papillomavirus (HPV). This rapid test is designed to detect the presence of
                HPV E6/E7 oncoproteins associated with certain high-risk HPV types.
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-7 sm:p-9 bg-[#FDF8FC] border border-[#351078]/12 space-y-4">
            <h2 className="text-2xl font-extrabold text-[#17105E]">
              Following the Manufacturer’s Official Instructions
            </h2>
            <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">
              Do not rely on general summaries or assumptions when performing a self-test. Every
              sealed Mobilab HPV E6/E7 OncoProtein Rapid Test kit contains the official
              manufacturer’s Instructions for Use (IFU). Read and follow those verified steps
              carefully—including preparation, timing, and reading the result window.
            </p>
            <ul className="space-y-2.5 text-sm text-[#17133F]/80 pt-1">
              {product.usageInformation.map((step, index) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#17105E] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Medical Assessment Notice */}
          <div className="rounded-3xl p-7 sm:p-8 bg-[#F8DDF0]/45 border border-[#D41486]/30 space-y-3">
            <div className="flex items-center gap-3">
              <Stethoscope className="w-6 h-6 text-[#D41486] shrink-0" />
              <h2 className="text-xl font-extrabold text-[#17105E]">
                Screening Does Not Replace Professional Medical Assessment
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#17133F]/85 leading-relaxed">
              This test does <strong>not</strong> diagnose cervical cancer, and a negative result
              does <strong>not</strong> rule out cervical cancer or high-risk HPV infection. Always
              discuss your results, symptoms, and routine cervical screening schedule with a
              licensed doctor or qualified healthcare professional.
            </p>
            <div className="flex items-start gap-2.5 pt-2 text-xs text-[#351078] font-semibold">
              <AlertTriangle className="w-4 h-4 text-[#D41486] shrink-0 mt-0.5" />
              <span>
                Seek prompt clinical evaluation if you experience any unusual symptoms or receive a
                reactive/positive or invalid result.
              </span>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="pt-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17105E] mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {product.faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-2xl border border-[#351078]/12 bg-[#FDF8FC] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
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

          <div className="pt-4 text-center">
            <Link
              to="/product/hpv-test"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-extrabold transition-colors mobilab-glow-pink"
            >
              <span>View HPV E6/E7 Rapid Test</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
