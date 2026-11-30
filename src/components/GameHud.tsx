import { Flame, Pause, Volume2, VolumeX, ShieldCheck, Gamepad2 } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  showTouchControls: boolean;
  onToggleMute: () => void;
  onToggleTouchControls: () => void;
  onOpenSmelter: () => void;
  onPause: () => void;
}

export function GameHud({
  hud,
  muted,
  showTouchControls,
  onToggleMute,
  onToggleTouchControls,
  onOpenSmelter,
  onPause,
}: GameHudProps) {
  const energyPct = Math.max(0, Math.min(100, Math.round((hud.energy / hud.maxEnergy) * 100)));
  const energyColor =
    energyPct > 60 ? '#ff9d00' : energyPct > 30 ? '#f39c12' : '#e74c3c';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 p-2.5 sm:p-4">
      {/* Main Top HUD Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Right Cluster (RTL Start): Saudi Coffee Cup Energy Meter */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#b87333]/70 bg-[#0f0f13]/92 px-3 py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
          {/* Custom SVG Sadu-Patterned Saudi Coffee Cup (Finjan) */}
          <svg
            viewBox="0 0 46 46"
            className="h-10 w-10 shrink-0"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="finjanFillClip">
                <path d="M9 14 L37 14 L32 39 Q23 43 14 39 Z" />
              </clipPath>
            </defs>
            {/* Subtle steam wisps when energy > 30 */}
            {energyPct > 30 && (
              <g stroke="#ffcb77" strokeWidth="1.5" fill="none" opacity="0.75">
                <path d="M18 10 Q16 6 19 3" />
                <path d="M27 10 Q29 6 26 3" />
              </g>
            )}
            {/* Finjan Ceramic Outline */}
            <path
              d="M9 14 L37 14 L32 39 Q23 43 14 39 Z"
              fill="#262024"
              stroke="#b87333"
              strokeWidth="2"
            />
            {/* Dynamic Saudi Coffee Fill Level */}
            <g clipPath="url(#finjanFillClip)">
              <rect
                x="6"
                y={14 + ((100 - energyPct) / 100) * 28}
                width="34"
                height="30"
                fill={energyColor}
              />
              {/* Traditional Sadu Pattern Stripe overlaid near middle */}
              <rect x="8" y="22" width="30" height="3" fill="#e74c3c" opacity="0.9" />
              <polygon points="16,26 19,29 16,32 13,29" fill="#f0f0f5" />
              <polygon points="23,26 26,29 23,32 20,29" fill="#2ecc71" />
              <polygon points="30,26 33,29 30,32 27,29" fill="#00ffff" />
              <rect x="10" y="33" width="26" height="2.2" fill="#f0f0f5" opacity="0.85" />
            </g>
            {/* Top Rim */}
            <ellipse cx="23" cy="14" rx="14" ry="3.2" fill="#d99a38" stroke="#ff9d00" strokeWidth="1.3" />
          </svg>

          <div className="min-w-[118px] sm:min-w-[152px]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-xs font-semibold text-[#f0f0f5]">
                قهوة بسام
              </span>
              <span
                className="font-display tabular-nums text-sm font-bold"
                style={{ color: energyColor }}
              >
                {energyPct}%
              </span>
            </div>
            <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border border-[#b87333]/60 bg-[#1a1a24]">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${energyPct}%`,
                  background:
                    energyPct > 60
                      ? 'linear-gradient(90deg, #b87333, #ff9d00)'
                      : energyPct > 30
                        ? '#f39c12'
                        : '#e74c3c',
                }}
              />
            </div>
          </div>
        </div>

        {/* Center Cluster: Materials Pouch (Fe, Cr, Stainless Steel) */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#b87333]/60 bg-[#0f0f13]/92 px-3.5 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
          {/* Hematite Fe */}
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
              <polygon points="14,2 25,9 22,25 6,25 3,10" fill="#47282b" stroke="#e74c3c" strokeWidth="2" />
              <path d="M9 19 L14 11 L20 15" stroke="#ff9d00" strokeWidth="2" fill="none" />
            </svg>
            <div className="leading-tight">
              <div className="font-display text-[11px] text-[#f0f0f5]/75">الهيماتيت</div>
              <div className="font-display tabular-nums text-sm font-bold text-[#ff9d00]">
                Fe {hud.hematiteCount}/{hud.hematiteTotal}
              </div>
            </div>
          </div>

          <div className="h-7 w-px bg-[#b87333]/40" aria-hidden="true" />

          {/* Chromium Cr */}
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
              <polygon points="14,2 19,12 17,25 11,25 9,12" fill="#d8f5ff" stroke="#00ffff" strokeWidth="1.8" />
              <polygon points="7,9 11,15 10,25 5,25" fill="#9bc2d6" stroke="#00ffff" strokeWidth="1.2" />
              <polygon points="21,10 24,25 18,25 18,16" fill="#9bc2d6" stroke="#00ffff" strokeWidth="1.2" />
            </svg>
            <div className="leading-tight">
              <div className="font-display text-[11px] text-[#f0f0f5]/75">الكروم</div>
              <div className="font-display tabular-nums text-sm font-bold text-[#00ffff]">
                Cr {hud.chromiumCount}/{hud.chromiumTotal}
              </div>
            </div>
          </div>

          {hud.hasStainlessSteel && (
            <>
              <div className="h-7 w-px bg-[#2ecc71]/40" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-[#2ecc71]">
                <ShieldCheck className="h-5 w-5 shrink-0" />
                <span className="font-display whitespace-nowrap text-xs font-bold sm:text-sm">
                  فولاذ مقاوم للصدأ
                </span>
              </div>
            </>
          )}
        </div>

        {/* Left Cluster (RTL End): Smelting Pot Button + Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSmelter}
            className={`font-display flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#00ffff] ${
              hud.canSmelt
                ? 'animate-smelter-pulse border-[#2ecc71] bg-[#2ecc71] text-[#0f0f13] shadow-[0_0_20px_rgba(46,204,113,0.55)]'
                : hud.hasStainlessSteel
                  ? 'border-[#2ecc71]/70 bg-[#1a1a24]/92 text-[#2ecc71] hover:bg-[#2ecc71]/15'
                  : 'border-[#ff9d00] bg-gradient-to-l from-[#b87333] to-[#7d471c] text-[#f0f0f5] hover:border-[#ffd27a]'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" />
            <span>{hud.canSmelt ? 'اصهر الفولاذ الآن!' : 'قدر الصهر (E)'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTouchControls}
            aria-label="إظهار أو إخفاء أزرار اللمس"
            title="أزرار اللمس على الشاشة"
            className={`hidden h-11 w-11 items-center justify-center rounded-xl border transition-colors sm:flex ${
              showTouchControls
                ? 'border-[#00ffff] bg-[#00ffff]/15 text-[#00ffff]'
                : 'border-[#b87333]/60 bg-[#0f0f13]/92 text-[#f0f0f5]/80 hover:border-[#ff9d00] hover:text-[#ff9d00]'
            }`}
          >
            <Gamepad2 className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#b87333]/60 bg-[#0f0f13]/92 text-[#ff9d00] transition-colors hover:border-[#ff9d00]"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="إيقاف مؤقت"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#b87333]/60 bg-[#0f0f13]/92 text-[#f0f0f5] transition-colors hover:border-[#ff9d00] hover:text-[#ff9d00]"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Quiet Single-Line Objective Guidance */}
      <div className="flex justify-center">
        <div className="rounded-lg bg-[#0f0f13]/80 px-4 py-1 text-center font-display text-xs text-[#f0f0f5]/90 sm:text-sm">
          <span className="text-[#ff9d00]">المهمة الحالية:</span> {hud.objectiveText}
        </div>
      </div>
    </div>
  );
}
