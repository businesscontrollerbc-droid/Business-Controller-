import React, { useEffect, useRef, useState } from 'react';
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
  Menu,
  MessageSquare,
  Monitor,
  Pause,
  Play,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Tablet,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';

import heroRetailImg from './assets/images/bc_hero_retail_1797930594317.jpg';
import heroWarehouseImg from './assets/images/bc_hero_warehouse_1797930594231.jpg';
import featureTeamImg from './assets/images/bc_feature_team_1797930593532.jpg';

type Lang = 'en' | 'bn';
type ViewportMode = 'mobile' | 'tablet' | 'desktop';
type PageMode = 'home' | 'article';
type VideoPlatform = 'youtube' | 'tiktok' | 'facebook' | 'instagram' | 'mp4';

interface WebsiteDemoStudioProps {
  onDownloadUserHtml?: () => void;
  onOpenUserLivePreview?: () => void;
}

interface TextSegment {
  text: string;
  bold?: boolean;
}

interface BilingualArticle {
  id: string;
  image: string;
  category: { en: string; bn: string };
  date: { en: string; bn: string };
  readTime: { en: string; bn: string };
  headline: { en: string; bn: string };
  subheadline: { en: string; bn: string };
  coverCaption: { en: string; bn: string };
  videoTitle: { en: string; bn: string };
  videoDuration: string;
  defaultPlatform: VideoPlatform;
  paragraphsBeforeVideo: {
    en: TextSegment[][];
    bn: TextSegment[][];
  };
  paragraphsAfterVideo: {
    en: TextSegment[][];
    bn: TextSegment[][];
  };
  takeaways: {
    en: string[];
    bn: string[];
  };
}

