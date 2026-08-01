import React from 'react';
import { cvLabels, getDegree, getLevel } from '@/i18n/translations';
import type { CvData, Lang } from '@/types/cv';
import './builder.css';

interface CvDocumentProps {
  data: CvData;
  lang: Lang;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

// Converts a #rrggbb accent color into rgba() strings so template tints stay
// PDF-export safe (html2canvas doesn't reliably support CSS color-mix()).
function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#7c3aed').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(124, 58, 237, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function CvDocument({ data, lang, id = 'cv-preview', className = '', style }: CvDocumentProps) {
  const labels = cvLabels[lang] || cvLabels.en;
  const accent = data.accentColor || '#7c3aed';
  const experiences = data.experiences.filter(item => item.company.trim() || item.position.trim() || item.description.trim());
  const education = data.education.filter(item => item.school.trim() || item.degree.trim() || item.field.trim());
  const skills = data.skills.filter(item => item.trim());
  const languages = data.languages.filter(item => item.name.trim());
  const certificates = data.certificates.filter(item => item.name.trim() || item.organization.trim());
  const customSections = data.custom.filter(item => item.title.trim() || item.content.trim());

  const renderContact = () => {
    const items = [];
    if (data.personal.email) items.push(<span key="email" className="cv-contact-item">{data.personal.email}</span>);
    if (data.personal.phone) items.push(<span key="phone" className="cv-contact-item">{data.personal.phone}</span>);
    if (data.personal.city) items.push(<span key="city" className="cv-contact-item">{data.personal.city}</span>);
    if (data.personal.linkedin) items.push(<span key="linkedin" className="cv-contact-item">{data.personal.linkedin}</span>);
    if (data.personal.portfolio) items.push(<span key="portfolio" className="cv-contact-item">{data.personal.portfolio}</span>);
    if (data.personal.github) items.push(<span key="github" className="cv-contact-item">{data.personal.github}</span>);

    return (
      <div className="cv-contact">
        {items.map((item, index) => (
          <React.Fragment key={index}>
            {item}
            {index < items.length - 1 && <span className="cv-contact-sep">·</span>}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderSection = (id: string) => {
    switch (id) {
      case 'summary':
        return data.summary ? (
          <div key="summary" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.profile || 'PROFILE'}
            </h3>
            <p className="cv-entry-desc">{data.summary}</p>
          </div>
        ) : null;

      case 'experiences':
        return experiences.length > 0 ? (
          <div key="experiences" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.experience || 'EXPERIENCE'}
            </h3>
            {experiences.map((exp, i) => (
              <div key={i} className="cv-entry">
                <div className="cv-entry-row">
                  <span className="cv-entry-title">{exp.position}</span>
                  <span className="cv-entry-date">{exp.start} {exp.end ? `- ${exp.end}` : ''}</span>
                </div>
                <div className="cv-entry-sub">
                  {exp.company}
                  {(exp.city || exp.country) && ` | ${exp.city}${exp.city && exp.country ? ', ' : ''}${exp.country}`}
                </div>
                {exp.description && <div className="cv-entry-desc" style={{ whiteSpace: 'pre-wrap' }}>{exp.description}</div>}
              </div>
            ))}
          </div>
        ) : null;

      case 'education':
        return education.length > 0 ? (
          <div key="education" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.education || 'EDUCATION'}
            </h3>
            {education.map((edu, i) => (
              <div key={i} className="cv-entry">
                <div className="cv-entry-row">
                  <span className="cv-entry-title">
                    {edu.degree ? getDegree(edu.degree, lang) : ''}{edu.degree && edu.field ? ` ${labels.degreeConnector} ` : ''}{edu.field}
                  </span>
                  <span className="cv-entry-date">{edu.start} {edu.end ? `- ${edu.end}` : ''}</span>
                </div>
                <div className="cv-entry-sub">
                  {edu.school}
                  {edu.gpa && ` | GPA: ${edu.gpa}`}
                  {(edu.city || edu.country) && ` | ${edu.city}${edu.city && edu.country ? ', ' : ''}${edu.country}`}
                </div>
                {edu.description && <div className="cv-entry-desc" style={{ whiteSpace: 'pre-wrap' }}>{edu.description}</div>}
              </div>
            ))}
          </div>
        ) : null;

      case 'skills':
        return skills.length > 0 ? (
          <div key="skills" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.skills || 'SKILLS'}
            </h3>
            <div className="cv-skills">
              {skills.map((skill, i) => (
                <span key={i} className="cv-skill-tag">{skill}</span>
              ))}
            </div>
          </div>
        ) : null;

      case 'languages':
        return languages.length > 0 ? (
          <div key="languages" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.languages || 'LANGUAGES'}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {languages.map((langItem, i) => (
                <div key={i} className="cv-lang-item">
                  <span className="cv-lang-name">{langItem.name}</span>
                  <span className="cv-lang-level">{getLevel(langItem.level, lang)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null;

      case 'certificates':
        return certificates.length > 0 ? (
          <div key="certificates" className="cv-section">
            <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
              {labels.certificates || 'CERTIFICATES'}
            </h3>
            {certificates.map((cert, i) => (
              <div key={i} className="cv-entry">
                <div className="cv-entry-row">
                  <span className="cv-entry-title">{cert.name}</span>
                  <span className="cv-entry-date">{cert.date}</span>
                </div>
                <div className="cv-entry-sub">{cert.organization} {cert.url && `| ${cert.url}`}</div>
              </div>
            ))}
          </div>
        ) : null;

      case 'custom':
        return customSections.length > 0 ? (
          <React.Fragment key="custom">
            {customSections.map((cust, i) => (
              <div key={`custom-${i}`} className="cv-section">
                <h3 className="cv-section-title" style={{ borderColor: data.accentColor, color: data.accentColor }}>
                  {cust.title || labels.additional}
                </h3>
                <div className="cv-entry-desc" style={{ whiteSpace: 'pre-wrap' }}>{cust.content}</div>
              </div>
            ))}
          </React.Fragment>
        ) : null;

      default:
        return null;
    }
  };

  const visibleSections = data.sectionOrder.filter(s => s.visible && s.id !== 'personal');

  return (
    <div 
      id={id} 
      className={`a4-preview template-${data.template || 'minimal'} ${className}`} 
      style={{ 
        fontFamily: data.fontFamily || 'Inter, sans-serif',
        ['--cv-accent' as string]: accent,
        ['--cv-accent-soft' as string]: hexToRgba(accent, 0.1),
        ['--cv-accent-tag' as string]: hexToRgba(accent, 0.14),
        ...style
      }}
    >
      <div className="cv-header">
        {data.personal.photo && (
          <img src={data.personal.photo} alt="" className="cv-photo" style={{ borderColor: data.accentColor }} />
        )}
        <div className="cv-header-text">
          <h1 className="cv-name">{data.personal.fullName || labels.fullNamePlaceholder}</h1>
          {data.personal.position && (
            <div className="cv-position" style={{ color: data.accentColor }}>{data.personal.position}</div>
          )}
          {renderContact()}
        </div>
      </div>
      
      <div className="cv-body">
        {visibleSections.map(s => renderSection(s.id))}
      </div>
    </div>
  );
}
