import { useState } from 'react';
import { Download, Layers, Sparkles, SlidersHorizontal } from 'lucide-react';

export interface SafeZonePreset {
  id: string;
  title: string;
  modeBn: string;
  width: number;
  height: number;
  ratioLabel: string;
  marginX: number;
  marginY: number;
  cornerRadius: number;
  accent: string;
  noteBn: string;
}

export const SAFE_ZONE_PRESETS: SafeZonePreset[] = [
  {
    id: 'my-cirkle-peek',
    title: 'My CirKle (Peek Carousel)',
    modeBn: 'পিক ক্যারোসেল — ৪ কোণা গোল কাট থেকে নিরাপদ',
    width: 1200,
    height: 640,
    ratioLabel: '15:8 (1.875:1)',
    marginX: 80,
    marginY: 50,
    cornerRadius: 92,
    accent: '#2563eb',
    noteBn: 'মেইন লেখা ও লোগো ভেতরের ১০৪০×৫৪০ বক্সে রাখলে সোয়াইপ ও গোল কোণায় এক চুলও কাটবে না।',
  },
  {
    id: 'facebook-wide',
    title: 'Facebook + Unique Wide',
    modeBn: 'ফেসবুক কভার ও ফুল স্লাইডার / ভার্টিক্যাল স্ট্যাক (লম্বাটে)',
    width: 1600,
    height: 640,
    ratioLabel: '5:2 (2.5:1)',
    marginX: 60,
    marginY: 60,
    cornerRadius: 64,
    accent: '#059669',
    noteBn: 'ফেসবুক কভার (২× HD) এবং অ্যাপের Full Slider ও Stack-এর জন্য সবচেয়ে স্লিম লম্বাটে সাইজ।',
  },
  {
    id: 'bento-grid2',
    title: 'Bento & 2-Column Mini Grid',
    modeBn: 'বেন্টো ছোট কার্ড ও ২-কলাম স্কয়ার গ্রিড',
    width: 1080,
    height: 1080,
    ratioLabel: '1:1 Square',
    marginX: 108,
    marginY: 108,
    cornerRadius: 84,
    accent: '#7c3aed',
    noteBn: 'অর্ধেক স্ক্রিনের গ্রিড কার্ডে পড়া সহজ রাখতে ১০% (১০৮px) চারপাশ ফাঁকা রাখা হয়েছে।',
  },
  {
    id: 'story-strip',
    title: 'Compact Story Strip',
    modeBn: 'স্টোরি স্ট্রিপ (পোর্ট্রেট কার্ড)',
    width: 1080,
    height: 1350,
    ratioLabel: '4:5 Portrait',
    marginX: 96,
    marginY: 96,
    cornerRadius: 84,
    accent: '#db2777',
    noteBn: 'পাশাপাশি স্ক্রল হওয়া স্টোরি কার্ডের জন্য ৮৮৮×১১৫৮ সেফ এরিয়া।',
  },
  {
    id: 'spotlight-16-9',
    title: 'Spotlight Focus (Wide Hero)',
    modeBn: 'স্পটলাইট ফোকাস ও ওয়াইড হিরো ব্যানার',
    width: 1280,
    height: 720,
    ratioLabel: '16:9 HD',
    marginX: 70,
    marginY: 52,
    cornerRadius: 56,
    accent: '#0284c7',
    noteBn: 'স্ট্যান্ডার্ড ১৬:৯ হিরো ব্যানার — Bento প্রথম কার্ড ও Spotlight মোডের জন্য সেরা।',
  },
  {
    id: 'deck-4-3',
    title: 'Card Deck Stack',
    modeBn: 'কার্ড ডেক স্ট্যাক (তাসের গাদি স্টাইল)',
    width: 1080,
    height: 810,
    ratioLabel: '4:3 Classic',
    marginX: 80,
    marginY: 80,
    cornerRadius: 60,
    accent: '#d97706',
    noteBn: 'তাসের গাদির মতো পেছনের কার্ড উঁকি দেওয়ার জন্য ৯২০×৬৫০ সেফ জোন।',
  },
];

