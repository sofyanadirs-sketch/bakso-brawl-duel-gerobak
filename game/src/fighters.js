// Bakso Brawl — one fighter: movement, the move state machine, hitboxes and
// damage. The game loop (main.js) owns rounds and the timer; this file owns
// what a single fighter can do and how hard it hits.
import { GRAVITY, GROUND_Y, MOVES } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.maxHp = 100;
    this.state = 'idle'; // idle | walk | jump | block | attack | hit | ko | win
    this.stateT = 0;
    this.attack = null; // { kind, t, hitDone, spawned }
    this.blocking = false;
    this.onGround = true;
    this.wins = 0;
    this.combo = 0;
    this.comboT = 0;
    this.specials = 3;
    this.specialMax = 3;
    this.specialTimer = 0;
    this.walkPhase = 0;
    this.hitFlash = 0;
    this.koT = 0;
    this.name = def.name;
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko' || this.state === 'win';
  }

  get height() {
    return this.def.height;
  }

  get width() {
    return this.def.width;
  }

  // The body box the opponent's attacks test against.
  hurtbox() {
    const h = this.state === 'ko' ? 46 : this.height;
    return { x: this.x - this.width / 2, y: this.y - h, w: this.width, h };
  }

  // The striking box while an attack is in its active window, or null.
  attackBox() {
    if (!this.attack) return null;
    const move = MOVES[this.attack.kind];
    if (this.attack.kind === 'special') return null;
    if (this.attack.t < move.startup || this.attack.t > move.startup + move.active) return null;
    const reach = move.range;
    const y = this.y - move.height;
    const h = this.state === 'jump' ? 60 : 46;
    return {
      x: this.facing > 0 ? this.x + this.width / 2 - 6 : this.x - this.width / 2 + 6 - reach,
      y,
      w: reach,
      h,
    };
  }

  startAttack(kind) {
    if (this.busy || !this.onGround) return false;
    if (kind === 'special' && this.specials <= 0) return false;
    this.attack = { kind, t: 0, hitDone: false, spawned: false };
    this.state = 'attack';
    this.stateT = 0;
    if (kind === 'special') this.specials -= 1;
    return true;
  }

  takeHit(move, damage, knockback, fromX) {
    if (this.state === 'ko') return 0;
    if (this.blocking && this.onGround) {
      this.vx = (this.x < fromX ? -1 : 1) * 90;
      this.hitFlash = 0.08;
      return 1;
    }
    this.hp = Math.max(0, this.hp - damage);
    this.vx = (this.x < fromX ? -1 : 1) * knockback;
    this.hitFlash = 0.14;
    this.state = 'hit';
    this.stateT = 0;
    this.attack = null;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.koT = 0;
    }
    return damage;
  }

  update(dt, moveAxis, wantJump, wantBlock, wantAttack) {
    this.stateT += dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;
    }
    // Special charges trickle back, one every 5 seconds.
    if (this.specials < this.specialMax) {
      this.specialTimer += dt;
      if (this.specialTimer >= 5) {
        this.specialTimer = 0;
        this.specials += 1;
      }
    }
    if (this.state === 'ko') {
      this.koT += dt;
      this.vx *= 0.9;
      this.x += this.vx * dt;
      return;
    }
    if (this.state === 'win') return;

    // Attack timeline: startup -> active -> recover, then back to idle.
    if (this.state === 'attack' && this.attack) {
      const move = MOVES[this.attack.kind];
      this.attack.t += dt;
      if (this.attack.t >= move.startup + move.active + move.recover) {
        this.attack = null;
        this.state = 'idle';
        this.stateT = 0;
      }
      this.vx *= 0.86;
      this.x += this.vx * dt;
      this.applyGravity(dt);
      return;
    }

    if (this.state === 'hit') {
      if (this.stateT >= 0.28) {
        this.state = 'idle';
        this.stateT = 0;
      }
      this.x += this.vx * dt;
      this.vx *= 0.88;
      this.applyGravity(dt);
      return;
    }

    // Free to act.
    this.blocking = wantBlock && this.onGround;
    if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
    } else if (!this.onGround) {
      this.state = 'jump';
    } else if (moveAxis !== 0) {
      this.state = 'walk';
      this.walkPhase += dt * 11;
      this.vx = moveAxis * this.def.walkSpeed;
      this.facing = moveAxis > 0 ? 1 : -1;
    } else {
      this.state = 'idle';
      this.vx = 0;
    }

    if (wantJump && this.onGround && !this.blocking) {
      this.vy = -this.def.jumpSpeed;
      this.onGround = false;
      this.state = 'jump';
    }
    if (wantAttack && !this.blocking) this.startAttack(wantAttack);

    this.x += this.vx * dt;
    this.applyGravity(dt);
  }

  applyGravity(dt) {
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateT = 0;
        }
      }
    }
  }

  reset(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.blocking = false;
    this.onGround = true;
    this.combo = 0;
    this.comboT = 0;
    this.specials = this.specialMax;
    this.specialTimer = 0;
    this.hitFlash = 0;
    this.koT = 0;
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
