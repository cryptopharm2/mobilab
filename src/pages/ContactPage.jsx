import { useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import { BRAND_INFO } from '../data/products.js';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send your message. Please try again.');
        setSubmitting(false);
        return;
      }
      setSubmittedRef(data.reference);
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch {
      setError('Network error sending your message. Please call or WhatsApp us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-2">
            Customer Support
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#17105E] tracking-tight">
            Contact Mobilab
          </h1>
          <p className="text-base sm:text-lg text-[#17133F]/80 mt-3 max-w-2xl leading-relaxed">
            Have a question about the HPV E6/E7 OncoProtein Rapid Test, order delivery, or official
            pricing? Reach out to Mobilab – Mobile Diagnostics Lab directly.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl p-7 bg-[#FDF8FC] border border-[#351078]/10 space-y-5">
              <h2 className="text-xl font-extrabold text-[#17105E]">Direct Channels</h2>

              <div className="space-y-4 text-sm">
                <a
                  href={BRAND_INFO.phoneHref}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#351078]/10 hover:border-[#D41486] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-[#17133F]/60 font-semibold">
                      Click to Call
                    </span>
                    <span className="font-extrabold text-[#17105E] tabular-nums">
                      {BRAND_INFO.phoneDisplay}
                    </span>
                  </div>
                </a>

                <a
                  href={`mailto:${BRAND_INFO.email}`}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#351078]/10 hover:border-[#D41486] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#351078] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs text-[#17133F]/60 font-semibold">Email</span>
                    <span className="font-bold text-[#17105E] break-all">
                      {BRAND_INFO.email}
                    </span>
                  </div>
                </a>

                <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#351078]/10">
                  <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#D41486] flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-[#17133F]/60 font-semibold">Website</span>
                    <span className="font-bold text-[#17105E]">{BRAND_INFO.website}</span>
                  </div>
                </div>

                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#351078]/10 hover:border-[#D41486] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F8DDF0] text-[#351078] flex items-center justify-center shrink-0">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-xs text-[#17133F]/60 font-semibold">Instagram</span>
                    <span className="font-bold text-[#17105E]">{BRAND_INFO.instagramHandle}</span>
                  </div>
                </a>
              </div>

              <a
                href={BRAND_INFO.whatsappProductEnquiry}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white text-sm font-extrabold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>

            {/* Google Maps Location Placeholder */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-[#17105E] to-[#351078] text-white space-y-3">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#F8DDF0]" />
                <h3 className="text-base font-extrabold">Nigeria Service & Dispatch Coverage</h3>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                Google Maps location embed placeholder — Mobilab dispatch coordinates deliveries
                across Nigeria. Contact {BRAND_INFO.phoneDisplay} for exact pickup or courier details
                in your state.
              </p>
              <div className="h-32 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-xs font-semibold text-[#F8DDF0]">
                Map Pin Placeholder · Nigeria Nationwide Logistics
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#351078]/12 mobilab-soft-shadow">
              <h2 className="text-2xl font-extrabold text-[#17105E] mb-2">Send Us a Message</h2>
              <p className="text-sm text-[#17133F]/75 mb-6">
                Fill out the form below and our support desk will follow up promptly.
              </p>

              {submittedRef ? (
                <div className="rounded-2xl p-6 bg-[#FDF8FC] border border-[#D41486]/25 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#D41486] font-extrabold">
                    <CheckCircle2 className="w-6 h-6" />
                    <span>Message Sent Successfully</span>
                  </div>
                  <p className="text-sm text-[#17133F]/80 leading-relaxed">
                    Thank you for contacting Mobilab. Your enquiry reference is{' '}
                    <strong className="text-[#17105E] tabular-nums">{submittedRef}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef('')}
                    className="text-sm font-bold text-[#351078] hover:text-[#D41486] underline underline-offset-4 cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-bold text-[#17105E] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-bold text-[#17105E] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm focus:outline-none focus:border-[#D41486]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-xs font-bold text-[#17105E] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="0807 049 9884"
                        className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm focus:outline-none focus:border-[#D41486]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-xs font-bold text-[#17105E] mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      value={form.message}
                      onChange={handleChange}
                      placeholder="How can Mobilab help you?"
                      className="w-full rounded-xl border border-[#351078]/20 px-4 py-3 text-sm focus:outline-none focus:border-[#D41486]"
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#D41486] hover:bg-[#b81073] disabled:opacity-60 text-white text-sm font-extrabold transition-colors cursor-pointer mobilab-glow-pink"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Submit Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
