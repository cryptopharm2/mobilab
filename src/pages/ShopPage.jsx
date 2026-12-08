import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, Search, ShieldCheck } from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import ProductCard from '../components/ProductCard.jsx';
import {
  BRAND_INFO,
  PRICING_CONFIG,
  PRODUCTS,
  STORE_CATEGORIES,
} from '../data/products.js';

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      activeCategory === 'all' || product.categoryId === activeCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.shortDescription.toLowerCase().includes(q) ||
      product.packLabel.toLowerCase().includes(q) ||
      product.sku.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
              Mobilab Online Store
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#17105E] tracking-tight">
              Shop Diagnostic Products
            </h1>
            <p className="text-sm sm:text-base text-[#17133F]/80 mt-2.5 leading-relaxed">
              Choose single self-test kits or multi-pack bundles with discreet delivery across
              Nigeria.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#351078]/15">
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
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search kits or SKU..."
                aria-label="Search diagnostic products"
                className="w-full sm:w-52 pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#351078]/15 text-xs font-medium text-[#17133F] focus:outline-none focus:border-[#D41486]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-8 border-b border-[#351078]/10">
            <p className="text-sm text-[#17133F]/75 font-semibold tabular-nums">
              Showing {filteredProducts.length} of {PRODUCTS.length} items
            </p>
            <p className="text-xs text-[#351078] font-medium">
              {PRICING_CONFIG.pricingNote}
            </p>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-[#FDF8FC] border border-[#351078]/10 p-10 text-center space-y-3">
              <p className="text-base font-extrabold text-[#17105E]">
                No products matched your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setQuery('');
                }}
                className="px-5 py-2.5 rounded-full bg-[#D41486] text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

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
