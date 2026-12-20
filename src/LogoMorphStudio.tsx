import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  Copy,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Video,
} from 'lucide-react';

const FINAL_VIDEO_URL = '/assets/aistudio/VN20261219_032516_f8700271.mp4';
const FINAL_LOGO_URL = '/assets/aistudio/20261219_034151_1158b5cc.jpg';

const VIDEO_DURATION_SEC = 2.5;
const BRAND_NAVY = '#002764';

// Exact pixel-measured lockup bounds inside VN20261219_032516_f8700271.mp4 (1080x1920 -> 463x263+308+831)
const LOCKUP_BOX_STYLE = {
  left: `${(308 / 1080) * 100}%`,
  top: `${(831 / 1920) * 100}%`,
  width: `${(463 / 1080) * 100}%`,
  height: `${(263 / 1920) * 100}%`,
};

// Exact trim mapping of 20261219_034151_1158b5cc.jpg (3260x3264 -> active mark 2754x1564+326+863)
const TRIMMED_LOGO_IMG_STYLE = {
  left: `${(-326 / 2754) * 100}%`,
  top: `${(-863 / 1564) * 100}%`,
  width: `${(3260 / 2754) * 100}%`,
  height: `${(3264 / 1564) * 100}%`,
  maxWidth: 'none',
};

const SPLASH_EMBED_SNIPPET = `<!-- Business Controller — Final Splash Screen (2.50s, 1080×1920, 60fps) -->
<style>
  #bc-splash {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), visibility 420ms;
    cursor: pointer;
  }
  #bc-splash.is-hidden {
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
  }
  #bc-splash video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #FFFFFF;
    mix-blend-mode: multiply;
  }
  #bc-splash img.bc-fallback {
    display: none;
    width: 42.87%;
    height: auto;
  }
</style>

<div id="bc-splash" role="presentation" aria-label="Business Controller">
  <video
    id="bc-splash-video"
    src="/assets/aistudio/VN20261219_032516_f8700271.mp4"
    poster="/assets/aistudio/20261219_034151_1158b5cc.jpg"
    autoplay
    muted
    playsinline
    preload="auto"
  ></video>
  <img
    id="bc-splash-fallback"
    class="bc-fallback"
    src="/assets/aistudio/20261219_034151_1158b5cc.jpg"
    alt="Business Controller"
  />
</div>

<script>
  (() => {
    const splash = document.getElementById('bc-splash');
    const video = document.getElementById('bc-splash-video');
    const fallback = document.getElementById('bc-splash-fallback');
    if (!splash || !video) return;

    let dismissed = false;
    const hideSplash = () => {
      if (dismissed) return;
      dismissed = true;
      splash.classList.add('is-hidden');
      setTimeout(() => splash.remove(), 460);
    };

    splash.addEventListener('click', hideSplash, { once: true });
    video.addEventListener('ended', () => setTimeout(hideSplash, 260), { once: true });
    video.addEventListener('error', () => {
      video.style.display = 'none';
      if (fallback) fallback.style.display = 'block';
      setTimeout(hideSplash, 1400);
    }, { once: true });

    const safetyTimer = setTimeout(hideSplash, 3800);
    video.play().catch(() => {
      video.style.display = 'none';
      if (fallback) fallback.style.display = 'block';
      clearTimeout(safetyTimer);
      setTimeout(hideSplash, 1400);
    });
  })();
</script>`;

function formatSec(sec: number): string {
  const safe = Number.isFinite(sec) ? Math.max(0, Math.min(VIDEO_DURATION_SEC, sec)) : 0;
  return `${safe.toFixed(2)}s`;
}