const ARTICLES: BilingualArticle[] = [
  {
    id: 'release-2-27-21',
    image: heroRetailImg,
    category: { en: 'Product Release', bn: 'নতুন আপডেট' },
    date: { en: 'Dec 22, 2026', bn: '২২ ডিসেম্বর, ২০২৬' },
    readTime: { en: '4 min read', bn: '৪ মিনিটে পাঠযোগ্য' },
    headline: {
      en: 'Business Controller v2.27.21 Launches With Closed-App Push Alerts & Newspaper Updates',
      bn: 'অ্যাপ বন্ধ থাকলেও তাৎক্ষণিক নোটিফিকেশন ও নতুন ওয়েবসাইট সুবিধা নিয়ে এলো ভার্সন ২.২৭.২১',
    },
    subheadline: {
      en: 'Built by Adyan for modern shop owners who need instant operational alerts, clean accounting, and full mobile speed.',
      bn: 'আধুনিক ব্যবসায়ীদের জন্য আদ্যান (Adyan)-এর তৈরি দ্রুতগতির হিসাবরক্ষণ, তাৎক্ষণিক অ্যালার্ট ও ক্লাউড নিরাপত্তা আপডেট।',
    },
    coverCaption: {
      en: 'Retail owners can now review daily cash positions and official updates directly from one dashboard.',
      bn: 'দোকান ও শোরুম মালিকরা এখন একটি ড্যাশবোর্ড থেকেই প্রতিদিনের হিসাব ও অফিশিয়াল নির্দেশনা দেখতে পারবেন।',
    },
    videoTitle: {
      en: 'Walkthrough: How Instant Push & Learn More Buttons Work in v2.27.21',
      bn: 'ভিডিও গাইড: ভার্সন ২.২৭.২১-এর তাৎক্ষণিক পুশ অ্যালার্ট ও অ্যাকশন বাটন কীভাবে কাজ করে',
    },
    videoDuration: '02:18',
    defaultPlatform: 'youtube',
    paragraphsBeforeVideo: {
      en: [
        [
          { text: 'Managing a fast-moving retail store or wholesale distribution desk demands immediate clarity. With the release of ' },
          { text: 'Business Controller v2.27.21', bold: true },
          { text: ', Android users now receive real-time Firebase Cloud Messaging alerts even when the application is completely closed from recent tasks.' },
        ],
        [
          { text: 'Every critical admin notice can now carry an optional ' },
          { text: 'Learn more action link', bold: true },
          { text: ' taking store managers directly to billing screens, stock replenishment sheets, tutorial videos, or official Adyan announcements in a single tap.' },
        ],
      ],
      bn: [
        [
          { text: 'দৈনন্দিন দোকান কিংবা পাইকারি ব্যবসা পরিচালনার জন্য প্রতিটি মুহূর্তের সঠিক তথ্য হাতের নাগালে থাকা জরুরি। নতুন ' },
          { text: 'Business Controller ২.২৭.২১ ভার্সনে', bold: true },
          { text: ' এখন অ্যাপ সম্পূর্ণ বন্ধ অবস্থায় থাকলেও ফোনে সরাসরি ফায়ারবেস পুশ নোটিফিকেশন পৌঁছে যাবে।' },
        ],
        [
          { text: 'অ্যাডমিন প্যানেল থেকে পাঠানো প্রতিটি জরুরি নোটিশের নিচে এখন প্রয়োজন অনুযায়ী ' },
          { text: 'Learn more (বিস্তারিত দেখুন) বাটন', bold: true },
          { text: ' যুক্ত করা যাবে, যাতে ইউজার এক ট্যাপেই নির্দিষ্ট স্ক্রিন, ভিডিও গাইড বা ওয়েবসাইটে চলে যেতে পারেন।' },
        ],
      ],
    },
    paragraphsAfterVideo: {
      en: [
        [
          { text: 'During Android cold startup, we removed third-party template splash branding so your launch opens cleanly into the pure white surface before entering the ' },
          { text: 'Business Controller Command Workspace', bold: true },
          { text: '. Package indexing is strictly locked to semantic versioning for clean Play & direct APK updates.' },
        ],
        [
          { text: 'Long-form news announcements published from the Admin Website Manager now support selective ' },
          { text: 'bold emphasis highlights', bold: true },
          { text: ' alongside mid-article embedded tutorials from YouTube, Facebook, TikTok, Instagram, or uploaded MP4 clips inside a dedicated BC branded frame.' },
        ],
      ],
      bn: [
        [
          { text: 'নতুন আপডেটে অ্যাপ চালুর শুরুতে অপ্রয়োজনীয় থার্ড-পার্টি লোগো সরিয়ে ' },
          { text: 'শুদ্ধ সাদা ও পরিচ্ছন্ন সূচনা পর্দা', bold: true },
          { text: ' নিশ্চিত করা হয়েছে। পাশাপাশি ২০২৭ সালকে সামনে রেখে ভার্সন নাম ২.২৭.২১ নির্ধারণ করা হয়েছে যাতে ভবিষ্যতের সব আপডেট সুশৃঙ্খল থাকে।' },
        ],
        [
          { text: 'এখন থেকে ওয়েবসাইটে প্রকাশিত প্রতিটি দীর্ঘ নির্দেশনা বা খবরে অ্যাডমিন নিজে হাতে ইংরেজি ও বাংলা লিখতে পারবেন, নির্দিষ্ট অংশ ' },
          { text: 'মোটা অক্ষরে (বোল্ড)', bold: true },
          { text: ' করতে পারবেন এবং অনুচ্ছেদের মাঝখানেই ব্র্যান্ডেড ফ্রেমে ভিডিও দেখাতে পারবেন।' },
        ],
      ],
    },
    takeaways: {
      en: [
        'Instant closed-app push notifications via native Android FCM service',
        'Pure white launch transition with custom BC adaptive launcher icon',
        'Direct Learn more deep links to 26 internal app workflows',
      ],
      bn: [
        'অ্যাপ বন্ধ থাকলেও রিয়েল-টাইম নেটিভ অ্যান্ড্রয়েড পুশ নোটিফিকেশন',
        'কোনো বাড়তি নীল লোগো ছাড়াই ঝকঝকে সাদা অ্যাপ ওপেনিং স্ক্রিন',
        'নোটিফিকেশন থেকেই সরাসরি অ্যাপের ২৬টি নির্দিষ্ট পেজে যাওয়ার সুবিধা',
      ],
    },
  },
  {
    id: 'inventory-ledger-guide',
    image: heroWarehouseImg,
    category: { en: 'Operations Guide', bn: 'ব্যবসা পরিচালনা' },
    date: { en: 'Dec 18, 2026', bn: '১৮ ডিসেম্বর, ২০২৬' },
    readTime: { en: '5 min read', bn: '৫ মিনিটে পাঠযোগ্য' },
    headline: {
      en: 'Five-Minute Evening Cash Closing & Stock Audit Workflow for Multi-Counter Stores',
      bn: 'দিনশেষে মাত্র ৫ মিনিটে দোকান ও গোডাউনের ক্যাশ এবং স্টক মেলানোর সহজ নিয়ম',
    },
    subheadline: {
      en: 'Eliminate register mismatch at closing hour using offline-safe ledger snapshots and due-reminder cards.',
      bn: 'ইন্টারনেট ছাড়াও নিখুঁত হিসাব সংরক্ষণ এবং বাকির রিমাইন্ডার কার্ডের মাধ্যমে ভুল শূন্যে নামিয়ে আনুন।',
    },
    coverCaption: {
      en: 'Real-time shelf counts sync silently whenever mobile data or shop Wi-Fi reconnects.',
      bn: 'দোকানের ওয়াই-ফাই বা মোবাইল ডেটা চালু হওয়ামাত্রই সব স্টক হিসাব স্বয়ংক্রিয়ভাবে সিঙ্ক হয়ে যায়।',
    },
    videoTitle: {
      en: '1-Minute Reel: Evening Register Reconciliation in Business Controller',
      bn: '১ মিনিটের রিল: দিনশেষে ক্যাশ ক্লোজিং করার দ্রুত উপায়',
    },
    videoDuration: '00:58',
    defaultPlatform: 'tiktok',
    paragraphsBeforeVideo: {
      en: [
        [
          { text: 'Closing the register after twelve hours of customer traffic is often where manual errors hide. By structuring each sale around verified SKU weights inside ' },
          { text: 'Stock & Quick Invoice', bold: true },
          { text: ', every cash sale, mobile banking transfer, and credit entry balances automatically.' },
        ],
        [
          { text: 'Before locking the store, open your daily summary drawer and verify pending supplier settlements using the ' },
          { text: '4-Channel Due Reminder', bold: true },
          { text: ' tool across WhatsApp, SMS, or printable PDF slip.' },
        ],
      ],
      bn: [
        [
          { text: 'সারা দিনের ব্যস্ত বেচাকেনার পর ক্যাশ মেলানো অনেক সময় কঠিন হয়ে দাঁড়ায়। ' },
          { text: 'স্টক ও কুইক ইনভয়েস সিস্টেমে', bold: true },
          { text: ' প্রতিটি নগদ বিক্রি, মোবাইল ব্যাংকিং এবং বাকির এন্ট্রি আলাদাভাবে সংরক্ষিত থাকায় হিসাব সবসময় স্বচ্ছ থাকে।' },
        ],
        [
          { text: 'দোকান বন্ধের আগে মাত্র কয়েক ক্লিকেই ক্রেতার বকেয়া তালিকা দেখে ' },
          { text: 'হোয়াটসঅ্যাপ বা এসএমএস রিমাইন্ডার', bold: true },
          { text: ' পাঠিয়ে দিন এবং দিনের নিট লাভ এক নজরে যাচাই করে নিন।' },
        ],
      ],
    },
    paragraphsAfterVideo: {
      en: [
        [
          { text: 'Notice how ' },
          { text: 'My Notes offline scratchpad', bold: true },
          { text: ' keeps private shift handovers on the device itself without mixing into customer invoices.' },
        ],
      ],
      bn: [
        [
          { text: 'পাশাপাশি অ্যাপের ভেতরে থাকা ' },
          { text: 'My Notes (আমার নোটস)', bold: true },
          { text: ' অপশনে সম্পূর্ণ অফলাইনে স্টাফদের শিফট নোট ও জরুরি বাজারের তালিকা লিখে রাখতে পারবেন।' },
        ],
      ],
    },
    takeaways: {
      en: [
        'Separate cash, mobile wallet, and due balances automatically',
        'Send WhatsApp & SMS balance reminders directly from customer rows',
        'Private local-only Notes stay off cloud ledgers for shift memos',
      ],
      bn: [
        'নগদ, বিকাশ/নগদ ও বাকির হিসাব স্বয়ংক্রিয়ভাবে আলাদা রাখা',
        'এক ক্লিকে ক্রেতাদের কাছে হোয়াটসঅ্যাপ ও এসএমএস রিমাইন্ডার পাঠানো',
        'দোকানের ব্যক্তিগত নোট সম্পূর্ণ অফলাইনে নিরাপদ রাখা',
      ],
    },
  },
  {
    id: 'cloud-security-backup',
    image: featureTeamImg,
    category: { en: 'Security & Sync', bn: 'নিরাপত্তা ও ব্যাকআপ' },
    date: { en: 'Dec 12, 2026', bn: '১২ ডিসেম্বর, ২০২৬' },
    readTime: { en: '3 min read', bn: '৩ মিনিটে পাঠযোগ্য' },
    headline: {
      en: 'How Dual-Layer Cloud Sync Protects Your Business History When Changing Phones',
      bn: 'ফোন হারিয়ে গেলে বা বদলালেও কীভাবে আপনার ব্যবসার সব হিসাব অক্ষত থাকবে',
    },
    subheadline: {
      en: 'Seamless account restoration with role-based staff isolation and named-database verification.',
      bn: 'উন্নত রোল-ভিত্তিক নিরাপত্তা ও এনক্রিপ্টেড ক্লাউড ব্যাকআপ প্রযুক্তির বিস্তারিত বিবরণ।',
    },
    coverCaption: {
      en: 'Switch devices cleanly without losing historical ledgers, customer contacts, or notes.',
      bn: 'নতুন ফোনে লগইন করামাত্রই আগের সব ক্রেতা, লেনদেন ও স্টকের হিসাব ফিরে পান মুহূর্তেই।',
    },
    videoTitle: {
      en: 'Quick Demo: Restoring Your Full Shop Database on a New Android Phone',
      bn: 'ভিডিও ডেমো: নতুন অ্যান্ড্রয়েড ফোনে এক মিনিটে পুরো ব্যবসার তথ্য রিস্টোর',
    },
    videoDuration: '01:44',
    defaultPlatform: 'mp4',
    paragraphsBeforeVideo: {
      en: [
        [
          { text: 'Upgrading a counter phone should never mean starting spreadsheets over. Business Controller maintains encrypted continuity on our dedicated ' },
          { text: 'named Firestore cluster', bold: true },
          { text: ', isolating each owner ledger strictly by verified authentication token.' },
        ],
        [
          { text: 'Administrators retain granular permissions over announcements, notice scheduling, and staff workspaces so ' },
          { text: 'private management channels', bold: true },
          { text: ' stay invisible to standard POS terminals.' },
        ],
      ],
      bn: [
        [
          { text: 'কাউন্টারের পুরনো ফোন পরিবর্তন করা মানেই সব হিসাব হারানো নয়। প্রতিটি মালিকের হিসাব সুরক্ষিত রাখতে Business Controller আমাদের ' },
          { text: 'ডেডিকেটেড ক্লাউড ডেটাবেসে', bold: true },
          { text: ' আলাদা নিরাপত্তা বলয়ের ভেতরে ব্যাকআপ সংরক্ষণ করে।' },
        ],
        [
          { text: 'অ্যাডমিন প্যানেলের কড়া অনুমোদন ব্যবস্থা ও ' },
          { text: 'প্রাইভেট চ্যানেল নিরাপত্তা', bold: true },
          { text: ' নিশ্চিত করে যাতে প্রতিষ্ঠানের গোপন তথ্য কখনোই অননুমোদিত কারো হাতে না যায়।' },
        ],
      ],
    },
    paragraphsAfterVideo: {
      en: [
        [
          { text: 'For complete peace of mind, exported ledger archives can also be saved offline anytime with zero vendor lock-in.' },
        ],
      ],
      bn: [
        [
          { text: 'এ ছাড়াও আপনি চাইলে যেকোনো সময় আপনার পুরো বছরের হিসাব পিডিএফ বা লোকাল ব্যাকআপ ফাইল হিসেবে ফোনে সংরক্ষণ করে রাখতে পারেন।' },
        ],
      ],
    },
    takeaways: {
      en: [
        'Strict role-based isolation between Super Admin and Cashier accounts',
        '1-tap restore on new Android APK installations',
        'Zero interruption during intermittent cellular coverage',
      ],
      bn: [
        'অ্যাডমিন ও সাধারণ কর্মচারীর অ্যাক্সেসের মধ্যে স্পষ্ট সুরক্ষা দেয়াল',
        'নতুন ফোনে অ্যাপ ইনস্টল করে লগইন করলেই তাৎক্ষণিক ডেটা রিস্টোর',
        'নেটওয়ার্ক দুর্বল থাকলেও হিসাব লেখায় কোনো বাধা নেই',
      ],
    },
  },
];