type TemplateVariant = 'pixellab' | 'chatgpt';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function renderSafeZoneBlob(
  preset: SafeZonePreset,
  variant: TemplateVariant
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const { width: W, height: H, marginX: mx, marginY: my, cornerRadius: cr } = preset;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas 2D context unavailable'));
      return;
    }

    const safeW = Math.max(40, W - mx * 2);
    const safeH = Math.max(40, H - my * 2);
    const unit = Math.min(W, H);
    const strokeW = Math.max(2, Math.round(unit * 0.0045));
    const dashLen = Math.max(10, Math.round(unit * 0.018));
    const gapLen = Math.max(7, Math.round(unit * 0.012));

    if (variant === 'chatgpt') {
      // Crisp solid white canvas so ChatGPT respects exact aspect ratio & inner bounds
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Soft outer bleed tint outside Safe Zone
      ctx.save();
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.fillRect(0, 0, W, my);
      ctx.fillRect(0, H - my, W, my);
      ctx.fillRect(0, my, mx, safeH);
      ctx.fillRect(W - mx, my, mx, safeH);
      ctx.restore();

      // Rounded corner clip reference line
      ctx.save();
      drawRoundedRectPath(ctx, 2, 2, W - 4, H - 4, cr);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = strokeW;
      ctx.setLineDash([dashLen * 0.7, gapLen * 0.7]);
      ctx.stroke();
      ctx.restore();

      // Clean white inner safe area
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx, my, safeW, safeH);

      // Dashed Safe-Zone frame
      ctx.save();
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.65)';
      ctx.lineWidth = strokeW;
      ctx.setLineDash([dashLen, gapLen]);
      ctx.strokeRect(mx, my, safeW, safeH);
      ctx.restore();

      // Subtle center guidelines
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = Math.max(1, Math.round(strokeW * 0.5));
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(W / 2, my);
      ctx.lineTo(W / 2, H - my);
      ctx.moveTo(mx, H / 2);
      ctx.lineTo(W - mx, H / 2);
      ctx.stroke();
      ctx.restore();

      // Minimal label at top margin
      const fontSize = Math.max(14, Math.round(unit * 0.025));
      ctx.fillStyle = 'rgba(71, 85, 105, 0.82)';
      ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `CANVAS ${W}×${H} (${preset.ratioLabel}) · KEEP ALL TEXT INSIDE SAFE ZONE (${safeW}×${safeH})`,
        W / 2,
        Math.max(fontSize, my / 2)
      );
    } else {
      // Transparent PixelLab Overlay PNG
      ctx.clearRect(0, 0, W, H);

      // 1. Highlight outside rounded corner mask in translucent rose-red (what gets cropped by card border-radius)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      drawRoundedRectPath(ctx, 0, 0, W, H, cr);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.fill('evenodd');
      ctx.restore();

      // 2. Highlight margin bleed band outside Safe Zone in translucent amber
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.rect(mx, my, safeW, safeH);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.13)';
      ctx.fill('evenodd');
      ctx.restore();

      // 3. Outer rounded corner curve outline (Red)
      ctx.save();
      drawRoundedRectPath(ctx, strokeW / 2, strokeW / 2, W - strokeW, H - strokeW, cr);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.lineWidth = strokeW;
      ctx.stroke();
      ctx.restore();

      // 4. Inner Safe Zone dashed box (Bright Emerald + subtle dark halo for light/dark bg visibility)
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = strokeW + 2;
      ctx.setLineDash([dashLen, gapLen]);
      ctx.strokeRect(mx, my, safeW, safeH);

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = strokeW;
      ctx.setLineDash([dashLen, gapLen]);
      ctx.strokeRect(mx, my, safeW, safeH);
      ctx.restore();

      // 5. Crisp corner L-brackets inside Safe Box
      const brk = Math.max(18, Math.round(unit * 0.045));
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = Math.max(3, Math.round(strokeW * 1.4));
      const corners = [
        [mx, my, 1, 1],
        [mx + safeW, my, -1, 1],
        [mx, my + safeH, 1, -1],
        [mx + safeW, my + safeH, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * brk);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * brk, cy);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Center crosshair lines (subtle cyan)
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = Math.max(1.5, Math.round(strokeW * 0.6));
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(W / 2, my);
      ctx.lineTo(W / 2, H - my);
      ctx.moveTo(mx, H / 2);
      ctx.lineTo(W - mx, H / 2);
      ctx.stroke();
      ctx.restore();

      // 7. Margin pill tag at top margin (readable on any bg)
      const fontSize = Math.max(13, Math.round(unit * 0.024));
      const tag = `SAFE: ${safeW}×${safeH}px  |  MARGIN: ${mx}×${my}px  |  CANVAS: ${W}×${H}px`;
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const tw = ctx.measureText(tag).width + fontSize * 1.6;
      const th = fontSize * 1.7;
      const tx = (W - tw) / 2;
      const ty = Math.max(4, (my - th) / 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      drawRoundedRectPath(ctx, tx, ty, tw, th, th / 2);
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, W / 2, ty + th / 2);
    }

    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to export PNG blob'));
    }, 'image/png');
  });
}

