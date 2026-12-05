// Aurora Drift — sound: everything is synthesized with WebAudio, no audio files.
// A soft hum for thrust, a ticking scan, a chime for a discovery, a thud for damage.

export function createAudio() {
  const audio = { ctx: null, muted: false, hum: null };
  return audio;
}

function ensureContext(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return audio.ctx;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  audio.ctx = new Ctx();
  return audio.ctx;
}

function blip(audio, frequency, duration, type, gainValue, slideTo = null) {
  if (audio.muted) return;
  const ctx = ensureContext(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function soundScanTick(audio) {
  blip(audio, 880, 0.05, 'square', 0.03);
}

export function soundDiscovery(audio) {
  blip(audio, 523, 0.16, 'sine', 0.12);
  setTimeout(() => blip(audio, 659, 0.16, 'sine', 0.12), 110);
  setTimeout(() => blip(audio, 784, 0.3, 'sine', 0.14), 220);
}

export function soundDamage(audio) {
  blip(audio, 120, 0.25, 'sawtooth', 0.16, 55);
}

export function soundRefuel(audio) {
  blip(audio, 330, 0.12, 'sine', 0.06, 660);
}

export function soundVictory(audio) {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(audio, f, 0.4, 'triangle', 0.12), i * 140));
}

export function soundClick(audio) {
  blip(audio, 660, 0.06, 'sine', 0.07);
}

/** Start the low engine hum while thrusting; stop it when the burn ends. */
export function setThrustHum(audio, on) {
  const ctx = ensureContext(audio);
  if (!ctx || audio.muted) return;
  if (on && !audio.hum) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 52;
    gain.gain.value = 0.028;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    audio.hum = { osc, gain };
  } else if (!on && audio.hum) {
    try { audio.hum.osc.stop(); } catch { /* already stopped */ }
    audio.hum = null;
  }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.muted && audio.hum) {
    try { audio.hum.osc.stop(); } catch { /* already stopped */ }
    audio.hum = null;
  }
  return audio.muted;
}
