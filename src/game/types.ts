export type GamePhase =
  | 'TITLE'
  | 'INTRO_DIALOGUE'
  | 'PLAYING'
  | 'SMELTER'
  | 'PAUSED'
  | 'WELDING'
  | 'VICTORY'
  | 'GAME_OVER';

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpBuffer: number;
  slashQueued: boolean;
  interactQueued: boolean;
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'ground' | 'ledge' | 'step' | 'dam_deck';
  hasPalms?: boolean;
  isBurrowBase?: boolean;
}

export interface HematiteVein {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  collected: boolean;
  hitFlash: number;
  shakeTimer: number;
}

export interface ChromiumCluster {
  id: string;
  x: number;
  y: number;
  r: number;
  collected: boolean;
  pulsePhase: number;
}

export interface CoffeeCupItem {
  id: string;
  x: number;
  y: number;
  r: number;
  collected: boolean;
  bobPhase: number;
}

export type FoxAiState = 'PATROL' | 'WINDUP' | 'LUNGE' | 'RECOVER' | 'STUNNED';

export interface SandFox {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  facing: 1 | -1;
  aiState: FoxAiState;
  stateTimer: number;
  animTime: number;
  hitFlash: number;
  isBurrowGuardian?: boolean;
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  slashTimer: number;
  slashCooldown: number;
  slashHitIds: Set<string>;
  invulnTimer: number;
  hitFlash: number;
  animTime: number;
  squashX: number;
  squashY: number;
  lastSafeX: number;
  lastSafeY: number;
  shemaghWave: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'spark' | 'dust' | 'smoke' | 'water' | 'crystal' | 'ember' | 'steam' | 'weld';
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface DamWall {
  x: number;
  y: number;
  w: number;
  h: number;
  crackY: number;
  repaired: boolean;
  weldProgress: number;
}

export interface NpcUncle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HudSnapshot {
  energy: number;
  maxEnergy: number;
  hematiteCount: number;
  hematiteTotal: number;
  chromiumCount: number;
  chromiumTotal: number;
  hasStainlessSteel: boolean;
  nearDam: boolean;
  nearUncle: boolean;
  canSmelt: boolean;
  objectiveText: string;
  elapsedSeconds: number;
  foxesDodgedOrStunned: number;
  coffeeCollected: number;
}

export interface DialogueLine {
  speaker: 'uncle' | 'bassam';
  name: string;
  title: string;
  text: string;
  portrait: string;
}
