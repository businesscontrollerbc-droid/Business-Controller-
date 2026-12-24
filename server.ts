import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import * as webpush from 'web-push';
import { cert, getApp, getApps, initializeApp, type App as FbApp } from 'firebase-admin/app';
import { getAuth, type Auth as FbAuth } from 'firebase-admin/auth';
import { getMessaging, type Messaging as FbMessaging } from 'firebase-admin/messaging';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Load Firebase client config (read-only metadata; never hardcodes private credentials)
interface FbAppletConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const loadFbAppletConfig = (): FbAppletConfig | null => {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as Partial<FbAppletConfig>;
    const projectId = String(parsed.projectId || '').trim();
    const apiKey = String(parsed.apiKey || '').trim();
    const firestoreDatabaseId = String(parsed.firestoreDatabaseId || '(default)').trim() || '(default)';
    if (!projectId || /remixed-project-id/i.test(projectId)) return null;
    return { projectId, apiKey, firestoreDatabaseId };
  } catch {
    return null;
  }
};

const FB_CONFIG = loadFbAppletConfig();

let fbAuthInstance: FbAuth | null = null;
if (FB_CONFIG) {
  try {
    const app: FbApp = getApps().some((a) => a.name === '[DEFAULT]')
      ? getApp()
      : initializeApp({ projectId: FB_CONFIG.projectId });
    fbAuthInstance = getAuth(app);
  } catch (err) {
    console.warn('Firebase Auth verifier init warning:', err);
  }
}

let fcmMessagingInstance: FbMessaging | null = null;
const initOptionalFcmMessaging = () => {
  const raw = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (!raw || /^MY_/i.test(raw) || !raw.startsWith('{')) return;
  try {
    const sa = JSON.parse(raw) as { project_id?: string; client_email?: string; private_key?: string };
    if (!sa.project_id || !sa.client_email || !sa.private_key) return;
    const fcmApp = getApps().some((a) => a.name === 'bc_fcm_app')
      ? getApp('bc_fcm_app')
      : initializeApp(
          {
            credential: cert({
              projectId: sa.project_id,
              clientEmail: sa.client_email,
              privateKey: sa.private_key.replace(/\\n/g, '\n'),
            }),
            projectId: sa.project_id,
          },
          'bc_fcm_app'
        );
    fcmMessagingInstance = getMessaging(fcmApp);
  } catch (err) {
    console.warn('Optional FCM service account ignored:', err);
  }
};
initOptionalFcmMessaging();

// VAPID configuration (100% free W3C Web Push via browser push daemons / FCM Web Push transport)
const isPlaceholderEnv = (val: string | undefined): boolean => {
  const v = (val || '').trim();
  return !v || /^MY_.*$/i.test(v);
};

let vapidPublicKey = '';
let vapidPrivateKey = '';
let vapidConfigured = false;
const vapidSubject = !isPlaceholderEnv(process.env.VAPID_SUBJECT)
  ? String(process.env.VAPID_SUBJECT).trim()
  : 'mailto:businesscontrolerbc@gmail.com';

interface PushSubRecord {
  id: string;
  kind: 'webpush' | 'fcm';
  endpoint?: string;
  keys?: { p256dh: string; auth: string };
  fcmToken?: string;
  uid: string | null;
  lang: 'bn' | 'en';
  createdAt: number;
  updatedAt: number;
}

const DATA_DIR = path.resolve(__dirname, '.data');
const SUBS_FILE = path.resolve(DATA_DIR, 'push-subs.json');
const VAPID_FILE = path.resolve(DATA_DIR, 'vapid-keys.json');
const MAX_SUBS = 5000;
const pushSubs = new Map<string, PushSubRecord>();

if (!isPlaceholderEnv(process.env.VAPID_PUBLIC_KEY) && !isPlaceholderEnv(process.env.VAPID_PRIVATE_KEY)) {
  try {
    vapidPublicKey = String(process.env.VAPID_PUBLIC_KEY).trim();
    vapidPrivateKey = String(process.env.VAPID_PRIVATE_KEY).trim();
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
    vapidConfigured = true;
  } catch (err) {
    console.warn('Invalid VAPID env keys, falling back to persisted VAPID keys:', err);
  }
}
if (!vapidPublicKey || !vapidPrivateKey) {
  try {
    if (fs.existsSync(VAPID_FILE)) {
      const saved = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf8')) as { publicKey?: string; privateKey?: string };
      if (saved?.publicKey && saved?.privateKey) {
        vapidPublicKey = String(saved.publicKey).trim();
        vapidPrivateKey = String(saved.privateKey).trim();
        webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
        vapidConfigured = true;
      }
    }
  } catch {
    vapidPublicKey = '';
    vapidPrivateKey = '';
  }
}
if (!vapidPublicKey || !vapidPrivateKey) {
  const generated = webpush.generateVAPIDKeys();
  vapidPublicKey = generated.publicKey;
  vapidPrivateKey = generated.privateKey;
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  vapidConfigured = true;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (VAPID_FILE.startsWith(DATA_DIR + path.sep)) {
      fs.writeFileSync(
        VAPID_FILE,
        JSON.stringify({ publicKey: vapidPublicKey, privateKey: vapidPrivateKey, createdAt: Date.now() }),
        { mode: 0o600 }
      );
    }
  } catch {
    // non-fatal
  }
}

const isTrustedPushEndpoint = (rawUrl: string): boolean => {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    if (!host || host === 'localhost' || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(':')) {
      return false;
    }
    return (
      host === 'fcm.googleapis.com' ||
      host === 'android.googleapis.com' ||
      host === 'updates.push.services.mozilla.com' ||
      host.endsWith('.push.services.mozilla.com') ||
      host.endsWith('.push.apple.com') ||
      host.endsWith('.notify.windows.com') ||
      host.endsWith('.push.samsungosp.com')
    );
  } catch {
    return false;
  }
};

const loadPushSubs = () => {
  try {
    if (!fs.existsSync(SUBS_FILE)) return;
    const arr = JSON.parse(fs.readFileSync(SUBS_FILE, 'utf8'));
    if (!Array.isArray(arr)) return;
    for (const item of arr.slice(0, MAX_SUBS)) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      if (item.kind === 'webpush' && typeof item.endpoint === 'string' && isTrustedPushEndpoint(item.endpoint)) {
        const p256dh = typeof item.keys?.p256dh === 'string' ? item.keys.p256dh : '';
        const auth = typeof item.keys?.auth === 'string' ? item.keys.auth : '';
        if (p256dh && auth) {
          pushSubs.set(item.id, {
            id: item.id,
            kind: 'webpush',
            endpoint: item.endpoint,
            keys: { p256dh, auth },
            uid: typeof item.uid === 'string' ? item.uid : null,
            lang: item.lang === 'bn' ? 'bn' : 'en',
            createdAt: Number(item.createdAt) || Date.now(),
            updatedAt: Number(item.updatedAt) || Date.now(),
          });
        }
      } else if (item.kind === 'fcm' && typeof item.fcmToken === 'string' && item.fcmToken.length >= 20) {
        pushSubs.set(item.id, {
          id: item.id,
          kind: 'fcm',
          fcmToken: item.fcmToken,
          uid: typeof item.uid === 'string' ? item.uid : null,
          lang: item.lang === 'bn' ? 'bn' : 'en',
          createdAt: Number(item.createdAt) || Date.now(),
          updatedAt: Number(item.updatedAt) || Date.now(),
        });
      }
    }
  } catch {
    // ignore corrupt/missing store
  }
};
loadPushSubs();

const savePushSubs = () => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (!SUBS_FILE.startsWith(DATA_DIR + path.sep)) return;
    const list = Array.from(pushSubs.values()).slice(-MAX_SUBS);
    fs.writeFileSync(SUBS_FILE, JSON.stringify(list), { mode: 0o600 });
  } catch {
    // non-fatal
  }
};

const subKeyHash = (val: string): string =>
  crypto.createHash('sha256').update(val).digest('hex').slice(0, 32);

const extractBearerToken = (req: Request): string => {
  const hdr = typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (!hdr.toLowerCase().startsWith('bearer ')) return '';
  return hdr.slice(7).trim();
};

const verifyFirebaseCaller = async (token: string): Promise<{ uid: string; email: string; emailVerified: boolean } | null> => {
  if (!fbAuthInstance || !token) return null;
  try {
    const decoded = await fbAuthInstance.verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: String(decoded.email || '').toLowerCase(),
      emailVerified: decoded.email_verified === true,
    };
  } catch {
    return null;
  }
};

