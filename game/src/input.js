// Bakso Brawl — keyboard input for two players on one keyboard, plus the
// menu keys. Tracks held keys and just-pressed edges (consumed by the game
// loop each tick, so a tap never fires twice).
const BINDINGS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyK', kick: 'KeyL', special: 'Semicolon' },
};

const GAME_KEYS = new Set([
  ...Object.values(BINDINGS.p1),
  ...Object.values(BINDINGS.p2),
  'Enter', 'Space', 'KeyR', 'KeyP', 'KeyM', 'Escape',
]);

const held = new Set();
const pressed = new Set();

export function initInput(onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (!gestured) {
      gestured = true;
      if (onFirstGesture) onFirstGesture();
    }
  };
  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (e.repeat) return;
    gesture();
    held.add(e.code);
    pressed.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());
  window.addEventListener('mousedown', gesture);
}

export function isHeld(code) {
  return held.has(code);
}

export function wasPressed(code) {
  return pressed.has(code);
}

// Call once per tick after the game has read the edges.
export function endTick() {
  pressed.clear();
}

export function axis(player) {
  const b = BINDINGS[player];
  let x = 0;
  if (held.has(b.left)) x -= 1;
  if (held.has(b.right)) x += 1;
  return x;
}

export function actionPressed(player, action) {
  return pressed.has(BINDINGS[player][action]);
}

export function actionHeld(player, action) {
  return held.has(BINDINGS[player][action]);
}

export function menuPressed() {
  return pressed.has('Enter') || pressed.has('Space');
}
