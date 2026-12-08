import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { CartProvider, useCart } from './context/CartContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton.jsx';
import HomePage from './pages/HomePage.jsx';
import ShopPage from './pages/ShopPage.jsx';
import ProductDetailsPage from './pages/ProductDetailsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import HowItWorksPage from './pages/HowItWorksPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrderSuccessPage from './pages/OrderSuccessPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import PolicyPage from './pages/PolicyPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function CartToast() {
  const { toastMessage, setToastMessage } = useCart();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-20 right-5 z-50 max-w-sm bg-[#17105E] text-white rounded-2xl px-4 py-3.5 shadow-xl border border-white/15 flex items-center gap-3"
          role="status"
        >
          <CheckCircle2 className="w-5 h-5 text-[#F8DDF0] shrink-0" />
          <div className="flex-1 text-xs font-semibold leading-snug">
            <p>{toastMessage}</p>
            <Link
              to="/cart"
              onClick={() => setToastMessage('')}
              className="text-[#F8DDF0] underline underline-offset-2 font-bold mt-0.5 inline-block"
            >
              View Cart
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NotFoundPage() {
  return (
    <div className="py-24 px-4 text-center max-w-lg mx-auto space-y-4">
      <h1 className="text-4xl font-extrabold text-[#17105E]">Page Not Found</h1>
      <p className="text-sm text-[#17133F]/75">
        The Mobilab page you requested could not be found. Return to our homepage or shop.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          to="/"
          className="px-6 py-3 rounded-full bg-[#D41486] text-white text-sm font-bold"
        >
          Go Home
        </Link>
        <Link
          to="/shop"
          className="px-6 py-3 rounded-full border border-[#351078]/20 text-[#17105E] text-sm font-bold"
        >
          Visit Shop
        </Link>
      </div>
    </div>
  );
}

function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#17133F]">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-success" element={<OrderSuccessPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
            <Route path="/terms-and-conditions" element={<PolicyPage type="terms" />} />
            <Route path="/refund-policy" element={<PolicyPage type="refund" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloatingButton />
      <CartToast />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppShell />
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