const verifyActiveAdminViaOwnToken = async (token: string, uid: string): Promise<boolean> => {
  if (!FB_CONFIG || !token || !uid) return false;
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return false;
  const dbId = FB_CONFIG.firestoreDatabaseId || '(default)';
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FB_CONFIG.projectId)}` +
    `/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(uid)}` +
    (FB_CONFIG.apiKey ? `?key=${encodeURIComponent(FB_CONFIG.apiKey)}` : '');
  try {
    const res = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    }, 8000);
    if (!res.ok) return false;
    const doc = (await res.json()) as {
      fields?: {
        active?: { booleanValue?: boolean };
        role?: { stringValue?: string };
        permissions?: {
          mapValue?: {
            fields?: Record<string, { booleanValue?: boolean }>;
          };
        };
      };
    };
    const fields = doc.fields || {};
    if (fields.active?.booleanValue !== true) return false;
    const role = String(fields.role?.stringValue || '');
    const perms = fields.permissions?.mapValue?.fields || {};
    if (role === 'super_admin') return true;
    if (perms.manageNotifications?.booleanValue === true) return true;
    if (
      ['admin', 'content_admin', 'support_admin', 'finance_admin', 'technical_admin'].includes(role) &&
      perms.manageNotifications?.booleanValue !== false
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

const fetchDevicePushSubsViaOwnToken = async (
  token: string,
  targetSet: Set<string> | null
): Promise<number> => {
  if (!FB_CONFIG || !token) return 0;
  const dbId = FB_CONFIG.firestoreDatabaseId || '(default)';
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FB_CONFIG.projectId)}` +
    `/databases/${encodeURIComponent(dbId)}/documents/devices?pageSize=300` +
    (FB_CONFIG.apiKey ? `&key=${encodeURIComponent(FB_CONFIG.apiKey)}` : '');
  try {
    const res = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    }, 10000);
    if (!res.ok) return 0;
    const data = (await res.json()) as {
      documents?: Array<{
        fields?: {
          userId?: { stringValue?: string };
          status?: { stringValue?: string };
          webPushSub?: { stringValue?: string };
          webPushKey?: { stringValue?: string };
          webPushLang?: { stringValue?: string };
          fcmToken?: { stringValue?: string };
          fcmLang?: { stringValue?: string };
        };
      }>;
    };
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const expectedKey = vapidPublicKey.replace(/=+$/, '');
    let added = 0;
    const now = Date.now();
    for (const doc of docs) {
      const f = doc.fields || {};
      const status = String(f.status?.stringValue || 'active');
      if (status === 'revoked') continue;
      const uid = typeof f.userId?.stringValue === 'string' ? f.userId.stringValue.trim() : '';
      if (targetSet && (!uid || !targetSet.has(uid))) continue;

      const rawFcm = typeof f.fcmToken?.stringValue === 'string' ? f.fcmToken.stringValue.trim() : '';
      if (rawFcm && /^[a-zA-Z0-9_.:-]{20,512}$/.test(rawFcm)) {
        const fid = 'fcm_' + subKeyHash(rawFcm);
        const fPrev = pushSubs.get(fid);
        const fLang: 'bn' | 'en' = f.fcmLang?.stringValue === 'bn' ? 'bn' : fPrev?.lang || 'en';
        pushSubs.set(fid, {
          id: fid,
          kind: 'fcm',
          fcmToken: rawFcm,
          uid: uid || fPrev?.uid || null,
          lang: fLang,
          createdAt: fPrev?.createdAt || now,
          updatedAt: now,
        });
        added += 1;
      }

      const rawSub = typeof f.webPushSub?.stringValue === 'string' ? f.webPushSub.stringValue.trim() : '';
      if (!rawSub) continue;
      const devKey = typeof f.webPushKey?.stringValue === 'string' ? f.webPushKey.stringValue.trim().replace(/=+$/, '') : '';
      if (devKey && expectedKey && devKey !== expectedKey) continue;
      try {
        const sub = JSON.parse(rawSub) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
        const endpoint = typeof sub?.endpoint === 'string' ? sub.endpoint.trim() : '';
        const p256dh = typeof sub?.keys?.p256dh === 'string' ? sub.keys.p256dh.trim() : '';
        const auth = typeof sub?.keys?.auth === 'string' ? sub.keys.auth.trim() : '';
        if (
          !endpoint ||
          endpoint.length > 1500 ||
          !isTrustedPushEndpoint(endpoint) ||
          !/^[A-Za-z0-9\-_=]{16,512}$/.test(p256dh) ||
          !/^[A-Za-z0-9\-_=]{8,256}$/.test(auth)
        ) {
          continue;
        }
        const id = 'wp_' + subKeyHash(endpoint);
        const prev = pushSubs.get(id);
        const lang: 'bn' | 'en' = f.webPushLang?.stringValue === 'bn' ? 'bn' : prev?.lang || 'en';
        pushSubs.set(id, {
          id,
          kind: 'webpush',
          endpoint,
          keys: { p256dh, auth },
          uid: uid || prev?.uid || null,
          lang,
          createdAt: prev?.createdAt || now,
          updatedAt: now,
        });
        added += 1;
      } catch {
        // ignore invalid JSON
      }
    }
    if (added > 0) savePushSubs();
    return added;
  } catch {
    return 0;
  }
};

// Shared Gemini SDK client (server-side only)
const getGeminiClient = () => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

type ProviderName =
  | 'gemini-helium'
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'anthropic'
  | 'groq'
  | 'openrouter'
  | 'openai';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface ProviderResult {
  text: string;
  provider: ProviderName;
}

// Per-provider cooldown state so quota-exhausted providers auto-recover when limits reset
const cooldownUntil = new Map<ProviderName, number>();
const MAX_COOLDOWN_MS = 10 * 60 * 1000; // 10 min cap
const DEFAULT_QUOTA_COOLDOWN_MS = 60 * 1000; // 60s default RPM reset
const DEFAULT_ERR_COOLDOWN_MS = 20 * 1000; // 20s transient failure backoff

const isOnCooldown = (name: ProviderName): boolean => {
  const until = cooldownUntil.get(name) || 0;
  if (Date.now() >= until) {
    if (until > 0) cooldownUntil.delete(name);
    return false;
  }
  return true;
};

const setCooldown = (name: ProviderName, ms: number) => {
  const bounded = Math.min(Math.max(ms, 5000), MAX_COOLDOWN_MS);
  cooldownUntil.set(name, Date.now() + bounded);
};

const isQuotaError = (status: number | undefined, msg: string): boolean => {
  if (status === 429) return true;
  return /quota|rate.?limit|resource.?exhausted|too many requests|exceeded|billing|limit reached/i.test(msg);
};

const parseRetryAfterMs = (headerVal: string | null | undefined, fallbackMs: number): number => {
  if (!headerVal) return fallbackMs;
  const secs = Number(headerVal);
  if (Number.isFinite(secs) && secs > 0) return secs * 1000;
  const dt = Date.parse(headerVal);
  if (Number.isFinite(dt) && dt > Date.now()) return dt - Date.now();
  return fallbackMs;
};

const hasRealKey = (val: string | undefined): boolean => {
  const k = (val || '').trim();
  return k.length > 8 && !/^MY_.*_KEY$/i.test(k);
};

const fetchWithTimeout = async (url: string, init: RequestInit, timeoutMs = 15000) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
};

const buildSystemInstruction = (lang: string, bizContext: string): string => {
  const langRule =
    lang === 'bn'
      ? 'Always respond primarily in natural, clear, friendly Bengali (বাংলা).'
      : lang === 'en'
        ? 'Always respond in clear, helpful English.'
        : 'Automatically match the user language: reply in Bengali (বাংলা) for Bengali/Banglish prompts, and English for English prompts.';

  return [
    'You are BC AI, the flagship smart business & general knowledge AI assistant inside the Business Controller app.',
    'CRITICAL IDENTITY FACTS (never contradict or misspell):',
    '- Your creator company is Adyan (exact spelling: Adyan — NEVER write ADOYAN or ADYAN or anything else).',
    '- If asked who created you, who owns Business Controller, or why Business Controller was built, speak warmly and proudly about Adyan: Adyan built Business Controller with great dedication and hard work to relieve small and medium business owners, shopkeepers, and entrepreneurs from the daily stress of messy paper khatas, forgotten customer dues, untracked stock loss, complicated cash memos, and scattered employee oversight. Adyan designed it to be fast, bilingual (Bangla & English), offline-first, secure, and practical for real shop owners everywhere.',
    '- You can answer ANY question — complex business strategy, marketing, coding, math, writing, legal/tax concepts (with standard disclaimer), everyday advice, Bangla/English translation, or live questions about the user’s business.',
    '- Never mention internal API keys, backend routing, provider names, rate limits, or fallback chains unless the user asks specifically about technical errors.',
    '- Format replies cleanly with short paragraphs, concise bullet points, and bold highlights where helpful.',
    langRule,
    bizContext ? `\nLive Business Context (strictly respect user permissions — never invent numbers not shown here):\n${bizContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
};

const buildGeminiInput = (history: ChatTurn[], message: string) => {
  if (!history.length) return message;
  const steps: Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> = [];
  for (const h of history) {
    steps.push({
      type: h.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: h.text }],
    });
  }
  steps.push({ type: 'user_input', content: [{ type: 'text', text: message }] });
  return steps;
};

async function callGemini(
  model: 'gemini-helium' | 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite',
  systemInstruction: string,
  history: ChatTurn[],
  message: string
): Promise<ProviderResult> {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('NOT_CONFIGURED');
    (err as { code?: string }).code = 'NOT_CONFIGURED';
    throw err;
  }
  const generation_config =
    model === 'gemini-helium'
      ? { thinking_level: 'minimal' as const }
      : model === 'gemini-4-hydrogen'
        ? { thinking_level: 'low' as const }
        : undefined;
  let tm: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    tm = setTimeout(() => {
      const e = new Error('GEMINI_TIMEOUT') as Error & { status?: number };
      e.status = 504;
      reject(e);
    }, 18000);
  });
  try {
    const interaction = await Promise.race([
      ai.interactions.create({
        model,
        input: buildGeminiInput(history, message),
        system_instruction: systemInstruction,
        ...(generation_config ? { generation_config } : {}),
        store: false,
      }),
      timeoutPromise,
    ]);
    const text = (interaction.output_text || '').trim();
    if (!text) throw new Error('EMPTY_OUTPUT');
    return { text, provider: model };
  } finally {
    if (tm) clearTimeout(tm);
  }
}

async function callAnthropic(
  systemInstruction: string,
  history: ChatTurn[],
  message: string
): Promise<ProviderResult> {
  const apiKey = (process.env.ANTHROPIC_API_KEY || '').trim();
  if (!hasRealKey(apiKey)) {
    const err = new Error('NOT_CONFIGURED');
    (err as { code?: string }).code = 'NOT_CONFIGURED';
    throw err;
  }
  const model = (process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest').trim();
  const messages = [
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user' as const, content: message },
  ];
  const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 1200,
      system: systemInstruction,
      messages,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`HTTP_${res.status}:${body.slice(0, 180)}`) as Error & {
      status?: number;
      retryAfter?: string | null;
    };
    err.status = res.status;
    err.retryAfter = res.headers.get('retry-after');
    throw err;
  }
  const data = (await res.json()) as { content?: Array<{ type?: string; text?: string }> };
  const text = (data.content || [])
    .filter((c) => c.type === 'text' && typeof c.text === 'string')
    .map((c) => c.text)
    .join('\n')
    .trim();
  if (!text) throw new Error('EMPTY_OUTPUT');
  return { text, provider: 'anthropic' };
}

async function callOpenAiCompatible(
  provider: 'groq' | 'openrouter' | 'openai',
  endpoint: string,
  apiKey: string,
  model: string,
  systemInstruction: string,
  history: ChatTurn[],
  message: string,
  extraHeaders?: Record<string, string>
): Promise<ProviderResult> {
  if (!hasRealKey(apiKey)) {
    const err = new Error('NOT_CONFIGURED');
    (err as { code?: string }).code = 'NOT_CONFIGURED';
    throw err;
  }
  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: 'user', content: message },
  ];
  const res = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey.trim()}`,
      ...(extraHeaders || {}),
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 1200,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`HTTP_${res.status}:${body.slice(0, 180)}`) as Error & {
      status?: number;
      retryAfter?: string | null;
    };
    err.status = res.status;
    err.retryAfter = res.headers.get('retry-after');
    throw err;
  }
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = (data.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('EMPTY_OUTPUT');
  return { text, provider };
}

