import { Award, RotateCcw, Home, ShieldCheck, BookOpen } from 'lucide-react';
import { ASSETS } from '../game/levelData';
import type { HudSnapshot } from '../game/types';

interface VictoryModalProps {
  hud: HudSnapshot;
  onReplay: () => void;
  onMainMenu: () => void;
  onOpenGdd: () => void;
}

export function VictoryModal({ hud, onReplay, onMainMenu, onOpenGdd }: VictoryModalProps) {
  const mins = Math.floor(hud.elapsedSeconds / 60);
  const secs = hud.elapsedSeconds % 60;
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-[#0f0f13]/86 p-4">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-[#2ecc71] bg-[#1a1a24] p-5 shadow-[0_22px_65px_rgba(0,0,0,0.92)] sm:p-7">
        {/* Victory Banner */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#2ecc71] bg-[#2ecc71]/15 text-[#2ecc71]">
            <Award className="h-9 w-9" />
          </div>

          <h2 className="font-display text-2xl font-bold text-[#2ecc71] sm:text-3xl">
            أحسنت يا بسام! تم إنقاذ سد الوادي العظيم
          </h2>
          <p className="font-body mt-1 text-lg text-[#f0f0f5]/85">
            أتممت المرحلة الأولى (جبال الدرع العربي) بنجاح ولحمت شق السد بسبيكة الفولاذ المقاوم للصدأ.
          </p>
        </div>

        {/* Performance Summary Row */}
        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-[#b87333]/40 bg-[#13131b] p-3.5 text-center">
          <div>
            <div className="font-display text-xs text-[#f0f0f5]/70">طاقة القهوة المتبقية</div>
            <div className="font-display tabular-nums mt-1 text-xl font-bold text-[#ff9d00]">
              {Math.round(hud.energy)}%
            </div>
          </div>
          <div className="border-x border-[#b87333]/30">
            <div className="font-display text-xs text-[#f0f0f5]/70">الخامات المجموعة</div>
            <div className="font-display tabular-nums mt-1 text-xl font-bold text-[#00ffff]">
              Fe {hud.hematiteCount} · Cr {hud.chromiumCount}
            </div>
          </div>
          <div>
            <div className="font-display text-xs text-[#f0f0f5]/70">زمن الإنجاز</div>
            <div className="font-display tabular-nums mt-1 text-xl font-bold text-[#2ecc71]">
              {formattedTime}
            </div>
          </div>
        </div>

        {/* Educational Summary Section */}
        <div className="mt-5 rounded-xl border border-[#b87333]/55 bg-[#13131b] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#b87333]/30 pb-2.5">
            <div className="flex items-center gap-2 text-[#ff9d00]">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-display text-lg font-bold">
                الملخص التعليمي — ماذا تعلّمنا في هذه المرحلة؟
              </h3>
            </div>
            <div className="hidden h-10 w-10 overflow-hidden rounded-full border border-[#ff9d00] sm:block">
              <img
                src={ASSETS.unclePortrait}
                alt="العم خاثر"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          <div
            dir="ltr"
            className="font-display my-3 rounded-lg border border-[#00ffff]/40 bg-[#0f0f13] px-3 py-2 text-center text-sm font-bold text-[#00ffff] sm:text-base"
          >
            Fe (الحديد) + Cr (الكروم) + حرارة الصهر ⟶ سبيكة الفولاذ المقاوم للصدأ (Stainless Steel)
          </div>

          <ul className="font-body space-y-2 text-lg leading-relaxed text-[#f0f0f5]/90">
            <li>
              <strong className="font-display text-sm text-[#ff9d00]">١. خام الهيماتيت والحديد (Fe):</strong>{' '}
              فلز قوي وأساسي في البناء، لكنه وحده يتأكسد (يصدأ) ويتآكل عند ملامسته للماء والأكسجين.
            </li>
            <li>
              <strong className="font-display text-sm text-[#00ffff]">٢. عنصر الكروم (Cr):</strong>{' '}
              فلز لامع شديد المقاومة للتآكل؛ عند مزجه مع الحديد يكوّن طبقة رقيقة غير مرئية من أكسيد الكروم تحمي المعدن من الصدأ.
            </li>
            <li>
              <strong className="font-display text-sm text-[#2ecc71]">٣. سبيكة الفولاذ المقاوم للصدأ:</strong>{' '}
              بفضل دمج العنصرين داخل قدر الصهر حصلنا على سبيكة تجمع بين صلابة الحديد ومقاومة الكروم، مما أصلح شق السد وحمى القرية من السيول.
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="font-display flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-6 py-2.5 text-base font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>إعادة لعب المرحلة الأولى</span>
          </button>

          <button
            type="button"
            onClick={onOpenGdd}
            className="font-display flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#ff9d00]/80 bg-[#13131b] px-5 py-2.5 text-base font-bold text-[#ff9d00] transition-colors hover:bg-[#b87333]/20"
          >
            <BookOpen className="h-4 w-4" />
            <span>وثيقة التصميم (GDD)</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="font-display flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#b87333]/70 bg-[#13131b] px-5 py-2.5 text-base font-semibold text-[#f0f0f5] transition-colors hover:border-[#ff9d00] hover:text-[#ff9d00]"
          >
            <Home className="h-4 w-4" />
            <span>القائمة الرئيسية</span>
          </button>
        </div>
      </div>
    </div>
  );
}
