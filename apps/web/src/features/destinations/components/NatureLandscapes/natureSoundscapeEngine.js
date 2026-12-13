/**
 * NatureSoundscapeEngine — 4-Channel Interactive Web Audio Forest & Stream Studio
 * Channels:
 *  - water   : Layered rushing cascade + smooth low stone rumble
 *  - birds   : Gentle organic pentatonic tropical forest bird calls
 *  - wind    : Slow sweeping mountain valley breeze
 *  - foliage : Soft rustling canopy leaves
 *
 * Includes real-time AnalyserNode waveform telemetry (`getWaveformData`).
 * Strictly OFF by default — initialized ONLY upon explicit user gesture.
 * Complete resource cleanup on stop/destroy.
 */

export function createNatureSoundscapeEngine(initialLevels = {}) {
  let ctx = null;
  let masterGain = null;
  let analyser = null;
  let waveformBuf = null;
  let running = false;
  let birdTimer = null;

  const levels = {
    water: initialLevels.water ?? 0.78,
    birds: initialLevels.birds ?? 0.52,
    wind: initialLevels.wind ?? 0.44,
    foliage: initialLevels.foliage ?? 0.58,
  };

  const channelGains = {};
  const activeNodes = [];

  const createNoiseBuffer = (audioCtx, seconds, color) => {
    const size = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let prev = 0;
    for (let i = 0; i < size; i += 1) {
      const white = Math.random() * 2 - 1;
      if (color === 'pink') {
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.02) * 1.4;
      } else if (color === 'brown') {
        prev = (prev + 0.02 * white) / 1.02;
        data[i] = prev * 3.2;
      } else {
        data[i] = white * 0.45;
      }
    }
    return buffer;
  };

  const scheduleBirdCall = () => {
    if (!running || !ctx || !channelGains.birds) return;
    const delayMs = 1500 + Math.random() * 3400;
    birdTimer = window.setTimeout(() => {
      if (!running || !ctx || !channelGains.birds) return;
      if (levels.birds > 0.02) {
        try {
          const now = ctx.currentTime;
          const notes = [1760, 1975.5, 2217.5, 2637, 2960];
          const baseFreq = notes[Math.floor(Math.random() * notes.length)];
          const chirps = Math.random() > 0.45 ? 2 : 3;

          for (let c = 0; c < chirps; c += 1) {
            const t0 = now + c * (0.12 + Math.random() * 0.08);
            const dur = 0.09 + Math.random() * 0.08;
            const osc = ctx.createOscillator();
            const env = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq * (0.94 + Math.random() * 0.1), t0);
            osc.frequency.exponentialRampToValueAtTime(
              baseFreq * (1.12 + Math.random() * 0.14),
              t0 + dur * 0.55
            );
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.98, t0 + dur);

            env.gain.setValueAtTime(0.0001, t0);
            env.gain.linearRampToValueAtTime(0.055, t0 + dur * 0.25);
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

            osc.connect(env);
            env.connect(channelGains.birds);
            osc.start(t0);
            osc.stop(t0 + dur + 0.02);
          }
        } catch {
          // Ignore transient scheduling error
        }
      }
      scheduleBirdCall();
    }, delayMs);
  };

  const ensureGraph = () => {
    if (ctx) return true;
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      waveformBuf = new Uint8Array(analyser.frequencyBinCount);

      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      const pinkBuf = createNoiseBuffer(ctx, 3, 'pink');
      const brownBuf = createNoiseBuffer(ctx, 3, 'brown');

      // 1. WATER — cascading stream + low boulder flow
      const waterGain = ctx.createGain();
      waterGain.gain.value = levels.water * 0.14;
      waterGain.connect(masterGain);
      channelGains.water = waterGain;

      const waterSrc = ctx.createBufferSource();
      waterSrc.buffer = pinkBuf;
      waterSrc.loop = true;
      const waterBand = ctx.createBiquadFilter();
      waterBand.type = 'bandpass';
      waterBand.frequency.value = 1150;
      waterBand.Q.value = 0.62;
      waterSrc.connect(waterBand);
      waterBand.connect(waterGain);
      waterSrc.start();
      activeNodes.push(waterSrc);

      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = brownBuf;
      rumbleSrc.loop = true;
      const rumbleLow = ctx.createBiquadFilter();
      rumbleLow.type = 'lowpass';
      rumbleLow.frequency.value = 340;
      rumbleSrc.connect(rumbleLow);
      rumbleLow.connect(waterGain);
      rumbleSrc.start();
      activeNodes.push(rumbleSrc);

      // 2. BIRDS — bus for organic scheduled chirps
      const birdsGain = ctx.createGain();
      birdsGain.gain.value = levels.birds * 0.85;
      birdsGain.connect(masterGain);
      channelGains.birds = birdsGain;

      // 3. WIND — slow sweeping mountain ridge breeze
      const windGain = ctx.createGain();
      windGain.gain.value = levels.wind * 0.11;
      windGain.connect(masterGain);
      channelGains.wind = windGain;

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = pinkBuf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 440;
      windFilter.Q.value = 2.2;
      const windLfo = ctx.createOscillator();
      windLfo.frequency.value = 0.12;
      const windLfoDepth = ctx.createGain();
      windLfoDepth.gain.value = 180;
      windLfo.connect(windLfoDepth);
      windLfoDepth.connect(windFilter.frequency);
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windSrc.start();
      windLfo.start();
      activeNodes.push(windSrc, windLfo);

      // 4. FOLIAGE — airy high-band swaying leaves
      const foliageGain = ctx.createGain();
      foliageGain.gain.value = levels.foliage * 0.085;
      foliageGain.connect(masterGain);
      channelGains.foliage = foliageGain;

      const foliageSrc = ctx.createBufferSource();
      foliageSrc.buffer = pinkBuf;
      foliageSrc.loop = true;
      const foliageFilter = ctx.createBiquadFilter();
      foliageFilter.type = 'highpass';
      foliageFilter.frequency.value = 2400;
      const folLfo = ctx.createOscillator();
      folLfo.frequency.value = 0.28;
      const folLfoDepth = ctx.createGain();
      folLfoDepth.gain.value = 520;
      folLfo.connect(folLfoDepth);
      folLfoDepth.connect(foliageFilter.frequency);
      foliageSrc.connect(foliageFilter);
      foliageFilter.connect(foliageGain);
      foliageSrc.start();
      folLfo.start();
      activeNodes.push(foliageSrc, folLfo);

      return true;
    } catch {
      return false;
    }
  };

  return {
    start() {
      if (!ensureGraph()) return false;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      running = true;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.95, now, 0.35);
      if (birdTimer) window.clearTimeout(birdTimer);
      scheduleBirdCall();
      return true;
    },
    stop() {
      running = false;
      if (birdTimer) {
        window.clearTimeout(birdTimer);
        birdTimer = null;
      }
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.22);
    },
    setChannelLevel(channelId, value) {
      const clamped = Math.max(0, Math.min(1, Number(value) || 0));
      levels[channelId] = clamped;
      if (!ctx || !channelGains[channelId]) return;
      const mult =
        channelId === 'water'
          ? 0.14
          : channelId === 'birds'
          ? 0.85
          : channelId === 'wind'
          ? 0.11
          : 0.085;
      channelGains[channelId].gain.setTargetAtTime(clamped * mult, ctx.currentTime, 0.12);
    },
    getWaveformData() {
      if (!running || !analyser || !waveformBuf) return null;
      analyser.getByteTimeDomainData(waveformBuf);
      return waveformBuf;
    },
    destroy() {
      running = false;
      if (birdTimer) {
        window.clearTimeout(birdTimer);
        birdTimer = null;
      }
      activeNodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // Ignore already stopped nodes
        }
      });
      activeNodes.length = 0;
      try {
        ctx?.close();
      } catch {
        // Ignore close error
      }
      ctx = null;
      masterGain = null;
      analyser = null;
      waveformBuf = null;
    },
  };
}