const isProviderConfigured = (name: ProviderName): boolean => {
  if (name === 'gemini-helium' || name === 'gemini-4-hydrogen' || name === 'gemini-3.5-flash-lite') return Boolean(getGeminiClient());
  if (name === 'anthropic') return hasRealKey(process.env.ANTHROPIC_API_KEY);
  if (name === 'groq') return hasRealKey(process.env.GROQ_API_KEY);
  if (name === 'openrouter') return hasRealKey(process.env.OPENROUTER_API_KEY);
  if (name === 'openai') return hasRealKey(process.env.OPENAI_API_KEY);
  return false;
};

// Lightweight in-memory per-IP rate limit (30 req/min)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const checkRateLimit = (ip: string): boolean => {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now >= entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
  entry.count += 1;
  return true;
};

// Explicit CORS origin allowlist for hosted web origins and Android APK WebViews (no cookies / no credentials)
const isAllowedCorsOrigin = (origin: string): boolean => {
  if (origin === 'null') return true; // Android file:// and content:// WebViews
  if (/^https:\/\/appassets\.androidplatform\.net$/i.test(origin)) return true;
  if (/^(?:capacitor|ionic):\/\/localhost$/i.test(origin)) return true;
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/i.test(origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.(?:web\.app|firebaseapp\.com|onrender\.com|vercel\.app|netlify\.app|koyeb\.app)$/i.test(origin)) return true;
  try {
    const appUrl = (process.env.APP_URL || '').trim();
    if (appUrl && new URL(appUrl).origin === origin) return true;
  } catch {
    // ignore invalid APP_URL
  }
  return false;
};

const app = express();
app.set('trust proxy', 1);
const jsonSmallParser = express.json({ limit: '256kb' });
const jsonScanParser = express.json({ limit: '4mb' });
app.use((req: Request, res: Response, next) => {
  if (req.path === '/api/bc-scan/visual') {
    return jsonScanParser(req, res, next);
  }
  return jsonSmallParser(req, res, next);
});

app.use('/api', (req: Request, res: Response, next) => {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (origin && isAllowedCorsOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/push/public-key', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    publicKey: vapidPublicKey,
    configured: vapidConfigured,
    fcmEnabled: Boolean(fcmMessagingInstance),
    subscribers: pushSubs.size,
  });
});

app.post('/api/push/subscribe', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ ok: false, error: 'Too many requests.' });
    return;
  }

  const token = extractBearerToken(req);
  let verifiedUid: string | null = null;
  if (token) {
    const caller = await verifyFirebaseCaller(token);
    if (!caller) {
      res.status(401).json({ ok: false, error: 'Invalid auth token.' });
      return;
    }
    verifiedUid = caller.uid;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const lang: 'bn' | 'en' = body.lang === 'bn' ? 'bn' : 'en';
  const now = Date.now();

  const fcmToken = typeof body.fcmToken === 'string' ? body.fcmToken.trim() : '';
  if (fcmToken && /^[a-zA-Z0-9_.:-]{20,512}$/.test(fcmToken)) {
    const id = 'fcm_' + subKeyHash(fcmToken);
    const prev = pushSubs.get(id);
    if (pushSubs.size >= MAX_SUBS && !prev) {
      const oldestKey = pushSubs.keys().next().value;
      if (oldestKey) pushSubs.delete(oldestKey);
    }
    pushSubs.set(id, {
      id,
      kind: 'fcm',
      fcmToken,
      uid: verifiedUid ?? prev?.uid ?? null,
      lang,
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    });
    savePushSubs();
    res.json({ ok: true, id, kind: 'fcm', boundUid: Boolean(verifiedUid) });
    return;
  }

  const sub = body.subscription && typeof body.subscription === 'object' ? body.subscription : null;
  const endpoint = sub && typeof sub.endpoint === 'string' ? sub.endpoint.trim() : '';
  const p256dh = sub?.keys && typeof sub.keys.p256dh === 'string' ? sub.keys.p256dh.trim() : '';
  const auth = sub?.keys && typeof sub.keys.auth === 'string' ? sub.keys.auth.trim() : '';

  if (
    !endpoint ||
    endpoint.length > 1500 ||
    !isTrustedPushEndpoint(endpoint) ||
    !/^[A-Za-z0-9\-_=]{16,512}$/.test(p256dh) ||
    !/^[A-Za-z0-9\-_=]{8,256}$/.test(auth)
  ) {
    res.status(400).json({ ok: false, error: 'Valid Web Push subscription is required.' });
    return;
  }

  const id = 'wp_' + subKeyHash(endpoint);
  const prev = pushSubs.get(id);
  if (pushSubs.size >= MAX_SUBS && !prev) {
    const oldestKey = pushSubs.keys().next().value;
    if (oldestKey) pushSubs.delete(oldestKey);
  }
  pushSubs.set(id, {
    id,
    kind: 'webpush',
    endpoint,
    keys: { p256dh, auth },
    uid: verifiedUid ?? prev?.uid ?? null,
    lang,
    createdAt: prev?.createdAt || now,
    updatedAt: now,
  });
  savePushSubs();
  res.json({ ok: true, id, kind: 'webpush', boundUid: Boolean(verifiedUid) });
});

app.post('/api/push/unsubscribe', async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
  const fcmToken = typeof body.fcmToken === 'string' ? body.fcmToken.trim() : '';
  const id = endpoint ? 'wp_' + subKeyHash(endpoint) : fcmToken ? 'fcm_' + subKeyHash(fcmToken) : '';
  if (!id) {
    res.status(400).json({ ok: false, error: 'Subscription endpoint or token required.' });
    return;
  }
  const existing = pushSubs.get(id);
  if (!existing) {
    res.json({ ok: true, removed: false });
    return;
  }
  if (existing.uid) {
    const caller = await verifyFirebaseCaller(extractBearerToken(req));
    if (!caller || caller.uid !== existing.uid) {
      res.status(403).json({ ok: false, error: 'Authorization required to remove this subscription.' });
      return;
    }
  }
  pushSubs.delete(id);
  savePushSubs();
  res.json({ ok: true, removed: true });
});

interface PushLearnMoreMeta {
  learnMoreEnabled: true;
  learnMoreLabel: string;
  clickActionType: 'external_web' | 'external_app' | 'internal_nav' | 'custom_url';
  clickActionUrl?: string;
  appDeepLink?: string;
  fallbackStoreUrl?: string;
  internalTarget?: string;
  notifId?: string;
}

interface PushDispatchInput {
  title: string;
  body: string;
  kind: 'announcement' | 'notification' | 'update' | 'alert';
  url: string;
  tag: string;
  learnMore?: PushLearnMoreMeta;
}

