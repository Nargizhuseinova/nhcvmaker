import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { t } from '@/i18n/translations';

const faqs = [
  { q: 'faq1q', a: 'faq1a' },
  { q: 'faq2q', a: 'faq2a' },
  { q: 'faq3q', a: 'faq3a' },
  { q: 'faq4q', a: 'faq4a' },
];

export const FaqSection: React.FC<{ lang: string }> = ({ lang }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="section-container">
      <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '3rem', textAlign: 'center' }}>
        {t(lang, 'faqTitle')}
      </h2>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        {faqs.map((faq, i) => (
          <div key={i} className="faq-item">
            <button
              type="button"
              className="faq-question"
              aria-expanded={openIndex === i}
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <span>{t(lang, faq.q)}</span>
              <motion.div animate={{ rotate: openIndex === i ? 180 : 0 }}>
                <ChevronDown size={20} />
              </motion.div>
            </button>
            <AnimatePresence>
              {openIndex === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ overflow: 'hidden' }}
                >
                  <p style={{ paddingBottom: '1.5rem', color: 'var(--text-secondary, #666)' }}>
                    {t(lang, faq.a)}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FaqSection;
