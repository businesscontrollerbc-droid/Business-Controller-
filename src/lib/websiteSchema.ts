import heroRetailImg from '../assets/images/bc_hero_retail_1797930594317.jpg';
import heroWarehouseImg from '../assets/images/bc_hero_warehouse_1797930594231.jpg';
import featureTeamImg from '../assets/images/bc_feature_team_1797930593532.jpg';

export type WebsiteLang = 'en' | 'bn';
export type VideoPlatform = 'none' | 'youtube' | 'tiktok' | 'facebook' | 'instagram' | 'mp4';

export interface WebsiteTickerItem {
  id: string;
  textEn: string;
  textBn: string;
  actionType: 'article' | 'url' | 'apk' | 'support';
  target: string;
}

export interface WebsiteQuickAction {
  id: string;
  icon: 'newspaper' | 'chart' | 'video' | 'cloud' | 'download' | 'shield' | 'phone' | 'sparkles';
  labelEn: string;
  labelBn: string;
  actionType: 'article' | 'apk' | 'support' | 'section' | 'url';
  target: string;
}

export interface WebsiteHeroSlide {
  id: string;
  imageUrl: string;
  kickerEn: string;
  kickerBn: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  ctaEn: string;
  ctaBn: string;
  actionType: 'article' | 'apk' | 'url';
  target: string;
}

export interface WebsiteFeatureCard {
  id: string;
  imageUrl: string;
  tagEn: string;
  tagBn: string;
  metricEn: string;
  metricBn: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  actionType: 'article' | 'apk' | 'url';
  target: string;
}

export interface WebsiteBentoCard {
  id: string;
  num: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  statEn: string;
  statBn: string;
  spanWide?: boolean;
}

export interface WebsitePhoneScreen {
  id: string;
  labelEn: string;
  labelBn: string;
  badge: string;
  headlineEn: string;
  headlineBn: string;
  amount: string;
  subMetricEn: string;
  subMetricBn: string;
  rows: Array<{ titleEn: string; titleBn: string; value: string }>;
}

export interface WebsiteFaqItem {
  id: string;
  questionEn: string;
  questionBn: string;
  answerEn: string;
  answerBn: string;
}

export interface WebsiteTestimonial {
  id: string;
  nameEn: string;
  nameBn: string;
  roleEn: string;
  roleBn: string;
  quoteEn: string;
  quoteBn: string;
}

export interface WebsitePortalConfig {
  brand: {
    title: string;
    logoUrl: string;
    companyEn: string;
    companyBn: string;
    primaryColor: string;
    accentColor: string;
  };
  sections: {
    showTicker: boolean;
    showQuickActions: boolean;
    showHeroSlider: boolean;
    showCoverflow: boolean;
    showBento: boolean;
    showArticles: boolean;
    showPhoneShowcase: boolean;
    showTestimonials: boolean;
    showFaq: boolean;
  };
  sectionOrder: string[];
  heroIntro: {
    eyebrowEn: string;
    eyebrowBn: string;
    headlineEn: string;
    headlineBn: string;
    subtitleEn: string;
    subtitleBn: string;
  };
  tickerItems: WebsiteTickerItem[];
  quickActions: WebsiteQuickAction[];
  heroSlides: WebsiteHeroSlide[];
  showcaseCards: WebsiteFeatureCard[];
  bentoCards: WebsiteBentoCard[];
  phoneSection: {
    titleEn: string;
    titleBn: string;
    subtitleEn: string;
    subtitleBn: string;
    screens: WebsitePhoneScreen[];
  };
  appLinks: {
    apkVersion: string;
    apkDownloadUrl: string;
    apkReleaseNotesEn: string;
    apkReleaseNotesBn: string;
    userAppUrl: string;
    playStoreUrl: string;
    androidPackageId: string;
    preferPlayStoreOnMissingApp: boolean;
    websiteBaseUrl: string;
  };
  support: {
    email: string;
    phone: string;
    whatsapp: string;
    facebookUrl: string;
    youtubeUrl: string;
    addressEn: string;
    addressBn: string;
    footerBioEn: string;
    footerBioBn: string;
    privacyEn: string;
    privacyBn: string;
    termsEn: string;
    termsBn: string;
    securityEn: string;
    securityBn: string;
  };
  testimonials: WebsiteTestimonial[];
  faqs: WebsiteFaqItem[];
}

export interface WebsiteArticle {
  id: string;
  title: string;
  kind: 'website_article';
  status: 'published' | 'draft';
  visibility: 'public';
  body: string;
  meta: {
    categoryEn: string;
    categoryBn: string;
    dateEn: string;
    dateBn: string;
    readTimeEn: string;
    readTimeBn: string;
    featured: boolean;
    sortOrder: number;
  };
  headline: {
    en: string;
    bn: string;
    subEn: string;
    subBn: string;
  };
  cover: {
    url: string;
    captionEn: string;
    captionBn: string;
  };
  contentEn: {
    beforeVideo: string;
    afterVideo: string;
    takeawaysText: string;
  };
  contentBn: {
    beforeVideo: string;
    afterVideo: string;
    takeawaysText: string;
  };
  video: {
    platform: VideoPlatform;
    url: string;
    titleEn: string;
    titleBn: string;
    duration: string;
    frameStyle: 'navy-cyan' | 'dark-obsidian' | 'cobalt-glass';
  };
  createdAtMs?: number;
}

export const PRESET_IMAGE_MAP: Record<string, string> = {
  'preset:retail': heroRetailImg,
  'preset:warehouse': heroWarehouseImg,
  'preset:team': featureTeamImg,
  '/assets/hero-retail.jpg': heroRetailImg,
};

export function resolveSafeUrl(raw: unknown, allowRelative = true): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return '';
  if (PRESET_IMAGE_MAP[s]) return PRESET_IMAGE_MAP[s];
  if (allowRelative && s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}

export function resolveSafeContactHref(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return '';
  if (s.startsWith('mailto:') || s.startsWith('tel:')) return s;
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}

export function resolveMediaSrc(raw: unknown, fallback: string): string {
  const resolved = resolveSafeUrl(raw, true);
  return resolved || fallback;
}

