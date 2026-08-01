export interface PersonalInfo {
  fullName: string;
  position: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  github: string;
  portfolio: string;
  photo: string;
}

export interface Experience {
  company: string;
  position: string;
  start: string;
  end: string;
  city: string;
  country: string;
  description: string;
}

export interface Education {
  school: string;
  degree: string;
  field: string;
  gpa: string;
  start: string;
  end: string;
  city: string;
  country: string;
  description: string;
}

export interface Language {
  name: string;
  level: string;
}

export interface Certificate {
  name: string;
  organization: string;
  date: string;
  url: string;
}

export interface CustomSection {
  title: string;
  content: string;
}

export type SectionId = 'personal' | 'summary' | 'experiences' | 'education' | 'skills' | 'languages' | 'certificates' | 'custom';

export interface SectionOrder {
  id: SectionId;
  visible: boolean;
}

export type Lang = 'az' | 'en' | 'tr';
export type Theme = 'light' | 'dark';
export type Template = 'minimal' | 'modern' | 'corporate';

export interface CvData {
  cvLanguage: Lang;
  template: Template;
  accentColor: string;
  fontFamily: string;
  sectionOrder: SectionOrder[];
  personal: PersonalInfo;
  summary: string;
  experiences: Experience[];
  education: Education[];
  skills: string[];
  languages: Language[];
  certificates: Certificate[];
  custom: CustomSection[];
}

export interface User {
  id: number;
  email: string;
  role: 'user' | 'admin';
  is_pro: number;
  exports_left: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AdminStats {
  totalUsers: number;
  proUsers: number;
}

export interface AdminUser {
  id: number;
  email: string;
  role: string;
  is_pro: number;
  exports_left: number;
  created_at: string;
}

export const DEFAULT_SECTION_ORDER: SectionOrder[] = [
  { id: 'personal', visible: true },
  { id: 'summary', visible: true },
  { id: 'experiences', visible: true },
  { id: 'education', visible: true },
  { id: 'skills', visible: true },
  { id: 'languages', visible: true },
  { id: 'certificates', visible: true },
  { id: 'custom', visible: true },
];

export const DEFAULT_CV_DATA: CvData = {
  cvLanguage: 'en',
  template: 'minimal',
  accentColor: '#7c3aed',
  fontFamily: 'Inter',
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  personal: {
    fullName: '',
    position: '',
    email: '',
    phone: '',
    city: '',
    linkedin: '',
    github: '',
    portfolio: '',
    photo: '',
  },
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  languages: [],
  certificates: [],
  custom: [],
};
