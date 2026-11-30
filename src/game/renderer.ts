import { WORLD_HEIGHT, WORLD_WIDTH } from './levelData';
import type {
  ChromiumCluster,
  CoffeeCupItem,
  DamWall,
  FloatingText,
  HematiteVein,
  NpcUncle,
  Particle,
  Platform,
  Player,
  SandFox,
} from './types';

export interface RenderState {
  time: number;
  cameraX: number;
  cameraY: number;
  shakeX: number;
  shakeY: number;
  viewW: number;
  viewH: number;
  platforms: Platform[];
  hematiteVeins: HematiteVein[];
  chromiumClusters: ChromiumCluster[];
  coffeeCups: CoffeeCupItem[];
  sandFoxes: SandFox[];
  uncle: NpcUncle;
  dam: DamWall;
  player: Player;
  particles: Particle[];
  floatingTexts: FloatingText[];
  hasStainlessSteel: boolean;
  nearDam: boolean;
  nearUncle: boolean;
  bgImage: HTMLImageElement | null;
}

export function renderWorld(ctx: CanvasRenderingContext2D, state: RenderState): void {
  const { viewW, viewH, time, cameraX, cameraY, shakeX, shakeY } = state;

  ctx.save();
  // 1. Sky gradient (Arabian Shield warm dusk / twilight canyon sky)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
  skyGrad.addColorStop(0, '#0f101a');
  skyGrad.addColorStop(0.32, '#221826');
  skyGrad.addColorStop(0.66, '#4d2b22');
  skyGrad.addColorStop(1, '#1d1414');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle blended backdrop concept art at far parallax
  if (state.bgImage && state.bgImage.complete && state.bgImage.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    const scale = Math.max(viewH / state.bgImage.naturalHeight, 1);
    const drawW = state.bgImage.naturalWidth * scale;
    const drawH = state.bgImage.naturalHeight * scale;
    const bgOffsetX = -(cameraX * 0.08) % Math.max(1, drawW - viewW + 1);
    ctx.drawImage(state.bgImage, bgOffsetX, viewH - drawH, drawW, drawH);
    ctx.restore();
  }

  // Sun / golden canyon glow & god rays
  drawSunAndRays(ctx, viewW, viewH, cameraX, time);

  // Far parallax Arabian Shield mesas & granite spires
  drawParallaxMountains(ctx, viewW, viewH, cameraX, 0.16, '#271719', '#4a261d', 0.42, 0);
  drawParallaxMountains(ctx, viewW, viewH, cameraX, 0.32, '#351c1a', '#6c3621', 0.54, 1);

  // Canyon floor valley mist
  const mistGrad = ctx.createLinearGradient(0, viewH * 0.65, 0, viewH);
  mistGrad.addColorStop(0, 'rgba(255, 157, 0, 0)');
  mistGrad.addColorStop(0.6, 'rgba(184, 115, 51, 0.12)');
  mistGrad.addColorStop(1, 'rgba(15, 15, 19, 0.92)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, viewH * 0.65, viewW, viewH * 0.35);

  // Enter World Camera Transform
  ctx.translate(-Math.round(cameraX + shakeX), -Math.round(cameraY + shakeY));

  // Decorative background palms & desert rock silhouettes anchored to platforms
  for (const p of state.platforms) {
    if (p.hasPalms) {
      drawPalmTree(ctx, p.x + 58, p.y, 0.95, time);
      drawPalmTree(ctx, p.x + p.w - 65, p.y, 0.78, time + 1.4);
    }
    if (p.isBurrowBase) {
      drawChromiumBurrowCave(ctx, p.x + 280, p.y);
    }
  }

  // Platforms (Arabian Shield chiseled red-ochre granite)
  for (const p of state.platforms) {
    if (p.x + p.w < cameraX - 120 || p.x > cameraX + viewW + 120) continue;
    drawPlatform(ctx, p);
  }

  // Cracked / Repaired Great Valley Dam
  drawDamWall(ctx, state.dam, time, state.hasStainlessSteel, state.nearDam);

  // Uncle Khather NPC & camp furnace
  drawUncleKhather(ctx, state.uncle, time, state.nearUncle);

  // Hematite Ore Veins (Fe)
  for (const vein of state.hematiteVeins) {
    if (vein.collected) continue;
    drawHematiteVein(ctx, vein, time);
  }

  // Chromium Crystal Clusters (Cr)
  for (const cr of state.chromiumClusters) {
    if (cr.collected) continue;
    drawChromiumCluster(ctx, cr, time);
  }

  // Saudi Coffee Cups (+30%)
  for (const cup of state.coffeeCups) {
    if (cup.collected) continue;
    drawSaudiCoffeeCup(ctx, cup, time);
  }

  // Sand Foxes
  for (const fox of state.sandFoxes) {
    drawSandFox(ctx, fox, time);
  }

  // Hero Bassam
  drawBassam(ctx, state.player, time, state.hasStainlessSteel);

  // Particles
  drawParticles(ctx, state.particles);

  // Floating Texts
  drawFloatingTexts(ctx, state.floatingTexts);

  ctx.restore();
}

function drawSunAndRays(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  cameraX: number,
  time: number
): void {
  const sunX = viewW * 0.72 - cameraX * 0.03;
  const sunY = viewH * 0.22;

  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 240);
  glow.addColorStop(0, 'rgba(255, 210, 120, 0.36)');
  glow.addColorStop(0.35, 'rgba(255, 157, 0, 0.14)');
  glow.addColorStop(1, 'rgba(255, 157, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewW, viewH);

  // Soft diagonal god rays
  ctx.save();
  ctx.globalAlpha = 0.055 + Math.sin(time * 0.7) * 0.015;
  ctx.fillStyle = '#ffcb77';
  for (let i = 0; i < 4; i++) {
    const rx = sunX - 240 + i * 155;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx + 65, 0);
    ctx.lineTo(rx - 140, viewH);
    ctx.lineTo(rx - 220, viewH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawParallaxMountains(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  cameraX: number,
  factor: number,
  fillBottom: string,
  fillTop: string,
  baseYRatio: number,
  seed: number
): void {
  const grad = ctx.createLinearGradient(0, viewH * (baseYRatio - 0.2), 0, viewH);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBottom);
  ctx.fillStyle = grad;

  const span = 260;
  const startIdx = Math.floor((cameraX * factor) / span) - 1;
  const count = Math.ceil(viewW / span) + 3;

  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let i = 0; i <= count; i++) {
    const idx = startIdx + i;
    const sx = idx * span - cameraX * factor;
    const hVar =
      Math.sin(idx * 1.7 + seed * 3.1) * 58 +
      Math.cos(idx * 0.85 + seed * 1.9) * 42;
    const peakY = viewH * baseYRatio + hVar;

    // Stepped Arabian mesa silhouette
    ctx.lineTo(sx, peakY + 38);
    ctx.lineTo(sx + span * 0.22, peakY);
    ctx.lineTo(sx + span * 0.56, peakY + 6);
    ctx.lineTo(sx + span * 0.78, peakY + 50);
  }
  ctx.lineTo(viewW + 100, viewH);
  ctx.closePath();
  ctx.fill();
}

function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  const sway = Math.sin(time * 1.4) * 3.5;

  // Curved trunk
  ctx.strokeStyle = '#4e331f';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8 + sway * 0.4, -55, 6 + sway, -108);
  ctx.stroke();

  // Trunk texture bands
  ctx.strokeStyle = '#6c472b';
  ctx.lineWidth = 2;
  for (let t = 0.15; t < 0.92; t += 0.14) {
    const px = -6 * (1 - t) * t * 2 + (6 + sway) * t * t;
    const py = -108 * t;
    ctx.beginPath();
    ctx.moveTo(px - 4, py);
    ctx.lineTo(px + 4, py - 2);
    ctx.stroke();
  }

  // Fronds
  const topX = 6 + sway;
  const topY = -108;
  const angles = [-2.55, -2.05, -1.5, -0.95, -0.45, 0.05];
  for (const a of angles) {
    ctx.save();
    ctx.translate(topX, topY);
    ctx.rotate(a + Math.sin(time * 1.8 + a) * 0.04);
    ctx.fillStyle = '#255c39';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(26, -12, 54, 10);
    ctx.quadraticCurveTo(26, 2, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: Platform): void {
  ctx.save();

  // Main rock body
  const rockGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + Math.min(p.h, 190));
  if (p.kind === 'dam_deck') {
    rockGrad.addColorStop(0, '#5a4d45');
    rockGrad.addColorStop(0.25, '#3b3332');
    rockGrad.addColorStop(1, '#18151b');
  } else {
    rockGrad.addColorStop(0, '#7c4528');
    rockGrad.addColorStop(0.18, '#532c1d');
    rockGrad.addColorStop(0.65, '#2c1816');
    rockGrad.addColorStop(1, '#120d11');
  }

  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, [8, 8, 4, 4]);
  ctx.fill();

  // Sunlit top sandstone crust
  const capH = p.kind === 'ledge' ? 10 : 14;
  ctx.fillStyle = p.kind === 'dam_deck' ? '#8c7a69' : '#b87333';
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, capH, [8, 8, 2, 2]);
  ctx.fill();

  // Bright ochre rim highlight
  ctx.fillStyle = p.kind === 'dam_deck' ? 'rgba(255,220,170,0.32)' : 'rgba(255, 179, 71, 0.42)';
  ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 3);

  // Subtle chiseled strata cracks
  ctx.strokeStyle = 'rgba(15, 10, 12, 0.45)';
  ctx.lineWidth = 2;
  const segW = 72;
  for (let x = p.x + 28; x < p.x + p.w - 24; x += segW) {
    ctx.beginPath();
    ctx.moveTo(x, p.y + capH);
    ctx.lineTo(x - 6, p.y + Math.min(p.h - 4, capH + 20));
    ctx.lineTo(x + 8, p.y + Math.min(p.h - 4, capH + 34));
    ctx.stroke();
  }

  // Border outline
  ctx.strokeStyle = 'rgba(184, 115, 51, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, [8, 8, 4, 4]);
  ctx.stroke();

  ctx.restore();
}

