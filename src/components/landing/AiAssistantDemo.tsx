import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import { t } from '@/i18n/translations';

export const AiAssistantDemo: React.FC<{ lang: string }> = ({ lang }) => {
  const [enhanced, setEnhanced] = useState(false);
  
  const originalText = "I worked as a manager and made sure things were done on time. I helped increase sales.";
  const enhancedText = "Spearheaded cross-functional teams to ensure timely project delivery, resulting in a 25% increase in quarterly sales revenue.";

  return (
    <section className="section-container" style={{ background: 'var(--bg-secondary, #f8fafc)', borderRadius: '24px', margin: '2rem auto' }}>
      <div className="grid-2" style={{ alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#8b5cf6' }}>
            <Bot size={24} />
            <span style={{ fontWeight: 600 }}>Nova AI</span>
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>
            {t(lang, 'aiTitle')}
          </h2>
          <p style={{ color: 'var(--text-secondary, #666)', fontSize: '1.125rem', marginBottom: '2rem' }}>
            {t(lang, 'aiText')}
          </p>
          <button 
            className="btn btn-primary" 
            style={{ background: '#8b5cf6', color: '#fff' }}
            onClick={() => setEnhanced(!enhanced)}
          >
            <Sparkles size={16} />
            {enhanced ? t(lang, 'undo') : t(lang, 'aiEnhance')}
          </button>
        </div>

        <div className="card" style={{ minHeight: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={enhanced ? 'enhanced' : 'original'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              style={{ fontSize: '1.125rem', lineHeight: 1.6, color: enhanced ? 'var(--text)' : 'var(--text-secondary)', fontStyle: enhanced ? 'normal' : 'italic' }}
            >
              "{enhanced ? enhancedText : originalText}"
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default AiAssistantDemo;
