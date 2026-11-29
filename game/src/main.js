// Bakso Brawl — the game loop and the match state machine: menu -> intro ->
// fight -> roundEnd -> (next round | matchEnd). Owns the timer, hit tests,
// projectiles, hitstop and the round/win rules; fighters.js owns one fighter.
import { ARENA, FIGHTERS, GROUND_Y, H, MOVES, ROUND_TIME, W, WIN_ROUNDS } from './config.js';
import { mulberry32 } from './random.js';
import { Fighter, boxesOverlap } from './fighters.js';
import { Particles } from './particles.js';
import { buildArena, drawArena, updateArena } from './arena.js';
import { drawGame, drawMenu } from './render.js';
import { stageShot } from './shots.js';
import { actionHeld, actionPressed, axis, endTick, initInput, isHeld, menuPressed, wasPressed } from './input.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shotName = params.get('shot');
const rng = mulberry32(seed);

const game = {
  rng,
  time: 0,
  phase: 'menu', // menu | intro | fight | roundEnd | matchEnd | paused
  phaseT: 0,
  round: 1,
  timeLeft: ROUND_TIME,
  p1: new Fighter(FIGHTERS.bakso, 430, 1),
  p2: new Fighter(FIGHTERS.siomay, 850, -1),
  projectiles: [],
  particles: new Particles(),
  arena: buildArena(seed),
  drawArena,
  hitstop: 0,
  roundEndKind: 'ko',
  roundEndText: '',
  winner: null,
  excitementTarget: 0.15,
  pausedFrom: null,
  shotMode: Boolean(shotName),
};

game.p1.ghostHp = 100;
game.p2.ghostHp = 100;

export function spawnProjectile(f) {
  const pr = f.def.projectile;
  const y = f.y - 100;
  game.projectiles.push({
    x: f.x + f.facing * 50,
    y,
    vx: f.facing * pr.speed,
    dir: f.facing,
    radius: pr.radius,
    damage: f.def.specialDamage,
    color: pr.color,
    dark: pr.dark,
    label: pr.label,
    owner: f,
    life: 2.2,
  });
  sfx.special();
}
game.spawnProjectile = spawnProjectile;

function startMatch() {
  game.p1.wins = 0;
  game.p2.wins = 0;
  game.round = 1;
  startRound();
}

function startRound() {
  game.p1.reset(430, 1);
  game.p2.reset(850, -1);
  game.p1.ghostHp = 100;
  game.p2.ghostHp = 100;
  game.projectiles = [];
  game.timeLeft = ROUND_TIME;
  game.phase = 'intro';
  game.phaseT = 0;
  game.excitementTarget = 0.2;
  sfx.bell();
}

function endRound(kind, winner) {
  game.phase = 'roundEnd';
  game.phaseT = 0;
  game.roundEndKind = kind;
  if (winner) {
    winner.wins += 1;
    game.roundEndText = `${winner.name} MENANG RONDE ${game.round}!`;
    if (winner.wins >= WIN_ROUNDS) {
      game.winner = winner;
      winner.state = 'win';
    }
  } else {
    game.roundEndText = 'RONDE SERI — ULANGI!';
  }
  game.excitementTarget = 0.9;
  if (kind === 'ko') {
    sfx.ko();
    game.particles.addShake(10);
  }
  sfx.cheer();
}

function resolveHits(attacker, defender) {
  if (!attacker.attack || attacker.attack.hitDone) return;
  const box = attacker.attackBox();
  if (!box) return;
  if (boxesOverlap(box, defender.hurtbox())) {
    attacker.attack.hitDone = true;
    const move = MOVES[attacker.attack.kind];
    const dmg = attacker.attack.kind === 'jab' ? attacker.def.jabDamage : attacker.def.kickDamage;
    const blocked = defender.blocking && defender.onGround;
    const dealt = defender.takeHit(move, dmg, move.knockback, attacker.x);
    attacker.combo += 1;
    attacker.comboT = 1.2;
    const hx = defender.x - defender.facing * 30;
    const hy = defender.y - 110;
    game.particles.spark(hx, hy, blocked ? '#a7f3d0' : '#fde047', blocked ? 8 : 16);
    game.particles.ring(hx, hy, '#ffffff');
    game.particles.floatText(hx, hy - 30, blocked ? 'BLOK!' : `-${dealt}`, blocked ? '#a7f3d0' : '#fde047', 28);
    game.hitstop = blocked ? 0.03 : move.hitstop;
    game.particles.addShake(blocked ? 2 : 5);
    game.excitementTarget = 0.85;
    if (blocked) sfx.block();
    else sfx.hit();
    if (defender.hp <= 0) endRound('ko', attacker);
  }
}