export default function SafeZoneStudio() {
  const [busyKey, setBusyKey] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  // Custom generator state
  const [custW, setCustW] = useState<number>(1200);
  const [custH, setCustH] = useState<number>(640);
  const [custMx, setCustMx] = useState<number>(80);
  const [custMy, setCustMy] = useState<number>(50);
  const [custCr, setCustCr] = useState<number>(92);

  const downloadTemplate = async (preset: SafeZonePreset, variant: TemplateVariant) => {
    const key = `${preset.id}:${variant}`;
    if (busyKey) return;
    setBusyKey(key);
    setStatusMsg('');
    try {
      const blob = await renderSafeZoneBlob(preset, variant);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const suffix = variant === 'pixellab' ? 'PixelLab_Overlay' : 'ChatGPT_Guide';
      a.href = url;
      a.download = `BC_${preset.id}_${preset.width}x${preset.height}_${suffix}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setStatusMsg(`ডাউনলোড সম্পন্ন: ${preset.width}×${preset.height} (${suffix}.png)`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setBusyKey('');
    }
  };

  const downloadCustom = async (variant: TemplateVariant) => {
    const w = Math.min(3200, Math.max(300, Math.round(custW) || 1200));
    const h = Math.min(3200, Math.max(200, Math.round(custH) || 640));
    const mx = Math.min(Math.floor(w * 0.3), Math.max(10, Math.round(custMx) || 60));
    const my = Math.min(Math.floor(h * 0.3), Math.max(10, Math.round(custMy) || 50));
    const cr = Math.min(Math.floor(Math.min(w, h) * 0.4), Math.max(0, Math.round(custCr) || 0));
    await downloadTemplate(
      {
        id: 'custom',
        title: 'Custom Size',
        modeBn: 'কাস্টম পিক্সেলল্যাব সাইজ',
        width: w,
        height: h,
        ratioLabel: `${w}:${h}`,
        marginX: mx,
        marginY: my,
        cornerRadius: cr,
        accent: '#0f172a',
        noteBn: '',
      },
      variant
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Instructions */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-slate-900">
              PixelLab ও ChatGPT খালি Safe-Zone টেমপ্লেট (PNG)
            </h2>
            <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
              প্রতিটি ডিসপ্লে মোডের আসল পিক্সেল সাইজ অনুযায়ী নিচে দুই ধরনের খালি PNG পাবেন — একটি{' '}
              <strong className="text-emerald-700">PixelLab Transparent Overlay</strong> (ডিজাইনের ওপর লেয়ার বসিয়ে কাজ করার জন্য) এবং আরেকটি{' '}
              <strong className="text-blue-700">ChatGPT White Guide</strong> (ChatGPT-তে রেফারেন্স হিসেবে দেওয়ার জন্য)।
            </p>
          </div>
          {statusMsg && (
            <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              {statusMsg}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700">
          <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1">
            <div className="font-bold text-emerald-900 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>PixelLab-এ ব্যবহারের নিয়ম (Transparent PNG)</span>
            </div>
            <p className="leading-relaxed">
              প্রথমে PixelLab-এ Image Size দিন (যেমন <strong>1200×640</strong>)। এরপর{' '}
              <strong>+ → From Gallery</strong> থেকে <em>PixelLab Overlay PNG</em> নিয়ে Full Screen করুন এবং লেয়ার Lock করুন। সব লেখা সবুজ ড্যাশ বক্সের ভেতরে রেখে সেভ করার আগে গাইড লেয়ারের 👁️ (Eye) অফ করে দিন।
            </p>
          </div>
          <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200 space-y-1">
            <div className="font-bold text-blue-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ChatGPT-তে ব্যবহারের নিয়ম (White Guide PNG)</span>
            </div>
            <p className="leading-relaxed">
              ব্যানার প্রম্পটের সাথে <em>ChatGPT Guide PNG</em> + আপনার <strong>BC লোগো</strong> আপলোড করুন। এতে ChatGPT সঠিক অনুপাত ও ভেতরের Safe Margin মেনে ব্যানার বানাবে, গোল কোণায় কিছু কাটবে না।
            </p>
          </div>
        </div>
      </section>

      {/* Preset Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SAFE_ZONE_PRESETS.map((p) => {
          const safeW = p.width - p.marginX * 2;
          const safeH = p.height - p.marginY * 2;
          const xPct = (p.marginX / p.width) * 100;
          const yPct = (p.marginY / p.height) * 100;
          const wPct = (safeW / p.width) * 100;
          const hPct = (safeH / p.height) * 100;
          const rxPct = (p.cornerRadius / p.width) * 100;

          return (
            <div
              key={p.id}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{p.modeBn}</p>
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 whitespace-nowrap">
                    {p.width}×{p.height}
                  </span>
                </div>

                {/* Proportional Visual Diagram */}
                <div className="bg-slate-100 border border-slate-200 rounded-lg p-3 flex items-center justify-center min-h-[156px]">
                  <svg
                    viewBox={`0 0 ${p.width} ${p.height}`}
                    className="max-h-[132px] max-w-full shadow-sm"
                    style={{
                      backgroundImage:
                        'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                      backgroundSize: '12px 12px',
                      backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    {/* Red rounded corner clip mask */}
                    <rect
                      x={2}
                      y={2}
                      width={p.width - 4}
                      height={p.height - 4}
                      rx={p.cornerRadius}
                      ry={p.cornerRadius}
                      fill="rgba(255,255,255,0.55)"
                      stroke="#ef4444"
                      strokeWidth={Math.max(4, Math.round(Math.min(p.width, p.height) * 0.008))}
                    />
                    {/* Green Safe-Zone Rect */}
                    <rect
                      x={p.marginX}
                      y={p.marginY}
                      width={safeW}
                      height={safeH}
                      fill="rgba(16, 185, 129, 0.08)"
                      stroke="#10b981"
                      strokeWidth={Math.max(4, Math.round(Math.min(p.width, p.height) * 0.008))}
                      strokeDasharray={`${Math.round(p.width * 0.02)} ${Math.round(p.width * 0.012)}`}
                    />
                    {/* Crosshair */}
                    <line
                      x1={p.width / 2}
                      y1={p.marginY}
                      x2={p.width / 2}
                      y2={p.height - p.marginY}
                      stroke="rgba(56,189,248,0.6)"
                      strokeWidth={Math.max(2, Math.round(Math.min(p.width, p.height) * 0.004))}
                      strokeDasharray="10 10"
                    />
                    <line
                      x1={p.marginX}
                      y1={p.height / 2}
                      x2={p.width - p.marginX}
                      y2={p.height / 2}
                      stroke="rgba(56,189,248,0.6)"
                      strokeWidth={Math.max(2, Math.round(Math.min(p.width, p.height) * 0.004))}
                      strokeDasharray="10 10"
                    />
                  </svg>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-3 gap-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
                  <div>
                    <div className="text-slate-500">অনুপাত</div>
                    <div className="font-bold text-slate-800">{p.ratioLabel.split(' ')[0]}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">মার্জিন (X×Y)</div>
                    <div className="font-bold text-amber-700">{p.marginX}×{p.marginY}px</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Safe Box</div>
                    <div className="font-bold text-emerald-700">{safeW}×{safeH}</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed" data-safe-meta={`${xPct.toFixed(1)}-${yPct.toFixed(1)}-${wPct.toFixed(1)}-${hPct.toFixed(1)}-${rxPct.toFixed(1)}`}>
                  {p.noteBn}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={busyKey !== ''}
                  onClick={() => downloadTemplate(p, 'pixellab')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>PixelLab PNG</span>
                </button>
                <button
                  type="button"
                  disabled={busyKey !== ''}
                  onClick={() => downloadTemplate(p, 'chatgpt')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 disabled:opacity-50 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>ChatGPT PNG</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Custom Safe-Zone Builder */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-700" />
          <h3 className="text-sm font-bold text-slate-900">
            কাস্টম PixelLab Safe-Zone মেকার (যেকোনো সাইজ বানিয়ে নিন)
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold text-slate-600 block">Width (px)</span>
            <input
              type="number"
              min={300}
              max={3200}
              value={custW}
              onChange={(e) => setCustW(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-600 block">Height (px)</span>
            <input
              type="number"
              min={200}
              max={3200}
              value={custH}
              onChange={(e) => setCustH(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-600 block">ডান-বাম Margin</span>
            <input
              type="number"
              min={10}
              max={400}
              value={custMx}
              onChange={(e) => setCustMx(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-600 block">উপর-নিচ Margin</span>
            <input
              type="number"
              min={10}
              max={400}
              value={custMy}
              onChange={(e) => setCustMy(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="font-semibold text-slate-600 block">Corner Radius</span>
            <input
              type="number"
              min={0}
              max={300}
              value={custCr}
              onChange={(e) => setCustCr(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-slate-300 rounded-lg font-mono"
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busyKey !== ''}
            onClick={() => downloadCustom('pixellab')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Custom PixelLab Overlay PNG</span>
          </button>
          <button
            type="button"
            disabled={busyKey !== ''}
            onClick={() => downloadCustom('chatgpt')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Custom ChatGPT Guide PNG</span>
          </button>
        </div>
      </section>
    </div>
  );
}
