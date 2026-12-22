import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_WEBSITE_ARTICLES,
  DEFAULT_WEBSITE_PORTAL_CONFIG,
  normalizeWebsitePortalConfig,
  type WebsiteArticle,
  type WebsitePortalConfig,
} from './websiteSchema';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{ providerId?: string | null; email?: string | null }>;
  };
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export interface LiveAppVersionMeta {
  currentVersion?: string;
  latestVersion?: string;
  updateUrl?: string;
  updateMessage?: string;
  serverBaseUrl?: string;
}

export function subscribeWebsitePortalData(callbacks: {
  onConfig: (cfg: WebsitePortalConfig, versionMeta: LiveAppVersionMeta) => void;
  onArticles: (articles: WebsiteArticle[]) => void;
}): () => void {
  testFirestoreConnection().catch(() => {});

  const fallbackConfig = DEFAULT_WEBSITE_PORTAL_CONFIG();
  const fallbackArticles = DEFAULT_WEBSITE_ARTICLES();

  // 1. Live subscription to appConfigPublished/live (public read in firestore.rules)
  const unsubConfig = onSnapshot(
    doc(db, 'appConfigPublished', 'live'),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onConfig(fallbackConfig, {});
        return;
      }
      const data = snap.data() as Record<string, unknown>;
      const portalRaw = data.websitePortal;
      const vcRaw = (data.versionConfig || {}) as LiveAppVersionMeta;
      const cfg = normalizeWebsitePortalConfig(portalRaw);
      // Inherit updateUrl/latestVersion cleanly if admin set it in Updates tab and left website apk link blank
      if (!cfg.appLinks.apkDownloadUrl && typeof vcRaw.updateUrl === 'string' && vcRaw.updateUrl.trim()) {
        cfg.appLinks.apkDownloadUrl = vcRaw.updateUrl.trim();
      }
      if (
        (typeof vcRaw.latestVersion === 'string' && vcRaw.latestVersion.trim()) ||
        (typeof vcRaw.currentVersion === 'string' && vcRaw.currentVersion.trim())
      ) {
        if (!portalRaw || !(portalRaw as WebsitePortalConfig).appLinks?.apkVersion) {
          cfg.appLinks.apkVersion = (vcRaw.latestVersion || vcRaw.currentVersion || cfg.appLinks.apkVersion).trim();
        }
      }
      callbacks.onConfig(cfg, vcRaw);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, 'appConfigPublished/live');
      } catch {
        callbacks.onConfig(fallbackConfig, {});
      }
    }
  );

  // 2. Live subscription to public announcements (including kind: 'website_article')
  const annQuery = query(
    collection(db, 'announcements'),
    where('status', '==', 'published'),
    where('visibility', '==', 'public'),
    limit(50)
  );

  const mapDocToArticle = (id: string, d: Record<string, unknown>): WebsiteArticle => {
    const headline = (d.headline || {}) as Record<string, string>;
    const cover = (d.cover || {}) as Record<string, string>;
    const meta = (d.meta || {}) as Record<string, unknown>;
    const cEn = (d.contentEn || {}) as Record<string, string>;
    const cBn = (d.contentBn || {}) as Record<string, string>;
    const vid = (d.video || {}) as Record<string, string>;
    const rawBody = typeof d.body === 'string' ? d.body : '';
    const rawTitle = typeof d.title === 'string' ? d.title : 'Notice';

    return {
      id,
      title: rawTitle,
      kind: 'website_article',
      status: 'published',
      visibility: 'public',
      body: rawBody,
      meta: {
        categoryEn: String(meta.categoryEn || 'Official Notice'),
        categoryBn: String(meta.categoryBn || 'অফিশিয়াল নোটিশ'),
        dateEn: String(meta.dateEn || 'Latest'),
        dateBn: String(meta.dateBn || 'সাম্প্রতিক'),
        readTimeEn: String(meta.readTimeEn || '3 min read'),
        readTimeBn: String(meta.readTimeBn || '৩ মিনিট পাঠ'),
        featured: Boolean(meta.featured),
        sortOrder: Number.isFinite(Number(meta.sortOrder)) ? Number(meta.sortOrder) : 50,
      },
      headline: {
        en: headline.en || rawTitle,
        bn: headline.bn || headline.en || rawTitle,
        subEn: headline.subEn || rawBody,
        subBn: headline.subBn || headline.subEn || rawBody,
      },
      cover: {
        url: cover.url || '',
        captionEn: cover.captionEn || '',
        captionBn: cover.captionBn || '',
      },
      contentEn: {
        beforeVideo: cEn.beforeVideo || rawBody,
        afterVideo: cEn.afterVideo || '',
        takeawaysText: cEn.takeawaysText || '',
      },
      contentBn: {
        beforeVideo: cBn.beforeVideo || cEn.beforeVideo || rawBody,
        afterVideo: cBn.afterVideo || cEn.afterVideo || '',
        takeawaysText: cBn.takeawaysText || cEn.takeawaysText || '',
      },
      video: {
        platform: (vid.platform as WebsiteArticle['video']['platform']) || 'none',
        url: vid.url || '',
        titleEn: vid.titleEn || '',
        titleBn: vid.titleBn || '',
        duration: vid.duration || '',
        frameStyle: (vid.frameStyle as WebsiteArticle['video']['frameStyle']) || 'navy-cyan',
      },
      createdAtMs: typeof d.createdAtMs === 'number' ? d.createdAtMs : 0,
    };
  };

  const unsubArticles = onSnapshot(
    annQuery,
    (snap) => {
      const now = Date.now();
      const cloudArticles = snap.docs
        .map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }))
        .filter(({ data }) => {
          const pubAt = data.publishAt as { toMillis?: () => number } | undefined;
          const expAt = data.expiresAt as { toMillis?: () => number } | undefined;
          const p = pubAt?.toMillis ? pubAt.toMillis() : 0;
          const e = expAt?.toMillis ? expAt.toMillis() : Infinity;
          return p <= now && e > now;
        })
        .filter(({ data }) => data.kind === 'website_article' || typeof data.headline === 'object')
        .map(({ id, data }) => mapDocToArticle(id, data))
        .sort((a, b) => a.meta.sortOrder - b.meta.sortOrder || (b.createdAtMs || 0) - (a.createdAtMs || 0));

      callbacks.onArticles(cloudArticles.length > 0 ? cloudArticles : fallbackArticles);
    },
    async () => {
      // Fallback one-time read before showing default curated stories
      try {
        const res = await getDocs(annQuery);
        const list = res.docs
          .filter((d) => d.data().kind === 'website_article')
          .map((d) => mapDocToArticle(d.id, d.data() as Record<string, unknown>));
        callbacks.onArticles(list.length > 0 ? list : fallbackArticles);
      } catch {
        callbacks.onArticles(fallbackArticles);
      }
    }
  );

  return () => {
    unsubConfig();
    unsubArticles();
  };
}
