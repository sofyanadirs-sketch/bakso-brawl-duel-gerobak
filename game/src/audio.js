// Bakso Brawl — every sound is synthesized with WebAudio: no audio files, no
// network. Sounds start only after the player's first gesture (browser rule).
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol, filterFreq) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  jab() { noise(0.08, 0.5, 2400); tone(190, 0.09, 'sine', 0.5, 90); },
  kick() { noise(0.12, 0.65, 1500); tone(130, 0.14, 'sine', 0.7, 55); },
  block() { tone(1200, 0.05, 'square', 0.18, 900); noise(0.05, 0.25, 5000); },
  jump() { noise(0.16, 0.2, 900); },
  whiff() { noise(0.09, 0.22, 1800); },
  special() { tone(520, 0.16, 'square', 0.22, 980); noise(0.12, 0.3, 3000); },
  hit() { noise(0.1, 0.6, 2000); tone(160, 0.1, 'sine', 0.6, 70); },
  ko() { tone(392, 0.5, 'sawtooth', 0.35, 98); noise(0.4, 0.5, 900); },
  bell() { tone(1244, 0.5, 'sine', 0.4); tone(1866, 0.4, 'sine', 0.22); },
  cheer() { noise(0.7, 0.35, 2600); tone(660, 0.3, 'triangle', 0.12, 880); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.3), i * 120)); },
};
