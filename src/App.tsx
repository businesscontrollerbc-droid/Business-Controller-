/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  FileCode2,
  FolderCheck,
  Globe,
  LayoutGrid,
  Lock,
  Play,
  Search,
  ShieldCheck,
} from 'lucide-react';
import LogoMorphStudio from './LogoMorphStudio';
import SafeZoneStudio from './SafeZoneStudio';
import WebsiteDemoStudio from './WebsiteDemoStudio';
import WebsiteLive from './WebsiteLive';

type ViewMode = 'website_demo' | 'morph' | 'overview' | 'safezones' | 'preview' | 'rules';
type PreviewTarget = 'admin' | 'user';
type RulesFilter = 'all' | 'bchl' | 'banners';
type FileId = 'admin' | 'user' | 'rules';

interface PackageFile {
  id: FileId;
  label: string;
  filename: string;
  mime: string;
  role: string;
  statusLabel: string;
  sizeLabel: string;
}

const PACKAGE_FILES: PackageFile[] = [
  {
    id: 'admin',
    label: 'Admin Panel HTML (Fixed)',
    filename: 'Business_Controller_Admin_Fixed.html',
    mime: 'text/html;charset=utf-8',
    role: 'Primary console · No-Code Website Management + Closed-App Push Dispatch + PWABuilder APK Ready · Matches live hosted app',
    statusLabel: 'Updated',
    sizeLabel: '1.30 MB',
  },
  {
    id: 'user',
    label: 'User App HTML (Updated)',
    filename: 'Business_Controller_User_Fixed_v5.html',
    mime: 'text/html;charset=utf-8',
    role: 'Client application · Capacitor Native FCM Push + White BC PNG Badge + 2.7s Pure White Still Splash + Online BC AI',
    statusLabel: 'Updated',
    sizeLabel: '1.00 MB',
  },
  {
    id: 'rules',
    label: 'Complete Firestore Security Rules',
    filename: 'firestore.rules',
    mime: 'text/plain;charset=utf-8',
    role: 'Named DB ai-studio-55915577-53a1-41f5-a016-407b033f1d51 · Full RBAC + BCHL + Banners (Untouched)',
    statusLabel: 'Untouched',
    sizeLabel: '113 KB',
  },
];

const NAMED_DB_ID = 'ai-studio-55915577-53a1-41f5-a016-407b033f1d51';

const FIX_ITEMS = [
  {
    area: 'Private Inbox list queries (bchlDirectThreads & bchlDirectMessages)',
    cause: 'Helper indirection (isAdmin() / uid() / existing()) prevented Firestore static query planner from validating array-contains filters on participants.',
    resolution: 'Replaced allow list and allow get expressions with explicit inline active-admin and request.auth.uid in resource.data.participants checks, keeping strict 1-to-1 privacy with zero Super Admin override.',
  },
  {
    area: 'Group Messaging & Activity queries (bchlGroupMessages & bchlGroupActivity)',
    cause: 'allow list required existing().groupId is string and client fallback listeners silently swallowed permission-denied errors.',
    resolution: 'Updated allow list to explicit inline active-admin verification, expanded isValidCompositeId to support federated UIDs, and surfaced actionable preflight error diagnostics.',
  },
  {
    area: 'BCHL Client Payload Validation & Preflight Recovery',
    cause: 'Oversized display names, emails, or data-URL avatars during bootstrap or DM creation could fail strict schema rules without diagnostic guidance.',
    resolution: 'Added length/URL sanitization across bootstrap, member additions, threads, and messages, plus live BCHL rules preflight sync checks inside BC HeartLink.',
  },
  {
    area: 'Banner Rules Preservation & Local-Only User Notes',
    cause: 'Banner publishing rules for named database ai-studio-55915577-53a1-41f5-a016-407b033f1d51 had to stay completely unaltered, while User HTML needed an offline private Notes menu.',
    resolution: 'Verified RECOMMENDED_BANNER_RULES, Section 12 (banners, bannerEvents), and Section 16 (adminAuditLogs) remain 100% untouched, and added local-only My Notes to User HTML with zero Firebase connections.',
  },
];

async function loadPackageContent(id: FileId): Promise<string> {
  if (id === 'admin') {
    const mod = await import('./downloads/Business_Controller_Admin_Fixed.html?raw');
    return mod.default;
  }
  if (id === 'user') {
    const mod = await import('./downloads/Business_Controller_User_Fixed_v5.html?raw');
    return mod.default;
  }
  const mod = await import('./downloads/firestore.rules?raw');
  return mod.default;
}

