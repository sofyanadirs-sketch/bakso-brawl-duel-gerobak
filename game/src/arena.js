// Bakso Brawl — the stage: a sunny Indonesian pasar street at noon. Bright
// sky, drifting clouds, colourful warung stalls, bunting flags, two gerobak
// carts and a crowd that bounces when the fight gets loud. The crowd and
// clouds are seeded, so the same ?seed= draws the same street.
import { ARENA, GROUND_Y, H, W } from './config.js';
import { mulberry32, pick, range } from './random.js';

const CROWD_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#a855f7', '#ec4899'];
const CROWD_SKIN = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];

export function buildArena(seed) {
  const rng = mulberry32(seed);
  const clouds = [];
  for (let i = 0; i < 6; i += 1) {
    clouds.push({ x: range(rng, 0, W), y: range(rng, 36, 150), s: range(rng, 0.7, 1.4), v: range(rng, 6, 16) });
  }
  const crowd = [];
  for (let i = 0; i < 16; i += 1) {
    crowd.push({
      x: 30 + i * 78 + range(rng, -14, 14),
      baseY: GROUND_Y + 46,
      h: range(rng, 44, 62),
      shirt: pick(rng, CROWD_COLORS),
      skin: pick(rng, CROWD_SKIN),
      phase: range(rng, 0, Math.PI * 2),
      speed: range(rng, 2.2, 3.4),
      hat: rng() < 0.4,
    });
  }
  const birds = [];
  for (let i = 0; i < 3; i += 1) birds.push({ x: range(rng, 0, W), y: range(rng, 60, 130), v: range(rng, 18, 30) });
  return { clouds, crowd, birds, excitement: 0, time: 0 };
}

export function updateArena(arena, dt, excitementTarget) {
  arena.time += dt;
  arena.excitement += (excitementTarget - arena.excitement) * Math.min(1, dt * 2);
  for (const c of arena.clouds) {
    c.x += c.v * dt;
    if (c.x - 90 > W) c.x = -90;
  }
  for (const b of arena.birds) {
    b.x += b.v * dt;
    if (b.x > W + 20) b.x = -20;
  }
}

function drawCloud(ctx, c) {
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 26 * c.s, 0, Math.PI * 2);
  ctx.arc(c.x + 26 * c.s, c.y + 4, 20 * c.s, 0, Math.PI * 2);
  ctx.arc(c.x - 26 * c.s, c.y + 5, 18 * c.s, 0, Math.PI * 2);
  ctx.fill();
}

function drawStall(ctx, x, y, w, h, color, label) {
  // Warung stall: striped awning, counter, goods.
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x, y + h - 26, w, 26);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x, y + h - 46, w, 20);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < Math.floor(w / 28); i += 2) ctx.fillRect(x + i * 28, y, 14, 34);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 4, y + 34, 5, h - 60);
  ctx.fillRect(x + w - 9, y + 34, 5, h - 60);
  // Goods on the counter.
  const goods = ['#ef4444', '#f59e0b', '#22c55e', '#facc15'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = goods[i % goods.length];
    ctx.beginPath();
    ctx.arc(x + 22 + i * ((w - 40) / 3), y + h - 50, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#451a03';
  ctx.strokeText(label, x + w / 2, y + 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x + w / 2, y + 22);
}

function drawCart(ctx, x, y, color, label) {
  // Gerobak food cart with a big wheel and a steaming pot.
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(x, y + 58, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(x, y + 58, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 78, y - 6, 156, 52);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(x - 78, y - 6, 156, 10);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x - 60, y - 34, 120, 30);
  ctx.fillStyle = '#9ca3af';
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d1d5db';
  ctx.beginPath();
  ctx.ellipse(x, y - 36, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x, y + 24);
  // Steam curls.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 44);
  ctx.quadraticCurveTo(x - 20, y - 58, x - 12, y - 70);
  ctx.moveTo(x + 12, y - 44);
  ctx.quadraticCurveTo(x + 18, y - 58, x + 10, y - 70);
  ctx.stroke();
}

function drawBunting(ctx, time) {
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899'];
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(W / 2, 46, W, 8);
  ctx.stroke();
  for (let i = 0; i < 24; i += 1) {
    const t = i / 23;
    const x = t * W;
    const y = 8 + Math.sin(t * Math.PI) * 30 + Math.sin(time * 2 + i) * 1.5;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.lineTo(x, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawArena(ctx, arena) {
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, ARENA.skyTop);
  sky.addColorStop(1, ARENA.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 470);
  // Sun with rays.
  ctx.save();
  ctx.translate(ARENA.sunX, ARENA.sunY);
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.fillRect(44, -4, 22, 8);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (const c of arena.clouds) drawCloud(ctx, c);
  for (const b of arena.birds) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    const flap = Math.sin(arena.time * 8 + b.x * 0.05) * 4;
    ctx.beginPath();
    ctx.moveTo(b.x - 9, b.y);
    ctx.quadraticCurveTo(b.x - 3, b.y - 5 - flap, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 3, b.y - 5 - flap, b.x + 9, b.y);
    ctx.stroke();
  }
  // Distant rooftops.
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 380, 150, 90);
  ctx.fillStyle = '#f87171';
  ctx.beginPath();
  ctx.moveTo(-10, 380);
  ctx.lineTo(75, 330);
  ctx.lineTo(160, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(1130, 370, 150, 100);
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(1120, 370);
  ctx.lineTo(1205, 322);
  ctx.lineTo(1290, 370);
  ctx.closePath();
  ctx.fill();
  // Stalls left and right, framing the fight.
  drawStall(ctx, 12, 400, 190, 130, '#ef4444', 'WARUNG BU SRI');
  drawStall(ctx, 1078, 396, 190, 134, '#22c55e', 'ES TEH JUMBO');
  // Gerobak carts at the edges.
  drawCart(ctx, 250, 520, '#dc2626', 'BAKSO');
  drawCart(ctx, 1030, 520, '#0d9488', 'SIOMAY');
  // Ground: sunny cobblestones.
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  g.addColorStop(0, ARENA.groundTop);
  g.addColorStop(1, ARENA.groundBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = 'rgba(120,53,15,0.25)';
  for (let r = 0; r < 3; r += 1) {
    for (let i = 0; i < 16; i += 1) {
      ctx.fillRect(i * 82 + (r % 2) * 40, GROUND_Y + 14 + r * 36, 76, 4);
    }
  }
  // Crowd behind the fighters, bouncing with the excitement.
  for (const c of arena.crowd) {
    const bounce = Math.abs(Math.sin(arena.time * c.speed + c.phase)) * (4 + arena.excitement * 16);
    const y = c.baseY - bounce;
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.arc(c.x, y - c.h + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    if (c.hat) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(c.x - 11, y - c.h + 2, 22, 5);
    }
    ctx.fillStyle = c.shirt;
    ctx.beginPath();
    ctx.roundRect(c.x - 12, y - c.h + 24, 24, c.h - 20, 6);
    ctx.fill();
    // Arms up when excited.
    ctx.strokeStyle = c.skin;
    ctx.lineWidth = 5;
    const armUp = arena.excitement > 0.35;
    ctx.beginPath();
    ctx.moveTo(c.x - 11, y - c.h + 30);
    ctx.lineTo(c.x - 20, armUp ? y - c.h + 2 : y - c.h + 34);
    ctx.moveTo(c.x + 11, y - c.h + 30);
    ctx.lineTo(c.x + 20, armUp ? y - c.h + 2 : y - c.h + 34);
    ctx.stroke();
  }
  drawBunting(ctx, arena.time);
}