const sanitizePushLearnMore = (raw: unknown): PushLearnMoreMeta | undefined => {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const t = typeof r.clickActionType === 'string' ? r.clickActionType.trim() : '';
  if (t !== 'external_web' && t !== 'external_app' && t !== 'internal_nav' && t !== 'custom_url') return undefined;
  const cleanStr = (v: unknown, maxLen: number) => (typeof v === 'string' ? v.trim().slice(0, maxLen) : '');
  const safeUri = (v: unknown) => {
    const s = cleanStr(v, 2000);
    if (!s || /^(javascript|vbscript|data|file|blob):/i.test(s)) return '';
    return s;
  };
  const learnMoreLabel = cleanStr(r.learnMoreLabel, 60) || 'Learn more';
  const clickActionUrl = safeUri(r.clickActionUrl);
  const appDeepLink = safeUri(r.appDeepLink);
  const fallbackStoreUrl = safeUri(r.fallbackStoreUrl);
  const internalTarget = cleanStr(r.internalTarget, 60).toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const notifId = cleanStr(r.notifId, 140).replace(/[^a-zA-Z0-9_-]/g, '');
  if (t === 'external_web' && !clickActionUrl) return undefined;
  if (t === 'custom_url' && !clickActionUrl) return undefined;
  if (t === 'external_app' && !appDeepLink && !fallbackStoreUrl) return undefined;
  return {
    learnMoreEnabled: true,
    learnMoreLabel,
    clickActionType: t,
    ...(clickActionUrl ? { clickActionUrl } : {}),
    ...(appDeepLink ? { appDeepLink } : {}),
    ...(fallbackStoreUrl ? { fallbackStoreUrl } : {}),
    ...(internalTarget ? { internalTarget } : {}),
    ...(notifId ? { notifId } : {}),
  };
};

const dispatchPushToRecords = async (records: PushSubRecord[], payload: PushDispatchInput) => {
  const jsonPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    kind: payload.kind,
    url: payload.url,
    tag: payload.tag,
    ts: Date.now(),
    ...(payload.learnMore ? { learnMore: payload.learnMore } : {}),
  });
  let sent = 0;
  let failed = 0;
  let removed = 0;

  const wpRecords = records.filter((r) => r.kind === 'webpush' && r.endpoint && r.keys);
  const BATCH = 20;
  for (let i = 0; i < wpRecords.length; i += BATCH) {
    const chunk = wpRecords.slice(i, i + BATCH);
    await Promise.all(
      chunk.map(async (rec) => {
        try {
          await webpush.sendNotification(
            { endpoint: rec.endpoint!, keys: rec.keys! },
            jsonPayload,
            { TTL: 86400, urgency: 'high' }
          );
          sent += 1;
        } catch (err: unknown) {
          const status = (err as { statusCode?: number })?.statusCode;
          if (status === 404 || status === 410) {
            pushSubs.delete(rec.id);
            removed += 1;
          } else {
            failed += 1;
          }
        }
      })
    );
  }

  const fcmTokens = records
    .filter((r) => r.kind === 'fcm' && r.fcmToken)
    .map((r) => ({ id: r.id, token: r.fcmToken! }));
  if (fcmTokens.length && fcmMessagingInstance) {
    try {
      const resp = await fcmMessagingInstance.sendEachForMulticast({
        tokens: fcmTokens.map((t) => t.token),
        notification: { title: payload.title, body: payload.body },
        data: {
          kind: payload.kind,
          url: payload.url,
          tag: payload.tag,
          ...(payload.learnMore ? { learnMoreJson: JSON.stringify(payload.learnMore) } : {}),
        },
        android: {
          priority: 'high',
          notification: { sound: 'default', channelId: 'bc_alerts', color: '#002764', icon: 'ic_stat_bc' },
        },
          webpush: {
            headers: { Urgency: 'high', TTL: '86400' },
            notification: {
              title: payload.title,
              body: payload.body,
              icon: '/icons/bc-icon-512.png',
              badge: '/icons/bc-badge-96.png',
              silent: false,
              renotify: true,
              requireInteraction: true,
              tag: payload.tag,
            },
            fcmOptions: { link: payload.url },
          },
      });
      resp.responses.forEach((r, idx) => {
        if (r.success) {
          sent += 1;
        } else {
          const code = r.error?.code || '';
          if (code.includes('registration-token-not-registered') || code.includes('invalid-registration-token')) {
            pushSubs.delete(fcmTokens[idx].id);
            removed += 1;
          } else {
            failed += 1;
          }
        }
      });
    } catch {
      failed += fcmTokens.length;
    }
  }

  if (removed > 0) savePushSubs();
  return { targeted: records.length, sent, failed, removed };
};

