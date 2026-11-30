import { soundEngine } from './audio';
import { ASSETS, createStage1Level, WORLD_HEIGHT, WORLD_WIDTH } from './levelData';
import { renderWorld } from './renderer';
import type {
  ChromiumCluster,
  CoffeeCupItem,
  DamWall,
  FloatingText,
  GamePhase,
  HematiteVein,
  HudSnapshot,
  InputState,
  NpcUncle,
  Particle,
  Platform,
  Player,
  SandFox,
} from './types';

const GRAVITY = 1550;
const MOVE_ACCEL = 2200;
const MOVE_DECEL = 2600;
const MAX_SPEED = 310;
const JUMP_VELOCITY = -675;
const COYOTE_TIME = 0.13;
const JUMP_BUFFER_TIME = 0.13;
const SLASH_DURATION = 0.22;
const SLASH_COOLDOWN = 0.34;
const PARTICLE_POOL_SIZE = 200;

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onPhaseChange: (phase: GamePhase) => void;
  onRequestSmelter: () => void;
  onTalkUncle: (hasFe: boolean, hasCr: boolean, hasSteel: boolean) => void;
  onToast: (message: string) => void;
}

export class Stage1GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private simTime = 0;
  private elapsedPlayTime = 0;
  private hudSyncTimer = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;

  private phase: GamePhase = 'TITLE';

  private viewW = 1280;
  private viewH = 720;
  private cameraX = 0;
  private cameraY = 0;

  private platforms: Platform[] = [];
  private hematiteVeins: HematiteVein[] = [];
  private chromiumClusters: ChromiumCluster[] = [];
  private coffeeCups: CoffeeCupItem[] = [];
  private sandFoxes: SandFox[] = [];
  private uncle!: NpcUncle;
  private dam!: DamWall;
  private player!: Player;

  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private nextTextId = 1;

  private energy = 100;
  private readonly maxEnergy = 100;
  private hematiteCount = 0;
  private chromiumCount = 0;
  private hasStainlessSteel = false;
  private foxesDodgedOrStunned = 0;
  private coffeeCollected = 0;

  private nearDam = false;
  private nearUncle = false;
  private bgImage: HTMLImageElement | null = null;

  public input: InputState = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpBuffer: 0,
    slashQueued: false,
    interactQueued: false,
  };

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;

    // Pre-allocate particle pool
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        color: '#ff9d00',
        alpha: 1,
        life: 0,
        maxLife: 1,
        gravity: 0,
        kind: 'spark',
      });
    }

    // Preload background art gracefully
    const img = new Image();
    img.src = ASSETS.mountainBg;
    this.bgImage = img;

    this.resetLevel();
    this.resize();
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize(): void {
    const parent = this.canvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.viewW = Math.max(320, cssW);
    this.viewH = Math.max(240, cssH);

    this.canvas.width = Math.floor(this.viewW * dpr);
    this.canvas.height = Math.floor(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public setPhase(phase: GamePhase): void {
    this.phase = phase;
    if (phase !== 'PLAYING') {
      this.clearInputs();
    }
    this.pushHudSnapshot();
  }

  public clearInputs(): void {
    this.input.left = false;
    this.input.right = false;
    this.input.jumpHeld = false;
    this.input.jumpBuffer = 0;
    this.input.slashQueued = false;
    this.input.interactQueued = false;
  }

  public resetLevel(): void {
    const level = createStage1Level();
    this.platforms = level.platforms;
    this.hematiteVeins = level.hematiteVeins;
    this.chromiumClusters = level.chromiumClusters;
    this.coffeeCups = level.coffeeCups;
    this.sandFoxes = level.sandFoxes;
    this.uncle = level.uncle;
    this.dam = level.dam;

    this.player = {
      x: 215,
      y: 580 - 74,
      w: 38,
      h: 74,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyoteTimer: COYOTE_TIME,
      slashTimer: 0,
      slashCooldown: 0,
      slashHitIds: new Set<string>(),
      invulnTimer: 0,
      hitFlash: 0,
      animTime: 0,
      squashX: 1,
      squashY: 1,
      lastSafeX: 215,
      lastSafeY: 580 - 74,
      shemaghWave: 0,
    };

    this.energy = 100;
    this.hematiteCount = 0;
    this.chromiumCount = 0;
    this.hasStainlessSteel = false;
    this.foxesDodgedOrStunned = 0;
    this.coffeeCollected = 0;
    this.elapsedPlayTime = 0;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.floatingTexts = [];
    this.nearDam = false;
    this.nearUncle = false;

    for (const p of this.particles) p.active = false;

    this.cameraX = 0;
    this.cameraY = Math.max(0, WORLD_HEIGHT - this.viewH);
    this.clearInputs();
    this.pushHudSnapshot();
  }

  public triggerJumpPress(): void {
    this.input.jumpHeld = true;
    this.input.jumpBuffer = JUMP_BUFFER_TIME;
  }

  public triggerJumpRelease(): void {
    this.input.jumpHeld = false;
    if (this.player.vy < -240) {
      this.player.vy *= 0.56;
    }
  }

  public triggerSlash(): void {
    this.input.slashQueued = true;
  }

  public triggerInteract(): void {
    if (this.phase !== 'PLAYING') return;
    if (this.nearDam) {
      this.tryWeldDam();
    } else if (this.nearUncle) {
      soundEngine.playUiClick();
      this.callbacks.onTalkUncle(
        this.hematiteCount > 0,
        this.chromiumCount > 0,
        this.hasStainlessSteel
      );
    } else {
      soundEngine.playUiClick();
      this.callbacks.onRequestSmelter();
    }
  }

  public grantStainlessSteel(): void {
    if (this.hasStainlessSteel) return;
    this.hasStainlessSteel = true;
    this.shakeIntensity = 9;
    this.spawnBurst(
      this.player.x + this.player.w / 2,
      this.player.y + 24,
      26,
      '#2ecc71',
      'spark',
      240
    );
    this.spawnBurst(
      this.player.x + this.player.w / 2,
      this.player.y + 24,
      16,
      '#00ffff',
      'crystal',
      180
    );
    this.addFloatingText(
      this.player.x + this.player.w / 2,
      this.player.y - 24,
      'تم إنتاج سبيكة الفولاذ المقاوم للصدأ!',
      '#2ecc71'
    );
    this.pushHudSnapshot();
  }

  private tryWeldDam(): void {
    if (this.dam.repaired || this.phase === 'WELDING') return;

    if (!this.hasStainlessSteel) {
      soundEngine.playSmeltError();
      if (this.hematiteCount > 0 && this.chromiumCount > 0) {
        this.callbacks.onToast('معك الهيماتيت والكروم! افتح قدر الصهر الآن لدمجهما في سبيكة الفولاذ.');
        this.callbacks.onRequestSmelter();
      } else {
        const missing =
          this.hematiteCount === 0 && this.chromiumCount === 0
            ? 'اجمع الهيماتيت (Fe) والكروم (Cr) أولاً ثم اصهرهما في قدر الصهر!'
            : this.hematiteCount === 0
              ? 'تحتاج إلى خام الهيماتيت (Fe) أولاً! كسّر الصخور الحمراء بالسيف.'
              : 'تحتاج إلى بلورات الكروم (Cr) من جحر ثعلب الرمال أولاً!';
        this.callbacks.onToast(missing);
      }
      return;
    }

    // Begin epic Dam Welding Cinematic!
    this.phase = 'WELDING';
    this.clearInputs();
    this.player.vx = 0;
    this.player.facing = 1;
    soundEngine.playWeldArc();
    this.callbacks.onPhaseChange('WELDING');
    this.addFloatingText(this.dam.x + 25, this.dam.y + 85, 'جاري لحام السد بالفولاذ...', '#00ffff');
  }

  private update(dt: number): void {
    this.simTime += dt;

    // Ambient dam waterfall particles and player back-pot embers even on title/menus
    this.updateAmbientEffects(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
    }

    if (this.phase === 'TITLE') {
      // Gentle cinematic camera showcase pan on background canvas
      this.cameraX = 120 + Math.sin(this.simTime * 0.18) * 120;
      this.cameraY = Math.max(0, WORLD_HEIGHT - this.viewH);
      return;
    }

    if (this.phase === 'WELDING') {
      this.dam.weldProgress = Math.min(1, this.dam.weldProgress + dt * 0.58);
      this.shakeIntensity = 4.5;

      const weldY = this.dam.y + 280 - this.dam.weldProgress * 240;
      if (Math.random() < 0.85) {
        this.spawnParticle(
          this.dam.x + 24 + (Math.random() - 0.5) * 18,
          weldY,
          -60 - Math.random() * 190,
          -120 + Math.random() * 160,
          3 + Math.random() * 2.5,
          Math.random() > 0.45 ? '#00ffff' : '#ff9d00',
          0.35 + Math.random() * 0.25,
          480,
          'weld'
        );
      }

      if (this.dam.weldProgress >= 1) {
        this.dam.repaired = true;
        this.shakeIntensity = 12;
        this.spawnBurst(this.dam.x + 28, this.dam.y + 160, 42, '#2ecc71', 'spark', 280);
        this.spawnBurst(this.dam.x + 28, this.dam.y + 160, 26, '#ff9d00', 'crystal', 220);
        soundEngine.playVictory();
        this.phase = 'VICTORY';
        this.pushHudSnapshot();
        this.callbacks.onPhaseChange('VICTORY');
      }
      this.updateCamera(dt);
      return;
    }

    if (this.phase !== 'PLAYING') {
      this.updateCamera(dt);
      return;
    }

    // Active Gameplay Simulation
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.elapsedPlayTime += dt;
    this.updatePlayer(dt);
    this.updateHematiteVeins(dt);
    this.updateChromiumClusters();
    this.updateCoffeeCups();
    this.updateSandFoxes(dt);
    this.checkProximity();
    this.updateCamera(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.12) {
      this.hudSyncTimer = 0;
      this.pushHudSnapshot();
    }
  }

  private updateAmbientEffects(dt: number): void {
    // Waterfall spray from cracked dam
    if (!this.dam.repaired && Math.random() < dt * 28) {
      this.spawnParticle(
        this.dam.x + 20 - Math.random() * 32,
        this.dam.y + 135 + Math.random() * 170,
        -40 - Math.random() * 65,
        30 + Math.random() * 90,
        3 + Math.random() * 3,
        Math.random() > 0.5 ? '#c6f6ff' : '#74d7f7',
        0.55 + Math.random() * 0.35,
        240,
        'water'
      );
    }

    // Rising sparks from Bassam's back smelting pot
    if (this.player && Math.random() < dt * 11) {
      const potX = this.player.x + this.player.w / 2 - this.player.facing * 18;
      const potY = this.player.y + 18;
      this.spawnParticle(
        potX + (Math.random() - 0.5) * 10,
        potY,
        (Math.random() - 0.5) * 24 - this.player.vx * 0.12,
        -35 - Math.random() * 45,
        2 + Math.random() * 2,
        this.hasStainlessSteel ? '#2ecc71' : '#ff9d00',
        0.45 + Math.random() * 0.35,
        -35,
        'ember'
      );
    }

    // Uncle Khather's furnace embers
    if (this.uncle && Math.random() < dt * 8) {
      this.spawnParticle(
        this.uncle.x - 22 + (Math.random() - 0.5) * 16,
        this.uncle.y + this.uncle.h - 48,
        (Math.random() - 0.5) * 18,
        -30 - Math.random() * 40,
        2.2 + Math.random() * 1.8,
        '#ff9d00',
        0.65,
        -25,
        'ember'
      );
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;

    // Horizontal acceleration & friction
    const dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    if (dir !== 0) {
      p.facing = dir as 1 | -1;
      p.vx += dir * MOVE_ACCEL * dt;
      if (Math.abs(p.vx) > MAX_SPEED) {
        p.vx = Math.sign(p.vx) * MAX_SPEED;
      }
    } else {
      const decel = MOVE_DECEL * dt;
      if (Math.abs(p.vx) <= decel) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel;
    }

    // Timers
    if (p.onGround) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }
    if (this.input.jumpBuffer > 0) {
      this.input.jumpBuffer = Math.max(0, this.input.jumpBuffer - dt);
    }
    if (p.slashCooldown > 0) p.slashCooldown = Math.max(0, p.slashCooldown - dt);
    if (p.slashTimer > 0) p.slashTimer = Math.max(0, p.slashTimer - dt);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);

    // Jump execution (with coyote time + input buffering)
    if (this.input.jumpBuffer > 0 && p.coyoteTimer > 0) {
      p.vy = JUMP_VELOCITY;
      p.onGround = false;
      p.coyoteTimer = 0;
      this.input.jumpBuffer = 0;
      p.squashX = 0.84;
      p.squashY = 1.18;
      soundEngine.playJump();
      this.spawnBurst(p.x + p.w / 2, p.y + p.h, 8, '#c98a4e', 'dust', 95);
    }

    // Sword Slash execution
    if (this.input.slashQueued) {
      this.input.slashQueued = false;
      if (p.slashCooldown <= 0) {
        p.slashTimer = SLASH_DURATION;
        p.slashCooldown = SLASH_COOLDOWN;
        p.slashHitIds.clear();
        soundEngine.playSwordSlash();
        // Fiery sword sparks
        this.spawnBurst(
          p.x + p.w / 2 + p.facing * 42,
          p.y + 34,
          7,
          '#ff9d00',
          'spark',
          135
        );
      }
    }

    // Gravity
    p.vy = Math.min(920, p.vy + GRAVITY * dt);

    // Move & Collide X
    p.x += p.vx * dt;
    p.x = Math.max(12, Math.min(this.dam.x - p.w - 4, p.x));
    for (const plat of this.platforms) {
      if (this.rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)) {
        // Only block side collisions for solid ground/step blocks (allow jumping up through thin ledges)
        if (plat.kind !== 'ledge') {
          if (p.vx > 0) p.x = plat.x - p.w;
          else if (p.vx < 0) p.x = plat.x + plat.w;
          p.vx = 0;
        }
      }
    }

    // Move & Collide Y
    const wasOnGround = p.onGround;
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    for (const plat of this.platforms) {
      if (p.x + p.w <= plat.x + 4 || p.x >= plat.x + plat.w - 4) continue;
      if (p.vy >= 0 && prevBottom <= plat.y + 16 && p.y + p.h >= plat.y) {
        p.y = plat.y - p.h;
        if (!wasOnGround && p.vy > 220) {
          p.squashX = 1.18;
          p.squashY = 0.84;
          soundEngine.playLand();
          this.spawnBurst(p.x + p.w / 2, p.y + p.h, 6, '#b87333', 'dust', 70);
        }
        p.vy = 0;
        p.onGround = true;
        // Record safe respawn anchor when firmly on a solid platform
        if (plat.w >= 140 && p.x > plat.x + 20 && p.x + p.w < plat.x + plat.w - 20) {
          p.lastSafeX = p.x;
          p.lastSafeY = p.y;
        }
      } else if (
        plat.kind !== 'ledge' &&
        p.vy < 0 &&
        this.rectsOverlap(p.x, p.y, p.w, p.h, plat.x, plat.y, plat.w, plat.h)
      ) {
        p.y = plat.y + plat.h;
        p.vy = 0;
      }
    }

    // Fall into canyon ravine recovery
    if (p.y > WORLD_HEIGHT + 90) {
      p.x = p.lastSafeX;
      p.y = p.lastSafeY - 12;
      p.vx = 0;
      p.vy = 0;
      this.applyPlayerDamage(15, 0, 'سقوط في الوادي -15%');
    }

    // Active sword hitbox checks
    if (p.slashTimer > 0.04) {
      this.checkSwordHits();
    }

    // Squash & stretch elastic recovery + animation timers
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);
    p.animTime += dt;
    p.shemaghWave += dt * (4 + Math.abs(p.vx) * 0.03);
  }

  private checkSwordHits(): void {
    const p = this.player;
    const hitW = 64;
    const hitH = 62;
    const hitX = p.facing === 1 ? p.x + p.w - 6 : p.x - hitW + 6;
    const hitY = p.y + 8;

    // 1. Hematite Ore Veins
    for (const vein of this.hematiteVeins) {
      if (vein.collected || p.slashHitIds.has(vein.id)) continue;
      if (this.rectsOverlap(hitX, hitY, hitW, hitH, vein.x, vein.y, vein.w, vein.h)) {
        p.slashHitIds.add(vein.id);
        vein.hp -= 1;
        vein.hitFlash = 0.16;
        vein.shakeTimer = 0.24;
        this.hitstopTimer = 0.045;
        this.shakeIntensity = vein.hp <= 0 ? 8 : 4.5;

        const cx = vein.x + vein.w / 2;
        const cy = vein.y + vein.h / 2;
        this.spawnBurst(cx, cy, 16, '#ff9d00', 'spark', 230);
        this.spawnBurst(cx, cy, 10, '#e74c3c', 'crystal', 175);

        if (vein.hp <= 0) {
          vein.collected = true;
          this.hematiteCount += 1;
          soundEngine.playOreHit(true);
          this.addFloatingText(cx, vein.y - 12, '+1 خام الهيماتيت (Fe)', '#ff9d00');
          if (this.hematiteCount === 1 && this.chromiumCount > 0 && !this.hasStainlessSteel) {
            this.callbacks.onToast('ممتاز! معك Fe و Cr الآن — افتح قدر الصهر لإنتاج الفولاذ المقاوم للصدأ!');
          }
          this.pushHudSnapshot();
        } else {
          soundEngine.playOreHit(false);
          this.addFloatingText(cx, vein.y - 8, 'ضربة قوية! اضرب مجدداً', '#ffd899');
        }
      }
    }

    // 2. Deflect / Stun Sand Fox momentarily with sword timing
    for (const fox of this.sandFoxes) {
      if (p.slashHitIds.has(fox.id) || fox.aiState === 'STUNNED') continue;
      if (this.rectsOverlap(hitX, hitY, hitW, hitH, fox.x, fox.y, fox.w, fox.h)) {
        p.slashHitIds.add(fox.id);
        fox.aiState = 'STUNNED';
        fox.stateTimer = 1.35;
        fox.hitFlash = 0.18;
        fox.vx = p.facing * 170;
        this.hitstopTimer = 0.04;
        this.shakeIntensity = 5;
        this.foxesDodgedOrStunned += 1;
        soundEngine.playOreHit(false);
        this.spawnBurst(fox.x + fox.w / 2, fox.y + 18, 12, '#ff9d00', 'spark', 180);
        this.addFloatingText(fox.x + fox.w / 2, fox.y - 14, 'أبعدت ثعلب الرمال!', '#2ecc71');
      }
    }

    // 3. Also allow sword-clicking Chromium crystals if within reach
    for (const cr of this.chromiumClusters) {
      if (cr.collected) continue;
      if (this.rectsOverlap(hitX, hitY, hitW, hitH, cr.x - cr.r, cr.y - cr.r, cr.r * 2, cr.r * 2)) {
        this.collectChromium(cr);
      }
    }
  }

  private updateHematiteVeins(dt: number): void {
    for (const vein of this.hematiteVeins) {
      if (vein.hitFlash > 0) vein.hitFlash = Math.max(0, vein.hitFlash - dt);
      if (vein.shakeTimer > 0) vein.shakeTimer = Math.max(0, vein.shakeTimer - dt);
    }
  }

  private updateChromiumClusters(): void {
    const p = this.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    for (const cr of this.chromiumClusters) {
      if (cr.collected) continue;
      const dist = Math.hypot(pcx - cr.x, pcy - cr.y);
      if (dist < cr.r + 30) {
        this.collectChromium(cr);
      }
    }
  }

  private collectChromium(cr: ChromiumCluster): void {
    cr.collected = true;
    this.chromiumCount += 1;
    soundEngine.playOreCollect();
    this.spawnBurst(cr.x, cr.y, 18, '#00ffff', 'crystal', 190);
    this.addFloatingText(cr.x, cr.y - 24, '+1 بلورات الكروم (Cr)', '#00ffff');
    if (this.hematiteCount > 0 && this.chromiumCount === 1 && !this.hasStainlessSteel) {
      this.callbacks.onToast('رائع! جمعت Fe + Cr — اضغط على «قدر الصهر» لصناعة الفولاذ المقاوم للصدأ!');
    }
    this.pushHudSnapshot();
  }

  private updateCoffeeCups(): void {
    const p = this.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    for (const cup of this.coffeeCups) {
      if (cup.collected) continue;
      const dist = Math.hypot(pcx - cup.x, pcy - cup.y);
      if (dist < cup.r + 30) {
        cup.collected = true;
        this.coffeeCollected += 1;
        this.energy = Math.min(this.maxEnergy, this.energy + 30);
        soundEngine.playCoffeeHeal();
        this.spawnBurst(cup.x, cup.y, 16, '#ff9d00', 'ember', 140);
        this.spawnBurst(cup.x, cup.y, 10, '#2ecc71', 'spark', 120);
        this.addFloatingText(cup.x, cup.y - 22, '+30% قهوة سعودية!', '#2ecc71');
        this.pushHudSnapshot();
      }
    }
  }

  private updateSandFoxes(dt: number): void {
    const p = this.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;

    for (const fox of this.sandFoxes) {
      fox.animTime += dt;
      if (fox.hitFlash > 0) fox.hitFlash = Math.max(0, fox.hitFlash - dt);

      const fcx = fox.x + fox.w / 2;
      const fcy = fox.y + fox.h / 2;
      const dx = pcx - fcx;
      const dy = Math.abs(pcy - fcy);

      switch (fox.aiState) {
        case 'PATROL': {
          const speed = fox.isBurrowGuardian ? 112 : 92;
          fox.x += fox.facing * speed * dt;
          if (fox.x <= fox.minX) {
            fox.x = fox.minX;
            fox.facing = 1;
          } else if (fox.x + fox.w >= fox.maxX) {
            fox.x = fox.maxX - fox.w;
            fox.facing = -1;
          }
          // Spot Bassam on same ledge within 220px -> Windup telegraph!
          if (Math.abs(dx) < 215 && dy < 72 && p.invulnTimer <= 0) {
            fox.aiState = 'WINDUP';
            fox.stateTimer = 0.44;
            fox.facing = dx >= 0 ? 1 : -1;
            soundEngine.playFoxAlert();
          }
          break;
        }
        case 'WINDUP': {
          fox.stateTimer -= dt;
          if (fox.stateTimer <= 0) {
            fox.aiState = 'LUNGE';
            fox.stateTimer = 0.42;
            fox.vx = fox.facing * (fox.isBurrowGuardian ? 290 : 250);
            this.spawnBurst(fcx, fox.y + fox.h, 7, '#d6a468', 'dust', 90);
          }
          break;
        }
        case 'LUNGE': {
          fox.x += fox.vx * dt;
          fox.stateTimer -= dt;
          if (fox.x < fox.minX) {
            fox.x = fox.minX;
            fox.stateTimer = 0;
          } else if (fox.x + fox.w > fox.maxX) {
            fox.x = fox.maxX - fox.w;
            fox.stateTimer = 0;
          }
          if (fox.stateTimer <= 0) {
            fox.aiState = 'RECOVER';
            fox.stateTimer = 0.55;
            fox.vx = 0;
          }
          break;
        }
        case 'RECOVER': {
          fox.stateTimer -= dt;
          if (fox.stateTimer <= 0) {
            fox.aiState = 'PATROL';
          }
          break;
        }
        case 'STUNNED': {
          fox.x += fox.vx * dt;
          fox.vx *= Math.max(0, 1 - dt * 6);
          fox.x = Math.max(fox.minX, Math.min(fox.maxX - fox.w, fox.x));
          fox.stateTimer -= dt;
          if (fox.stateTimer <= 0) {
            fox.aiState = 'PATROL';
          }
          break;
        }
      }

      // Check collision with Bassam (forgiving inner hitbox so jumping cleanly over the fox feels great!)
      if (
        fox.aiState !== 'STUNNED' &&
        p.invulnTimer <= 0 &&
        this.rectsOverlap(
          p.x + 6,
          p.y + 8,
          p.w - 12,
          p.h - 10,
          fox.x + 10,
          fox.y + 10,
          fox.w - 20,
          fox.h - 10
        )
      ) {
        const knockDir = pcx < fcx ? -1 : 1;
        this.applyPlayerDamage(25, knockDir, 'ثعلب الرمال! -25%');
      }
    }
  }

  private applyPlayerDamage(amount: number, knockDir: number, label: string): void {
    const p = this.player;
    this.energy = Math.max(0, this.energy - amount);
    p.invulnTimer = 1.45;
    p.hitFlash = 0.22;
    this.hitstopTimer = 0.055;
    this.shakeIntensity = 9;
    if (knockDir !== 0) {
      p.vx = knockDir * 270;
      p.vy = -340;
      p.onGround = false;
    }
    soundEngine.playDamage();
    this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, 16, '#e74c3c', 'spark', 200);
    this.addFloatingText(p.x + p.w / 2, p.y - 16, label, '#e74c3c');
    this.pushHudSnapshot();

    if (this.energy <= 0) {
      this.phase = 'GAME_OVER';
      this.clearInputs();
      this.callbacks.onPhaseChange('GAME_OVER');
    }
  }

  private checkProximity(): void {
    const pcx = this.player.x + this.player.w / 2;
    const pcy = this.player.y + this.player.h / 2;

    this.nearUncle = Math.hypot(pcx - (this.uncle.x + this.uncle.w / 2), pcy - (this.uncle.y + 46)) < 95;
    this.nearDam = this.dam.x - (this.player.x + this.player.w) < 92 && this.player.y + this.player.h >= 360;
  }

  private updateCamera(dt: number): void {
    const targetX = this.player.x + this.player.w / 2 - this.viewW * 0.42;
    const maxCamX = Math.max(0, WORLD_WIDTH - this.viewW);
    const clampedX = Math.max(0, Math.min(maxCamX, targetX));

    const targetY = this.player.y + this.player.h / 2 - this.viewH * 0.58;
    const maxCamY = Math.max(0, WORLD_HEIGHT - this.viewH);
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));

    const lerp = Math.min(1, dt * 7.5);
    this.cameraX += (clampedX - this.cameraX) * lerp;
    this.cameraY += (clampedY - this.cameraY) * lerp;
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    gravity: number,
    kind: Particle['kind']
  ): void {
    for (const p of this.particles) {
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.color = color;
        p.alpha = 1;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.gravity = gravity;
        p.kind = kind;
        return;
      }
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    kind: Particle['kind'],
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * spd,
        Math.sin(angle) * spd - 45,
        2.4 + Math.random() * 3,
        color,
        0.35 + Math.random() * 0.4,
        kind === 'ember' ? -30 : 480,
        kind
      );
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      id: this.nextTextId++,
      x,
      y,
      vy: -42,
      text,
      color,
      life: 1.35,
      maxLife: 1.35,
    });
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private rectsOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  private getObjectiveText(): string {
    if (this.dam.repaired) {
      return 'تم لحام السد وإنقاذ القرية!';
    }
    if (this.hasStainlessSteel) {
      return 'توجّه إلى جدار السد المتصدع للحام الشق بالفولاذ (E)';
    }
    if (this.hematiteCount > 0 && this.chromiumCount > 0) {
      return 'افتح قدر الصهر المحمول (E) لدمج الهيماتيت (Fe) والكروم (Cr)';
    }
    if (this.hematiteCount === 0) {
      return 'كسّر عروق الهيماتيت الحمراء (Fe) بالسيف العربي (X)';
    }
    return 'راوغ ثعلب الرمال واجمع بلورات الكروم (Cr) من جحره';
  }

  public pushHudSnapshot(): void {
    this.callbacks.onHudUpdate({
      energy: this.energy,
      maxEnergy: this.maxEnergy,
      hematiteCount: this.hematiteCount,
      hematiteTotal: this.hematiteVeins.length,
      chromiumCount: this.chromiumCount,
      chromiumTotal: this.chromiumClusters.length,
      hasStainlessSteel: this.hasStainlessSteel,
      nearDam: this.nearDam,
      nearUncle: this.nearUncle,
      canSmelt: this.hematiteCount > 0 && this.chromiumCount > 0 && !this.hasStainlessSteel,
      objectiveText: this.getObjectiveText(),
      elapsedSeconds: Math.floor(this.elapsedPlayTime),
      foxesDodgedOrStunned: this.foxesDodgedOrStunned,
      coffeeCollected: this.coffeeCollected,
    });
  }

  private draw(): void {
    const shakeX = this.shakeIntensity > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
    const shakeY = this.shakeIntensity > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;

    renderWorld(this.ctx, {
      time: this.simTime,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      shakeX,
      shakeY,
      viewW: this.viewW,
      viewH: this.viewH,
      platforms: this.platforms,
      hematiteVeins: this.hematiteVeins,
      chromiumClusters: this.chromiumClusters,
      coffeeCups: this.coffeeCups,
      sandFoxes: this.sandFoxes,
      uncle: this.uncle,
      dam: this.dam,
      player: this.player,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      hasStainlessSteel: this.hasStainlessSteel,
      nearDam: this.nearDam,
      nearUncle: this.nearUncle,
      bgImage: this.bgImage,
    });
  }
}
