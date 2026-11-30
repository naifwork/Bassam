import { useEffect, useState } from 'react';
import { Flame, X, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import { soundEngine } from '../game/audio';

interface SmelterModalProps {
  hematiteCount: number;
  chromiumCount: number;
  hasStainlessSteel: boolean;
  onForgeSteel: () => void;
  onClose: () => void;
}

type SmeltFeedback =
  | { kind: 'idle'; title: string; body: string }
  | { kind: 'warn'; title: string; body: string }
  | { kind: 'success'; title: string; equation: string; body: string };

export function SmelterModal({
  hematiteCount,
  chromiumCount,
  hasStainlessSteel,
  onForgeSteel,
  onClose,
}: SmelterModalProps) {
  const [selectedFe, setSelectedFe] = useState(hematiteCount > 0 && !hasStainlessSteel);
  const [selectedCr, setSelectedCr] = useState(chromiumCount > 0 && !hasStainlessSteel);
  const [forgingFlash, setForgingFlash] = useState(false);

  const [feedback, setFeedback] = useState<SmeltFeedback>(() =>
    hasStainlessSteel
      ? {
          kind: 'success',
          title: 'سبيكة الفولاذ المقاوم للصدأ جاهزة للاستخدام!',
          equation: 'Fe (الحديد) + Cr (الكروم) + حرارة الصهر ⟶ Stainless Steel',
          body: 'أحسنت! توجّه الآن إلى جدار السد المتصدع في نهاية المرحلة للحام الشق وإنقاذ القرية.',
        }
      : {
          kind: 'idle',
          title: 'قدر الصهر المحمول جاهز للتفاعل الكيميائي',
          body: 'اختر العناصر المجموعة أدناه ثم اضغط «صهر ودمج العناصر» لاختبار التفاعل وإنتاج السبيكة المناسبة للسد.',
        }
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleToggleFe = () => {
    if (hematiteCount === 0 || hasStainlessSteel) return;
    soundEngine.playUiClick();
    setSelectedFe((prev) => !prev);
  };

  const handleToggleCr = () => {
    if (chromiumCount === 0 || hasStainlessSteel) return;
    soundEngine.playUiClick();
    setSelectedCr((prev) => !prev);
  };

  const handleSmelt = () => {
    if (hasStainlessSteel) {
      onClose();
      return;
    }

    if (!selectedFe && !selectedCr) {
      soundEngine.playSmeltError();
      setFeedback({
        kind: 'warn',
        title: 'القدر فارغ!',
        body: 'اختر خام الهيماتيت (Fe) وبلورات الكروم (Cr) أولاً، وإن لم تجمعهما بعد فاستكشف جبال الدرع العربي لجمعهما.',
      });
      return;
    }

    if (selectedFe && !selectedCr) {
      soundEngine.playSmeltError();
      setFeedback({
        kind: 'warn',
        title: 'حديد منصهر خام فقط (Fe) — قابل للصدأ!',
        body: 'تذكّر تحذير العم خاثر: الحديد وحده يتفاعل مع الماء والأكسجين ويصدأ بسرعة. أضف إليه بلورات الكروم (Cr) لصنع الفولاذ المقاوم للصدأ.',
      });
      return;
    }

    if (!selectedFe && selectedCr) {
      soundEngine.playSmeltError();
      setFeedback({
        kind: 'warn',
        title: 'بلورات الكروم وحدها (Cr)',
        body: 'الكروم عنصر مقاوم للتآكل ويكوّن طبقة واقية، لكنه يحتاج إلى الدمج مع خام الهيماتيت (Fe) لتكوين سبيكة فولاذية صلبة تتحمّل ضغط السد.',
      });
      return;
    }

    // Success: Fe + Cr -> Stainless Steel!
    soundEngine.playSmeltSuccess();
    setForgingFlash(true);
    setTimeout(() => setForgingFlash(false), 650);
    onForgeSteel();
    setFeedback({
      kind: 'success',
      title: 'نجح التفاعل! تم إنتاج سبيكة الفولاذ المقاوم للصدأ',
      equation: 'Fe (الحديد) + Cr (الكروم) + حرارة الصهر ⟶ Stainless Steel',
      body: 'يكوّن الكروم طبقة مجهرية واقية من أكسيد الكروم تمنع وصول الرطوبة والأكسجين إلى الحديد، فتصمد دعامة السد أمام السيول دون صدأ!',
    });
  };

  const handleReset = () => {
    if (hasStainlessSteel) return;
    soundEngine.playUiClick();
    setSelectedFe(false);
    setSelectedCr(false);
    setFeedback({
      kind: 'idle',
      title: 'تم إفراغ القدر',
      body: 'اختر العناصر لإعادة التجربة الكيميائية داخل قدر الصهر المحمول.',
    });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f0f13]/82 p-4">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-[#b87333] bg-[#1a1a24] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.9)] sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#b87333]/35 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ff9d00]/60 bg-[#0f0f13] text-[#ff9d00]">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#ff9d00] sm:text-2xl">
                قدر الصهر المحمول
              </h2>
              <p className="font-body text-sm text-[#f0f0f5]/75">
                معمل بسام الكيميائي لدمج عناصر الجدول الدوري
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق قدر الصهر"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#b87333]/50 bg-[#13131b] text-[#f0f0f5] hover:border-[#ff9d00] hover:text-[#ff9d00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Crucible Visual & Active Slots */}
        <div className="my-4 flex flex-col items-center">
          <div
            className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 transition-transform duration-300 ${
              forgingFlash
                ? 'scale-110 border-[#2ecc71] bg-[#2ecc71]/25 shadow-[0_0_45px_rgba(46,204,113,0.7)]'
                : hasStainlessSteel
                  ? 'border-[#2ecc71] bg-[#13131b] shadow-[0_0_24px_rgba(46,204,113,0.3)]'
                  : 'border-[#ff9d00]/70 bg-[#13131b] shadow-[0_0_24px_rgba(255,157,0,0.22)]'
            }`}
          >
            <svg viewBox="0 0 96 96" className="h-24 w-24" aria-hidden="true">
              {/* Rising molten sparks */}
              <circle cx="38" cy="20" r="2.5" fill={hasStainlessSteel ? '#2ecc71' : '#ff9d00'} />
              <circle cx="52" cy="14" r="3" fill={hasStainlessSteel ? '#00ffff' : '#ffd26a'} />
              <circle cx="60" cy="24" r="2" fill="#ff9d00" />
              {/* Bronze Crucible */}
              <path
                d="M22 36 L74 36 L67 74 Q48 84 29 74 Z"
                fill="#8e5222"
                stroke="#ff9d00"
                strokeWidth="2.4"
              />
              {/* Engraved heritage pattern */}
              <path
                d="M27 50 L35 45 L43 50 L51 45 L59 50 L67 45"
                stroke="#ffcb77"
                strokeWidth="1.6"
                fill="none"
              />
              {/* Molten liquid surface */}
              <ellipse
                cx="48"
                cy="36"
                rx="25"
                ry="7"
                fill={
                  hasStainlessSteel
                    ? '#2ecc71'
                    : selectedFe && selectedCr
                      ? '#00ffff'
                      : selectedFe
                        ? '#e74c3c'
                        : '#ff9d00'
                }
              />
              {/* Handles */}
              <path d="M22 42 Q12 46 18 58" stroke="#b87333" strokeWidth="3.5" fill="none" />
              <path d="M74 42 Q84 46 78 58" stroke="#b87333" strokeWidth="3.5" fill="none" />
            </svg>
          </div>

          <div className="mt-2 font-display text-sm text-[#f0f0f5]/80">
            {hasStainlessSteel
              ? 'القدر يحتوي على: سبيكة الفولاذ المقاوم للصدأ (Stainless Steel)'
              : selectedFe && selectedCr
                ? 'العناصر داخل القدر: خام الهيماتيت (Fe) + بلورات الكروم (Cr)'
                : selectedFe
                  ? 'العناصر داخل القدر: خام الهيماتيت (Fe) فقط'
                  : selectedCr
                    ? 'العناصر داخل القدر: بلورات الكروم (Cr) فقط'
                    : 'اختر العناصر من حقيبتك لوضعها في القدر'}
          </div>
        </div>

        {/* Selectable Ores Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Hematite (Fe) Card */}
          <button
            type="button"
            disabled={hematiteCount === 0 || hasStainlessSteel}
            onClick={handleToggleFe}
            className={`flex items-center justify-between rounded-xl border-2 p-3.5 text-right transition-colors ${
              hematiteCount === 0
                ? 'cursor-not-allowed border-[#2f2f3f] bg-[#13131b]/70 opacity-60'
                : selectedFe || hasStainlessSteel
                  ? 'border-[#ff9d00] bg-[#ff9d00]/15'
                  : 'border-[#b87333]/50 bg-[#13131b] hover:border-[#ff9d00]'
            }`}
          >
            <div>
              <div className="font-display text-base font-bold text-[#ff9d00]">
                خام الهيماتيت (Fe)
              </div>
              <div className="font-body text-sm text-[#f0f0f5]/80">
                {hematiteCount > 0
                  ? `متوفر في الحقيبة (${hematiteCount}) · العدد الذري 26`
                  : 'غير متوفر — كسّر الصخور الحمراء بالسيف'}
              </div>
            </div>
            <span className="font-display tabular-nums text-lg font-bold text-[#ff9d00]">
              {selectedFe || hasStainlessSteel ? '✓' : 'Fe'}
            </span>
          </button>

          {/* Chromium (Cr) Card */}
          <button
            type="button"
            disabled={chromiumCount === 0 || hasStainlessSteel}
            onClick={handleToggleCr}
            className={`flex items-center justify-between rounded-xl border-2 p-3.5 text-right transition-colors ${
              chromiumCount === 0
                ? 'cursor-not-allowed border-[#2f2f3f] bg-[#13131b]/70 opacity-60'
                : selectedCr || hasStainlessSteel
                  ? 'border-[#00ffff] bg-[#00ffff]/15'
                  : 'border-[#b87333]/50 bg-[#13131b] hover:border-[#00ffff]'
            }`}
          >
            <div>
              <div className="font-display text-base font-bold text-[#00ffff]">
                بلورات الكروم (Cr)
              </div>
              <div className="font-body text-sm text-[#f0f0f5]/80">
                {chromiumCount > 0
                  ? `متوفر في الحقيبة (${chromiumCount}) · العدد الذري 24`
                  : 'غير متوفر — راوغ ثعلب الرمال عند جحره'}
              </div>
            </div>
            <span className="font-display tabular-nums text-lg font-bold text-[#00ffff]">
              {selectedCr || hasStainlessSteel ? '✓' : 'Cr'}
            </span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2.5">
          {!hasStainlessSteel ? (
            <>
              <button
                type="button"
                onClick={handleSmelt}
                className="font-display flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-5 py-2.5 text-base font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
              >
                <Flame className="h-5 w-5" />
                <span>صهر ودمج العناصر</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="font-display flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e74c3c]/70 bg-[#13131b] px-4 py-2.5 text-sm font-semibold text-[#e74c3c] transition-colors hover:bg-[#e74c3c] hover:text-[#0f0f13]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إفراغ</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="font-display flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#8ff5b8] bg-[#2ecc71] px-5 py-2.5 text-base font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98]"
            >
              <CheckCircle2 className="h-5 w-5" />
              <span>عودة للمرحلة ولحام جدار السد</span>
            </button>
          )}
        </div>

        {/* Scientific Equation & Result Feedback Panel */}
        <div
          className={`mt-4 rounded-xl border p-4 text-center ${
            feedback.kind === 'success'
              ? 'border-[#2ecc71]/70 bg-[#2ecc71]/10'
              : feedback.kind === 'warn'
                ? 'border-[#ff9d00]/70 bg-[#ff9d00]/10'
                : 'border-[#b87333]/40 bg-[#13131b]'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {feedback.kind === 'success' && <CheckCircle2 className="h-5 w-5 text-[#2ecc71]" />}
            {feedback.kind === 'warn' && <AlertTriangle className="h-5 w-5 text-[#ff9d00]" />}
            <h3
              className={`font-display text-base font-bold ${
                feedback.kind === 'success'
                  ? 'text-[#2ecc71]'
                  : feedback.kind === 'warn'
                    ? 'text-[#ff9d00]'
                    : 'text-[#f0f0f5]'
              }`}
            >
              {feedback.title}
            </h3>
          </div>

          {feedback.kind === 'success' && (
            <div
              dir="ltr"
              className="font-display mt-2 rounded-lg border border-[#00ffff]/40 bg-[#0f0f13] px-3 py-2 text-sm font-bold text-[#00ffff] sm:text-base"
            >
              {feedback.equation}
            </div>
          )}

          <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/90">
            {feedback.body}
          </p>
        </div>
      </div>
    </div>
  );
}
