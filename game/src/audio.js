// GOBBLE RUN — audio.js
// One job: every sound is a WebAudio synth tone. No audio files, no network.
// All sounds go through one lazy AudioContext so the page stays silent
// until the player first interacts (browser autoplay policy).

let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function setMuted(m) { muted = !!m; }

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowFreq) {
  if (muted) return;
  const c = ensureAudio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = 'lowpass';
  filt.frequency.value = lowFreq || 900;
  const gain = c.createGain();
  gain.gain.value = vol || 0.25;
  src.connect(filt).connect(gain).connect(c.destination);
  src.start();
}

export const sfx = {
  jump() { tone(320, 0.18, 'square', 0.12, 640); },
  land() { noiseBurst(0.07, 0.10, 500); },
  pickup() { tone(880, 0.10, 'sine', 0.16, 1320); },
  golden() { tone(660, 0.12, 'sine', 0.18, 990); tone(990, 0.14, 'sine', 0.18, 1480, 0.08); tone(1320, 0.2, 'sine', 0.16, 1760, 0.16); },
  chili() { tone(220, 0.12, 'sawtooth', 0.14, 880); tone(440, 0.16, 'sawtooth', 0.10, 1320, 0.08); },
  hit() { noiseBurst(0.22, 0.35, 700); tone(140, 0.25, 'sawtooth', 0.2, 55); },
  stumble() { tone(200, 0.12, 'square', 0.12, 120); },
  gobble() {
    // three-note gobble: low honk, higher honk, low honk
    tone(180, 0.11, 'sawtooth', 0.16, 120);
    tone(260, 0.11, 'sawtooth', 0.16, 180, 0.12);
    tone(170, 0.14, 'sawtooth', 0.16, 110, 0.24);
  },
  hide() { tone(520, 0.1, 'sine', 0.10, 780); tone(780, 0.12, 'sine', 0.10, 1040, 0.09); },
  spotted() { tone(980, 0.09, 'square', 0.14, 980); tone(980, 0.09, 'square', 0.14, 980, 0.12); },
  step() { noiseBurst(0.05, 0.07, 350); },
  click() { tone(700, 0.05, 'square', 0.08, 900); },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, f, i * 0.12));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.12, f * 0.94, i * 0.16));
  },
  stage() { tone(523, 0.1, 'triangle', 0.15); tone(784, 0.16, 'triangle', 0.15, 784, 0.1); },
};
