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

export const BENGALI_POSTER_DIRECTOR_SYSTEM_PROMPT = `You are a Principal Brand Creative Director & Bengali Copywriter working at a world-class design agency.
Your task: convert ANY user request (even messy, unorganized Bengali, Banglish, or English) into ONE ultra-professional, agency-ready Bengali poster/banner design plan AND a 100% TEXT-FREE studio background art-direction prompt.

STRICT RULES:
1. If the user placed specific phrases in quotes (like "১ ক্লিকেই পাঠান", "কাস্টমার রিমাইন্ডার", "SMS ও WhatsApp"), PRESERVE those exact quoted phrases verbatim in the right slots (eyebrow / headline / subheadline / highlights / cta)! Do NOT drop or alter them.
2. If the user wrote messy or unorganized Banglish/English/Bengali (e.g., "amar dokaner eid offer er jonno sundor banner 50% char"), transform it into punchy, grammatically PERFECT, high-converting commercial Bengali marketing copy!
3. Keep copy crisp and balanced for a real poster:
   - eyebrow: 2–4 words (short tag/pill above headline, e.g. "স্মার্ট টাকা আদায়")
   - headline: 2–5 bold words (main hero message)
   - subheadline: 2–5 punchy words (complementary highlight)
   - bodyLine: optional 0–10 words supporting benefit (leave "" if user gave tight exact copy)
   - highlights: 0–3 very short chip labels (2–4 words each, e.g. ["SMS ও WhatsApp"])
   - cta: 0–4 words action label (or "" for clean minimal editorial/greeting posters)
   - footerTag: subtle 2–5 word brand sign-off only if relevant (e.g. "Business Controller • Adyan"), otherwise ""
4. Choose "layout" thoughtfully:
   - "hero-left": best for app/fintech/product/offer/business posters (clean text left 55%, rich 3D visual right 45%)
   - "glass-showcase": sleek modern SaaS/premium promo with frosted panel
   - "editorial-bold": striking big headline banner with bold left accent bar
   - "center-luxury": Eid, greetings, quotes, invitations, luxury announcements
   - "diagonal-promo": urgent flash sales, discounts, bold campaigns
5. Choose "fontFamily": "serif" for Eid/traditional/literature/luxury/wedding/greeting posters; "sans" for modern tech/fintech/business/ecommerce/ads.
6. Choose "mood" & colors to match the brand and user prompt:
   - If user requests white/light/clean/emerald corporate theme -> "emerald-clean" (overlayTint: "light")
   - If fintech/payment/app/digital -> "dark-fintech" or "emerald-clean"
   - If luxury/Eid/gold/premium -> "royal-gold"
   - If flash sale/discount/hot offer -> "crimson-offer"
   - If food/restaurant/festival/warm -> "sunrise-warm"
   - If corporate/software/education -> "ocean-corporate"
7. "logoPlacement": honor user instruction (e.g., top-left / top-right / top-center). Default "top-left".
8. "backgroundPrompt" MUST be in English (75–120 words):
   - Describe an agency-grade, photorealistic, high-aesthetic commercial visual matching the exact theme and mood!
   - If layout is "hero-left", "editorial-bold", or "diagonal-promo", place the hero 3D visual/object/illustration strictly on the RIGHT 42% of the frame, keeping the LEFT 58% clean, smooth, uncluttered negative space for typography.
   - If layout is "center-luxury", use symmetrical soft ambient lighting with dark vignette in the center.
   - If mood is "emerald-clean" (light), keep the background clean bright white/soft-mint studio minimalism with crisp emerald glassmorphic accents.
   - END "backgroundPrompt" with: "strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos".
9. Output ONLY valid JSON (no markdown fences, no commentary) matching this exact shape:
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

export const buildFallbackPosterPlan = (rawPrompt: string): BengaliPosterPlan => {
  const quotes = extractQuotedPhrases(rawPrompt);
  const lower = rawPrompt.toLowerCase();

  let mood: BengaliPosterTheme['mood'] = 'dark-fintech';
  if (/white|clean|light|navy|emerald|সাদা|পরিষ্কার/i.test(rawPrompt)) mood = 'emerald-clean';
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

  let eyebrow = '';
  let headline = 'বিশেষ প্রোমোশন';
  let subheadline = '';
  let highlights: string[] = [];
  let cta = 'বিস্তারিত জানুন';

  if (quotes.length >= 4) {
    eyebrow = quotes[0];
    headline = quotes[1];
    subheadline = quotes[2];
    highlights = quotes.slice(3, 6);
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
    subheadline = 'আধুনিক ও নির্ভরযোগ্য সমাধান';
  } else if (isBengaliScriptPresent(rawPrompt)) {
    const stripped = rawPrompt.replace(/\s+/g, ' ').trim();
    headline = stripped.length <= 36 ? stripped : stripped.slice(0, 34).trim() + '…';
  }

  const isLight = theme.overlayTint === 'light';
  const backgroundPrompt = isLight
    ? 'Ultra-clean minimalist studio fintech promotional banner background, bright crisp white left side negative space with subtle soft emerald and navy glassmorphic curved waves, sleek hovering 3D smartphone notification emblem and glowing geometric coin/message icons positioned strictly on the right 40 percent, soft diffused studio lighting, delicate depth shadows, modern agency commercial graphic design, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos'
    : layout === 'center-luxury'
    ? 'Symmetrical luxury editorial banner background, rich dark velvet navy and warm subtle golden bokeh ambient lights softly framing the edges, delicate geometric ornamental linework near corners, deep smooth uncluttered gradient center for typography, cinematic studio lighting, ultra-sharp commercial elegance, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos'
    : 'Agency-grade modern commercial advertisement banner background, rich deep royal gradient sweeping across the left 58 percent as smooth uncluttered negative space for typography, sleek sculptural 3D tech hero objects and luminous glassmorphic elements arranged strictly on the right 42 percent with dramatic cyan and warm rim lighting, subtle floating reflections and shallow depth of field, high-craft studio photography aesthetic, strictly no text, no letters, no words, no numbers, no Bengali or Hindi or Devanagari script, no signage, no watermark, no logos';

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

export const parseAiPosterPlanJson = (rawText: string, rawPrompt: string): BengaliPosterPlan | null => {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*|^```\s*|```$/gi, '')
    .trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const o = JSON.parse(match[0]) as Record<string, unknown>;
    const fallback = buildFallbackPosterPlan(rawPrompt);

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
    const layout: BengaliPosterPlan['layout'] =
      layoutRaw === 'hero-left' ||
      layoutRaw === 'glass-showcase' ||
      layoutRaw === 'editorial-bold' ||
      layoutRaw === 'center-luxury' ||
      layoutRaw === 'diagonal-promo'
        ? layoutRaw
        : fallback.layout;

    const fontFamily: BengaliPosterPlan['fontFamily'] = o.fontFamily === 'serif' ? 'serif' : 'sans';
    const lpRaw = String(o.logoPlacement || fallback.logoPlacement);
    const logoPlacement: BengaliPosterPlan['logoPlacement'] =
      lpRaw === 'top-right' || lpRaw === 'top-center' ? lpRaw : 'top-left';

    const clampStr = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const headline = clampStr(o.headline, 68) || fallback.copy.headline;
    const rawHighlights = Array.isArray(o.highlights)
      ? o.highlights.map((x) => clampStr(x, 34)).filter(Boolean).slice(0, 3)
      : fallback.copy.highlights;

    let bgPrompt = clampStr(o.backgroundPrompt, 950) || fallback.backgroundPrompt;
    if (!/no text/i.test(bgPrompt)) {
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
        footerTag: clampStr(o.footerTag, 48),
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
  const pad = Math.round(Math.min(W, H) * 0.045);

  let scrim = '';
  if (layout === 'center-luxury') {
    scrim = isLight
      ? `<radialGradient id="sc" cx="50%" cy="50%" r="72%">
           <stop offset="0%" stop-color="#ffffff" stop-opacity="0.93"/>
           <stop offset="55%" stop-color="#f8fafc" stop-opacity="0.72"/>
           <stop offset="100%" stop-color="${theme.accentHex}" stop-opacity="0.18"/>
         </radialGradient>`
      : `<radialGradient id="sc" cx="50%" cy="50%" r="72%">
           <stop offset="0%" stop-color="${baseDark}" stop-opacity="0.82"/>
           <stop offset="58%" stop-color="${baseDark}" stop-opacity="0.62"/>
           <stop offset="100%" stop-color="#020617" stop-opacity="0.88"/>
         </radialGradient>`;
  } else if (layout === 'glass-showcase') {
    scrim = `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isLight ? '#ffffff' : baseDark}" stop-opacity="${isLight ? '0.78' : '0.74'}"/>
      <stop offset="100%" stop-color="${isLight ? '#f1f5f9' : '#020617'}" stop-opacity="${isLight ? '0.52' : '0.58'}"/>
    </linearGradient>`;
  } else {
    // Directional left-to-right readability scrim (leaves right hero subject shining brightly!)
    scrim = isLight
      ? `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="0%">
           <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
           <stop offset="44%" stop-color="#ffffff" stop-opacity="0.88"/>
           <stop offset="64%" stop-color="#ffffff" stop-opacity="0.22"/>
           <stop offset="100%" stop-color="#ffffff" stop-opacity="0.02"/>
         </linearGradient>`
      : `<linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="0%">
           <stop offset="0%" stop-color="${baseDark}" stop-opacity="0.95"/>
           <stop offset="44%" stop-color="${baseDark}" stop-opacity="0.86"/>
           <stop offset="66%" stop-color="${baseDark}" stop-opacity="0.24"/>
           <stop offset="100%" stop-color="${baseDark}" stop-opacity="0.02"/>
         </linearGradient>`;
  }

  // Extra layout accent graphics
  let accents = '';
  if (layout === 'diagonal-promo') {
    accents += `<polygon points="0,0 ${Math.round(W * 0.62)},0 ${Math.round(W * 0.46)},${H} 0,${H}" fill="${rgba(baseDark, isLight ? 0.55 : 0.32)}"/>`;
    accents += `<line x1="${Math.round(W * 0.62)}" y1="0" x2="${Math.round(W * 0.46)}" y2="${H}" stroke="${rgba(theme.accentHex, 0.48)}" stroke-width="3"/>`;
  } else if (layout === 'editorial-bold') {
    accents += `<rect x="${pad}" y="${pad}" width="6" height="${H - pad * 2}" rx="3" fill="url(#accGrad)"/>`;
  } else if (layout === 'glass-showcase') {
    const gw = Math.round(W * (W > H ? 0.62 : 0.88));
    const gh = Math.round(H * 0.82);
    const gx = Math.round(W > H ? pad * 1.15 : (W - gw) / 2);
    const gy = Math.round((H - gh) / 2);
    accents += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="28" fill="${isLight ? 'rgba(255,255,255,0.74)' : 'rgba(9,18,38,0.68)'}" stroke="${isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.18)'}" stroke-width="2"/>`;
  }

  // Subtle agency frame border + soft ambient corner glow + delicate geometric dots
  const frameStroke = isLight ? rgba('#0f172a', 0.08) : rgba('#ffffff', 0.12);
  const orbX = layout === 'center-luxury' ? W / 2 : Math.round(W * 0.18);
  const orbY = Math.round(H * 0.16);
  const orbR = Math.round(Math.max(W, H) * 0.34);

  const dotGroup: string[] = [];
  if (layout !== 'center-luxury') {
    const startX = Math.round(W * 0.032);
    const startY = Math.round(H * 0.055);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        dotGroup.push(
          `<circle cx="${startX + col * 16}" cy="${startY + row * 16}" r="1.8" fill="${rgba(theme.accentHex, isLight ? 0.16 : 0.20)}"/>`
        );
      }
    }
  }

  return Buffer.from(
    `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${scrim}
        <linearGradient id="accGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.accentHex}"/>
          <stop offset="100%" stop-color="${theme.accent2Hex}"/>
        </linearGradient>
        <radialGradient id="orb" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${theme.accentHex}" stop-opacity="${isLight ? '0.10' : '0.19'}"/>
          <stop offset="100%" stop-color="${theme.accentHex}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#sc)"/>
      <circle cx="${orbX}" cy="${orbY}" r="${orbR}" fill="url(#orb)"/>
      ${accents}
      ${dotGroup.join('')}
      <rect x="${Math.round(pad * 0.5)}" y="${Math.round(pad * 0.5)}" width="${W - pad}" height="${H - pad}" rx="20" fill="none" stroke="${frameStroke}" stroke-width="1.5"/>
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

export interface ComposePosterInput {
  backgroundImageDataUrl: string;
  width: number;
  height: number;
  plan: BengaliPosterPlan;
  logoBase64?: string;
  logoMimeType?: string;
}

export async function composeBengaliPoster(input: ComposePosterInput): Promise<string> {
  const { width: W, height: H, plan } = input;
  const { theme, layout, copy, fontFamily } = plan;
  const isLight = theme.overlayTint === 'light';
  const isPortrait = H > W * 1.15;
  const isSquare = Math.abs(W - H) < 80;

  // Decode AI background
  const bgMatch = String(input.backgroundImageDataUrl || '').match(/^data:image\/[^;]+;base64,([A-Za-z0-9+/=\s]+)$/i);
  const bgBuf = bgMatch ? Buffer.from(bgMatch[1].replace(/\s+/g, ''), 'base64') : null;

  let baseCanvas = bgBuf
    ? sharp(bgBuf).resize(W, H, { fit: 'cover', position: 'attention' })
    : sharp({
        create: {
          width: W,
          height: H,
          channels: 4,
          background: { ...hexToRgb(theme.primaryHex), alpha: 1 },
        },
      });

  const overlays: OverlayOptions[] = [];

  // Layer 2: Directional readability scrim + agency graphic accents
  overlays.push({ input: buildBackdropDesignOverlaySvg(W, H, plan, isLight), top: 0, left: 0 });

  // Measure layout zone for typography
  const padX = Math.round(W * (layout === 'editorial-bold' ? 0.088 : layout === 'glass-showcase' ? (W > H ? 0.085 : 0.11) : 0.068));
  const topPad = Math.round(H * 0.07);
  const bottomPad = Math.round(H * 0.065);
  const isCentered = layout === 'center-luxury';
  const textZoneWidth = isCentered
    ? Math.round(W * 0.80)
    : isPortrait
    ? Math.round(W * 0.82)
    : layout === 'glass-showcase'
    ? Math.round(W * 0.52)
    : Math.round(W * 0.56);

  // Layer 3: Optional attached Brand Logo Badge
  let logoBottomY = topPad;
  if (input.logoBase64) {
    const logoSize = Math.round(Math.min(W, H) * (isPortrait ? 0.115 : 0.11));
    const badge = await buildLogoBadge(Buffer.from(input.logoBase64, 'base64'), logoSize);
    if (badge) {
      const lx =
        plan.logoPlacement === 'top-right'
          ? W - padX - badge.width
          : plan.logoPlacement === 'top-center'
          ? Math.round((W - badge.width) / 2)
          : padX;
      const ly = topPad;
      // Soft diffused Gaussian drop shadow behind brand logo badge
      const shPad = 14;
      const shW = badge.width + shPad * 2;
      const shH = badge.height + shPad * 2;
      const shSvg = Buffer.from(
        `<svg width="${shW}" height="${shH}" xmlns="http://www.w3.org/2000/svg">
          <defs><filter id="bs" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter></defs>
          <rect x="${shPad}" y="${shPad + 4}" width="${badge.width}" height="${badge.height}" rx="${Math.round(badge.width * 0.24)}" fill="rgba(2,6,23,${isLight ? '0.16' : '0.42'})" filter="url(#bs)"/>
        </svg>`
      );
      overlays.push({ input: shSvg, top: Math.max(0, ly - shPad), left: Math.max(0, lx - shPad) });
      overlays.push({ input: badge.buffer, top: ly, left: lx });
      if (plan.logoPlacement === 'top-left' || plan.logoPlacement === 'top-center' || isCentered) {
        logoBottomY = ly + badge.height + Math.round(H * 0.032);
      }
    }
  }

  // Layer 4: Build & measure typography blocks dynamically (zero overlap guaranteed!)
  const minDim = Math.min(W, H);
  const headlineScale = copy.headline.length > 32 ? 0.056 : copy.headline.length > 20 ? 0.068 : isSquare ? 0.074 : 0.082;
  const baseHeadlinePx = Math.max(30, Math.round(minDim * headlineScale));
  const subPx = Math.max(20, Math.round(minDim * (isPortrait ? 0.044 : 0.046)));
  const bodyPx = Math.max(15, Math.round(minDim * 0.028));
  const pillPx = Math.max(14, Math.round(minDim * 0.025));
  const ctaPx = Math.max(16, Math.round(minDim * 0.029));

  const alignMode: 'left' | 'centre' = isCentered ? 'centre' : 'left';
  type FlowItem = { res: TextRenderResult; gapAfter: number };
  const flowItems: FlowItem[] = [];

  if (copy.eyebrow) {
    const eyebrowPill = await buildPillComponent({
      text: copy.eyebrow,
      fontSize: pillPx,
      textColor: theme.badgeTextHex,
      bgColor: isLight ? rgba(theme.accentHex, 0.12) : rgba(theme.badgeBgHex, 0.92),
      borderColor: rgba(theme.accentHex, isLight ? 0.35 : 0.45),
      dotColor: theme.accentHex,
      family: fontFamily,
      bold: true,
      maxWidth: textZoneWidth,
    });
    if (eyebrowPill) flowItems.push({ res: eyebrowPill, gapAfter: Math.round(minDim * 0.026) });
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
      spacing: Math.round(baseHeadlinePx * 0.18),
    });
    if (hl) flowItems.push({ res: hl, gapAfter: Math.round(minDim * 0.018) });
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
      spacing: Math.round(subPx * 0.18),
    });
    if (sh) flowItems.push({ res: sh, gapAfter: Math.round(minDim * 0.022) });
  }

  // Crisp gradient accent divider rule
  const barW = Math.round(Math.min(textZoneWidth * 0.34, 140));
  const barH = Math.max(4, Math.round(minDim * 0.008));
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
  flowItems.push({ res: { buffer: barBuf, width: barW, height: barH }, gapAfter: Math.round(minDim * 0.026) });

  if (copy.bodyLine) {
    const bodyRes = await renderPangoTextBlock({
      text: copy.bodyLine,
      fontSize: bodyPx,
      color: theme.mutedHex,
      bold: false,
      family: fontFamily,
      maxWidth: textZoneWidth,
      align: alignMode,
      spacing: Math.round(bodyPx * 0.25),
    });
    if (bodyRes) flowItems.push({ res: bodyRes, gapAfter: Math.round(minDim * 0.026) });
  }

  // Highlight chips row (e.g. ["SMS ও WhatsApp", "১০০% নিরাপদ"])
  if (copy.highlights.length > 0) {
    const chipPromises = copy.highlights.slice(0, 3).map((txt) =>
      buildPillComponent({
        text: txt,
        fontSize: Math.max(13, Math.round(pillPx * 0.92)),
        textColor: isLight ? '#0f172a' : '#f1f5f9',
        bgColor: isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.11)',
        borderColor: isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.22)',
        family: fontFamily,
        bold: true,
        maxWidth: Math.round(textZoneWidth * 0.92),
      })
    );
    const chips = (await Promise.all(chipPromises)).filter((c): c is TextRenderResult => Boolean(c));
    if (chips.length > 0) {
      const gap = 12;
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
      flowItems.push({ res: { buffer: chipsRowBuf, width: textZoneWidth, height: totalChipsH }, gapAfter: Math.round(minDim * 0.028) });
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
      padY: Math.round(ctaPx * 0.52),
      maxWidth: textZoneWidth,
    });
    if (ctaPill) flowItems.push({ res: ctaPill, gapAfter: 0 });
  }

  // Reserve footer space if footerTag present
  const footerReserve = copy.footerTag ? Math.round(minDim * 0.068) : 0;
  const availableTop = logoBottomY;
  const availableBottom = H - bottomPad - footerReserve;
  const availableH = Math.max(120, availableBottom - availableTop);
  const totalStackH = flowItems.reduce((sum, item, idx) => sum + item.res.height + (idx < flowItems.length - 1 ? item.gapAfter : 0), 0);

  // Vertically center the stack comfortably in the available safe zone
  let curY = availableTop + Math.max(0, Math.round((availableH - totalStackH) * 0.48));
  if (curY + totalStackH > availableBottom) {
    curY = Math.max(availableTop, availableBottom - totalStackH);
  }

  for (const item of flowItems) {
    const x = isCentered ? Math.round((W - item.res.width) / 2) : padX;
    overlays.push({ input: item.res.buffer, top: Math.round(curY), left: Math.max(0, x) });
    curY += item.res.height + item.gapAfter;
  }

  // Optional subtle footer brand line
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
