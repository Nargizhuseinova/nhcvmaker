import {
  DEFAULT_CV_DATA,
  DEFAULT_SECTION_ORDER,
  type Certificate,
  type CvData,
  type Education,
  type Experience,
  type Lang,
  type Language,
  type PersonalInfo,
  type SectionId,
  type Template,
} from '@/types/cv';

const LANGUAGES: Lang[] = ['az', 'en', 'tr'];
const TEMPLATES: Template[] = ['minimal', 'modern', 'corporate'];
const SECTION_IDS = DEFAULT_SECTION_ORDER.map(section => section.id);
const ACCENT_PATTERN = /^#[0-9a-f]{6}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function recordArray<T>(value: unknown, normalize: (item: Record<string, unknown>) => T): T[] {
  return Array.isArray(value) ? value.filter(isRecord).map(normalize) : [];
}

function normalizePersonal(value: unknown): PersonalInfo {
  const personal = isRecord(value) ? value : {};
  return {
    fullName: stringValue(personal.fullName, DEFAULT_CV_DATA.personal.fullName),
    position: stringValue(personal.position, DEFAULT_CV_DATA.personal.position),
    email: stringValue(personal.email, DEFAULT_CV_DATA.personal.email),
    phone: stringValue(personal.phone, DEFAULT_CV_DATA.personal.phone),
    city: stringValue(personal.city, DEFAULT_CV_DATA.personal.city),
    linkedin: stringValue(personal.linkedin, DEFAULT_CV_DATA.personal.linkedin),
    github: stringValue(personal.github, DEFAULT_CV_DATA.personal.github),
    portfolio: stringValue(personal.portfolio, DEFAULT_CV_DATA.personal.portfolio),
    photo: stringValue(personal.photo),
  };
}

function normalizeExperience(item: Record<string, unknown>): Experience {
  return {
    company: stringValue(item.company),
    position: stringValue(item.position),
    start: stringValue(item.start),
    end: stringValue(item.end),
    city: stringValue(item.city),
    country: stringValue(item.country),
    description: stringValue(item.description),
  };
}

function normalizeEducation(item: Record<string, unknown>): Education {
  return {
    school: stringValue(item.school),
    degree: stringValue(item.degree),
    field: stringValue(item.field),
    gpa: stringValue(item.gpa),
    start: stringValue(item.start),
    end: stringValue(item.end),
    city: stringValue(item.city),
    country: stringValue(item.country),
    description: stringValue(item.description),
  };
}

function normalizeLanguage(item: Record<string, unknown>): Language {
  return { name: stringValue(item.name), level: stringValue(item.level) };
}

function normalizeCertificate(item: Record<string, unknown>): Certificate {
  return {
    name: stringValue(item.name),
    organization: stringValue(item.organization),
    date: stringValue(item.date),
    url: stringValue(item.url),
  };
}

function normalizeSectionOrder(value: unknown): CvData['sectionOrder'] {
  const seen = new Set<SectionId>();
  const normalized = Array.isArray(value)
    ? value.flatMap(item => {
        if (!isRecord(item) || !SECTION_IDS.includes(item.id as SectionId) || seen.has(item.id as SectionId)) {
          return [];
        }
        const id = item.id as SectionId;
        seen.add(id);
        return [{ id, visible: typeof item.visible === 'boolean' ? item.visible : true }];
      })
    : [];

  for (const section of DEFAULT_SECTION_ORDER) {
    if (!seen.has(section.id)) normalized.push({ ...section });
  }

  return normalized;
}

export function normalizeCvData(value: unknown): CvData {
  const data = isRecord(value) ? value : {};
  const cvLanguage = LANGUAGES.includes(data.cvLanguage as Lang)
    ? data.cvLanguage as Lang
    : DEFAULT_CV_DATA.cvLanguage;
  const template = TEMPLATES.includes(data.template as Template)
    ? data.template as Template
    : DEFAULT_CV_DATA.template;

  return {
    cvLanguage,
    template,
    accentColor: typeof data.accentColor === 'string' && ACCENT_PATTERN.test(data.accentColor)
      ? data.accentColor
      : DEFAULT_CV_DATA.accentColor,
    fontFamily: stringValue(data.fontFamily, DEFAULT_CV_DATA.fontFamily),
    sectionOrder: normalizeSectionOrder(data.sectionOrder),
    personal: normalizePersonal(data.personal),
    summary: stringValue(data.summary, DEFAULT_CV_DATA.summary),
    experiences: Array.isArray(data.experiences)
      ? recordArray(data.experiences, normalizeExperience)
      : DEFAULT_CV_DATA.experiences.map(item => ({ ...item })),
    education: Array.isArray(data.education)
      ? recordArray(data.education, normalizeEducation)
      : DEFAULT_CV_DATA.education.map(item => ({ ...item })),
    skills: Array.isArray(data.skills)
      ? data.skills.filter((item): item is string => typeof item === 'string')
      : [...DEFAULT_CV_DATA.skills],
    languages: Array.isArray(data.languages)
      ? recordArray(data.languages, normalizeLanguage)
      : DEFAULT_CV_DATA.languages.map(item => ({ ...item })),
    certificates: Array.isArray(data.certificates)
      ? recordArray(data.certificates, normalizeCertificate)
      : DEFAULT_CV_DATA.certificates.map(item => ({ ...item })),
    custom: Array.isArray(data.custom)
      ? recordArray(data.custom, item => ({
          title: stringValue(item.title),
          content: stringValue(item.content),
        }))
      : DEFAULT_CV_DATA.custom.map(item => ({ ...item })),
  };
}

export function parseCvData(rawJson: string): CvData {
  return normalizeCvData(JSON.parse(rawJson));
}
