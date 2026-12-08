import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, User, X, ArrowRight } from 'lucide-react';
import MobilabLogo from './MobilabLogo.jsx';
import { useCart } from '../context/CartContext.jsx';
import { PRODUCTS, formatNaira } from '../data/products.js';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact' },
];

const QUICK_PAGES = [
  { title: 'HPV E6/E7 OncoProtein Rapid Test', subtitle: 'Product Details & Specifications', to: '/product/hpv-test' },
  { title: 'How It Works & Official Usage Guide', subtitle: 'Understanding HPV E6/E7 screening & FAQs', to: '/how-it-works' },
  { title: 'About Mobilab', subtitle: 'Mobile Diagnostics Lab mission & awareness', to: '/about' },
  { title: 'Contact Mobilab Support', subtitle: 'Phone 08070499884 · WhatsApp · Email', to: '/contact' },
];

export default function Header() {
  const { itemCount, openDrawer } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();
  const matchedProducts = PRODUCTS.filter(
    (p) =>
      !normalizedQuery ||
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.shortDescription.toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery)
  );
  const matchedPages = QUICK_PAGES.filter(
    (item) =>
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.subtitle.toLowerCase().includes(normalizedQuery)
  );

  const handleNavigate = (to) => {
    setSearchOpen(false);
    setMobileOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#351078]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Left: Brand Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D41486] rounded-lg shrink-0"
            aria-label="Mobilab Home"
          >
            <MobilabLogo />
          </Link>

          {/* Center: Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#D41486]'
                      : 'text-[#17133F]/80 hover:text-[#17105E]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#D41486] rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Mobilab products and pages"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to="/account"
              aria-label="My Orders and Account"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping cart with ${itemCount} items`}
              className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#D41486] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                  {itemCount}
                </span>
              )}
            </button>

            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#D41486] hover:bg-[#b81073] text-white text-sm font-bold whitespace-nowrap shrink-0 transition-all duration-150 shadow-sm hover:shadow-md"
            >
              Shop Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#17105E] hover:bg-[#F8DDF0]/60 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden border-t border-[#351078]/10 bg-white px-4 py-4 shadow-lg"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#F8DDF0]/70 text-[#D41486]'
                          : 'text-[#17133F] hover:bg-[#F8DDF0]/30'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-xl text-base font-semibold text-[#17133F] hover:bg-[#F8DDF0]/30 transition-colors"
                >
                  Orders & Account
                </Link>
              </nav>
              <div className="mt-4 pt-4 border-t border-[#351078]/10 flex gap-3">
                <Link
                  to="/shop"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center py-3 px-4 rounded-full bg-[#D41486] text-white text-sm font-bold"
                >
                  Shop Now
                </Link>
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center py-3 px-4 rounded-full border border-[#351078]/20 text-[#17105E] text-sm font-bold tabular-nums"
                >
                  Cart ({itemCount})
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-[#17105E]/50 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -10 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#351078]/10 overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#351078]/10">
                <Search className="w-5 h-5 text-[#351078]" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search HPV E6/E7 test, instructions, contact..."
                  className="flex-1 bg-transparent text-sm sm:text-base text-[#17133F] placeholder:text-[#17133F]/45 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#17133F]/60 hover:bg-[#F8DDF0]/50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 max-h-[65vh] overflow-y-auto space-y-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#351078]/70 mb-2">
                    Diagnostic Products
                  </p>
                  {matchedProducts.length > 0 ? (
                    <div className="space-y-2">
                      {matchedProducts.map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleNavigate(product.route)}
                          className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-[#F8DDF0]/35 text-left transition-colors cursor-pointer"
                        >
                          <img
                            src={product.images[0].src}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 rounded-lg object-cover bg-[#F8DDF0]/30 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-[#17105E] truncate">{product.name}</p>
                            <p className="text-xs text-[#17133F]/70 mt-0.5 tabular-nums">
                              {formatNaira(product.unitPrice)} · {product.availability}
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#D41486] shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-[#17133F]/60 py-2">No products matched your search.</p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#351078]/70 mb-2">
                    Helpful Pages
                  </p>
                  <div className="space-y-1">
                    {matchedPages.map((page) => (
                      <button
                        key={page.to}
                        type="button"
                        onClick={() => handleNavigate(page.to)}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#F8DDF0]/35 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#17105E]">{page.title}</p>
                          <p className="text-xs text-[#17133F]/65">{page.subtitle}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#351078]/60 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