const HERO_SLIDES = [
  {
    id: 'slide-1',
    articleId: 'release-2-27-21',
    image: heroRetailImg,
    kicker: { en: 'RELEASE v2.27.21 · ANDROID & WEB', bn: 'নতুন ভার্সন ২.২৭.২১ · অ্যান্ড্রয়েড ও ওয়েব' },
    title: {
      en: 'Smart Business Control. Instant Push Alerts.',
      bn: 'স্মার্ট ব্যবসা পরিচালনা। তাৎক্ষণিক নোটিফিকেশন।',
    },
    subtitle: {
      en: 'Real-time sales tracking, due reminders, and closed-app notifications engineered for store owners.',
      bn: 'প্রতিদিনের বিক্রি, বাকি আদায় এবং অ্যাপ বন্ধ থাকলেও লাইভ অ্যালার্ট এখন একটি অ্যাপেই।',
    },
    cta: { en: 'Read Release Story', bn: 'বিস্তারিত খবর পড়ুন' },
  },
  {
    id: 'slide-2',
    articleId: 'inventory-ledger-guide',
    image: heroWarehouseImg,
    kicker: { en: 'INVENTORY & DAILY CLOSING', bn: 'স্টক ও ক্যাশ ক্লোজিং' },
    title: {
      en: 'Every Counter Balanced in Five Minutes.',
      bn: 'মাত্র ৫ মিনিটেই মিলিয়ে নিন সারাদিনের ক্যাশ।',
    },
    subtitle: {
      en: 'Sync wholesale shelves, invoice slips, and customer reminders without messy paper notebooks.',
      bn: 'খাতা-কলমের ঝামেলা ছাড়াই গোডাউনের স্টক ও ইনভয়েস পরিচালনা করুন নিখুঁতভাবে।',
    },
    cta: { en: 'Open Closing Guide', bn: 'গাইডটি দেখুন' },
  },
  {
    id: 'slide-3',
    articleId: 'cloud-security-backup',
    image: featureTeamImg,
    kicker: { en: 'Adyan Cloud Security', bn: 'আদ্যান ক্লাউড নিরাপত্তা' },
    title: {
      en: 'Switch Phones. Never Lose a Single Entry.',
      bn: 'ফোন বদলালেও হিসাব থাকবে শতভাগ সুরক্ষিত।',
    },
    subtitle: {
      en: 'Automatic cloud continuity paired with local-only private My Notes for daily shop operations.',
      bn: 'স্বয়ংক্রিয় ক্লাউড ব্যাকআপের পাশাপাশি সম্পূর্ণ অফলাইন My Notes-এর আধুনিক সমন্বয়।',
    },
    cta: { en: 'How Backup Works', bn: 'নিরাপত্তা ব্যবস্থা দেখুন' },
  },
];

const FEATURE_CARDS = [
  {
    id: 'card-push',
    articleId: 'release-2-27-21',
    accent: 'from-[#002764] to-[#0A4D9E]',
    tag: { en: 'NATIVE FCM', bn: 'নেটিভ অ্যালার্ট' },
    title: { en: 'Closed-App Alert Engine', bn: 'অ্যাপ বন্ধ থাকলেও নোটিফিকেশন' },
    metric: { en: '26 Deep Actions', bn: '২৬টি ডিরেক্ট শর্টকাট' },
    desc: {
      en: 'Receive urgent owner notices with optional Learn more links directly to target app modules.',
      bn: 'নোটিশের ভেতরেই থাকছে কাস্টম অ্যাকশন বাটন—ক্লিক করলেই খুলবে কাজের পেজ।',
    },
    image: heroRetailImg,
  },
  {
    id: 'card-ledger',
    articleId: 'inventory-ledger-guide',
    accent: 'from-[#0F3D8A] to-[#0284C7]',
    tag: { en: 'OFFLINE READY', bn: 'অফলাইন সুবিধা' },
    title: { en: 'Multi-Channel Due & Invoice', bn: 'বাকি রিমাইন্ডার ও ইনভয়েস' },
    metric: { en: 'SMS + WhatsApp', bn: 'হোয়াটসঅ্যাপ ও এসএমএস' },
    desc: {
      en: 'Send clear itemized reminders over SMS, WhatsApp, or shareable summary cards in seconds.',
      bn: 'এক ক্লিকেই ক্রেতার কাছে বকেয়া টাকার বিবরণ পাঠান হোয়াটসঅ্যাপ বা মেসেজে।',
    },
    image: heroWarehouseImg,
  },
  {
    id: 'card-notes',
    articleId: 'cloud-security-backup',
    accent: 'from-[#164E63] to-[#0E7490]',
    tag: { en: 'PRIVACY FIRST', bn: 'সম্পূর্ণ গোপন' },
    title: { en: 'Encrypted Backup & Local Notes', bn: 'নিরাপদ ব্যাকআপ ও প্রাইভেট নোট' },
    metric: { en: 'Dual Architecture', bn: 'ক্লাউড + লোকাল' },
    desc: {
      en: 'Keep business ledgers synced to Firebase while storing sensitive quick memos offline on device.',
      bn: 'ব্যবসার মূল হিসাব ক্লাউডে আর আপনার একান্ত ব্যক্তিগত নোট থাকবে কেবল আপনার ফোনে।',
    },
    image: featureTeamImg,
  },
  {
    id: 'card-portal',
    articleId: 'release-2-27-21',
    accent: 'from-[#1E293B] to-[#002764]',
    tag: { en: 'ADMIN EDITORIAL', bn: 'অ্যাডমিন কন্ট্রোল' },
    title: { en: 'Newspaper Posts & Branded Video', bn: 'নিউজপেপার আর্টিকেল ও ভিডিও' },
    metric: { en: 'EN + বাংলা Dual', bn: 'ইংরেজি ও বাংলা' },
    desc: {
      en: 'Write rich bilingual notices with bold highlights and embed tutorial reels in between paragraphs.',
      bn: 'অ্যাডমিন অ্যাপ থেকেই বোল্ড টেক্সট ও মাঝখানে ভিডিওসহ দীর্ঘ নিউজ আর্টিকেল প্রকাশ করুন।',
    },
    image: heroRetailImg,
  },
];

const PHONE_SCREENS = [
  {
    id: 'dash',
    label: { en: 'Daily Command', bn: 'মূল ড্যাশবোর্ড' },
    badge: 'v2.27.21',
    headline: { en: 'Today Cash & Sales', bn: 'আজকের মোট বিক্রি' },
    amount: '৳ 84,650',
    subMetric: { en: '+18.4% vs yesterday · 42 invoices', bn: 'গতকালের চেয়ে +১৮.৪% · ৪২টি মেমো' },
    rows: [
      { title: { en: 'Cash Counter #1', bn: 'ক্যাশ কাউন্টার ১' }, value: '৳ 52,400' },
      { title: { en: 'Mobile Banking / bKash', bn: 'বিকাশ ও নগদ' }, value: '৳ 21,950' },
      { title: { en: 'Credit Cleared Today', bn: 'আজকের বাকি আদায়' }, value: '৳ 10,300' },
    ],
  },
  {
    id: 'notif',
    label: { en: 'Push Notice', bn: 'পুশ নোটিশ' },
    badge: 'FCM',
    headline: { en: 'New Task Alert', bn: 'জরুরি নির্দেশনা' },
    amount: 'Admin → User',
    subMetric: { en: 'Delivered even when app closed', bn: 'অ্যাপ বন্ধ অবস্থায়ও পৌঁছেছে' },
    rows: [
      { title: { en: 'Headline', bn: 'শিরোনাম' }, value: 'April Audit Ready' },
      { title: { en: 'Learn more ›', bn: 'বিস্তারিত দেখুন ›' }, value: 'Opens Stock View' },
      { title: { en: 'Channel Status', bn: 'চ্যানেল স্ট্যাটাস' }, value: 'High Priority' },
    ],
  },
  {
    id: 'notes',
    label: { en: 'My Notes', bn: 'আমার নোটস' },
    badge: 'LOCAL',
    headline: { en: 'Offline Quick Memos', bn: 'অফলাইন শপ নোট' },
    amount: '100% Private',
    subMetric: { en: 'Stored locally · Zero network sync', bn: 'ফোনের ভেতরেই সুরক্ষিত · অফলাইন' },
    rows: [
      { title: { en: 'Supplier Call @ 5 PM', bn: 'বিকেল ৫টায় সাপ্লায়ার কল' }, value: 'Pinned' },
      { title: { en: 'Packing Tape Restock', bn: 'প্যাকিং টেপ অর্ডার' }, value: 'Ready' },
      { title: { en: 'Night Shift Key Code', bn: 'নাইট শিফট হিসাব' }, value: 'Private' },
    ],
  },
];

function BcBrandLockup({
  lang,
  onClick,
  compact = false,
}: {
  lang: Lang;
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none cursor-pointer"
      aria-label="Business Controller Home"
    >
      <div className={`${compact ? 'w-9 h-7' : 'w-11 h-8'} flex items-center justify-center shrink-0`}>
        <img
          src="/icons/bc-icon-512.png"
          alt="BC"
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>
      <span className={`${compact ? 'h-6' : 'h-7'} w-[2px] bg-[#002764] shrink-0`} aria-hidden="true" />
      <span
        className={`font-display font-bold tracking-tight text-[#002764] leading-none group-hover:opacity-85 transition-opacity whitespace-nowrap ${
          compact ? 'text-[17px]' : 'text-[18px] sm:text-[20px]'
        }`}
      >
        Business Controller
      </span>
    </button>
  );
}

