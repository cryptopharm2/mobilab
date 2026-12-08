import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition.jsx';
import { BRAND_INFO } from '../data/products.js';

const POLICIES = {
  privacy: {
    eyebrow: 'Privacy & Confidentiality',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you place an order or submit an enquiry on Mobilab, we collect only the contact and delivery details needed to process and coordinate your request—such as your name, phone number, email address, and delivery address.',
      },
      {
        heading: 'Discreet Handling',
        body: 'Mobilab respects the personal nature of health screening products. Order information is handled confidentially and used solely for customer support, order fulfillment, and payment verification.',
      },
      {
        heading: 'Contact Regarding Privacy',
        body: `For any privacy questions or data removal requests, email ${BRAND_INFO.email} or call ${BRAND_INFO.phoneDisplay}.`,
      },
    ],
  },
  terms: {
    eyebrow: 'Storefront Guidelines',
    title: 'Terms and Conditions',
    sections: [
      {
        heading: 'Intended Product Use',
        body: 'All Mobilab diagnostic products must be stored, handled, and used strictly according to the manufacturer’s official Instructions for Use supplied inside the sealed kit.',
      },
      {
        heading: 'Medical Guidance Disclaimer',
        body: 'Information presented on this website is educational and does not constitute medical advice or diagnosis. Always seek evaluation from a licensed healthcare professional regarding test results or symptoms.',
      },
      {
        heading: 'Pricing & Order Confirmation',
        body: 'Product availability and pricing in Nigerian Naira (₦) are subject to official confirmation by Mobilab prior to dispatch when test/demo pricing placeholders are displayed.',
      },
    ],
  },
  refund: {
    eyebrow: 'Customer Care',
    title: 'Return and Refund Policy',
    sections: [
      {
        heading: 'Sealed Diagnostic Kits',
        body: 'For health and safety integrity, diagnostic test kits may only be considered for return or replacement if the outer packaging arrives damaged, tampered with, or incorrect upon delivery.',
      },
      {
        heading: 'Reporting an Issue',
        body: `Please contact Mobilab support within 48 hours of delivery on ${BRAND_INFO.phoneDisplay} or ${BRAND_INFO.email} with your order reference so our team can assist promptly.`,
      },
    ],
  },
};

export default function PolicyPage({ type = 'privacy' }) {
  const content = POLICIES[type] || POLICIES.privacy;

  return (
    <PageTransition>
      <section className="mobilab-hero-gradient border-b border-[#351078]/10 py-12 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
            {content.eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17105E] tracking-tight">
            {content.title}
          </h1>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {content.sections.map((sec) => (
            <div
              key={sec.heading}
              className="rounded-3xl p-6 sm:p-8 bg-[#FDF8FC] border border-[#351078]/10 space-y-2"
            >
              <h2 className="text-lg font-extrabold text-[#17105E]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#17133F]/80 leading-relaxed">{sec.body}</p>
            </div>
          ))}

          <div className="pt-4">
            <Link
              to="/shop"
              className="inline-flex items-center px-6 py-3 rounded-full bg-[#D41486] text-white text-sm font-bold"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
