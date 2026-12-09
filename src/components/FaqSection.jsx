import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search } from 'lucide-react';
import { FAQ_SECTIONS, MOBILAB_FAQS } from '../data/faqs.js';

export default function FaqSection() {
  const [activeSection, setActiveSection] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openNumber, setOpenNumber] = useState(1);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFaqs = MOBILAB_FAQS.filter((faq) => {
    const matchesSection = activeSection === 'all' || faq.sectionId === activeSection;
    if (!matchesSection) return false;
    if (!normalizedQuery) return true;
    const inQuestion = faq.question.toLowerCase().includes(normalizedQuery);
    const inParagraphs = faq.paragraphs.some((p) => p.toLowerCase().includes(normalizedQuery));
    const inBullets = (faq.bullets || []).some((b) => b.toLowerCase().includes(normalizedQuery));
    return inQuestion || inParagraphs || inBullets;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#D41486] mb-1.5">
            Mobile Diagnostics Nigeria Limited (MDNL)
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17105E]">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#17133F]/75 mt-1">
            MobiLab HPV Oncoprotein E6/E7 Rapid Test — Public and Customer Information
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#351078]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs..."
            aria-label="Search Frequently Asked Questions"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#FDF8FC] border border-[#351078]/15 text-xs font-medium text-[#17133F] focus:outline-none focus:border-[#D41486]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FAQ_SECTIONS.map((sec) => {
          const active = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#17105E] text-white'
                  : 'bg-[#FDF8FC] border border-[#351078]/12 text-[#17133F]/80 hover:border-[#351078]/35'
              }`}
            >
              {sec.title}
            </button>
          );
        })}
      </div>

      {/* Questions List */}
      {filteredFaqs.length > 0 ? (
        <div className="space-y-3">
          {filteredFaqs.map((faq) => {
            const isOpen = openNumber === faq.number;
            return (
              <div
                key={faq.number}
                className="rounded-2xl border border-[#351078]/12 bg-[#FDF8FC] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenNumber(isOpen ? -1 : faq.number)}
                  aria-expanded={isOpen}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-[#D41486] mb-0.5">
                      {faq.sectionTitle}
                    </span>
                    <span className="font-bold text-[#17105E] text-sm sm:text-base">
                      {faq.number}. {faq.question}
                    </span>
                  </div>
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
                      <div className="px-5 sm:px-6 pb-5 space-y-2.5 text-sm text-[#17133F]/85 leading-relaxed">
                        {faq.paragraphs.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                        {faq.bullets && (
                          <ul className="list-disc pl-5 space-y-1.5 pt-1">
                            {faq.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#351078]/12 bg-[#FDF8FC] p-8 text-center">
          <p className="text-sm font-bold text-[#17105E]">
            No questions matched “{searchQuery}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveSection('all');
              setSearchQuery('');
            }}
            className="mt-2 text-xs font-extrabold text-[#D41486] underline underline-offset-4 cursor-pointer"
          >
            Show all 30 questions
          </button>
        </div>
      )}
    </div>
  );
}
