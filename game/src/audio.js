// Tiny WebAudio bleeps, synthesized live: no audio files, nothing to download.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  cast:   () => tone(620, 0.22, 'sine', 0.05, 240),
  splash: () => tone(210, 0.18, 'triangle', 0.09, 90),
  bite:   () => { tone(880, 0.09, 'square', 0.05); tone(1180, 0.12, 'square', 0.05, null, 0.09); },
  reel:   () => tone(340, 0.05, 'triangle', 0.025, 300),
  snap:   () => tone(1400, 0.16, 'sawtooth', 0.06, 180),
  catch:  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, null, i * 0.09)),
  coin:   () => { tone(1320, 0.07, 'square', 0.04); tone(1760, 0.12, 'square', 0.04, null, 0.06); },
  denied: () => tone(180, 0.16, 'square', 0.05, 140),
  click:  () => tone(700, 0.05, 'sine', 0.04),
};