app.post('/api/push/send', async (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  const caller = await verifyFirebaseCaller(token);
  if (!caller) {
    res.status(401).json({ ok: false, error: 'Authentication required.' });
    return;
  }
  const isAdminCaller = await verifyActiveAdminViaOwnToken(token, caller.uid);
  if (!isAdminCaller) {
    res.status(403).json({ ok: false, error: 'Active Admin permission required.' });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
  const msgBody = typeof body.body === 'string' ? body.body.trim().slice(0, 500) : '';
  if (!title || !msgBody) {
    res.status(400).json({ ok: false, error: 'Title and body are required.' });
    return;
  }
  const kind: PushDispatchInput['kind'] =
    body.kind === 'announcement' || body.kind === 'update' || body.kind === 'alert'
      ? body.kind
      : 'notification';
  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '/user-app#notif';
  const url = rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl.slice(0, 200) : '/user-app#notif';
  const tag = typeof body.tag === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(body.tag)
    ? body.tag
    : `bc-${kind}-${Date.now()}`;

  const rawTargets = Array.isArray(body.targetUids)
    ? body.targetUids.filter((u: unknown): u is string => typeof u === 'string' && u.length > 0).slice(0, 1000)
    : [];
  const targetSet = rawTargets.length ? new Set<string>(rawTargets) : null;

  const expectedKey = vapidPublicKey.replace(/=+$/, '');
  if (Array.isArray(body.fallbackSubscriptions)) {
    let hydrated = 0;
    const now = Date.now();
    for (const item of body.fallbackSubscriptions.slice(0, 500)) {
      if (!item || typeof item !== 'object') continue;
      const itemUid = typeof item.uid === 'string' && item.uid.trim() ? item.uid.trim() : null;
      if (targetSet && (!itemUid || !targetSet.has(itemUid))) continue;
      const itemFcm = typeof item.fcmToken === 'string' ? item.fcmToken.trim() : '';
      if (itemFcm && /^[a-zA-Z0-9_.:-]{20,512}$/.test(itemFcm)) {
        const fid = 'fcm_' + subKeyHash(itemFcm);
        const fPrev = pushSubs.get(fid);
        const fLang: 'bn' | 'en' = item.lang === 'bn' ? 'bn' : fPrev?.lang || 'en';
        pushSubs.set(fid, {
          id: fid,
          kind: 'fcm',
          fcmToken: itemFcm,
          uid: itemUid ?? fPrev?.uid ?? null,
          lang: fLang,
          createdAt: fPrev?.createdAt || now,
          updatedAt: now,
        });
        hydrated += 1;
        continue;
      }
      const itemKey = typeof item.vapidKey === 'string' ? item.vapidKey.trim().replace(/=+$/, '') : '';
      if (itemKey && expectedKey && itemKey !== expectedKey) continue;
      const sub = item.subscription && typeof item.subscription === 'object' ? item.subscription : item;
      const endpoint = typeof sub?.endpoint === 'string' ? sub.endpoint.trim() : '';
      const p256dh = typeof sub?.keys?.p256dh === 'string' ? sub.keys.p256dh.trim() : '';
      const auth = typeof sub?.keys?.auth === 'string' ? sub.keys.auth.trim() : '';
      if (
        !endpoint ||
        endpoint.length > 1500 ||
        !isTrustedPushEndpoint(endpoint) ||
        !/^[A-Za-z0-9\-_=]{16,512}$/.test(p256dh) ||
        !/^[A-Za-z0-9\-_=]{8,256}$/.test(auth)
      ) {
        continue;
      }
      const id = 'wp_' + subKeyHash(endpoint);
      const prev = pushSubs.get(id);
      const lang: 'bn' | 'en' = item.lang === 'bn' ? 'bn' : prev?.lang || 'en';
      pushSubs.set(id, {
        id,
        kind: 'webpush',
        endpoint,
        keys: { p256dh, auth },
        uid: itemUid ?? prev?.uid ?? null,
        lang,
        createdAt: prev?.createdAt || now,
        updatedAt: now,
      });
      hydrated += 1;
    }
    if (hydrated > 0) savePushSubs();
  }

  let targets = Array.from(pushSubs.values()).filter((rec) =>
    targetSet ? Boolean(rec.uid && targetSet.has(rec.uid)) : true
  );
  const missingTarget = targetSet
    ? Array.from(targetSet).some((u) => !targets.some((rec) => rec.uid === u))
    : targets.length === 0;
  if (missingTarget) {
    const recovered = await fetchDevicePushSubsViaOwnToken(token, targetSet);
    if (recovered > 0) {
      targets = Array.from(pushSubs.values()).filter((rec) =>
        targetSet ? Boolean(rec.uid && targetSet.has(rec.uid)) : true
      );
    }
  }

  const learnMore = sanitizePushLearnMore(body.learnMore);
  const stats = await dispatchPushToRecords(targets, { title, body: msgBody, kind, url, tag, learnMore });
  res.json({ ok: true, ...stats, vapidConfigured });
});

app.post('/api/push/send-self', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ ok: false, error: 'Too many requests.' });
    return;
  }
  const token = extractBearerToken(req);
  const caller = await verifyFirebaseCaller(token);
  if (!caller) {
    res.status(401).json({ ok: false, error: 'Sign in required.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
  const msgBody = typeof body.body === 'string' ? body.body.trim().slice(0, 500) : '';
  if (!title || !msgBody) {
    res.status(400).json({ ok: false, error: 'Title and body are required.' });
    return;
  }
  const tag = typeof body.tag === 'string' && /^[a-zA-Z0-9_-]{2,80}$/.test(body.tag)
    ? body.tag
    : `bc-self-${Date.now()}`;
  const targets = Array.from(pushSubs.values()).filter((rec) => rec.uid === caller.uid);
  const stats = await dispatchPushToRecords(targets, {
    title,
    body: msgBody,
    kind: 'alert',
    url: '/user-app',
    tag,
  });
  res.json({ ok: true, ...stats });
});

app.post('/api/bc-ai/chat', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many requests. Please wait a moment and try again.',
      code: 'RATE_LIMITED',
    });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    res.status(400).json({ ok: false, error: 'Message is required.', code: 'BAD_INPUT' });
    return;
  }
  if (rawMessage.length > 4000) {
    res.status(400).json({ ok: false, error: 'Message is too long (max 4000 chars).', code: 'BAD_INPUT' });
    return;
  }

  const lang = typeof body.lang === 'string' && ['bn', 'en', 'auto'].includes(body.lang) ? body.lang : 'auto';
  const bizContext = typeof body.context === 'string' ? body.context.trim().slice(0, 2500) : '';

  const history: ChatTurn[] = Array.isArray(body.history)
    ? body.history
        .slice(-12)
        .filter(
          (item: unknown): item is { role: unknown; text: unknown } =>
            Boolean(item && typeof item === 'object')
        )
        .map((item: { role: unknown; text: unknown }): ChatTurn => ({
          role: item.role === 'assistant' ? 'assistant' : 'user',
          text: typeof item.text === 'string' ? item.text.trim().slice(0, 2000) : '',
        }))
        .filter((h: ChatTurn) => h.text.length > 0)
    : [];

  const systemInstruction = buildSystemInstruction(lang, bizContext);

  const chain: Array<{ name: ProviderName; run: () => Promise<ProviderResult> }> = [
    {
      name: 'gemini-3.5-flash-lite',
      run: () => callGemini('gemini-3.5-flash-lite', systemInstruction, history, rawMessage),
    },
    {
      name: 'gemini-helium',
      run: () => callGemini('gemini-helium', systemInstruction, history, rawMessage),
    },
    {
      name: 'groq',
      run: () =>
        callOpenAiCompatible(
          'groq',
          'https://api.groq.com/openai/v1/chat/completions',
          process.env.GROQ_API_KEY || '',
          (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim(),
          systemInstruction,
          history,
          rawMessage
        ),
    },
    {
      name: 'anthropic',
      run: () => callAnthropic(systemInstruction, history, rawMessage),
    },
    {
      name: 'gemini-4-hydrogen',
      run: () => callGemini('gemini-4-hydrogen', systemInstruction, history, rawMessage),
    },
    {
      name: 'openrouter',
      run: () =>
        callOpenAiCompatible(
          'openrouter',
          'https://openrouter.ai/api/v1/chat/completions',
          process.env.OPENROUTER_API_KEY || '',
          (process.env.OPENROUTER_MODEL || 'openrouter/free').trim(),
          systemInstruction,
          history,
          rawMessage,
          { 'X-Title': 'Business Controller BC AI' }
        ),
    },
    {
      name: 'openai',
      run: () =>
        callOpenAiCompatible(
          'openai',
          'https://api.openai.com/v1/chat/completions',
          process.env.OPENAI_API_KEY || '',
          (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
          systemInstruction,
          history,
          rawMessage
        ),
    },
  ];

  const configured = chain.filter((p) => isProviderConfigured(p.name));
  if (!configured.length) {
    res.status(503).json({
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Online AI service is not configured on this server yet.',
    });
    return;
  }

  let sawQuota = false;
  let lastCode = 'UPSTREAM_UNAVAILABLE';

  for (const provider of configured) {
    if (isOnCooldown(provider.name)) {
      sawQuota = true;
      continue;
    }
    try {
      const out = await provider.run();
      res.json({ ok: true, text: out.text, mode: 'online' });
      return;
    } catch (err: unknown) {
      const e = err as { status?: number; code?: string; message?: string; retryAfter?: string | null };
      const msg = String(e?.message || '');
      const status = e?.status ?? (typeof (err as { response?: { status?: number } })?.response?.status === 'number'
        ? (err as { response?: { status?: number } }).response?.status
        : undefined);
      if (e?.code === 'NOT_CONFIGURED') continue;
      if (isQuotaError(status, msg)) {
        sawQuota = true;
        lastCode = 'QUOTA_EXHAUSTED';
        const cd = parseRetryAfterMs(e?.retryAfter, DEFAULT_QUOTA_COOLDOWN_MS);
        setCooldown(provider.name, cd);
        continue;
      }
      setCooldown(provider.name, DEFAULT_ERR_COOLDOWN_MS);
      lastCode = status === 401 || status === 403 ? 'AUTH_ERROR' : 'UPSTREAM_UNAVAILABLE';
      continue;
    }
  }

  res.status(sawQuota ? 429 : 503).json({
    ok: false,
    code: lastCode,
    error: sawQuota
      ? 'All online AI providers are temporarily busy. Please try again shortly.'
      : 'Online AI service is temporarily unavailable. Please try again shortly.',
  });
});

interface VisualMatchCard {
  title: string;
  domain: string;
  url: string;
  image: string;
  snippet: string;
  price: string;
}

interface VisualScanPayload {
  title: string;
  subtitle: string;
  category: string;
  brand: string;
  model: string;
  priceEstimate: string;
  summary: string;
  detectedText: string;
  specs: Array<{ label: string; value: string }>;
  highlights: string[];
  searchQueries: string[];
  relatedTopics: string[];
}

const isPrivateOrUnsafeIp = (rawIp: string): boolean => {
  let ip = rawIp.trim().toLowerCase();
  if (!ip) return true;
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7);
  }
  const v = net.isIP(ip);
  if (v === 4) {
    const parts = ip.split('.').map((x) => Number(x));
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a >= 224) return true;
    return false;
  }
  if (v === 6) {
    const bare = ip.split('%')[0];
    if (bare === '::' || bare === '::1') return true;
    if (bare.startsWith('fc') || bare.startsWith('fd')) return true;
    if (/^fe[89ab]/i.test(bare)) return true;
    if (bare.startsWith('ff')) return true;
    return false;
  }
  return true;
};

const validatePublicHttpsUrl = async (rawUrl: string): Promise<URL | null> => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === 'localhost' || /\.(?:local|internal|localhost|arpa|home|lan)$/i.test(host)) {
      return null;
    }
    if (net.isIP(host)) {
      return isPrivateOrUnsafeIp(host) ? null : parsed;
    }
    const addrs = await dns.lookup(host, { all: true }).catch(() => []);
    if (!addrs.length || addrs.some((a) => isPrivateOrUnsafeIp(a.address))) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const decodeHtmlEntities = (str: string): string =>
  str
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, d) => {
      const code = Number(d);
      return Number.isFinite(code) && code > 31 && code < 65535 ? String.fromCharCode(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();

const resolveSafeHttpsImage = (candidate: string, baseUrl: URL): string => {
  const raw = decodeHtmlEntities(candidate).trim();
  if (!raw || /^(?:data|javascript|vbscript):/i.test(raw)) return '';
  try {
    const u = new URL(raw, baseUrl);
    if (u.protocol !== 'https:') return '';
    const p = u.pathname.toLowerCase();
    if (/\.(?:ico|svg)(?:$|\?)/i.test(p)) return '';
    if (/(?:favicon|apple-touch-icon|1x1|pixel|spacer|blank\.gif)/i.test(u.href)) return '';
    return u.href;
  } catch {
    return '';
  }
};

const extractMetaTagContent = (html: string, attrNames: string[]): string => {
  const tags = html.match(/<meta\b[^>]{1,600}>/gi) || [];
  for (const tag of tags) {
    const keyMatch = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i);
    if (!keyMatch) continue;
    const key = keyMatch[1].trim().toLowerCase();
    if (!attrNames.includes(key)) continue;
    const valMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const val = valMatch ? (valMatch[1] ?? valMatch[2] ?? '') : '';
    if (val.trim()) return decodeHtmlEntities(val).slice(0, 320);
  }
  return '';
};

const extractJsonLdProduct = (html: string, baseUrl: URL): { image?: string; price?: string; name?: string } => {
  const scripts = html.match(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]{1,16000}?)<\/script>/gi) || [];
  const out: { image?: string; price?: string; name?: string } = {};
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    const obj = node as Record<string, unknown>;
    if (!out.image && obj.image) {
      const imgVal = Array.isArray(obj.image) ? obj.image[0] : obj.image;
      const imgStr = typeof imgVal === 'string' ? imgVal : imgVal && typeof imgVal === 'object' && typeof (imgVal as { url?: unknown }).url === 'string' ? String((imgVal as { url: string }).url) : '';
      const safeImg = imgStr ? resolveSafeHttpsImage(imgStr, baseUrl) : '';
      if (safeImg) out.image = safeImg;
    }
    if (!out.name && typeof obj.name === 'string' && obj['@type'] && /Product|Thing|Book|MobilePhone/i.test(String(obj['@type']))) {
      out.name = decodeHtmlEntities(obj.name).slice(0, 140);
    }
    if (!out.price && obj.offers && typeof obj.offers === 'object') {
      const offer = Array.isArray(obj.offers) ? obj.offers[0] : obj.offers;
      if (offer && typeof offer === 'object') {
        const o = offer as Record<string, unknown>;
        const p = o.price ?? o.lowPrice;
        const cur = typeof o.priceCurrency === 'string' ? o.priceCurrency.trim() : '';
        if (p !== undefined && p !== null && String(p).trim()) {
          out.price = `${cur ? cur + ' ' : ''}${String(p).trim()}`.slice(0, 40);
        }
      }
    }
    if (obj['@graph']) walk(obj['@graph']);
  };
  for (const s of scripts.slice(0, 5)) {
    const inner = s.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '').trim();
    try {
      walk(JSON.parse(inner));
    } catch {
      // ignore invalid JSON-LD
    }
  }
  return out;
};

