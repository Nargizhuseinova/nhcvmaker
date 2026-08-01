import React from 'react';
import { ArrowRight } from 'lucide-react';
import { t } from '@/i18n/translations';

export const CtaSection: React.FC<{ lang: string, onCreateCv: () => void }> = ({ lang, onCreateCv }) => {
  return (
    <section style={{ padding: '6rem 2rem', background: 'linear-gradient(135deg, #007cf0, #00dfd8)', color: '#fff', textAlign: 'center' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
          {t(lang, 'ctaTitle')}
        </h2>
        <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '3rem' }}>
          {t(lang, 'ctaText')}
        </p>
        <button className="btn" style={{ background: '#fff', color: '#111', padding: '1rem 2rem', fontSize: '1.125rem' }} onClick={onCreateCv}>
          {t(lang, 'createFree')} <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );
};

export default CtaSection;
