import { Link } from 'react-router-dom';
import { Globe, Instagram, Mail, Phone } from 'lucide-react';
import MobilabLogo from './MobilabLogo.jsx';
import { BRAND_INFO } from '../data/products.js';

export default function Footer() {
  return (
    <footer className="bg-[#17105E] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <MobilabLogo variant="light" showSubtext />
            </Link>
            <p className="font-handwritten text-2xl text-[#F8DDF0] pt-1">
              Because your health matters.
            </p>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Mobilab (Mobile Diagnostics Lab) provides accessible, privacy-conscious diagnostic
              self-testing solutions and cervical health awareness across Nigeria.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold tracking-wide text-[#F8DDF0] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-[#F8DDF0] mb-4">Policies & Care</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-white transition-colors">
                  Return and Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-[#F8DDF0] mb-4">Contact Mobilab</h3>
            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <a
                  href={BRAND_INFO.phoneHref}
                  className="inline-flex items-center gap-2.5 hover:text-[#F8DDF0] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#D41486] shrink-0" />
                  <span>{BRAND_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#F8DDF0] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#D41486] shrink-0" />
                  <span>{BRAND_INFO.email}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-white/85">
                <Globe className="w-4 h-4 text-[#D41486] shrink-0" />
                <span>{BRAND_INFO.website}</span>
              </li>
              <li>
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#F8DDF0] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#D41486] shrink-0" />
                  <span>{BRAND_INFO.instagramHandle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-white/65">
          <p>© 2026 Mobilab – Mobile Diagnostics Lab. All Rights Reserved.</p>
          <p className="max-w-xl leading-relaxed">
            Diagnostic screening products do not replace professional medical advice, diagnosis, or clinical examination.
          </p>
        </div>
      </div>
    </footer>
  );
}
