import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Languages } from 'lucide-react';
import { t } from '@/i18n/translations';

const langs = [
  { code: 'en', flag: '🇬🇧', text: 'Software Engineer' },
  { code: 'az', flag: '🇦🇿', text: 'Proqram Təminatı Mühəndisi' },
  { code: 'tr', flag: '🇹🇷', text: 'Yazılım Mühendisi' }
];

export const LanguageMorphDemo: React.FC<{ lang: string }> = ({ lang }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % langs.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="section-container" style={{ background: '#111', color: '#fff', borderRadius: '24px', margin: '2rem auto' }}>
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#00dfd8' }}>
            <Languages size={24} />
            <span style={{ fontWeight: 600 }}>{t(lang, 'langKicker')}</span>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>
            {t(lang, 'langTitle')}
          </h2>
          <p style={{ color: '#999', fontSize: '1.125rem' }}>
            {t(lang, 'langText')}
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="mini-cv" style={{ background: '#222', color: '#fff', width: '100%', maxWidth: '350px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ fontSize: '24px' }}>{langs[index].flag}</div>
            </div>
            <div className="mini-cv-header" style={{ borderBottomColor: '#444' }}>
              <div className="mini-cv-title" style={{ fontSize: '18px' }}>Alex Johnson</div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  style={{ color: '#00dfd8', fontWeight: 500 }}
                >
                  {langs[index].text}
                </motion.div>
              </AnimatePresence>
            </div>
             <div className="mini-cv-line w-full" style={{ background: '#444' }}></div>
             <div className="mini-cv-line w-full" style={{ background: '#444' }}></div>
             <div className="mini-cv-line w-half" style={{ background: '#444' }}></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LanguageMorphDemo;
