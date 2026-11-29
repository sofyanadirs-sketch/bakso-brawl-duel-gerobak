// Bakso Brawl — scripted screenshot scenes behind ?shot=...&seed=.... Each
// scene sets the fight to a fixed, real state (menu, mid-fight, a special
// flying, the winner's screen) so the same seed always gives the same frame.
import { MOVES } from './config.js';

export function stageShot(game, name) {
  const { p1, p2 } = game;
  if (name === 'play') {
    game.phase = 'fight';
    game.round = 2;
    game.timeLeft = 47;
    p1.reset(560, 1);
    p2.reset(690, -1);
    p1.hp = 82;
    p2.hp = 64;
    p1.ghostHp = 82;
    p2.ghostHp = 64;
    p1.wins = 1;
    p2.wins = 0;
    // P1 mid-kick, connecting: a spark burst on P2's chest, combo x2.
    p1.startAttack('kick');
    p1.attack.t = MOVES.kick.startup + 0.02;
    p2.state = 'hit';
    p2.stateT = 0.05;
    p2.hitFlash = 0;
    p1.combo = 2;
    p1.comboT = 1.0;
    game.particles.spark(665, 480, '#fde047', 18);
    game.particles.ring(665, 480, '#ffffff');
    game.particles.floatText(665, 440, '-10', '#fde047', 30);
    game.arena.excitement = 0.8;
    return '';
  }
  if (name === 'play2') {
    game.phase = 'fight';
    game.round = 1;
    game.timeLeft = 33;
    p1.reset(820, -1);
    p2.reset(420, 1);
    p1.hp = 58;
    p2.hp = 71;
    p1.ghostHp = 58;
    p2.ghostHp = 71;
    p1.wins = 0;
    p2.wins = 0;
    // P2 just threw a siomay; P1 blocks it. Projectile mid-air, sparks.
    p2.startAttack('special');
    p2.attack.t = MOVES.special.startup + 0.02;
    p2.attack.spawned = true;
    p2.specials = 2;
    game.spawnProjectile(p2);
    // Park the siomay mid-flight, big and readable between the fighters.
    const pr = game.projectiles[game.projectiles.length - 1];
    if (pr) {
      pr.x = 620;
      pr.y = 492;
    }
    p1.state = 'block';
    p1.blocking = true;
    game.particles.spark(640, 500, '#a7f3d0', 10);
    game.arena.excitement = 0.6;
    return '';
  }
  if (name === 'end') {
    game.phase = 'matchEnd';
    game.round = 3;
    game.timeLeft = 12;
    p1.reset(520, 1);
    p2.reset(760, -1);
    p1.hp = 34;
    p2.hp = 0;
    p1.ghostHp = 34;
    p2.ghostHp = 0;
    p1.wins = 2;
    p2.wins = 1;
    p1.state = 'win';
    p2.state = 'ko';
    p2.koT = 1.2;
    game.winner = p1;
    game.particles.confetti(640, 200, 50);
    game.particles.confetti(400, 260, 30);
    game.particles.confetti(880, 260, 30);
    game.arena.excitement = 1;
    return '';
  }
  // start (default): the menu, fighters posed at their corners.
  game.phase = 'menu';
  p1.reset(430, 1);
  p2.reset(850, -1);
  game.arena.excitement = 0.2;
  return '';
}
