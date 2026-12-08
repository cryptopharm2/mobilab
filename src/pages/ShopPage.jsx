import { Link } from 'react-router-dom';
import { PhoneCall, ShieldCheck } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { BRAND_INFO, PRICING_CONFIG, PRODUCTS } from '../data/products.js';

export default function ShopPage() {
  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
              Mobilab Online Store
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#17105E] tracking-tight">
              Shop Diagnostic Products
            </h1>
            <p className="text-base sm:text-lg text-[#17133F]/80 mt-3 leading-relaxed">
              Browse privacy-conscious rapid diagnostic self-testing products from Mobilab –
              Mobile Diagnostics Lab.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-[#351078]/10">
            <p className="text-sm text-[#17133F]/75 font-medium tabular-nums">
              Showing {PRODUCTS.length} diagnostic {PRODUCTS.length === 1 ? 'product' : 'products'}
            </p>
            <p className="text-xs text-[#351078] font-medium">
              {PRICING_CONFIG.pricingNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Support Banner */}
          <div className="mt-14 rounded-3xl bg-[#FDF8FC] border border-[#351078]/10 p-7 sm:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#17105E]">
                  Need Order Assistance or Bulk Inquiries?
                </h2>
                <p className="text-sm text-[#17133F]/75 mt-1">
                  Contact our Mobilab support team on {BRAND_INFO.phoneDisplay} or chat via WhatsApp
                  for pricing confirmation and delivery scheduling.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={BRAND_INFO.whatsappProductEnquiry}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-bold transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>WhatsApp Support</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center px-5 py-3 rounded-full border border-[#351078]/20 text-[#17105E] hover:bg-[#F8DDF0]/40 text-sm font-bold transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
