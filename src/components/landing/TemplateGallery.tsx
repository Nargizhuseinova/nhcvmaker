import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { t } from '@/i18n/translations';

const templates = [
  { id: 'minimal', nameKey: 'builderTemplateMinimal', color: '#333' },
  { id: 'modern', nameKey: 'builderTemplateModern', color: '#007cf0' },
  { id: 'corporate', nameKey: 'builderTemplateCorporate', color: '#8b5cf6' },
];

export const TemplateGallery: React.FC<{ lang: string }> = ({ lang }) => {
  const [activeTheme, setActiveTheme] = useState(templates[0]);

  return (
    <section className="section-container" id="templates">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>{t(lang, 'templateTitle')}</h2>
        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '1.125rem' }}>{t(lang, 'templateText')}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        {templates.map(tpl => (
          <motion.button
            type="button"
            key={tpl.id}
            className="template-card"
            aria-pressed={activeTheme.id === tpl.id}
            whileHover={{ y: -5 }}
            style={{ 
              background: 'var(--surface)',
              borderRadius: '12px', 
              padding: '1rem', 
              border: `2px solid ${activeTheme.id === tpl.id ? tpl.color : 'var(--border-color, #eaeaea)'}`,
              cursor: 'pointer'
            }}
            onClick={() => setActiveTheme(tpl)}
          >
            <div style={{ background: '#f8fafc', height: '200px', borderRadius: '8px', marginBottom: '1rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 20, left: 20, width: 40, height: 40, borderRadius: '50%', background: tpl.color, opacity: 0.2 }}></div>
              <div style={{ position: 'absolute', top: 30, left: 30, width: '60%', height: 8, background: tpl.color, borderRadius: 4 }}></div>
            </div>
            <div style={{ fontWeight: 600, textAlign: 'center', color: 'var(--text)' }}>{t(lang, tpl.nameKey)}</div>
          </motion.button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        {templates.map(tpl => (
          <button 
            key={tpl.id}
            type="button"
            onClick={() => setActiveTheme(tpl)}
            aria-label={t(lang, tpl.nameKey)}
            aria-pressed={activeTheme.id === tpl.id}
            style={{ width: 32, height: 32, borderRadius: '50%', background: tpl.color, border: activeTheme.id === tpl.id ? '2px solid #111' : 'none', cursor: 'pointer', transform: activeTheme.id === tpl.id ? 'scale(1.1)' : 'none', transition: 'transform 0.2s' }}
          />
        ))}
      </div>
    </section>
  );
};

export default TemplateGallery;
