/**
 * NatureAmbientAudio — Optional subtle Web Audio soundscape per Da Nang element.
 * - Strictly OFF by default.
 * - Initialized ONLY upon explicit user gesture.
 * - Smooth gain/filter crossfade between elements, instant cleanup on unmount/mute.
 */

const ELEMENT_PROFILES = Object.freeze({
  ocean: { type: 'lowpass', freq: 420, q: 0.9, lfoRate: 0.14, lfoDepth: 220, gain: 0.095 },
  forest: { type: 'bandpass', freq: 920, q: 1.1, lfoRate: 0.22, lfoDepth: 260, gain: 0.055 },
  mountains: { type: 'bandpass', freq: 560, q: 1.8, lfoRate: 0.11, lfoDepth: 240, gain: 0.065 },
  stone: { type: 'lowpass', freq: 240, q: 2.2, lfoRate: 0.08, lfoDepth: 55, gain: 0.06 },
  rivers: { type: 'bandpass', freq: 720, q: 0.85, lfoRate: 0.3, lfoDepth: 110, gain: 0.075 },
  waterfalls: { type: 'bandpass', freq: 1180, q: 0.65, lfoRate: 0.26, lfoDepth: 140, gain: 0.07 },
});

export function createNatureAmbientController() {
  let ctx = null;
  let masterGain = null;
  let filter = null;
  let lfo = null;
  let lfoGain = null;
  let source = null;
  let running = false;

  const ensureContext = () => {
    if (ctx) return true;
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      ctx = new AudioCtx();
      // Create 3-second soft pink-tinted noise buffer
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.018) * 1.45;
      }

      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;

      lfoGain = ctx.createGain();
      lfoGain.gain.value = 180;

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      source.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      source.start();
      lfo.start();
      return true;
    } catch {
      return false;
    }
  };

  const applyProfile = (elementId) => {
    if (!ctx || !filter || !lfo || !lfoGain || !masterGain) return;
    const p = ELEMENT_PROFILES[elementId] || ELEMENT_PROFILES.ocean;
    const now = ctx.currentTime;
    filter.type = p.type;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setTargetAtTime(p.freq, now, 0.45);
    filter.Q.setTargetAtTime(p.q, now, 0.35);
    lfo.frequency.setTargetAtTime(p.lfoRate, now, 0.45);
    lfoGain.gain.setTargetAtTime(p.lfoDepth, now, 0.45);
    if (running) {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(p.gain, now, 0.4);
    }
  };

  return {
    start(elementId) {
      if (!ensureContext()) return false;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      running = true;
      applyProfile(elementId);
      return true;
    },
    setElement(elementId) {
      if (!running) return;
      applyProfile(elementId);
    },
    stop() {
      running = false;
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
    },
    destroy() {
      running = false;
      try {
        source?.stop();
        lfo?.stop();
        ctx?.close();
      } catch {
        // Ignore cleanup errors
      }
      ctx = null;
      source = null;
      lfo = null;
      filter = null;
      masterGain = null;
    },
  };
}