async function fetchVisualMatchCard(rawUrl: string, fallbackTitle?: string): Promise<VisualMatchCard | null> {
  let target = await validatePublicHttpsUrl(rawUrl);
  if (!target) return null;
  const domain = target.hostname.replace(/^www\./i, '');
  const baseCard: VisualMatchCard = {
    title: (fallbackTitle || domain).slice(0, 140),
    domain,
    url: target.href,
    image: '',
    snippet: '',
    price: '',
  };
  try {
    let res: globalThis.Response | null = null;
    for (let hop = 0; hop < 2; hop++) {
      res = await fetchWithTimeout(
        target.href,
        {
          method: 'GET',
          redirect: 'manual',
          headers: {
            'user-agent': 'Mozilla/5.0 (compatible; BusinessControllerBot/1.0)',
            accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
            'accept-language': 'en-US,en;q=0.9,bn;q=0.8',
          },
        },
        3400
      );
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return baseCard;
        const nextUrl = await validatePublicHttpsUrl(new URL(loc, target).href);
        if (!nextUrl) return baseCard;
        target = nextUrl;
        baseCard.url = target.href;
        baseCard.domain = target.hostname.replace(/^www\./i, '');
        continue;
      }
      break;
    }
    if (!res || !res.ok) return baseCard;
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (!ctype.includes('html')) return baseCard;

    const reader = res.body?.getReader();
    let html = '';
    if (reader) {
      const dec = new TextDecoder('utf-8', { fatal: false });
      let received = 0;
      while (received < 180_000) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          received += value.byteLength;
          html += dec.decode(value, { stream: true });
        }
      }
      try {
        await reader.cancel();
      } catch {
        // ignore cancel errors
      }
    } else {
      html = (await res.text()).slice(0, 180_000);
    }

    const ld = extractJsonLdProduct(html, target);
    const ogTitle = extractMetaTagContent(html, ['og:title', 'twitter:title']);
    const titleTagMatch = html.match(/<title[^>]*>([\s\S]{1,220}?)<\/title>/i);
    const rawHtmlTitle = titleTagMatch ? decodeHtmlEntities(titleTagMatch[1]) : '';
    const desc = extractMetaTagContent(html, ['og:description', 'description', 'twitter:description']);
    const rawImg = extractMetaTagContent(html, [
      'og:image:secure_url',
      'og:image',
      'twitter:image:src',
      'twitter:image',
    ]);
    const safeOgImg = rawImg ? resolveSafeHttpsImage(rawImg, target) : '';
    const metaPrice = extractMetaTagContent(html, ['product:price:amount', 'og:price:amount']);
    const metaCur = extractMetaTagContent(html, ['product:price:currency', 'og:price:currency']);

    baseCard.title = (ogTitle || ld.name || rawHtmlTitle || baseCard.title).slice(0, 140);
    baseCard.snippet = desc.slice(0, 200);
    baseCard.image = safeOgImg || ld.image || '';
    baseCard.price = ld.price || (metaPrice ? `${metaCur ? metaCur + ' ' : ''}${metaPrice}`.slice(0, 40) : '');
    return baseCard;
  } catch {
    return baseCard;
  }
}

const VISUAL_UA = 'BusinessControllerApp/1.0 (https://business-controller-rlqt.onrender.com)';

async function fetchOpenverseVisualMatches(query: string): Promise<VisualMatchCard[]> {
  const q = query.trim().slice(0, 90);
  if (!q) return [];
  try {
    const u = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=6`;
    const res = await fetchWithTimeout(u, { method: 'GET', headers: { 'user-agent': VISUAL_UA, accept: 'application/json' } }, 1650);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        title?: string;
        url?: string;
        thumbnail?: string;
        foreign_landing_url?: string;
        source?: string;
        creator?: string;
      }>;
    };
    const out: VisualMatchCard[] = [];
    for (const r of data.results || []) {
      const thumb = typeof r.thumbnail === 'string' && r.thumbnail.startsWith('https://') ? r.thumbnail : '';
      const rawUrl = typeof r.url === 'string' && r.url.startsWith('https://') ? r.url : '';
      const image = thumb || rawUrl;
      const landing =
        typeof r.foreign_landing_url === 'string' && r.foreign_landing_url.startsWith('https://')
          ? r.foreign_landing_url
          : rawUrl;
      if (!image || !landing) continue;
      let domain = String(r.source || 'web').toLowerCase();
      try {
        domain = new URL(landing).hostname.replace(/^www\./i, '');
      } catch {
        // keep source label
      }
      out.push({
        title: decodeHtmlEntities(String(r.title || q)).slice(0, 140),
        domain,
        url: landing,
        image,
        snippet: r.creator ? `Source: ${String(r.creator).slice(0, 80)}` : '',
        price: '',
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchWikipediaVisualMatches(query: string, subDomain = 'en'): Promise<VisualMatchCard[]> {
  const q = query.trim().slice(0, 90);
  if (!q) return [];
  const cards: VisualMatchCard[] = [];
  try {
    const wikiUrl = `https://${subDomain}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4&prop=pageimages|extracts|info&inprop=url&pithumbsize=520&exintro=1&explaintext=1&exsentences=2&format=json`;
    const res = await fetchWithTimeout(wikiUrl, { method: 'GET', headers: { 'user-agent': VISUAL_UA } }, 1550);
    if (res.ok) {
      const data = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            {
              title?: string;
              fullurl?: string;
              extract?: string;
              thumbnail?: { source?: string };
            }
          >;
        };
      };
      const pages = Object.values(data.query?.pages || {});
      for (const pg of pages) {
        const img =
          typeof pg.thumbnail?.source === 'string' && pg.thumbnail.source.startsWith('https://')
            ? pg.thumbnail.source
            : '';
        const url =
          typeof pg.fullurl === 'string' && pg.fullurl.startsWith('https://')
            ? pg.fullurl
            : `https://${subDomain}.wikipedia.org/wiki/${encodeURIComponent(String(pg.title || q).replace(/\s+/g, '_'))}`;
        if (img && pg.title) {
          cards.push({
            title: String(pg.title).slice(0, 140),
            domain: `${subDomain}.wikipedia.org`,
            url,
            image: img,
            snippet: String(pg.extract || '').slice(0, 190),
            price: '',
          });
        }
      }
    }
  } catch {
    // ignore wiki lookup failure
  }
  return cards;
}

