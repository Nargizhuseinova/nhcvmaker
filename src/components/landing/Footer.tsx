import React from 'react';
import { Sparkles } from 'lucide-react';
import { t } from '@/i18n/translations';

export const Footer: React.FC<{ lang: string }> = ({ lang }) => {
  return (
    <footer style={{ borderTop: '1px solid var(--border-color, #eaeaea)', padding: '4rem 2rem 2rem', background: 'var(--bg-primary, #fff)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '4rem' }}>
        <div style={{ flex: 1, minWidth: '250px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem', marginBottom: '1rem' }}>
            <Sparkles size={24} color="#007cf0" />
            Nova
          </div>
          <p style={{ color: 'var(--text-secondary, #666)', fontSize: '0.875rem' }}>
            {t(lang, 'footerDesc')}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>{t(lang, 'footerProduct')}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary, #666)' }}>
              <li>{t(lang, 'navTemplates')}</li>
              <li>{t(lang, 'navFeatures')}</li>
              <li>{t(lang, 'navPricing')}</li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>{t(lang, 'footerCompany')}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary, #666)' }}>
              <li>{t(lang, 'footerAbout')}</li>
              <li>{t(lang, 'footerBlog')}</li>
              <li>{t(lang, 'footerCareers')}</li>
            </ul>
          </div>
          <div>
            <h4 style={{ fontWeight: 600, marginBottom: '1rem' }}>{t(lang, 'footerLegal')}</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary, #666)' }}>
              <li>{t(lang, 'footerPrivacy')}</li>
              <li>{t(lang, 'footerTerms')}</li>
            </ul>
          </div>
        </div>
      </div>
      <div style={{ maxWidth: '1200px', margin: '4rem auto 0', paddingTop: '2rem', borderTop: '1px solid var(--border-color, #eaeaea)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary, #666)', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
        <div>© {new Date().getFullYear()} Nova CV Maker. All rights reserved.</div>
        <div style={{ fontSize: '0.8125rem', opacity: 0.85, fontWeight: 500 }}>
          Created by <span style={{ color: '#007cf0', fontWeight: 600 }}>Nargiz Huseynova</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
