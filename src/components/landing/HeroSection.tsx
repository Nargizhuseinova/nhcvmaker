import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { t } from '@/i18n/translations';

interface HeroSectionProps {
  lang: string;
  onCreateCv: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ lang, onCreateCv }) => {
  return (
    <section className="hero-section">
      <div style={{ flex: 1, maxWidth: '600px' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem', borderRadius: '999px', border: '1px solid var(--border-color, #eaeaea)', fontSize: '0.875rem', marginBottom: '2rem' }}
        >
          <span style={{ color: '#007cf0' }}>Nova CV Maker 2.0</span>
          <span style={{ width: 1, height: 12, background: 'var(--border-color, #eaeaea)' }}></span>
          <span>{t(lang, 'eyebrow')}</span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ fontSize: '4rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}
        >
          {t(lang, 'heroLine1')}<br />
          <span className="text-gradient">{t(lang, 'heroLine2')}</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ fontSize: '1.25rem', color: 'var(--text-secondary, #666)', marginBottom: '2.5rem', maxWidth: '480px' }}
        >
          {t(lang, 'heroText')}
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="hero-actions"
          style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '3rem' }}
        >
          <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }} onClick={onCreateCv}>
            {t(lang, 'createCv')} <ArrowRight size={18} />
          </button>
          <a href="#features" className="btn btn-outline" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem', textDecoration: 'none' }}>
            {t(lang, 'seeDemo')}
          </a>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}
        >
          <div style={{ display: 'flex' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', background: '#ccc', marginLeft: i === 1 ? 0 : -12, border: '2px solid var(--bg-primary, #fff)', zIndex: 5 - i, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, overflow: 'hidden' }}>
                 <img src={`https://i.pravatar.cc/100?img=${i}`} alt="user" style={{ width: '100%', height: '100%' }} />
              </div>
            ))}
          </div>
          <div>
            <div style={{ display: 'flex', color: '#fbbf24' }}>
              {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary, #666)' }}>
              {t(lang, 'trusted')}
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
        transition={{ duration: 0.8, y: { repeat: Infinity, duration: 4, ease: "easeInOut" } }}
        style={{ flex: 1, display: 'flex', justifyContent: 'center' }}
      >
        <div className="mini-cv">
          <div className="mini-cv-header">
            <div className="mini-cv-title">Alex Johnson</div>
            <div style={{ color: '#666' }}>Senior Product Designer</div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 2 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Experience</div>
              <div className="mini-cv-line w-full"></div>
              <div className="mini-cv-line w-full"></div>
              <div className="mini-cv-line w-half"></div>
              <div style={{ height: 8 }}></div>
              <div className="mini-cv-line w-full"></div>
              <div className="mini-cv-line w-half"></div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 8 }}>Skills</div>
              <div className="mini-cv-line w-full"></div>
              <div className="mini-cv-line w-full"></div>
              <div className="mini-cv-line w-full"></div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
