import { ArrowLeft, ArrowRight, ArrowUp, Sword, Flame, Wrench } from 'lucide-react';

interface TouchControlsProps {
  visible: boolean;
  nearDam: boolean;
  nearUncle: boolean;
  hasStainlessSteel: boolean;
  canSmelt: boolean;
  onLeftChange: (pressed: boolean) => void;
  onRightChange: (pressed: boolean) => void;
  onJumpPress: () => void;
  onJumpRelease: () => void;
  onSlash: () => void;
  onInteract: () => void;
}

export function TouchControls({
  visible,
  nearDam,
  nearUncle,
  hasStainlessSteel,
  canSmelt,
  onLeftChange,
  onRightChange,
  onJumpPress,
  onJumpRelease,
  onSlash,
  onInteract,
}: TouchControlsProps) {
  if (!visible) return null;

  const showContextAction = nearDam || nearUncle || canSmelt;
  const contextLabel = nearDam
    ? hasStainlessSteel
      ? 'لحام السد'
      : 'فحص السد'
    : nearUncle
      ? 'العم خاثر'
      : 'صهر';

  return (
    <div
      dir="ltr"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-5 pt-2 sm:px-6 sm:pb-6"
    >
      {/* Left Side: Movement D-Pad (Left / Right) */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="تحرك يساراً"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            onLeftChange(true);
          }}
          onPointerUp={() => onLeftChange(false)}
          onPointerCancel={() => onLeftChange(false)}
          onLostPointerCapture={() => onLeftChange(false)}
          className="flex h-16 w-16 touch-none items-center justify-center rounded-2xl border-2 border-[#b87333]/80 bg-[#0f0f13]/80 text-[#f0f0f5] active:scale-95 active:border-[#ff9d00] active:bg-[#b87333]/40"
        >
          <ArrowLeft className="h-7 w-7" />
        </button>

        <button
          type="button"
          aria-label="تحرك يميناً"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            onRightChange(true);
          }}
          onPointerUp={() => onRightChange(false)}
          onPointerCancel={() => onRightChange(false)}
          onLostPointerCapture={() => onRightChange(false)}
          className="flex h-16 w-16 touch-none items-center justify-center rounded-2xl border-2 border-[#b87333]/80 bg-[#0f0f13]/80 text-[#f0f0f5] active:scale-95 active:border-[#ff9d00] active:bg-[#b87333]/40"
        >
          <ArrowRight className="h-7 w-7" />
        </button>
      </div>

      {/* Right Side: Context Action + Sword Slash + Jump */}
      <div className="pointer-events-auto flex items-end gap-3">
        {showContextAction && (
          <button
            type="button"
            aria-label={contextLabel}
            onPointerDown={(e) => {
              e.preventDefault();
              onInteract();
            }}
            className="font-display flex h-14 touch-none items-center gap-1.5 rounded-2xl border-2 border-[#2ecc71] bg-[#2ecc71]/25 px-3.5 text-sm font-bold text-[#2ecc71] active:scale-95 active:bg-[#2ecc71] active:text-[#0f0f13]"
          >
            {nearDam ? <Wrench className="h-5 w-5" /> : <Flame className="h-5 w-5" />}
            <span>{contextLabel}</span>
          </button>
        )}

        <button
          type="button"
          aria-label="ضربة السيف العربي"
          onPointerDown={(e) => {
            e.preventDefault();
            onSlash();
          }}
          className="font-display flex h-16 w-16 touch-none flex-col items-center justify-center rounded-2xl border-2 border-[#ff9d00] bg-[#b87333]/45 text-[#ffd98e] active:scale-95 active:bg-[#ff9d00] active:text-[#0f0f13]"
        >
          <Sword className="h-6 w-6" />
          <span className="text-[11px] font-bold">سيف</span>
        </button>

        <button
          type="button"
          aria-label="قفز"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            onJumpPress();
          }}
          onPointerUp={() => onJumpRelease()}
          onPointerCancel={() => onJumpRelease()}
          onLostPointerCapture={() => onJumpRelease()}
          className="font-display flex h-18 w-18 touch-none flex-col items-center justify-center rounded-2xl border-2 border-[#00ffff]/85 bg-[#0f0f13]/82 text-[#00ffff] active:scale-95 active:bg-[#00ffff]/30"
        >
          <ArrowUp className="h-7 w-7" />
          <span className="text-[11px] font-bold">قفز</span>
        </button>
      </div>
    </div>
  );
}
