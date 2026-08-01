import React, { useState } from 'react';
import { t } from '@/i18n/translations';

export const BeforeAfterSlider: React.FC<{ lang: string }> = ({ lang }) => {
  const [position, setPosition] = useState(50);

  return (
    <section className="section-container" id="features">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>{t(lang, 'beforeAfterTitle')}</h2>
        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '1.125rem' }}>{t(lang, 'beforeAfterText')}</p>
      </div>

      <div 
        className="slider-container" 
      >
        <input
          className="slider-range"
          type="range"
          min="0"
          max="100"
          value={position}
          aria-label={t(lang, 'beforeAfterControl')}
          onChange={event => setPosition(Number(event.target.value))}
        />
        <div style={{ position: 'absolute', inset: 0, background: '#f8fafc', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="mini-cv" style={{ width: '100%', height: '100%', maxWidth: '400px', transform: 'scale(1.2)' }}>
            <div className="mini-cv-header" style={{ borderBottom: '2px solid #007cf0' }}>
              <div className="mini-cv-title" style={{ color: '#007cf0', fontSize: '18px' }}>Alex Johnson</div>
              <div style={{ color: '#666' }}>Senior Product Designer</div>
            </div>
            <div style={{ display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 2 }}>
                <div style={{ fontWeight: 'bold', marginBottom: 8, color: '#333' }}>Experience</div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ width: '4px', background: '#007cf0' }}></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold' }}>Company A</div>
                    <div className="mini-cv-line w-full"></div>
                    <div className="mini-cv-line w-half"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div 
          style={{ 
            position: 'absolute', inset: 0, background: '#fff', 
            clipPath: `inset(0 ${100 - position}% 0 0)`,
            padding: '2rem',
            fontFamily: 'monospace',
            color: '#333',
            borderRight: '1px solid #eaeaea'
          }}
        >
          <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>ALEX JOHNSON</h1>
          <p>Senior Product Designer</p>
          <br/>
          <h3>EXPERIENCE</h3>
          <p>Company A</p>
          <p>- Designed stuff</p>
          <p>- Managed team</p>
          <br/>
          <h3>SKILLS</h3>
          <p>UI, UX, Figma, React</p>
        </div>

        <div className="slider-handle" style={{ left: `${position}%` }}></div>
      </div>
    </section>
  );
};

export default BeforeAfterSlider;
