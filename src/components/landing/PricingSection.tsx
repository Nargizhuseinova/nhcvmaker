import React from 'react';
import { Check } from 'lucide-react';
import { t } from '@/i18n/translations';

interface PricingSectionProps {
  lang: string;
  onGetPro: () => void;
  onStartFree: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ lang, onGetPro, onStartFree }) => {
  return (
    <section className="section-container" id="pricing">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>{t(lang, 'pricingTitle')}</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>{t(lang, 'free')}</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '2rem' }}>$0</div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {['freeItem1', 'freeItem2', 'freeItem3', 'freeItem4'].map(key => (
              <li key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary, #666)' }}>
                <Check size={16} color="#10b981" /> {t(lang, key)}
              </li>
            ))}
          </ul>
          <button className="btn btn-outline" style={{ width: '100%', padding: '0.75rem' }} onClick={onStartFree}>
            {t(lang, 'startFree')}
          </button>
        </div>

        <div className="card" style={{ background: '#111', color: '#fff', border: 'none', position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <div style={{ position: 'absolute', top: -12, right: 24, background: '#007cf0', color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
            {t(lang, 'bestValue')}
          </div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Pro · {t(lang, 'lifetime')}</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '2rem' }}>$2</div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
            {['proItem1', 'proItem2', 'proItem3', 'proItem4'].map(key => (
              <li key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ccc' }}>
                <Check size={16} color="#00dfd8" /> {t(lang, key)}
              </li>
            ))}
          </ul>
          <button className="btn" style={{ width: '100%', padding: '0.75rem', background: '#fff', color: '#111' }} onClick={onGetPro}>
            {t(lang, 'getPro')}
          </button>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
