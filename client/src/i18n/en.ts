import { PROFILE_DATA } from '../data/profile.ts';
import type { SiteTranslations } from './types.ts';

export const en: SiteTranslations = {
  meta: {
    title: "To'ychiyev Otabek — Personal 3D Portfolio",
    description:
      "Personal 3D bilingual portfolio of To'ychiyev Otabek: Korean Support Teacher (TOPIK-4) and Fullstack Developer trainee (Najot Ta'lim FN3).",
  },
  nav: {
    brandName: PROFILE_DATA.fullName,
    brandSubtitle: 'Korean Teacher & Fullstack',
    links: {
      about: 'About Me',
      resume: 'Resume',
      'cover-letter': 'Cover Letter',
      contact: 'Contact',
    },
    langLabel: 'Language',
    themeToLight: 'Switch to light mode',
    themeToDark: 'Switch to dark mode',
    ownerLocked: 'Owner Unlock',
    ownerUnlocked: 'Owner Unlocked',
    menuOpen: 'Open navigation menu',
    menuClose: 'Close navigation menu',
  },
  hero: {
    greeting: 'Hello, I am',
    name: PROFILE_DATA.fullName,
    badge: `${PROFILE_DATA.metrics.topikLevel} • Najot Ta'lim ${PROFILE_DATA.metrics.programCode}`,
    roles: [
      'Korean Support Teacher',
      `Fullstack Developer Trainee (Najot Ta'lim ${PROFILE_DATA.metrics.programCode})`,
    ],
    tagline:
      "Korean Support Teacher with 4 years of teaching experience (TOPIK-4, 100+ students, ~25% improvement) and Fullstack Developer trainee at Najot Ta'lim (FN3) since 2026.06.03 with 2 completed website designs.",
    portraitAlt: "Portrait photo of To'ychiyev Otabek",
    portraitCaption: 'Korean Support Teacher & Fullstack Developer',
    ctaAbout: 'About Me',
    ctaResume: 'View Resume',
    ctaContact: 'Contact Me',
    webglLabel: 'Interactive 3D WebGL scene',
  },
  about: {
    eyebrow: 'Profile',
    title: 'About Me',
    subtitle: 'Combining 4 years of Korean language instruction with Fullstack web development',
    bioParagraphs: [
      'As a qualified Korean Support Teacher with 4 years of teaching experience and TOPIK-4 certification, I have delivered engaging and effective lessons helping 100+ students build their Korean language proficiency—achieving approximately ~25% improvement in student knowledge. I have also conducted independent mock tests (Mustaqil Sinov Imtihonlar) and independently reviewed and analyzed student results.',
      "In addition, I bring leadership experience managing groups of 30+ members, lifting student motivation, and delivering one-on-one support lessons. Since 2026.06.03, I have been training as a Fullstack Developer trainee at Najot Ta'lim (FN3) for 5 months to date, passing every monthly exam and completing 2 full website designs.",
    ],
    highlights: [
      {
        value: '4 Years',
        label: 'Teaching Experience',
        detail: 'Korean Support Teacher',
      },
      {
        value: 'TOPIK-4',
        label: 'Korean Proficiency',
        detail: 'Exam standards & practical coaching',
      },
      {
        value: '100+',
        label: 'Students Taught',
        detail: 'Engaging & individualized lessons',
      },
      {
        value: '~25%',
        label: 'Score Improvement',
        detail: 'Independent mock tests & analysis',
      },
      {
        value: '30+',
        label: 'Group Leadership',
        detail: 'Managing & supervising 30+ member teams',
      },
      {
        value: '2',
        label: 'Website Designs',
        detail: "Najot Ta'lim Fullstack (FN3) since 2026.06.03",
      },
    ],
  },
  resume: {
    eyebrow: 'Curriculum Vitae',
    title: 'Resume',
    subtitle: 'Work experience, education history, core skills, and language proficiency',
    downloadLabel: 'Download Resume (PDF)',
    lockedDownloadLabel: 'Resume PDF — Unlock as Owner',
    downloadingLabel: 'Downloading...',
    experience: {
      heading: 'Experience',
      items: [
        {
          id: 'support-teacher',
          period: PROFILE_DATA.dates.supportTeacher,
          role: 'Korean Support Teacher',
          organization: 'Korean Language Teaching',
          summary:
            'Team collaboration, raising student motivation, and delivering individual lessons whenever needed. Exercising leadership by managing and independently supervising groups of 30+ members.',
        },
        {
          id: 'osiyo-academy',
          period: PROFILE_DATA.dates.osiyoExperience,
          role: 'Korean Support Teacher',
          organization: 'Osiyo Academy',
          summary:
            'Taught Korean language learners at Osiyo Academy using individualized instruction, supporting 100+ students toward ~25% proficiency gains and conducting independent mock tests and result analysis.',
        },
        {
          id: 'dong-eun-academy',
          period: PROFILE_DATA.dates.dongEunExperience,
          role: 'Korean Support Teacher',
          organization: 'Dong-Eun Academy',
          summary:
            'Advanced and final-level Korean language training and support teaching engagement at Dong-Eun Academy.',
        },
        {
          id: 'najot-talim',
          period: `${PROFILE_DATA.dates.najotStart} - present`,
          role: 'Developer — Fullstack (FN3)',
          organization: "Najot Ta'lim",
          summary:
            "5 months of successful Fullstack (FN3) training at Najot Ta'lim from 2026.06.03 to present, passing every monthly exam and delivering 2 completed website designs.",
        },
      ],
    },
    education: {
      heading: 'Education',
      items: [
        {
          id: 'osiyo-edu',
          period: PROFILE_DATA.dates.osiyoEducation,
          institution: 'Osiyo Academy',
          program: 'Korean Language — Beginner & Intermediate Levels',
        },
        {
          id: 'dong-eun-edu',
          period: PROFILE_DATA.dates.dongEunEducation,
          institution: 'Dong-Eun Academy',
          program: 'Korean Language — Upper & Final Levels',
        },
        {
          id: 'najot-edu',
          period: '2026 - present',
          institution: "Najot Ta'lim",
          program: 'Fullstack (FN3)',
        },
      ],
    },
    skills: {
      heading: 'Skills',
      items: [
        'Teamwork',
        'Leadership',
        'TOPIK-4',
        'Creative Thinking',
        'Conducting Mock Tests',
        'Independent Analysis',
      ],
    },
    languages: {
      heading: 'Languages',
      items: [
        {
          id: 'uzbek',
          name: 'Uzbek',
          level: 'Native',
          percentLabel: '~92%',
        },
        {
          id: 'korean',
          name: 'Korean',
          level: 'TOPIK-4',
          percentLabel: '~70%',
        },
      ],
    },
  },
  coverLetter: {
    eyebrow: 'Application Letter',
    title: 'Cover Letter',
    subtitle: 'Application cover letter addressed to Dong-Eun Academy',
    recipientBadge: 'To: Dong-Eun Academy',
    salutation: 'Dear Dong-Eun Academy team,',
    paragraphs: [
      'I am writing to apply for the Korean Support Teacher position at Dong-Eun Academy. I have over 3 years of experience teaching the Korean language, and holding a TOPIK-4 certification aligns well with the requirements of this position.',
      'During my time working at Osiyo Academy, I taught students with an individualized approach and placed special focus on boosting their motivation. Over that period, I worked with 100+ students and achieved approximately 25% improvement in their Korean language proficiency. I also conducted mock tests for students, independently analyzed the results, identified weak areas, and adapted lessons accordingly.',
      "I also have experience managing groups of 30+ members, collaborating effectively within a team, and providing leadership. Because of my TOPIK-4 level, I can clearly explain exam requirements and grading criteria to students in practice. Currently, I am studying Fullstack development at Najot Ta'lim, which allows me to integrate digital tools into my lessons.",
      'I would like to become part of the Dong-Eun Academy team and contribute to raising student results even further. Thank you for your time and consideration for an interview.',
    ],
    closing: 'Sincerely,',
    signature: PROFILE_DATA.fullName,
    downloadLabel: 'Download Cover Letter (PDF)',
    lockedDownloadLabel: 'Cover Letter PDF — Unlock as Owner',
    downloadingLabel: 'Downloading...',
  },
  contact: {
    eyebrow: 'Get in Touch',
    title: 'Contact & Social Links',
    subtitle: 'Connect for Korean language teaching or Fullstack web projects',
    externalAction: 'Open',
    items: {
      telegram: { label: 'Telegram', description: 'Direct messaging' },
      instagram: { label: 'Instagram', description: 'Social profile' },
      github: { label: 'GitHub', description: 'Code & repositories' },
      email: { label: 'Gmail', description: 'Email correspondence' },
      phone: { label: 'Phone', description: 'Direct phone call' },
      location: { label: 'Location', description: 'Fergana Region, Uzbekistan' },
    },
    form: {
      title: 'Send a Direct Message',
      subtitle:
        'Leave a message regarding Korean tutoring, collaboration, or web projects — delivered via Telegram.',
      channelLabel: 'Preferred Channel',
      channels: {
        telegram: 'Telegram',
        instagram: 'Instagram',
        github: 'GitHub',
        email: 'Gmail',
      },
      nameLabel: 'Your Name',
      namePlaceholder: 'e.g., Alex',
      contactLabel: 'Telegram / Instagram / Email',
      contactPlaceholder: '@username or email',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message here...',
      submitButton: 'Send Message',
      submittingButton: 'Sending...',
      errorRequired: 'Please fill in your name, contact info, and message.',
      errorNetwork: 'Unable to send message right now. Please try again.',
      successBot: 'Your message has been delivered straight to Telegram!',
      successDirect:
        'Your message is ready! Click below to send it directly:',
      openTelegramButton: 'Send on Telegram',
      openInstagramButton: 'Open Instagram',
      openGithubButton: 'Open GitHub',
      openEmailButton: 'Send via Gmail',
    },
  },
  ownerAuth: {
    lockedBadge: 'Owner Only',
    unlockedBadge: 'Downloads Unlocked',
    unlockHint:
      'All on-screen content is freely viewable by visitors. Downloading PDF files requires owner password/PIN authentication.',
    modalTitleLocked: 'Owner Authentication',
    modalTitleUnlocked: 'Owner Session Active',
    modalDescriptionLocked:
      'Enter the owner password or PIN to unlock Resume and Cover Letter PDF downloads.',
    modalDescriptionUnlocked:
      'You are authenticated as the owner. Resume and Cover Letter PDF downloads are unlocked.',
    pinLabel: 'Owner Password / PIN',
    pinPlaceholder: 'Enter password or PIN',
    submitButton: 'Unlock Downloads',
    submittingButton: 'Verifying...',
    cancelButton: 'Cancel',
    closeButton: 'Close',
    logoutButton: 'Lock / Logout',
    errorEmpty: 'Please enter the owner password or PIN.',
    errorInvalid: 'Invalid owner password or PIN. Please try again.',
    errorNetwork: 'Unable to reach authentication server.',
    downloadError: 'Unable to download PDF file.',
  },
  footer: {
    copyright: "© 2026 To'ychiyev Otabek. All rights reserved.",
    builtWith: 'Interactive 3D & bilingual (UZ / EN) personal website',
  },
};
