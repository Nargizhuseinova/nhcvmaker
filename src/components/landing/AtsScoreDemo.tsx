import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { t } from '@/i18n/translations';

export const AtsScoreDemo: React.FC<{ lang: string }> = ({ lang }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (isInView) {
      let current = 0;
      const interval = setInterval(() => {
        current += 2;
        if (current >= 94) {
          setScore(94);
          clearInterval(interval);
        } else {
          setScore(current);
        }
      }, 20);
      return () => clearInterval(interval);
    }
  }, [isInView]);

  const circumference = 2 * Math.PI * 65;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <section className="section-container" ref={ref}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>{t(lang, 'atsTitle')}</h2>
        <p style={{ color: 'var(--text-secondary, #666)', fontSize: '1.125rem' }}>{t(lang, 'atsText')}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3rem' }}>
        <div style={{ position: 'relative', width: 150, height: 150 }}>
          <svg className="circular-gauge">
            <circle cx="75" cy="75" r="65" className="circular-gauge-bg" />
            <motion.circle 
              cx="75" cy="75" r="65" 
              className="circular-gauge-progress"
              style={{ strokeDasharray: circumference, strokeDashoffset }}
            />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1 }}>{score}</span>
            <span style={{ fontSize: '0.75rem', color: '#666' }}>/ 100</span>
          </div>
        </div>

        <div style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { label: 'Contact Info', val: 100 },
            { label: 'Skills Match', val: 85 },
            { label: 'Format & Layout', val: 100 },
            { label: 'Keywords', val: 90 }
          ].map((item, i) => (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
                <span>{item.label}</span>
                <span>{item.val}%</span>
              </div>
              <div style={{ height: '8px', background: 'var(--border-color, #eaeaea)', borderRadius: '4px', overflow: 'hidden' }}>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: isInView ? `${item.val}%` : 0 }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                  style={{ height: '100%', background: '#10b981', borderRadius: '4px' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AtsScoreDemo;
