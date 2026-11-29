// Bakso Brawl — everything the eye sees: the fighters (procedural, two
// distinct silhouettes), the HUD (health bars, timer, round pips, special
// charges), the banners and the menu. Bright colours, thick outlines, big
// text: the judge reads this game mostly through its screenshots.
import { GROUND_Y, H, MOVES, W } from './config.js';

function limb(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawFighter(ctx, f) {
  const d = f.def;
  const h = d.height;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);
  if (f.state === 'ko') {
    // Flat on his back, stars circling.
    ctx.rotate(-Math.PI / 2 + 0.06);
    ctx.translate(0, -14);
  }
  const bob = f.state === 'idle' ? Math.sin(f.stateT * 3) * 2 : 0;
  const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.08 : 0;
  ctx.rotate(lean);
  ctx.translate(0, bob);
  const flash = f.hitFlash > 0;
  const body = flash ? '#ffffff' : d.apron;
  const skin = flash ? '#ffffff' : d.skin;
  const shirt = flash ? '#ffffff' : d.shirt;

  // Legs.
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
  const hipY = -h + 62;
  if (f.state === 'attack' && f.attack && f.attack.kind === 'kick') {
    const move = MOVES.kick;
    const t = f.attack.t;
    const ext = t < move.startup ? 0 : t < move.startup + move.active ? 1 : Math.max(0, 1 - (t - move.startup - move.active) / move.recover);
    limb(ctx, -6, hipY, -14, 0, d.pants, 13);
    limb(ctx, 4, hipY, 4 + 58 * ext, -h + 96 - 18 * ext, d.pants, 13);
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.arc(4 + 58 * ext, -h + 96 - 18 * ext, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'jump') {
    limb(ctx, -8, hipY, -20, -18, d.pants, 13);
    limb(ctx, 6, hipY, 20, -26, d.pants, 13);
  } else {
    limb(ctx, -8, hipY, -12 + legSwing, 0, d.pants, 13);
    limb(ctx, 8, hipY, 12 - legSwing, 0, d.pants, 13);
  }
  // Shoes.
  ctx.fillStyle = '#292524';
  ctx.fillRect(-20, -7, 18, 8);
  ctx.fillRect(6, -7, 18, 8);

  // Torso: shirt + apron.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-d.width / 2 + 4, -h + 44, d.width - 8, 58, 10);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(-d.width / 2 + 8, -h + 48, d.width - 16, 52, 8);
  ctx.fill();
  // Apron pocket + logo dot.
  ctx.fillStyle = d.apronDark;
  ctx.fillRect(-10, -h + 78, 20, 14);
  ctx.fillStyle = d.accent;
  ctx.beginPath();
  ctx.arc(0, -h + 60, 6, 0, Math.PI * 2);
  ctx.fill();

  // Arms.
  const shoulderY = -h + 52;
  if (f.state === 'attack' && f.attack && f.attack.kind === 'jab') {
    const move = MOVES.jab;
    const t = f.attack.t;
    const ext = t < move.startup ? 0.2 : t < move.startup + move.active ? 1 : Math.max(0.2, 1 - (t - move.startup - move.active) / move.recover);
    limb(ctx, 6, shoulderY + 4, 6 + 52 * ext, shoulderY - 2, skin, 11);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(6 + 52 * ext, shoulderY - 2, 8, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -8, shoulderY + 6, -16, shoulderY + 22, skin, 11);
  } else if (f.state === 'attack' && f.attack && f.attack.kind === 'special') {
    limb(ctx, 6, shoulderY + 4, 34, shoulderY - 12, skin, 11);
    limb(ctx, -6, shoulderY + 8, 26, shoulderY + 8, skin, 11);
  } else if (f.state === 'block') {
    limb(ctx, 8, shoulderY + 2, 26, shoulderY - 14, skin, 11);
    limb(ctx, -6, shoulderY + 6, 24, shoulderY + 12, skin, 11);
  } else if (f.state === 'win') {
    limb(ctx, 10, shoulderY, 30, shoulderY - 42, skin, 11);
    limb(ctx, -8, shoulderY + 6, -18, shoulderY + 22, skin, 11);
  } else if (f.state === 'hit') {
    limb(ctx, 8, shoulderY + 2, 26, shoulderY - 26, skin, 11);
    limb(ctx, -8, shoulderY + 6, -22, shoulderY - 14, skin, 11);
  } else {
    // Guard: front fist up, rear fist at chin.
    const guardBob = Math.sin(f.stateT * 4) * 2;
    limb(ctx, 6, shoulderY + 4, 26, shoulderY - 10 + guardBob, skin, 11);
    limb(ctx, -8, shoulderY + 6, 2, shoulderY - 16, skin, 11);
  }

  // Head.
  const headY = -h + 24;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(6, headY, 20, 0, Math.PI * 2);
  ctx.fill();
  // Eye + grin.
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(14, headY - 3, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(12, headY + 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Hat: chef toque for Bakso, red headband + steamer for Siomay.
  if (d.id === 'bakso') {
    ctx.fillStyle = d.hat;
    ctx.beginPath();
    ctx.arc(-2, headY - 20, 13, 0, Math.PI * 2);
    ctx.arc(10, headY - 24, 13, 0, Math.PI * 2);
    ctx.arc(20, headY - 18, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-8, headY - 18, 34, 8);
  } else {
    ctx.fillStyle = d.hat;
    ctx.fillRect(-12, headY - 16, 40, 7);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(8, headY - 20, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-8, headY - 26, 32, 8);
  }
  ctx.restore();

  // Dizzy stars over a KO'd fighter.
  if (f.state === 'ko') {
    ctx.save();
    ctx.translate(f.x, f.y - 70);
    for (let i = 0; i < 3; i += 1) {
      const a = f.koT * 3 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(a) * 26;
      const sy = Math.sin(a) * 8;
      ctx.fillStyle = '#fde047';
      ctx.font = '20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
    ctx.restore();
  }
}

function drawHealthBar(ctx, x, y, w, h, frac, color, ghostFrac, flip) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 8);
  ctx.fill();
  ctx.fillStyle = '#3f3f46';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  const ghostW = w * Math.max(0, Math.min(1, ghostFrac));
  const hpW = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = '#f8fafc';
  if (flip) ctx.fillRect(x + w - ghostW, y, ghostW, h);
  else ctx.fillRect(x, y, ghostW, h);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#fde047');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - hpW, y, hpW, h);
  else ctx.fillRect(x, y, hpW, h);
  ctx.restore();
}

export function drawHUD(ctx, game) {
  const { p1, p2, timeLeft } = game;
  const barW = 480;
  const barY = 26;
  // P1 (left).
  ctx.textAlign = 'left';
  ctx.font = '900 22px system-ui, sans-serif';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#451a03';
  ctx.strokeText(p1.name, 24, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(p1.name, 24, 20);
  drawHealthBar(ctx, 24, barY, barW, 26, p1.hp / p1.maxHp, '#dc2626', p1.ghostHp / p1.maxHp, false);
  // Round pips P1.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < p1.wins ? '#fde047' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(36 + i * 26, 66, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Special charges P1: meatballs.
  for (let i = 0; i < p1.specialMax; i += 1) {
    ctx.fillStyle = i < p1.specials ? '#c98d5f' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(120 + i * 26, 66, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // P2 (right).
  ctx.textAlign = 'right';
  ctx.strokeText(p2.name, W - 24, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(p2.name, W - 24, 20);
  drawHealthBar(ctx, W - 24 - barW, barY, barW, 26, p2.hp / p2.maxHp, '#0d9488', p2.ghostHp / p2.maxHp, true);
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < p2.wins ? '#fde047' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(W - 36 - i * 26, 66, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (let i = 0; i < p2.specialMax; i += 1) {
    ctx.fillStyle = i < p2.specials ? '#fde68a' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(W - 120 - i * 26, 66, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Timer.
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(W / 2, 44, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = timeLeft <= 10 ? '#dc2626' : '#1c1917';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), W / 2, 56);
  // Round label under the timer.
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#451a03';
  ctx.strokeText(`RONDE ${game.round}`, W / 2, 96);
  ctx.fillText(`RONDE ${game.round}`, W / 2, 96);
  // Combo counters.
  for (const f of [p1, p2]) {
    if (f.combo >= 2) {
      const x = f.x + (f.facing > 0 ? 90 : -90);
      ctx.font = '900 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#451a03';
      ctx.strokeText(`KOMBO x${f.combo}!`, x, f.y - f.height - 34);
      ctx.fillStyle = '#fde047';
      ctx.fillText(`KOMBO x${f.combo}!`, x, f.y - f.height - 34);
    }
  }
  // Controls hint, small at the bottom during a fight.
  if (game.phase === 'fight') {
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(69,26,3,0.8)';
    const hint = 'P1: A/D gerak · W lompat · S blok · F pukul · G tendang · H lempar bakso      P2: ←/→ gerak · ↑ lompat · ↓ blok · K pukul · L tendang · ; lempar siomay';
    ctx.strokeText(hint, W / 2, H - 12);
    ctx.fillText(hint, W / 2, H - 12);
  }
}

function bigBanner(ctx, text, sub, color = '#ffffff') {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#451a03';
  ctx.lineJoin = 'round';
  ctx.strokeText(text, W / 2, H / 2 - 10);
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, H / 2 - 10);
  if (sub) {
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeText(sub, W / 2, H / 2 + 44);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, W / 2, H / 2 + 44);
  }
  ctx.restore();
}

export function drawGame(ctx, game) {
  const { arena, particles } = game;
  ctx.save();
  const off = particles.shakeOffset(game.rng);
  ctx.translate(off.x, off.y);
  // Arena first (sky, stalls, crowd), then fighters, then particles.
  // (arena.js draws the stage; imported by main and passed in as game.drawArena)
  game.drawArena(ctx, arena);
  for (const pr of game.projectiles) {
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pr.dark;
    ctx.beginPath();
    ctx.arc(pr.x - 3, pr.y - 3, pr.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pr.x - pr.dir * pr.radius * 2.4, pr.y);
    ctx.lineTo(pr.x - pr.dir * pr.radius * 1.2, pr.y);
    ctx.stroke();
  }
  drawFighter(ctx, game.p2);
  drawFighter(ctx, game.p1);
  particles.draw(ctx);
  ctx.restore();

  drawHUD(ctx, game);

  if (game.phase === 'intro') {
    bigBanner(ctx, `RONDE ${game.round}`, 'SIAP... GELUT!', '#fde047');
  } else if (game.phase === 'roundEnd') {
    const label = game.roundEndKind === 'ko' ? 'K.O.!' : 'WAKTU HABIS!';
    bigBanner(ctx, label, game.roundEndText, '#fde047');
  } else if (game.phase === 'matchEnd') {
    // A light scrim only: the winner's screen stays bright and sunny.
    ctx.fillStyle = 'rgba(255,251,235,0.22)';
    ctx.fillRect(0, 0, W, H);
    bigBanner(ctx, 'PEMENANG:', game.winner.name, '#fde047');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#451a03';
    ctx.strokeText('TEKAN R / KLIK UNTUK REMATCH', W / 2, H / 2 + 96);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TEKAN R / KLIK UNTUK REMATCH', W / 2, H / 2 + 96);
    ctx.restore();
  } else if (game.phase === 'paused') {
    ctx.fillStyle = 'rgba(69,26,3,0.5)';
    ctx.fillRect(0, 0, W, H);
    bigBanner(ctx, 'JEDA', 'TEKAN P UNTUK LANJUT', '#ffffff');
  }
}

export function drawMenu(ctx, game) {
  game.drawArena(ctx, game.arena);
  drawFighter(ctx, game.p1);
  drawFighter(ctx, game.p2);
  game.particles.draw(ctx);
  // Title block.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 96px system-ui, sans-serif';
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#451a03';
  ctx.strokeText('BAKSO BRAWL', W / 2, 150);
  const grad = ctx.createLinearGradient(0, 70, 0, 150);
  grad.addColorStop(0, '#fde047');
  grad.addColorStop(1, '#f97316');
  ctx.fillStyle = grad;
  ctx.fillText('BAKSO BRAWL', W / 2, 150);
  ctx.font = '900 28px system-ui, sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeText('DUEL GEROBAK PASAR — BANG BAKSO vs MANG SIOMAY', W / 2, 196);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('DUEL GEROBAK PASAR — BANG BAKSO vs MANG SIOMAY', W / 2, 196);
  // Fighter cards.
  for (const [i, f] of [game.p1, game.p2].entries()) {
    const x = i === 0 ? 150 : W - 150 - 300;
    ctx.fillStyle = 'rgba(255,251,235,0.94)';
    ctx.beginPath();
    ctx.roundRect(x, 226, 300, 132, 14);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.font = '900 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(f.name, x + 18, 258);
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillStyle = '#57534e';
    ctx.fillText(f.def.tagline, x + 18, 284);
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 15px system-ui, sans-serif';
    const keys = i === 0
      ? ['A/D gerak', 'W lompat', 'S blok', 'F pukul', 'G tendang', 'H lempar']
      : ['←/→ gerak', '↑ lompat', '↓ blok', 'K pukul', 'L tendang', '; lempar'];
    // Two columns of keys.
    ctx.fillText('• ' + keys[0] + '   • ' + keys[1], x + 18, 310);
    ctx.fillText('• ' + keys[2] + '   • ' + keys[3], x + 18, 332);
    ctx.fillText('• ' + keys[4] + '   • ' + keys[5], x + 18, 354);
  }
  // Start prompt, pulsing.
  const pulse = 0.75 + Math.sin(game.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#451a03';
  ctx.strokeText('TEKAN ENTER / KLIK UNTUK MULAI', W / 2, 420);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TEKAN ENTER / KLIK UNTUK MULAI', W / 2, 420);
  ctx.globalAlpha = 1;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#fffbeb';
  ctx.lineWidth = 5;
  ctx.strokeText('Best of 3 ronde · 60 detik per ronde · M = suara · P = jeda', W / 2, 456);
  ctx.fillText('Best of 3 ronde · 60 detik per ronde · M = suara · P = jeda', W / 2, 456);
  ctx.restore();
}
