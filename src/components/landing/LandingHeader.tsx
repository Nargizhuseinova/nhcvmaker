import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Sun, Moon, LogOut, FileEdit } from 'lucide-react';
import { t } from '@/i18n/translations';
import type { User } from '@/types/cv';

interface LandingHeaderProps {
  lang: string;
  onLangChange: (lang: string) => void;
  theme: string;
  onThemeToggle: () => void;
  onLogin: () => void;
  onStartFree: () => void;
  user: User | null;
  authLoading?: boolean;
}

const LandingHeader: React.FC<LandingHeaderProps> = ({ lang, onLangChange, theme, onThemeToggle, onLogin, onStartFree, user, authLoading }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  return (
    <header className="glass-nav">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
        <Sparkles size={24} color="#007cf0" />
        Nova
      </div>
      
      <nav className="landing-nav">
        <a href="#features" style={{ textDecoration: 'none', color: 'inherit' }}>{t(lang, 'navFeatures')}</a>
        <a href="#templates" style={{ textDecoration: 'none', color: 'inherit' }}>{t(lang, 'navTemplates')}</a>
        <a href="#pricing" style={{ textDecoration: 'none', color: 'inherit' }}>{t(lang, 'navPricing')}</a>
      </nav>

      <div className="landing-actions">
        <select aria-label={t(lang, 'siteLanguage')} value={lang} onChange={(e) => onLangChange(e.target.value)} style={{ background: 'transparent', border: 'none', outline: 'none', cursor: 'pointer', color: 'inherit' }}>
          <option value="en">EN</option>
          <option value="az">AZ</option>
          <option value="tr">TR</option>
        </select>
        
        <button aria-label={t(lang, 'themeToggle')} onClick={onThemeToggle} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex' }}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {authLoading ? (
          <div style={{ width: '80px', height: '36px', background: 'var(--border)', borderRadius: 'var(--radius)', opacity: 0.6 }} />
        ) : user ? (
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <button 
              className="btn btn-ghost" 
              onClick={() => setDropdownOpen(prev => !prev)} 
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '6px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-full)' }}
            >
              <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                {user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: 500 }} className="user-email">{user.email}</span>
            </button>

            {dropdownOpen && (
              <div 
                style={{ 
                  position: 'absolute', 
                  right: 0, 
                  top: '120%', 
                  background: 'var(--surface)', 
                  border: '1px solid var(--border)', 
                  borderRadius: 'var(--radius-md)', 
                  boxShadow: 'var(--shadow-lg)', 
                  padding: '8px', 
                  minWidth: '180px', 
                  zIndex: 100 
                }}
              >
                <button 
                  onClick={() => { setDropdownOpen(false); onStartFree(); }}
                  style={{ width: '100%', padding: '8px 12px', background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--text)', fontSize: '0.875rem', textAlign: 'left' }}
                >
                  <FileEdit size={16} /> CV Builder
                </button>
                <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />
                <button 
                  onClick={() => { setDropdownOpen(false); onLogin(); }}
                  style={{ width: '100%', padding: '8px 12px', background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--danger)', fontSize: '0.875rem', textAlign: 'left' }}
                >
                  <LogOut size={16} /> {t(lang, 'confirmLogout')}
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn" onClick={onLogin}>{t(lang, 'login')}</button>
        )}

        <button className="btn btn-primary landing-primary-action" onClick={onStartFree}>
          {user ? (t(lang, 'createCv') || 'Go to Builder') : t(lang, 'startFree')}
        </button>
      </div>
    </header>
  );
};

export default LandingHeader;
