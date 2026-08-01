import React from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import type { CvData, Lang } from '@/types/cv';
import CvDocument from './CvDocument';
import { t } from '@/i18n/translations';
import './builder.css';

interface RightPanelProps {
  data: CvData;
  lang: Lang;
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export default function RightPanel({ data, lang, zoom, onZoomChange }: RightPanelProps) {
  return (
    <div className="right-panel-content">
      <div className="preview-toolbar" role="group" aria-label={t(lang, 'resetZoom') || 'Zoom controls'}>
        <button 
          className="btn btn-ghost" 
          onClick={() => onZoomChange(Math.max(40, zoom - 15))} 
          title={t(lang, 'zoomOut')}
          aria-label={t(lang, 'zoomOut')}
          style={{ padding: '6px' }}
        >
          <ZoomOut size={16} />
        </button>
        <span style={{ fontSize: '0.875rem', minWidth: '3.5rem', textAlign: 'center', fontWeight: 600 }} aria-live="polite">
          {Math.round(zoom)}%
        </span>
        <button 
          className="btn btn-ghost" 
          onClick={() => onZoomChange(Math.min(150, zoom + 15))} 
          title={t(lang, 'zoomIn')}
          aria-label={t(lang, 'zoomIn')}
          style={{ padding: '6px' }}
        >
          <ZoomIn size={16} />
        </button>
        <button 
          className="btn btn-ghost" 
          onClick={() => onZoomChange(100)} 
          title={t(lang, 'resetZoom')}
          aria-label={t(lang, 'resetZoom')}
          style={{ fontSize: '0.75rem', padding: '4px 8px', marginLeft: '4px' }}
        >
          100%
        </button>
      </div>

      <div className="a4-preview-container">
        <div
          className="a4-preview-scale-box"
          style={{ width: `${794 * (zoom / 100)}px`, height: `${1123 * (zoom / 100)}px` }}
        >
          <CvDocument
            data={data}
            lang={data.cvLanguage}
            id="cv-preview"
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top left'
            }}
          />
        </div>
      </div>
    </div>
  );
}
