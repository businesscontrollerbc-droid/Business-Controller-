import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp, { type OverlayOptions } from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FONTS_DIR = path.resolve(__dirname, '../server-assets/fonts');

export interface BengaliPosterTheme {
  mood: 'dark-fintech' | 'royal-gold' | 'emerald-clean' | 'crimson-offer' | 'sunrise-warm' | 'ocean-corporate';
  primaryHex: string;
  accentHex: string;
  accent2Hex: string;
  badgeBgHex: string;
  badgeTextHex: string;
  headlineHex: string;
  subheadlineHex: string;
  mutedHex: string;
  ctaBgHex: string;
  ctaTextHex: string;
  overlayTint: 'dark' | 'light';
}

export interface BengaliPosterPlan {
  layout: 'hero-left' | 'glass-showcase' | 'editorial-bold' | 'center-luxury' | 'diagonal-promo';
  fontFamily: 'sans' | 'serif';
  theme: BengaliPosterTheme;
  copy: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    bodyLine: string;
    highlights: string[];
    cta: string;
    footerTag: string;
  };
  logoPlacement: 'top-left' | 'top-right' | 'top-center';
  backgroundPrompt: string;
}

const FONT_PATHS = {
  sansRegular: path.join(FONTS_DIR, 'NotoSansBengali-Regular.ttf'),
  sansBold: path.join(FONTS_DIR, 'NotoSansBengali-Bold.ttf'),
  serifRegular: path.join(FONTS_DIR, 'NotoSerifBengali-Regular.ttf'),
  serifBold: path.join(FONTS_DIR, 'NotoSerifBengali-Bold.ttf'),
};

export const hasBundledBengaliFonts = (): boolean =>
  fs.existsSync(FONT_PATHS.sansBold) && fs.existsSync(FONT_PATHS.sansRegular);

