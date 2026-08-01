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
    fullName: 'Nargiz Huseynova',
    position: 'Front-End Developer',
    email: 'nargiz@example.com',
    phone: '+994 50 000 00 00',
    city: 'Baku',
    linkedin: 'linkedin.com/in/nargiz',
    github: 'github.com/nargiz',
    portfolio: 'nargiz.dev',
    photo: '',
  },
  summary: 'Motivated Computer Engineering graduate with a strong interest in Front-End Development and UX/UI Design. Passionate about creating responsive, intuitive and visually engaging digital experiences.',
  experiences: [
    { company: 'LAN Studio', position: 'Front-End Developer Intern', start: 'Jun 2025', end: 'Aug 2025', city: 'Istanbul', country: 'Turkey', description: 'Developed responsive user interfaces using HTML, CSS and JavaScript while collaborating with the development team.' },
  ],
  education: [
    { school: 'Kadir Has University', degree: 'bachelor', field: 'Computer Engineering', gpa: '3.8', start: '2021', end: '2026', city: 'Istanbul', country: 'Turkey', description: 'Relevant focus: web development, software engineering and user-centered digital products.' },
  ],
  skills: ['HTML', 'CSS', 'JavaScript', 'Git & GitHub', 'Responsive Design', 'Figma'],
  languages: [
    { name: 'Azerbaijani', level: 'native' },
    { name: 'English', level: 'b2' },
    { name: 'Turkish', level: 'c1' },
  ],
  certificates: [
    { name: 'Front-End Development', organization: 'Udemy', date: '2026', url: '' },
  ],
  custom: [],
};
