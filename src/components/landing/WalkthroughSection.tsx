import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Palette, Download } from 'lucide-react';
import { t } from '@/i18n/translations';

const steps = [
  { id: 'details', icon: Pencil, titleKey: 'step1Title', descKey: 'step1Text', defaultTitle: 'Enter details', defaultDesc: 'Fill in your experience and education.' },
  { id: 'design', icon: Palette, titleKey: 'step2Title', descKey: 'step2Text', defaultTitle: 'Choose design', defaultDesc: 'Select a premium template and customize colors.' },
  { id: 'download', icon: Download, titleKey: 'step3Title', descKey: 'step3Text', defaultTitle: 'Download PDF', defaultDesc: 'Export your ATS-friendly resume instantly.' },
];

export const WalkthroughSection: React.FC<{ lang: string }> = ({ lang }) => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="section-container">
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '2rem' }}>
            {t(lang, 'walkthroughTitle')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;
              return (
                <button
                  type="button"
                  key={step.id} 
                  className={`walkthrough-step ${isActive ? 'active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveStep(index)}
                >
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <div style={{ background: isActive ? '#007cf0' : 'transparent', color: isActive ? '#fff' : 'inherit', padding: '0.5rem', borderRadius: '8px', transition: 'all 0.3s ease' }}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>{t(lang, step.titleKey) || step.defaultTitle}</h3>
                      <p style={{ color: 'var(--text-secondary, #666)' }}>{t(lang, step.descKey) || step.defaultDesc}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
        <div style={{ height: '400px', background: 'var(--bg-secondary, #f8fafc)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', border: '1px solid var(--border-color, #eaeaea)' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              style={{ padding: '2rem', textAlign: 'center' }}
            >
              {activeStep === 0 && (
                <div style={{ background: '#fff', padding: '1rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '250px' }}>
                  <div style={{ height: 12, width: '40%', background: '#eee', marginBottom: 16, borderRadius: 4 }}></div>
                  <div style={{ height: 8, width: '100%', background: '#eee', marginBottom: 8, borderRadius: 4 }}></div>
                  <div style={{ height: 8, width: '100%', background: '#eee', marginBottom: 8, borderRadius: 4 }}></div>
                  <div style={{ height: 8, width: '80%', background: '#eee', borderRadius: 4 }}></div>
                </div>
              )}
              {activeStep === 1 && (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: '100px', height: '140px', background: '#fff', border: '2px solid #007cf0', borderRadius: '4px' }}></div>
                  <div style={{ width: '100px', height: '140px', background: '#fff', border: '1px solid #eaeaea', borderRadius: '4px' }}></div>
                </div>
              )}
              {activeStep === 2 && (
                <div style={{ background: '#fff', padding: '2rem', borderRadius: '50%', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Download size={48} color="#007cf0" />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default WalkthroughSection;
