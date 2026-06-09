import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ar';

export interface TranslationDict {
  brandLogoPrefix: string;
  brandLogoTitle: string;
  brandLogoSubtitle: string;
  navPortfolio: string;
  navWorkspace: string;
  navAdmin: string;
  accessPortal: string;
  simulateEntrance: string;
  clientUser: string;
  employeeUser: string;
  artDirectorUser: string;
  adminUser: string;
  authorizedAdminCheck: string;
  logout: string;
  simulatePortalLogin: string;
  stationCodes: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDesc: string;
  initProjectDirective: string;
  reviewCoordinates: string;
  zurichOffice: string;
  zurichCodes: string;
  zurichAddress: string;
  milanOffice: string;
  milanCodes: string;
  milanAddress: string;
  tokyoOffice: string;
  tokyoCodes: string;
  tokyoAddress: string;
  curatedMasterpieces: string;
  artOfExtraordinary: string;
  portfolioDesc: string;
  filterAll: string;
  filterLogoBranding: string;
  filterDigitalCampaigns: string;
  filterHiFiUI: string;
  noProjects: string;
  aureumStudio: string;
  beginMasterpiece: string;
  initiatingDesignDirectives: string;
  actionBannerDesc: string;
  launchWorkspace: string;
  requestBrief: string;
  privateSalon: string;
  workspaceTitle: string;
  welcomeBack: string;
  myBriefs: string;
  conciergeMessages: string;
  returnDashboard: string;
  registeredBriefs: string;
  designingActive: string;
  aestheticsReleased: string;
  releaseAestheticsBtn: string;
  adminPanel: string;
  executiveDashboard: string;
  operationalControl: string;
  activeRequests: string;
  brandIdentityConfig: string;
  portfolioAesthetics: string;
  personnelCredentials: string;
  secureConciergeChat: string;
  brandSlogan: string;
  systemOperational: string;
  whatsapp: string;
  telegram: string;
  email: string;
  copyEmail: string;
  connectWithUs: string;
  chatDirectorName: string;
  chatOnline: string;
  chatPlaceholder: string;
  chatSend: string;
  clientWorkspaceTitle: string;
}

