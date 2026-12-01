import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Home, Wrench, AlertCircle, BookOpen } from 'lucide-react';
import { soundEngine } from './game/audio';
import { Stage1GameEngine } from './game/engine';
import { INTRO_DIALOGUE, UNCLE_HINT_DIALOGUE } from './game/levelData';
import type { DialogueLine, GamePhase, HudSnapshot } from './game/types';
import { DialogueModal } from './components/DialogueModal';
import { GameHud } from './components/GameHud';
import { GddDocumentView } from './components/GddDocumentView';
import { SmelterModal } from './components/SmelterModal';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { VictoryModal } from './components/VictoryModal';

const INITIAL_HUD: HudSnapshot = {
  energy: 100,
  maxEnergy: 100,
  hematiteCount: 0,
  hematiteTotal: 3,
  chromiumCount: 0,
  chromiumTotal: 3,
  hasStainlessSteel: false,
  nearDam: false,
  nearUncle: false,
  canSmelt: false,
  objectiveText: 'كسّر عروق الهيماتيت الحمراء (Fe) بالسيف العربي (X)',
  elapsedSeconds: 0,
  foxesDodgedOrStunned: 0,
  coffeeCollected: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Stage1GameEngine | null>(null);
  const phaseRef = useRef<GamePhase>('TITLE');
  const toastTimerRef = useRef<number | null>(null);

  const [phase, setPhaseState] = useState<GamePhase>('TITLE');
  const [showGdd, setShowGdd] = useState(false);
  const showGddRef = useRef(false);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>(INTRO_DIALOGUE);
  const [dialogueActionLabel, setDialogueActionLabel] = useState('انطلق للمغامرة');
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 1024;
  });

  const setPhase = useCallback((next: GamePhase) => {
    phaseRef.current = next;
    setPhaseState(next);
    engineRef.current?.setPhase(next);
  }, []);

  const showToastMessage = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  // Initialize isolated 60fps Canvas Game Engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new Stage1GameEngine(canvas, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onPhaseChange: (nextPhase) => {
        phaseRef.current = nextPhase;
        setPhaseState(nextPhase);
      },
      onRequestSmelter: () => {
        phaseRef.current = 'SMELTER';
        setPhaseState('SMELTER');
        engine.setPhase('SMELTER');
      },
      onTalkUncle: (hasFe, hasCr, hasSteel) => {
        setDialogueLines(UNCLE_HINT_DIALOGUE(hasFe, hasCr, hasSteel));
        setDialogueActionLabel('متابعة اللعب');
        phaseRef.current = 'INTRO_DIALOGUE';
        setPhaseState('INTRO_DIALOGUE');
        engine.setPhase('INTRO_DIALOGUE');
      },
      onToast: (message) => {
        showToastMessage(message);
      },
    });

    engineRef.current = engine;
    engine.start();

    const handleResize = () => {
      engine.resize();
    };
    const handleBlur = () => {
      engine.clearInputs();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('blur', handleBlur);
      engine.destroy();
      engineRef.current = null;
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [showToastMessage]);

  // Keyboard bindings using physical e.code so both Arabic & English keyboard layouts work!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (showGddRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          showGddRef.current = false;
          setShowGdd(false);
        }
        return;
      }

      const currentPhase = phaseRef.current;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (currentPhase === 'PLAYING') {
          e.preventDefault();
          soundEngine.playUiClick();
          setPhase('PAUSED');
        } else if (currentPhase === 'PAUSED') {
          e.preventDefault();
          soundEngine.playUiClick();
          setPhase('PLAYING');
        }
        return;
      }

      if (currentPhase !== 'PLAYING') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        engine.input.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        engine.input.right = true;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          engine.triggerJumpPress();
        }
      } else if (e.code === 'KeyX' || e.code === 'KeyZ' || e.code === 'KeyJ') {
        e.preventDefault();
        if (!e.repeat) {
          engine.triggerSlash();
        }
      } else if (e.code === 'KeyE' || e.code === 'KeyF') {
        e.preventDefault();
        if (!e.repeat) {
          engine.triggerInteract();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.input.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.input.right = false;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        engine.triggerJumpRelease();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [setPhase]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) soundEngine.playUiClick();
      return next;
    });
  }, []);

  const handleStartFromTitle = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    engineRef.current?.resetLevel();
    setDialogueLines(INTRO_DIALOGUE);
    setDialogueActionLabel('انطلق للمغامرة');
    setPhase('INTRO_DIALOGUE');
  }, [setPhase]);

  const handleDialogueComplete = useCallback(() => {
    soundEngine.playUiClick();
    setPhase('PLAYING');
  }, [setPhase]);

  const handleOpenSmelter = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    setPhase('SMELTER');
  }, [setPhase]);

  const handleCloseSmelter = useCallback(() => {
    soundEngine.playUiClick();
    setPhase('PLAYING');
  }, [setPhase]);

  const handleForgeSteel = useCallback(() => {
    engineRef.current?.grantStainlessSteel();
  }, []);

  const handleRestartStage = useCallback(() => {
    soundEngine.playUiClick();
    engineRef.current?.resetLevel();
    setPhase('PLAYING');
  }, [setPhase]);

  const handleReturnTitle = useCallback(() => {
    soundEngine.playUiClick();
    showGddRef.current = false;
    setShowGdd(false);
    engineRef.current?.resetLevel();
    setPhase('TITLE');
  }, [setPhase]);

  const handleOpenGdd = useCallback(() => {
    soundEngine.playUiClick();
    if (phaseRef.current === 'PLAYING') {
      setPhase('PAUSED');
    }
    showGddRef.current = true;
    setShowGdd(true);
  }, [setPhase]);

  const handlePlayFromGdd = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    showGddRef.current = false;
    setShowGdd(false);
    if (phaseRef.current === 'TITLE') {
      engineRef.current?.resetLevel();
      setDialogueLines(INTRO_DIALOGUE);
      setDialogueActionLabel('انطلق للمغامرة');
      setPhase('INTRO_DIALOGUE');
    } else if (phaseRef.current === 'PAUSED') {
      setPhase('PLAYING');
    } else if (phaseRef.current === 'VICTORY' || phaseRef.current === 'GAME_OVER') {
      engineRef.current?.resetLevel();
      setPhase('PLAYING');
    }
  }, [setPhase]);

  const isPlayViewportActive =
    phase === 'PLAYING' ||
    phase === 'SMELTER' ||
    phase === 'PAUSED' ||
    phase === 'INTRO_DIALOGUE' ||
    phase === 'WELDING' ||
    phase === 'VICTORY' ||
    phase === 'GAME_OVER';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0f0f13]">
      {/* Isolated Full-Viewport 60fps Game Canvas */}
      <div className="no-print fixed inset-0 z-0">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Title Screen */}
      {phase === 'TITLE' && !showGdd && (
        <TitleScreen
          onStart={handleStartFromTitle}
          onOpenGdd={handleOpenGdd}
          muted={muted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Unobtrusive Top HUD */}
      {isPlayViewportActive && (
        <div className="no-print">
          <GameHud
          hud={hud}
          muted={muted}
          showTouchControls={showTouchControls}
          onToggleMute={handleToggleMute}
          onToggleTouchControls={() => setShowTouchControls((prev) => !prev)}
          onOpenSmelter={handleOpenSmelter}
          onPause={() => {
            soundEngine.playUiClick();
            setPhase('PAUSED');
          }}
        />
        </div>
      )}

      {/* Contextual Action Banner when near the Cracked Dam */}
      {phase === 'PLAYING' && hud.nearDam && (
        <div className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 sm:bottom-10">
          <button
            type="button"
            onClick={() => engineRef.current?.triggerInteract()}
            className={`pointer-events-auto font-display flex min-h-[48px] items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-base font-bold shadow-[0_10px_28px_rgba(0,0,0,0.8)] transition-transform active:scale-95 ${
              hud.hasStainlessSteel
                ? 'border-[#8ff5b8] bg-[#2ecc71] text-[#0f0f13]'
                : 'border-[#ff9d00] bg-[#1a1a24] text-[#ff9d00]'
            }`}
          >
            <Wrench className="h-5 w-5" />
            <span>
              {hud.hasStainlessSteel
                ? 'لحام شق السد بسبيكة الفولاذ الآن (E)'
                : 'فحص جدار السد المتصدع (E)'}
            </span>
          </button>
        </div>
      )}

      {/* Subtle Floating Toast Feedback */}
      {toast && phase === 'PLAYING' && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-30 flex justify-center px-4 sm:top-24">
          <div className="flex items-center gap-2 rounded-xl border border-[#ff9d00]/70 bg-[#1a1a24]/95 px-4 py-2 text-center shadow-[0_8px_24px_rgba(0,0,0,0.75)]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#ff9d00]" />
            <span className="font-display text-sm text-[#f0f0f5]">{toast}</span>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Virtual Touch Controls */}
      {phase === 'PLAYING' && (
        <TouchControls
          visible={showTouchControls}
          nearDam={hud.nearDam}
          nearUncle={hud.nearUncle}
          hasStainlessSteel={hud.hasStainlessSteel}
          canSmelt={hud.canSmelt}
          onLeftChange={(pressed) => {
            if (engineRef.current) engineRef.current.input.left = pressed;
          }}
          onRightChange={(pressed) => {
            if (engineRef.current) engineRef.current.input.right = pressed;
          }}
          onJumpPress={() => engineRef.current?.triggerJumpPress()}
          onJumpRelease={() => engineRef.current?.triggerJumpRelease()}
          onSlash={() => engineRef.current?.triggerSlash()}
          onInteract={() => engineRef.current?.triggerInteract()}
        />
      )}

      {/* Uncle Khather & Bassam Dialogue Overlay */}
      {phase === 'INTRO_DIALOGUE' && (
        <DialogueModal
          lines={dialogueLines}
          actionLabel={dialogueActionLabel}
          onComplete={handleDialogueComplete}
        />
      )}

      {/* Portable Smelting Pot Modal */}
      {phase === 'SMELTER' && (
        <SmelterModal
          hematiteCount={hud.hematiteCount}
          chromiumCount={hud.chromiumCount}
          hasStainlessSteel={hud.hasStainlessSteel}
          onForgeSteel={handleForgeSteel}
          onClose={handleCloseSmelter}
        />
      )}

      {/* Pause Modal */}
      {phase === 'PAUSED' && !showGdd && (
        <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-[#0f0f13]/80 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#b87333] bg-[#1a1a24] p-6 text-center shadow-[0_20px_55px_rgba(0,0,0,0.9)]">
            <h2 className="font-display text-2xl font-bold text-[#ff9d00]">
              إيقاف مؤقت
            </h2>
            <p className="font-body mt-2 text-lg text-[#f0f0f5]/80">
              المرحلة الأولى: جبال الدرع العربي
            </p>

            <div className="mt-4 rounded-xl border border-[#b87333]/35 bg-[#13131b] p-3 text-right font-body text-base text-[#f0f0f5]/85">
              <div><strong className="font-display text-xs text-[#ff9d00]">الحركة:</strong> الأسهم أو A / D</div>
              <div><strong className="font-display text-xs text-[#ff9d00]">القفز:</strong> مسافة أو السهم للأعلى أو W</div>
              <div><strong className="font-display text-xs text-[#ff9d00]">ضربة السيف:</strong> X أو Z</div>
              <div><strong className="font-display text-xs text-[#ff9d00]">قدر الصهر والتفاعل:</strong> E</div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setPhase('PLAYING');
                }}
                className="font-display flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-5 py-2.5 text-base font-bold text-[#0f0f13]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>استئناف اللعب</span>
              </button>

              <button
                type="button"
                onClick={handleOpenGdd}
                className="font-display flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#ff9d00]/75 bg-[#13131b] px-5 py-2.5 text-base font-bold text-[#ff9d00] hover:bg-[#b87333]/20"
              >
                <BookOpen className="h-4 w-4" />
                <span>وثيقة تصميم اللعبة (GDD)</span>
              </button>

              <button
                type="button"
                onClick={handleRestartStage}
                className="font-display flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#b87333]/70 bg-[#13131b] px-5 py-2.5 text-base font-semibold text-[#f0f0f5] hover:border-[#ff9d00] hover:text-[#ff9d00]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة المرحلة من البداية</span>
              </button>

              <button
                type="button"
                onClick={handleReturnTitle}
                className="font-display flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#b87333]/40 bg-[#0f0f13] px-5 py-2.5 text-sm font-semibold text-[#f0f0f5]/80 hover:border-[#ff9d00] hover:text-[#ff9d00]"
              >
                <Home className="h-4 w-4" />
                <span>القائمة الرئيسية</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {phase === 'GAME_OVER' && !showGdd && (
        <div className="no-print fixed inset-0 z-40 flex items-center justify-center bg-[#0f0f13]/85 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#e74c3c] bg-[#1a1a24] p-6 text-center shadow-[0_20px_55px_rgba(0,0,0,0.9)]">
            <h2 className="font-display text-2xl font-bold text-[#e74c3c]">
              نفدت طاقة القهوة السعودية!
            </h2>
            <p className="font-body mt-2 text-lg leading-relaxed text-[#f0f0f5]/85">
              احرص على القفز فوق ثعلب الرمال أو إبعاده بالسيف، والتقط فناجيل القهوة السعودية المنتشرة في الجبل لاستعادة الحيوية.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRestartStage}
                className="font-display flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#ffd47a] bg-gradient-to-l from-[#ff9d00] to-[#b87333] px-5 py-2.5 text-base font-bold text-[#0f0f13]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة المحاولة</span>
              </button>

              <button
                type="button"
                onClick={handleReturnTitle}
                className="font-display flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#b87333]/60 bg-[#13131b] px-5 py-2.5 text-sm font-semibold text-[#f0f0f5]"
              >
                <Home className="h-4 w-4" />
                <span>العودة للقائمة الرئيسية</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage 1 Victory & Educational Summary Modal */}
      {phase === 'VICTORY' && !showGdd && (
        <VictoryModal
          hud={hud}
          onReplay={handleRestartStage}
          onMainMenu={handleReturnTitle}
          onOpenGdd={handleOpenGdd}
        />
      )}

      {/* Integrated GDD Document Page (Print / Save PDF Ready) */}
      {showGdd && (
        <GddDocumentView
          onPlayGame={handlePlayFromGdd}
          onReturnToTitle={handleReturnTitle}
          canResumeGame={phase === 'PAUSED'}
        />
      )}
    </div>
  );
}