async function fetchCommonsVisualMatches(query: string): Promise<VisualMatchCard[]> {
  const q = query.trim().slice(0, 90);
  if (!q) return [];
  try {
    const u = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&format=json`;
    const res = await fetchWithTimeout(u, { method: 'GET', headers: { 'user-agent': VISUAL_UA } }, 1500);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{ thumburl?: string; url?: string; descriptionurl?: string; mime?: string }>;
          }
        >;
      };
    };
    const out: VisualMatchCard[] = [];
    for (const pg of Object.values(data.query?.pages || {})) {
      const info = pg.imageinfo?.[0];
      if (!info) continue;
      if (info.mime && !/^image\/(?:jpeg|png|webp|gif)/i.test(info.mime)) continue;
      const image =
        (typeof info.thumburl === 'string' && info.thumburl.startsWith('https://') && info.thumburl) ||
        (typeof info.url === 'string' && info.url.startsWith('https://') && info.url) ||
        '';
      const landing =
        (typeof info.descriptionurl === 'string' && info.descriptionurl.startsWith('https://') && info.descriptionurl) ||
        image;
      if (!image) continue;
      const cleanTitle = String(pg.title || q)
        .replace(/^File:/i, '')
        .replace(/\.[a-z0-9]{2,5}$/i, '')
        .replace(/[_]+/g, ' ')
        .trim();
      out.push({
        title: cleanTitle.slice(0, 140),
        domain: 'commons.wikimedia.org',
        url: landing,
        image,
        snippet: '',
        price: '',
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchOpenFoodFactsVisualMatches(query: string, codeHint: string): Promise<VisualMatchCard[]> {
  const digits = codeHint.replace(/\D/g, '');
  const q = query.trim().slice(0, 80);
  if (!digits && !q) return [];
  try {
    const u =
      digits.length >= 8 && digits.length <= 14
        ? `https://world.openfoodfacts.org/api/v2/product/${digits}.json?fields=product_name,brands,quantity,image_front_small_url,url`
        : `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=3&fields=product_name,brands,quantity,image_front_small_url,url`;
    const res = await fetchWithTimeout(u, { method: 'GET', headers: { 'user-agent': VISUAL_UA, accept: 'application/json' } }, 1600);
    if (!res.ok) return [];
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (!ctype.includes('json')) return [];
    const data = (await res.json()) as {
      product?: { product_name?: string; brands?: string; quantity?: string; image_front_small_url?: string; url?: string };
      products?: Array<{ product_name?: string; brands?: string; quantity?: string; image_front_small_url?: string; url?: string }>;
    };
    const items = data.product ? [data.product] : data.products || [];
    const out: VisualMatchCard[] = [];
    for (const p of items) {
      const img = typeof p.image_front_small_url === 'string' && p.image_front_small_url.startsWith('https://') ? p.image_front_small_url : '';
      const url = typeof p.url === 'string' && p.url.startsWith('https://') ? p.url : 'https://world.openfoodfacts.org';
      if (!img || !p.product_name) continue;
      out.push({
        title: [p.product_name, p.quantity].filter(Boolean).join(' · ').slice(0, 140),
        domain: 'openfoodfacts.org',
        url,
        image: img,
        snippet: p.brands ? `Brand: ${String(p.brands).slice(0, 80)}` : '',
        price: '',
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function gatherFastVisualMatches(
  queries: string[],
  broadFallback: string,
  codeHint: string,
  lang: string
): Promise<VisualMatchCard[]> {
  const primaryQ = (queries[0] || broadFallback || '').trim();
  const secondaryQ = (queries[1] || broadFallback || primaryQ).trim();
  if (!primaryQ) return [];

  const isConsumableOrEan =
    /^\d{8,14}$/.test(codeHint.trim()) ||
    /\b(drink|bottle|juice|water|cola|snack|chips|biscuit|chocolate|food|tea|coffee|milk|oil|soap|shampoo|cream|cosmetic|pack)\b/i.test(
      `${primaryQ} ${broadFallback}`
    );

  const ovCards: VisualMatchCard[] = [];
  const offCards: VisualMatchCard[] = [];
  const cmCards: VisualMatchCard[] = [];
  const wkCards: VisualMatchCard[] = [];

  const tasks: Array<Promise<void>> = [
    fetchOpenverseVisualMatches(primaryQ).then((r) => {
      ovCards.push(...r);
    }),
    fetchCommonsVisualMatches(secondaryQ).then((r) => {
      cmCards.push(...r);
    }),
    fetchWikipediaVisualMatches(primaryQ, 'en').then((r) => {
      wkCards.push(...r);
    }),
  ];
  if (lang === 'bn' && secondaryQ && secondaryQ !== primaryQ) {
    tasks.push(
      fetchOpenverseVisualMatches(secondaryQ).then((r) => {
        ovCards.push(...r);
      })
    );
  }
  if (isConsumableOrEan) {
    tasks.push(
      fetchOpenFoodFactsVisualMatches(primaryQ, codeHint).then((r) => {
        offCards.push(...r);
      })
    );
  }

  let tm: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    Promise.allSettled(tasks),
    new Promise<void>((resolve) => {
      tm = setTimeout(resolve, 1300);
    }),
  ]);
  if (tm) clearTimeout(tm);

  const ordered = [...offCards, ...ovCards, ...cmCards, ...wkCards];
  const seenUrls = new Set<string>();
  const seenImages = new Set<string>();
  const merged: VisualMatchCard[] = [];
  for (const card of ordered) {
    if (!card.url || !card.image) continue;
    if (seenUrls.has(card.url) || seenImages.has(card.image)) continue;
    seenUrls.add(card.url);
    seenImages.add(card.image);
    merged.push({
      ...card,
      title: stripExternalBrandNames(card.title),
      snippet: stripExternalBrandNames(card.snippet),
    });
    if (merged.length >= 8) break;
  }
  return merged;
}

const stripExternalBrandNames = (s: string): string =>
  s
    .replace(/\bgoogle\s*lens\b/gi, 'BC Visual Scanner')
    .replace(/\bgemini\b/gi, 'BC Vision')
    .trim();

const parseVisualJsonOutput = (rawText: string): VisualScanPayload | null => {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const tryParse = (candidate: string): VisualScanPayload | null => {
    try {
      const obj = JSON.parse(candidate) as Record<string, unknown>;
      if (!obj || typeof obj !== 'object') return null;
      const title = stripExternalBrandNames(String(obj.title || '')).slice(0, 140);
      if (!title) return null;
      const specs = Array.isArray(obj.specs)
        ? obj.specs
            .slice(0, 8)
            .filter((x): x is { label?: unknown; value?: unknown } => Boolean(x && typeof x === 'object'))
            .map((x) => ({
              label: stripExternalBrandNames(String(x.label || '')).slice(0, 60),
              value: stripExternalBrandNames(String(x.value || '')).slice(0, 160),
            }))
            .filter((x) => x.label && x.value)
        : [];
      const highlights = Array.isArray(obj.highlights)
        ? obj.highlights.slice(0, 5).map((x) => stripExternalBrandNames(String(x || '')).slice(0, 180)).filter(Boolean)
        : [];
      const searchQueries = Array.isArray(obj.searchQueries)
        ? obj.searchQueries.slice(0, 4).map((x) => stripExternalBrandNames(String(x || '')).slice(0, 100)).filter(Boolean)
        : [];
      const relatedTopics = Array.isArray(obj.relatedTopics)
        ? obj.relatedTopics.slice(0, 6).map((x) => stripExternalBrandNames(String(x || '')).slice(0, 80)).filter(Boolean)
        : [];
      return {
        title,
        subtitle: stripExternalBrandNames(String(obj.subtitle || '')).slice(0, 160),
        category: stripExternalBrandNames(String(obj.category || '')).slice(0, 60),
        brand: stripExternalBrandNames(String(obj.brand || '')).slice(0, 80),
        model: stripExternalBrandNames(String(obj.model || '')).slice(0, 100),
        priceEstimate: stripExternalBrandNames(String(obj.priceEstimate || '')).slice(0, 100),
        summary: stripExternalBrandNames(String(obj.summary || '')).slice(0, 900),
        detectedText: String(obj.detectedText || '').slice(0, 1200),
        specs,
        highlights,
        searchQueries,
        relatedTopics,
      };
    } catch {
      return null;
    }
  };
  const direct = tryParse(cleaned);
  if (direct) return direct;
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) {
    return tryParse(cleaned.slice(first, last + 1));
  }
  return null;
};

async function runGeminiVisual(
  model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen' | 'gemini-helium',
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
  cleanBase64: string,
  prompt: string
): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('NOT_CONFIGURED');
    (err as { code?: string }).code = 'NOT_CONFIGURED';
    throw err;
  }
  const generation_config =
    model === 'gemini-3.5-flash-lite' ? undefined : { thinking_level: 'minimal' as const };
  let tm: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    tm = setTimeout(() => {
      const e = new Error('GEMINI_TIMEOUT') as Error & { status?: number };
      e.status = 504;
      reject(e);
    }, 7500);
  });
  try {
    const interaction = await Promise.race([
      ai.interactions.create({
        model,
        input: [
          { type: 'image', mime_type: mimeType, data: cleanBase64 },
          { type: 'text', text: prompt },
        ],
        ...(generation_config ? { generation_config } : {}),
        store: false,
      }),
      timeoutPromise,
    ]);
    const text = (interaction.output_text || '').trim();
    if (!text) throw new Error('EMPTY_OUTPUT');
    return text;
  } finally {
    if (tm) clearTimeout(tm);
  }
}

