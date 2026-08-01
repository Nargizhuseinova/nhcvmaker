import React, { useState } from 'react';
import { GripVertical, Eye, EyeOff, User, FileText, Briefcase, GraduationCap, Wrench, Languages, Award, FolderPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import { t } from '@/i18n/translations';
import type { CvData, Lang, SectionId, SectionOrder } from '@/types/cv';
import './builder.css';

interface LeftPanelProps {
  data: CvData;
  lang: Lang;
  activeSection: SectionId;
  sectionOrder: SectionOrder[];
  onSectionClick: (id: SectionId) => void;
  onReorder: (newOrder: SectionOrder[]) => void;
  onToggleVisibility: (id: SectionId) => void;
}

const SECTION_ICONS: Record<SectionId, React.ElementType> = {
  personal: User,
  summary: FileText,
  experiences: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  languages: Languages,
  certificates: Award,
  custom: FolderPlus,
};

export default function LeftPanel({
  data,
  lang,
  activeSection,
  sectionOrder,
  onSectionClick,
  onReorder,
  onToggleVisibility,
}: LeftPanelProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newOrder = [...sectionOrder];
    const dragged = newOrder[draggedIndex];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(index, 0, dragged);
    
    setDraggedIndex(index);
    onReorder(newOrder);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sectionOrder.length) return;
    const newOrder = [...sectionOrder];
    [newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]];
    onReorder(newOrder);
  };

  const isSectionFilled = (id: SectionId): boolean => {
    switch (id) {
      case 'personal':
        return Boolean(data.personal.fullName.trim() || data.personal.email.trim());
      case 'summary':
        return Boolean(data.summary.trim());
      case 'experiences':
        return data.experiences.some(item => Boolean(item.company.trim() || item.position.trim() || item.description.trim()));
      case 'education':
        return data.education.some(item => Boolean(item.school.trim() || item.degree.trim() || item.field.trim()));
      case 'skills':
        return data.skills.some(item => Boolean(item.trim()));
      case 'languages':
        return data.languages.some(item => Boolean(item.name.trim()));
      case 'certificates':
        return data.certificates.some(item => Boolean(item.name.trim() || item.organization.trim()));
      case 'custom':
        return data.custom.some(item => Boolean(item.title.trim() || item.content.trim()));
      default:
        return false;
    }
  };

  const calculateCompletion = () => {
    const sections = sectionOrder.filter(s => s.visible).map(s => s.id);
    if (sections.length === 0) return 0;
    const filled = sections.filter(isSectionFilled).length;
    return Math.round((filled / sections.length) * 100);
  };

  const completion = calculateCompletion();
  const remainingSections = sectionOrder.filter(s => s.visible && !isSectionFilled(s.id)).length;
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completion / 100) * circumference;

  const getSectionName = (id: SectionId) => {
    if (id === 'summary') return t(lang, 'about');
    if (id === 'experiences') return t(lang, 'experience');
    if (id === 'custom') return t(lang, 'other');
    return t(lang, id);
  };

  return (
    <div className="left-panel-content">
      <div className="progress-ring">
        <svg width="110" height="110" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="transparent"
            stroke="var(--border-strong)"
            strokeWidth="8"
          />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="transparent"
            stroke="var(--primary)"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="progress-ring-value">
          {completion}%
        </div>
      </div>
      <div className="progress-ring-label">
        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{t(lang, 'completion')}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          {remainingSections > 0
            ? `${remainingSections} ${t(lang, 'sectionsRemaining')}`
            : t(lang, 'cvComplete')}
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        {sectionOrder.map((section, index) => {
          const Icon = SECTION_ICONS[section.id];
          const filled = isSectionFilled(section.id);
          const active = activeSection === section.id;

          return (
            <motion.div
              key={section.id}
              layout
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e: React.DragEvent) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              onClick={() => onSectionClick(section.id)}
              className={`section-item ${active ? 'active' : ''}`}
              style={{ opacity: section.visible ? 1 : 0.5 }}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`${getSectionName(section.id)}${section.visible ? '' : ` (${t(lang, 'hidden') || 'hidden'})`}`}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSectionClick(section.id);
                } else if (e.altKey && e.key === 'ArrowUp') {
                  e.preventDefault();
                  moveSection(index, -1);
                } else if (e.altKey && e.key === 'ArrowDown') {
                  e.preventDefault();
                  moveSection(index, 1);
                }
              }}
            >
              <div className="drag-handle" style={{ display: 'flex' }} title={t(lang, 'reorderHint')}>
                <GripVertical size={14} />
              </div>
              <Icon className="section-icon" style={{ color: active ? 'var(--primary)' : 'var(--text-secondary)' }} />
              <span style={{ flex: 1, fontSize: '0.875rem' }}>
                {getSectionName(section.id)}
              </span>
              <div 
                className="indicator-dot" 
                style={{ background: filled ? '#059669' : 'var(--border-strong)' }}
                title={filled ? t(lang, 'completed') : t(lang, 'incomplete')}
                aria-hidden="true"
              />
              <button 
                className="visibility-btn"
                title={section.visible ? t(lang, 'hideSection') : t(lang, 'showSection')}
                aria-label={section.visible ? t(lang, 'hideSection') : t(lang, 'showSection')}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleVisibility(section.id);
                }}
              >
                {section.visible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
