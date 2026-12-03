export type Language = 'uz' | 'en';
export type ThemeMode = 'light' | 'dark';

export type NavSectionId = 'about' | 'resume' | 'cover-letter' | 'contact';
export type DocumentId = 'resume' | 'cover-letter';

export type ContactChannelId =
  | 'telegram'
  | 'instagram'
  | 'github'
  | 'email'
  | 'phone'
  | 'location';

export interface ContactChannelMeta {
  readonly id: ContactChannelId;
  readonly href: string | null;
  readonly displayValue: string;
  readonly dataTestId: `contact-${string}`;
  readonly external: boolean;
}

export interface LanguageMeterMeta {
  readonly id: 'uzbek' | 'korean';
  readonly percent: 92 | 70;
  readonly percentLabel: '~92%' | '~70%';
}

export const PROFILE_DATA = {
  fullName: "To'ychiyev Otabek",
  shortMonogram: 'TO',
  portrait: {
    src: `${import.meta.env.BASE_URL}images/otabek-portrait.jpg`,
    width: 360,
    height: 480,
    dataTestId: 'portrait-image',
  },
  navOrder: ['about', 'resume', 'cover-letter', 'contact'] as readonly NavSectionId[],
  documents: {
    resumeDownloadUrl: '/api/documents/resume/download',
    coverLetterDownloadUrl: '/api/documents/cover-letter/download',
    resumeFileName: 'Toychiyev_Otabek_Resume.pdf',
    coverLetterFileName: 'Toychiyev_Otabek_Cover_Letter.pdf',
  },
  metrics: {
    teachingYears: '4',
    topikLevel: 'TOPIK-4',
    studentsTaught: '100+',
    improvementPercent: '~25%',
    groupLeadershipSize: '30+',
    najotStartDate: '2026.06.03',
    najotDurationMonths: '5',
    completedWebsites: '2',
    programCode: 'FN3',
  },
  dates: {
    supportTeacher: '2024.01.10 - 2024.07.28',
    osiyoExperience: '2023.03.01 - 2025.10.04',
    dongEunExperience: '2025.11.01 - 2026.10.15',
    najotStart: '2026.06.03',
    osiyoEducation: '2023 - 2025',
    dongEunEducation: '2025 - 2026',
  },
  languageMeters: [
    { id: 'uzbek', percent: 92, percentLabel: '~92%' },
    { id: 'korean', percent: 70, percentLabel: '~70%' },
  ] as readonly [LanguageMeterMeta, LanguageMeterMeta],
  contacts: [
    {
      id: 'telegram',
      href: 'https://t.me/Tuychiyevw',
      displayValue: 't.me/Tuychiyevw',
      dataTestId: 'contact-telegram',
      external: true,
    },
    {
      id: 'instagram',
      href: 'https://instagram.com/tuychiyev_2009',
      displayValue: 'tuychiyev_2009',
      dataTestId: 'contact-instagram',
      external: true,
    },
    {
      id: 'github',
      href: 'https://github.com/BekCoderX01',
      displayValue: '@BekCoderX01',
      dataTestId: 'contact-github',
      external: true,
    },
    {
      id: 'email',
      href: 'mailto:otabektuychiyev444@gmail.com',
      displayValue: 'otabektuychiyev444@gmail.com',
      dataTestId: 'contact-email',
      external: false,
    },
    {
      id: 'phone',
      href: 'tel:+998955419099',
      displayValue: '+998 95-541-90-99',
      dataTestId: 'contact-phone',
      external: false,
    },
    {
      id: 'location',
      href: null,
      displayValue: "Farg'ona tumani Guzar MFY",
      dataTestId: 'contact-location',
      external: false,
    },
  ] as readonly ContactChannelMeta[],
} as const;