export default function LogoMorphStudio() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.25 | 0.5 | 1>(1);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [compareSideBySide, setCompareSideBySide] = useState(false);
  const [showOverlayCheck, setShowOverlayCheck] = useState(false);
  const [overlayOpacity, setOverlayOpacity] = useState(0.5);
  const [showDashTransition, setShowDashTransition] = useState(false);
  const [dashVisible, setDashVisible] = useState(false);

  const [duration, setDuration] = useState(VIDEO_DURATION_SEC);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedHex, setCopiedHex] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const clearFadeTimer = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  // Smooth rAF scrubber readout synchronized with native video currentTime
  useEffect(() => {
    const tick = () => {
      const v = videoRef.current;
      if (v && !v.paused && !v.ended) {
        setCurrentTime(v.currentTime);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      clearFadeTimer();
    };
  }, [clearFadeTimer]);

  // Apply playbackRate whenever speed changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Auto-play on mount (muted + playsInline for mobile/iframe compatibility)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
    v.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, []);

  // Reset dashboard preview when toggle is turned off
  useEffect(() => {
    if (!showDashTransition) {
      clearFadeTimer();
      setDashVisible(false);
    }
  }, [showDashTransition, clearFadeTimer]);

  const handleTogglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    clearFadeTimer();
    setDashVisible(false);
    if (v.paused || v.ended) {
      if (v.ended || v.currentTime >= duration - 0.02) {
        v.currentTime = 0;
        setCurrentTime(0);
      }
      v.playbackRate = speed;
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const v = videoRef.current;
    if (!v) return;
    clearFadeTimer();
    setDashVisible(false);
    v.currentTime = 0;
    setCurrentTime(0);
    v.playbackRate = speed;
    v.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleScrub = (nextSec: number) => {
    const v = videoRef.current;
    if (!v) return;
    clearFadeTimer();
    setDashVisible(false);
    v.pause();
    v.currentTime = Math.max(0, Math.min(duration, nextSec));
    setCurrentTime(v.currentTime);
    setIsPlaying(false);
  };

  const handleVideoEnded = () => {
    setCurrentTime(duration);
    if (showDashTransition) {
      setIsPlaying(false);
      clearFadeTimer();
      fadeTimerRef.current = window.setTimeout(() => {
        setDashVisible(true);
        if (loopEnabled) {
          fadeTimerRef.current = window.setTimeout(() => {
            handleReplay();
          }, 1400);
        }
      }, 280);
      return;
    }

    if (loopEnabled) {
      const v = videoRef.current;
      if (v) {
        clearFadeTimer();
        fadeTimerRef.current = window.setTimeout(() => {
          v.currentTime = 0;
          setCurrentTime(0);
          v.playbackRate = speed;
          v.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }, 450);
      }
    } else {
      setIsPlaying(false);
    }
  };

  const downloadAsset = async (url: string, filename: string, label: string) => {
    setStatusMsg(`${label} ডাউনলোড হচ্ছে...`);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Asset could not be fetched');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      setStatusMsg(`${filename} ডাউনলোড হয়েছে।`);
      setTimeout(() => setStatusMsg((prev) => (prev === `${filename} ডাউনলোড হয়েছে।` ? '' : prev)), 3000);
    } catch {
      setStatusMsg('ডাউনলোড করা যায়নি, আবার চেষ্টা করুন।');
    }
  };

  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(SPLASH_EMBED_SNIPPET);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      setCopiedCode(false);
    }
  };

  const copyHex = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_NAVY);
      setCopiedHex(true);
      setTimeout(() => setCopiedHex(false), 1800);
    } catch {
      setCopiedHex(false);
    }
  };

  const pct = duration > 0 ? Math.round((currentTime / duration) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Final Splash Screen &amp; Official Logo
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#002764] text-white rounded">
              Final
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Business Controller অ্যাপের চূড়ান্ত ৬০fps স্প্ল্যাশ অ্যানিমেশন (<span className="font-mono text-xs">1080×1920 · 2.50s</span>) ও অফিশিয়াল লোগো।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadAsset(FINAL_VIDEO_URL, 'Business_Controller_Final_Splash.mp4', 'ভিডিও')
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#002764] rounded-lg hover:bg-[#00317c] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Final Video (.mp4)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAsset(FINAL_LOGO_URL, 'Business_Controller_Final_Logo.jpg', 'লোগো')
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Final Logo (.jpg)</span>
          </button>
        </div>
      </section>

      {statusMsg && (
        <div className="px-4 py-2 text-xs font-medium text-[#002764] bg-white border border-slate-200 rounded-lg">
          {statusMsg}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live 9:16 Splash Player */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-5">
          {/* Player Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#002764] rounded-lg hover:bg-[#00317c] transition-colors whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={() => setLoopEnabled((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  loopEnabled
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Loop</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {([1, 0.5, 0.25] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                      speed === rate
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {rate === 1 ? '1.0x' : `${rate}x`}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums px-1">
                {formatSec(currentTime)} / {formatSec(duration)}
              </span>
            </div>
          </div>

          {/* Preview Stage */}
          <div className="flex flex-wrap items-center justify-center gap-6 bg-slate-50 rounded-xl border border-slate-200 p-4 md:p-6">
            {/* Official 9:16 Phone Splash Frame */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Final Splash Preview (9:16 · 60fps)
              </span>
              <div className="relative w-[280px] sm:w-[306px] aspect-[9/16] bg-white border border-slate-300 rounded-[28px] shadow-sm overflow-hidden">
                {videoError ? (
                  <div className="w-full h-full flex items-center justify-center bg-white p-8">
                    <img
                      src={FINAL_LOGO_URL}
                      alt="Business Controller Final Logo"
                      referrerPolicy="no-referrer"
                      className="w-full max-w-[180px] h-auto object-contain"
                    />
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    src={FINAL_VIDEO_URL}
                    poster={FINAL_LOGO_URL}
                    muted
                    playsInline
                    preload="auto"
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) setDuration(d);
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={handleVideoEnded}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-cover bg-white mix-blend-multiply"
                  />
                )}

                {/* Pixel-Exact Static Logo Alignment Overlay (for inspection) */}
                {showOverlayCheck && !dashVisible && (
                  <div
                    className="pointer-events-none absolute overflow-hidden"
                    style={{ ...LOCKUP_BOX_STYLE, opacity: overlayOpacity }}
                  >
                    <img
                      src={FINAL_LOGO_URL}
                      alt="Final Logo Overlay Check"
                      referrerPolicy="no-referrer"
                      className="absolute"
                      style={TRIMMED_LOGO_IMG_STYLE}
                    />
                  </div>
                )}

                {/* Simulated App Dashboard Cross-Fade */}
                {showDashTransition && (
                  <div
                    className={`absolute inset-0 bg-slate-50 flex flex-col transition-opacity duration-500 ${
                      dashVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="bg-[#002764] text-white px-5 pt-8 pb-5 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden p-0.5">
                          <img
                            src={FINAL_LOGO_URL}
                            alt="BC"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-tight">Business Controller</div>
                          <div className="text-[10px] text-white/75">Dashboard Ready</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleReplay}
                        className="text-[10px] font-semibold bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-md transition-colors"
                      >
                        Replay
                      </button>
                    </div>

                    <div className="p-4 space-y-3 flex-1">
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                        <div className="text-[11px] text-slate-500">আজকের বিক্রি</div>
                        <div className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">৳ 48,250</div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white border border-slate-200 rounded-xl p-3">
                          <div className="text-[10px] text-slate-500">নিট লাভ</div>
                          <div className="text-sm font-bold text-emerald-700 mt-0.5 tabular-nums">৳ 12,840</div>
                        </div>
                        <div className="bg-white border border-slate-200 rounded-xl p-3">
                          <div className="text-[10px] text-slate-500">মোট অর্ডার</div>
                          <div className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">126</div>
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
                        <div className="text-[11px] font-semibold text-slate-800">কুইক মেনু</div>
                        <div className="grid grid-cols-3 gap-2 text-[10px] font-medium text-slate-700 text-center">
                          <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">বিক্রি</div>
                          <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">স্টক</div>
                          <div className="bg-slate-50 border border-slate-200 rounded-lg py-2">ক্যাশবুক</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Side-by-Side End-Frame Target */}
            {compareSideBySide && (
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Final Official Logo (End-Frame)
                </span>
                <div className="relative w-[280px] sm:w-[306px] aspect-[9/16] bg-white border border-slate-300 rounded-[28px] overflow-hidden">
                  <div className="absolute overflow-hidden" style={LOCKUP_BOX_STYLE}>
                    <img
                      src={FINAL_LOGO_URL}
                      alt="Business Controller Official Logo End-Frame"
                      referrerPolicy="no-referrer"
                      className="absolute"
                      style={TRIMMED_LOGO_IMG_STYLE}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scrubber & View Toggles */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>ফ্রেম-বাই-ফ্রেম দেখতে স্লাইডার টানুন</span>
                <span className="font-mono tabular-nums">{pct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.01}
                value={currentTime}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="Splash Video Timeline Scrubber"
                className="w-full accent-[#002764] cursor-pointer"
              />
              <div className="grid grid-cols-4 gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                <button
                  type="button"
                  onClick={() => handleScrub(0.4)}
                  className="text-left hover:text-slate-900"
                >
                  0.40s B Start
                </button>
                <button
                  type="button"
                  onClick={() => handleScrub(1.0)}
                  className="text-left hover:text-slate-900"
                >
                  1.00s Bars
                </button>
                <button
                  type="button"
                  onClick={() => handleScrub(1.65)}
                  className="text-left hover:text-slate-900"
                >
                  1.65s C + Arrow
                </button>
                <button
                  type="button"
                  onClick={() => handleScrub(duration)}
                  className="text-right hover:text-slate-900"
                >
                  {formatSec(duration)} Final
                </button>
              </div>
            </div>

            {/* Inspection Toggles */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCompareSideBySide((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  compareSideBySide
                    ? 'bg-[#002764] text-white border-[#002764]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Side-by-Side Logo Compare</span>
              </button>

              <button
                type="button"
                onClick={() => setShowOverlayCheck((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  showOverlayCheck
                    ? 'bg-[#002764] text-white border-[#002764]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Logo Overlay Check</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDashTransition((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  showDashTransition
                    ? 'bg-[#002764] text-white border-[#002764]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Fade to App Preview</span>
              </button>
            </div>

            {showOverlayCheck && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-slate-600 whitespace-nowrap">Overlay Opacity</span>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="flex-1 accent-[#002764] cursor-pointer"
                />
                <span className="font-mono text-xs text-slate-700 tabular-nums w-9 text-right">
                  {Math.round(overlayOpacity * 100)}%
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Right: Final Logo Master & Production Specs */}
        <section className="lg:col-span-5 space-y-5">
          {/* Official Final Logo Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#002764]" />
                <h3 className="text-sm font-bold text-slate-900">Final Official Logo</h3>
              </div>
              <span className="font-mono text-[11px] text-slate-500">3260×3264 px</span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-center">
              <img
                src={FINAL_LOGO_URL}
                alt="Business Controller Final Official Logo"
                referrerPolicy="no-referrer"
                className="w-full max-w-[260px] h-auto object-contain"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[11px] text-slate-500">Brand Navy</div>
                <button
                  type="button"
                  onClick={copyHex}
                  className="flex items-center gap-2 font-mono font-semibold text-slate-900 hover:text-[#002764]"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/10 shrink-0"
                    style={{ backgroundColor: BRAND_NAVY }}
                  />
                  <span>{copiedHex ? 'Copied!' : BRAND_NAVY}</span>
                </button>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[11px] text-slate-500">Active Mark Ratio</div>
                <div className="font-mono font-semibold text-slate-900 tabular-nums">
                  1.76 : 1
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[11px] text-slate-500">Canvas / Background</div>
                <div className="font-mono font-semibold text-slate-900">#FFFFFF</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-[11px] text-slate-500">Trimmed Size</div>
                <div className="font-mono font-semibold text-slate-900 tabular-nums">
                  2754×1564 px
                </div>
              </div>
            </div>
          </div>

          {/* Video Specs Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-[#002764]" />
                <h3 className="text-sm font-bold text-slate-900">Splash Video Specs</h3>
              </div>
              <span className="font-mono text-[11px] text-slate-500">H.264 · MP4</span>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <dt className="text-slate-500">Resolution</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums">
                1080 × 1920 (9:16)
              </dd>
              <dt className="text-slate-500">Frame Rate</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums">
                60 fps
              </dd>
              <dt className="text-slate-500">Duration</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums">
                2.50 seconds
              </dd>
              <dt className="text-slate-500">File Size</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums">
                1.17 MB
              </dd>
              <dt className="text-slate-500">End-Frame Lockup</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums">
                42.9% width · Centered
              </dd>
            </dl>
          </div>

          {/* Ready-to-Use Embed Code */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Splash Embed Snippet</h3>
              <button
                type="button"
                onClick={copyEmbedCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#002764] rounded-lg hover:bg-[#00317c] transition-colors whitespace-nowrap"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy HTML/JS'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              অটো-প্লে, ট্যাপ-টু-স্কিপ, এবং ভিডিও লোড না হলে অফিশিয়াল লোগো ফলব্যাকসহ রেডি কোড।
            </p>
            <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-700 overflow-x-auto max-h-40 leading-relaxed">
              {SPLASH_EMBED_SNIPPET}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