function updateProjectiles(dt) {
  for (const pr of game.projectiles) {
    pr.x += pr.vx * dt;
    pr.life -= dt;
    const target = pr.owner === game.p1 ? game.p2 : game.p1;
    if (pr.life <= 0 || pr.x < 20 || pr.x > W - 20) {
      pr.dead = true;
      continue;
    }
    if (boxesOverlap(
      { x: pr.x - pr.radius, y: pr.y - pr.radius, w: pr.radius * 2, h: pr.radius * 2 },
      target.hurtbox(),
    )) {
      pr.dead = true;
      const blocked = target.blocking && target.onGround;
      const dealt = target.takeHit(MOVES.special, pr.damage, 200, pr.owner.x);
      game.particles.spark(pr.x, pr.y, '#fde047', 14);
      game.particles.floatText(pr.x, pr.y - 26, blocked ? 'BLOK!' : `-${dealt}`, '#fde047', 26);
      game.particles.addShake(4);
      if (blocked) sfx.block();
      else sfx.hit();
      if (target.hp <= 0) endRound('ko', pr.owner);
    }
  }
  game.projectiles = game.projectiles.filter((p) => !p.dead);
}

function clampToArena(f) {
  const minX = 70;
  const maxX = W - 70;
  f.x = Math.max(minX, Math.min(maxX, f.x));
}

function pushApart() {
  const { p1, p2 } = game;
  const overlap = (p1.width / 2 + p2.width / 2 + 4) - Math.abs(p1.x - p2.x);
  if (overlap > 0 && Math.abs(p1.y - p2.y) < 120) {
    const dir = p1.x < p2.x ? -1 : 1;
    p1.x += dir * overlap / 2;
    p2.x -= dir * overlap / 2;
    clampToArena(p1);
    clampToArena(p2);
    if (p1.x < p2.x) { p1.facing = 1; p2.facing = -1; }
    else { p1.facing = -1; p2.facing = 1; }
  } else if (p1.x < p2.x) { p1.facing = 1; p2.facing = -1; }
  else { p1.facing = -1; p2.facing = 1; }
}

function readFighterInput(player, f) {
  const ax = axis(player);
  const jump = actionPressed(player, 'jump');
  const block = actionHeld(player, 'block');
  let attack = null;
  if (actionPressed(player, 'jab')) attack = 'jab';
  else if (actionPressed(player, 'kick')) attack = 'kick';
  else if (actionPressed(player, 'special')) attack = 'special';
  if (attack && !f.busy && f.onGround) {
    const started = f.startAttack(attack);
    if (started && attack !== 'special') sfx.whiff();
  }
  return { ax, jump, block, attack };
}

function updateFight(dt) {
  const { p1, p2 } = game;
  // Hitstop freezes the fighters for a beat after a clean hit.
  if (game.hitstop > 0) {
    game.hitstop -= dt;
    game.particles.update(dt);
    return;
  }
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    const winner = p1.hp === p2.hp ? null : p1.hp > p2.hp ? p1 : p2;
    endRound('time', winner);
    return;
  }
  const in1 = readFighterInput('p1', p1);
  const in2 = readFighterInput('p2', p2);
  p1.update(dt, in1.ax, in1.jump, in1.block, null);
  p2.update(dt, in2.ax, in2.jump, in2.block, null);
  // Special spawn at the start of the active window.
  for (const f of [p1, p2]) {
    if (f.attack && f.attack.kind === 'special' && !f.attack.spawned) {
      const move = MOVES.special;
      if (f.attack.t >= move.startup) {
        f.attack.spawned = true;
        spawnProjectile(f);
      }
    }
  }
  pushApart();
  resolveHits(p1, p2);
  resolveHits(p2, p1);
  updateProjectiles(dt);
  // Ghost health bars drain toward the real value.
  for (const f of [p1, p2]) {
    if (f.ghostHp > f.hp) f.ghostHp = Math.max(f.hp, f.ghostHp - dt * 26);
    else f.ghostHp = f.hp;
  }
  game.particles.update(dt);
  updateArena(game.arena, dt, game.excitementTarget);
  game.excitementTarget = Math.max(0.15, game.excitementTarget - dt * 0.25);
}

