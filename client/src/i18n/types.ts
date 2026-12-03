import type { ContactChannelId, NavSectionId } from '../data/profile.ts';

export interface HighlightCardCopy {
  readonly value: string;
  readonly label: string;
  readonly detail: string;
}

export interface ExperienceItemCopy {
  readonly id: 'support-teacher' | 'osiyo-academy' | 'dong-eun-academy' | 'najot-talim';
  readonly period: string;
  readonly role: string;
  readonly organization: string;
  readonly summary: string;
}

export interface EducationItemCopy {
  readonly id: 'osiyo-edu' | 'dong-eun-edu' | 'najot-edu';
  readonly period: string;
  readonly institution: string;
  readonly program: string;
}

export interface LanguageItemCopy {
  readonly id: 'uzbek' | 'korean';
  readonly name: string;
  readonly level: string;
  readonly percentLabel: '~92%' | '~70%';
}

export interface ContactLabelCopy {
  readonly label: string;
  readonly description: string;
}

export interface SiteTranslations {
  readonly meta: {
    readonly title: string;
    readonly description: string;
  };
  readonly nav: {
    readonly brandName: string;
    readonly brandSubtitle: string;
    readonly links: Record<NavSectionId, string>;
    readonly langLabel: string;
    readonly themeToLight: string;
    readonly themeToDark: string;
    readonly ownerLocked: string;
    readonly ownerUnlocked: string;
    readonly menuOpen: string;
    readonly menuClose: string;
  };
  readonly hero: {
    readonly greeting: string;
    readonly name: string;
    readonly badge: string;
    readonly roles: readonly [string, string];
    readonly tagline: string;
    readonly portraitAlt: string;
    readonly portraitCaption: string;
    readonly ctaAbout: string;
    readonly ctaResume: string;
    readonly ctaContact: string;
    readonly webglLabel: string;
  };
  readonly about: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly bioParagraphs: readonly [string, string];
    readonly highlights: readonly [
      HighlightCardCopy,
      HighlightCardCopy,
      HighlightCardCopy,
      HighlightCardCopy,
      HighlightCardCopy,
      HighlightCardCopy,
    ];
  };
  readonly resume: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly downloadLabel: string;
    readonly lockedDownloadLabel: string;
    readonly downloadingLabel: string;
    readonly experience: {
      readonly heading: string;
      readonly items: readonly [
        ExperienceItemCopy,
        ExperienceItemCopy,
        ExperienceItemCopy,
        ExperienceItemCopy,
      ];
    };
    readonly education: {
      readonly heading: string;
      readonly items: readonly [
        EducationItemCopy,
        EducationItemCopy,
        EducationItemCopy,
      ];
    };
    readonly skills: {
      readonly heading: string;
      readonly items: readonly [string, string, string, string, string, string];
    };
    readonly languages: {
      readonly heading: string;
      readonly items: readonly [LanguageItemCopy, LanguageItemCopy];
    };
  };
  readonly coverLetter: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly recipientBadge: string;
    readonly salutation: string;
    readonly paragraphs: readonly [string, string, string, string];
    readonly closing: string;
    readonly signature: string;
    readonly downloadLabel: string;
    readonly lockedDownloadLabel: string;
    readonly downloadingLabel: string;
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly externalAction: string;
    readonly items: Record<ContactChannelId, ContactLabelCopy>;
    readonly form: {
      readonly title: string;
      readonly subtitle: string;
      readonly channelLabel: string;
      readonly channels: {
        readonly telegram: string;
        readonly instagram: string;
        readonly github: string;
        readonly email: string;
      };
      readonly nameLabel: string;
      readonly namePlaceholder: string;
      readonly contactLabel: string;
      readonly contactPlaceholder: string;
      readonly messageLabel: string;
      readonly messagePlaceholder: string;
      readonly submitButton: string;
      readonly submittingButton: string;
      readonly errorRequired: string;
      readonly errorNetwork: string;
      readonly successBot: string;
      readonly successDirect: string;
      readonly openTelegramButton: string;
      readonly openInstagramButton: string;
      readonly openGithubButton: string;
      readonly openEmailButton: string;
    };
  };
  readonly ownerAuth: {
    readonly lockedBadge: string;
    readonly unlockedBadge: string;
    readonly unlockHint: string;
    readonly modalTitleLocked: string;
    readonly modalTitleUnlocked: string;
    readonly modalDescriptionLocked: string;
    readonly modalDescriptionUnlocked: string;
    readonly pinLabel: string;
    readonly pinPlaceholder: string;
    readonly submitButton: string;
    readonly submittingButton: string;
    readonly cancelButton: string;
    readonly closeButton: string;
    readonly logoutButton: string;
    readonly errorEmpty: string;
    readonly errorInvalid: string;
    readonly errorNetwork: string;
    readonly downloadError: string;
  };
  readonly footer: {
    readonly copyright: string;
    readonly builtWith: string;
  };
}

export type TranslationSchema = SiteTranslations;