function drawChromiumBurrowCave(ctx: CanvasRenderingContext2D, cx: number, groundY: number): void {
  ctx.save();
  ctx.translate(cx, groundY);

  // Outer rocky cave mound (inspired by the Sand Fox artwork)
  const rockGrad = ctx.createLinearGradient(0, -135, 0, 0);
  rockGrad.addColorStop(0, '#8d5b37');
  rockGrad.addColorStop(0.55, '#593622');
  rockGrad.addColorStop(1, '#2b1914');
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(-125, 0);
  ctx.lineTo(-102, -62);
  ctx.lineTo(-55, -115);
  ctx.lineTo(18, -130);
  ctx.lineTo(84, -95);
  ctx.lineTo(128, -42);
  ctx.lineTo(142, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b87333';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dark cave interior
  ctx.fillStyle = '#0c0b10';
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.quadraticCurveTo(-58, -88, 6, -86);
  ctx.quadraticCurveTo(68, -84, 72, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle cyan mineral sheen inside cave
  const glow = ctx.createRadialGradient(8, -28, 6, 8, -28, 64);
  glow.addColorStop(0, 'rgba(0, 255, 255, 0.22)');
  glow.addColorStop(1, 'rgba(0, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-65, -90, 140, 90);

  // Signpost caption etched subtly on rock
  ctx.fillStyle = 'rgba(0, 255, 255, 0.78)';
  ctx.font = '600 13px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('جحر بلورات الكروم (Cr)', 6, -138);

  ctx.restore();
}

function drawHematiteVein(ctx: CanvasRenderingContext2D, vein: HematiteVein, time: number): void {
  ctx.save();
  const shakeOffset = vein.shakeTimer > 0 ? Math.sin(time * 75) * 4.5 : 0;
  const cx = vein.x + vein.w / 2 + shakeOffset;
  const cy = vein.y + vein.h;

  ctx.translate(cx, cy);

  // Subtle warm crimson aura
  const aura = ctx.createRadialGradient(0, -vein.h * 0.45, 6, 0, -vein.h * 0.45, 56);
  aura.addColorStop(0, 'rgba(231, 76, 60, 0.35)');
  aura.addColorStop(1, 'rgba(231, 76, 60, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -vein.h * 0.45, 56, 0, Math.PI * 2);
  ctx.fill();

  // Dark metallic ore boulder
  ctx.fillStyle = vein.hitFlash > 0 ? '#ffd8b0' : '#352528';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-30, -34);
  ctx.lineTo(-14, -66);
  ctx.lineTo(12, -72);
  ctx.lineTo(31, -42);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#181014';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Glowing crimson Hematite (Fe) mineral veins
  const pulse = 0.72 + Math.sin(time * 4.2 + vein.x) * 0.25;
  ctx.strokeStyle = vein.hitFlash > 0 ? '#ffffff' : `rgba(231, 76, 60, ${pulse})`;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(-4, -36);
  ctx.lineTo(10, -58);
  ctx.moveTo(-4, -36);
  ctx.lineTo(18, -22);
  ctx.moveTo(-20, -40);
  ctx.lineTo(-4, -36);
  ctx.stroke();

  // Inner bright orange-red core line
  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, -12);
  ctx.lineTo(-4, -36);
  ctx.lineTo(9, -55);
  ctx.stroke();

  // Crack lines if damaged
  if (vein.hp < vein.maxHp) {
    ctx.strokeStyle = '#0f0f13';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, -68);
    ctx.lineTo(-8, -42);
    ctx.lineTo(6, -24);
    ctx.lineTo(-2, -4);
    ctx.stroke();
  }

  // Element symbol label
  ctx.fillStyle = '#ff9d00';
  ctx.font = '700 13px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Fe هيماتيت', 0, -82);

  // Small HP pips above ore
  for (let i = 0; i < vein.maxHp; i++) {
    ctx.fillStyle = i < vein.hp ? '#e74c3c' : 'rgba(255,255,255,0.2)';
    ctx.fillRect(-14 + i * 16, -77, 12, 4);
  }

  ctx.restore();
}

