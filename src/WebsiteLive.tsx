import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudCheck,
  Download,
  ExternalLink,
  FileText,
  Headphones,
  Home,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Play,
  PlayCircle,
  Quote,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Video,
  Wrench,
  X,
} from 'lucide-react';

import heroRetailImg from './assets/images/bc_hero_retail_1797930594317.jpg';
import {
  subscribeWebsitePortalData,
  type LiveAppVersionMeta,
} from './lib/firebaseWebsite';
import {
  DEFAULT_WEBSITE_ARTICLES,
  DEFAULT_WEBSITE_PORTAL_CONFIG,
  getVideoEmbedInfo,
  resolveMediaSrc,
  resolveSafeContactHref,
  resolveSafeUrl,
  type WebsiteArticle,
  type WebsiteLang,
  type WebsitePortalConfig,
  type WebsiteQuickAction,
} from './lib/websiteSchema';

interface WebsiteLiveProps {
  onOpenWorkspace?: () => void;
}

const QA_ICON_MAP: Record<WebsiteQuickAction['icon'], React.ComponentType<{ className?: string }>> = {
  newspaper: BookOpen,
  chart: TrendingUp,
  video: PlayCircle,
  cloud: CloudCheck,
  download: Download,
  shield: ShieldCheck,
  phone: Smartphone,
  sparkles: Sparkles,
};