export function getVideoEmbedInfo(platform: VideoPlatform, rawUrl: string): {
  mode: 'iframe' | 'video' | 'demo';
  embedUrl: string;
  originalUrl: string;
  portrait: boolean;
} {
  const safe = resolveSafeUrl(rawUrl, true);
  const portrait = platform === 'tiktok' || platform === 'instagram';

  if (!safe || platform === 'none') {
    return { mode: 'demo', embedUrl: '/assets/aistudio/VN20261219_032516_f8700271.mp4', originalUrl: safe, portrait };
  }

  if (platform === 'mp4') {
    return { mode: 'video', embedUrl: safe, originalUrl: safe, portrait: false };
  }

  if (platform === 'youtube') {
    const m =
      safe.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,20})/i);
    if (m && m[1]) {
      return {
        mode: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(m[1])}?rel=0`,
        originalUrl: safe,
        portrait: false,
      };
    }
  }

  if (platform === 'tiktok') {
    const m = safe.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
    if (m && m[1]) {
      return {
        mode: 'iframe',
        embedUrl: `https://www.tiktok.com/embed/v2/${encodeURIComponent(m[1])}`,
        originalUrl: safe,
        portrait: true,
      };
    }
  }

  if (platform === 'instagram') {
    const m = safe.match(/instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (m && m[1]) {
      return {
        mode: 'iframe',
        embedUrl: `https://www.instagram.com/reel/${encodeURIComponent(m[1])}/embed`,
        originalUrl: safe,
        portrait: true,
      };
    }
  }

  if (platform === 'facebook') {
    return {
      mode: 'iframe',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(safe)}&show_text=false`,
      originalUrl: safe,
      portrait: false,
    };
  }

  return { mode: 'demo', embedUrl: '/assets/aistudio/VN20261219_032516_f8700271.mp4', originalUrl: safe, portrait };
}

export const DEFAULT_WEBSITE_PORTAL_CONFIG = (): WebsitePortalConfig => ({
  brand: {
    title: 'Business Controller',
    logoUrl: '/icons/bc-icon-512.png',
    companyEn: 'Adyan',
    companyBn: 'আদ্যান',
    primaryColor: '#002764',
    accentColor: '#0284C7',
  },
  sections: {
    showTicker: true,
    showQuickActions: true,
    showHeroSlider: true,
    showCoverflow: true,
    showBento: true,
    showArticles: true,
    showPhoneShowcase: true,
    showTestimonials: true,
    showFaq: true,
  },
  sectionOrder: ['ticker', 'quick', 'hero', 'coverflow', 'bento', 'articles', 'phones', 'testimonials', 'faq'],
  heroIntro: {
    eyebrowEn: 'Business Controller by Adyan',
    eyebrowBn: 'আদ্যান (Adyan)-এর বিজনেস কন্ট্রোলার',
    headlineEn: 'Complete Control Over Your Daily Shop, Stock & Cash.',
    headlineBn: 'দোকানের প্রতিদিনের বিক্রি, স্টক ও ক্যাশের সম্পূর্ণ নিয়ন্ত্রণ এক জায়গায়।',
    subtitleEn: 'Engineered by Adyan for fast offline-first accounting, closed-app push notifications, and encrypted cloud sync.',
    subtitleBn: 'আদ্যান (Adyan) নির্মিত দ্রুতগতির অফলাইন-ফার্স্ট হিসাবরক্ষণ, তাৎক্ষণিক পুশ অ্যালার্ট ও সুরক্ষিত ক্লাউড ব্যাকআপ।',
  },
  tickerItems: [
    {
      id: 'tk-1',
      textEn: 'New Release v2.27.21: Instant closed-app notifications & Learn more action links are now live',
      textBn: 'নতুন ভার্সন ২.২৭.২১: অ্যাপ বন্ধ থাকলেও তাৎক্ষণিক পুশ অ্যালার্ট ও অ্যাকশন লিংক সুবিধা এখন লাইভ',
      actionType: 'article',
      target: 'webart_release_2_27_21',
    },
    {
      id: 'tk-2',
      textEn: 'Five-Minute Daily Cash & Stock Closing Workflow for retail owners',
      textBn: 'মাত্র ৫ মিনিটে দিনশেষে দোকান ও গোডাউনের ক্যাশ এবং স্টক মেলানোর সহজ নিয়ম',
      actionType: 'article',
      target: 'webart_evening_closing',
    },
    {
      id: 'tk-3',
      textEn: 'Download the official Business Controller Android App bundle v2.27.21',
      textBn: 'সর্বশেষ বিজনেস কন্ট্রোলার অ্যান্ড্রয়েড অ্যাপ (v2.27.21) ডাউনলোড করুন',
      actionType: 'apk',
      target: '',
    },
  ],
  quickActions: [
    { id: 'qa-news', icon: 'newspaper', labelEn: 'News & Notices', labelBn: 'খবর ও নোটিশ', actionType: 'article', target: 'webart_release_2_27_21' },
    { id: 'qa-sales', icon: 'chart', labelEn: 'Cash Closing', labelBn: 'ক্যাশ হিসাব', actionType: 'article', target: 'webart_evening_closing' },
    { id: 'qa-video', icon: 'video', labelEn: 'Video Guides', labelBn: 'ভিডিও গাইড', actionType: 'article', target: 'webart_release_2_27_21' },
    { id: 'qa-cloud', icon: 'cloud', labelEn: 'Cloud Sync', labelBn: 'ক্লাউড সিঙ্ক', actionType: 'article', target: 'webart_cloud_backup' },
    { id: 'qa-apk', icon: 'download', labelEn: 'Get App', labelBn: 'অ্যাপ ডাউনলোড', actionType: 'apk', target: '' },
  ],
  heroSlides: [
    {
      id: 'slide-1',
      imageUrl: heroRetailImg,
      kickerEn: 'RELEASE v2.27.21 · ANDROID & WEB',
      kickerBn: 'নতুন ভার্সন ২.২৭.২১ · অ্যান্ড্রয়েড ও ওয়েব',
      titleEn: 'Smart Business Control. Instant Push Alerts.',
      titleBn: 'স্মার্ট ব্যবসা পরিচালনা। তাৎক্ষণিক নোটিফিকেশন।',
      subtitleEn: 'Real-time sales tracking, due reminders, and closed-app owner alerts engineered by Adyan.',
      subtitleBn: 'আদ্যান (Adyan)-এর প্রযুক্তিতে প্রতিদিনের বিক্রি, বাকি আদায় এবং অ্যাপ বন্ধ থাকলেও লাইভ অ্যালার্ট।',
      ctaEn: 'Read Full Release',
      ctaBn: 'বিস্তারিত খবর পড়ুন',
      actionType: 'article',
      target: 'webart_release_2_27_21',
    },
    {
      id: 'slide-2',
      imageUrl: heroWarehouseImg,
      kickerEn: 'INVENTORY & DAILY CLOSING',
      kickerBn: 'স্টক ও ক্যাশ ক্লোজিং',
      titleEn: 'Every Counter Balanced in Five Minutes.',
      titleBn: 'মাত্র ৫ মিনিটেই মিলিয়ে নিন সারাদিনের ক্যাশ।',
      subtitleEn: 'Track wholesale shelves, repair jobs, invoices, and customer dues without paper notebooks.',
      subtitleBn: 'খাতা-কলমের ঝামেলা ছাড়াই গোডাউনের স্টক ও ইনভয়েস পরিচালনা করুন নিখুঁতভাবে।',
      ctaEn: 'Open Closing Guide',
      ctaBn: 'গাইডটি দেখুন',
      actionType: 'article',
      target: 'webart_evening_closing',
    },
    {
      id: 'slide-3',
      imageUrl: featureTeamImg,
      kickerEn: 'Adyan Cloud Security',
      kickerBn: 'আদ্যান ক্লাউড নিরাপত্তা',
      titleEn: 'Switch Phones. Never Lose a Single Entry.',
      titleBn: 'ফোন বদলালেও হিসাব থাকবে শতভাগ সুরক্ষিত।',
      subtitleEn: 'Encrypted cloud continuity paired with local-only private My Notes for daily operations.',
      subtitleBn: 'স্বয়ংক্রিয় ক্লাউড ব্যাকআপের পাশাপাশি সম্পূর্ণ অফলাইন My Notes-এর আধুনিক সমন্বয়।',
      ctaEn: 'How Backup Works',
      ctaBn: 'নিরাপত্তা ব্যবস্থা দেখুন',
      actionType: 'article',
      target: 'webart_cloud_backup',
    },
  ],
  showcaseCards: [
    {
      id: 'card-push',
      imageUrl: heroRetailImg,
      tagEn: 'NATIVE FCM',
      tagBn: 'নেটিভ অ্যালার্ট',
      metricEn: '26 Deep Links',
      metricBn: '২৬টি শর্টকাট',
      titleEn: 'Closed-App Alert Engine',
      titleBn: 'অ্যাপ বন্ধ থাকলেও নোটিফিকেশন',
      descEn: 'Receive urgent owner notices with optional Learn more buttons linking directly to target screens.',
      descBn: 'নোটিশের ভেতরেই থাকছে কাস্টম অ্যাকশন বাটন—ট্যাপ করলেই খুলবে প্রয়োজনীয় পেজ।',
      actionType: 'article',
      target: 'webart_release_2_27_21',
    },
    {
      id: 'card-ledger',
      imageUrl: heroWarehouseImg,
      tagEn: 'OFFLINE READY',
      tagBn: 'অফলাইন সুবিধা',
      metricEn: 'SMS + WhatsApp',
      metricBn: 'হোয়াটসঅ্যাপ ও এসএমএস',
      titleEn: '4-Channel Due & Invoice Tools',
      titleBn: 'বাকি রিমাইন্ডার ও ইনভয়েস',
      descEn: 'Send itemized customer reminders over SMS, WhatsApp, or shareable cards in one tap.',
      descBn: 'এক ক্লিকেই ক্রেতার কাছে বকেয়া টাকার বিবরণ পাঠান হোয়াটসঅ্যাপ বা এসএমএসে।',
      actionType: 'article',
      target: 'webart_evening_closing',
    },
    {
      id: 'card-backup',
      imageUrl: featureTeamImg,
      tagEn: 'PRIVACY FIRST',
      tagBn: 'সম্পূর্ণ গোপন',
      metricEn: 'Dual Sync',
      metricBn: 'ক্লাউড + লোকাল',
      titleEn: 'Encrypted Backup & Local Notes',
      titleBn: 'নিরাপদ ব্যাকআপ ও প্রাইভেট নোট',
      descEn: 'Keep shop ledgers synced in Firestore while sensitive quick notes stay strictly on your device.',
      descBn: 'ব্যবসার মূল হিসাব ক্লাউডে আর আপনার ব্যক্তিগত নোট থাকবে শুধুমাত্র আপনার ফোনে।',
      actionType: 'article',
      target: 'webart_cloud_backup',
    },
    {
      id: 'card-editorial',
      imageUrl: heroRetailImg,
      tagEn: 'NO-CODE ADMIN',
      tagBn: 'অ্যাডমিন কন্ট্রোল',
      metricEn: 'EN + বাংলা',
      metricBn: 'ইংরেজি ও বাংলা',
      titleEn: 'Live Newspaper & Video CMS',
      titleBn: 'নিউজপেপার আর্টিকেল ও ভিডিও',
      descEn: 'Publish long bilingual notices with bold highlights and branded mid-article videos from Admin.',
      descBn: 'অ্যাডমিন অ্যাপ থেকেই বোল্ড টেক্সট ও মাঝখানে ভিডিওসহ দীর্ঘ নিউজ আর্টিকেল প্রকাশ করুন।',
      actionType: 'article',
      target: 'webart_release_2_27_21',
    },
  ],
  bentoCards: [
    {
      id: 'b1',
      num: '01',
      titleEn: 'Zero-Wait Offline POS, Inventory & Service Ledger',
      titleBn: 'ইন্টারনেট ছাড়াই বিরতিহীন বিক্রি, স্টক ও সার্ভিস হিসাব',
      descEn: 'Record retail invoices, wholesale purchases, tailoring orders, and mobile repair tickets instantly even when mobile data drops out.',
      descBn: 'দোকানে ইন্টারনেট না থাকলেও দ্রুত বেচাকেনা, গোডাউনের স্টক, টেইলরিং অর্ডার ও সার্ভিসিংয়ের সম্পূর্ণ হিসাব নির্বিঘ্নে লিখে রাখুন।',
      statEn: '26 Integrated Business Modules',
      statBn: '২৬টি পূর্ণাঙ্গ ব্যবসায়িক মডিউল',
      spanWide: true,
    },
    {
      id: 'b2',
      num: '02',
      titleEn: 'Multi-Counter Staff Isolation',
      titleBn: 'কর্মচারীদের আলাদা রোল ও নিরাপত্তা',
      descEn: 'Grant cashiers and managers strictly scoped permissions while owner accounts keep full financial control.',
      descBn: 'ক্যাশিয়ার বা ম্যানেজার শুধু নির্ধারিত কাজ করতে পারবেন; মালিকের মূল লাভ-ক্ষতি ও গোপন হিসাব থাকবে সুরক্ষিত।',
      statEn: 'Role-Verified Access',
      statBn: 'রোল-ভিত্তিক নিয়ন্ত্রণ',
    },
    {
      id: 'b3',
      num: '03',
      titleEn: 'BC AI Business Assistant',
      titleBn: 'BC AI স্মার্ট বিজনেস সহায়ক',
      descEn: 'Ask profit summaries, top selling products, or customer due insights anytime in English or Bengali.',
      descBn: 'বাংলা বা ইংরেজিতে যেকোনো সময় জেনে নিন আজকের লাভ, সেরা পণ্য কিংবা বকেয়া তালিকার বিশ্লেষণ।',
      statEn: 'Hybrid Online & Offline',
      statBn: 'অনলাইন ও অফলাইন মোড',
    },
    {
      id: 'b4',
      num: '04',
      titleEn: 'Direct No-Code Website & Push Synchronization',
      titleBn: 'অ্যাডমিন অ্যাপ থেকেই ওয়েবসাইট ও পুশ নোটিশ নিয়ন্ত্রণ',
      descEn: 'Publish app version links, news articles, and priority push notifications with deep-linked buttons from your Admin console.',
      descBn: 'কোডিং ছাড়াই অ্যাডমিন প্যানেল থেকে ওয়েবসাইটের সব লেখা, ভিডিও, নতুন ভার্সনের ডাউনলোড লিংক ও পুশ অ্যালার্ট পাঠান।',
      statEn: 'Real-Time Firestore Sync',
      statBn: 'তাৎক্ষণিক রিয়েল-টাইম সিঙ্ক',
      spanWide: true,
    },
  ],
  phoneSection: {
    titleEn: 'Experience the Power of Business Controller App',
    titleBn: 'হাতের মুঠোয় বিজনেস কন্ট্রোলার মোবাইল অ্যাপ',
    subtitleEn: 'Tap any device screen below to inspect live command modules, instant push cards, and private notes.',
    subtitleBn: 'নিচের যেকোনো ফোনের স্ক্রিনে ট্যাপ করে ড্যাশবোর্ড, নোটিফিকেশন ও অফলাইন নোটস যাচাই করুন।',
    screens: [
      {
        id: 'dash',
        labelEn: 'Daily Command',
        labelBn: 'মূল ড্যাশবোর্ড',
        badge: 'v2.27.21',
        headlineEn: 'Today Cash & Sales',
        headlineBn: 'আজকের মোট বিক্রি',
        amount: '৳ 84,650',
        subMetricEn: '+18.4% vs yesterday · 42 invoices',
        subMetricBn: 'গতকালের চেয়ে +১৮.৪% · ৪২টি মেমো',
        rows: [
          { titleEn: 'Cash Counter #1', titleBn: 'ক্যাশ কাউন্টার ১', value: '৳ 52,400' },
          { titleEn: 'Mobile Banking / bKash', titleBn: 'বিকাশ ও নগদ', value: '৳ 21,950' },
          { titleEn: 'Credit Cleared Today', titleBn: 'আজকের বাকি আদায়', value: '৳ 10,300' },
        ],
      },
      {
        id: 'notif',
        labelEn: 'Push Notice',
        labelBn: 'পুশ নোটিশ',
        badge: 'FCM',
        headlineEn: 'New Update Ready',
        headlineBn: 'জরুরি নির্দেশনা',
        amount: 'Admin → User',
        subMetricEn: 'Delivered even when app closed',
        subMetricBn: 'অ্যাপ বন্ধ অবস্থায়ও পৌঁছেছে',
        rows: [
          { titleEn: 'Headline', titleBn: 'শিরোনাম', value: 'v2.27.21 Live' },
          { titleEn: 'Learn more ›', titleBn: 'বিস্তারিত দেখুন ›', value: 'Opens Update URL' },
          { titleEn: 'Priority Channel', titleBn: 'চ্যানেল স্ট্যাটাস', value: 'High Alert' },
        ],
      },
      {
        id: 'notes',
        labelEn: 'My Notes',
        labelBn: 'আমার নোটস',
        badge: 'LOCAL',
        headlineEn: 'Offline Quick Memos',
        headlineBn: 'অফলাইন শপ নোট',
        amount: '100% Private',
        subMetricEn: 'Stored locally · Zero cloud leak',
        subMetricBn: 'ফোনের ভেতরেই সুরক্ষিত · অফলাইন',
        rows: [
          { titleEn: 'Supplier Call @ 5 PM', titleBn: 'বিকেল ৫টায় সাপ্লায়ার কল', value: 'Pinned' },
          { titleEn: 'Packing Tape Restock', titleBn: 'প্যাকিং টেপ অর্ডার', value: 'Ready' },
          { titleEn: 'Counter Shift Handover', titleBn: 'শিফট হিসাব নোট', value: 'Private' },
        ],
      },
    ],
  },
  appLinks: {
    apkVersion: '2.27.21',
    apkDownloadUrl: '',
    apkReleaseNotesEn: 'Includes native closed-app push notifications, clean white launch transition, Learn more notification actions, and offline My Notes.',
    apkReleaseNotesBn: 'রয়েছে অ্যাপ বন্ধ থাকলেও তাৎক্ষণিক পুশ অ্যালার্ট, শুদ্ধ সাদা ওপেনিং স্ক্রিন, অ্যাকশন লিংক ও অফলাইন নোটস।',
    userAppUrl: '/user-app',
    playStoreUrl: '',
    androidPackageId: 'com.adyan.businesscontroller',
    preferPlayStoreOnMissingApp: false,
    websiteBaseUrl: 'https://business-controller-rlqt.onrender.com',
  },
  support: {
    email: 'businesscontrolerbc@gmail.com',
    phone: '',
    whatsapp: '',
    facebookUrl: '',
    youtubeUrl: '',
    addressEn: 'Dhaka, Bangladesh',
    addressBn: 'ঢাকা, বাংলাদেশ',
    footerBioEn: 'Business Controller is engineered by Adyan to simplify daily sales, inventory tracking, customer reminders, and real-time operational notices.',
    footerBioBn: 'আদ্যান (Adyan) নির্মিত বিজনেস কন্ট্রোলার—প্রতিদিনের বিক্রি, স্টক, বাকি আদায় এবং তাৎক্ষণিক নোটিফিকেশনের সম্পূর্ণ ডিজিটাল সমাধান।',
    privacyEn: 'Business Controller (by Adyan) stores operational shop ledgers inside verified user workspaces. Direct management messages stay isolated 1-to-1, and offline My Notes stay strictly on your personal device.',
    privacyBn: 'আদ্যান (Adyan)-এর বিজনেস কন্ট্রোলার আপনার প্রতিটি দোকানের হিসাব ও তথ্য নির্ধারিত ক্লাউড ডেটাবেসে আলাদা নিরাপত্তা স্তরে সংরক্ষণ করে। প্রাইভেট মেসেজ এবং অফলাইন নোটস সম্পূর্ণ গোপন থাকে।',
    termsEn: 'Subscriptions and account services are operated under transparent verification guidelines. Store owners are responsible for regular backup exports and staff permission management.',
    termsBn: 'সাবস্ক্রিপশন ও অ্যাকাউন্ট সেবা স্বচ্ছ যাচাইকরণ নীতিমালার অধীনে পরিচালিত হয়। ব্যবসার নিয়মিত ব্যাকআপ ও কর্মচারী অনুমতি পরিচালনা মালিকের তত্ত্বাবধানে থাকে।',
    securityEn: 'All records are protected via Firebase Authentication, TLS transport encryption, and role-enforced Firestore security rules on dedicated database clusters.',
    securityBn: 'প্রতিটি তথ্য Firebase নিরাপত্তা ব্যবস্থা, TLS এনক্রিপশন এবং রোল-ভিত্তিক ফায়ারবেস সিকিউরিটি রুলসের মাধ্যমে সুরক্ষিত।',
  },
  testimonials: [
    {
      id: 'tm-1',
      nameEn: 'Mahmudul Hasan',
      nameBn: 'মাহমুদুল হাসান',
      roleEn: 'Owner, Hasan Electronics & Accessories',
      roleBn: 'স্বত্বাধিকারী, হাসান ইলেকট্রনিক্স অ্যান্ড অ্যাক্সেসরিজ',
      quoteEn: 'Customer due tracking and WhatsApp reminders cut our end-of-month collection follow-ups in half.',
      quoteBn: 'ক্রেতাদের বাকি হিসাব ও হোয়াটসঅ্যাপ রিমাইন্ডারের কারণে এখন মাস শেষে পাওনা টাকা আদায় অনেক সহজ হয়ে গেছে।',
    },
    {
      id: 'tm-2',
      nameEn: 'Nusrat Jahan',
      nameBn: 'নুসরাত জাহান',
      roleEn: 'Founder, Craft & Textile Studio',
      roleBn: 'প্রতিষ্ঠাতা, ক্র্যাফট অ্যান্ড টেক্সটাইল স্টুডিও',
      quoteEn: 'Having tailoring orders, inventory counts, and daily cash balance together inside one clean app changed everything.',
      quoteBn: 'টেইলরিং অর্ডার, স্টক এবং প্রতিদিনের ক্যাশ এক অ্যাপেই থাকায় আলাদা খাতা মেইনটেইন করার চাপ একদম কমে গেছে।',
    },
    {
      id: 'tm-3',
      nameEn: 'Tariqul Islam',
      nameBn: 'তারিকুল ইসলাম',
      roleEn: 'Manager, Metro Wholesale Depot',
      roleBn: 'ম্যানেজার, মেট্রো হোলসেল ডিপো',
      quoteEn: 'Even when our godown loses Wi-Fi for hours, sales entries never pause and sync cleanly as soon as network returns.',
      quoteBn: 'গোডাউনে ঘণ্টার পর ঘণ্টা ইন্টারনেট না থাকলেও বিক্রি ও স্টক এন্ট্রি থামে না, নেট পেলেই সব আপডেট হয়ে যায়।',
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      questionEn: 'Does Business Controller work without an internet connection?',
      questionBn: 'ইন্টারনেট না থাকলেও কি বিজনেস কন্ট্রোলার ব্যবহার করা যাবে?',
      answerEn: 'Yes. Sales, purchases, customer dues, stock checks, and My Notes work completely offline and sync cleanly when you reconnect.',
      answerBn: 'হ্যাঁ, বিক্রি, ক্রয়, বাকি হিসাব, স্টক ও আমার নোটস সম্পূর্ণ অফলাইনে কাজ করে এবং ইন্টারনেট চালু হওয়ামাত্রই নিরাপদে সিঙ্ক হয়।',
    },
    {
      id: 'faq-2',
      questionEn: 'Will notifications arrive even if the Android app is closed?',
      questionBn: 'অ্যান্ড্রয়েড অ্যাপ বন্ধ থাকলেও কি নোটিফিকেশন আসবে?',
      answerEn: 'Yes. Starting from v2.27.21, native Firebase Cloud Messaging delivers important owner updates directly to your phone notification shade even when the app is closed.',
      answerBn: 'হ্যাঁ, ২.২৭.২১ ভার্সন থেকে অ্যাপ সম্পূর্ণ বন্ধ থাকলেও ফোনের নোটিফিকেশন বারে সরাসরি গুরুত্বপূর্ণ অ্যালার্ট ও অ্যাকশন বাটন পৌঁছে যায়।',
    },
    {
      id: 'faq-3',
      questionEn: 'How do users update when Adyan releases a new APK file?',
      questionBn: 'নতুন আপডেট এলে ইউজাররা কীভাবে সহজে নতুন ফাইল পাবে?',
      answerEn: 'Admins can upload the new APK release URL once inside the Admin Panel Updates & Website Management tabs—every User App dashboard and this Official Website update automatically.',
      answerBn: 'অ্যাডমিন প্যানেলের আপডেট ও ওয়েবসাইট ম্যানেজমেন্টে নতুন লিংক বসিয়ে পাবলিশ করলেই প্রতিটি ইউজারের অ্যাপে ও এই ওয়েবসাইটে নতুন ডাউনলোড বাটন চলে আসবে।',
    },
  ],
});

export const DEFAULT_WEBSITE_ARTICLES = (): WebsiteArticle[] => [
  {
    id: 'webart_release_2_27_21',
    title: 'Business Controller v2.27.21 Launches With Closed-App Push Alerts & Newspaper Updates',
    kind: 'website_article',
    status: 'published',
    visibility: 'public',
    body: 'Built by Adyan for modern shop owners who need instant operational alerts, clean accounting, and full mobile speed.',
    meta: {
      categoryEn: 'Product Release',
      categoryBn: 'নতুন আপডেট',
      dateEn: 'Dec 22, 2026',
      dateBn: '২২ ডিসেম্বর, ২০২৬',
      readTimeEn: '4 min read',
      readTimeBn: '৪ মিনিটে পাঠযোগ্য',
      featured: true,
      sortOrder: 1,
    },
    headline: {
      en: 'Business Controller v2.27.21 Launches With Closed-App Push Alerts & Newspaper Updates',
      bn: 'অ্যাপ বন্ধ থাকলেও তাৎক্ষণিক নোটিফিকেশন ও নতুন ওয়েবসাইট সুবিধা নিয়ে এলো ভার্সন ২.২৭.২১',
      subEn: 'Built by Adyan for modern shop owners who need instant operational alerts, clean accounting, and full mobile speed.',
      subBn: 'আধুনিক ব্যবসায়ীদের জন্য আদ্যান (Adyan)-এর তৈরি দ্রুতগতির হিসাবরক্ষণ, তাৎক্ষণিক অ্যালার্ট ও ক্লাউড নিরাপত্তা আপডেট।',
    },
    cover: {
      url: heroRetailImg,
      captionEn: 'Retail owners can now review daily cash positions and official updates directly from one dashboard.',
      captionBn: 'দোকান ও শোরুম মালিকরা এখন একটি ড্যাশবোর্ড থেকেই প্রতিদিনের হিসাব ও অফিসিয়াল নির্দেশনা দেখতে পারবেন।',
    },
    contentEn: {
      beforeVideo:
        'Managing a fast-moving retail store or wholesale distribution desk demands immediate clarity. With the release of **Business Controller v2.27.21**, Android users now receive real-time Firebase Cloud Messaging alerts even when the application is completely closed from recent tasks.\n\nEvery critical admin notice can now carry an optional **Learn more action link** taking store managers directly to billing screens, stock replenishment sheets, tutorial videos, or official Adyan announcements in a single tap.',
      afterVideo:
        'During Android cold startup, we removed third-party template splash branding so your launch opens cleanly into the pure white surface before entering the **Business Controller Command Workspace**. Package indexing stays locked to semantic versioning for clean direct APK updates.\n\nLong-form news announcements published from the Admin Website Manager support selective **bold emphasis highlights** alongside mid-article embedded tutorials from YouTube, Facebook, TikTok, Instagram, or uploaded MP4 clips inside a dedicated BC branded frame.',
      takeawaysText:
        'Instant closed-app push notifications via native Android FCM service\nPure white launch transition with custom BC adaptive launcher icon\nDirect Learn more deep links to internal app workflows and website articles',
    },
    contentBn: {
      beforeVideo:
        'দৈনন্দিন দোকান কিংবা পাইকারি ব্যবসা পরিচালনার জন্য প্রতিটি মুহূর্তের সঠিক তথ্য হাতের নাগালে থাকা জরুরি। নতুন **Business Controller ২.২৭.২১ ভার্সনে** এখন অ্যাপ সম্পূর্ণ বন্ধ অবস্থায় থাকলেও ফোনে সরাসরি ফায়ারবেস পুশ নোটিফিকেশন পৌঁছে যাবে।\n\nঅ্যাডমিন প্যানেল থেকে পাঠানো প্রতিটি জরুরি নোটিশের নিচে এখন প্রয়োজন অনুযায়ী **Learn more (বিস্তারিত দেখুন) বাটন** যুক্ত করা যাবে, যাতে ইউজার এক ট্যাপেই নির্দিষ্ট স্ক্রিন, ভিডিও গাইড বা ওয়েবসাইটে চলে যেতে পারেন।',
      afterVideo:
        'নতুন আপডেটে অ্যাপ চালুর শুরুতে অপ্রয়োজনীয় থার্ড-পার্টি লোগো সরিয়ে **শুদ্ধ সাদা ও পরিচ্ছন্ন সূচনা পর্দা** নিশ্চিত করা হয়েছে। পাশাপাশি ২০২৭ সালকে সামনে রেখে ভার্সন নাম ২.২৭.২১ নির্ধারণ করা হয়েছে যাতে ভবিষ্যতের সব আপডেট সুশৃঙ্খল থাকে।\n\nএখন থেকে ওয়েবসাইটে প্রকাশিত প্রতিটি দীর্ঘ নির্দেশনা বা খবরে অ্যাডমিন নিজে হাতে ইংরেজি ও বাংলা লিখতে পারবেন, নির্দিষ্ট অংশ **মোটা অক্ষরে (বোল্ড)** করতে পারবেন এবং অনুচ্ছেদের মাঝখানেই ব্র্যান্ডেড ফ্রেমে ভিডিও দেখাতে পারবেন।',
      takeawaysText:
        'অ্যাপ বন্ধ থাকলেও রিয়েল-টাইম নেটিভ অ্যান্ড্রয়েড পুশ নোটিফিকেশন\nকোনো বাড়তি লোগো ছাড়াই ঝকঝকে সাদা অ্যাপ ওপেনিং স্ক্রিন\nনোটিফিকেশন থেকেই সরাসরি অ্যাপের ২৬টি নির্দিষ্ট পেজ বা ওয়েবসাইট আর্টিকেলে যাওয়ার সুবিধা',
    },
    video: {
      platform: 'mp4',
      url: '/assets/aistudio/VN20261219_032516_f8700271.mp4',
      titleEn: 'Walkthrough: Visual Identity & Instant Alerts in Business Controller v2.27.21',
      titleBn: 'ভিডিও গাইড: বিজনেস কন্ট্রোলার ২.২৭.২১ ও ব্র্যান্ড ভিজ্যুয়াল পরিচিতি',
      duration: '02:18',
      frameStyle: 'navy-cyan',
    },
    createdAtMs: 1797900000000,
  },
  {
    id: 'webart_evening_closing',
    title: 'Five-Minute Evening Cash Closing & Stock Audit Workflow for Multi-Counter Stores',
    kind: 'website_article',
    status: 'published',
    visibility: 'public',
    body: 'Eliminate register mismatch at closing hour using offline-safe ledger snapshots and 4-channel due reminders.',
    meta: {
      categoryEn: 'Operations Guide',
      categoryBn: 'ব্যবসা পরিচালনা',
      dateEn: 'Dec 18, 2026',
      dateBn: '১৮ ডিসেম্বর, ২০২৬',
      readTimeEn: '5 min read',
      readTimeBn: '৫ মিনিটে পাঠযোগ্য',
      featured: false,
      sortOrder: 2,
    },
    headline: {
      en: 'Five-Minute Evening Cash Closing & Stock Audit Workflow for Multi-Counter Stores',
      bn: 'দিনশেষে মাত্র ৫ মিনিটে দোকান ও গোডাউনের ক্যাশ এবং স্টক মেলানোর সহজ নিয়ম',
      subEn: 'Eliminate register mismatch at closing hour using offline-safe ledger snapshots and due-reminder cards.',
      subBn: 'ইন্টারনেট ছাড়াও নিখুঁত হিসাব সংরক্ষণ এবং বাকির রিমাইন্ডার কার্ডের মাধ্যমে ভুল শূন্যে নামিয়ে আনুন।',
    },
    cover: {
      url: heroWarehouseImg,
      captionEn: 'Real-time shelf counts sync silently whenever mobile data or shop Wi-Fi reconnects.',
      captionBn: 'দোকানের ওয়াই-ফাই বা মোবাইল ডেটা চালু হওয়ামাত্রই সব স্টক হিসাব স্বয়ংক্রিয়ভাবে সিঙ্ক হয়ে যায়।',
    },
    contentEn: {
      beforeVideo:
        'Closing the register after twelve hours of customer traffic is often where manual errors hide. By structuring each sale around verified SKU quantities inside **Stock & Quick Invoice**, every cash sale, mobile wallet transfer, and credit entry balances automatically.\n\nBefore locking the store, open your daily summary drawer and verify pending supplier settlements using the **4-Channel Due Reminder** tool across WhatsApp, SMS, or shareable invoice cards.',
      afterVideo:
        'Meanwhile, **My Notes offline scratchpad** lets managers store private shift handovers on the device itself without mixing personal reminders into formal customer ledgers.',
      takeawaysText:
        'Separate cash, mobile wallet, and due balances automatically\nSend WhatsApp & SMS balance reminders directly from customer rows\nPrivate local-only Notes stay off cloud ledgers for shift memos',
    },
    contentBn: {
      beforeVideo:
        'সারা দিনের ব্যস্ত বেচাকেনার পর ক্যাশ মেলানো অনেক সময় কঠিন হয়ে দাঁড়ায়। **স্টক ও কুইক ইনভয়েস সিস্টেমে** প্রতিটি নগদ বিক্রি, মোবাইল ব্যাংকিং এবং বাকির এন্ট্রি আলাদাভাবে সংরক্ষিত থাকায় হিসাব সবসময় স্বচ্ছ থাকে।\n\nদোকান বন্ধের আগে মাত্র কয়েক ক্লিকেই ক্রেতার বকেয়া তালিকা দেখে **হোয়াটসঅ্যাপ বা এসএমএস রিমাইন্ডার** পাঠিয়ে দিন এবং দিনের নিট লাভ এক নজরে যাচাই করে নিন।',
      afterVideo:
        'পাশাপাশি অ্যাপের ভেতরে থাকা **My Notes (আমার নোটস)** অপশনে সম্পূর্ণ অফলাইনে স্টাফদের শিফট নোট ও জরুরি বাজারের তালিকা লিখে রাখতে পারবেন।',
      takeawaysText:
        'নগদ, বিকাশ/নগদ ও বাকির হিসাব স্বয়ংক্রিয়ভাবে আলাদা রাখা\nএক ক্লিকে ক্রেতাদের কাছে হোয়াটসঅ্যাপ ও এসএমএস রিমাইন্ডার পাঠানো\nদোকানের ব্যক্তিগত নোট সম্পূর্ণ অফলাইনে নিরাপদ রাখা',
    },
    video: {
      platform: 'none',
      url: '',
      titleEn: 'Demo Guide: Evening Register Reconciliation Workflow',
      titleBn: 'ভিডিও গাইড: দিনশেষে ক্যাশ ক্লোজিং করার দ্রুত উপায়',
      duration: '01:15',
      frameStyle: 'navy-cyan',
    },
    createdAtMs: 1797600000000,
  },
  {
    id: 'webart_cloud_backup',
    title: 'How Dual-Layer Cloud Sync Protects Your Business History When Changing Phones',
    kind: 'website_article',
    status: 'published',
    visibility: 'public',
    body: 'Switch devices cleanly without losing historical ledgers, customer contacts, or notes.',
    meta: {
      categoryEn: 'Security & Sync',
      categoryBn: 'নিরাপত্তা ও ব্যাকআপ',
      dateEn: 'Dec 12, 2026',
      dateBn: '১২ ডিসেম্বর, ২০২৬',
      readTimeEn: '3 min read',
      readTimeBn: '৩ মিনিটে পাঠযোগ্য',
      featured: false,
      sortOrder: 3,
    },
    headline: {
      en: 'How Dual-Layer Cloud Sync Protects Your Business History When Changing Phones',
      bn: 'ফোন হারিয়ে গেলে বা বদলালেও কীভাবে আপনার ব্যবসার সব হিসাব অক্ষত থাকবে',
      subEn: 'Seamless account restoration with role-based staff isolation and named-database verification.',
      subBn: 'উন্নত রোল-ভিত্তিক নিরাপত্তা ও এনক্রিপ্টেড ক্লাউড ব্যাকআপ প্রযুক্তির বিস্তারিত বিবরণ।',
    },
    cover: {
      url: featureTeamImg,
      captionEn: 'Switch devices cleanly without losing historical ledgers, customer contacts, or invoices.',
      captionBn: 'নতুন ফোনে লগইন করামাত্রই আগের সব ক্রেতা, লেনদেন ও স্টকের হিসাব ফিরে পান মুহূর্তেই।',
    },
    contentEn: {
      beforeVideo:
        'Upgrading a counter phone should never mean starting spreadsheets over. Business Controller maintains encrypted continuity inside our **dedicated Firestore cluster**, isolating each owner ledger strictly by verified authentication token.\n\nAdministrators retain granular permissions over announcements, website publishing, and staff workspaces so **private management channels** remain invisible to standard counter terminals.',
      afterVideo:
        'For complete peace of mind, exported ledger archives can also be saved offline anytime with zero vendor lock-in.',
      takeawaysText:
        'Strict role-based isolation between Owner and Counter staff accounts\n1-tap data restore on fresh Android APK installations\nZero interruption during weak or intermittent mobile networks',
    },
    contentBn: {
      beforeVideo:
        'কাউন্টারের পুরনো ফোন পরিবর্তন করা মানেই সব হিসাব হারানো নয়। প্রতিটি মালিকের হিসাব সুরক্ষিত রাখতে বিজনেস কন্ট্রোলার আমাদের **ডেডিকেটেড ক্লাউড ডেটাবেসে** আলাদা নিরাপত্তা বলয়ের ভেতরে ব্যাকআপ সংরক্ষণ করে।\n\nঅ্যাডমিন প্যানেলের কড়া অনুমোদন ব্যবস্থা ও **প্রাইভেট চ্যানেল নিরাপত্তা** নিশ্চিত করে যাতে প্রতিষ্ঠানের গোপন তথ্য কখনোই অননুমোদিত কারো হাতে না যায়।',
      afterVideo:
        'এ ছাড়াও আপনি চাইলে যেকোনো সময় আপনার পুরো বছরের হিসাব ব্যাকআপ ফাইল হিসেবে ফোনে সংরক্ষণ করে রাখতে পারেন।',
      takeawaysText:
        'মালিক ও কর্মচারীর অ্যাক্সেসের মধ্যে স্পষ্ট সুরক্ষা দেয়াল\nনতুন ফোনে অ্যাপ ইনস্টল করে লগইন করলেই তাৎক্ষণিক ডেটা রিস্টোর\nনেটওয়ার্ক দুর্বল থাকলেও হিসাব লেখায় কোনো বাধা নেই',
    },
    video: {
      platform: 'none',
      url: '',
      titleEn: 'Quick Demo: Restoring Your Shop Ledger on a New Phone',
      titleBn: 'ভিডিও ডেমো: নতুন ফোনে এক মিনিটে ব্যবসার তথ্য রিস্টোর',
      duration: '01:44',
      frameStyle: 'cobalt-glass',
    },
    createdAtMs: 1797200000000,
  },
];

export function normalizeWebsitePortalConfig(raw: unknown): WebsitePortalConfig {
  const def = DEFAULT_WEBSITE_PORTAL_CONFIG();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<WebsitePortalConfig>;
  return {
    brand: { ...def.brand, ...(r.brand || {}) },
    sections: { ...def.sections, ...(r.sections || {}) },
    sectionOrder: Array.isArray(r.sectionOrder) && r.sectionOrder.length ? r.sectionOrder : def.sectionOrder,
    heroIntro: { ...def.heroIntro, ...(r.heroIntro || {}) },
    tickerItems: Array.isArray(r.tickerItems) && r.tickerItems.length ? r.tickerItems : def.tickerItems,
    quickActions: Array.isArray(r.quickActions) && r.quickActions.length ? r.quickActions : def.quickActions,
    heroSlides: Array.isArray(r.heroSlides) && r.heroSlides.length ? r.heroSlides : def.heroSlides,
    showcaseCards: Array.isArray(r.showcaseCards) && r.showcaseCards.length ? r.showcaseCards : def.showcaseCards,
    bentoCards: Array.isArray(r.bentoCards) && r.bentoCards.length ? r.bentoCards : def.bentoCards,
    phoneSection: {
      titleEn: r.phoneSection?.titleEn || def.phoneSection.titleEn,
      titleBn: r.phoneSection?.titleBn || def.phoneSection.titleBn,
      subtitleEn: r.phoneSection?.subtitleEn || def.phoneSection.subtitleEn,
      subtitleBn: r.phoneSection?.subtitleBn || def.phoneSection.subtitleBn,
      screens:
        Array.isArray(r.phoneSection?.screens) && r.phoneSection.screens.length
          ? r.phoneSection.screens
          : def.phoneSection.screens,
    },
    appLinks: {
      ...def.appLinks,
      ...(r.appLinks || {}),
      androidPackageId:
        typeof r.appLinks?.androidPackageId === 'string' && r.appLinks.androidPackageId.trim()
          ? r.appLinks.androidPackageId.trim()
          : def.appLinks.androidPackageId,
      preferPlayStoreOnMissingApp: Boolean(r.appLinks?.preferPlayStoreOnMissingApp),
    },
    support: { ...def.support, ...(r.support || {}) },
    testimonials: Array.isArray(r.testimonials) && r.testimonials.length ? r.testimonials : def.testimonials,
    faqs: Array.isArray(r.faqs) && r.faqs.length ? r.faqs : def.faqs,
  };
}
