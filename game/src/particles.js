// Bakso Brawl — hit sparks, confetti, floating score text and screen shake.
// Pure presentation: nothing here changes the fight, it only sells it.
import { mulberry32 } from './random.js';

export class Particles {
  constructor() {
    this.list = [];
    this.texts = [];
    this.shake = 0;
  }

  spark(x, y, color, count = 14) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const sp = 120 + Math.random() * 320;
      this.list.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0.28 + Math.random() * 0.2, t: 0,
        size: 3 + Math.random() * 5, color,
      });
    }
  }

  ring(x, y, color) {
    this.list.push({ kind: 'ring', x, y, life: 0.3, t: 0, size: 10, color });
  }

  confetti(x, y, count = 40) {
    const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#fde047'];
    for (let i = 0; i < count; i += 1) {
      this.list.push({
        kind: 'confetti', x: x + (Math.random() - 0.5) * 260, y: y + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 220,
        life: 1.2 + Math.random() * 0.9, t: 0,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 12,
      });
    }
  }

  puff(x, y) {
    for (let i = 0; i < 8; i += 1) {
      this.list.push({
        kind: 'puff', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 40,
        life: 0.4, t: 0, size: 8 + Math.random() * 8, color: '#fef3c7',
      });
    }
  }

  floatText(x, y, text, color = '#ffffff', size = 26) {
    this.texts.push({ x, y, text, color, size, life: 0.9, t: 0 });
  }

  addShake(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 26);
    for (const p of this.list) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark' || p.kind === 'confetti') p.vy += 520 * dt;
      if (p.kind === 'confetti') p.rot += p.vr * dt;
      if (p.kind === 'ring') p.size += 620 * dt;
    }
    this.list = this.list.filter((p) => p.t < p.life);
    for (const t of this.texts) {
      t.t += dt;
      t.y -= 46 * dt;
    }
    this.texts = this.texts.filter((t) => t.t < t.life);
  }

  shakeOffset(rng) {
    if (this.shake <= 0) return { x: 0, y: 0 };
    const s = this.shake;
    return { x: (rng() - 0.5) * s * 2, y: (rng() - 0.5) * s * 2 };
  }

  draw(ctx) {
    for (const p of this.list) {
      const a = 1 - p.t / p.life;
      if (p.kind === 'spark') {
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      } else if (p.kind === 'ring') {
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else if (p.kind === 'puff') {
        ctx.globalAlpha = a * 0.55;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 + p.t * 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const t of this.texts) {
      const a = 1 - t.t / t.life;
      ctx.globalAlpha = a;
      ctx.font = `900 ${t.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#451a03';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}

export function burstConfetti(particles) {
  const rng = mulberry32(7);
  for (let i = 0; i < 3; i += 1) {
    particles.confetti(320 + rng() * 640, 180 + rng() * 120, 36);
  }
}
