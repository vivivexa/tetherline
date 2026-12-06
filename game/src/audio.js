// Runtime WebAudio cues: no audio files, just short synthesized
// blips for the scan, the reveal, the discovery and the refit.
let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  } catch {
    context = null;
  }
  return context;
}

function tone(freq, seconds, type = 'sine', gainValue = 0.05, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

export function playScan() {
  tone(620, 0.35, 'sine', 0.04, 1240);
}

export function playReveal() {
  tone(880, 0.12, 'triangle', 0.05);
  setTimeout(() => tone(1320, 0.16, 'triangle', 0.045), 70);
}

export function playDiscovery() {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => tone(freq, 0.22, 'triangle', 0.05), i * 85);
  });
}

export function playRefit() {
  tone(392, 0.14, 'square', 0.03);
  setTimeout(() => tone(587, 0.2, 'square', 0.03), 90);
}

export function playHeat() {
  tone(180, 0.25, 'sawtooth', 0.035, 120);
}

export function playTetherCreak() {
  tone(96, 0.18, 'triangle', 0.03, 72);
}

export function playAlarm() {
  tone(740, 0.14, 'square', 0.04);
}
