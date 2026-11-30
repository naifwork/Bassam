import { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import type { DialogueLine } from '../game/types';

interface DialogueModalProps {
  lines: DialogueLine[];
  onComplete: () => void;
  actionLabel?: string;
}

export function DialogueModal({
  lines,
  onComplete,
  actionLabel = 'انطلق للمغامرة',
}: DialogueModalProps) {
  const [index, setIndex] = useState(0);
  const current = lines[index] ?? lines[0];
  const isLast = index >= lines.length - 1;

  const handleNext = () => {
    if (isLast) {
      onComplete();
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  useEffect(() => {
    setIndex(0);
  }, [lines]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (index >= lines.length - 1) {
          onComplete();
        } else {
          setIndex((prev) => prev + 1);
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, lines.length, onComplete]);

  if (!current) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#0f0f13]/65 p-4 pb-6 sm:items-center sm:p-6">
      <div className="w-full max-w-2xl rounded-2xl border-2 border-[#b87333] bg-[#1a1a24] p-5 shadow-[0_18px_50px_rgba(0,0,0,0.85)] sm:p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          {/* Portrait Medallion */}
          <div
            className={`h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#0f0f13] sm:h-28 sm:w-28 ${
              current.speaker === 'uncle' ? 'border-[#ff9d00]' : 'border-[#2ecc71]'
            }`}
          >
            <img
              src={current.portrait}
              alt={current.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </div>

          {/* Speech Content */}
          <div className="flex-1 text-center sm:text-right">
            <div className="flex flex-wrap items-baseline justify-center gap-2 sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
                  {current.name}
                </h2>
                <p className="font-display text-xs text-[#f0f0f5]/70">
                  {current.title}
                </p>
              </div>
              <span className="font-display tabular-nums text-xs text-[#b87333]">
                {index + 1} / {lines.length}
              </span>
            </div>

            <p className="font-body mt-3 text-xl leading-relaxed text-[#f0f0f5] sm:text-2xl">
              {current.text}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#b87333]/30 pt-4">
          <button
            type="button"
            onClick={onComplete}
            className="font-display text-sm text-[#f0f0f5]/70 transition-colors hover:text-[#ff9d00]"
          >
            تخطي الحوار
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="font-display flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-6 py-2 text-base font-bold text-[#0f0f13] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>{isLast ? actionLabel : 'التالي'}</span>
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
