import { PROFILE_DATA } from '../data/profile.ts';
import type { SiteTranslations } from './types.ts';

export const uz: SiteTranslations = {
  meta: {
    title: "To'ychiyev Otabek — Shaxsiy 3D Portfel",
    description:
      "To'ychiyev Otabek: Koreys tili yordamchi o'qituvchisi (TOPIK-4) va Fullstack dasturchi (Najot Ta'lim FN3) shaxsiy 3D veb-sayti.",
  },
  nav: {
    brandName: PROFILE_DATA.fullName,
    brandSubtitle: 'Koreys tili & Fullstack',
    links: {
      about: 'Men haqimda',
      resume: 'Rezyume',
      'cover-letter': 'Motivatsion xat',
      contact: 'Aloqa',
    },
    langLabel: 'Til',
    themeToLight: "Yorug' rejimga o'tish",
    themeToDark: "Tungi rejimga o'tish",
    ownerLocked: 'Egasi kirishi',
    ownerUnlocked: 'Egasi (ochiq)',
    menuOpen: 'Menyuni ochish',
    menuClose: 'Menyuni yopish',
  },
  hero: {
    greeting: 'Assalomu alaykum, men',
    name: PROFILE_DATA.fullName,
    badge: `${PROFILE_DATA.metrics.topikLevel} • Najot Ta'lim ${PROFILE_DATA.metrics.programCode}`,
    roles: [
      "Koreys tili yordamchi o'qituvchisi (Korean Support Teacher)",
      `Fullstack dasturchi (Najot Ta'lim ${PROFILE_DATA.metrics.programCode})`,
    ],
    tagline:
      "4 yillik koreys tili o'qitish tajribasi (TOPIK-4, 100+ o'quvchi, ~25% o'sish) hamda 2026.06.03 dan beri Najot Ta'lim FN3 yo'nalishida 2 ta web sayt dizayni yaratgan bo'lajak Fullstack dasturchi.",
    portraitAlt: "To'ychiyev Otabekning portret surati",
    portraitCaption: 'Korean Support Teacher & Fullstack Developer',
    ctaAbout: 'Men haqimda',
    ctaResume: "Rezyumeni ko'rish",
    ctaContact: "Bog'lanish",
    webglLabel: 'Interaktiv 3D WebGL sahna',
  },
  about: {
    eyebrow: 'Profil',
    title: 'Men haqimda',
    subtitle: "Koreys tili ta'limi va zamonaviy Fullstack dasturlash yo'lidagi tajriba",
    bioParagraphs: [
      "Koreys tilini o'rgatish bo'yicha 4 yillik tajriba va TOPIK-4 darajasiga ega malakali Support Teacher sifatida o'quvchilarga qiziqarli va samarali dars o'tish mobaynida 100 dan ortiq (100+) o'quvchilarga koreys tili qobiliyatini oshirishga yordam berilgan. Natijada o'quvchilarning bilimini taxminan 25% (~25%) ga oshirishga erishilgan. Ular bilan Mustaqil Sinov Imtihonlar (mock testlar) o'tkazilgan hamda natijalar mustaqil tekshirilib tahlil qilingan.",
      "Bundan tashqari, 30 kishi va undan ko'proq (30+) jamoalarni boshqarish, yetakchilik qilish, o'quvchilar motivatsiyasini ko'tarish va individual darslar o'tish tajribasiga egaman. 2026.06.03 dan hozirgi kungacha Najot Ta'limda Fullstack (FN3) yo'nalishida 5 oylik muvaffaqiyatli ta'lim olib, har bir oylik imtihonidan muvaffaqiyatli o'tmoqdaman va shu vaqt mobaynida 2 ta Web Sayt dizaynini to'liq holda topshirganman.",
    ],
    highlights: [
      {
        value: '4 yil',
        label: "O'qitish tajribasi",
        detail: "Koreys tili bo'yicha Support Teacher",
      },
      {
        value: 'TOPIK-4',
        label: 'Til sertifikati',
        detail: 'Imtihon mezonlari va amaliy tayyorlov',
      },
      {
        value: '100+',
        label: "O'quvchilar soni",
        detail: 'Qiziqarli va samarali darslar',
      },
      {
        value: '~25%',
        label: 'Bilim oshishi',
        detail: 'Mustaqil Sinov Imtihonlar va tahlil',
      },
      {
        value: '30+',
        label: 'Jamoa yetakchiligi',
        detail: "30 kishi va undan ko'proq guruhlar",
      },
      {
        value: '2 ta',
        label: 'Web Sayt dizayni',
        detail: "Najot Ta'lim Fullstack (FN3), 2026.06.03 dan",
      },
    ],
  },
  resume: {
    eyebrow: "Rezyume ma'lumotlari",
    title: 'Rezyume',
    subtitle: "Ish tajribasi, ta'lim, asosiy ko'nikmalar va til darajalari",
    downloadLabel: 'Rezyumeni yuklab olish (PDF)',
    lockedDownloadLabel: 'Rezyume PDF — Egasi qulfini ochish',
    downloadingLabel: 'Yuklanmoqda...',
    experience: {
      heading: 'Ish tajribasi',
      items: [
        {
          id: 'support-teacher',
          period: PROFILE_DATA.dates.supportTeacher,
          role: 'Korean Support Teacher',
          organization: "Koreys tili yo'nalishi",
          summary:
            "Jamoa bilan ishlash, o'quvchilarning motivatsiyasini ko'tarish va ularga kerak bo'lgan paytda individual darslar o'tish. Yetakchilik qilish, 30 kishi va undan ko'proq (30+) jamoalarni boshqarish va mustaqil nazorat qilish.",
        },
        {
          id: 'osiyo-academy',
          period: PROFILE_DATA.dates.osiyoExperience,
          role: 'Korean Support Teacher',
          organization: 'Osiyo Academy',
          summary:
            "Osiyo Academy'da koreys tili bo'yicha o'quvchilarga individual yondashuv asosida darslar o'tish, 100 dan ortiq o'quvchi bilimini taxminan 25% ga oshirish va mustaqil mock testlar o'tkazib natijalarni tahlil qilish.",
        },
        {
          id: 'dong-eun-academy',
          period: PROFILE_DATA.dates.dongEunExperience,
          role: 'Korean Support Teacher',
          organization: 'Dong-Eun Academy',
          summary:
            "Dong-Eun Academy'da yuqori va yakuniy darajalar bo'yicha koreys tili ta'limi va o'quvchilarga amaliy ko'mak ko'rsatish.",
        },
        {
          id: 'najot-talim',
          period: `${PROFILE_DATA.dates.najotStart} - hozirgacha`,
          role: 'Developer — Fullstack (FN3)',
          organization: "Najot Ta'lim",
          summary:
            "Najot Ta'limda Fullstack (FN3) yo'nalishida 2026.06.03 dan hozirgi kungacha 5 oylik muvaffaqiyatli ta'lim olish, har bir oylik imtihonidan muvaffaqiyatli o'tish va shu vaqt mobaynida 2 ta Web Sayt dizaynini to'liq holda topshirish.",
        },
      ],
    },
    education: {
      heading: "Ta'lim",
      items: [
        {
          id: 'osiyo-edu',
          period: PROFILE_DATA.dates.osiyoEducation,
          institution: 'Osiyo Academy',
          program: "Koreys tili — Boshlang'ich va O'rta Darajalar",
        },
        {
          id: 'dong-eun-edu',
          period: PROFILE_DATA.dates.dongEunEducation,
          institution: 'Dong-Eun Academy',
          program: 'Koreys tili — Yuqori va Yakuniy Darajalar',
        },
        {
          id: 'najot-edu',
          period: '2026 - Hozirgacha',
          institution: "Najot Ta'lim",
          program: 'Fullstack (FN3)',
        },
      ],
    },
    skills: {
      heading: "Ko'nikmalar",
      items: [
        'Jamoa bilan ishlash',
        'Yetakchilik',
        'TOPIK-4',
        'Creative fikrlash',
        "Mock testlar o'tkazish",
        'Mustaqil tahlil',
      ],
    },
    languages: {
      heading: 'Tillar',
      items: [
        {
          id: 'uzbek',
          name: "O'zbek tili",
          level: 'Ona tili',
          percentLabel: '~92%',
        },
        {
          id: 'korean',
          name: 'Koreys tili',
          level: 'TOPIK-4',
          percentLabel: '~70%',
        },
      ],
    },
  },
  coverLetter: {
    eyebrow: 'Rasmiy murojaat',
    title: 'Motivatsion xat',
    subtitle: "Dong-Eun Academy jamoasiga yo'llangan ariza xati",
    recipientBadge: 'Qabul qiluvchi: Dong-Eun Academy',
    salutation: 'Hurmatli Dong-Eun Academy jamoasi,',
    paragraphs: [
      "Dong-Eun Academy'da Korean Support Teacher lavozimiga ariza topshirish uchun ushbu xatni yo'llayman. Koreys tilini o'qitishda 3 yildan ortiq tajribaga egaman va TOPIK-4 darajasiga ega bo'lganim bu lavozim talablariga mos keladi deb o'ylayman.",
      "Osiyo Academy'da ishlagan davrimda o'quvchilarga individual yondashuv asosida darslar o'tdim va ularning motivatsiyasini oshirishga alohida e'tibor qaratdim. Shu davr ichida 100 dan ortiq o'quvchi bilan ishladim va ularning koreys tili bilimini taxminan 25% ga oshirishga erishdim. Shuningdek, o'quvchilar uchun mock testlar o'tkazdim, natijalarni mustaqil tahlil qildim va zaif tomonlarni aniqlab, darslarni shunga qarab moslashtirdim.",
      "Men 30 kishi va undan ko'proq guruhlarni boshqarish, jamoa bilan hamkorlikda ishlash va yetakchilik qilishda ham tajribaga egaman. TOPIK-4 darajam tufayli o'quvchilarga imtihon talablari va baholash mezonlarini amalda tushuntira olaman. Hozirda Najot Ta'limda Fullstack yo'nalishida o'qiyapman, bu menga raqamli vositalarni darslarda qo'llash imkonini beradi.",
      "Dong-Eun Academy jamoasining bir qismi bo'lib, o'quvchilarning natijalarini yanada oshirishga hissa qo'shishni xohlayman. Suhbat uchun vaqt ajratganingiz uchun minnatdorman.",
    ],
    closing: 'Hurmat bilan,',
    signature: PROFILE_DATA.fullName,
    downloadLabel: 'Motivatsion xatni yuklab olish (PDF)',
    lockedDownloadLabel: 'Motivatsion xat PDF — Egasi qulfini ochish',
    downloadingLabel: 'Yuklanmoqda...',
  },
  contact: {
    eyebrow: "Bog'lanish",
    title: 'Aloqa va ijtimoiy tarmoqlar',
    subtitle: "Koreys tili ta'limi yoki web loyihalar bo'yicha bog'laning",
    externalAction: 'Ochish',
    items: {
      telegram: { label: 'Telegram', description: 'Tezkor xabar yozish' },
      instagram: { label: 'Instagram', description: 'Ijtimoiy sahifa' },
      github: { label: 'GitHub', description: 'Kod va loyihalar' },
      email: { label: 'Gmail', description: 'Elektron pochta' },
      phone: { label: 'Telefon', description: "Qo'ng'iroq qilish" },
      location: { label: 'Manzil', description: "Farg'ona viloyati, O'zbekiston" },
    },
    form: {
      title: "To'g'ridan-to'g'ri xabar yuborish",
      subtitle:
        "Taklif, hamkorlik yoki koreys tili darslari bo'yicha xabar qoldiring — xabar Telegram orqali yetkaziladi.",
      channelLabel: 'Aloqa kanali',
      channels: {
        telegram: 'Telegram',
        instagram: 'Instagram',
        github: 'GitHub',
        email: 'Gmail',
      },
      nameLabel: 'Ismingiz',
      namePlaceholder: 'Masalan, Alisher',
      contactLabel: 'Telegram / Instagram / Email',
      contactPlaceholder: '@username yoki +998...',
      messageLabel: 'Xabaringiz',
      messagePlaceholder: 'Xabar matnini yozing...',
      submitButton: 'Xabar yuborish',
      submittingButton: 'Yuborilmoqda...',
      errorRequired: "Iltimos, ism, aloqa manzili va xabar matnini to'ldiring.",
      errorNetwork: "Xabar yuborishda xatolik yuz berdi. Qaytadan urinib ko'ring.",
      successBot: "Xabaringiz muvaffaqiyatli Telegram'ga yuborildi!",
      successDirect:
        "Xabaringiz tayyorlandi! Yuborishni yakunlash uchun quyidagi tugma orqali oching:",
      openTelegramButton: "Telegram'da yuborish",
      openInstagramButton: "Instagram'ni ochish",
      openGithubButton: "GitHub'ni ochish",
      openEmailButton: 'Gmail orqali yuborish',
    },
  },
  ownerAuth: {
    lockedBadge: 'Egasi uchun',
    unlockedBadge: 'Yuklab olish ochiq',
    unlockHint:
      "Saytdagi barcha ma'lumotlar barcha uchun ochiq. PDF fayllarni yuklab olish faqat egasining paroli/PIN kodi orqali ochiladi.",
    modalTitleLocked: 'Egasi sifatida kirish',
    modalTitleUnlocked: 'Egasi sessiyasi faol',
    modalDescriptionLocked:
      'Rezyume va Motivatsion xat PDF fayllarini yuklab olish uchun egasining parol yoki PIN kodini kiriting.',
    modalDescriptionUnlocked:
      'Siz egasi sifatida tasdiqlangansiz. Endi Rezyume va Motivatsion xat PDF fayllarini yuklab olishingiz mumkin.',
    pinLabel: 'Parol / PIN kod',
    pinPlaceholder: 'Parol yoki PIN kodni kiriting',
    submitButton: 'Qulfni ochish',
    submittingButton: 'Tekshirilmoqda...',
    cancelButton: 'Bekor qilish',
    closeButton: 'Yopish',
    logoutButton: 'Qulflash / Chiqish',
    errorEmpty: 'Iltimos, parol yoki PIN kodni kiriting.',
    errorInvalid: "Parol yoki PIN noto'g'ri. Qaytadan urinib ko'ring.",
    errorNetwork: "Server bilan bog'lanishda xatolik yuz berdi.",
    downloadError: 'PDF faylni yuklab olishda xatolik yuz berdi.',
  },
  footer: {
    copyright: "© 2026 To'ychiyev Otabek. Barcha huquqlar himoyalangan.",
    builtWith: '3D WebGL va ikki tilli (UZ / EN) shaxsiy veb-sayt',
  },
};