/** XSS-safe parser turning "**bold text**" inside plain paragraphs into <strong> spans */
function renderRichParagraph(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function splitParagraphs(raw: string): string[] {
  return raw
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * IDENTICAL Header Brand Lockup in BOTH English (EN) and Bengali (বাং)
 * Strictly NO extra subtitle under the logo in Bengali or English.
 */
function BcHeaderLogo({
  title,
  logoUrl,
  primaryColor,
  onClick,
}: {
  title: string;
  logoUrl: string;
  primaryColor: string;
  onClick: () => void;
}) {
  const safeLogo = resolveMediaSrc(logoUrl, '/icons/bc-icon-512.png');
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none cursor-pointer shrink-0"
      aria-label={title}
    >
      <div className="w-10 h-7 sm:w-11 sm:h-8 flex items-center justify-center shrink-0">
        <img
          src={safeLogo}
          alt="BC"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>
      <span
        className="h-6 sm:h-7 w-[2px] shrink-0"
        style={{ backgroundColor: primaryColor }}
        aria-hidden="true"
      />
      <span
        className="font-display font-bold tracking-tight text-[17px] sm:text-[20px] leading-none whitespace-nowrap group-hover:opacity-85 transition-opacity"
        style={{ color: primaryColor }}
      >
        {title || 'Business Controller'}
      </span>
    </button>
  );
}

export default function WebsiteLive({ onOpenWorkspace }: WebsiteLiveProps) {
  const [cfg, setCfg] = useState<WebsitePortalConfig>(() => DEFAULT_WEBSITE_PORTAL_CONFIG());
  const [versionMeta, setVersionMeta] = useState<LiveAppVersionMeta>({});
  const [articles, setArticles] = useState<WebsiteArticle[]>(() => DEFAULT_WEBSITE_ARTICLES());

  const [lang, setLang] = useState<WebsiteLang>('en');
  const [pageMode, setPageMode] = useState<'home' | 'article'>(() => {
    const p = new URLSearchParams(window.location.search).get('article');
    return p ? 'article' : 'home';
  });
  const [selectedArticleId, setSelectedArticleId] = useState<string>(() => {
    return new URLSearchParams(window.location.search).get('article') || DEFAULT_WEBSITE_ARTICLES()[0].id;
  });

  const [heroIdx, setHeroIdx] = useState(0);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [coverflowIdx, setCoverflowIdx] = useState(0);
  const [phoneIdx, setPhoneIdx] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const [articleCategory, setArticleCategory] = useState<string>('ALL');
  const [articleQuery, setArticleQuery] = useState<string>('');
  const [readerScale, setReaderScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [readProgress, setReadProgress] = useState<number>(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [legalModalKind, setLegalModalKind] = useState<'privacy' | 'terms' | 'security' | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFooterGroup, setOpenFooterGroup] = useState<string | null>('company');

  const coverflowRef = useRef<HTMLElement>(null);
  const bentoRef = useRef<HTMLElement>(null);
  const articlesRef = useRef<HTMLElement>(null);
  const phoneRef = useRef<HTMLElement>(null);
  const faqRef = useRef<HTMLElement>(null);

  const primaryColor = /^#[0-9a-fA-F]{6}$/.test(cfg.brand.primaryColor) ? cfg.brand.primaryColor : '#002764';
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(cfg.brand.accentColor) ? cfg.brand.accentColor : '#0284C7';

  // Live Firestore connection for Website Config & Articles
  useEffect(() => {
    const unsub = subscribeWebsitePortalData({
      onConfig: (liveCfg, vMeta) => {
        setCfg(liveCfg);
        setVersionMeta(vMeta);
      },
      onArticles: (liveArticles) => {
        setArticles(liveArticles);
      },
    });
    return unsub;
  }, []);

  // Clamp slider indices cleanly if Admin reduces items dynamically
  useEffect(() => {
    if (cfg.heroSlides.length > 0 && heroIdx >= cfg.heroSlides.length) setHeroIdx(0);
    if (cfg.showcaseCards.length > 0 && coverflowIdx >= cfg.showcaseCards.length) setCoverflowIdx(0);
    if (cfg.tickerItems.length > 0 && tickerIdx >= cfg.tickerItems.length) setTickerIdx(0);
    if (cfg.phoneSection.screens.length > 0 && phoneIdx >= cfg.phoneSection.screens.length) setPhoneIdx(0);
  }, [cfg, heroIdx, coverflowIdx, tickerIdx, phoneIdx]);

  // Auto-advance hero & ticker smoothly
  useEffect(() => {
    if (pageMode !== 'home' || cfg.heroSlides.length <= 1) return;
    const t = window.setInterval(() => setHeroIdx((p) => (p + 1) % cfg.heroSlides.length), 5500);
    return () => window.clearInterval(t);
  }, [pageMode, cfg.heroSlides.length]);

  useEffect(() => {
    if (pageMode !== 'home' || cfg.tickerItems.length <= 1) return;
    const t = window.setInterval(() => setTickerIdx((p) => (p + 1) % cfg.tickerItems.length), 4200);
    return () => window.clearInterval(t);
  }, [pageMode, cfg.tickerItems.length]);

  // Smooth article reading progress tracker
  useEffect(() => {
    if (pageMode !== 'article') {
      setReadProgress(0);
      return;
    }
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / h) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pageMode, selectedArticleId]);

  const currentArticle = useMemo(() => {
    return articles.find((a) => a.id === selectedArticleId) || articles[0] || DEFAULT_WEBSITE_ARTICLES()[0];
  }, [articles, selectedArticleId]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const a of articles) {
      const cat = lang === 'en' ? a.meta.categoryEn : a.meta.categoryBn;
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [articles, lang]);

  const filteredArticles = useMemo(() => {
    const q = articleQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const cat = lang === 'en' ? a.meta.categoryEn : a.meta.categoryBn;
      if (articleCategory !== 'ALL' && cat !== articleCategory) return false;
      if (!q) return true;
      const hay = `${a.headline[lang]} ${lang === 'en' ? a.headline.subEn : a.headline.subBn} ${cat}`.toLowerCase();
      return hay.includes(q);
    });
  }, [articles, articleCategory, articleQuery, lang]);

  const openArticle = (articleId: string) => {
    const match = articles.find((a) => a.id === articleId) || articles[0];
    if (!match) return;
    setSelectedArticleId(match.id);
    setVideoPlaying(false);
    setPageMode('article');
    setDrawerOpen(false);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('article', match.id);
      window.history.replaceState({}, '', u.toString());
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = (scrollTo?: 'top' | 'coverflow' | 'bento' | 'articles' | 'phones' | 'faq') => {
    setPageMode('home');
    setDrawerOpen(false);
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('article');
      window.history.replaceState({}, '', u.toString());
    } catch {
      // ignore
    }
    setTimeout(() => {
      if (!scrollTo || scrollTo === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else if (scrollTo === 'coverflow') coverflowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (scrollTo === 'bento') bentoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (scrollTo === 'articles') articlesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (scrollTo === 'phones') phoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (scrollTo === 'faq') faqRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const executeWebsiteAction = (actionType: string, target: string) => {
    if (actionType === 'apk') {
      setApkModalOpen(true);
      return;
    }
    if (actionType === 'support') {
      setSupportOpen(true);
      return;
    }
    if (actionType === 'section') {
      if (target === 'coverflow' || target === 'bento' || target === 'articles' || target === 'phones' || target === 'faq') {
        goHome(target);
      } else {
        goHome('top');
      }
      return;
    }
    if (actionType === 'url') {
      const safe = resolveSafeUrl(target, true);
      if (safe) {
        if (safe.startsWith('/')) window.location.assign(safe);
        else window.open(safe, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    openArticle(target || articles[0]?.id || '');
  };

  const copyArticleUrl = async () => {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('article', currentArticle.id);
      await navigator.clipboard.writeText(u.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const effectiveApkVersion = cfg.appLinks.apkVersion || versionMeta.latestVersion || versionMeta.currentVersion || '2.27.21';
  const effectiveApkUrl = resolveSafeUrl(cfg.appLinks.apkDownloadUrl || versionMeta.updateUrl || '', true);
  const effectiveUserAppUrl = resolveSafeUrl(cfg.appLinks.userAppUrl || '/user-app', true) || '/user-app';
  const effectivePlayStoreUrl = resolveSafeUrl(cfg.appLinks.playStoreUrl || '', false);
  const supportEmailHref = cfg.support.email ? `mailto:${encodeURIComponent(cfg.support.email)}` : '';
  const supportPhoneHref = cfg.support.phone ? `tel:${cfg.support.phone.replace(/[^\d+]/g, '')}` : '';
  const supportWhatsappHref = cfg.support.whatsapp
    ? resolveSafeContactHref(
        cfg.support.whatsapp.startsWith('http')
          ? cfg.support.whatsapp
          : `https://wa.me/${cfg.support.whatsapp.replace(/[^\d]/g, '')}`
      )
    : '';

  const slide = cfg.heroSlides[heroIdx] || cfg.heroSlides[0];
  const ticker = cfg.tickerItems[tickerIdx] || cfg.tickerItems[0];

  const embedInfo = getVideoEmbedInfo(currentArticle.video.platform, currentArticle.video.url);
  const beforeParas = splitParagraphs(
    lang === 'en' ? currentArticle.contentEn.beforeVideo : currentArticle.contentBn.beforeVideo
  );
  const afterParas = splitParagraphs(
    lang === 'en' ? currentArticle.contentEn.afterVideo : currentArticle.contentBn.afterVideo
  );
  const takeaways = (
    lang === 'en' ? currentArticle.contentEn.takeawaysText : currentArticle.contentBn.takeawaysText
  )
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const readerTextClass =
    readerScale === 'sm'
      ? 'text-[14.5px] sm:text-[15.5px] leading-[1.78]'
      : readerScale === 'lg'
        ? 'text-[17px] sm:text-[18.5px] leading-[1.9]'
        : 'text-[15.5px] sm:text-[17px] leading-[1.84]';

  const footerGroups = [
    {
      id: 'company',
      title: lang === 'en' ? `Company · ${cfg.brand.companyEn}` : `প্রতিষ্ঠান · ${cfg.brand.companyBn}`,
      items: [
        { label: lang === 'en' ? 'About Business Controller' : 'বিজনেস কন্ট্রোলার সম্পর্কে', action: () => goHome('bento') },
        { label: lang === 'en' ? 'Featured Modules' : 'মূল ফিচার ও মডিউল', action: () => goHome('coverflow') },
        { label: lang === 'en' ? 'Owner Testimonials' : 'ব্যবহারকারীদের অভিজ্ঞতা', action: () => goHome('articles') },
      ],
    },
    {
      id: 'guides',
      title: lang === 'en' ? 'News & Video Guides' : 'সংবাদ ও ভিডিও গাইড',
      items: articles.slice(0, 3).map((art) => ({
        label: art.headline[lang].slice(0, 48) + (art.headline[lang].length > 48 ? '…' : ''),
        action: () => openArticle(art.id),
      })),
    },
    {
      id: 'apps',
      title: lang === 'en' ? 'Apps & Downloads' : 'অ্যাপ ও ডাউনলোড',
      items: [
        { label: lang === 'en' ? `Android APK (v${effectiveApkVersion})` : `অ্যান্ড্রয়েড এপিকে (v${effectiveApkVersion})`, action: () => setApkModalOpen(true) },
        { label: lang === 'en' ? 'Launch Live User Web App' : 'সরাসরি ওয়েব অ্যাপ চালু করুন', action: () => window.location.assign(effectiveUserAppUrl) },
        ...(onOpenWorkspace
          ? [{ label: lang === 'en' ? 'Owner Workspace & Package' : 'প্যাকেজ ও অ্যাডমিন টুলস', action: onOpenWorkspace }]
          : []),
      ],
    },
    {
      id: 'help',
      title: lang === 'en' ? 'Support & Policies' : 'সহায়তা ও নীতিমালা',
      items: [
        { label: lang === 'en' ? 'Help & Contact Support' : 'সহায়তা ও যোগাযোগ', action: () => setSupportOpen(true) },
        { label: lang === 'en' ? 'Frequently Asked Questions' : 'সচরাচর জিজ্ঞাসিত প্রশ্ন', action: () => goHome('faq') },
        { label: lang === 'en' ? 'Privacy Policy' : 'গোপনীয়তা নীতি', action: () => setLegalModalKind('privacy') },
      ],
    },
  ];

  // Section renderers keyed by cfg.sectionOrder so Admin controls exact sequence dynamically
  const renderSection = (key: string): React.ReactNode => {
    if (key === 'ticker' && cfg.sections.showTicker && ticker) {
      return (
        <section key="ticker" className="bg-white border-b border-slate-200 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span
                className="text-[10px] font-extrabold uppercase tracking-[0.14em] px-2 py-0.5 rounded shrink-0 text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {lang === 'en' ? 'LIVE NOTICE' : 'সর্বশেষ আপডেট'}
              </span>
              <button
                type="button"
                onClick={() => executeWebsiteAction(ticker.actionType, ticker.target)}
                className="text-xs sm:text-[13px] font-medium text-slate-700 hover:text-[#002764] truncate text-left cursor-pointer"
              >
                {lang === 'en' ? ticker.textEn : ticker.textBn}
              </button>
            </div>
            {cfg.tickerItems.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setTickerIdx((p) => (p - 1 + cfg.tickerItems.length) % cfg.tickerItems.length)}
                  aria-label="Previous notice"
                  className="p-1 text-slate-400 hover:text-[#002764] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setTickerIdx((p) => (p + 1) % cfg.tickerItems.length)}
                  aria-label="Next notice"
                  className="p-1 text-slate-400 hover:text-[#002764] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>
      );
    }

    if (key === 'quick' && cfg.sections.showQuickActions) {
      return (
        <section
          key="quick"
          className="bg-gradient-to-b from-white via-[#F4F8FF] to-[#F8FAFC] pt-8 pb-7 px-4 sm:px-6 border-b border-slate-200/70"
        >
          <div className="max-w-6xl mx-auto space-y-7">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                {lang === 'en' ? cfg.heroIntro.eyebrowEn : cfg.heroIntro.eyebrowBn}
              </p>
              <h1 className="font-display font-extrabold tracking-tight text-[#0A192F] text-[27px] sm:text-[38px] md:text-[44px] leading-[1.14] text-balance">
                {lang === 'en' ? cfg.heroIntro.headlineEn : cfg.heroIntro.headlineBn}
              </h1>
              <p className="text-sm sm:text-[15.5px] text-slate-600 leading-relaxed">
                {lang === 'en' ? cfg.heroIntro.subtitleEn : cfg.heroIntro.subtitleBn}
              </p>
            </div>

            {cfg.quickActions.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3.5">
                {cfg.quickActions.map((qa) => {
                  const Icon = QA_ICON_MAP[qa.icon] || BookOpen;
                  return (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => executeWebsiteAction(qa.actionType, qa.target)}
                      className="group flex flex-col items-center justify-center gap-2.5 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-[#002764]/45 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <div
                        className="w-10 h-10 rounded-xl bg-[#EEF4FF] flex items-center justify-center transition-colors group-hover:text-white"
                        style={{ color: primaryColor }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-semibold text-slate-800 text-center leading-tight">
                        {lang === 'en' ? qa.labelEn : qa.labelBn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (key === 'hero' && cfg.sections.showHeroSlider && slide) {
      return (
        <section key="hero" className="px-4 sm:px-6 pt-7">
          <div className="max-w-6xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden bg-[#0A192F] shadow-xl">
              <div className="relative w-full h-[330px] sm:h-[380px] md:h-[430px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${slide.id}-${lang}`}
                    initial={{ opacity: 0.35, x: 32 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0.35, x: -32 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={resolveMediaSrc(slide.imageUrl, heroRetailImg)}
                      alt={lang === 'en' ? slide.titleEn : slide.titleBn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(0,22,59,0.92) 0%, rgba(0,39,100,0.72) 55%, rgba(0,22,59,0.2) 100%)',
                      }}
                    />
                    <div className="relative z-10 h-full flex flex-col justify-end sm:justify-center p-6 sm:p-10 md:p-12 max-w-2xl text-white space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                        {lang === 'en' ? slide.kickerEn : slide.kickerBn}
                      </p>
                      <h2 className="font-display font-extrabold tracking-tight text-white text-2xl sm:text-4xl leading-[1.14] text-balance">
                        {lang === 'en' ? slide.titleEn : slide.titleBn}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {lang === 'en' ? slide.subtitleEn : slide.subtitleBn}
                      </p>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => executeWebsiteAction(slide.actionType, slide.target)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-xs sm:text-sm font-bold hover:bg-cyan-50 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
                          style={{ color: primaryColor }}
                        >
                          <span>{lang === 'en' ? slide.ctaEn : slide.ctaBn}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {cfg.heroSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setHeroIdx((p) => (p - 1 + cfg.heroSlides.length) % cfg.heroSlides.length)}
                      aria-label="Previous Slide"
                      className="hidden sm:flex absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroIdx((p) => (p + 1) % cfg.heroSlides.length)}
                      aria-label="Next Slide"
                      className="hidden sm:flex absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {cfg.heroSlides.length > 1 && (
                <div className="bg-white py-3 px-4 flex items-center justify-center gap-2 border-t border-slate-100">
                  {cfg.heroSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className="h-2 rounded-full transition-all cursor-pointer"
                      style={{
                        width: idx === heroIdx ? '32px' : '8px',
                        backgroundColor: idx === heroIdx ? primaryColor : '#CBD5E1',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    if (key === 'coverflow' && cfg.sections.showCoverflow && cfg.showcaseCards.length > 0) {
      return (
        <section key="coverflow" ref={coverflowRef} className="px-4 sm:px-6 pt-14 scroll-mt-24">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                  {lang === 'en' ? 'EDITORIAL STORIES & MODULES' : 'নির্বাচিত আর্টিকেল ও ফিচার'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
                  {lang === 'en' ? 'Explore What Drives Business Controller' : 'ব্যবসা নিয়ন্ত্রণের আধুনিক ফিচারসমূহ'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCoverflowIdx((p) => (p - 1 + cfg.showcaseCards.length) % cfg.showcaseCards.length)}
                  className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                  style={{ color: primaryColor }}
                  aria-label="Previous Showcase Card"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCoverflowIdx((p) => (p + 1) % cfg.showcaseCards.length)}
                  className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                  style={{ color: primaryColor }}
                  aria-label="Next Showcase Card"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative h-[375px] sm:h-[400px] flex items-center justify-center overflow-hidden [perspective:1200px]">
              {cfg.showcaseCards.map((card, idx) => {
                const total = cfg.showcaseCards.length;
                let offset = idx - coverflowIdx;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;

                const isCenter = offset === 0;
                const isAdjacent = Math.abs(offset) === 1;
                const translateX = offset * 245;
                const scale = isCenter ? 1 : isAdjacent ? 0.87 : 0.74;
                const rotateY = offset * -14;
                const opacity = isCenter ? 1 : isAdjacent ? 0.78 : 0;
                const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;

                return (
                  <motion.div
                    key={card.id}
                    onClick={() => {
                      if (isCenter) executeWebsiteAction(card.actionType, card.target);
                      else setCoverflowIdx(idx);
                    }}
                    animate={{ x: translateX, scale, rotateY, opacity }}
                    transition={{ type: 'spring', stiffness: 255, damping: 25 }}
                    style={{ zIndex }}
                    className={`absolute w-[265px] sm:w-[320px] rounded-3xl overflow-hidden bg-white border ${
                      isCenter ? 'border-[#002764]/25 shadow-2xl' : 'border-slate-200 shadow-lg'
                    } cursor-pointer select-none`}
                  >
                    <div className="h-40 relative overflow-hidden bg-[#002764]">
                      <img
                        src={resolveMediaSrc(card.imageUrl, heroRetailImg)}
                        alt={lang === 'en' ? card.titleEn : card.titleBn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#00163B]/90 via-[#002764]/35 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                          {lang === 'en' ? card.tagEn : card.tagBn}
                        </span>
                        <span className="text-[11px] font-mono text-white/90">
                          {lang === 'en' ? card.metricEn : card.metricBn}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-2.5 bg-white">
                      <h3 className="font-display text-lg font-bold text-[#0A192F] leading-snug">
                        {lang === 'en' ? card.titleEn : card.titleBn}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {lang === 'en' ? card.descEn : card.descBn}
                      </p>
                      <div
                        className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold"
                        style={{ color: primaryColor }}
                      >
                        <span>{lang === 'en' ? 'Read Full Story' : 'পুরো আর্টিকেল পড়ুন'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    if (key === 'bento' && cfg.sections.showBento && cfg.bentoCards.length > 0) {
      return (
        <section key="bento" ref={bentoRef} className="px-4 sm:px-6 pt-12 scroll-mt-24">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                {lang === 'en' ? 'CORE CAPABILITIES' : 'কেন ব্যবহার করবেন'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
                {lang === 'en' ? 'Engineered for Speed, Precision & Privacy' : 'দ্রুতগতি, নিখুঁত হিসাব ও পূর্ণাঙ্গ নিরাপত্তা'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cfg.bentoCards.map((b) => (
                <div
                  key={b.id}
                  className={`rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4 hover:border-[#002764]/35 transition-colors ${
                    b.spanWide ? 'md:col-span-2' : 'md:col-span-1'
                  }`}
                >
                  <div className="space-y-2.5">
                    <span className="text-xs font-mono font-bold text-slate-400">{b.num}</span>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A192F] leading-snug">
                      {lang === 'en' ? b.titleEn : b.titleBn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {lang === 'en' ? b.descEn : b.descBn}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 text-xs font-bold" style={{ color: primaryColor }}>
                    {lang === 'en' ? b.statEn : b.statBn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (key === 'articles' && cfg.sections.showArticles && articles.length > 0) {
      return (
        <section key="articles" ref={articlesRef} className="px-4 sm:px-6 pt-14 scroll-mt-24">
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                  {lang === 'en' ? 'OFFICIAL NEWSPAPER & VIDEO DESK' : 'অফিসিয়াল সংবাদ, নির্দেশনা ও ভিডিও'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
                  {lang === 'en' ? 'Latest Updates, Tutorials & Announcements' : 'সাম্প্রতিক খবর, আপডেট ও ভিডিও গাইড'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={articleQuery}
                    onChange={(e) => setArticleQuery(e.target.value)}
                    placeholder={lang === 'en' ? 'Search articles...' : 'খবর বা গাইড খুঁজুন...'}
                    className="h-9 pl-8 pr-3 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#002764]/15"
                  />
                </div>
              </div>
            </div>

            {/* Category Filter Strip */}
            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArticleCategory('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    articleCategory === 'ALL' ? 'text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                  style={articleCategory === 'ALL' ? { backgroundColor: primaryColor } : undefined}
                >
                  {lang === 'en' ? 'All Stories' : 'সকল সংবাদ'}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setArticleCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      articleCategory === cat ? 'text-white' : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                    style={articleCategory === cat ? { backgroundColor: primaryColor } : undefined}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {filteredArticles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                {lang === 'en' ? 'No matching articles found.' : 'কোনো মিল থাকা আর্টিকেল পাওয়া যায়নি।'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredArticles.map((art, idx) => (
                  <article
                    key={art.id}
                    onClick={() => openArticle(art.id)}
                    className={`group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#002764]/45 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between ${
                      idx === 0 && filteredArticles.length >= 2 ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <div>
                      <div className={`${idx === 0 && filteredArticles.length >= 2 ? 'aspect-[21/10]' : 'aspect-video'} overflow-hidden bg-slate-100`}>
                        <img
                          src={resolveMediaSrc(art.cover.url, heroRetailImg)}
                          alt={art.headline[lang]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {(lang === 'en' ? art.meta.categoryEn : art.meta.categoryBn)} ·{' '}
                          {(lang === 'en' ? art.meta.dateEn : art.meta.dateBn)}
                        </p>
                        <h3
                          className={`font-display font-bold text-[#0A192F] leading-snug group-hover:text-[#002764] transition-colors ${
                            idx === 0 && filteredArticles.length >= 2 ? 'text-xl sm:text-2xl' : 'text-[17px]'
                          }`}
                        >
                          {art.headline[lang]}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                          {lang === 'en' ? art.headline.subEn : art.headline.subBn}
                        </p>
                      </div>
                    </div>
                    <div
                      className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold"
                      style={{ color: primaryColor }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5" style={{ color: accentColor }} />
                        {art.video.platform !== 'none'
                          ? lang === 'en'
                            ? 'Includes Branded Video'
                            : 'ভিডিও সংযুক্ত'
                          : lang === 'en'
                            ? 'Full Editorial Story'
                            : 'বিস্তারিত প্রতিবেদন'}
                      </span>
                      <span>{(lang === 'en' ? art.meta.readTimeEn : art.meta.readTimeBn)} →</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    if (key === 'phones' && cfg.sections.showPhoneShowcase && cfg.phoneSection.screens.length > 0) {
      return (
        <section key="phones" ref={phoneRef} className="px-4 sm:px-6 pt-14 scroll-mt-24">
          <div className="max-w-6xl mx-auto rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 text-center space-y-7 shadow-sm">
            <div className="max-w-2xl mx-auto space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight">
                {lang === 'en' ? cfg.phoneSection.titleEn : cfg.phoneSection.titleBn}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {lang === 'en' ? cfg.phoneSection.subtitleEn : cfg.phoneSection.subtitleBn}
              </p>
            </div>

            <div className="relative h-[335px] sm:h-[370px] flex items-center justify-center overflow-hidden">
              {cfg.phoneSection.screens.map((scr, idx) => {
                const total = cfg.phoneSection.screens.length;
                let offset = idx - phoneIdx;
                if (offset > total / 2) offset -= total;
                if (offset < -total / 2) offset += total;
                const isCenter = offset === 0;
                const translateX = offset * 160;
                const scale = isCenter ? 1 : 0.84;

                return (
                  <motion.div
                    key={scr.id}
                    onClick={() => setPhoneIdx(idx)}
                    animate={{ x: translateX, scale, opacity: isCenter ? 1 : 0.8 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                    style={{ zIndex: isCenter ? 30 : 20 }}
                    className={`absolute w-[195px] sm:w-[215px] rounded-[28px] border-[6px] border-[#0F172A] bg-white shadow-2xl overflow-hidden text-left cursor-pointer ${
                      isCenter ? 'ring-2 ring-[#0284C7]/40' : ''
                    }`}
                  >
                    <div className="h-5 bg-[#0F172A] flex items-center justify-center">
                      <span className="w-12 h-1.5 rounded-full bg-slate-700" />
                    </div>
                    <div className="p-3.5 space-y-3 bg-[#F8FAFC] min-h-[268px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: primaryColor }}>
                          {lang === 'en' ? scr.labelEn : scr.labelBn}
                        </span>
                        <span className="text-[9px] font-mono font-bold" style={{ color: accentColor }}>
                          {scr.badge}
                        </span>
                      </div>
                      <div className="rounded-xl text-white p-3 space-y-1" style={{ backgroundColor: primaryColor }}>
                        <p className="text-[10px] text-cyan-200">{lang === 'en' ? scr.headlineEn : scr.headlineBn}</p>
                        <p className="font-display text-lg font-extrabold leading-tight tabular-nums">{scr.amount}</p>
                        <p className="text-[9.5px] text-slate-300 leading-snug">
                          {lang === 'en' ? scr.subMetricEn : scr.subMetricBn}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {scr.rows.map((row, rIdx) => (
                          <div
                            key={`${row.value}-${rIdx}`}
                            className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-2.5 py-2"
                          >
                            <span className="text-[10px] text-slate-600 truncate pr-2">
                              {lang === 'en' ? row.titleEn : row.titleBn}
                            </span>
                            <span className="text-[10px] font-bold text-[#0A192F] shrink-0 tabular-nums">
                              {row.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setApkModalOpen(true)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-white text-xs sm:text-sm font-bold hover:opacity-95 active:scale-[0.98] transition-all shadow-md cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                <Download className="w-4 h-4" />
                <span>
                  {lang === 'en'
                    ? `Download Android APK (v${effectiveApkVersion})`
                    : `অ্যান্ড্রয়েড এপিকে ডাউনলোড (v${effectiveApkVersion})`}
                </span>
              </button>

              <a
                href={effectiveUserAppUrl}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-bold hover:bg-slate-50 active:scale-[0.98] transition-all"
              >
                <ExternalLink className="w-4 h-4" style={{ color: primaryColor }} />
                <span>{lang === 'en' ? 'Open User App Online' : 'অনলাইন ইউজার অ্যাপ খুলুন'}</span>
              </a>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'testimonials' && cfg.sections.showTestimonials && cfg.testimonials.length > 0) {
      return (
        <section key="testimonials" className="px-4 sm:px-6 pt-14">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                {lang === 'en' ? 'TRUSTED ACROSS RETAIL & WHOLESALE' : 'ব্যবসায়ীদের অভিজ্ঞতা'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
                {lang === 'en' ? 'Why Owners Rely on Business Controller' : 'যে কারণে ব্যবসায়ীরা আমাদের ওপর আস্থা রাখেন'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cfg.testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <Quote className="w-5 h-5 text-slate-300" />
                    <p className="text-sm text-slate-700 leading-relaxed">
                      &ldquo;{lang === 'en' ? t.quoteEn : t.quoteBn}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-[#0A192F]">{lang === 'en' ? t.nameEn : t.nameBn}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{lang === 'en' ? t.roleEn : t.roleBn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (key === 'faq' && cfg.sections.showFaq && cfg.faqs.length > 0) {
      return (
        <section key="faq" ref={faqRef} className="px-4 sm:px-6 pt-14 scroll-mt-24">
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="text-center space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accentColor }}>
                {lang === 'en' ? 'FREQUENTLY ASKED QUESTIONS' : 'সাধারণ জিজ্ঞাসা'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight">
                {lang === 'en' ? 'Answers for Business Owners' : 'প্রশ্ন ও উত্তর'}
              </h2>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
              {cfg.faqs.map((f) => {
                const isOpen = openFaqId === f.id;
                return (
                  <div key={f.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : f.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[#0A192F]">
                        {lang === 'en' ? f.questionEn : f.questionBn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {lang === 'en' ? f.answerEn : f.answerBn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    return null;
  };

  const frameBorderClass =
    currentArticle.video.frameStyle === 'dark-obsidian'
      ? 'from-slate-800 via-slate-900 to-slate-950'
      : currentArticle.video.frameStyle === 'cobalt-glass'
        ? 'from-[#1E3A8A] via-[#0284C7] to-[#38BDF8]'
        : 'from-[#002764] via-[#0F4C9E] to-[#06B6D4]';

  return (
    <div className={`min-h-screen bg-[#F8FAFC] text-slate-900 ${lang === 'bn' ? 'font-bengali' : ''}`}>
      {/* ======================== FIXED ALWAYS-ON-TOP HEADER (IDENTICAL EN & বাং) ======================== */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 shadow-2xs">
        <div className="max-w-6xl mx-auto h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: [BC Logo] | Business Controller — ZERO subtitles! */}
          <BcHeaderLogo
            title={cfg.brand.title}
            logoUrl={cfg.brand.logoUrl}
            primaryColor={primaryColor}
            onClick={() => goHome('top')}
          />

          {/* Center Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            <button
              type="button"
              onClick={() => goHome('top')}
              className={`text-sm font-semibold transition-colors cursor-pointer ${
                pageMode === 'home' ? 'text-[#002764]' : 'text-slate-600 hover:text-[#002764]'
              }`}
            >
              {lang === 'en' ? 'Home' : 'হোম'}
            </button>
            <button
              type="button"
              onClick={() => goHome('coverflow')}
              className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Features' : 'ফিচারসমূহ'}
            </button>
            <button
              type="button"
              onClick={() => openArticle(articles[0]?.id || '')}
              className={`text-sm font-semibold transition-colors cursor-pointer ${
                pageMode === 'article' ? 'text-[#002764]' : 'text-slate-600 hover:text-[#002764]'
              }`}
            >
              {lang === 'en' ? 'News & Guides' : 'সংবাদ ও গাইড'}
            </button>
            <button
              type="button"
              onClick={() => goHome('phones')}
              className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Download APK' : 'অ্যাপ ডাউনলোড'}
            </button>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
            >
              {lang === 'en' ? 'Support' : 'সহায়তা'}
            </button>
          </nav>

          {/* Right: [EN / বাং] Toggle Box + Three-Line Navy Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
                setArticleCategory('ALL');
              }}
              aria-label="Toggle Website Language"
              className="min-w-[46px] h-8 px-2.5 inline-flex items-center justify-center rounded-[7px] border-[1.75px] bg-white text-[14px] font-extrabold text-slate-950 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
              style={{ borderColor: primaryColor }}
            >
              {lang === 'en' ? 'EN' : 'বাং'}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Navigation Menu"
              className="p-1.5 rounded-lg hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-7 flex flex-col gap-[5px]">
                <span className="block h-[2.5px] w-full rounded-full" style={{ backgroundColor: primaryColor }} />
                <span className="block h-[2.5px] w-full rounded-full" style={{ backgroundColor: primaryColor }} />
                <span className="block h-[2.5px] w-full rounded-full" style={{ backgroundColor: primaryColor }} />
              </div>
            </button>
          </div>
        </div>

        {/* Hairline Reading Depth Progress inside Header bottom when reading an Article */}
        {pageMode === 'article' && (
          <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-slate-200/70 overflow-hidden">
            <div
              className="h-full origin-left transition-transform duration-150"
              style={{
                backgroundColor: accentColor,
                transform: `scaleX(${readProgress / 100})`,
              }}
            />
          </div>
        )}
      </header>

      {/* ======================== SCROLLABLE CONTENT BELOW FIXED HEADER ======================== */}
      <main className="pt-16 sm:pt-[72px]">
        <AnimatePresence mode="wait">
          {pageMode === 'home' ? (
            <motion.div
              key={`home-${lang}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pb-16"
            >
              {cfg.sectionOrder.map((secKey) => renderSection(secKey))}
            </motion.div>
          ) : (
            <motion.div
              key={`article-${currentArticle.id}-${lang}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="bg-white pb-16"
            >
              {/* Clean Editorial Utility Bar */}
              <div className="bg-[#F4F8FF] border-b border-slate-200 px-4 sm:px-6 py-3">
                <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => goHome('top')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline cursor-pointer"
                    style={{ color: primaryColor }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Back to Website Home' : 'মূল পাতায় ফিরে যান'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setReaderScale('sm')}
                        className={`px-2 py-1 text-[11px] font-bold cursor-pointer ${readerScale === 'sm' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                      >
                        A-
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderScale('md')}
                        className={`px-2 py-1 text-[11px] font-bold cursor-pointer ${readerScale === 'md' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                      >
                        A
                      </button>
                      <button
                        type="button"
                        onClick={() => setReaderScale('lg')}
                        className={`px-2 py-1 text-[11px] font-bold cursor-pointer ${readerScale === 'lg' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                      >
                        A+
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={copyArticleUrl}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? (lang === 'en' ? 'Copied Link' : 'লিংক কপি হয়েছে') : (lang === 'en' ? 'Share' : 'শেয়ার')}</span>
                    </button>
                  </div>
                </div>
              </div>

              <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-7 sm:pt-9 space-y-6">
                {currentArticle.cover.url && (
                  <figure className="space-y-2">
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                      <img
                        src={resolveMediaSrc(currentArticle.cover.url, heroRetailImg)}
                        alt={currentArticle.headline[lang]}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {(lang === 'en' ? currentArticle.cover.captionEn : currentArticle.cover.captionBn) && (
                      <figcaption className="text-xs text-slate-500 italic">
                        {lang === 'en' ? currentArticle.cover.captionEn : currentArticle.cover.captionBn}
                      </figcaption>
                    )}
                  </figure>
                )}

                <header className="space-y-3 border-b border-slate-200 pb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: accentColor }}>
                    {(lang === 'en' ? currentArticle.meta.categoryEn : currentArticle.meta.categoryBn)} ·{' '}
                    {(lang === 'en' ? currentArticle.meta.dateEn : currentArticle.meta.dateBn)} ·{' '}
                    {(lang === 'en' ? currentArticle.meta.readTimeEn : currentArticle.meta.readTimeBn)}
                  </p>
                  <h1 className="font-display font-extrabold text-[#0A192F] tracking-tight text-[26px] sm:text-[36px] leading-[1.18]">
                    {currentArticle.headline[lang]}
                  </h1>
                  {(lang === 'en' ? currentArticle.headline.subEn : currentArticle.headline.subBn) && (
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {lang === 'en' ? currentArticle.headline.subEn : currentArticle.headline.subBn}
                    </p>
                  )}
                </header>

                {/* Paragraphs BEFORE Mid-Article Branded Video */}
                <div className="space-y-5 max-w-2xl">
                  {beforeParas.map((para, pIdx) => (
                    <p key={pIdx} className={`text-slate-700 ${readerTextClass}`}>
                      {renderRichParagraph(para)}
                    </p>
                  ))}
                </div>

                {/* Mid-Article BC-Branded Video Frame */}
                {currentArticle.video.platform !== 'none' && (
                  <div className={`my-7 rounded-2xl p-[3px] bg-gradient-to-br ${frameBorderClass} shadow-xl`}>
                    <div className="rounded-[13px] bg-[#06142B] text-white overflow-hidden">
                      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#041024]">
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveMediaSrc(cfg.brand.logoUrl, '/icons/bc-icon-512.png')}
                            alt="BC"
                            className="w-6 h-5 object-contain brightness-0 invert"
                          />
                          <span className="text-xs font-bold tracking-tight text-white">
                            {cfg.brand.title} · {lang === 'en' ? 'Official Video' : 'অফিসিয়াল ভিডিও'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                          {currentArticle.video.platform.toUpperCase()}
                        </span>
                      </div>

                      <div className="p-3 sm:p-4 flex flex-col items-center justify-center bg-[#020A18]">
                        <div
                          className={`relative overflow-hidden rounded-xl border border-cyan-400/25 bg-[#0A1D3D] ${
                            embedInfo.portrait
                              ? 'w-[240px] sm:w-[270px] aspect-[9/15]'
                              : 'w-full aspect-video'
                          }`}
                        >
                          {embedInfo.mode === 'iframe' ? (
                            <iframe
                              src={embedInfo.embedUrl}
                              title={lang === 'en' ? currentArticle.video.titleEn : currentArticle.video.titleBn}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="w-full h-full border-0"
                            />
                          ) : embedInfo.mode === 'video' ? (
                            <video
                              src={embedInfo.embedUrl}
                              controls
                              playsInline
                              className="w-full h-full object-contain bg-black"
                            />
                          ) : videoPlaying ? (
                            <video
                              src={embedInfo.embedUrl}
                              controls
                              autoPlay
                              playsInline
                              className="w-full h-full object-contain bg-white"
                            />
                          ) : (
                            <>
                              <img
                                src={resolveMediaSrc(currentArticle.cover.url, heroRetailImg)}
                                alt={lang === 'en' ? currentArticle.video.titleEn : currentArticle.video.titleBn}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover opacity-65"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#041024] via-[#041024]/30 to-transparent" />
                              <button
                                type="button"
                                onClick={() => setVideoPlaying(true)}
                                className="absolute inset-0 flex flex-col items-center justify-center gap-2 group cursor-pointer"
                              >
                                <span
                                  className="w-14 h-14 rounded-full bg-white shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                                  style={{ color: primaryColor }}
                                >
                                  <Play className="w-6 h-6 ml-0.5" />
                                </span>
                                <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-200 bg-[#041024]/80 px-2.5 py-1 rounded">
                                  {lang === 'en' ? 'Play Showcase Clip' : 'ভিডিও দেখুন'}
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="px-4 py-2.5 bg-[#041024] border-t border-white/10 flex items-center justify-between gap-3">
                        <p className="text-xs font-medium text-slate-200 truncate">
                          {lang === 'en' ? currentArticle.video.titleEn : currentArticle.video.titleBn}
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                          {embedInfo.originalUrl && (
                            <a
                              href={embedInfo.originalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-cyan-300 hover:underline inline-flex items-center gap-1"
                            >
                              <span>{lang === 'en' ? 'Watch External' : 'মূল লিংক'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {currentArticle.video.duration && (
                            <span className="text-[11px] font-mono text-cyan-300 tabular-nums">
                              {currentArticle.video.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Paragraphs AFTER Mid-Article Branded Video */}
                {afterParas.length > 0 && (
                  <div className="space-y-5 max-w-2xl">
                    {afterParas.map((para, pIdx) => (
                      <p key={pIdx} className={`text-slate-700 ${readerTextClass}`}>
                        {renderRichParagraph(para)}
                      </p>
                    ))}
                  </div>
                )}

                {/* Key Takeaways Hairline Block */}
                {takeaways.length > 0 && (
                  <div className="max-w-2xl border-y border-slate-200 py-5 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: primaryColor }}>
                      {lang === 'en' ? 'KEY HIGHLIGHTS' : 'এক নজরে মূল বিষয়সমূহ'}
                    </p>
                    <ul className="space-y-2">
                      {takeaways.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* More Articles Quick Strip */}
                {articles.length > 1 && (
                  <div className="max-w-2xl pt-4 space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {lang === 'en' ? 'READ MORE STORIES' : 'অন্যান্য সংবাদ ও গাইড'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {articles
                        .filter((a) => a.id !== currentArticle.id)
                        .slice(0, 2)
                        .map((other) => (
                          <button
                            key={other.id}
                            type="button"
                            onClick={() => openArticle(other.id)}
                            className="p-3.5 rounded-xl border border-slate-200 hover:border-[#002764]/40 text-left bg-slate-50/70 transition-colors cursor-pointer"
                          >
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              {lang === 'en' ? other.meta.categoryEn : other.meta.categoryBn}
                            </p>
                            <p className="text-xs font-bold text-[#0A192F] mt-1 line-clamp-2">{other.headline[lang]}</p>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {/* Reader Bottom CTAs */}
                <div className="max-w-2xl flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goHome('top')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Website Home' : 'হোম পেজে যান'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setApkModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-bold hover:opacity-95 cursor-pointer"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {lang === 'en' ? `Get App v${effectiveApkVersion}` : `অ্যাপ ডাউনলোড (v${effectiveApkVersion})`}
                    </span>
                  </button>
                </div>
              </article>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ======================== CORPORATE FOOTER ======================== */}
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 pt-12 pb-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="space-y-3.5 max-w-sm">
              <BcHeaderLogo
                title={cfg.brand.title}
                logoUrl={cfg.brand.logoUrl}
                primaryColor={primaryColor}
                onClick={() => goHome('top')}
              />
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en' ? cfg.support.footerBioEn : cfg.support.footerBioBn}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'en' ? cfg.support.addressEn : cfg.support.addressBn}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setApkModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-bold hover:opacity-95 cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? `Get APK v${effectiveApkVersion}` : 'অ্যাপ ডাউনলোড'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                  <span>{lang === 'en' ? 'Help Desk' : 'হেল্প ডেস্ক'}</span>
                </button>
              </div>
            </div>

            {/* Desktop Grid vs Mobile Accordion */}
            <div className="hidden md:grid grid-cols-4 gap-6 flex-1 lg:pl-10">
              {footerGroups.map((group) => (
                <div key={group.id} className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider" style={{ color: primaryColor }}>
                    {group.title}
                  </h4>
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li key={item.label}>
                        <button
                          type="button"
                          onClick={item.action}
                          className="text-xs text-slate-600 hover:text-[#002764] text-left cursor-pointer"
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="md:hidden divide-y divide-slate-200 border-y border-slate-200">
              {footerGroups.map((group) => {
                const isOpen = openFooterGroup === group.id;
                return (
                  <div key={group.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFooterGroup(isOpen ? null : group.id)}
                      className="w-full py-3.5 flex items-center justify-between text-sm font-bold text-[#0A192F] cursor-pointer"
                    >
                      <span>{group.title}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="pb-3.5 space-y-2 pl-1">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={item.action}
                            className="block text-xs text-slate-600 hover:text-[#002764] text-left py-0.5 cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>
              © 2026 {cfg.brand.title} · {lang === 'en' ? cfg.brand.companyEn : `${cfg.brand.companyBn} (${cfg.brand.companyEn})`}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => setLegalModalKind('privacy')} className="hover:text-[#002764] cursor-pointer">
                {lang === 'en' ? 'Privacy Policy' : 'গোপনীয়তা নীতি'}
              </button>
              <button type="button" onClick={() => setLegalModalKind('terms')} className="hover:text-[#002764] cursor-pointer">
                {lang === 'en' ? 'Terms of Use' : 'শর্তাবলী'}
              </button>
              <button type="button" onClick={() => setLegalModalKind('security')} className="hover:text-[#002764] cursor-pointer">
                {lang === 'en' ? 'Security' : 'নিরাপত্তা'}
              </button>
              {onOpenWorkspace && (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-[#002764] cursor-pointer"
                >
                  <Wrench className="w-3 h-3" />
                  <span>{lang === 'en' ? 'App Files & Tools' : 'অ্যাপ ফাইল ও টুলস'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* ======================== FLOATING BACK-TO-TOP & SUPPORT BUTTONS ======================== */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="w-10 h-10 rounded-xl bg-white border border-slate-300 shadow-lg hover:bg-slate-50 flex items-center justify-center cursor-pointer"
          style={{ color: primaryColor }}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-lg hover:opacity-95 active:scale-95 transition-all cursor-pointer"
          style={{ backgroundColor: primaryColor }}
        >
          <Headphones className="w-4 h-4" />
          <span>{lang === 'en' ? 'Help & Support' : 'সহায়তা'}</span>
        </button>
      </div>

      {/* ======================== SLIDE-OVER NAVIGATION DRAWER ======================== */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-[305px] sm:w-[350px] max-w-[90vw] bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between p-5 overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <BcHeaderLogo
                    title={cfg.brand.title}
                    logoUrl={cfg.brand.logoUrl}
                    primaryColor={primaryColor}
                    onClick={() => goHome('top')}
                  />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close Menu"
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  <button
                    type="button"
                    onClick={() => goHome('top')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Home className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? 'Website Home' : 'হোম পেজ'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goHome('coverflow')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Layers className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? 'Features & Showcase' : 'ফিচার ও গ্যালারি'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openArticle(articles[0]?.id || '')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <FileText className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? 'Newspaper Articles & Video' : 'সংবাদ ও ভিডিও গাইড'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goHome('phones')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Download className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? `Android APK (v${effectiveApkVersion})` : 'অ্যান্ড্রয়েড অ্যাপ ডাউনলোড'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goHome('faq')}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <MessageSquare className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? 'Questions & FAQ' : 'প্রশ্ন ও উত্তর'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setSupportOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Headphones className="w-4 h-4" style={{ color: primaryColor }} />
                      {lang === 'en' ? 'Contact Support' : 'যোগাযোগ ও সহায়তা'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </nav>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    {lang === 'en' ? 'Language' : 'ওয়েবসাইটের ভাষা'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLang((p) => (p === 'en' ? 'bn' : 'en'))}
                    className="px-3 py-1 rounded-md border-[1.5px] bg-white text-xs font-extrabold text-slate-950 cursor-pointer"
                    style={{ borderColor: primaryColor }}
                  >
                    {lang === 'en' ? 'বাংলা (বাং)' : 'English (EN)'}
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-200 space-y-2.5">
                <a
                  href={effectiveUserAppUrl}
                  className="block w-full py-2.5 rounded-xl text-white text-xs font-bold text-center hover:opacity-95"
                  style={{ backgroundColor: primaryColor }}
                >
                  {lang === 'en' ? 'Open User App Online' : 'ইউজার অ্যাপ খুলুন'}
                </a>
                {onOpenWorkspace && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenWorkspace();
                    }}
                    className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    {lang === 'en' ? 'Package Downloads & Tools' : 'ফাইল ডাউনলোড ও টুলস'}
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ======================== APK DOWNLOAD MODAL ======================== */}
      {apkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={resolveMediaSrc(cfg.brand.logoUrl, '/icons/bc-icon-512.png')}
                  alt="BC"
                  className="w-7 h-6 object-contain"
                />
                <h4 className="font-display font-bold text-[#0A192F] text-base">
                  {lang === 'en' ? `Download ${cfg.brand.title}` : `${cfg.brand.title} ডাউনলোড`}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setApkModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F4F8FF] border border-slate-200 space-y-1.5">
                <p className="text-xs font-bold" style={{ color: primaryColor }}>
                  {lang === 'en'
                    ? `Latest Official Version · v${effectiveApkVersion}`
                    : `সর্বশেষ অফিসিয়াল ভার্সন · v${effectiveApkVersion}`}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'en' ? cfg.appLinks.apkReleaseNotesEn : cfg.appLinks.apkReleaseNotesBn}
                </p>
              </div>

              <div className="space-y-2.5">
                {effectiveApkUrl && (
                  <a
                    href={effectiveApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl text-white text-xs font-bold hover:opacity-95 inline-flex items-center justify-center gap-2"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {lang === 'en'
                        ? `Download Android APK (v${effectiveApkVersion})`
                        : `অ্যান্ড্রয়েড এপিকে ডাউনলোড (v${effectiveApkVersion})`}
                    </span>
                  </a>
                )}

                {effectivePlayStoreUrl && (
                  <a
                    href={effectivePlayStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 inline-flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Open on Google Play' : 'গুগল প্লে স্টোর'}</span>
                  </a>
                )}

                <a
                  href={effectiveUserAppUrl}
                  className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 inline-flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Use Web App Directly (/user-app)' : 'সরাসরি ওয়েব অ্যাপ ব্যবহার করুন'}</span>
                </a>

                {!effectiveApkUrl && onOpenWorkspace && (
                  <button
                    type="button"
                    onClick={() => {
                      setApkModalOpen(false);
                      onOpenWorkspace();
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 cursor-pointer"
                  >
                    {lang === 'en'
                      ? 'Owner: Download User HTML or Add APK Link in Admin'
                      : 'মালিক: প্যাকেজ ডাউনলোড বা অ্যাডমিনে APK লিংক সেট করুন'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================== SUPPORT & CONTACT MODAL ======================== */}
      {supportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h4 className="font-display font-bold text-[#0A192F] text-base inline-flex items-center gap-2">
                <Headphones className="w-4 h-4" style={{ color: primaryColor }} />
                <span>{lang === 'en' ? `${cfg.brand.companyEn} Support Desk` : `${cfg.brand.companyBn} সাপোর্ট ডেস্ক`}</span>
              </h4>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === 'en'
                  ? 'Reach our official support team via email, WhatsApp, or inside the User App Support Center.'
                  : 'সরাসরি ইমেইল, হোয়াটসঅ্যাপ কিংবা ইউজার অ্যাপের সাপোর্ট সেন্টারের মাধ্যমে আমাদের টিমের সাথে যোগাযোগ করুন।'}
              </p>

              {supportEmailHref && (
                <a
                  href={supportEmailHref}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Mail className="w-4 h-4" style={{ color: primaryColor }} />
                    <span>
                      <span className="block text-xs font-bold text-[#0A192F]">
                        {lang === 'en' ? 'Official Support Email' : 'অফিসিয়াল সাপোর্ট ইমেইল'}
                      </span>
                      <span className="block text-xs text-slate-500">{cfg.support.email}</span>
                    </span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                </a>
              )}

              {supportWhatsappHref && (
                <a
                  href={supportWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <MessageCircle className="w-4 h-4 text-emerald-700" />
                    <span>
                      <span className="block text-xs font-bold text-[#0A192F]">
                        {lang === 'en' ? 'WhatsApp Support' : 'হোয়াটসঅ্যাপ সাপোর্ট'}
                      </span>
                      <span className="block text-xs text-emerald-800">{cfg.support.whatsapp}</span>
                    </span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-emerald-600" />
                </a>
              )}

              {supportPhoneHref && (
                <a
                  href={supportPhoneHref}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Phone className="w-4 h-4" style={{ color: primaryColor }} />
                    <span>
                      <span className="block text-xs font-bold text-[#0A192F]">
                        {lang === 'en' ? 'Phone Helpline' : 'ফোন হেল্পলাইন'}
                      </span>
                      <span className="block text-xs text-slate-500">{cfg.support.phone}</span>
                    </span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                </a>
              )}

              <a
                href={effectiveUserAppUrl}
                className="block w-full py-2.5 rounded-xl text-white text-xs font-bold text-center hover:opacity-95 mt-2"
                style={{ backgroundColor: primaryColor }}
              >
                {lang === 'en' ? 'Open In-App Support Ticket Center' : 'অ্যাপের ভেতরে সাপোর্ট টিকেট পাঠান'}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ======================== LEGAL POLICY MODAL ======================== */}
      {legalModalKind && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h4 className="font-display font-bold text-[#0A192F] text-base inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" style={{ color: primaryColor }} />
                <span>
                  {legalModalKind === 'privacy'
                    ? lang === 'en'
                      ? 'Privacy Policy'
                      : 'গোপনীয়তা নীতি'
                    : legalModalKind === 'terms'
                      ? lang === 'en'
                        ? 'Terms of Use'
                        : 'ব্যবহারের শর্তাবলী'
                      : lang === 'en'
                        ? 'Data Security'
                        : 'ডেটা নিরাপত্তা'}
                </span>
              </h4>
              <button
                type="button"
                onClick={() => setLegalModalKind(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {legalModalKind === 'privacy'
                  ? lang === 'en'
                    ? cfg.support.privacyEn
                    : cfg.support.privacyBn
                  : legalModalKind === 'terms'
                    ? lang === 'en'
                      ? cfg.support.termsEn
                      : cfg.support.termsBn
                    : lang === 'en'
                      ? cfg.support.securityEn
                      : cfg.support.securityBn}
              </p>
              <button
                type="button"
                onClick={() => setLegalModalKind(null)}
                className="w-full py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                {lang === 'en' ? 'Close' : 'বন্ধ করুন'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
