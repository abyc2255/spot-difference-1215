// Twin Lanterns — synthesised sound, no audio files. A soft pluck for a
// find, a low thud for a miss, a little harp run when a scene is cleared.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.05, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  } catch (e) { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  found(streak) {
    const base = 660 + Math.min(streak, 6) * 60;
    tone(base, 0.16, 'triangle', 0.06);
    tone(base * 1.5, 0.22, 'triangle', 0.05, 0.07);
  },
  miss() { tone(150, 0.22, 'sawtooth', 0.035); },
  hint() { tone(1180, 0.3, 'sine', 0.04); tone(1560, 0.34, 'sine', 0.03, 0.1); },
  clear() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.055, i * 0.11)); },
  tick() { tone(980, 0.06, 'square', 0.018); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, 0.34, 'triangle', 0.05, i * 0.16)); },
};