const translations: Record<Language, TranslationDict> = {
  en: {
    brandLogoPrefix: "Zurich • Milan • Tokyo",
    brandLogoTitle: "MK",
    brandLogoSubtitle: "ADVERTISING & DESIGN",
    navPortfolio: "Portfolio",
    navWorkspace: "My Workspace",
    navAdmin: "Admin Console",
    accessPortal: "Access Portal",
    simulateEntrance: "SIMULATE USER ENTRANCE",
    clientUser: "Client:",
    employeeUser: "Employee:",
    artDirectorUser: "Art Director:",
    adminUser: "Admin Principal:",
    authorizedAdminCheck: "Authorized admin matches: jekwalajeko2@gmail.com",
    logout: "Sign Out",
    simulatePortalLogin: "Simulate Portal Login:",
    stationCodes: "Zurich • Milan • Tokyo",
    heroTitle: "MK",
    heroSubtitle: "Couture Campaigns & High-Fidelity brand Architectures",
    heroDesc: "We construct high-end digital campaigns, structural logo identities, and bespoke interface systems for brands that command authority.",
    initProjectDirective: "✦ Initialize Project Directive",
    reviewCoordinates: "Review Coordinates",
    zurichOffice: "Zurich Office",
    zurichCodes: "STATION CODES: ZH-8001",
    zurichAddress: "Bahnhofstrasse 44, 8001 Zürich, Switzerland\nInquiries: concierge@aureum.agency",
    milanOffice: "Milan Atelier",
    milanCodes: "STATION CODES: MI-20121",
    milanAddress: "Via della Spiga 12, 20121 Milano, Italy\nPh: +39 02 555 8192",
    tokyoOffice: "Tokyo Chamber",
    tokyoCodes: "STATION CODES: TYO-107",
    tokyoAddress: "Minato-ku, Minami-Aoyama, Tokyo 107-0062, Japan\nCoordinates: 35.66° N, 139.71° E",
    curatedMasterpieces: "✦ Curated Masterpieces",
    artOfExtraordinary: "THE ART OF EXTRAORDINARY",
    portfolioDesc: "We construct identities and build high-fidelity custom brand designs for visionaries. Explore our archive of digital campaigns and couture digital interfaces.",
    filterAll: "All",
    filterLogoBranding: "Logo & Branding",
    filterDigitalCampaigns: "Digital Campaigns",
    filterHiFiUI: "High-Fidelity UI/UX",
    noProjects: "No Projects Registered",
    aureumStudio: "MK Studio",
    beginMasterpiece: "✦ Begin Your Masterpiece",
    initiatingDesignDirectives: "INITIATING DESIGN DIRECTIVES",
    actionBannerDesc: "Ready to deploy bespoke aesthetics for your corporation? Fill out our formal, step-by-step branding & technical architecture briefing list.",
    launchWorkspace: "Launch Client Workspace",
    requestBrief: "Request a Design Brief",
    privateSalon: "✦ Private Client Salon",
    workspaceTitle: "MK Client Workspace",
    welcomeBack: "Welcome back to your private design archive,",
    myBriefs: "MY BRIEFS & QUEUE",
    conciergeMessages: "CONCIERGE MESSAGES",
    returnDashboard: "← Return to Dashboard",
    registeredBriefs: "Registered Briefs",
    designingActive: "Designing Active",
    aestheticsReleased: "Aesthetics Released",
    releaseAestheticsBtn: "Explore/Add Briefings",
    adminPanel: "✦ Administrative Control Console",
    executiveDashboard: "Executive Dashboard",
    operationalControl: "Operational Control",
    activeRequests: "ACTIVE SPECIFICATIONS",
    brandIdentityConfig: "BRAND CORDS & SETUP",
    portfolioAesthetics: "PORTFOLIO ARCHIVES",
    personnelCredentials: "STAFF SALON",
    secureConciergeChat: "SECURE CHAT SECRETS",
    brandSlogan: "Define luxury vectors and manage active digital requests globally.",
    systemOperational: "Agency Systems Operational",
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    email: "Email",
    copyEmail: "Copy to Clipboard",
    connectWithUs: "Connect with us",
    chatDirectorName: "Art Director: Julian",
    chatOnline: "Online",
    chatPlaceholder: "Type a message...",
    chatSend: "Send",
    clientWorkspaceTitle: "MK Client Workspace"
  },
  ar: {
    brandLogoPrefix: "زيورخ • ميلان • طوكيو",
    brandLogoTitle: "MK",
    brandLogoSubtitle: "للدعايا و الإعلان",
    navPortfolio: "معرض أعمالنا الإبداعية",
    navWorkspace: "الصالون الإبداعي بتاعي",
    navAdmin: "لوحة التحكم التنفيذية",
    accessPortal: "بوابة الدخول",
    simulateEntrance: "تجربة دخول الموظفين والعملاء",
    clientUser: "باشا العميل:",
    employeeUser: "الزميل المصمم:",
    artDirectorUser: "المخرج الفني:",
    adminUser: "المدير التنفيذي المسؤول:",
    authorizedAdminCheck: "البريد الإلكتروني المعتمد للمدير: jekwalajeko2@gmail.com",
    logout: "تسجيل الخروج الآمن",
    simulatePortalLogin: "الدخول السريع للاختبار:",
    stationCodes: "زيورخ • ميلان • طوكيو",
    heroTitle: "MK",
    heroSubtitle: "تصميمات و هوية متفصلين علشانك",
    heroDesc: "",
    initProjectDirective: "✦ ابدأ مشروعك الفني معانا",
    reviewCoordinates: "اتفرج على تحفنا الفنية",
    zurichOffice: "مكتب زيورخ",
    zurichCodes: "كود المحطة: ZH-8001",
    zurichAddress: "شارع باهنهوف ستراسه 44، 8001 زيورخ، سويسرا\nالاستفسارات: concierge@aureum.agency",
    milanOffice: "أتيلييه ميلان",
    milanCodes: "كود المحطة: MI-20121",
    milanAddress: "شارع فيا ديلا سبيجا 12، 20121 ميلانو، إيطاليا\nهاتف: +39 02 555 8192",
    tokyoOffice: "غرفة طوكيو",
    tokyoCodes: "كود المحطة: TYO-107",
    tokyoAddress: "ميناتو-كو، مينامي-أوياما، طوكيو 107-0062، اليابان\nالإحداثيات: 35.66° شمالاً، 139.71° شرقاً",
    curatedMasterpieces: "✦ قطع فنية اتصممت على الفرازة",
    artOfExtraordinary: "فن الاختلاف والتميز",
    portfolioDesc: "شغلنا بيتكلم بالصورة",
    filterAll: "الجميع",
    filterLogoBranding: "الشعارات والهويات البصرية",
    filterDigitalCampaigns: "الحملات الإعلانية",
    filterHiFiUI: "الواجهات الذكية وتجربة المستخدم",
    noProjects: "مفيش أعمال فنية مسجلة هنا حالياً",
    aureumStudio: "أستوديو MK المتميز",
    beginMasterpiece: "✦ ابدأ تحفتك الفنية معانا",
    initiatingDesignDirectives: "يلا نبدأ نصمم هويتك",
    actionBannerDesc: "جاهز تعمل هوية بصرية وتصميمات تليق بهيبتك؟ املأ استبيان التصميم خطوة بخطوة.",
    launchWorkspace: "ادخل صالونك الإبداعي الخاص",
    requestBrief: "اطلب استبيان مواصفات التصميم",
    privateSalon: "✦ صالون عملاء النخبة الخاص",
    workspaceTitle: "اشرحلنا طلبك",
    welcomeBack: "أهلاً بيك يا",
    myBriefs: "مواصفات مشاريعك ومتابعة الشغل",
    conciergeMessages: "تواصل معنا ومساعدك الخاص",
    returnDashboard: "← ارجع للوحة التحكم",
    registeredBriefs: "مشاريعك وموجزاتك المسجلة",
    designingActive: "شغالين عليها دلوقتي بحماس",
    aestheticsReleased: "التحف الفنية اللي جهزت بالكامل",
    releaseAestheticsBtn: "ضيف أو استكشف موجز فني جديد",
    adminPanel: "✦ لوحة التحكم والإدارة التنفيذية",
    executiveDashboard: "لوحة القيادة والمتابعة",
    operationalControl: "إدارة الشغل والعمليات",
    activeRequests: "المواصفات الفنية الشغالة دلوقتي",
    brandIdentityConfig: "تعديل هوية الموقع والشعار",
    portfolioAesthetics: "أرشيف المعرض والتحف الفنية",
    personnelCredentials: "صالون كادر الأستوديو والمصممين",
    secureConciergeChat: "الشات السري والدعم الآمن",
    brandSlogan: "بنرسم خطط وبنصمم تحف فنية تخدم كيانات النخبة في العالم.",
    systemOperational: "كل الأنظمة وقواعد البيانات شغالة بأعلى كفاءة وفخامة",
    whatsapp: "واتساب",
    telegram: "تيليجرام",
    email: "البريد الإلكتروني",
    copyEmail: "انسخ الإيميل",
    connectWithUs: "تواصل مع فريق الدعم الخاص بيك",
    chatDirectorName: "المخرج الفني: يوليان",
    chatOnline: "منور أونلاين",
    chatPlaceholder: "اكتب رسالتك هنا...",
    chatSend: "ابعت",
    clientWorkspaceTitle: "صالون عملاء MK الخاص"
  }
};

interface LanguageContextProps {
  language: Language;
  direction: 'ltr' | 'rtl';
  t: (key: keyof TranslationDict) => string;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

interface LanguageProviderProps {
  children: React.ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('aureum_lang');
    return (saved === 'ar' || saved === 'en') ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('aureum_lang', lang);
  };

  const t = (key: keyof TranslationDict): string => {
    return translations[language][key] || translations['en'][key] || String(key);
  };

  const direction = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    // Keep html element direction and lang attribute properly updated in DOM
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    
    // Dynamically inject structural classes to body if needed
    if (language === 'ar') {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }
  }, [language, direction]);

  return React.createElement(
    LanguageContext.Provider,
    { value: { language, direction, t, setLanguage } },
    children
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
