import { motion } from 'framer-motion';
import { BRAND_INFO } from '../data/products.js';

export default function WhatsAppFloatingButton() {
  return (
    <motion.a
      href={BRAND_INFO.whatsappProductEnquiry}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Mobilab on WhatsApp"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.2 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white px-4 py-3 shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17105E]"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.85 16.03C17.61 16.71 16.45 17.33 15.88 17.42C15.37 17.5 14.72 17.53 14.01 17.3C13.57 17.16 13.01 16.97 12.3 16.66C9.29 15.36 7.33 12.31 7.18 12.11C7.03 11.91 5.96 10.49 5.96 9.02C5.96 7.55 6.73 6.83 7 6.53C7.27 6.23 7.59 6.16 7.79 6.16C7.99 6.16 8.19 6.16 8.37 6.17C8.56 6.18 8.81 6.1 9.06 6.7C9.31 7.31 9.92 8.78 9.99 8.93C10.07 9.08 10.12 9.26 10.02 9.46C9.92 9.66 9.87 9.78 9.72 9.96C9.57 10.14 9.4 10.36 9.27 10.5C9.12 10.65 8.96 10.82 9.14 11.12C9.32 11.42 9.93 12.42 10.84 13.23C12.01 14.27 13 14.6 13.3 14.75C13.6 14.9 13.78 14.87 13.96 14.67C14.14 14.47 14.72 13.79 14.92 13.49C15.12 13.19 15.32 13.24 15.6 13.34C15.88 13.44 17.37 14.17 17.67 14.32C17.97 14.47 18.17 14.55 18.24 14.67C18.32 14.8 18.32 15.35 17.85 16.03Z" />
      </svg>
      <span className="hidden sm:inline text-sm font-bold whitespace-nowrap">
        WhatsApp Us
      </span>
    </motion.a>
  );
}
