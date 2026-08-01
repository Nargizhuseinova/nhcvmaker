import React, { useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { getDegree, getLevel, t } from '@/i18n/translations';
import { compressImage } from '@/utils/imageCompressor';
import type { CvData, Lang, SectionId, Experience, Education, Language, Certificate, CustomSection } from '@/types/cv';
import './builder.css';

interface CenterPanelProps {
  data: CvData;
  lang: Lang;
  activeSection: SectionId;
  onChange: (data: CvData) => void;
}

export default function CenterPanel({ data, lang, activeSection, onChange }: CenterPanelProps) {
  const [skillInput, setSkillInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ ...data, personal: { ...data.personal, [name]: value } });
  };

  const handleSummaryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...data, summary: e.target.value });
  };

  const handleArrayChange = <T = any>(
    section: keyof CvData, 
    index: number, 
    field: string, 
    value: string
  ) => {
    const arr = [...(data[section] as any[])];
    arr[index] = { ...arr[index], [field]: value };
    onChange({ ...data, [section]: arr });
  };

  const handleAddArrayItem = (section: keyof CvData, emptyItem: Record<string, any>) => {
    const arr = [...(data[section] as any[]), emptyItem];
    onChange({ ...data, [section]: arr });
  };

  const handleRemoveArrayItem = (section: keyof CvData, index: number) => {
    const arr = [...(data[section] as any[])];
    arr.splice(index, 1);
    onChange({ ...data, [section]: arr });
  };

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      const skill = skillInput.trim();
      if (!data.skills.some(item => item.toLocaleLowerCase() === skill.toLocaleLowerCase())) {
        onChange({ ...data, skills: [...data.skills, skill] });
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (index: number) => {
    const newSkills = [...data.skills];
    newSkills.splice(index, 1);
    onChange({ ...data, skills: newSkills });
  };

  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingPhoto(true);
    try {
      const result = await compressImage(file, 800, 800, 0.8);
      onChange({
        ...data,
        personal: {
          ...data.personal,
          photo: result.dataUrl
        }
      });
    } catch (err: any) {
      if (err.message === 'INVALID_TYPE') {
        alert(t(lang, 'photoFormatError') || 'Yalnız JPG, PNG və WebP şəkilləri qəbul edilir.');
      } else if (err.message === 'FILE_TOO_LARGE') {
        alert(t(lang, 'photoSizeError') || 'Şəklin ölçüsü maksimum 3 MB ola bilər.');
      } else {
        alert(t(lang, 'photoProcessError') || 'Şəkil emal edilə bilmədi.');
      }
    } finally {
      setIsProcessingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removePhoto = () => {
    if (window.confirm(t(lang, 'confirmRemovePhoto') || 'Profil şəklini silmək istədiyinizdən əminsiniz?')) {
      onChange({ ...data, personal: { ...data.personal, photo: '' } });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getSectionName = (id: SectionId) => {
    if (id === 'summary') return t(lang, 'about');
    if (id === 'experiences') return t(lang, 'experience');
    if (id === 'custom') return t(lang, 'other');
    return t(lang, id);
  };

  const hintKey = activeSection === 'summary' ? 'aboutHint' : 
                  activeSection === 'experiences' ? 'experienceHint' :
                  activeSection === 'custom' ? 'customHint' :
                  `${activeSection}Hint`;

  return (
    <div className="center-panel-content">
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 8px 0', color: 'var(--text)' }}>
        {getSectionName(activeSection)}
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '24px' }}>
        {t(lang, hintKey)}
      </p>

      {activeSection === 'personal' && (
        <div className="form-grid">
          <div className="form-full photo-upload">
            {data.personal.photo ? (
              <img src={data.personal.photo} alt="Profile" className="photo-preview" />
            ) : (
              <div className="photo-placeholder">
                <span style={{ color: 'var(--text-tertiary)', fontSize: '1.5rem' }}>?</span>
              </div>
            )}
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                  disabled={isProcessingPhoto}
                >
                  {isProcessingPhoto ? (t(lang, 'processingImage') || 'Şəkil hazırlanır...') : (data.personal.photo ? (t(lang, 'changePhoto') || 'Dəyişdir') : (t(lang, 'uploadPhoto') || 'Şəkil yüklə'))}
                </button>
                {data.personal.photo && !isProcessingPhoto && (
                  <button className="btn btn-ghost" onClick={removePhoto} type="button" style={{ color: 'var(--danger)' }} aria-label={t(lang, 'remove')}>
                    <Trash2 size={16} />
                    {t(lang, 'removePhoto') || 'Sil'}
                  </button>
                )}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                {t(lang, 'photoHint') || 'JPG, PNG və ya WebP · maksimum 3 MB'}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload} 
                accept="image/jpeg, image/png, image/webp" 
                style={{ display: 'none' }} 
              />
            </div>
          </div>
          
          <div>
            <label className="label">{t(lang, 'fullName') || 'Ad, Soyad'}</label>
            <input className="input" name="fullName" value={data.personal.fullName} onChange={handlePersonalChange} placeholder={t(lang, 'fullName')} />
          </div>
          <div>
            <label className="label">{t(lang, 'position') || 'Vəzifə'}</label>
            <input className="input" name="position" value={data.personal.position} onChange={handlePersonalChange} placeholder={t(lang, 'position')} />
          </div>
          <div>
            <label className="label">{t(lang, 'email') || 'E-poçt'}</label>
            <input className="input" name="email" value={data.personal.email} onChange={handlePersonalChange} placeholder={t(lang, 'email')} />
          </div>
          <div>
            <label className="label">{t(lang, 'phone') || 'Telefon'}</label>
            <input className="input" name="phone" value={data.personal.phone} onChange={handlePersonalChange} placeholder={t(lang, 'phone')} />
          </div>
          <div>
            <label className="label">{t(lang, 'city') || 'Şəhər'}</label>
            <input className="input" name="city" value={data.personal.city} onChange={handlePersonalChange} placeholder={t(lang, 'city')} />
          </div>
          <div className="form-full">
            <label className="label">LinkedIn</label>
            <input className="input" name="linkedin" value={data.personal.linkedin} onChange={handlePersonalChange} placeholder="linkedin.com/in/username" />
          </div>
          <div className="form-full">
            <label className="label">GitHub</label>
            <input className="input" name="github" value={data.personal.github} onChange={handlePersonalChange} placeholder="github.com/username" />
          </div>
          <div className="form-full">
            <label className="label">Portfolio</label>
            <input className="input" name="portfolio" value={data.personal.portfolio} onChange={handlePersonalChange} placeholder="yoursite.com" />
          </div>
        </div>
      )}

      {activeSection === 'summary' && (
        <div>
          <label className="label">{t(lang, 'summaryLabel') || 'Xülasə'}</label>
          <textarea 
            className="textarea" 
            value={data.summary} 
            onChange={handleSummaryChange} 
            placeholder={t(lang, 'aboutHint')}
            style={{ minHeight: '150px' }}
          />
        </div>
      )}

      {activeSection === 'experiences' && (
        <div>
          {data.experiences.map((exp, i) => (
            <div key={i} className="form-card">
              <button className="btn btn-ghost form-card-delete" onClick={() => handleRemoveArrayItem('experiences', i)} style={{ color: 'var(--danger)' }} aria-label={t(lang, 'remove')}>
                <Trash2 size={16} />
              </button>
              <div className="form-grid">
                <div>
                  <label className="label">{t(lang, 'company') || 'Şirkət'}</label>
                  <input className="input" value={exp.company} onChange={e => handleArrayChange<Experience>('experiences', i, 'company', e.target.value)} placeholder={t(lang, 'company')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'position') || 'Vəzifə'}</label>
                  <input className="input" value={exp.position} onChange={e => handleArrayChange<Experience>('experiences', i, 'position', e.target.value)} placeholder={t(lang, 'position')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'startDate') || 'Başlama tarixi'}</label>
                  <input className="input" value={exp.start} onChange={e => handleArrayChange<Experience>('experiences', i, 'start', e.target.value)} placeholder="MM/YYYY" />
                </div>
                <div>
                  <label className="label">{t(lang, 'endDate') || 'Bitmə tarixi'}</label>
                  <input className="input" value={exp.end} onChange={e => handleArrayChange<Experience>('experiences', i, 'end', e.target.value)} placeholder="MM/YYYY" />
                </div>
                <div>
                  <label className="label">{t(lang, 'city') || 'Şəhər'}</label>
                  <input className="input" value={exp.city} onChange={e => handleArrayChange<Experience>('experiences', i, 'city', e.target.value)} placeholder={t(lang, 'city')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'country') || 'Ölkə'}</label>
                  <input className="input" value={exp.country} onChange={e => handleArrayChange<Experience>('experiences', i, 'country', e.target.value)} placeholder={t(lang, 'country')} />
                </div>
                <div className="form-full">
                  <label className="label">{t(lang, 'description') || 'Təsvir'}</label>
                  <textarea className="textarea" value={exp.description} onChange={e => handleArrayChange<Experience>('experiences', i, 'description', e.target.value)} placeholder={t(lang, 'description')} style={{ minHeight: '100px' }} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary add-btn" onClick={() => handleAddArrayItem('experiences', { company: '', position: '', start: '', end: '', city: '', country: '', description: '' })}>
            <Plus size={16} /> {t(lang, 'addExperience') || 'Təcrübə əlavə et'}
          </button>
        </div>
      )}

      {activeSection === 'education' && (
        <div>
          {data.education.map((edu, i) => (
            <div key={i} className="form-card">
              <button className="btn btn-ghost form-card-delete" onClick={() => handleRemoveArrayItem('education', i)} style={{ color: 'var(--danger)' }} aria-label={t(lang, 'remove')}>
                <Trash2 size={16} />
              </button>
              <div className="form-grid">
                <div>
                  <label className="label">{t(lang, 'school') || 'Məktəb/Universitet'}</label>
                  <input className="input" value={edu.school} onChange={e => handleArrayChange<Education>('education', i, 'school', e.target.value)} placeholder={t(lang, 'school')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'degree') || 'Dərəcə'}</label>
                  <select className="select input" value={edu.degree} onChange={e => handleArrayChange<Education>('education', i, 'degree', e.target.value)}>
                    <option value="">{t(lang, 'select') || 'Seçin'}</option>
                    <option value="bachelor">{getDegree('bachelor', lang)}</option>
                    <option value="master">{getDegree('master', lang)}</option>
                    <option value="phd">{getDegree('phd', lang)}</option>
                  </select>
                </div>
                <div className="form-full">
                  <label className="label">{t(lang, 'field') || 'İxtisas'}</label>
                  <input className="input" value={edu.field} onChange={e => handleArrayChange<Education>('education', i, 'field', e.target.value)} placeholder={t(lang, 'field')} />
                </div>
                <div>
                  <label className="label">GPA</label>
                  <input className="input" value={edu.gpa} onChange={e => handleArrayChange<Education>('education', i, 'gpa', e.target.value)} placeholder="0.0" />
                </div>
                <div>
                  <label className="label">{t(lang, 'startDate') || 'Başlama tarixi'}</label>
                  <input className="input" value={edu.start} onChange={e => handleArrayChange<Education>('education', i, 'start', e.target.value)} placeholder="YYYY" />
                </div>
                <div>
                  <label className="label">{t(lang, 'endDate') || 'Bitmə tarixi'}</label>
                  <input className="input" value={edu.end} onChange={e => handleArrayChange<Education>('education', i, 'end', e.target.value)} placeholder="YYYY" />
                </div>
                <div>
                  <label className="label">{t(lang, 'city') || 'Şəhər'}</label>
                  <input className="input" value={edu.city} onChange={e => handleArrayChange<Education>('education', i, 'city', e.target.value)} placeholder={t(lang, 'city')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'country') || 'Ölkə'}</label>
                  <input className="input" value={edu.country} onChange={e => handleArrayChange<Education>('education', i, 'country', e.target.value)} placeholder={t(lang, 'country')} />
                </div>
                <div className="form-full">
                  <label className="label">{t(lang, 'description') || 'Təsvir'}</label>
                  <textarea className="textarea" value={edu.description} onChange={e => handleArrayChange<Education>('education', i, 'description', e.target.value)} placeholder={t(lang, 'description')} style={{ minHeight: '80px' }} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary add-btn" onClick={() => handleAddArrayItem('education', { school: '', degree: '', field: '', gpa: '', start: '', end: '', city: '', country: '', description: '' })}>
            <Plus size={16} /> {t(lang, 'addEducation') || 'Təhsil əlavə et'}
          </button>
        </div>
      )}

      {activeSection === 'skills' && (
        <div>
          <label className="label">{t(lang, 'skills') || 'Bacarıqlar'}</label>
          <input 
            className="input" 
            value={skillInput} 
            onChange={e => setSkillInput(e.target.value)}
            onKeyDown={handleAddSkill}
            placeholder={t(lang, 'addSkillPlaceholder') || 'Bacarıq yazın və Enter basın'} 
          />
          <div className="skill-tags">
            {data.skills.map((skill, i) => (
              <span key={i} className="skill-tag">
                {skill}
                <button type="button" onClick={() => handleRemoveSkill(i)} aria-label={t(lang, 'remove')}>
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'languages' && (
        <div>
          {data.languages.map((langItem, i) => (
            <div key={i} className="form-card">
              <button className="btn btn-ghost form-card-delete" onClick={() => handleRemoveArrayItem('languages', i)} style={{ color: 'var(--danger)' }} aria-label={t(lang, 'remove')}>
                <Trash2 size={16} />
              </button>
              <div className="form-grid">
                <div>
                  <label className="label">{t(lang, 'language') || 'Dil'}</label>
                  <input className="input" value={langItem.name} onChange={e => handleArrayChange<Language>('languages', i, 'name', e.target.value)} placeholder={t(lang, 'language')} />
                </div>
                <div>
                  <label className="label">{t(lang, 'level') || 'Səviyyə'}</label>
                  <select className="select input" value={langItem.level} onChange={e => handleArrayChange<Language>('languages', i, 'level', e.target.value)}>
                    <option value="">{t(lang, 'select') || 'Seçin'}</option>
                    {['native', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2'].map(level => (
                      <option key={level} value={level}>{getLevel(level, lang)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary add-btn" onClick={() => handleAddArrayItem('languages', { name: '', level: '' })}>
            <Plus size={16} /> {t(lang, 'addLanguage') || 'Dil əlavə et'}
          </button>
        </div>
      )}

      {activeSection === 'certificates' && (
        <div>
          {data.certificates.map((cert, i) => (
            <div key={i} className="form-card">
              <button 
                className="btn btn-ghost form-card-delete" 
                onClick={() => {
                  if (window.confirm(t(lang, 'deleteConfirm') || 'Silmək istədiyinizdən əminsiniz?')) {
                    handleRemoveArrayItem('certificates', i);
                  }
                }} 
                title={t(lang, 'deleteCertTitle') || 'Sertifikatı sil'}
                aria-label={t(lang, 'deleteCertTitle') || 'Sertifikatı sil'}
                style={{ color: 'var(--text-tertiary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--danger)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-tertiary)')}
              >
                <Trash2 size={16} />
              </button>
              <div className="form-grid">
                <div>
                  <label className="label">{t(lang, 'certName') || 'Sertifikatın adı'}</label>
                  <input className="input" value={cert.name} onChange={e => handleArrayChange<Certificate>('certificates', i, 'name', e.target.value)} placeholder="məs. Front-End Development" />
                </div>
                <div>
                  <label className="label">{t(lang, 'organization') || 'Təşkilat / Qurum'}</label>
                  <input className="input" value={cert.organization} onChange={e => handleArrayChange<Certificate>('certificates', i, 'organization', e.target.value)} placeholder="məs. Code Academy" />
                </div>
                <div>
                  <label className="label">{t(lang, 'date') || 'Verilmə tarixi'}</label>
                  <input className="input" value={cert.date} onChange={e => handleArrayChange<Certificate>('certificates', i, 'date', e.target.value)} placeholder="məs. May 2024" />
                </div>
                <div>
                  <label className="label">{t(lang, 'url') || 'Sertifikat keçidi (URL)'}</label>
                  <input className="input" value={cert.url} onChange={e => handleArrayChange<Certificate>('certificates', i, 'url', e.target.value)} placeholder="https://..." />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary add-btn" onClick={() => handleAddArrayItem('certificates', { name: '', organization: '', date: '', url: '' })} style={{ width: '100%', justifyContent: 'center' }}>
            <Plus size={16} /> {t(lang, 'addCertificate') || 'Sertifikat əlavə et'}
          </button>
        </div>
      )}

      {activeSection === 'custom' && (
        <div>
          {data.custom.map((cust, i) => (
            <div key={i} className="form-card">
              <button className="btn btn-ghost form-card-delete" onClick={() => handleRemoveArrayItem('custom', i)} style={{ color: 'var(--danger)' }} aria-label={t(lang, 'remove')}>
                <Trash2 size={16} />
              </button>
              <div className="form-grid">
                <div className="form-full">
                  <label className="label">{t(lang, 'sectionTitle') || 'Bölmə başlığı'}</label>
                  <input className="input" value={cust.title} onChange={e => handleArrayChange<CustomSection>('custom', i, 'title', e.target.value)} placeholder={t(lang, 'sectionTitle')} />
                </div>
                <div className="form-full">
                  <label className="label">{t(lang, 'description') || 'Təsvir'}</label>
                  <textarea className="textarea" value={cust.content} onChange={e => handleArrayChange<CustomSection>('custom', i, 'content', e.target.value)} placeholder={t(lang, 'description')} style={{ minHeight: '100px' }} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary add-btn" onClick={() => handleAddArrayItem('custom', { title: '', content: '' })}>
            <Plus size={16} /> {t(lang, 'addCustom') || 'Bölmə əlavə et'}
          </button>
        </div>
      )}
    </div>
  );
}