function drawChromiumCluster(ctx: CanvasRenderingContext2D, cr: ChromiumCluster, time: number): void {
  ctx.save();
  const bob = Math.sin(time * 3 + cr.pulsePhase) * 2.5;
  ctx.translate(cr.x, cr.y + bob);

  // Cyan-silver shimmer glow
  const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 42);
  glow.addColorStop(0, 'rgba(0, 255, 255, 0.36)');
  glow.addColorStop(0.5, 'rgba(210, 235, 255, 0.16)');
  glow.addColorStop(1, 'rgba(0, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 42, 0, Math.PI * 2);
  ctx.fill();

  // Draw 3 metallic hexagonal crystal spires
  const spires = [
    { dx: -12, h: 28, w: 10, rot: -0.28 },
    { dx: 12, h: 26, w: 10, rot: 0.25 },
    { dx: 0, h: 38, w: 13, rot: 0.02 },
  ];

  for (const s of spires) {
    ctx.save();
    ctx.translate(s.dx, 8);
    ctx.rotate(s.rot);
    const cGrad = ctx.createLinearGradient(-s.w / 2, -s.h, s.w / 2, 0);
    cGrad.addColorStop(0, '#ffffff');
    cGrad.addColorStop(0.45, '#b8e8ff');
    cGrad.addColorStop(0.8, '#6f8799');
    cGrad.addColorStop(1, '#313d48');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(0, -s.h);
    ctx.lineTo(s.w * 0.55, -s.h * 0.62);
    ctx.lineTo(s.w * 0.45, 0);
    ctx.lineTo(-s.w * 0.45, 0);
    ctx.lineTo(-s.w * 0.55, -s.h * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // Sparkling glint star
  const glint = 0.5 + Math.sin(time * 6 + cr.pulsePhase) * 0.5;
  ctx.strokeStyle = `rgba(255,255,255,${glint})`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, -28);
  ctx.lineTo(6, -28);
  ctx.moveTo(0, -34);
  ctx.lineTo(0, -22);
  ctx.stroke();

  ctx.fillStyle = '#00ffff';
  ctx.font = '700 13px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Cr كروم', 0, -40);

  ctx.restore();
}