async function runOpenAiStyleVisual(
  endpoint: string,
  apiKey: string,
  model: string,
  mimeType: string,
  cleanBase64: string,
  prompt: string,
  extraHeaders?: Record<string, string>
): Promise<string> {
  if (!hasRealKey(apiKey)) {
    const err = new Error('NOT_CONFIGURED');
    (err as { code?: string }).code = 'NOT_CONFIGURED';
    throw err;
  }
  const res = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey.trim()}`,
        ...(extraHeaders || {}),
      },
      body: JSON.stringify({
        model,
        max_tokens: 800,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: `data:${mimeType};base64,${cleanBase64}` } },
              { type: 'text', text: prompt },
            ],
          },
        ],
      }),
    },
    8000
  );
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`HTTP_${res.status}:${body.slice(0, 180)}`) as Error & {
      status?: number;
      retryAfter?: string | null;
    };
    err.status = res.status;
    err.retryAfter = res.headers.get('retry-after');
    throw err;
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = (data.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('EMPTY_OUTPUT');
  return text;
}

app.post('/api/bc-scan/visual', async (req: Request, res: Response) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ ok: false, error: 'Too many scan requests. Please wait a moment.', code: 'RATE_LIMITED' });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
  let rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  let mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/jpeg';

  const dataUrlMatch = rawBase64.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (dataUrlMatch) {
    mimeType = dataUrlMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataUrlMatch[1].toLowerCase();
    rawBase64 = dataUrlMatch[2];
  }
  if (mimeType === 'image/jpg') mimeType = 'image/jpeg';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
    res.status(400).json({ ok: false, error: 'Unsupported image format.', code: 'BAD_INPUT' });
    return;
  }

  const cleanBase64 = rawBase64.replace(/\s+/g, '');
  if (!cleanBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
    res.status(400).json({ ok: false, error: 'Valid image data is required.', code: 'BAD_INPUT' });
    return;
  }
  const byteSize = Buffer.from(cleanBase64, 'base64').byteLength;
  if (byteSize < 120 || byteSize > 3_000_000) {
    res.status(400).json({ ok: false, error: 'Image size must be under 3MB.', code: 'BAD_INPUT' });
    return;
  }

  const lang = typeof body.lang === 'string' && ['bn', 'en', 'auto'].includes(body.lang) ? body.lang : 'bn';
  const codeHint = typeof body.codeHint === 'string' ? body.codeHint.trim().slice(0, 240) : '';

  const langInstruction =
    lang === 'en'
      ? 'Write natural descriptive fields (category, summary, highlights, spec labels/values) in clear English.'
      : 'Write natural descriptive fields (summary, highlights, category, spec labels) in clear, natural Bengali (বাংলা), while keeping product names, brands, models, prices, and searchQueries crisp.';

  const prompt = [
    'Identify what is shown in this photo quickly and helpfully, even if partially visible, tilted, slightly blurry, close-up, or ordinary.',
    'ALWAYS identify the closest matching item, product, object, food, plant, logo, cloth, tool, gadget, text, or scene — NEVER refuse or claim no match.',
    codeHint ? `Detected barcode/QR code in image: "${codeHint}".` : '',
    langInstruction,
    'NEVER mention Google, Google Lens, Gemini, or any external AI model name.',
    'Reply ONLY with compact valid JSON (no extra text):',
    '{',
    '  "title": "Exact or closest matching object/product name",',
    '  "subtitle": "Short variant, type, or closest match note",',
    '  "category": "Category name",',
    '  "brand": "Brand name if visible/known else empty string",',
    '  "model": "Model number/edition if known else empty string",',
    '  "priceEstimate": "Typical market price range in BDT (৳) and/or USD if applicable, else empty string",',
    '  "summary": "2-3 clear sentences describing this item, use cases, and visual details.",',
    '  "detectedText": "Any visible readable text/labels in the photo, else empty string",',
    '  "specs": [{"label": "Detail", "value": "Value"}],',
    '  "highlights": ["Useful key point 1", "Useful key point 2"],',
    '  "searchQueries": ["Descriptive visual English noun phrase for photo search e.g. blue tech app logo icon or Samsung Galaxy smartphone", "Broader English visual category phrase"],',
    '  "relatedTopics": ["Tag 1", "Tag 2"]',
    '}',
  ]
    .filter(Boolean)
    .join('\n');

  const safeMime = mimeType as 'image/jpeg' | 'image/png' | 'image/webp';
  const visualChain: Array<{ name: ProviderName; run: () => Promise<string> }> = [
    {
      name: 'gemini-3.5-flash-lite',
      run: () => runGeminiVisual('gemini-3.5-flash-lite', safeMime, cleanBase64, prompt),
    },
    {
      name: 'groq',
      run: () =>
        runOpenAiStyleVisual(
          'https://api.groq.com/openai/v1/chat/completions',
          process.env.GROQ_API_KEY || '',
          (process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct').trim(),
          safeMime,
          cleanBase64,
          prompt
        ),
    },
    {
      name: 'gemini-4-hydrogen',
      run: () => runGeminiVisual('gemini-4-hydrogen', safeMime, cleanBase64, prompt),
    },
    {
      name: 'gemini-helium',
      run: () => runGeminiVisual('gemini-helium', safeMime, cleanBase64, prompt),
    },
    {
      name: 'openai',
      run: () =>
        runOpenAiStyleVisual(
          'https://api.openai.com/v1/chat/completions',
          process.env.OPENAI_API_KEY || '',
          (process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini').trim(),
          safeMime,
          cleanBase64,
          prompt
        ),
    },
    {
      name: 'openrouter',
      run: () =>
        runOpenAiStyleVisual(
          'https://openrouter.ai/api/v1/chat/completions',
          process.env.OPENROUTER_API_KEY || '',
          (process.env.OPENROUTER_VISION_MODEL || 'google/gemini-2.0-flash-exp:free').trim(),
          safeMime,
          cleanBase64,
          prompt,
          { 'X-Title': 'Business Controller BC Scanner' }
        ),
    },
  ];

  const configured = visualChain.filter((p) => isProviderConfigured(p.name));
  if (!configured.length) {
    res.status(503).json({
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Visual recognition service is not configured on this server yet.',
    });
    return;
  }

  let sawQuota = false;
  let lastCode = 'UPSTREAM_UNAVAILABLE';

  for (const provider of configured) {
    if (isOnCooldown(provider.name)) {
      sawQuota = true;
      continue;
    }
    try {
      const rawOutput = await provider.run();
      const parsed: VisualScanPayload = parseVisualJsonOutput(rawOutput) || {
        title: stripExternalBrandNames(rawOutput.split('\n')[0] || 'Identified Item').slice(0, 100),
        subtitle: '',
        category: lang === 'en' ? 'Visual Identification' : 'ভিজ্যুয়াল শনাক্তকরণ',
        brand: '',
        model: '',
        priceEstimate: '',
        summary: stripExternalBrandNames(rawOutput).slice(0, 700),
        detectedText: codeHint || '',
        specs: [],
        highlights: [],
        searchQueries: [],
        relatedTopics: [],
      };

      const searchList = parsed.searchQueries.length
        ? parsed.searchQueries
        : [[parsed.brand, parsed.model, parsed.title].filter(Boolean).join(' ')];
      const broadSeed = [parsed.brand, parsed.category, parsed.title].filter(Boolean).join(' ').slice(0, 80);

      const visualMatches = await gatherFastVisualMatches(searchList, broadSeed, codeHint, lang);

      res.json({
        ok: true,
        mode: 'online',
        title: parsed.title,
        subtitle: parsed.subtitle,
        category: parsed.category,
        brand: parsed.brand,
        model: parsed.model,
        priceEstimate: parsed.priceEstimate,
        summary: parsed.summary,
        detectedText: parsed.detectedText,
        specs: parsed.specs,
        highlights: parsed.highlights,
        relatedTopics: parsed.relatedTopics,
        visualMatches: visualMatches.slice(0, 8),
      });
      return;
    } catch (err: unknown) {
      const e = err as { status?: number; code?: string; message?: string; retryAfter?: string | null };
      const msg = String(e?.message || '');
      const status =
        e?.status ??
        (typeof (err as { response?: { status?: number } })?.response?.status === 'number'
          ? (err as { response?: { status?: number } }).response?.status
          : undefined);
      if (e?.code === 'NOT_CONFIGURED') continue;
      if (isQuotaError(status, msg)) {
        sawQuota = true;
        lastCode = 'QUOTA_EXHAUSTED';
        const cd = parseRetryAfterMs(e?.retryAfter, DEFAULT_QUOTA_COOLDOWN_MS);
        setCooldown(provider.name, cd);
        continue;
      }
      setCooldown(provider.name, DEFAULT_ERR_COOLDOWN_MS);
      lastCode = status === 401 || status === 403 ? 'AUTH_ERROR' : 'UPSTREAM_UNAVAILABLE';
      continue;
    }
  }

  res.status(sawQuota ? 429 : 503).json({
    ok: false,
    code: lastCode,
    error: sawQuota
      ? 'Visual search is temporarily busy. Please try again in a moment.'
      : 'Visual search service is temporarily unavailable. Please try again shortly.',
  });
});

async function start() {
  const publicDir = path.resolve(__dirname, 'public');
  const distDir = path.resolve(__dirname, 'dist');
  const sendPublicFile = (res: Response, relPath: string, headers?: Record<string, string>) => {
    const pubTarget = path.resolve(publicDir, relPath);
    const distTarget = path.resolve(distDir, relPath);
    const target =
      pubTarget.startsWith(publicDir + path.sep) && fs.existsSync(pubTarget)
        ? pubTarget
        : distTarget.startsWith(distDir + path.sep) && fs.existsSync(distTarget)
          ? distTarget
          : '';
    if (!target) {
      res.status(404).send('Not found');
      return;
    }
    if (headers) {
      for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    }
    res.sendFile(target);
  };

  app.get('/sw-push.js', (_req: Request, res: Response) => {
    sendPublicFile(res, 'sw-push.js', {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Service-Worker-Allowed': '/',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    });
  });

  app.get('/manifest-user.json', (_req: Request, res: Response) => {
    sendPublicFile(res, 'manifest-user.json', {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
  });

  app.get('/manifest-admin.json', (_req: Request, res: Response) => {
    sendPublicFile(res, 'manifest-admin.json', {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
  });

  app.get('/user-app', (_req: Request, res: Response) => {
    sendPublicFile(res, path.join('downloads', 'Business_Controller_User_Fixed_v5.html'), {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
  });

  app.get('/admin-app', (_req: Request, res: Response) => {
    sendPublicFile(res, path.join('downloads', 'Business_Controller_Admin_Fixed.html'), {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