function tick(dt) {
  game.time += dt;
  if (game.phase === 'menu') {
    game.p1.stateT += dt;
    game.p2.stateT += dt;
    game.particles.update(dt);
    updateArena(game.arena, dt, 0.2);
    if (menuPressed()) {
      ensureAudio();
      startMatch();
    }
  } else if (game.phase === 'intro') {
    game.phaseT += dt;
    game.particles.update(dt);
    updateArena(game.arena, dt, 0.3);
    if (game.phaseT >= 1.4) {
      game.phase = 'fight';
      game.phaseT = 0;
    }
  } else if (game.phase === 'fight') {
    updateFight(dt);
  } else if (game.phase === 'roundEnd') {
    game.phaseT += dt;
    game.particles.update(dt);
    updateArena(game.arena, dt, 0.7);
    if (game.phaseT >= 2.4) {
      if (game.winner) {
        game.phase = 'matchEnd';
        game.phaseT = 0;
        game.particles.confetti(640, 200, 50);
        sfx.win();
      } else if (game.roundEndKind === 'time' && !game.p1.wins && !game.p2.wins && game.p1.hp === game.p2.hp) {
        startRound();
      } else {
        game.round += 1;
        startRound();
      }
    }
  } else if (game.phase === 'matchEnd') {
    game.phaseT += dt;
    game.particles.update(dt);
    updateArena(game.arena, dt, 0.9);
    if (wasPressed('KeyR') || menuPressed()) startMatch();
  }
  // Global keys.
  if (wasPressed('KeyM')) {
    ensureAudio();
    toggleMute();
  }
  if (wasPressed('KeyP') || wasPressed('Escape')) {
    if (game.phase === 'fight') {
      game.pausedFrom = 'fight';
      game.phase = 'paused';
    } else if (game.phase === 'paused') {
      game.phase = game.pausedFrom || 'fight';
    }
  }
  endTick();
}

function render() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (game.phase === 'menu') drawMenu(ctx, game);
  else drawGame(ctx, game);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.shotMode || game.phase === 'menu') tick(dt);
  else {
    // Shot mode freezes a staged fight frame exactly: no tick, no particle
    // decay, no crowd drift — the screenshot is the staged frame.
  }
  render();
  requestAnimationFrame(loop);
}

initInput(() => ensureAudio());
canvas.addEventListener('mousedown', () => {
  ensureAudio();
  if (game.phase === 'menu') startMatch();
  else if (game.phase === 'matchEnd') startMatch();
});

// Deterministic screenshot scenes freeze the frame mid-action.
if (shotName) {
  stageShot(game, shotName);
  // Menu shots still idle-animate; fight shots stay exactly staged.
  if (shotName !== 'start') game.shotMode = true;
}

window.__bakso = {
  game,
  version: 'bakso-brawl-1.0',
  state() {
    return {
      phase: game.phase,
      round: game.round,
      timeLeft: Math.round(game.timeLeft * 10) / 10,
      p1: { hp: game.p1.hp, x: Math.round(game.p1.x), state: game.p1.state, wins: game.p1.wins, specials: game.p1.specials },
      p2: { hp: game.p2.hp, x: Math.round(game.p2.x), state: game.p2.state, wins: game.p2.wins, specials: game.p2.specials },
      projectiles: game.projectiles.length,
    };
  },
};

requestAnimationFrame(loop);