export default function App() {
  const [surface, setSurface] = useState<'live_website' | 'workspace'>(() => {
    const p = window.location.pathname.toLowerCase();
    return p === '/workspace' || p.startsWith('/workspace/') ? 'workspace' : 'live_website';
  });
  const [view, setView] = useState<ViewMode>('overview');
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>('user');
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string>('');
  const [rulesText, setRulesText] = useState<string>('');
  const [rulesLoading, setRulesLoading] = useState<boolean>(true);
  const [rulesError, setRulesError] = useState<string>('');
  const [rulesFilter, setRulesFilter] = useState<RulesFilter>('all');
  const [rulesQuery, setRulesQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<FileId | ''>('');
  const [downloadMsg, setDownloadMsg] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    setRulesLoading(true);
    loadPackageContent('rules')
      .then((txt) => {
        if (!cancelled) {
          setRulesText(txt);
          setRulesError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRulesError(err instanceof Error ? err.message : 'Failed to load firestore.rules');
        }
      })
      .finally(() => {
        if (!cancelled) setRulesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (view !== 'preview') return;
    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError('');
    loadPackageContent(previewTarget)
      .then((html) => {
        if (!cancelled) setPreviewHtml(html);
      })
      .catch((err) => {
        if (!cancelled) {
          setPreviewError(err instanceof Error ? err.message : 'Failed to load preview HTML');
        }
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [view, previewTarget]);

  const triggerDownload = async (id: FileId) => {
    const meta = PACKAGE_FILES.find((f) => f.id === id);
    if (!meta || downloadingId) return;
    setDownloadingId(id);
    setDownloadMsg('');
    try {
      const content = await loadPackageContent(id);
      if (!content || content.length < 100) {
        throw new Error('File content is empty or invalid');
      }
      const blob = new Blob([content], { type: meta.mime });
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = meta.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      setDownloadMsg(`Downloaded ${meta.filename}`);
      setTimeout(() => setDownloadMsg((prev) => (prev === `Downloaded ${meta.filename}` ? '' : prev)), 3000);
    } catch (err) {
      setDownloadMsg(err instanceof Error ? `Download failed: ${err.message}` : 'Download failed');
    } finally {
      setDownloadingId('');
    }
  };

  const bchlSection = useMemo(() => {
    if (!rulesText) return '';
    const start = rulesText.indexOf('// ---------- 17. BC HeartLink');
    if (start === -1) return rulesText;
    return rulesText.slice(start);
  }, [rulesText]);

  const bannerSection = useMemo(() => {
    if (!rulesText) return '';
    const bannersStart = rulesText.indexOf('match /banners/{bannerId}');
    const couponsStart = rulesText.indexOf('match /coupons/{couponId}');
    const auditStart = rulesText.indexOf('match /adminAuditLogs/{logId}');
    const legalStart = rulesText.indexOf('match /legalDisclosures/{disclosureId}');
    if (bannersStart === -1 || couponsStart === -1) return rulesText;
    const bannerPart = rulesText.slice(bannersStart, couponsStart).trimEnd();
    const auditPart =
      auditStart !== -1 && legalStart !== -1 && legalStart > auditStart
        ? '\n\n' + rulesText.slice(auditStart, legalStart).trimEnd()
        : '';
    return (
      '// Database: ai-studio-55915577-53a1-41f5-a016-407b033f1d51 (NOT (default))\n' +
      bannerPart +
      auditPart
    );
  }, [rulesText]);

  const displayedRules = useMemo(() => {
    const base =
      rulesFilter === 'bchl'
        ? bchlSection
        : rulesFilter === 'banners'
          ? bannerSection
          : rulesText;
    const q = rulesQuery.trim().toLowerCase();
    if (!q) return base;
    return base
      .split('\n')
      .filter((line) => line.toLowerCase().includes(q))
      .join('\n');
  }, [rulesText, bchlSection, bannerSection, rulesFilter, rulesQuery]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2200);
    } catch {
      setCopiedKey('');
    }
  };

  const switchSurface = (next: 'live_website' | 'workspace') => {
    setSurface(next);
    try {
      const targetPath = next === 'workspace' ? '/workspace' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0 });
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname.toLowerCase();
      setSurface(p === '/workspace' || p.startsWith('/workspace/') ? 'workspace' : 'live_website');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (surface === 'live_website') {
    return <WebsiteLive onOpenWorkspace={() => switchSurface('workspace')} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-[260px] shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white flex flex-col justify-between p-4 md:p-5">
        <div>
          <div className="pb-4 md:pb-5 border-b border-slate-200 space-y-2">
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                Business Controller
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Live Website, User &amp; Admin Package
              </p>
            </div>
            <button
              type="button"
              onClick={() => switchSurface('live_website')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#002764] rounded-lg hover:bg-[#0A3A86] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Open Live Website (/)</span>
            </button>
          </div>

          <nav className="mt-3 md:mt-5 flex md:flex-col gap-1 overflow-x-auto" aria-label="Workspace Sections">
            <button
              type="button"
              onClick={() => setView('website_demo')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'website_demo'
                  ? 'bg-[#002764] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>Website UI Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setView('morph')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'morph'
                  ? 'bg-[#002764] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>Final Splash &amp; Logo</span>
            </button>

            <button
              type="button"
              onClick={() => setView('overview')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'overview'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FolderCheck className="w-4 h-4 shrink-0" />
              <span>Overview &amp; Downloads</span>
            </button>

            <button
              type="button"
              onClick={() => setView('safezones')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'safezones'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>PixelLab Safe-Zones</span>
            </button>

            <button
              type="button"
              onClick={() => setView('preview')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'preview'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <FileCode2 className="w-4 h-4 shrink-0" />
              <span>Live HTML Preview</span>
            </button>

            <button
              type="button"
              onClick={() => setView('rules')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                view === 'rules'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Firestore Rules</span>
            </button>
          </nav>
        </div>

        <div className="pt-5 border-t border-slate-200 text-xs text-slate-500 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-700">
            <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>1-to-1 DM Privacy Intact</span>
          </div>
          <p className="leading-relaxed">
            Named Database:{' '}
            <span className="font-mono text-[11px] text-slate-700 break-all">
              {NAMED_DB_ID}
            </span>
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="min-h-16 px-4 md:px-8 py-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
            <span className="text-slate-900 font-semibold whitespace-nowrap">Workspace</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">
              {view === 'website_demo'
                ? 'Official Website UI Demo (Preview)'
                : view === 'morph'
                  ? 'Final Splash Screen & Official Logo'
                  : view === 'overview'
                    ? 'Overview & Downloads'
                    : view === 'safezones'
                      ? 'PixelLab Safe-Zones'
                      : view === 'preview'
                        ? 'Live HTML Preview'
                        : 'Firestore Rules Inspector'}
            </span>
            {downloadMsg && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-xs font-medium text-emerald-700 truncate">{downloadMsg}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => triggerDownload('user')}
              disabled={downloadingId !== ''}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingId === 'user' ? 'Preparing...' : 'Download User HTML'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload('admin')}
              disabled={downloadingId !== ''}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingId === 'admin' ? 'Preparing...' : 'Download Admin HTML'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerDownload('rules')}
              disabled={downloadingId !== ''}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingId === 'rules' ? 'Preparing...' : 'Download Rules'}</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 md:p-8 max-w-[1280px] w-full mx-auto space-y-6 md:space-y-8">
          {view === 'overview' && (
            <>
              <section className="space-y-2">
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 text-balance">
                  Business Controller Files &amp; Downloads
                </h2>
                <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                  Download or preview each file separately below. <strong className="text-slate-900">User HTML</strong>{' '}
                  now includes the local-only <strong className="text-slate-900">My Notes</strong> menu,{' '}
                  <strong className="text-slate-900">Message Setup</strong> templates, and 4-channel{' '}
                  <strong className="text-slate-900">Remind</strong> pop-up (SMS, WhatsApp, Share, Copy).
                </p>
              </section>

              {/* Separate Deliverable Cards (Always Visible Without Scrolling) */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[PACKAGE_FILES[1], PACKAGE_FILES[0], PACKAGE_FILES[2]].map((item) => (
                  <div
                    key={item.id}
                    className={`bg-white rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                      item.id === 'user' ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            item.id === 'user'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.statusLabel}
                        </span>
                        <span className="text-xs font-mono text-slate-500 tabular-nums">{item.sizeLabel}</span>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{item.label}</h3>
                        <p className="text-xs font-mono text-slate-500 break-all mt-0.5">{item.filename}</p>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.role}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          if (item.id === 'rules') {
                            setView('rules');
                          } else {
                            setPreviewTarget(item.id);
                            setView('preview');
                          }
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{item.id === 'rules' ? 'Inspect' : 'Preview'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerDownload(item.id)}
                        disabled={downloadingId !== ''}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg disabled:opacity-50 transition-colors whitespace-nowrap ${
                          item.id === 'user'
                            ? 'bg-amber-600 hover:bg-amber-700'
                            : 'bg-slate-900 hover:bg-slate-800'
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{downloadingId === item.id ? 'Saving...' : 'Download'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </section>

              {/* Deployment Steps & Root Cause Table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <section className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900">Root Cause &amp; Security Audit Summary</h3>
                  </div>
                  <div className="divide-y divide-slate-200">
                    {FIX_ITEMS.map((item) => (
                      <div key={item.area} className="p-6 space-y-1.5">
                        <h4 className="text-sm font-semibold text-slate-900">{item.area}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <span className="font-semibold text-slate-700">Cause:</span> {item.cause}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <span className="font-semibold text-emerald-700">Resolution:</span> {item.resolution}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 self-start">
                  <h3 className="text-sm font-semibold text-slate-900">01. Publish Updated Firestore Rules</h3>
                  <ol className="text-xs text-slate-600 space-y-3 list-decimal list-inside leading-relaxed">
                    <li>
                      Open <strong className="text-slate-800">Firebase Console</strong> →{' '}
                      <strong className="text-slate-800">Firestore Database</strong>.
                    </li>
                    <li>
                      Select named database{' '}
                      <span className="font-mono text-slate-800 break-all">{NAMED_DB_ID}</span>{' '}
                      (not <span className="font-mono">(default)</span>).
                    </li>
                    <li>
                      Open the <strong className="text-slate-800">Rules</strong> tab, paste the updated{' '}
                      <span className="font-mono">firestore.rules</span> (or BCHL-only block), and click{' '}
                      <strong className="text-slate-800">Publish</strong>.
                    </li>
                    <li>
                      Open your downloaded <span className="font-mono">Business_Controller_Admin_Fixed.html</span>{' '}
                      and click <strong className="text-slate-800">Re-check Rules Sync</strong> inside BC HeartLink if prompted.
                    </li>
                  </ol>
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={!rulesText}
                      onClick={() => copyText('full', rulesText)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors"
                    >
                      {copiedKey === 'full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'full' ? 'Complete Rules Copied' : 'Copy Complete firestore.rules'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!bchlSection}
                      onClick={() => copyText('bchl', bchlSection)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
                    >
                      {copiedKey === 'bchl' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'bchl' ? 'BCHL Section Copied' : 'Copy BCHL Section Only'}</span>
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}

          {view === 'website_demo' && (
            <WebsiteDemoStudio
              onDownloadUserHtml={() => triggerDownload('user')}
              onOpenUserLivePreview={() => {
                setPreviewTarget('user');
                setView('preview');
              }}
            />
          )}

          {view === 'morph' && <LogoMorphStudio />}

          {view === 'safezones' && <SafeZoneStudio />}

          {view === 'preview' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setPreviewTarget('admin')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewTarget === 'admin'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Admin HTML (Fixed)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTarget('user')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      previewTarget === 'user'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    User HTML (Updated)
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => triggerDownload(previewTarget)}
                    disabled={downloadingId !== ''}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingId === previewTarget ? 'Saving...' : 'Download File'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {previewLoading ? (
                  <div className="h-[76vh] flex items-center justify-center text-sm text-slate-500">
                    Loading preview...
                  </div>
                ) : previewError ? (
                  <div className="h-[76vh] flex items-center justify-center text-sm text-red-700">
                    {previewError}
                  </div>
                ) : (
                  <iframe
                    key={previewTarget}
                    title={previewTarget === 'admin' ? 'Business Controller Admin Preview' : 'Business Controller User Preview'}
                    srcDoc={previewHtml}
                    className="w-full h-[76vh] border-0 bg-white"
                  />
                )}
              </div>
            </section>
          )}

          {view === 'rules' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRulesFilter('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      rulesFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Complete firestore.rules
                  </button>
                  <button
                    type="button"
                    onClick={() => setRulesFilter('bchl')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      rulesFilter === 'bchl'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    BCHL Section
                  </button>
                  <button
                    type="button"
                    onClick={() => setRulesFilter('banners')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      rulesFilter === 'banners'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Banner Rules (Untouched)
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={rulesQuery}
                      onChange={(e) => setRulesQuery(e.target.value)}
                      placeholder="Filter lines..."
                      className="h-9 pl-8 pr-3 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={!displayedRules}
                    onClick={() => copyText('view', displayedRules)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    {copiedKey === 'view' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'view' ? 'Copied' : 'Copy Visible Rules'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {rulesLoading ? (
                  <div className="p-8 space-y-3">
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                    <div className="h-4 bg-slate-100 rounded w-2/3" />
                    <div className="h-4 bg-slate-100 rounded w-1/2" />
                  </div>
                ) : rulesError ? (
                  <div className="p-8 text-sm text-red-700">
                    Failed to load firestore.rules: {rulesError}
                  </div>
                ) : !displayedRules ? (
                  <div className="p-8 text-sm text-slate-500 flex items-center justify-between">
                    <span>No rule lines match &ldquo;{rulesQuery}&rdquo;.</span>
                    <button
                      type="button"
                      onClick={() => setRulesQuery('')}
                      className="text-xs font-semibold text-slate-900 underline"
                    >
                      Clear Filter
                    </button>
                  </div>
                ) : (
                  <pre className="p-6 text-xs font-mono text-slate-800 bg-slate-50 overflow-auto max-h-[70vh] leading-relaxed tabular-nums">
                    {displayedRules}
                  </pre>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
