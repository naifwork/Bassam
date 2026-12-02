import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Headphones, Square, BookOpen } from 'lucide-react';
import { ASSETS } from '../game/levelData';
import { GDD_CREDITS } from '../data/gddStudents';

interface TitleScreenProps {
  onStart: () => void;
  onOpenGdd: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function TitleScreen({ onStart, onOpenGdd, muted, onToggleMute }: TitleScreenProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [narrationPlaying, setNarrationPlaying] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [onStart]);

  const toggleNarration = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(ASSETS.narrationAudio);
      audioRef.current.addEventListener('ended', () => setNarrationPlaying(false));
    }
    if (narrationPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setNarrationPlaying(false);
    } else {
      audioRef.current.play().then(() => setNarrationPlaying(true)).catch(() => {});
    }
  };

  const stopNarration = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setNarrationPlaying(false);
    }
  };

  const handleStartClick = () => {
    stopNarration();
    onStart();
  };

  const handleOpenGddClick = () => {
    stopNarration();
    onOpenGdd();
  };

  return (
    <div className="no-print fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-[#0f0f13]">
      {/* Animated Key-Art Backdrop (Cracked Dam & Saudi Heritage Village) */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={ASSETS.damHeroBg}
          alt="سد الوادي العظيم المتصدع في ربوع السعودية"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover animate-slow-pan opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f13] via-[#0f0f13]/65 to-[#0f0f13]/75" />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0f0f13]/80 via-transparent to-[#0f0f13]/70" />
      </div>

      {/* Subtle Rising Embers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[12, 26, 44, 62, 78, 88].map((leftPct, i) => (
          <span
            key={leftPct}
            className="animate-ember absolute bottom-10 h-1.5 w-1.5 rounded-full bg-[#ff9d00]"
            style={{
              left: `${leftPct}%`,
              animationDelay: `${i * 0.55}s`,
              boxShadow: '0 0 8px #ff9d00',
            }}
          />
        ))}
      </div>

      {/* Top Subtle Utility Row */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <div className="font-display text-xs text-[#f0f0f5]/85 sm:text-sm">
          <span>{GDD_CREDITS.designCredit}</span>
          <span className="mx-2 text-[#b87333]" aria-hidden="true">·</span>
          <span>{GDD_CREDITS.coordinatorLabel}: {GDD_CREDITS.coordinatorName}</span>
          <span className="mx-2 hidden text-[#b87333] sm:inline" aria-hidden="true">·</span>
          <span className="hidden text-[#ff9d00] sm:inline">المرحلة الأولى: جبال الدرع العربي</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#b87333]/60 bg-[#1a1a24]/90 text-[#ff9d00] transition-colors hover:border-[#ff9d00] hover:bg-[#b87333]/25 focus-visible:outline-2 focus-visible:outline-[#ff9d00]"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Center Focal Lockup & Start CTA */}
      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        {/* Bespoke Saudi Heritage Smelting Crest SVG */}
        <svg
          viewBox="0 0 220 74"
          className="mb-3 h-14 w-44 sm:h-16 sm:w-52"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffd26a" />
              <stop offset="50%" stopColor="#ff9d00" />
              <stop offset="100%" stopColor="#b87333" />
            </linearGradient>
          </defs>
          <path
            d="M14 40 L72 40 M148 40 L206 40"
            stroke="url(#crestGold)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon points="50,40 58,33 66,40 58,47" fill="#b87333" stroke="#ff9d00" strokeWidth="1.2" />
          <polygon points="154,40 162,33 170,40 162,47" fill="#b87333" stroke="#ff9d00" strokeWidth="1.2" />
          <circle cx="110" cy="37" r="27" fill="#1a1a24" stroke="url(#crestGold)" strokeWidth="2.5" />
          <path
            d="M95 36 L125 36 L121 52 Q110 57 99 52 Z"
            fill="#b87333"
            stroke="#ff9d00"
            strokeWidth="1.5"
          />
          <ellipse cx="110" cy="36" rx="14" ry="4" fill="#ff9d00" />
          <path
            d="M104 28 Q110 14 116 28 Q111 23 110 31 Q108 23 104 28 Z"
            fill="#00ffff"
          />
          <text
            x="110"
            y="48"
            fill="#0f0f13"
            fontSize="9"
            fontWeight="700"
            fontFamily="Alan Sans, sans-serif"
            textAnchor="middle"
          >
            Fe + Cr
          </text>
        </svg>

        <h1 className="font-display text-balance text-4xl font-bold tracking-wide text-[#ff9d00] drop-shadow-[0_4px_22px_rgba(255,157,0,0.45)] sm:text-6xl">
          بسام وأسرار الحطام
        </h1>

        <p className="font-body mt-3 max-w-xl text-xl leading-relaxed text-[#f0f0f5]/95 sm:text-2xl">
          تسلّق جبال الدرع العربي، كسّر عروق الهيماتيت، راوغ ثعلب الرمال لجمع الكروم، واصهر الفولاذ المقاوم للصدأ لإنقاذ السد العظيم.
        </p>

        {/* Character Preview Medallions */}
        <div className="mt-5 flex items-center justify-center gap-6">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#ff9d00] bg-[#1a1a24]">
              <img
                src={ASSETS.bassamPortrait}
                alt="البطل بسام"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="text-right">
              <div className="font-display text-sm font-bold text-[#ff9d00]">بسام</div>
              <div className="font-body text-sm text-[#f0f0f5]/80">السيف وقدر الصهر</div>
            </div>
          </div>

          <div className="h-8 w-px bg-[#b87333]/50" aria-hidden="true" />

          <div className="flex items-center gap-3">
            <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#b87333] bg-[#1a1a24]">
              <img
                src={ASSETS.unclePortrait}
                alt="الحكيم العم خاثر"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="text-right">
              <div className="font-display text-sm font-bold text-[#f0f0f5]">العم خاثر</div>
              <div className="font-body text-sm text-[#f0f0f5]/80">المرشد الكيميائي</div>
            </div>
          </div>
        </div>

        {/* Primary CTA + GDD Document + Optional Audio Story */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleStartClick}
            className="font-display flex min-h-[52px] items-center gap-2.5 whitespace-nowrap rounded-xl border-2 border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-9 py-3 text-xl font-bold text-[#0f0f13] shadow-[0_0_28px_rgba(255,157,0,0.4)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00ffff]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>ابدأ المغامرة</span>
          </button>

          <button
            type="button"
            onClick={handleOpenGddClick}
            className="font-display flex min-h-[52px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#ff9d00]/80 bg-[#1a1a24]/92 px-5 py-3 text-base font-bold text-[#ff9d00] transition-colors duration-150 hover:bg-[#b87333]/25 focus-visible:outline-2 focus-visible:outline-[#00ffff]"
          >
            <BookOpen className="h-4 w-4" />
            <span>وثيقة التصميم (GDD)</span>
          </button>

          <button
            type="button"
            onClick={toggleNarration}
            className={`font-display flex min-h-[52px] items-center gap-2 whitespace-nowrap rounded-xl border px-5 py-3 text-base font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#00ffff] ${
              narrationPlaying
                ? 'border-[#2ecc71] bg-[#2ecc71]/20 text-[#2ecc71]'
                : 'border-[#b87333]/70 bg-[#1a1a24]/90 text-[#f0f0f5] hover:border-[#ff9d00] hover:text-[#ff9d00]'
            }`}
          >
            {narrationPlaying ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>إيقاف القصة الصوتية</span>
              </>
            ) : (
              <>
                <Headphones className="h-4 w-4" />
                <span>استمع لمقدمة القصة</span>
              </>
            )}
          </button>
        </div>
      </main>

      {/* Single Flat Control-Hint Line */}
      <footer className="relative z-10 border-t border-[#b87333]/30 bg-[#0f0f13]/85 px-4 py-3 text-center">
        <p className="font-display text-xs text-[#f0f0f5]/80 sm:text-sm">
          الأسهم أو WASD للحركة · مسافة للقفز · X لضربة السيف · E لقدر الصهر والتفاعل · Esc للإيقاف
        </p>
      </footer>
    </div>
  );
}