function drawSaudiCoffeeCup(ctx: CanvasRenderingContext2D, cup: CoffeeCupItem, time: number): void {
  ctx.save();
  const bob = Math.sin(time * 3.4 + cup.bobPhase) * 5;
  ctx.translate(cup.x, cup.y + bob);

  // Warm golden glow
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255, 157, 0, 0.35)');
  glow.addColorStop(1, 'rgba(255, 157, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  // Rising aromatic steam wisps
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.5)';
  ctx.lineWidth = 1.8;
  for (let i = -1; i <= 1; i += 2) {
    const wave = Math.sin(time * 4 + i + cup.bobPhase) * 3;
    ctx.beginPath();
    ctx.moveTo(i * 5, -14);
    ctx.quadraticCurveTo(i * 5 + wave, -24, i * 5 - wave, -32);
    ctx.stroke();
  }

  // White ceramic Finjan body (tapered traditional Saudi coffee cup)
  ctx.fillStyle = '#f8f2e8';
  ctx.beginPath();
  ctx.moveTo(-16, -10);
  ctx.lineTo(16, -10);
  ctx.lineTo(11, 14);
  ctx.quadraticCurveTo(0, 18, -11, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b87333';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Saudi amber coffee surface inside rim
  ctx.fillStyle = '#c2852a';
  ctx.beginPath();
  ctx.ellipse(0, -10, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Sadu geometric weaving band across cup
  ctx.fillStyle = '#d63031';
  ctx.fillRect(-13, -3, 26, 3);
  ctx.fillStyle = '#2ecc71';
  ctx.fillRect(-12, 6, 24, 2.5);

  // Sadu diamond motifs
  ctx.fillStyle = '#ff9d00';
  for (let dx = -8; dx <= 8; dx += 8) {
    ctx.beginPath();
    ctx.moveTo(dx, -1);
    ctx.lineTo(dx + 3.2, 2.5);
    ctx.lineTo(dx, 6);
    ctx.lineTo(dx - 3.2, 2.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#2ecc71';
  ctx.font = '700 12px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('+30% قهوة', 0, -34);

  ctx.restore();
}

function drawSandFox(ctx: CanvasRenderingContext2D, fox: SandFox, time: number): void {
  ctx.save();
  const cx = fox.x + fox.w / 2;
  const cy = fox.y + fox.h;

  ctx.translate(cx, cy);
  ctx.scale(fox.facing, 1);

  const runCycle =
    fox.aiState === 'STUNNED'
      ? 0
      : Math.sin(fox.animTime * (fox.aiState === 'LUNGE' ? 22 : 12));
  const crouch = fox.aiState === 'WINDUP' ? 6 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, crouch);

  // Bushy white-tipped tail
  ctx.save();
  ctx.translate(-22, -18);
  ctx.rotate(-0.35 + Math.sin(time * 7) * 0.14);
  ctx.fillStyle = fox.hitFlash > 0 ? '#ffffff' : '#e6a85c';
  ctx.beginPath();
  ctx.ellipse(-12, -2, 18, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5e6';
  ctx.beginPath();
  ctx.ellipse(-24, -6, 8, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs
  ctx.strokeStyle = '#c47f35';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legOffsets = [
    { x: -16, phase: 1 },
    { x: -8, phase: -1 },
    { x: 10, phase: -1 },
    { x: 18, phase: 1 },
  ];
  for (const leg of legOffsets) {
    ctx.beginPath();
    ctx.moveTo(leg.x, -14);
    ctx.lineTo(leg.x + runCycle * 7 * leg.phase, -2 - crouch);
    ctx.stroke();
  }

  // Torso (golden-sand fur)
  const bodyGrad = ctx.createLinearGradient(0, -34, 0, -10);
  bodyGrad.addColorStop(0, fox.hitFlash > 0 ? '#ffffff' : '#f2be74');
  bodyGrad.addColorStop(1, fox.hitFlash > 0 ? '#ffecd2' : '#c98034');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -21, 24, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Cream chest fur
  ctx.fillStyle = '#fff3de';
  ctx.beginPath();
  ctx.ellipse(15, -18, 10, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.save();
  ctx.translate(22, -29);
  if (fox.aiState === 'WINDUP') ctx.rotate(0.14);

  // Oversized Fennec Ears (iconic Sand Fox silhouette!)
  ctx.fillStyle = '#e5a352';
  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 1.6;
  // Back ear
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-18, -32);
  ctx.lineTo(4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Front ear
  ctx.beginPath();
  ctx.moveTo(-1, -4);
  ctx.lineTo(-10, -34);
  ctx.lineTo(10, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Inner pink-peach ear
  ctx.fillStyle = '#f5c2a8';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(-7, -26);
  ctx.lineTo(6, -12);
  ctx.closePath();
  ctx.fill();

  // Fox muzzle & head shape
  ctx.fillStyle = fox.hitFlash > 0 ? '#ffffff' : '#f0ba6f';
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.quadraticCurveTo(4, -14, 18, -2);
  ctx.lineTo(22, 3);
  ctx.lineTo(6, 9);
  ctx.quadraticCurveTo(-8, 8, -10, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White cheek
  ctx.fillStyle = '#fff5e4';
  ctx.beginPath();
  ctx.ellipse(4, 5, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Black nose
  ctx.fillStyle = '#181014';
  ctx.beginPath();
  ctx.arc(21, 2, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Fierce eye (glows bright red-gold during WINDUP telegraph!)
  ctx.fillStyle = fox.aiState === 'WINDUP' || fox.aiState === 'LUNGE' ? '#ff3b30' : '#1b110d';
  ctx.beginPath();
  ctx.arc(8, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(9, -3, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Windup Telegraph Warning Exclamation!
  if (fox.aiState === 'WINDUP') {
    ctx.scale(fox.facing, 1); // flip text right-side up
    ctx.fillStyle = '#ff3b30';
    ctx.font = '700 18px "Reem Kufi", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -66);
  } else if (fox.aiState === 'STUNNED') {
    ctx.scale(fox.facing, 1);
    const orbit = Math.cos(time * 10) * 14;
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.arc(orbit, -58, 3.5, 0, Math.PI * 2);
    ctx.arc(-orbit, -54, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawUncleKhather(
  ctx: CanvasRenderingContext2D,
  uncle: NpcUncle,
  time: number,
  nearUncle: boolean
): void {
  ctx.save();
  const cx = uncle.x + uncle.w / 2;
  const baseY = uncle.y + uncle.h;
  const breathe = Math.sin(time * 2.2) * 1.4;

  // Companion bubbling bronze smelting furnace beside Uncle Khather
  ctx.save();
  ctx.translate(cx - 50, baseY);
  // Stone pedestal
  ctx.fillStyle = '#3d3942';
  ctx.fillRect(-20, -14, 40, 14);
  // Bronze pot body
  const potGrad = ctx.createLinearGradient(-16, -48, 16, -14);
  potGrad.addColorStop(0, '#d68f49');
  potGrad.addColorStop(0.55, '#9d5d24');
  potGrad.addColorStop(1, '#573114');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -46);
  ctx.lineTo(16, -46);
  ctx.lineTo(13, -14);
  ctx.lineTo(-13, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Molten glow inside top
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.ellipse(0, -46, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fire glow aura
  const fGlow = ctx.createRadialGradient(0, -48, 4, 0, -48, 36);
  fGlow.addColorStop(0, 'rgba(255, 157, 0, 0.45)');
  fGlow.addColorStop(1, 'rgba(255, 157, 0, 0)');
  ctx.fillStyle = fGlow;
  ctx.beginPath();
  ctx.arc(0, -48, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Uncle Khather body
  ctx.translate(cx, baseY + breathe);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, -breathe, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing brown bisht cloak with gold trim
  ctx.fillStyle = '#472c1b';
  ctx.beginPath();
  ctx.moveTo(-22, -62);
  ctx.lineTo(22, -62);
  ctx.lineTo(28, -4);
  ctx.lineTo(-28, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff9d00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -62);
  ctx.lineTo(-18, -4);
  ctx.moveTo(14, -62);
  ctx.lineTo(18, -4);
  ctx.stroke();

  // Inner cream thobe & brown leather craftsman apron
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(-13, -60, 26, 54);
  ctx.fillStyle = '#7c4c2b';
  ctx.fillRect(-12, -48, 24, 36);
  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-12, -48, 24, 36);

  // Brass compass in hand
  ctx.fillStyle = '#ff9d00';
  ctx.beginPath();
  ctx.arc(20, -42, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3b2110';
  ctx.stroke();

  // Head + Warm smile & white beard
  ctx.fillStyle = '#d49566';
  ctx.beginPath();
  ctx.arc(0, -72, 13, 0, Math.PI * 2);
  ctx.fill();
  // White beard
  ctx.fillStyle = '#f2f2f5';
  ctx.beginPath();
  ctx.arc(0, -68, 12.5, 0.15, Math.PI - 0.15);
  ctx.fill();

  // Red & white Shemagh + black Igal
  ctx.fillStyle = '#f5f5f7';
  ctx.beginPath();
  ctx.moveTo(-15, -76);
  ctx.quadraticCurveTo(0, -92, 15, -76);
  ctx.lineTo(18, -56);
  ctx.lineTo(11, -56);
  ctx.lineTo(10, -72);
  ctx.lineTo(-10, -72);
  ctx.lineTo(-11, -56);
  ctx.lineTo(-18, -56);
  ctx.closePath();
  ctx.fill();
  // Red check stripes on shemagh
  ctx.strokeStyle = '#c83232';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -79);
  ctx.lineTo(12, -79);
  ctx.moveTo(-14, -74);
  ctx.lineTo(14, -74);
  ctx.stroke();
  // Black Igal
  ctx.strokeStyle = '#121216';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-13, -81);
  ctx.quadraticCurveTo(0, -84, 13, -81);
  ctx.stroke();

  // Name & interaction prompt
  ctx.fillStyle = '#ff9d00';
  ctx.font = '700 13px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('العم خاثر', 0, -98);

  if (nearUncle) {
    ctx.fillStyle = 'rgba(15, 15, 19, 0.88)';
    ctx.beginPath();
    ctx.roundRect(-62, -130, 124, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#2ecc71';
    ctx.font = '600 12px "Reem Kufi", sans-serif';
    ctx.fillText('اضغط E للنصيحة', 0, -114);
  }

  ctx.restore();
}

function drawBassam(
  ctx: CanvasRenderingContext2D,
  player: Player,
  time: number,
  hasStainlessSteel: boolean
): void {
  ctx.save();

  // Blink during invulnerability frames
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const cx = player.x + player.w / 2;
  const footY = player.y + player.h;

  // Ground shadow
  if (player.onGround) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, footY, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(cx, footY);
  ctx.scale(player.facing * player.squashX, player.squashY);

  const isRunning = Math.abs(player.vx) > 25 && player.onGround;
  const runSwing = isRunning ? Math.sin(player.animTime * 15) : 0;
  const bob = isRunning ? Math.abs(Math.sin(player.animTime * 15)) * -3.5 : Math.sin(time * 3.5) * 1.2;

  ctx.translate(0, bob);

  // 1. Portable Bronze Smelting Pot strapped to Bassam's back!
  ctx.save();
  ctx.translate(-15, -40);
  ctx.rotate(-0.22 + (isRunning ? runSwing * 0.06 : 0));
  const potGrad = ctx.createLinearGradient(-11, -18, 11, 14);
  potGrad.addColorStop(0, '#e39b50');
  potGrad.addColorStop(0.5, '#b87333');
  potGrad.addColorStop(1, '#5e3514');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(11, -14);
  ctx.lineTo(9, 13);
  ctx.quadraticCurveTo(0, 17, -9, 13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#331c0d';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glowing rim fire (emerald-cyan sheen once Stainless Steel is forged!)
  ctx.fillStyle = hasStainlessSteel ? '#2ecc71' : '#ff9d00';
  ctx.beginPath();
  ctx.ellipse(0, -14, 10, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Trailing red & white Shemagh scarf tail
  ctx.save();
  const scarfLag = Math.min(18, Math.abs(player.vx) * 0.04) + Math.sin(player.shemaghWave) * 4;
  ctx.fillStyle = '#f2f2f5';
  ctx.beginPath();
  ctx.moveTo(-6, -54);
  ctx.quadraticCurveTo(-18 - scarfLag * 0.5, -50, -24 - scarfLag, -40 + Math.sin(player.shemaghWave) * 3);
  ctx.lineTo(-14 - scarfLag * 0.6, -34);
  ctx.quadraticCurveTo(-10, -44, -2, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c83232';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 3. Sandals & Feet
  ctx.fillStyle = '#6c3e20';
  const leftFootX = -7 + runSwing * 10;
  const rightFootX = 7 - runSwing * 10;
  ctx.fillRect(leftFootX - 5, -5, 11, 5);
  ctx.fillRect(rightFootX - 5, -5, 11, 5);

  // 4. Crisp White Saudi Thobe (flaring dynamically when running/jumping)
  ctx.fillStyle = player.hitFlash > 0 ? '#ffd2d2' : '#f4f4f8';
  ctx.beginPath();
  ctx.moveTo(-11, -50);
  ctx.lineTo(11, -50);
  ctx.lineTo(15 + (isRunning ? 4 : 0), -5);
  ctx.lineTo(-15 - (isRunning ? 4 : 0), -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2634';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Subtle shadow fold on thobe
  ctx.fillStyle = 'rgba(130, 125, 150, 0.2)';
  ctx.beginPath();
  ctx.moveTo(-4, -36);
  ctx.lineTo(2, -36);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-11, -6);
  ctx.closePath();
  ctx.fill();

  // 5. Leather X-Harness & Belt (for carrying the back smelting pot & khanjar)
  ctx.strokeStyle = '#704221';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-9, -48);
  ctx.lineTo(9, -31);
  ctx.moveTo(9, -48);
  ctx.lineTo(-9, -31);
  ctx.stroke();

  // Waist leather belt + brass buckle
  ctx.fillStyle = '#5c3419';
  ctx.fillRect(-13, -32, 26, 6);
  ctx.fillStyle = '#ff9d00';
  ctx.fillRect(-3, -32, 6, 6);

  // 6. Head & Determined Eyes
  ctx.fillStyle = '#d69462';
  ctx.beginPath();
  ctx.arc(1, -59, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1d15';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Eye + determined eyebrow
  ctx.fillStyle = '#1b110d';
  ctx.beginPath();
  ctx.arc(6.5, -59, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b110d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(3, -63);
  ctx.lineTo(9.5, -62);
  ctx.stroke();

  // Wrapped Red-and-White Saudi Shemagh Headgear
  ctx.fillStyle = '#f8f8fa';
  ctx.beginPath();
  ctx.arc(0, -64, 12.5, Math.PI * 0.9, Math.PI * 2.1);
  ctx.lineTo(12, -62);
  ctx.quadraticCurveTo(0, -67, -13, -60);
  ctx.closePath();
  ctx.fill();
  // Red ghutra pattern lines
  ctx.strokeStyle = '#cf2e2e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, -67);
  ctx.quadraticCurveTo(0, -72, 11, -66);
  ctx.moveTo(-9, -71);
  ctx.quadraticCurveTo(0, -75, 9, -70);
  ctx.stroke();
  ctx.strokeStyle = '#2a1d15';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -64, 12.5, Math.PI * 0.92, Math.PI * 2.08);
  ctx.stroke();

  // 7. Sword Arm & Curved Arabic Sword + Fiery Slash Crescent!
  ctx.save();
  ctx.translate(6, -42);

  if (player.slashTimer > 0) {
    const progress = 1 - player.slashTimer / 0.22;
    const swordAngle = -1.65 + progress * 3.0;

    // Fiery golden-orange slash arc (directly inspired by Bassam attack artwork uwe9k7!)
    ctx.save();
    const arcGrad = ctx.createRadialGradient(8, 0, 26, 8, 0, 74);
    arcGrad.addColorStop(0, 'rgba(255, 230, 140, 0)');
    arcGrad.addColorStop(0.55, 'rgba(255, 157, 0, 0.72)');
    arcGrad.addColorStop(0.85, 'rgba(255, 245, 200, 0.92)');
    arcGrad.addColorStop(1, 'rgba(231, 76, 60, 0)');
    ctx.strokeStyle = arcGrad;
    ctx.lineWidth = 18 * (1 - progress * 0.45);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(8, 2, 54, -1.35 + progress * 0.5, swordAngle + 0.15);
    ctx.stroke();
    ctx.restore();

    ctx.rotate(swordAngle);
  } else {
    ctx.rotate(0.45 - runSwing * 0.15);
  }

  // Sleeve & forearm
  ctx.fillStyle = '#f4f4f8';
  ctx.fillRect(-3, -4, 12, 7);
  ctx.fillStyle = '#d69462';
  ctx.fillRect(8, -3, 7, 6);

  // Curved Arabic Scimitar
  // Hilt & brass crossguard
  ctx.fillStyle = '#4e2a12';
  ctx.fillRect(12, -2.5, 8, 5);
  ctx.fillStyle = '#ff9d00';
  ctx.fillRect(19, -7, 3.5, 14);

  // Gleaming curved steel blade
  const bladeGrad = ctx.createLinearGradient(22, -4, 58, 8);
  bladeGrad.addColorStop(0, player.slashTimer > 0 ? '#fff2c2' : '#d8e4ee');
  bladeGrad.addColorStop(0.6, player.slashTimer > 0 ? '#ff9d00' : '#9ab3c7');
  bladeGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(22, -3.5);
  ctx.quadraticCurveTo(42, -5, 58, -11);
  ctx.quadraticCurveTo(50, 4, 22, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = player.slashTimer > 0 ? '#ff9d00' : '#2a3342';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawDamWall(
  ctx: CanvasRenderingContext2D,
  dam: DamWall,
  time: number,
  hasStainlessSteel: boolean,
  nearDam: boolean
): void {
  ctx.save();

  // Towering Masonry Stone Dam Wall
  const wallGrad = ctx.createLinearGradient(dam.x, dam.y, dam.x + dam.w, dam.y + dam.h);
  wallGrad.addColorStop(0, '#78685c');
  wallGrad.addColorStop(0.5, '#544842');
  wallGrad.addColorStop(1, '#2b2528');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(dam.x, dam.y, dam.w, dam.h);

  // Stone block mortar grid
  ctx.strokeStyle = 'rgba(20, 16, 18, 0.45)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 10; row++) {
    const ry = dam.y + row * 34;
    ctx.beginPath();
    ctx.moveTo(dam.x, ry);
    ctx.lineTo(dam.x + dam.w, ry);
    ctx.stroke();
    const offset = row % 2 === 0 ? 0 : 28;
    for (let bx = dam.x + offset; bx < dam.x + dam.w; bx += 56) {
      ctx.beginPath();
      ctx.moveTo(bx, ry);
      ctx.lineTo(bx, ry + 34);
      ctx.stroke();
    }
  }

  // Dam battlements top rim
  ctx.fillStyle = '#8b7968';
  ctx.fillRect(dam.x - 10, dam.y - 16, dam.w + 20, 20);
  ctx.strokeStyle = '#b87333';
  ctx.lineWidth = 2;
  ctx.strokeRect(dam.x - 10, dam.y - 16, dam.w + 20, 20);

  // Rusted broken iron vertical struts (before repair)
  ctx.fillStyle = '#5c2a1a';
  ctx.fillRect(dam.x + 18, dam.y + 10, 14, dam.h - 20);
  ctx.fillStyle = 'rgba(184, 70, 35, 0.55)';
  ctx.fillRect(dam.x + 16, dam.y + 120, 20, 45);

  if (!dam.repaired) {
    // Jagged Cracked Fissure with rushing water cascade!
    const crackX = dam.x + 28;
    ctx.strokeStyle = '#0b1018';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(crackX + 18, dam.y + 38);
    ctx.lineTo(crackX - 4, dam.y + 115);
    ctx.lineTo(crackX + 20, dam.y + 180);
    ctx.lineTo(crackX - 2, dam.y + 250);
    ctx.lineTo(crackX + 14, dam.y + 310);
    ctx.stroke();

    // Foamy water gushing from the fissure
    const waterPulse = Math.sin(time * 12) * 3;
    const waterGrad = ctx.createLinearGradient(crackX - 45, dam.crackY - 50, crackX + 10, dam.y + dam.h);
    waterGrad.addColorStop(0, 'rgba(180, 245, 255, 0.9)');
    waterGrad.addColorStop(0.5, 'rgba(65, 195, 235, 0.65)');
    waterGrad.addColorStop(1, 'rgba(200, 250, 255, 0.25)');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(crackX + 2, dam.y + 112);
    ctx.quadraticCurveTo(crackX - 36 + waterPulse, dam.y + 210, crackX - 58, dam.y + dam.h);
    ctx.lineTo(crackX + 12, dam.y + dam.h);
    ctx.closePath();
    ctx.fill();

    // Pulsing weld target zone
    const pulse = 0.55 + Math.sin(time * 5) * 0.35;
    ctx.strokeStyle = hasStainlessSteel
      ? `rgba(46, 204, 113, ${pulse})`
      : `rgba(255, 157, 0, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(dam.x - 14, dam.y + 100, 74, 185);
    ctx.setLineDash([]);

    // Active Welding Arc Animation
    if (dam.weldProgress > 0) {
      const weldH = dam.weldProgress * 240;
      const weldY = dam.y + 280 - weldH;
      const steelGrad = ctx.createLinearGradient(dam.x - 4, weldY, dam.x + 54, weldY + weldH);
      steelGrad.addColorStop(0, '#ffffff');
      steelGrad.addColorStop(0.3, '#00ffff');
      steelGrad.addColorStop(0.7, '#98b4c9');
      steelGrad.addColorStop(1, '#587082');
      ctx.fillStyle = steelGrad;
      ctx.fillRect(dam.x + 6, weldY, 38, weldH);

      // Blinding weld tip flash
      const tipGlow = ctx.createRadialGradient(dam.x + 25, weldY, 4, dam.x + 25, weldY, 54);
      tipGlow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      tipGlow.addColorStop(0.35, 'rgba(0, 255, 255, 0.75)');
      tipGlow.addColorStop(0.7, 'rgba(255, 157, 0, 0.45)');
      tipGlow.addColorStop(1, 'rgba(255, 157, 0, 0)');
      ctx.fillStyle = tipGlow;
      ctx.beginPath();
      ctx.arc(dam.x + 25, weldY, 54, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Repaired Gleaming Stainless Steel Reinforcement Plate & Bolts!
    const plateGrad = ctx.createLinearGradient(dam.x, dam.y + 40, dam.x + 58, dam.y + 300);
    plateGrad.addColorStop(0, '#e8f4fa');
    plateGrad.addColorStop(0.45, '#9cb6c9');
    plateGrad.addColorStop(1, '#5b7285');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.roundRect(dam.x + 4, dam.y + 45, 48, 265, 6);
    ctx.fill();
    ctx.strokeStyle = '#2ecc71';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Steel rivets
    ctx.fillStyle = '#ffffff';
    for (let ry = dam.y + 62; ry < dam.y + 300; ry += 32) {
      ctx.beginPath();
      ctx.arc(dam.x + 14, ry, 3, 0, Math.PI * 2);
      ctx.arc(dam.x + 42, ry, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dam Label & Contextual Callout
  ctx.fillStyle = dam.repaired ? '#2ecc71' : '#ff9d00';
  ctx.font = '700 15px "Reem Kufi", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(dam.repaired ? 'تم ترميم السد بالفولاذ!' : 'جدار السد المتصدع', dam.x + 45, dam.y - 28);

  if (nearDam && !dam.repaired && dam.weldProgress === 0) {
    ctx.fillStyle = 'rgba(15, 15, 19, 0.92)';
    ctx.beginPath();
    ctx.roundRect(dam.x - 108, dam.y + 42, 184, 34, 8);
    ctx.fill();
    ctx.strokeStyle = hasStainlessSteel ? '#2ecc71' : '#ff9d00';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = hasStainlessSteel ? '#2ecc71' : '#ff9d00';
    ctx.font = '700 13px "Reem Kufi", sans-serif';
    ctx.fillText(
      hasStainlessSteel ? 'اضغط E للحام السد بالفولاذ' : 'تحتاج سبيكة الفولاذ (Fe+Cr)',
      dam.x - 16,
      dam.y + 64
    );
  }

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    if (!p.active) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha * (p.life / p.maxLife));
    ctx.fillStyle = p.color;

    if (p.kind === 'spark' || p.kind === 'weld') {
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillRect(-p.size * 1.4, -p.size * 0.4, p.size * 2.8, p.size * 0.8);
    } else if (p.kind === 'crystal') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 6);
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.7, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.7, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]): void {
  for (const ft of texts) {
    const progress = 1 - ft.life / ft.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress * progress);
    ctx.font = '700 16px "Reem Kufi", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f0f13';
    ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

export { WORLD_WIDTH, WORLD_HEIGHT };