export default function WebsiteDemoStudio({
  onDownloadUserHtml,
  onOpenUserLivePreview,
}: WebsiteDemoStudioProps) {
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [lang, setLang] = useState<Lang>('en');
  const [pageMode, setPageMode] = useState<PageMode>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);

  const [heroIdx, setHeroIdx] = useState<number>(0);
  const [coverflowIdx, setCoverflowIdx] = useState<number>(1);
  const [phoneIdx, setPhoneIdx] = useState<number>(0);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [supportOpen, setSupportOpen] = useState<boolean>(false);
  const [apkModalOpen, setApkModalOpen] = useState<boolean>(false);
  const [legalModalTitle, setLegalModalTitle] = useState<string>('');

  const [videoPlatform, setVideoPlatform] = useState<VideoPlatform>('youtube');
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [openFooterSection, setOpenFooterSection] = useState<string | null>('company');

  const [supportName, setSupportName] = useState('');
  const [supportContact, setSupportContact] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [supportSent, setSupportSent] = useState(false);
  const [demoScroll, setDemoScroll] = useState<{ showTop: boolean; expandTop: boolean }>({
    showTop: false,
    expandTop: false,
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const phoneShowcaseRef = useRef<HTMLDivElement>(null);
  const coverflowRef = useRef<HTMLDivElement>(null);

  const currentArticle = ARTICLES.find((a) => a.id === selectedArticleId) ?? ARTICLES[0];

  useEffect(() => {
    setVideoPlatform(currentArticle.defaultPlatform);
    setVideoPlaying(false);
  }, [currentArticle.id, currentArticle.defaultPlatform]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const showTop = y > 160;
      const expandTop = y > 340;
      setDemoScroll((prev) =>
        prev.showTop === showTop && prev.expandTop === expandTop ? prev : { showTop, expandTop }
      );
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Smooth auto-slide on Hero Carousel while on home view
  useEffect(() => {
    if (pageMode !== 'home') return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [pageMode]);

  const scrollPreviewTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setPageMode('article');
    setDrawerOpen(false);
    scrollPreviewTop();
  };

  const jumpToSection = (section: 'top' | 'coverflow' | 'apk' | 'articles') => {
    setDrawerOpen(false);
    if (section === 'articles') {
      openArticle(ARTICLES[0].id);
      return;
    }
    if (pageMode !== 'home') {
      setPageMode('home');
      setTimeout(() => {
        if (section === 'coverflow') coverflowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        else if (section === 'apk') phoneShowcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        else scrollPreviewTop();
      }, 90);
      return;
    }
    if (section === 'coverflow') coverflowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (section === 'apk') phoneShowcaseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else scrollPreviewTop();
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName.trim() || !supportContact.trim() || !supportMsg.trim()) return;
    setSupportSent(true);
    setTimeout(() => {
      setSupportSent(false);
      setSupportName('');
      setSupportContact('');
      setSupportMsg('');
      setSupportOpen(false);
    }, 1800);
  };

  const isCompactLayout = viewportMode === 'mobile';
  const isTabletLayout = viewportMode === 'tablet';

  const containerWidthClass =
    viewportMode === 'mobile'
      ? 'max-w-[392px] mx-auto border-x border-y border-slate-300 rounded-[28px] shadow-2xl my-2'
      : viewportMode === 'tablet'
        ? 'max-w-[768px] mx-auto border-x border-y border-slate-300 rounded-2xl shadow-xl my-2'
        : 'w-full border border-slate-200 rounded-2xl shadow-sm';

  const quickActions = [
    {
      id: 'qa-notices',
      icon: BookOpen,
      en: 'News & Notices',
      bn: 'খবর ও নোটিশ',
      onClick: () => openArticle('release-2-27-21'),
    },
    {
      id: 'qa-closing',
      icon: TrendingUp,
      en: 'Sales & Ledger',
      bn: 'বিক্রি ও হিসাব',
      onClick: () => openArticle('inventory-ledger-guide'),
    },
    {
      id: 'qa-video',
      icon: PlayCircle,
      en: 'Video Guides',
      bn: 'ভিডিও গাইড',
      onClick: () => {
        openArticle('release-2-27-21');
        setTimeout(() => setVideoPlaying(true), 220);
      },
    },
    {
      id: 'qa-backup',
      icon: CloudCheck,
      en: 'Cloud Sync',
      bn: 'ক্লাউড সিঙ্ক',
      onClick: () => openArticle('cloud-security-backup'),
    },
    {
      id: 'qa-apk',
      icon: Download,
      en: 'APK v2.27.21',
      bn: 'অ্যাপ ডাউনলোড',
      onClick: () => setApkModalOpen(true),
    },
  ];

  const footerGroups = [
    {
      id: 'company',
      title: lang === 'en' ? 'Company · Adyan' : 'প্রতিষ্ঠান · আদ্যান (Adyan)',
      items: [
        { label: lang === 'en' ? 'About Business Controller' : 'বিজনেস কন্ট্রোলার সম্পর্কে', action: () => openArticle('release-2-27-21') },
        { label: lang === 'en' ? 'Smart Retail Mission' : 'আমাদের লক্ষ্য ও সেবা', action: () => openArticle('inventory-ledger-guide') },
        { label: lang === 'en' ? 'Verified Cloud Architecture' : 'ক্লাউড ডেটাবেস সুরক্ষা', action: () => openArticle('cloud-security-backup') },
      ],
    },
    {
      id: 'guides',
      title: lang === 'en' ? 'User & Video Guides' : 'ইউজার ও ভিডিও গাইড',
      items: [
        { label: lang === 'en' ? 'Closed-App Push Notifications' : 'অ্যাপ বন্ধ থাকলেও পুশ অ্যালার্ট', action: () => openArticle('release-2-27-21') },
        { label: lang === 'en' ? '5-Minute Evening Closing' : 'দিনশেষে ক্যাশ মেলানোর নিয়ম', action: () => openArticle('inventory-ledger-guide') },
        { label: lang === 'en' ? 'Device Migration & Restore' : 'নতুন ফোনে ব্যাকআপ রিস্টোর', action: () => openArticle('cloud-security-backup') },
      ],
    },
    {
      id: 'quicklinks',
      title: lang === 'en' ? 'App & Releases' : 'অ্যাপ ও ডাউনলোড',
      items: [
        { label: lang === 'en' ? 'Android APK Release v2.27.21' : 'অ্যান্ড্রয়েড এপিকে v2.27.21', action: () => setApkModalOpen(true) },
        { label: lang === 'en' ? 'Open Interactive User Preview' : 'সরাসরি অ্যাপ প্রিভিউ দেখুন', action: () => onOpenUserLivePreview?.() },
        { label: lang === 'en' ? 'Download User App HTML' : 'ইউজার এইচটিএমএল ডাউনলোড', action: () => onDownloadUserHtml?.() },
      ],
    },
    {
      id: 'socials',
      title: lang === 'en' ? 'Support & Community' : 'সহায়তা ও যোগাযোগ',
      items: [
        { label: lang === 'en' ? 'Message Support Desk' : 'সাপোর্ট টিমকে বার্তা পাঠান', action: () => setSupportOpen(true) },
        { label: lang === 'en' ? 'Video Academy Channels' : 'ইউটিউব ও টিকটক গাইড', action: () => openArticle('release-2-27-21') },
        { label: lang === 'en' ? 'Dhaka HQ · Business Support' : 'ঢাকা অফিস · বিজনেস হেল্পলাইন', action: () => setSupportOpen(true) },
      ],
    },
  ];

  const slide = HERO_SLIDES[heroIdx];

  return (
    <div className="space-y-4">
      {/* Studio Demo Switcher Toolbar (Outside Simulated Website Frame) */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
            Interactive Demo Preview
          </span>
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setPageMode('home')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                pageMode === 'home' ? 'bg-[#002764] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Website Home</span>
            </button>
            <button
              type="button"
              onClick={() => setPageMode('article')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                pageMode === 'article' ? 'bg-[#002764] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Newspaper Article + Video</span>
            </button>
          </div>
        </div>

        {/* Device Responsive Tester */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewportMode === 'mobile' ? 'bg-white text-[#002764] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Phone</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('tablet')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewportMode === 'tablet' ? 'bg-white text-[#002764] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewportMode === 'desktop' ? 'bg-white text-[#002764] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>
      </div>

      {/* Simulated Responsive Website Viewport */}
      <div
        ref={scrollContainerRef}
        className={`relative bg-[#F8FAFC] text-slate-900 overflow-x-clip transition-all duration-300 ${containerWidthClass} ${
          lang === 'bn' ? 'font-bengali' : ''
        }`}
      >
        {/* ======================== WEBSITE HEADER (IDENTICAL EN & বাং, ALWAYS PINNED) ======================== */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto h-16 sm:h-[72px] flex items-center justify-between gap-3">
            {/* Left: [BC Logo] | Business Controller */}
            <BcBrandLockup
              lang={lang}
              compact={isCompactLayout}
              onClick={() => jumpToSection('top')}
            />

            {/* Center: Desktop Nav Links (only visible when Desktop mode is active on wide viewports) */}
            {!isCompactLayout && !isTabletLayout && (
              <nav className="hidden lg:flex items-center gap-7" aria-label="Website Navigation">
                <button
                  type="button"
                  onClick={() => jumpToSection('top')}
                  className={`text-sm font-semibold transition-colors cursor-pointer ${
                    pageMode === 'home' ? 'text-[#002764]' : 'text-slate-600 hover:text-[#002764]'
                  }`}
                >
                  {lang === 'en' ? 'Home' : 'হোম'}
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection('coverflow')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Highlights' : 'মূল সুবিধা'}
                </button>
                <button
                  type="button"
                  onClick={() => openArticle('release-2-27-21')}
                  className={`text-sm font-semibold transition-colors cursor-pointer ${
                    pageMode === 'article' ? 'text-[#002764]' : 'text-slate-600 hover:text-[#002764]'
                  }`}
                >
                  {lang === 'en' ? 'News & Guides' : 'খবর ও গাইড'}
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSection('apk')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Download App' : 'অ্যাপ ডাউনলোড'}
                </button>
                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="text-sm font-semibold text-slate-600 hover:text-[#002764] transition-colors cursor-pointer"
                >
                  {lang === 'en' ? 'Support' : 'সহায়তা'}
                </button>
              </nav>
            )}

            {/* Right: [EN / বাং] Box Button + Three-Line Navy Hamburger Menu */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
                aria-label="Toggle Website Language"
                className="min-w-[46px] h-8 px-2.5 inline-flex items-center justify-center rounded-[7px] border-[1.75px] border-[#002764] bg-white text-[14px] font-extrabold text-slate-950 hover:bg-[#002764]/5 active:scale-95 transition-all cursor-pointer"
              >
                {lang === 'en' ? 'EN' : 'বাং'}
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open Navigation Drawer"
                className="p-1.5 rounded-lg hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
              >
                <div className="w-7 flex flex-col gap-[5px]">
                  <span className="block h-[2.5px] w-full bg-[#002764] rounded-full" />
                  <span className="block h-[2.5px] w-full bg-[#002764] rounded-full" />
                  <span className="block h-[2.5px] w-full bg-[#002764] rounded-full" />
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* ======================== MAIN PAGE CONTENT ======================== */}
        <AnimatePresence mode="wait">
          {pageMode === 'home' ? (
            <motion.div
              key={`home-${lang}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="pb-16"
            >
              {/* Subtle Welcome Statement + Quick Action Tile Strip (Cirkle-inspired smoothness) */}
              <section className="bg-gradient-to-b from-white via-[#F4F8FF] to-[#F8FAFC] pt-7 pb-6 px-4 sm:px-6 border-b border-slate-200/70">
                <div className="max-w-6xl mx-auto space-y-6">
                  <div className="text-center max-w-2xl mx-auto space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0284C7]">
                      {lang === 'en'
                        ? 'BUSINESS CONTROLLER · OFFICIAL PORTAL'
                        : 'বিজনেস কন্ট্রোলার · অফিসিয়াল ওয়েবসাইট'}
                    </p>
                    <h2
                      className={`font-display font-extrabold tracking-tight text-[#0A192F] text-balance ${
                        isCompactLayout
                          ? 'text-[26px] leading-[1.18]'
                          : 'text-[30px] sm:text-[38px] md:text-[42px] leading-[1.12]'
                      }`}
                    >
                      {lang === 'en'
                        ? 'Complete Control Over Your Daily Shop, Stock & Cash.'
                        : 'দোকানের প্রতিদিনের বিক্রি, স্টক ও ক্যাশের সম্পূর্ণ নিয়ন্ত্রণ এক জায়গায়।'}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {lang === 'en'
                        ? 'Built by Adyan — fast mobile ledger, closed-app push notifications, and verified cloud security.'
                        : 'আদ্যান (Adyan) নির্মিত স্মার্ট অ্যাকাউন্টিং, তাৎক্ষণিক অ্যালার্ট ও নির্ভরযোগ্য ক্লাউড নিরাপত্তা।'}
                    </p>
                  </div>

                  {/* Quick-Action Single-Row Tab Strip */}
                  <div
                    className={
                      isCompactLayout
                        ? 'flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2 pb-0.5'
                        : 'grid grid-cols-5 gap-3'
                    }
                  >
                    {quickActions.map((qa, i) => {
                      const Icon = qa.icon;
                      return (
                        <motion.button
                          key={qa.id}
                          type="button"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04, duration: 0.28 }}
                          whileHover={{ y: -3, scale: 1.02 }}
                          whileTap={{ scale: 0.93 }}
                          onClick={qa.onClick}
                          className={`group flex flex-col items-center justify-center gap-2 p-2.5 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-[#002764]/40 hover:shadow-md transition-colors cursor-pointer ${
                            isCompactLayout ? 'min-w-[80px] flex-1 snap-start' : ''
                          }`}
                        >
                          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#EEF4FF] text-[#002764] group-hover:bg-[#002764] group-hover:text-white flex items-center justify-center transition-colors">
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <span className="text-[11px] sm:text-xs font-semibold text-slate-800 text-center leading-tight line-clamp-2">
                            {lang === 'en' ? qa.en : qa.bn}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Smooth Sliding Hero Banner Carousel */}
              <section className="px-4 sm:px-6 pt-5">
                <div className="max-w-6xl mx-auto">
                  <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-lg">
                    <div
                      className={`relative w-full bg-white ${
                        isCompactLayout ? 'h-[235px]' : isTabletLayout ? 'h-[330px]' : 'h-[400px]'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${slide.id}-${lang}`}
                          initial={{ opacity: 0.35, x: 32 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0.35, x: -32 }}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-0 bg-white flex items-center justify-center"
                        >
                          <img
                            src={slide.image}
                            alt={slide.title[lang]}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain bg-white opacity-100"
                          />
                        </motion.div>
                      </AnimatePresence>

                      {/* Carousel Nav Arrows */}
                      {!isCompactLayout && (
                        <>
                          <button
                            type="button"
                            onClick={() => setHeroIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                            aria-label="Previous Slide"
                            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setHeroIdx((p) => (p + 1) % HERO_SLIDES.length)}
                            aria-label="Next Slide"
                            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>

                    <div className="bg-white px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                          {slide.kicker[lang]}
                        </p>
                        <h3 className="font-display font-extrabold text-[#0A192F] text-base sm:text-xl leading-snug">
                          {slide.title[lang]}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => openArticle(slide.articleId)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#002764] text-white text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
                      >
                        <span>{slide.cta[lang]}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Pagination Indicators */}
                    <div className="bg-white py-3 px-4 flex items-center justify-center gap-2 border-t border-slate-100">
                      {HERO_SLIDES.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === heroIdx ? 'w-8 bg-[#002764]' : 'w-2 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* ======================== 3D COVERFLOW / FAN CARD CAROUSEL ======================== */}
              <section ref={coverflowRef} className="px-4 sm:px-6 pt-12">
                <div className="max-w-6xl mx-auto">
                  <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0284C7]">
                        {lang === 'en' ? 'EDITORIAL STORIES & MODULES' : 'নির্বাচিত আর্টিকেল ও ফিচার'}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight mt-1">
                        {lang === 'en' ? 'Explore What Drives Business Controller' : 'ব্যবসা নিয়ন্ত্রণের আধুনিক ফিচারসমূহ'}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCoverflowIdx((p) => (p - 1 + FEATURE_CARDS.length) % FEATURE_CARDS.length)}
                        className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-[#002764] cursor-pointer"
                        aria-label="Previous Feature Card"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverflowIdx((p) => (p + 1) % FEATURE_CARDS.length)}
                        className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-[#002764] cursor-pointer"
                        aria-label="Next Feature Card"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 3D Fan Deck Stage */}
                  <div className="relative h-[370px] sm:h-[395px] flex items-center justify-center overflow-hidden [perspective:1200px]">
                    {FEATURE_CARDS.map((card, idx) => {
                      const total = FEATURE_CARDS.length;
                      let offset = idx - coverflowIdx;
                      if (offset > total / 2) offset -= total;
                      if (offset < -total / 2) offset += total;

                      const isCenter = offset === 0;
                      const isAdjacent = Math.abs(offset) === 1;
                      const translateX = offset * (isCompactLayout ? 105 : isTabletLayout ? 185 : 238);
                      const scale = isCenter ? 1 : isAdjacent ? 0.87 : 0.74;
                      const rotateY = offset * -11;
                      const opacity = isCenter ? 1 : isAdjacent ? 0.65 : 0.34;
                      const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;

                      return (
                        <motion.div
                          key={card.id}
                          onClick={() => {
                            if (isCenter) openArticle(card.articleId);
                            else setCoverflowIdx(idx);
                          }}
                          animate={{
                            x: translateX,
                            scale,
                            rotateY,
                            opacity,
                          }}
                          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                          style={{ zIndex }}
                          className={`absolute ${
                            isCompactLayout ? 'w-[255px]' : 'w-[295px] sm:w-[320px]'
                          } rounded-3xl overflow-hidden bg-white border ${
                            isCenter ? 'border-[#002764]/25 shadow-2xl' : 'border-slate-200 shadow-lg'
                          } cursor-pointer select-none`}
                        >
                          <div className="h-44 relative overflow-hidden bg-white border-b border-slate-100">
                            <img
                              src={card.image}
                              alt={card.title[lang]}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain bg-white opacity-100"
                            />
                          </div>

                          <div className="p-5 space-y-2.5 bg-white">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                              {card.tag[lang]} · {card.metric[lang]}
                            </p>
                            <h4 className="font-display text-lg font-bold text-[#0A192F] leading-snug">
                              {card.title[lang]}
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {card.desc[lang]}
                            </p>
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#002764]">
                              <span>{lang === 'en' ? 'Read Full Article' : 'পুরো আর্টিকেল পড়ুন'}</span>
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* ======================== LATEST NEWSPAPER ARTICLES LIST PREVIEW ======================== */}
              <section className="px-4 sm:px-6 pt-10">
                <div className="max-w-6xl mx-auto">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0A192F]">
                      {lang === 'en' ? 'Official Notices & Editorial Guides' : 'সাম্প্রতিক নির্দেশনা ও সংবাদ'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => openArticle('release-2-27-21')}
                      className="text-xs font-bold text-[#002764] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'Open Newspaper Reader' : 'নিউজপেপার ভিউ খুলুন'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div
                    className={`grid gap-5 ${
                      isCompactLayout ? 'grid-cols-1' : isTabletLayout ? 'grid-cols-2' : 'grid-cols-3'
                    }`}
                  >
                    {ARTICLES.map((art) => (
                      <article
                        key={art.id}
                        onClick={() => openArticle(art.id)}
                        className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#002764]/40 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="aspect-video overflow-hidden bg-slate-100">
                            <img
                              src={art.image}
                              alt={art.headline[lang]}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                          <div className="p-5 space-y-2.5">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              {art.category[lang]} · {art.date[lang]}
                            </p>
                            <h4 className="font-display text-[17px] font-bold text-[#0A192F] leading-snug group-hover:text-[#002764] transition-colors">
                              {art.headline[lang]}
                            </h4>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {art.subheadline[lang]}
                            </p>
                          </div>
                        </div>
                        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#002764]">
                          <span className="inline-flex items-center gap-1.5">
                            <Video className="w-3.5 h-3.5 text-[#0284C7]" />
                            {lang === 'en' ? 'Includes Video Guide' : 'ভেতরে ভিডিও যুক্ত'}
                          </span>
                          <span>{art.readTime[lang]} →</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>

              {/* ======================== 3D PHONE MOCKUP APP SHOWCASE ======================== */}
              <section ref={phoneShowcaseRef} className="px-4 sm:px-6 pt-14">
                <div className="max-w-6xl mx-auto rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 text-center space-y-7 shadow-sm">
                  <div className="max-w-2xl mx-auto space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A192F] tracking-tight">
                      {lang === 'en'
                        ? 'Experience the Power of Business Controller App'
                        : 'হাতের মুঠোয় বিজনেস কন্ট্রোলার মোবাইল অ্যাপ'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {lang === 'en'
                        ? 'Tap any screen below to inspect real daily command modules, closed-app push cards, and private notes.'
                        : 'নিচের যেকোনো ফোনের স্ক্রিনে ট্যাপ করে ড্যাশবোর্ড, নোটিফিকেশন ও অফলাইন নোটস যাচাই করুন।'}
                    </p>
                  </div>

                  {/* Interactive 3-Phone Layered Mockup Gallery */}
                  <div className="relative h-[320px] sm:h-[360px] flex items-center justify-center overflow-hidden">
                    {PHONE_SCREENS.map((scr, idx) => {
                      const total = PHONE_SCREENS.length;
                      let offset = idx - phoneIdx;
                      if (offset > total / 2) offset -= total;
                      if (offset < -total / 2) offset += total;
                      const isCenter = offset === 0;
                      const translateX = offset * (isCompactLayout ? 102 : 165);
                      const scale = isCenter ? 1 : 0.84;

                      return (
                        <motion.div
                          key={scr.id}
                          onClick={() => setPhoneIdx(idx)}
                          animate={{ x: translateX, scale, opacity: isCenter ? 1 : 0.8 }}
                          transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                          style={{ zIndex: isCenter ? 30 : 20 }}
                          className={`absolute w-[185px] sm:w-[210px] rounded-[28px] border-[6px] border-[#0F172A] bg-white shadow-2xl overflow-hidden text-left cursor-pointer ${
                            isCenter ? 'ring-2 ring-[#0284C7]/40' : ''
                          }`}
                        >
                          {/* Top Phone Notch */}
                          <div className="h-5 bg-[#0F172A] flex items-center justify-center">
                            <span className="w-12 h-1.5 rounded-full bg-slate-700" />
                          </div>

                          {/* App Inside Mockup */}
                          <div className="p-3.5 space-y-3 bg-[#F8FAFC] min-h-[260px]">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-[#002764] uppercase tracking-wider">
                                {scr.label[lang]}
                              </span>
                              <span className="text-[9px] font-mono font-bold text-[#0284C7]">{scr.badge}</span>
                            </div>

                            <div className="rounded-xl bg-[#002764] text-white p-3 space-y-1">
                              <p className="text-[10px] text-cyan-200">{scr.headline[lang]}</p>
                              <p className="font-display text-lg font-extrabold leading-tight tabular-nums">
                                {scr.amount}
                              </p>
                              <p className="text-[9.5px] text-slate-300 leading-snug">{scr.subMetric[lang]}</p>
                            </div>

                            <div className="space-y-1.5">
                              {scr.rows.map((row) => (
                                <div
                                  key={row.value}
                                  className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-2.5 py-2"
                                >
                                  <span className="text-[10px] text-slate-600 truncate pr-2">
                                    {row.title[lang]}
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

                  {/* Action Buttons Below Mockup */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 max-w-xl mx-auto gap-3 pt-1">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setApkModalOpen(true)}
                      className="relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#002764] text-white text-xs sm:text-sm font-bold hover:bg-[#0A3A86] shadow-md cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent bc-shimmer-sweep"
                      />
                      <Download className="w-4 h-4 relative z-10" />
                      <span className="relative z-10">
                        {lang === 'en' ? 'Download Android APK (v2.27.21)' : 'অ্যান্ড্রয়েড এপিকে ডাউনলোড (v2.27.21)'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onOpenUserLivePreview?.()}
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl border-[1.75px] border-[#002764]/40 bg-[#F8FAFC] text-slate-900 text-xs sm:text-sm font-bold hover:bg-white cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 text-[#002764]" />
                      <span>{lang === 'en' ? 'Try Interactive App UI' : 'সরাসরি অ্যাপ ব্যবহার করে দেখুন'}</span>
                    </motion.button>
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            /* ======================== NEWSPAPER ARTICLE + MID-TEXT BRANDED VIDEO READER ======================== */
            <motion.div
              key={`article-${currentArticle.id}-${lang}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="bg-white pb-16"
            >
              {/* Clean Story Switcher Ribbon */}
              <div className="bg-[#F4F8FF] border-b border-slate-200 px-4 sm:px-6 py-3">
                <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => jumpToSection('top')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#002764] hover:underline cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Back to Website Home' : 'মূল পাতায় ফিরে যান'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {ARTICLES.map((art, i) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setSelectedArticleId(art.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          art.id === currentArticle.id
                            ? 'bg-[#002764] text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-[#002764]'
                        }`}
                      >
                        {lang === 'en' ? `Story 0${i + 1}` : `খবর ০${i + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <article className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
                {/* Full-Width Clean Editorial Cover Image */}
                <figure className="space-y-2">
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                    <img
                      src={currentArticle.image}
                      alt={currentArticle.headline[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="text-xs text-slate-500 italic">
                    {currentArticle.coverCaption[lang]}
                  </figcaption>
                </figure>

                {/* Newspaper Headline + Unboxed Metadata */}
                <header className="space-y-3 border-b border-slate-200 pb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0284C7]">
                    {currentArticle.category[lang]} · {currentArticle.date[lang]} · {currentArticle.readTime[lang]}
                  </p>
                  <h1
                    className={`font-display font-extrabold text-[#0A192F] tracking-tight ${
                      isCompactLayout
                        ? 'text-[26px] leading-[1.22]'
                        : 'text-[30px] sm:text-[36px] leading-[1.18]'
                    }`}
                  >
                    {currentArticle.headline[lang]}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {currentArticle.subheadline[lang]}
                  </p>
                </header>

                {/* Editorial Paragraphs 1 & 2 (With Selectable Bold Text Highlights) */}
                <div className="space-y-5 max-w-2xl">
                  {currentArticle.paragraphsBeforeVideo[lang].map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15.5px] sm:text-[16.5px] leading-[1.82] text-slate-700"
                    >
                      {para.map((seg, sIdx) =>
                        seg.bold ? (
                          <strong key={sIdx} className="font-bold text-slate-950">
                            {seg.text}
                          </strong>
                        ) : (
                          <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                        )
                      )}
                    </p>
                  ))}
                </div>

                {/* ======================== MID-ARTICLE BRANDED VIDEO EMBED ======================== */}
                <div className="my-7 rounded-2xl p-[3px] bg-gradient-to-br from-[#002764] via-[#0F4C9E] to-[#06B6D4] shadow-xl">
                  <div className="rounded-[13px] bg-[#06142B] text-white overflow-hidden">
                    {/* Video Frame Brand Header + Platform Demo Selector */}
                    <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#041024]">
                      <div className="flex items-center gap-2">
                        <img src="/icons/bc-icon-512.png" alt="BC" className="w-6 h-5 object-contain brightness-0 invert" />
                        <span className="text-xs font-bold tracking-tight text-white">
                          {lang === 'en' ? 'BC Video Player' : 'বিজনেস কন্ট্রোলার ভিডিও ফ্রেম'}
                        </span>
                      </div>

                      {/* Switch Platform Preview to Demonstrate Multi-Platform Support */}
                      <div className="flex flex-wrap items-center gap-1">
                        {(['youtube', 'tiktok', 'facebook', 'instagram', 'mp4'] as VideoPlatform[]).map((plat) => (
                          <button
                            key={plat}
                            type="button"
                            onClick={() => {
                              setVideoPlatform(plat);
                              setVideoPlaying(false);
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                              videoPlatform === plat
                                ? 'bg-cyan-400 text-[#041024]'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20'
                            }`}
                          >
                            {plat}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Adaptive Aspect Container (16:9 for YouTube/FB/MP4, Vertical centered 9:16 for TikTok/Instagram) */}
                    <div className="p-3 sm:p-4 flex flex-col items-center justify-center bg-[#020A18]">
                      <div
                        className={`relative overflow-hidden rounded-xl border border-cyan-400/25 bg-[#0A1D3D] ${
                          videoPlatform === 'tiktok' || videoPlatform === 'instagram'
                            ? 'w-[220px] sm:w-[250px] aspect-[9/14]'
                            : 'w-full aspect-video'
                        }`}
                      >
                        {videoPlatform === 'mp4' && videoPlaying ? (
                          <video
                            src="/assets/aistudio/VN20261219_032516_f8700271.mp4"
                            controls
                            autoPlay
                            className="w-full h-full object-contain bg-white"
                          />
                        ) : (
                          <>
                            <img
                              src={currentArticle.image}
                              alt={currentArticle.videoTitle[lang]}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain bg-white opacity-100"
                            />

                            {/* Interactive Play / Pause Center Control */}
                            <button
                              type="button"
                              onClick={() => setVideoPlaying((p) => !p)}
                              aria-label={videoPlaying ? 'Pause Video Demo' : 'Play Video Demo'}
                              className="absolute inset-0 flex flex-col items-center justify-center gap-2 group cursor-pointer"
                            >
                              <span className="w-14 h-14 rounded-full bg-white text-[#002764] shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                {videoPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                              </span>
                              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-200 bg-[#041024]/80 px-2.5 py-1 rounded">
                                {videoPlaying
                                  ? lang === 'en'
                                    ? `Playing ${videoPlatform.toUpperCase()} Embed...`
                                    : `${videoPlatform.toUpperCase()} ভিডিও চলছে...`
                                  : `${videoPlatform.toUpperCase()} · ${currentArticle.videoDuration}`}
                              </span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-2.5 bg-[#041024] border-t border-white/10 flex items-center justify-between gap-3">
                      <p className="text-xs font-medium text-slate-200 truncate">
                        {currentArticle.videoTitle[lang]}
                      </p>
                      <span className="text-[11px] font-mono text-cyan-300 shrink-0 tabular-nums">
                        {currentArticle.videoDuration}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Editorial Paragraphs 3 & 4 Below Video */}
                <div className="space-y-5 max-w-2xl">
                  {currentArticle.paragraphsAfterVideo[lang].map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15.5px] sm:text-[16.5px] leading-[1.82] text-slate-700"
                    >
                      {para.map((seg, sIdx) =>
                        seg.bold ? (
                          <strong key={sIdx} className="font-bold text-slate-950">
                            {seg.text}
                          </strong>
                        ) : (
                          <React.Fragment key={sIdx}>{seg.text}</React.Fragment>
                        )
                      )}
                    </p>
                  ))}
                </div>

                {/* Clean Hairline Key Takeaways (No thick left accent border) */}
                <div className="max-w-2xl border-y border-slate-200 py-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#002764]">
                    {lang === 'en' ? 'KEY HIGHLIGHTS IN THIS RELEASE' : 'এক নজরে মূল বিষয়সমূহ'}
                  </p>
                  <ul className="space-y-2">
                    {currentArticle.takeaways[lang].map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Reader Bottom Action Bar */}
                <div className="max-w-2xl flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToSection('top')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Explore Website Home' : 'হোম পেজে যান'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setApkModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002764] text-white text-xs sm:text-sm font-bold hover:bg-[#0A3A86] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Get App v2.27.21' : 'অ্যাপ ডাউনলোড (v2.27.21)'}</span>
                  </button>
                </div>
              </article>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ======================== ACCORDION WEBSITE FOOTER (CIRKLE-STYLE) ======================== */}
        <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 pt-10 pb-8">
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
              <div className="space-y-3 max-w-sm">
                <BcBrandLockup lang={lang} compact onClick={() => jumpToSection('top')} />
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'en'
                    ? 'Business Controller is engineered by Adyan to simplify daily sales, inventory tracking, customer reminders, and real-time operational notices.'
                    : 'আদ্যান (Adyan) নির্মিত বিজনেস কন্ট্রোলার—প্রতিদিনের বিক্রি, স্টক, বাকি আদায় এবং তাৎক্ষণিক নোটিফিকেশনের সম্পূর্ণ ডিজিটাল সমাধান।'}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setApkModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#002764] text-white text-xs font-bold hover:bg-[#0A3A86] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? 'Android APK v2.27.21' : 'ডাউনলোড এপিকে'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-slate-800 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    <Headphones className="w-3.5 h-3.5 text-[#002764]" />
                    <span>{lang === 'en' ? 'Help Desk' : 'হেল্প ডেস্ক'}</span>
                  </button>
                </div>
              </div>

              {/* Desktop Multi-Column Footer vs Mobile/Tablet Expandable Accordions */}
              {!isCompactLayout && !isTabletLayout ? (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 flex-1 lg:pl-10">
                  {footerGroups.map((group) => (
                    <div key={group.id} className="space-y-3">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#002764]">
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
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200 flex-1">
                  {footerGroups.map((group) => {
                    const isOpen = openFooterSection === group.id;
                    return (
                      <div key={group.id}>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setOpenFooterSection(isOpen ? null : group.id)}
                          className="w-full py-3.5 flex items-center justify-between text-sm font-bold text-[#0A192F] cursor-pointer"
                        >
                          <span>{group.title}</span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          >
                            <ChevronDown className="w-4 h-4 text-[#002764]" />
                          </motion.span>
                        </motion.button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key="demo-footer-acc"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="pb-3.5 space-y-2 pl-1">
                                {group.items.map((item) => (
                                  <motion.button
                                    key={item.label}
                                    type="button"
                                    whileTap={{ scale: 0.96 }}
                                    onClick={item.action}
                                    className="block text-xs text-slate-600 hover:text-[#002764] text-left py-0.5 cursor-pointer"
                                  >
                                    {item.label}
                                  </motion.button>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
              <span>© 2026 Business Controller · Adyan</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setLegalModalTitle(lang === 'en' ? 'Privacy Policy' : 'গোপনীয়তা নীতি')}
                  className="hover:text-[#002764] cursor-pointer"
                >
                  {lang === 'en' ? 'Privacy Policy' : 'প্রাইভেসি পলিসি'}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTitle(lang === 'en' ? 'Terms of Use' : 'ব্যবহারের শর্তাবলী')}
                  className="hover:text-[#002764] cursor-pointer"
                >
                  {lang === 'en' ? 'Terms & Conditions' : 'শর্তাবলী'}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalModalTitle(lang === 'en' ? 'Data Security Policy' : 'ডেটা নিরাপত্তা')}
                  className="hover:text-[#002764] cursor-pointer"
                >
                  {lang === 'en' ? 'Security' : 'নিরাপত্তা'}
                </button>
              </div>
            </div>
          </div>
        </footer>

        {/* ======================== SCROLL-MORPHING BACK-TO-TOP & SUPPORT DOCK ======================== */}
        <div className="sticky bottom-4 z-30 px-4 pointer-events-none flex flex-col items-end gap-2">
          <AnimatePresence>
            {demoScroll.showTop && (
              <motion.button
                key="demo-morph-top"
                layout
                type="button"
                initial={{ opacity: 0, y: 14, scale: 0.84 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.84 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.92 }}
                onClick={scrollPreviewTop}
                aria-label={lang === 'en' ? 'Back to top' : 'উপরে যান'}
                className={`pointer-events-auto h-10 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg text-[#002764] hover:bg-white inline-flex items-center justify-center gap-1.5 cursor-pointer overflow-hidden ${
                  demoScroll.expandTop ? 'px-3.5' : 'w-10 px-0'
                }`}
              >
                <ArrowUp className="w-4 h-4 shrink-0" />
                <AnimatePresence initial={false}>
                  {demoScroll.expandTop && (
                    <motion.span
                      key="demo-top-label"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="text-xs font-extrabold whitespace-nowrap overflow-hidden"
                    >
                      {lang === 'en' ? 'Back to top' : 'উপরে যান'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setSupportOpen(true)}
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#002764] text-white text-xs font-bold shadow-lg hover:bg-[#0A3A86] cursor-pointer"
          >
            <Headphones className="w-4 h-4" />
            <span>{lang === 'en' ? 'Help & Support' : 'সহায়তা'}</span>
          </motion.button>
        </div>

        {/* ======================== HAMBURGER NAVIGATION DRAWER ======================== */}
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
                className="relative z-10 w-[300px] sm:w-[340px] max-w-[90vw] bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between p-5"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <BcBrandLockup lang={lang} compact onClick={() => jumpToSection('top')} />
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close Navigation Drawer"
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <nav className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => jumpToSection('top')}
                      className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Home className="w-4 h-4 text-[#002764]" />
                        {lang === 'en' ? 'Website Home' : 'হোম পেজ'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToSection('coverflow')}
                      className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Layers className="w-4 h-4 text-[#002764]" />
                        {lang === 'en' ? 'Feature Showcase' : 'ফিচার গ্যালারি'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openArticle('release-2-27-21')}
                      className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-3">
                        <FileText className="w-4 h-4 text-[#002764]" />
                        {lang === 'en' ? 'Newspaper Articles & Video' : 'নিউজ আর্টিকেল ও ভিডিও'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToSection('apk')}
                      className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#0A192F] hover:bg-[#EEF4FF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Download className="w-4 h-4 text-[#002764]" />
                        {lang === 'en' ? 'Android APK (v2.27.21)' : 'অ্যান্ড্রয়েড অ্যাপ ডাউনলোড'}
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
                        <MessageSquare className="w-4 h-4 text-[#002764]" />
                        {lang === 'en' ? 'Help & Contact Support' : 'সাপোর্ট ও যোগাযোগ'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </nav>

                  {/* Drawer Language Quick Toggle */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      {lang === 'en' ? 'Display Language' : 'ওয়েবসাইটের ভাষা'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
                      className="px-3 py-1 rounded-md border-[1.5px] border-[#002764] bg-white text-xs font-extrabold text-slate-950 cursor-pointer"
                    >
                      {lang === 'en' ? 'Switch to বাংলা' : 'Switch to EN'}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenUserLivePreview?.();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#002764] text-white text-xs font-bold hover:bg-[#0A3A86] cursor-pointer"
                  >
                    {lang === 'en' ? 'Open User App Preview' : 'ইউজার অ্যাপ প্রিভিউ খুলুন'}
                  </button>
                  <p className="text-[11px] text-center text-slate-500">
                    Business Controller v2.27.21 · Adyan
                  </p>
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
                  <img src="/icons/bc-icon-512.png" alt="BC" className="w-7 h-6 object-contain" />
                  <h4 className="font-display font-bold text-[#0A192F] text-base">
                    {lang === 'en' ? 'Download Business Controller' : 'অ্যাপ ডাউনলোড (v2.27.21)'}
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
                <div className="p-3.5 rounded-xl bg-[#F4F8FF] border border-slate-200 space-y-1">
                  <p className="text-xs font-bold text-[#002764]">
                    {lang === 'en' ? 'Latest Verified Release · v2.27.21 (22721)' : 'সর্বশেষ আপডেট · ভার্সন ২.২৭.২১'}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === 'en'
                      ? 'Includes native Android FCM push alerts, clean white splash transition, Learn more notification actions, and offline My Notes.'
                      : 'রয়েছে অ্যাপ বন্ধ অবস্থায়ও পুশ অ্যালার্ট, শুদ্ধ সাদা স্প্ল্যাশ স্ক্রিন, অ্যাকশন লিংক ও অফলাইন নোটস।'}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setApkModalOpen(false);
                      onDownloadUserHtml?.();
                    }}
                    className="w-full py-3 rounded-xl bg-[#002764] text-white text-xs font-bold hover:bg-[#0A3A86] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Download User App Bundle (.html)' : 'ইউজার অ্যাপ বান্ডেল ডাউনলোড'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setApkModalOpen(false);
                      onOpenUserLivePreview?.();
                    }}
                    className="w-full py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Launch Interactive Preview Tab' : 'সরাসরি অ্যাপ প্রিভিউ খুলুন'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================== SUPPORT CONTACT MODAL ======================== */}
        {supportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h4 className="font-display font-bold text-[#0A192F] text-base inline-flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#002764]" />
                  <span>{lang === 'en' ? 'Adyan Support Desk' : 'আদ্যান (Adyan) সাপোর্ট ডেস্ক'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setSupportOpen(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {supportSent ? (
                <div className="p-6 text-center space-y-2">
                  <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="font-bold text-sm text-[#0A192F]">
                    {lang === 'en' ? 'Support Request Received' : 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {lang === 'en'
                      ? 'Demo confirmation: in production this connects directly to your Admin Support inbox.'
                      : 'ডেমো নিশ্চিতকরণ: মূল ওয়েবসাইটে এটি সরাসরি অ্যাডমিন সাপোর্ট ইনবক্সে জমা হবে।'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="p-5 space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'en' ? 'Your Name / Shop Name' : 'আপনার নাম / দোকানের নাম'}
                    </label>
                    <input
                      type="text"
                      required
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder={lang === 'en' ? 'e.g. Rahim Enterprise' : 'যেমন: রহিম এন্টারপ্রাইজ'}
                      className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#002764]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'en' ? 'Phone or Email' : 'মোবাইল নম্বর বা ইমেইল'}
                    </label>
                    <input
                      type="text"
                      required
                      value={supportContact}
                      onChange={(e) => setSupportContact(e.target.value)}
                      placeholder={lang === 'en' ? '+880 1XXX-XXXXXX' : '+৮৮০ ১XXX-XXXXXX'}
                      className="w-full h-10 px-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#002764]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'en' ? 'How can we help?' : 'আপনার প্রশ্ন বা সমস্যাটি লিখুন'}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={supportMsg}
                      onChange={(e) => setSupportMsg(e.target.value)}
                      placeholder={lang === 'en' ? 'Describe your question...' : 'বিস্তারিত লিখুন...'}
                      className="w-full p-3 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#002764]/20 resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#002764] text-white text-xs font-bold hover:bg-[#0A3A86] cursor-pointer"
                  >
                    {lang === 'en' ? 'Send Message' : 'বার্তা পাঠান'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ======================== LEGAL POLICY PREVIEW MODAL ======================== */}
        {legalModalTitle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h4 className="font-display font-bold text-[#0A192F] text-base inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#002764]" />
                  <span>{legalModalTitle}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setLegalModalTitle('')}
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-3 text-xs text-slate-600 leading-relaxed">
                <p>
                  {lang === 'en'
                    ? 'Business Controller (by Adyan) stores operational shop ledgers strictly inside verified user workspaces on our named Firestore cluster. Direct messages remain isolated 1-to-1, and offline My Notes remain exclusively on your personal device.'
                    : 'আদ্যান (Adyan)-এর বিজনেস কন্ট্রোলার আপনার প্রতিটি দোকানের হিসাব ও তথ্য নির্ধারিত ক্লাউড ডেটাবেসে আলাদা নিরাপত্তা স্তরে সংরক্ষণ করে। প্রাইভেট মেসেজ এবং অফলাইন নোটস সম্পূর্ণ গোপন থাকে।'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {lang === 'en'
                    ? 'In the final live version, you will be able to edit full legal pages directly from the Admin Website Manager.'
                    : 'চূড়ান্ত ওয়েবসাইটে অ্যাডমিন অ্যাপের ভেতর থেকেই এই সব নীতিমালা সম্পাদনা করা যাবে।'}
                </p>
                <button
                  type="button"
                  onClick={() => setLegalModalTitle('')}
                  className="w-full py-2.5 rounded-xl bg-[#002764] text-white text-xs font-bold hover:bg-[#0A3A86] cursor-pointer"
                >
                  {lang === 'en' ? 'Close' : 'বন্ধ করুন'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
