import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Undo2, Redo2, Download, Settings, LogOut, LayoutTemplate } from 'lucide-react';
import LeftPanel from './LeftPanel';
import CenterPanel from './CenterPanel';
import RightPanel from './RightPanel';
import CvDocument from './CvDocument';
import OnboardingModal from '../modals/OnboardingModal';
import { useCvHistory } from '@/hooks/useCvHistory';
import { api } from '@/services/api';
import { DEFAULT_CV_DATA } from '@/types/cv';
import type { User, Lang, SectionId, Template } from '@/types/cv';
import { normalizeCvData, parseCvData } from '@/utils/cvData';
import { t } from '@/i18n/translations';
import { useToast } from '../ui/Toast';
import './builder.css';

interface BuilderWorkspaceProps {
  user: User | null;
  lang: Lang;
  onClose: () => void;
  onLogout: () => void;
  onOpenAdmin?: () => void;
  onUserUpdate?: (user: User) => void;
}

const COLORS = ['#7c3aed', '#2563eb', '#059669', '#dc2626', '#111827'];
const FONTS = ['Inter', 'Georgia', 'Roboto Mono'];
const TEMPLATES: Template[] = ['minimal', 'modern', 'corporate'];

export default function BuilderWorkspace({ user, lang, onClose, onLogout, onOpenAdmin, onUserUpdate }: BuilderWorkspaceProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('personal');
  const [zoom, setZoom] = useState(80);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isExporting, setIsExporting] = useState(false);
  const [mobileTab, setMobileTab] = useState<'left' | 'center' | 'right'>('center');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [cloudSaveEnabled, setCloudSaveEnabled] = useState(!user);

  const { data, setData, reset, undo, redo, canUndo, canRedo } = useCvHistory(normalizeCvData(DEFAULT_CV_DATA));
  const { showToast } = useToast();
  const saveQueueRef = useRef<Promise<unknown>>(Promise.resolve());
  const latestSaveRef = useRef(0);
  const userId = user?.id;
  const localStorageKey = userId ? `novaCvData:${userId}` : 'novaCvData:guest';

  const loadLocalCv = () => {
    const local = localStorage.getItem(localStorageKey) || localStorage.getItem('novaCvData');
    if (!local) return normalizeCvData(DEFAULT_CV_DATA);
    try {
      return parseCvData(local);
    } catch (e) {
      console.error('Failed to parse CV JSON:', e);
      return normalizeCvData(DEFAULT_CV_DATA);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setZoom(50);
      else setZoom(80);
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const onboarded = localStorage.getItem('novaOnboarded');
    if (!onboarded) {
      setShowOnboarding(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsDataLoaded(false);
    setCloudSaveEnabled(!userId);

    if (userId) {
      api.cv.load().then(res => {
        if (cancelled) return;
        reset(res.data ? parseCvData(res.data) : loadLocalCv());
        setCloudSaveEnabled(true);
      }).catch(err => {
        if (cancelled) return;
        console.error('Failed to load cloud CV:', err);
        reset(loadLocalCv());
        setCloudSaveEnabled(false);
        showToast(t(lang, 'cloudLoadError'));
      }).finally(() => {
        if (!cancelled) setIsDataLoaded(true);
      });
    } else {
      reset(loadLocalCv());
      setIsDataLoaded(true);
    }

    return () => {
      cancelled = true;
    };
  }, [userId, localStorageKey, reset, lang, showToast]);

  // Debounced auto-save (ONLY RUNS AFTER HYDRATION COMPLETE)
  useEffect(() => {
    if (!isDataLoaded) return;

    const dataStr = JSON.stringify(data);
    try {
      localStorage.setItem(localStorageKey, dataStr);
      localStorage.removeItem('novaCvData');
    } catch (err) {
      console.error('LocalStorage quota error:', err);
      setAutosaveStatus('error');
      showToast(t(lang, 'quotaExceededError'));
      return;
    }

    if (!userId || !cloudSaveEnabled) {
      setAutosaveStatus(cloudSaveEnabled ? 'saved' : 'error');
      return;
    }

    setAutosaveStatus('saving');
    const saveVersion = ++latestSaveRef.current;
    const timer = setTimeout(() => {
      saveQueueRef.current = saveQueueRef.current
        .catch(() => undefined)
        .then(() => api.cv.save(dataStr))
        .then(() => {
          if (saveVersion === latestSaveRef.current) setAutosaveStatus('saved');
        })
        .catch((err: Error) => {
          if (saveVersion !== latestSaveRef.current) return;
          console.error('Server save error:', err);
          setAutosaveStatus('error');
          showToast(err.message || t(lang, 'cloudSaveError'));
        });
    }, 500);
    return () => clearTimeout(timer);
  }, [data, userId, localStorageKey, cloudSaveEnabled, isDataLoaded, lang, showToast]);

  const handleDownload = async () => {
    if (isExporting) return;
    const exportElement = document.getElementById('cv-export-document');
    if (!exportElement) return;

    if (user && user.role !== 'admin' && user.exports_left <= 0 && !user.is_pro) {
      showToast(t(lang, 'noExportsLeft') || 'Export limit reached. Upgrade to Pro.');
      return;
    }

    setIsExporting(true);
    try {
      if (document.fonts) {
        await document.fonts.ready;
      }
      
      const images = Array.from(exportElement.getElementsByTagName('img'));
      await Promise.all(
        images.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        })
      );

      const safeName = (data.personal.fullName || 'Untitled').replace(/[^a-zA-Z0-9_-]/g, '_');
      const opt = {
        margin: 0,
        filename: `CV_${safeName}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      const mod = await import('html2pdf.js');
      const pdfExporter = mod.default || mod;

      if (typeof pdfExporter === 'function') {
        await pdfExporter().set(opt).from(exportElement).save();
      } else {
        throw new Error(t(lang, 'pdfLibError'));
      }

      if (user) {
        try {
          const res = await api.cv.exportDecrement();
          if (res.user && onUserUpdate) {
            onUserUpdate(res.user);
          }
          showToast(t(lang, 'pdfSuccess') || 'PDF generated successfully');
        } catch (err: any) {
          showToast(err.message || t(lang, 'pdfError') || 'Export limit error');
        }
      } else {
        showToast(t(lang, 'pdfSuccess') || 'PDF generated successfully');
      }
    } catch (err: any) {
      console.error("PDF export error:", err);
      showToast(t(lang, 'pdfError') || 'PDF generation failed');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem('novaOnboarded', 'true');
  };

  const userInitial = user && user.email ? user.email.charAt(0).toUpperCase() : 'U';

  const getAutosaveText = () => {
    switch (autosaveStatus) {
      case 'saving': return t(lang, 'saving') || 'Saving...';
      case 'saved': return t(lang, 'saved') || 'Saved';
      case 'error': return t(lang, 'saveError');
      default: return '';
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', color: 'var(--text)' }}>
      <header className="workspace-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={onClose} className="btn-ghost" style={{ borderRadius: 'var(--radius-full)', padding: '8px' }} title="Ana səhifəyə qayıt" aria-label="Ana səhifəyə qayıt">
            <ArrowLeft style={{ width: '20px', height: '20px' }} />
          </button>
          <span className="workspace-brand" style={{ fontWeight: 'bold', fontSize: '1.25rem', letterSpacing: '-0.02em' }}>Nova</span>
        </div>
        
        <div className="workspace-toolbar-customization" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={undo} disabled={!canUndo} className="btn-ghost" style={{ padding: '8px', opacity: canUndo ? 1 : 0.5, cursor: canUndo ? 'pointer' : 'not-allowed' }} title={t(lang, 'undo')} aria-label={t(lang, 'undo')}>
            <Undo2 style={{ width: '16px', height: '16px' }} />
          </button>
          <button onClick={redo} disabled={!canRedo} className="btn-ghost" style={{ padding: '8px', opacity: canRedo ? 1 : 0.5, cursor: canRedo ? 'pointer' : 'not-allowed' }} title={t(lang, 'redo')} aria-label={t(lang, 'redo')}>
            <Redo2 style={{ width: '16px', height: '16px' }} />
          </button>
          <span style={{ fontSize: '0.75rem', color: autosaveStatus === 'error' ? 'var(--danger)' : 'var(--text-tertiary)', margin: '0 8px', width: '90px', textAlign: 'center' }} aria-live="polite">
            {getAutosaveText()}
          </span>
          
          <div style={{ height: '24px', width: '1px', background: 'var(--border)', margin: '0 8px' }} />

          <label className="sr-only" htmlFor="cv-language-select">{t(lang, 'cvLanguage')}</label>
          <select
            id="cv-language-select"
            value={data.cvLanguage}
            onChange={e => setData({ ...data, cvLanguage: e.target.value as Lang })}
            className="select"
            title={t(lang, 'cvLanguage')}
            style={{ fontSize: '0.875rem', width: 'auto', padding: '6px 28px 6px 10px' }}
          >
            <option value="az">AZ</option>
            <option value="en">EN</option>
            <option value="tr">TR</option>
          </select>

          <label className="sr-only" htmlFor="cv-template-select">{t(lang, 'changeTemplate')}</label>
          <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <LayoutTemplate size={14} style={{ position: 'absolute', left: 8, color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
            <select
              id="cv-template-select"
              value={data.template}
              onChange={e => setData({ ...data, template: e.target.value as Template })}
              className="select"
              title={t(lang, 'changeTemplate')}
              style={{ fontSize: '0.875rem', width: 'auto', padding: '6px 28px 6px 26px' }}
            >
              {TEMPLATES.map(tpl => (
                <option key={tpl} value={tpl}>
                  {t(lang, `builderTemplate${tpl.charAt(0).toUpperCase()}${tpl.slice(1)}`)}
                </option>
              ))}
            </select>
          </div>
          
          <div style={{ display: 'flex', gap: '6px' }} role="group" aria-label={t(lang, 'accentColor') || 'Accent color'}>
            {COLORS.map(c => (
              <button 
                key={c} 
                onClick={() => setData({ ...data, accentColor: c })} 
                aria-label={`${t(lang, 'accentColor') || 'Accent color'} ${c}`}
                aria-pressed={data.accentColor === c}
                style={{ 
                  width: '22px', 
                  height: '22px', 
                  borderRadius: 'var(--radius-full)', 
                  border: data.accentColor === c ? '2px solid var(--text)' : '2px solid transparent', 
                  backgroundColor: c,
                  cursor: 'pointer'
                }} 
              />
            ))}
          </div>
          
          <label className="sr-only" htmlFor="cv-font-select">{t(lang, 'fontFamily') || 'Font'}</label>
          <select 
            id="cv-font-select"
            value={data.fontFamily} 
            onChange={e => setData({ ...data, fontFamily: e.target.value })} 
            className="select" 
            style={{ marginLeft: '8px', fontSize: '0.875rem', width: 'auto', padding: '6px 28px 6px 10px' }}
          >
            {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        <div className="workspace-toolbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {user ? (
            <div 
              className="hide-on-mobile"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '4px 12px 4px 6px', 
                background: 'var(--bg-subtle)', 
                borderRadius: 'var(--radius-full)', 
                border: '1px solid var(--border)' 
              }}
            >
              <div 
                style={{ 
                  width: '28px', 
                  height: '28px', 
                  borderRadius: '50%', 
                  background: 'var(--primary)', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '0.8125rem', 
                  fontWeight: 600 
                }}
              >
                {userInitial}
              </div>
              <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text)' }}>
                {user.email}
              </span>
            </div>
          ) : null}

          {user?.role === 'admin' && onOpenAdmin ? (
            <button 
              onClick={onOpenAdmin} 
              className="btn btn-ghost" 
              style={{ padding: '8px' }}
              title={t(lang, 'adminPanelTitle') || 'Admin Panel'}
              aria-label={t(lang, 'adminPanelTitle') || 'Admin Panel'}
            >
              <Settings style={{ width: '18px', height: '18px' }} />
            </button>
          ) : null}

          {user ? (
            <button 
              onClick={onLogout} 
              className="btn btn-ghost" 
              style={{ padding: '8px', color: 'var(--text-tertiary)' }} 
              title={t(lang, 'logoutTitle') || 'Log out'}
              aria-label={t(lang, 'logoutTitle') || 'Log out'}
            >
              <LogOut style={{ width: '18px', height: '18px' }} />
            </button>
          ) : null}

          <button 
            onClick={handleDownload} 
            className="btn btn-primary workspace-download-btn" 
            style={{ gap: '6px', opacity: isExporting ? 0.6 : 1, cursor: isExporting ? 'not-allowed' : 'pointer' }}
            disabled={isExporting}
            aria-label={String(t(lang, 'downloadPdf'))}
          >
            <Download style={{ width: '16px', height: '16px' }} />
            <span className="workspace-download-label">{isExporting ? '...' : t(lang, 'downloadPdf')}</span>
          </button>
        </div>
      </header>

      <div className="mobile-tabs">
        <button className={`mobile-tab ${mobileTab === 'left' ? 'active' : ''}`} aria-pressed={mobileTab === 'left'} onClick={() => setMobileTab('left')}>{t(lang, 'sections')}</button>
        <button className={`mobile-tab ${mobileTab === 'center' ? 'active' : ''}`} aria-pressed={mobileTab === 'center'} onClick={() => setMobileTab('center')}>{t(lang, 'edit')}</button>
        <button className={`mobile-tab ${mobileTab === 'right' ? 'active' : ''}`} aria-pressed={mobileTab === 'right'} onClick={() => setMobileTab('right')}>{t(lang, 'preview')}</button>
      </div>

      <div className="mobile-customization" aria-label={t(lang, 'customization')}>
        <button onClick={undo} disabled={!canUndo} className="btn-ghost" title={t(lang, 'undo')} aria-label={t(lang, 'undo')}>
          <Undo2 size={16} />
        </button>
        <button onClick={redo} disabled={!canRedo} className="btn-ghost" title={t(lang, 'redo')} aria-label={t(lang, 'redo')}>
          <Redo2 size={16} />
        </button>
        <label className="sr-only" htmlFor="mobile-cv-language-select">{t(lang, 'cvLanguage')}</label>
        <select
          id="mobile-cv-language-select"
          value={data.cvLanguage}
          onChange={event => setData({ ...data, cvLanguage: event.target.value as Lang })}
          className="select"
          title={t(lang, 'cvLanguage')}
        >
          <option value="az">AZ</option>
          <option value="en">EN</option>
          <option value="tr">TR</option>
        </select>
        <label className="sr-only" htmlFor="mobile-template-select">{t(lang, 'changeTemplate')}</label>
        <select
          id="mobile-template-select"
          value={data.template}
          onChange={event => setData({ ...data, template: event.target.value as Template })}
          className="select"
          title={t(lang, 'changeTemplate')}
        >
          {TEMPLATES.map(template => (
            <option key={template} value={template}>
              {t(lang, `builderTemplate${template.charAt(0).toUpperCase()}${template.slice(1)}`)}
            </option>
          ))}
        </select>
        <div className="mobile-color-options" role="group" aria-label={t(lang, 'accentColor')}>
          {COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setData({ ...data, accentColor: color })}
              aria-label={`${t(lang, 'accentColor')} ${color}`}
              aria-pressed={data.accentColor === color}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <label className="sr-only" htmlFor="mobile-font-select">{t(lang, 'fontFamily')}</label>
        <select
          id="mobile-font-select"
          value={data.fontFamily}
          onChange={event => setData({ ...data, fontFamily: event.target.value })}
          className="select"
          title={t(lang, 'fontFamily')}
        >
          {FONTS.map(font => <option key={font} value={font}>{font}</option>)}
        </select>
      </div>

      <main className="workspace-layout">
        <div className={`left-panel ${mobileTab === 'left' ? 'panel-active' : ''}`}>
          <LeftPanel 
            data={data} 
            lang={lang} 
            activeSection={activeSection} 
            sectionOrder={data.sectionOrder}
            onSectionClick={setActiveSection}
            onReorder={order => setData({ ...data, sectionOrder: order })}
            onToggleVisibility={id => {
              const newOrder = data.sectionOrder.map(s => s.id === id ? { ...s, visible: !s.visible } : s);
              setData({ ...data, sectionOrder: newOrder });
            }}
          />
        </div>
        
        <div className={`center-panel ${mobileTab === 'center' ? 'panel-active' : ''}`}>
          <CenterPanel 
            data={data} 
            lang={lang} 
            activeSection={activeSection} 
            onChange={setData} 
          />
        </div>
        
        <div className={`right-panel ${mobileTab === 'right' ? 'panel-active' : ''}`}>
          <RightPanel 
            data={data} 
            lang={lang} 
            zoom={zoom} 
            onZoomChange={setZoom}
          />
        </div>
      </main>

      {/* Dedicated Hidden Print Container: Unscaled 210mm Printable A4 Node */}
      <div 
        id="cv-export-root" 
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: '-9999px', 
          width: '210mm', 
          background: '#ffffff', 
          zIndex: -9999, 
          pointerEvents: 'none' 
        }}
      >
        <CvDocument 
          data={data} 
          lang={data.cvLanguage} 
          id="cv-export-document" 
          style={{
            width: '210mm',
            minHeight: '297mm',
            boxSizing: 'border-box',
            transform: 'none',
            zoom: 1,
            margin: 0,
            boxShadow: 'none'
          }} 
        />
      </div>

      <OnboardingModal
        open={showOnboarding}
        lang={lang}
        onClose={handleCloseOnboarding}
      />
    </div>
  );
}
