// Bakso Brawl — shared constants, fighter definitions and move data.
// One job: every number the fight runs on lives here, so tuning is one file.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2300;
export const ROUND_TIME = 60;
export const WIN_ROUNDS = 2;

// P1 moves with A/D/W/S + F/G/H; P2 with arrows + K/L/;  (see input.js).
export const MOVES = {
  jab: { startup: 0.07, active: 0.08, recover: 0.14, range: 68, damage: 6, knockback: 130, hitstop: 0.06, height: 108 },
  kick: { startup: 0.12, active: 0.10, recover: 0.22, range: 94, damage: 10, knockback: 280, hitstop: 0.09, height: 84 },
  special: { startup: 0.16, active: 0.05, recover: 0.30, range: 0, damage: 12, knockback: 200, hitstop: 0.08, height: 100 },
};

export const FIGHTERS = {
  bakso: {
    id: 'bakso',
    name: 'BANG BAKSO',
    short: 'BAKSO',
    tagline: 'Raja Kuah Kaldu',
    height: 152,
    width: 72,
    walkSpeed: 265,
    jumpSpeed: 880,
    shirt: '#f8fafc',
    apron: '#e63946',
    apronDark: '#b91c1c',
    pants: '#1e3a5f',
    skin: '#e8b07f',
    skinDark: '#c98d5f',
    hat: '#ffffff',
    accent: '#ffd166',
    // Bakso hits a touch harder; his kick reaches further.
    jabDamage: 6,
    kickDamage: 10,
    specialDamage: 12,
    projectile: { speed: 540, radius: 15, color: '#c98d5f', dark: '#8d5a2b', label: 'BAKSO!' },
  },
  siomay: {
    id: 'siomay',
    name: 'MANG SIOMAY',
    short: 'SIOMAY',
    tagline: 'Kukus Paling Cepat',
    height: 134,
    width: 78,
    walkSpeed: 305,
    jumpSpeed: 920,
    shirt: '#fde047',
    apron: '#0f766e',
    apronDark: '#115e59',
    pants: '#3f3f46',
    skin: '#d9a066',
    skinDark: '#b57e46',
    hat: '#dc2626',
    accent: '#a7f3d0',
    // Siomay is quicker on his feet and his jab comes out faster.
    jabDamage: 5,
    kickDamage: 9,
    specialDamage: 11,
    projectile: { speed: 590, radius: 13, color: '#fde68a', dark: '#b45309', label: 'SIOMAY!' },
  },
};

export const ARENA = {
  skyTop: '#7dd3fc',
  skyBottom: '#fef9c3',
  sunX: 1080,
  sunY: 92,
  groundTop: '#f59e0b',
  groundBottom: '#d97706',
  stallColors: ['#ef4444', '#f97316', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'],
};