const escapePangoXml = (input: string): string =>
  String(input || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sanitizeHex = (val: unknown, fallback: string): string => {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
};

const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = sanitizeHex(hex, '#0f172a').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgba = (hex: string, alpha: number): string => {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.max(0, Math.min(1, alpha)).toFixed(3);
  return `rgba(${r},${g},${b},${a})`;
};

export const isBengaliScriptPresent = (s: string): boolean => /[\u0980-\u09FF]/.test(s);

export const shouldAttachRefAsLogo = (rawPrompt: string): boolean =>
  /(?:\blogo\b|\bbrand\s*mark\b|\bicon\b|\bemblem\b|লোগো|আইকন|মনোগ্রাম|চিহ্ন)/i.test(rawPrompt);

/**
 * Triggers ONLY for Bengali banners, posters, promos, ads, offers, cards, flyers,
 * thumbnails, social posts, or explicit Bengali-text graphic designs.
 * Leaves plain English image requests and photo edits untouched.
 */
export const shouldUseBengaliPosterEngine = (rawPrompt: string): boolean => {
  const p = String(rawPrompt || '').trim();
  if (!p) return false;
  const hasBn = isBengaliScriptPresent(p);
  const mentionsBanglaLang = /\b(?:bangla|bengali|bn|বাংলা)\b/i.test(p);
  const isDesignIntent =
    /(?:\b(?:poster|banner|promo|promotion|ad|ads|advert|advertisement|flyer|brochure|card|post|cover|thumbnail|offer|discount|sale|campaign|invite|invitation|notice|greeting|wish|eid|pohela|boishakh|quote|graphic|social\s*media|facebook\s*post|instagram\s*post|youtube\s*thumbnail|headline|sub-?headline|capsule|badge|cta|logo)\b|পোস্টার|ব্যানার|বিজ্ঞাপন|প্রোমো|প্রমো|অফার|ছাড়|ছাড়|কার্ড|পোস্ট|থাম্বনেইল|ফ্লায়ার|নোটিশ|শুভেচ্ছা|ঈদ|আমন্ত্রণ|ক্যাপশন|ডিজাইন|লেখা|কোট)/i.test(p);
  const hasQuotedBn = /["'“”‘’][^"'“”‘’]*[\u0980-\u09FF][^"'“”‘’]*["'“”‘’]/.test(p);

  if (hasQuotedBn) return true;
  if (hasBn && isDesignIntent) return true;
  if (hasBn && p.length >= 16) return true; // Short/messy Bengali image-gen request almost always wants Bengali visual/poster
  if (mentionsBanglaLang && isDesignIntent) return true;
  return false;
};

const MOOD_PRESETS: Record<BengaliPosterTheme['mood'], BengaliPosterTheme> = {
  'dark-fintech': {
    mood: 'dark-fintech',
    primaryHex: '#071630',
    accentHex: '#10b981',
    accent2Hex: '#38bdf8',
    badgeBgHex: '#0d2b4e',
    badgeTextHex: '#6ee7b7',
    headlineHex: '#f8fafc',
    subheadlineHex: '#34d399',
    mutedHex: '#cbd5e1',
    ctaBgHex: '#10b981',
    ctaTextHex: '#032016',
    overlayTint: 'dark',
  },
  'emerald-clean': {
    mood: 'emerald-clean',
    primaryHex: '#ffffff',
    accentHex: '#059669',
    accent2Hex: '#0284c7',
    badgeBgHex: '#ecfdf5',
    badgeTextHex: '#047857',
    headlineHex: '#0f172a',
    subheadlineHex: '#059669',
    mutedHex: '#334155',
    ctaBgHex: '#0f172a',
    ctaTextHex: '#ffffff',
    overlayTint: 'light',
  },
  'royal-gold': {
    mood: 'royal-gold',
    primaryHex: '#0b1026',
    accentHex: '#f59e0b',
    accent2Hex: '#fbbf24',
    badgeBgHex: '#251e10',
    badgeTextHex: '#fde68a',
    headlineHex: '#fffbeb',
    subheadlineHex: '#fbbf24',
    mutedHex: '#e2e8f0',
    ctaBgHex: '#f59e0b',
    ctaTextHex: '#1c1202',
    overlayTint: 'dark',
  },
  'crimson-offer': {
    mood: 'crimson-offer',
    primaryHex: '#2a0814',
    accentHex: '#fb7185',
    accent2Hex: '#f59e0b',
    badgeBgHex: '#4c0519',
    badgeTextHex: '#ffe4e6',
    headlineHex: '#ffffff',
    subheadlineHex: '#fda4af',
    mutedHex: '#f1f5f9',
    ctaBgHex: '#f43f5e',
    ctaTextHex: '#ffffff',
    overlayTint: 'dark',
  },
  'sunrise-warm': {
    mood: 'sunrise-warm',
    primaryHex: '#1f1209',
    accentHex: '#fb923c',
    accent2Hex: '#facc15',
    badgeBgHex: '#431407',
    badgeTextHex: '#fed7aa',
    headlineHex: '#fff7ed',
    subheadlineHex: '#fdba74',
    mutedHex: '#e7e5e4',
    ctaBgHex: '#f97316',
    ctaTextHex: '#ffffff',
    overlayTint: 'dark',
  },
  'ocean-corporate': {
    mood: 'ocean-corporate',
    primaryHex: '#081b33',
    accentHex: '#38bdf8',
    accent2Hex: '#818cf8',
    badgeBgHex: '#0c2d54',
    badgeTextHex: '#bae6fd',
    headlineHex: '#f8fafc',
    subheadlineHex: '#38bdf8',
    mutedHex: '#cbd5e1',
    ctaBgHex: '#0ea5e9',
    ctaTextHex: '#031526',
    overlayTint: 'dark',
  },
};

export const BENGALI_POSTER_DIRECTOR_SYSTEM_PROMPT = `You are an elite Brand Creative Director & Senior Bengali Ad Copywriter at a top agency (like Ogilvy / Leo Burnett).
Your task: convert ANY user request (even short or messy Bengali, Banglish, or English) + optional ATTACHED PRODUCT IMAGE into ONE ultra-sleek, commercial agency Bengali poster plan AND a studio-grade background prompt.

CRITICAL PRODUCT & COPY RULES:
1. ATTACHED PRODUCT / SUBJECT INSPECTION:
   - If an image is attached (and is a product, tool, item, food, device, bottle, box, etc., NOT just a tiny brand logo):
     * INSPECT THE PHOTO CAREFULLY! Identify the exact brand name, model code, product type, temperature/size specs, and dominant brand color visible in the image (e.g., "RELIFE RL-402 183°C Solder Paste", "iPhone", "perfume", etc.).
     * Write copy 100% SPECIFIC to THAT exact product and its real use-case!
     * NEVER write meta-slop about making posters or generic marketing slogans!
     * STRICTLY BANNED PHRASES: "স্মার্ট প্রমোশনে এগিয়ে থাকুন", "আপনার ব্যবসাকে দিন নতুন গতি", "ডিজিটাল ব্যানার ও প্রমোশনাল পোস্টার", "আকর্ষণীয় ডিজাইন", "সহজ ব্যবহার", "দ্রুত ডেলিভারি", "Brand Creative • Studio".
2. PRESERVE USER QUOTED TEXT VERBATIM:
   - If the user put exact phrases in quotes (e.g. "১ ক্লিকেই পাঠান"), keep them verbatim in the appropriate fields.
3. KEEP COPY CONCISE, PUNCHY & LUXURIOUS (3–4 elements max, NEVER a cluttered essay!):
   - eyebrow: 2–3 words brand/category tag (e.g. "অরিজিনাল RELIFE" or "স্মার্ট টাকা আদায়")
   - headline: 2–4 bold impactful words (e.g. "নিখুঁত সোল্ডারিং পেস্ট" or "১ ক্লিকেই পাঠান")
   - subheadline: 2–5 specific spec/benefit words (e.g. "RL-402 • ১৮৩° সে. হাই-প্রিসিশন")
   - bodyLine: LEAVE EMPTY "" in most product/promo ads! Only write 4–9 words if the user specifically asked for explanatory details.
   - highlights: MAX 2 ultra-short specific tags (2–3 words each, e.g. ["লিড-ফ্রি ফর্মুলা", "মসৃণ ফিনিশ"]), or [] if not needed.
   - cta: crisp 2–3 word callout ("এখনই অর্ডার করুন" / "বিস্তারিত জানুন") or "" for minimalist/greeting posters.
   - footerTag: LEAVE EMPTY "" unless the user explicitly mentioned a brand/company/shop name!
4. CHOOSE LAYOUT & MOOD THAT MATCHES THE PRODUCT:
   - For dark/vibrant/electronic/luxury/tool/gadget products: prefer DARK rich studio moods ("dark-fintech", "royal-gold", "crimson-offer", "ocean-corporate") and set primaryHex to match the product's deep obsidian studio shadow (e.g. "#051914" deep forest-emerald black for a green RELIFE product, "#091224" for blue tech, "#180a0f" for red)!
   - Choose "emerald-clean" (light mode) ONLY when the user explicitly requests white/light background ("সাদা", "white", "clean light").
   - "layout": use "hero-left" for 90% of product & commercial ads (leaves right 44% wide open for the hero product!), "center-luxury" for Eid/greetings/quotes/invitations, "editorial-bold" for clean corporate/service ads, "diagonal-promo" for urgent discounts. Never pick "glass-showcase" when staging a real 3D product photo.
   - "fontFamily": "serif" for Eid/luxury/greetings/literature; "sans" for products/tech/business/ads.
5. "logoPlacement": top-left / top-right / top-center (default "top-left").
6. "backgroundPrompt" MUST be in English (80–125 words):
   - IF A REFERENCE PRODUCT PHOTO IS ATTACHED (not just a logo):
     * Command explicitly: "Feature the EXACT hero product from the reference image prominently on the RIGHT 42% of a luxury commercial studio advertisement scene, standing on a sleek dark matching sculpted pedestal with dramatic rim lighting, micro-reflections, and soft natural contact shadows. Preserve the product's exact shape, colors, and original packaging branding intact and razor-sharp. Keep the LEFT 55% deep, dark, smooth, uncluttered moody gradient studio space for clean typography, with ZERO extra floating text, ZERO random letters, ZERO signage, and ZERO watermarks."
   - IF NO REFERENCE PRODUCT IS ATTACHED:
     * Describe a photorealistic, high-aesthetic studio scene on the RIGHT 42% (for left-aligned layouts) or subtle symmetrical ambiance (for center-luxury), keeping the typography zone completely uncluttered, ending with: "strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos".
7. Output ONLY valid JSON (no markdown fences):
{
  "layout": "hero-left|glass-showcase|editorial-bold|center-luxury|diagonal-promo",
  "fontFamily": "sans|serif",
  "mood": "dark-fintech|royal-gold|emerald-clean|crimson-offer|sunrise-warm|ocean-corporate",
  "primaryHex": "#...",
  "accentHex": "#...",
  "accent2Hex": "#...",
  "eyebrow": "...",
  "headline": "...",
  "subheadline": "...",
  "bodyLine": "...",
  "highlights": ["..."],
  "cta": "...",
  "footerTag": "...",
  "logoPlacement": "top-left|top-right|top-center",
  "backgroundPrompt": "..."
}`;

const extractQuotedPhrases = (raw: string): string[] => {
  const out: string[] = [];
  const re = /["'“”‘’]([^"'“”‘’]{2,80})["'“”‘’]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    const val = m[1].trim();
    if (val && !out.includes(val)) out.push(val);
  }
  return out;
};

export const buildFallbackPosterPlan = (rawPrompt: string, hasProductRef = false): BengaliPosterPlan => {
  const quotes = extractQuotedPhrases(rawPrompt);
  const lower = rawPrompt.toLowerCase();

  let mood: BengaliPosterTheme['mood'] = 'dark-fintech';
  if (/\b(?:white|light\s*theme)\b|সাদা\s*ব্যাকগ্রাউন্ড/i.test(rawPrompt)) mood = 'emerald-clean';
  else if (/eid|luxury|gold|premium|ঈদ|সোনালি|রয়েল|রাজকীয়/i.test(rawPrompt)) mood = 'royal-gold';
  else if (/sale|discount|off|offer|ছাড়|ছাড়|অফার|সেল/i.test(rawPrompt)) mood = 'crimson-offer';
  else if (/food|restaurant|cafe|খাবার|রেস্টুরেন্ট|বিরিয়ানি|পিঠা/i.test(rawPrompt)) mood = 'sunrise-warm';
  else if (/school|course|education|corporate|কোর্স|শিক্ষা|কোম্পানি/i.test(rawPrompt)) mood = 'ocean-corporate';

  const isGreeting = /eid|wish|greeting|invite|ঈদ|শুভেচ্ছা|আমন্ত্রণ|কোট/i.test(rawPrompt);
  const layout: BengaliPosterPlan['layout'] = isGreeting ? 'center-luxury' : mood === 'crimson-offer' ? 'diagonal-promo' : 'hero-left';
  const fontFamily: BengaliPosterPlan['fontFamily'] = isGreeting ? 'serif' : 'sans';
  const logoPlacement: BengaliPosterPlan['logoPlacement'] = /top[- ]?right|ডান\s*পাশে|ডানে/i.test(lower)
    ? 'top-right'
    : /top[- ]?center|মাঝে|সেন্টার/i.test(lower)
    ? 'top-center'
    : 'top-left';

  const theme = { ...MOOD_PRESETS[mood] };

  let eyebrow = hasProductRef ? 'প্রিমিয়াম কালেকশন' : '';
  let headline = hasProductRef ? 'সেরা মানের নিশ্চয়তা' : 'বিশেষ প্রোমোশন';
  let subheadline = hasProductRef ? 'অরিজিনাল প্রোডাক্ট • নির্ভরযোগ্য পারফরম্যান্স' : '';
  let highlights: string[] = [];
  let cta = 'অর্ডার করুন';

  if (quotes.length >= 4) {
    eyebrow = quotes[0];
    headline = quotes[1];
    subheadline = quotes[2];
    highlights = quotes.slice(3, 5);
    cta = '';
  } else if (quotes.length === 3) {
    headline = quotes[0];
    subheadline = quotes[1];
    highlights = [quotes[2]];
  } else if (quotes.length === 2) {
    headline = quotes[0];
    subheadline = quotes[1];
  } else if (quotes.length === 1) {
    headline = quotes[0];
    subheadline = hasProductRef ? 'অরিজিনাল ও প্রিমিয়াম মান' : 'আধুনিক ও নির্ভরযোগ্য সমাধান';
  } else if (isBengaliScriptPresent(rawPrompt) && !hasProductRef) {
    const stripped = rawPrompt.replace(/\s+/g, ' ').trim();
    if (!/একটি\s*(?:প্রোমো|পোস্টার|ব্যানার)\s*(?:ছবি\s*)?বানিয়ে\s*দাও/i.test(stripped)) {
      headline = stripped.length <= 36 ? stripped : stripped.slice(0, 34).trim() + '…';
    }
  }

  const isLight = theme.overlayTint === 'light';
  const backgroundPrompt = hasProductRef
    ? 'Feature the EXACT hero product from the reference image prominently on the RIGHT 42% of a luxury dark commercial studio advertisement scene, standing on a sleek dark sculpted stone podium illuminated by dramatic emerald-teal rim lighting, subtle floating glass bokeh, and crisp contact shadows. Keep the exact product shape, color, and original label branding completely intact and sharp. Keep the LEFT 55% deep dark moody uncluttered studio space with strictly zero extra floating text, zero random letters, and zero watermarks.'
    : isLight
    ? 'Ultra-clean minimalist studio promotional banner background, bright crisp white left side negative space with subtle soft emerald and navy glassmorphic curved waves, sleek hovering 3D geometric product showcase objects strictly on the right 42 percent, soft diffused studio lighting, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos'
    : layout === 'center-luxury'
    ? 'Symmetrical luxury editorial banner background, rich dark velvet navy and warm subtle golden bokeh ambient lights softly framing the edges, delicate geometric ornamental linework near corners, deep smooth uncluttered gradient center for typography, cinematic studio lighting, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos'
    : 'Agency-grade modern commercial advertisement banner background, rich deep dark gradient sweeping across the left 58 percent as smooth uncluttered negative space for typography, sleek sculptural 3D product stage with luminous metallic accents strictly on the right 42 percent under dramatic studio rim lighting and shallow depth of field, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos';

  return {
    layout,
    fontFamily,
    theme,
    copy: {
      eyebrow,
      headline,
      subheadline,
      bodyLine: '',
      highlights,
      cta,
      footerTag: /bc\s*logo|business\s*controller|adyan|বিসি/i.test(rawPrompt) ? 'Business Controller • Adyan' : '',
    },
    logoPlacement,
    backgroundPrompt,
  };
};

export const parseAiPosterPlanJson = (rawText: string, rawPrompt: string, hasProductRef = false): BengaliPosterPlan | null => {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*|^```\s*|```$/gi, '')
    .trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const o = JSON.parse(match[0]) as Record<string, unknown>;
    const fallback = buildFallbackPosterPlan(rawPrompt, hasProductRef);

    const moodRaw = String(o.mood || fallback.theme.mood) as BengaliPosterTheme['mood'];
    const baseTheme = MOOD_PRESETS[moodRaw] ? { ...MOOD_PRESETS[moodRaw] } : { ...fallback.theme };
    baseTheme.primaryHex = sanitizeHex(o.primaryHex, baseTheme.primaryHex);
    baseTheme.accentHex = sanitizeHex(o.accentHex, baseTheme.accentHex);
    baseTheme.accent2Hex = sanitizeHex(o.accent2Hex, baseTheme.accent2Hex);
    if (baseTheme.overlayTint === 'dark') {
      baseTheme.subheadlineHex = baseTheme.accentHex;
      baseTheme.ctaBgHex = baseTheme.accentHex;
    } else {
      baseTheme.subheadlineHex = baseTheme.accentHex;
      baseTheme.badgeTextHex = baseTheme.accentHex;
    }

    const layoutRaw = String(o.layout || fallback.layout);
    let layout: BengaliPosterPlan['layout'] =
      layoutRaw === 'hero-left' ||
      layoutRaw === 'glass-showcase' ||
      layoutRaw === 'editorial-bold' ||
      layoutRaw === 'center-luxury' ||
      layoutRaw === 'diagonal-promo'
        ? layoutRaw
        : fallback.layout;
    if (hasProductRef && layout === 'glass-showcase') {
      layout = 'hero-left';
    }

    const fontFamily: BengaliPosterPlan['fontFamily'] = o.fontFamily === 'serif' ? 'serif' : 'sans';
    const lpRaw = String(o.logoPlacement || fallback.logoPlacement);
    const logoPlacement: BengaliPosterPlan['logoPlacement'] =
      lpRaw === 'top-right' || lpRaw === 'top-center' ? lpRaw : 'top-left';

    const clampStr = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const headline = clampStr(o.headline, 68) || fallback.copy.headline;
    const rawHighlights = Array.isArray(o.highlights)
      ? o.highlights.map((x) => clampStr(x, 34)).filter(Boolean).slice(0, 2)
      : fallback.copy.highlights;

    let footerTag = clampStr(o.footerTag, 48);
    if (/brand creative|creative studio|studio design/i.test(footerTag) && !/studio|brand/i.test(rawPrompt)) {
      footerTag = '';
    }

    let bgPrompt = clampStr(o.backgroundPrompt, 950) || fallback.backgroundPrompt;
    if (!hasProductRef && !/no text/i.test(bgPrompt)) {
      bgPrompt += ', strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no watermark, no logos';
    }

    return {
      layout,
      fontFamily,
      theme: baseTheme,
      copy: {
        eyebrow: clampStr(o.eyebrow, 42),
        headline,
        subheadline: clampStr(o.subheadline, 64),
        bodyLine: clampStr(o.bodyLine, 96),
        highlights: rawHighlights,
        cta: clampStr(o.cta, 32),
        footerTag,
      },
      logoPlacement,
      backgroundPrompt: bgPrompt,
    };
  } catch {
    return null;
  }
};

interface TextRenderResult {
  buffer: Buffer;
  width: number;
  height: number;
}

const renderPangoTextBlock = async (opts: {
  text: string;
  fontSize: number;
  color: string;
  alphaPct?: number;
  bold: boolean;
  family: 'sans' | 'serif';
  maxWidth: number;
  align?: 'left' | 'centre' | 'right';
  spacing?: number;
}): Promise<TextRenderResult | null> => {
  const txt = opts.text.trim();
  if (!txt) return null;
  const fontfile = opts.family === 'serif'
    ? opts.bold ? FONT_PATHS.serifBold : FONT_PATHS.serifRegular
    : opts.bold ? FONT_PATHS.sansBold : FONT_PATHS.sansRegular;
  const fontDesc = opts.family === 'serif'
    ? `Noto Serif Bengali ${opts.bold ? 'Bold ' : ''}${Math.round(opts.fontSize)}`
    : `Noto Sans Bengali ${opts.bold ? 'Bold ' : ''}${Math.round(opts.fontSize)}`;

  const safeColor = sanitizeHex(opts.color, '#ffffff');
  const alphaAttr = typeof opts.alphaPct === 'number'
    ? ` alpha="${Math.max(5, Math.min(100, Math.round(opts.alphaPct)))}%"`
    : '';
  const markup = `<span foreground="${safeColor}"${alphaAttr}${opts.bold ? ' font_weight="bold"' : ''}>${escapePangoXml(txt)}</span>`;
  const rendered = await sharp({
    text: {
      text: markup,
      font: fontDesc,
      fontfile,
      rgba: true,
      width: Math.max(80, Math.round(opts.maxWidth)),
      align: opts.align || 'left',
      spacing: opts.spacing ?? Math.round(opts.fontSize * 0.22),
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: rendered.data,
    width: rendered.info.width,
    height: rendered.info.height,
  };
};

const makeRoundedRectSvg = (w: number, h: number, r: number, fill: string, stroke?: string, strokeWidth = 1.5): Buffer =>
  Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
      `<rect x="${strokeWidth / 2}" y="${strokeWidth / 2}" width="${w - strokeWidth}" height="${h - strokeWidth}" rx="${r}" ry="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${strokeWidth}"` : ''}/>` +
    `</svg>`
  );

const buildPillComponent = async (opts: {
  text: string;
  fontSize: number;
  textColor: string;
  bgColor: string;
  borderColor?: string;
  family: 'sans' | 'serif';
  bold?: boolean;
  padX?: number;
  padY?: number;
  dotColor?: string;
  maxWidth: number;
}): Promise<TextRenderResult | null> => {
  const txt = opts.text.trim();
  if (!txt) return null;
  const padX = opts.padX ?? Math.round(opts.fontSize * 0.95);
  const padY = opts.padY ?? Math.round(opts.fontSize * 0.44);
  const dotSize = opts.dotColor ? Math.round(opts.fontSize * 0.42) : 0;
  const dotGap = opts.dotColor ? Math.round(opts.fontSize * 0.52) : 0;

  const textRes = await renderPangoTextBlock({
    text: txt,
    fontSize: opts.fontSize,
    color: opts.textColor,
    bold: opts.bold ?? true,
    family: opts.family,
    maxWidth: Math.max(80, opts.maxWidth - padX * 2 - dotSize - dotGap),
  });
  if (!textRes) return null;

  const w = Math.min(opts.maxWidth, textRes.width + padX * 2 + dotSize + dotGap);
  const h = textRes.height + padY * 2;
  const radius = Math.round(h / 2);
  const layers: OverlayOptions[] = [];

  if (opts.dotColor) {
    const cx = padX + dotSize / 2;
    const cy = h / 2;
    layers.push({
      input: Buffer.from(
        `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><circle cx="${cx}" cy="${cy}" r="${dotSize / 2}" fill="${opts.dotColor}"/></svg>`
      ),
      top: 0,
      left: 0,
    });
  }
  layers.push({
    input: textRes.buffer,
    top: Math.round((h - textRes.height) / 2),
    left: Math.round(padX + dotSize + dotGap),
  });

  const buf = await sharp(makeRoundedRectSvg(w, h, radius, opts.bgColor, opts.borderColor, 1.5))
    .composite(layers)
    .png()
    .toBuffer();

  return { buffer: buf, width: w, height: h };
};

const buildBackdropDesignOverlaySvg = (
  W: number,
  H: number,
  plan: BengaliPosterPlan,
  isLight: boolean
): Buffer => {
  const { theme, layout } = plan;
  const baseDark = theme.primaryHex;
  const pad = Math.round(Math.min(W, H) * 0.04);

  let scrim = '';
  if (layout === 'center-luxury') {
    scrim = isLight
      ? `<radialGradient id="sc" cx="50%" cy="50%" r="74%">
           <stop offset="0%" stop-color="#ffffff" stop-opacity="0.86"/>
           <stop offset="52%" stop-color="#f8fafc" stop-opacity="0.56"/>
           <stop offset="100%" stop-color="${theme.accentHex}" stop-opacity="0.10"/>
         </radialGradient>`
      : `<radialGradient id="sc" cx="50%" cy="50%" r="74%">
           <stop offset="0%" stop-color="${baseDark}" stop-opacity="0.72"/>
           <stop offset="55%" stop-color="${baseDark}" stop-opacity="0.48"/>
           <stop offset="100%" stop-color="#020617" stop-opacity="0.84"/>
         </radialGradient>`;
  } else if (layout === 'glass-showcase') {
    scrim = `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${isLight ? '#ffffff' : baseDark}" stop-opacity="${isLight ? '0.68' : '0.64'}"/>
      <stop offset="55%" stop-color="${isLight ? '#f8fafc' : baseDark}" stop-opacity="${isLight ? '0.35' : '0.34'}"/>
      <stop offset="100%" stop-color="${isLight ? '#ffffff' : baseDark}" stop-opacity="0.02"/>
    </linearGradient>`;
  } else {
    // Wide smooth feathered scrim (6 gentle stops -> ZERO harsh vertical white slab line!)
    scrim = isLight
      ? `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="0%">
           <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88"/>
           <stop offset="28%" stop-color="#ffffff" stop-opacity="0.78"/>
           <stop offset="48%" stop-color="#ffffff" stop-opacity="0.52"/>
           <stop offset="68%" stop-color="#ffffff" stop-opacity="0.18"/>
           <stop offset="86%" stop-color="#ffffff" stop-opacity="0.03"/>
           <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
         </linearGradient>`
      : `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="0%">
           <stop offset="0%" stop-color="${baseDark}" stop-opacity="0.86"/>
           <stop offset="28%" stop-color="${baseDark}" stop-opacity="0.74"/>
           <stop offset="48%" stop-color="${baseDark}" stop-opacity="0.46"/>
           <stop offset="68%" stop-color="${baseDark}" stop-opacity="0.16"/>
           <stop offset="86%" stop-color="${baseDark}" stop-opacity="0.02"/>
           <stop offset="100%" stop-color="${baseDark}" stop-opacity="0"/>
         </linearGradient>`;
  }

  let accents = '';
  if (layout === 'diagonal-promo') {
    accents += `<polygon points="0,0 ${Math.round(W * 0.56)},0 ${Math.round(W * 0.42)},${H} 0,${H}" fill="${rgba(baseDark, isLight ? 0.36 : 0.28)}"/>`;
    accents += `<line x1="${Math.round(W * 0.56)}" y1="0" x2="${Math.round(W * 0.42)}" y2="${H}" stroke="${rgba(theme.accentHex, 0.42)}" stroke-width="2.5"/>`;
  } else if (layout === 'editorial-bold') {
    accents += `<rect x="${pad}" y="${pad}" width="5" height="${H - pad * 2}" rx="2.5" fill="url(#accGrad)"/>`;
  } else if (layout === 'glass-showcase') {
    const gw = Math.round(W * (W > H ? 0.54 : 0.86));
    const gh = Math.round(H * 0.82);
    const gx = Math.round(W > H ? pad * 1.15 : (W - gw) / 2);
    const gy = Math.round((H - gh) / 2);
    accents += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="26" fill="${isLight ? 'rgba(255,255,255,0.68)' : 'rgba(9,18,38,0.60)'}" stroke="${isLight ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.15)'}" stroke-width="1.5"/>`;
  }

  const frameStroke = isLight ? rgba('#0f172a', 0.07) : rgba('#ffffff', 0.11);
  const orbX = layout === 'center-luxury' ? W / 2 : Math.round(W * 0.16);
  const orbY = Math.round(H * 0.18);
  const orbR = Math.round(Math.max(W, H) * 0.36);

  return Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${scrim}
        <linearGradient id="accGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.accentHex}"/>
          <stop offset="100%" stop-color="${theme.accent2Hex}"/>
        </linearGradient>
        <radialGradient id="orb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${theme.accentHex}" stop-opacity="${isLight ? '0.09' : '0.20'}"/>
          <stop offset="100%" stop-color="${theme.accentHex}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#sc)"/>
      <circle cx="${orbX}" cy="${orbY}" r="${orbR}" fill="url(#orb)"/>
      ${accents}
      <rect x="${Math.round(pad * 0.5)}" y="${Math.round(pad * 0.5)}" width="${W - pad}" height="${H - pad}" rx="20" fill="none" stroke="${frameStroke}" stroke-width="1.2"/>
    </svg>`
  );
};

const buildLogoBadge = async (logoBuf: Buffer, targetSize: number): Promise<TextRenderResult | null> => {
  try {
    const pad = Math.round(targetSize * 0.14);
    const inner = Math.max(24, targetSize - pad * 2);
    const resized = await sharp(logoBuf)
      .resize(inner, inner, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toBuffer();
    const radius = Math.round(targetSize * 0.24);
    const badge = await sharp(
      makeRoundedRectSvg(targetSize, targetSize, radius, 'rgba(255,255,255,0.96)', 'rgba(15,23,42,0.12)', 1.5)
    )
      .composite([{ input: resized, top: pad, left: pad }])
      .png()
      .toBuffer();
    return { buffer: badge, width: targetSize, height: targetSize };
  } catch {
    return null;
  }
};

const buildFramedProductCard = async (
  productBuf: Buffer,
  maxW: number,
  maxH: number,
  accentHex: string,
  isLight: boolean
): Promise<TextRenderResult | null> => {
  try {
    const meta = await sharp(productBuf).metadata();
    const pw = meta.width || 600;
    const ph = meta.height || 600;
    const scale = Math.min((maxW * 0.90) / pw, (maxH * 0.88) / ph);
    const cardW = Math.max(180, Math.round(pw * scale));
    const cardH = Math.max(180, Math.round(ph * scale));
    const radius = 26;

    const resizedProduct = await sharp(productBuf)
      .resize(cardW, cardH, { fit: 'cover', position: 'attention' })
      .composite([
        {
          input: Buffer.from(
            `<svg width="${cardW}" height="${cardH}" xmlns="http://www.w3.org/2000/svg"><rect width="${cardW}" height="${cardH}" rx="${radius}" ry="${radius}" fill="white"/></svg>`
          ),
          blend: 'dest-in',
        },
      ])
      .png()
      .toBuffer();

    const frameSvg = Buffer.from(
      `<svg width="${cardW + 24}" height="${cardH + 24}" xmlns="http://www.w3.org/2000/svg">
        <defs><filter id="ps" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter></defs>
        <rect x="12" y="16" width="${cardW}" height="${cardH}" rx="${radius}" fill="rgba(2,6,23,${isLight ? '0.22' : '0.62'})" filter="url(#ps)"/>
        <rect x="12" y="12" width="${cardW}" height="${cardH}" rx="${radius}" fill="none" stroke="${rgba(accentHex, 0.55)}" stroke-width="3"/>
      </svg>`
    );

    const out = await sharp({
      create: { width: cardW + 24, height: cardH + 24, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([
        { input: frameSvg, top: 0, left: 0 },
        { input: resizedProduct, top: 12, left: 12 },
      ])
      .png()
      .toBuffer();

    return { buffer: out, width: cardW + 24, height: cardH + 24 };
  } catch {
    return null;
  }
};

export interface ComposePosterInput {
  backgroundImageDataUrl: string;
  width: number;
  height: number;
  plan: BengaliPosterPlan;
  logoBase64?: string;
  logoMimeType?: string;
  fallbackProductBase64?: string;
}

export async function composeBengaliPoster(input: ComposePosterInput): Promise<string> {
  const { width: W, height: H } = input;
  const plan = { ...input.plan, theme: { ...input.plan.theme } };
  const { layout, copy, fontFamily } = plan;
  const isPortrait = H > W * 1.15;
  const isSquare = Math.abs(W - H) < 80;

  // Decode AI background
  const bgMatch = String(input.backgroundImageDataUrl || '').match(/^data:image\/[^;]+;base64,([A-Za-z0-9+/=\s]+)$/i);
  const bgBuf = bgMatch ? Buffer.from(bgMatch[1].replace(/\s+/g, ''), 'base64') : null;

  let resizedBgBuf: Buffer | null = null;
  if (bgBuf) {
    resizedBgBuf = await sharp(bgBuf).resize(W, H, { fit: 'cover', position: 'attention' }).png().toBuffer();

    // Auto-adapt scrim & text contrast based on ACTUAL background luminance on left typography zone!
    // Prevents plastering ugly opaque white fog over a vibrant dark/mid-tone emerald/navy scene!
    try {
      const sampleW = Math.max(80, Math.round(W * 0.45));
      const leftStats = await sharp(resizedBgBuf)
        .extract({ left: 0, top: Math.round(H * 0.15), width: sampleW, height: Math.round(H * 0.70) })
        .stats();
      const ch = leftStats.channels;
      const lum = ch.length >= 3 ? 0.299 * ch[0].mean + 0.587 * ch[1].mean + 0.114 * ch[2].mean : 120;
      if (plan.theme.overlayTint === 'light' && lum < 178) {
        // Generated background is rich/mid/dark -> switch typography cleanly to luminous dark-mode overlay!
        plan.theme.overlayTint = 'dark';
        plan.theme.primaryHex = '#041410';
        plan.theme.headlineHex = '#f8fafc';
        plan.theme.subheadlineHex = '#34d399';
        plan.theme.mutedHex = '#e2e8f0';
        plan.theme.badgeBgHex = '#062c22';
        plan.theme.badgeTextHex = '#6ee7b7';
        plan.theme.ctaBgHex = plan.theme.accentHex;
        plan.theme.ctaTextHex = '#022c22';
      } else if (plan.theme.overlayTint === 'dark' && lum > 205) {
        plan.theme.overlayTint = 'light';
        plan.theme.headlineHex = '#0f172a';
        plan.theme.mutedHex = '#334155';
        plan.theme.badgeBgHex = '#ecfdf5';
        plan.theme.badgeTextHex = '#047857';
      }
    } catch {
      // ignore luminance sampling errors
    }
  }

  const theme = plan.theme;
  const isLight = theme.overlayTint === 'light';

  const baseCanvas = resizedBgBuf
    ? sharp(resizedBgBuf)
    : sharp({
        create: {
          width: W,
          height: H,
          channels: 4,
          background: { ...hexToRgb(theme.primaryHex), alpha: 1 },
        },
      });

  const overlays: OverlayOptions[] = [];

  // Layer 2: Wide feathered readability scrim
  overlays.push({ input: buildBackdropDesignOverlaySvg(W, H, plan, isLight), top: 0, left: 0 });

  // Layer 2B: Safety-net real product card ONLY if background stage omitted the product completely
  if (input.fallbackProductBase64 && layout !== 'center-luxury') {
    const prodCard = await buildFramedProductCard(
      Buffer.from(input.fallbackProductBase64, 'base64'),
      Math.round(W * 0.40),
      Math.round(H * 0.72),
      theme.accentHex,
      isLight
    );
    if (prodCard) {
      const px = W - Math.round(W * 0.045) - prodCard.width;
      const py = Math.round((H - prodCard.height) / 2);
      overlays.push({ input: prodCard.buffer, top: py, left: px });
    }
  }

  // Measure safe typography zone
  const padX = Math.round(W * (layout === 'editorial-bold' ? 0.082 : 0.062));
  const topPad = Math.round(H * 0.065);
  const bottomPad = Math.round(H * 0.06);
  const isCentered = layout === 'center-luxury';
  const textZoneWidth = isCentered
    ? Math.round(W * 0.78)
    : isPortrait
    ? Math.round(W * 0.80)
    : isSquare
    ? Math.round(W * 0.50)
    : Math.round(W * 0.54);

  // Layer 3: Optional attached Brand Logo Badge
  let logoBottomY = topPad;
  if (input.logoBase64) {
    const logoSize = Math.round(Math.min(W, H) * (isPortrait ? 0.11 : 0.105));
    const badge = await buildLogoBadge(Buffer.from(input.logoBase64, 'base64'), logoSize);
    if (badge) {
      const lx =
        plan.logoPlacement === 'top-right'
          ? W - padX - badge.width
          : plan.logoPlacement === 'top-center'
          ? Math.round((W - badge.width) / 2)
          : padX;
      const ly = topPad;
      const shPad = 14;
      const shW = badge.width + shPad * 2;
      const shH = badge.height + shPad * 2;
      const shSvg = Buffer.from(
        `<svg width="${shW}" height="${shH}" xmlns="http://www.w3.org/2000/svg">
          <defs><filter id="bs" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter></defs>
          <rect x="${shPad}" y="${shPad + 4}" width="${badge.width}" height="${badge.height}" rx="${Math.round(badge.width * 0.24)}" fill="rgba(2,6,23,${isLight ? '0.16' : '0.45'})" filter="url(#bs)"/>
        </svg>`
      );
      overlays.push({ input: shSvg, top: Math.max(0, ly - shPad), left: Math.max(0, lx - shPad) });
      overlays.push({ input: badge.buffer, top: ly, left: lx });
      if (plan.logoPlacement === 'top-left' || plan.logoPlacement === 'top-center' || isCentered) {
        logoBottomY = ly + badge.height + Math.round(H * 0.032);
      }
    }
  }

  // Layer 4: Dynamic agency typography stack with crisp readability shadows
  const minDim = Math.min(W, H);
  const headlineScale = copy.headline.length > 32 ? 0.054 : copy.headline.length > 20 ? 0.064 : isSquare ? 0.072 : 0.080;
  const baseHeadlinePx = Math.max(28, Math.round(minDim * headlineScale));
  const subPx = Math.max(19, Math.round(minDim * (isPortrait ? 0.042 : 0.043)));
  const bodyPx = Math.max(14, Math.round(minDim * 0.026));
  const pillPx = Math.max(13, Math.round(minDim * 0.023));
  const ctaPx = Math.max(15, Math.round(minDim * 0.027));

  const alignMode: 'left' | 'centre' = isCentered ? 'centre' : 'left';
  type FlowItem = { res: TextRenderResult; shadow?: Buffer; gapAfter: number };
  const flowItems: FlowItem[] = [];

  if (copy.eyebrow) {
    const eyebrowPill = await buildPillComponent({
      text: copy.eyebrow,
      fontSize: pillPx,
      textColor: theme.badgeTextHex,
      bgColor: isLight ? rgba(theme.accentHex, 0.12) : rgba(theme.badgeBgHex, 0.90),
      borderColor: rgba(theme.accentHex, isLight ? 0.35 : 0.50),
      dotColor: theme.accentHex,
      family: fontFamily,
      bold: true,
      maxWidth: textZoneWidth,
    });
    if (eyebrowPill) flowItems.push({ res: eyebrowPill, gapAfter: Math.round(minDim * 0.024) });
  }

  if (copy.headline) {
    const hl = await renderPangoTextBlock({
      text: copy.headline,
      fontSize: baseHeadlinePx,
      color: theme.headlineHex,
      bold: true,
      family: fontFamily,
      maxWidth: textZoneWidth,
      align: alignMode,
      spacing: Math.round(baseHeadlinePx * 0.16),
    });
    if (hl) {
      let shBuf: Buffer | undefined;
      if (!isLight) {
        const sh = await renderPangoTextBlock({
          text: copy.headline,
          fontSize: baseHeadlinePx,
          color: '#020617',
          alphaPct: 55,
          bold: true,
          family: fontFamily,
          maxWidth: textZoneWidth,
          align: alignMode,
          spacing: Math.round(baseHeadlinePx * 0.16),
        });
        if (sh) shBuf = await sharp(sh.buffer).blur(2.5).png().toBuffer();
      }
      flowItems.push({ res: hl, shadow: shBuf, gapAfter: Math.round(minDim * 0.016) });
    }
  }

  if (copy.subheadline) {
    const sh = await renderPangoTextBlock({
      text: copy.subheadline,
      fontSize: subPx,
      color: theme.subheadlineHex,
      bold: true,
      family: fontFamily,
      maxWidth: textZoneWidth,
      align: alignMode,
      spacing: Math.round(subPx * 0.16),
    });
    if (sh) flowItems.push({ res: sh, gapAfter: Math.round(minDim * 0.022) });
  }

  // Sleek gradient accent divider rule
  const barW = Math.round(Math.min(textZoneWidth * 0.30, 120));
  const barH = Math.max(4, Math.round(minDim * 0.007));
  const barBuf = await sharp(
    Buffer.from(
      `<svg width="${barW}" height="${barH}" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${theme.accentHex}"/>
          <stop offset="100%" stop-color="${theme.accent2Hex}"/>
        </linearGradient></defs>
        <rect width="${barW}" height="${barH}" rx="${Math.round(barH / 2)}" fill="url(#bg)"/>
      </svg>`
    )
  ).png().toBuffer();
  flowItems.push({ res: { buffer: barBuf, width: barW, height: barH }, gapAfter: Math.round(minDim * 0.024) });

  if (copy.bodyLine) {
    const bodyRes = await renderPangoTextBlock({
      text: copy.bodyLine,
      fontSize: bodyPx,
      color: theme.mutedHex,
      bold: false,
      family: fontFamily,
      maxWidth: textZoneWidth,
      align: alignMode,
      spacing: Math.round(bodyPx * 0.24),
    });
    if (bodyRes) flowItems.push({ res: bodyRes, gapAfter: Math.round(minDim * 0.024) });
  }

  if (copy.highlights.length > 0) {
    const chipPromises = copy.highlights.slice(0, 2).map((txt) =>
      buildPillComponent({
        text: txt,
        fontSize: Math.max(12, Math.round(pillPx * 0.90)),
        textColor: isLight ? '#0f172a' : '#f1f5f9',
        bgColor: isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.10)',
        borderColor: isLight ? 'rgba(15,23,42,0.15)' : 'rgba(255,255,255,0.22)',
        family: fontFamily,
        bold: true,
        maxWidth: Math.round(textZoneWidth * 0.92),
      })
    );
    const chips = (await Promise.all(chipPromises)).filter((c): c is TextRenderResult => Boolean(c));
    if (chips.length > 0) {
      const gap = 10;
      const rows: TextRenderResult[][] = [[]];
      let rowW = 0;
      for (const c of chips) {
        if (rows[rows.length - 1].length > 0 && rowW + gap + c.width > textZoneWidth) {
          rows.push([c]);
          rowW = c.width;
        } else {
          if (rows[rows.length - 1].length > 0) rowW += gap;
          rows[rows.length - 1].push(c);
          rowW += c.width;
        }
      }
      const rowGap = 10;
      const totalChipsH = rows.reduce((acc, r, i) => acc + Math.max(...r.map((x) => x.height)) + (i > 0 ? rowGap : 0), 0);
      const chipComp: OverlayOptions[] = [];
      let cy = 0;
      for (const r of rows) {
        const rw = r.reduce((acc, x, i) => acc + x.width + (i > 0 ? gap : 0), 0);
        const rh = Math.max(...r.map((x) => x.height));
        let cx = isCentered ? Math.round((textZoneWidth - rw) / 2) : 0;
        for (const item of r) {
          chipComp.push({ input: item.buffer, top: cy + Math.round((rh - item.height) / 2), left: cx });
          cx += item.width + gap;
        }
        cy += rh + rowGap;
      }
      const chipsRowBuf = await sharp({
        create: { width: textZoneWidth, height: totalChipsH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
      })
        .composite(chipComp)
        .png()
        .toBuffer();
      flowItems.push({ res: { buffer: chipsRowBuf, width: textZoneWidth, height: totalChipsH }, gapAfter: Math.round(minDim * 0.026) });
    }
  }

  if (copy.cta) {
    const ctaPill = await buildPillComponent({
      text: copy.cta,
      fontSize: ctaPx,
      textColor: theme.ctaTextHex,
      bgColor: theme.ctaBgHex,
      family: fontFamily,
      bold: true,
      padX: Math.round(ctaPx * 1.25),
      padY: Math.round(ctaPx * 0.50),
      maxWidth: textZoneWidth,
    });
    if (ctaPill) flowItems.push({ res: ctaPill, gapAfter: 0 });
  }

  const footerReserve = copy.footerTag ? Math.round(minDim * 0.064) : 0;
  const availableTop = logoBottomY;
  const availableBottom = H - bottomPad - footerReserve;
  const availableH = Math.max(120, availableBottom - availableTop);
  const totalStackH = flowItems.reduce((sum, item, idx) => sum + item.res.height + (idx < flowItems.length - 1 ? item.gapAfter : 0), 0);

  let curY = availableTop + Math.max(0, Math.round((availableH - totalStackH) * 0.48));
  if (curY + totalStackH > availableBottom) {
    curY = Math.max(availableTop, availableBottom - totalStackH);
  }

  for (const item of flowItems) {
    const x = isCentered ? Math.round((W - item.res.width) / 2) : padX;
    if (item.shadow) {
      overlays.push({ input: item.shadow, top: Math.round(curY + 3), left: Math.max(0, x) });
    }
    overlays.push({ input: item.res.buffer, top: Math.round(curY), left: Math.max(0, x) });
    curY += item.res.height + item.gapAfter;
  }

  if (copy.footerTag) {
    const ft = await renderPangoTextBlock({
      text: copy.footerTag,
      fontSize: Math.max(13, Math.round(minDim * 0.022)),
      color: isLight ? '#0f172a' : '#e2e8f0',
      alphaPct: isLight ? 62 : 70,
      bold: true,
      family: 'sans',
      maxWidth: Math.round(W * 0.72),
      align: isCentered ? 'centre' : 'left',
    });
    if (ft) {
      const fx = isCentered ? Math.round((W - ft.width) / 2) : padX;
      overlays.push({ input: ft.buffer, top: H - bottomPad - ft.height + 6, left: fx });
    }
  }

  const outBuf = await baseCanvas
    .composite(overlays)
    .png({ compressionLevel: 8 })
    .toBuffer();

  return `data:image/png;base64,${outBuf.toString('base64')}`;
}
