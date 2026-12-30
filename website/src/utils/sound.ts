/**
 * UnfoldIt Tactile Sound & Refreshing Ambient Soundscape (Web Audio API).
 * Zero external assets, instant latency, soft looping Fmaj9 breathing pad +
 * gentle breeze shimmer + drifting pentatonic chime droplets + louder,
 * richer tactile clicks, paper folds, tab pings, and chimes.
 */

const STORAGE_KEY = 'unfoldit_sound_enabled';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastHoverTs = 0;
let lastCardScrollTs = 0;
let lastSectionScrollTs = 0;

// Ambient soundscape nodes
let ambientAllowed = true;
let ambientRunning = false;
let ambientMaster: GainNode | null = null;
let ambientTimer: number | null = null;
let ambientNodes: AudioNode[] = [];

export function setAmbientAllowed(allowed: boolean): void {
  ambientAllowed = allowed;
  if (!allowed) {
    stopAmbient();
  } else if (enabled && audioCtx && audioCtx.state === 'running') {
    startAmbient();
  }
}

function readEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

let enabled = typeof window !== 'undefined' ? readEnabled() : true;

export function isSoundEnabled(): boolean {
  return enabled;
}

export function setSoundEnabled(next: boolean): void {
  enabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  if (next) {
    unlockAudio();
    if (ambientAllowed) startAmbient();
    playToggle(true);
  } else {
    stopAmbient();
  }
}

function getCtx(autoResume = true): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
    // Auto-start ambient the instant the browser transitions AudioContext to 'running'
    audioCtx.addEventListener('statechange', () => {
      if (audioCtx?.state === 'running' && enabled && ambientAllowed && !ambientRunning) {
        startAmbient();
      }
    });
  }
  if (autoResume && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 2.0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2 + white * 0.14) * 1.15;
  }
  noiseBuffer = buf;
  return buf;
}

/** Peaceful pentatonic chimes (F major 9 / D minor 9 palette) */
const CHIME_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

function triggerAmbientChime(ctx: AudioContext, dest: AudioNode): void {
  if (!enabled || !ambientRunning || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const freq = CHIME_FREQS[Math.floor(Math.random() * CHIME_FREQS.length)] ?? 659.25;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.13, t + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);

  const shimmer = ctx.createOscillator();
  const sGain = ctx.createGain();
  shimmer.type = 'sine';
  shimmer.frequency.setValueAtTime(freq * 2, t);
  sGain.gain.setValueAtTime(0.0001, t);
  sGain.gain.linearRampToValueAtTime(0.04, t + 0.05);
  sGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

  osc.connect(gain);
  shimmer.connect(sGain);
  gain.connect(dest);
  sGain.connect(dest);

  osc.start(t);
  shimmer.start(t);
  osc.stop(t + 3.5);
  shimmer.stop(t + 2.3);
}

function scheduleNextChime(): void {
  if (!ambientRunning || !enabled) return;
  const delay = 2100 + Math.random() * 2800;
  ambientTimer = window.setTimeout(() => {
    if (!ambientRunning || !enabled || !audioCtx || !ambientMaster) return;
    triggerAmbientChime(audioCtx, ambientMaster);
    scheduleNextChime();
  }, delay);
}

/** Starts the warm, refreshing Fmaj9 ambient soundscape smoothly (Hero only) */
export function startAmbient(): void {
  if (!enabled || !ambientAllowed || ambientRunning) return;
  const ctx = getCtx();
  if (!ctx) return;

  ambientRunning = true;
  const t = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t);
  master.gain.linearRampToValueAtTime(1.0, t + 1.4);
  master.connect(ctx.destination);
  ambientMaster = master;

  const created: AudioNode[] = [master];

  // Warm breathing Fmaj9 pad chord (F3, C4, E4, G4, A4)
  const padFreqs = [174.61, 261.63, 329.63, 392.0, 440.0];
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(760, t);
  padFilter.Q.setValueAtTime(0.6, t);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.08, t);
  lfoGain.gain.setValueAtTime(260, t);
  lfo.connect(lfoGain);
  lfoGain.connect(padFilter.frequency);
  lfo.start(t);
  created.push(padFilter, lfo, lfoGain);

  const padOut = ctx.createGain();
  padOut.gain.setValueAtTime(0.075, t);
  padFilter.connect(padOut);
  padOut.connect(master);
  created.push(padOut);

  padFreqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, t);
    osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, t);
    const vGain = ctx.createGain();
    vGain.gain.setValueAtTime(idx === 0 ? 0.95 : 0.42, t);
    osc.connect(vGain);
    vGain.connect(padFilter);
    osc.start(t);
    created.push(osc, vGain);
  });

  // Soft looping breeze shimmer
  const breeze = ctx.createBufferSource();
  breeze.buffer = getNoise(ctx);
  breeze.loop = true;

  const bFilter = ctx.createBiquadFilter();
  bFilter.type = 'bandpass';
  bFilter.frequency.setValueAtTime(780, t);
  bFilter.Q.setValueAtTime(0.55, t);

  const bGain = ctx.createGain();
  bGain.gain.setValueAtTime(0.044, t);

  const bLfo = ctx.createOscillator();
  const bLfoGain = ctx.createGain();
  bLfo.type = 'sine';
  bLfo.frequency.setValueAtTime(0.11, t);
  bLfoGain.gain.setValueAtTime(0.022, t);
  bLfo.connect(bLfoGain);
  bLfoGain.connect(bGain.gain);

  breeze.connect(bFilter);
  bFilter.connect(bGain);
  bGain.connect(master);
  breeze.start(t);
  bLfo.start(t);
  created.push(breeze, bFilter, bGain, bLfo, bLfoGain);

  ambientNodes = created;

  ambientTimer = window.setTimeout(() => {
    if (ambientRunning && audioCtx && ambientMaster) {
      triggerAmbientChime(audioCtx, ambientMaster);
      scheduleNextChime();
    }
  }, 600);
}

export function stopAmbient(): void {
  ambientRunning = false;
  if (ambientTimer !== null) {
    window.clearTimeout(ambientTimer);
    ambientTimer = null;
  }
  const master = ambientMaster;
  const ctx = audioCtx;
  const nodes = ambientNodes;
  ambientMaster = null;
  ambientNodes = [];

  if (master && ctx) {
    const t = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0.0001, t + 0.45);
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
            (n as OscillatorNode).stop();
          }
          n.disconnect();
        } catch {
          // ignore
        }
      });
    }, 520);
  }
}

export function unlockAudio(): void {
  if (!enabled) return;
  const ctx = getCtx(false);
  if (!ctx) return;
  if (ctx.state === 'running') {
    if (ambientAllowed && !ambientRunning) startAmbient();
    return;
  }
  if (ctx.state === 'suspended') {
    ctx.resume()
      .then(() => {
        if (enabled && ambientAllowed && !ambientRunning) startAmbient();
      })
      .catch(() => {});
  }
}

/** Crisp tactile click (boosted & rich) */
export function playClick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(680, t);
  osc.frequency.exponentialRampToValueAtTime(175, t + 0.046);
  gain.gain.setValueAtTime(0.38, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.058);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.058);
}

/** Soft audible hover tick (rate-limited) */
export function playHover(): void {
  const now = performance.now();
  if (now - lastHoverTs < 65) return;
  lastHoverTs = now;

  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1120, t);
  osc.frequency.exponentialRampToValueAtTime(720, t + 0.025);
  gain.gain.setValueAtTime(0.11, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.032);
}

/** Warm filtered paper-fold swoosh (boosted) */
export function playPaperFold(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.1, t);
  filter.frequency.setValueAtTime(1750, t);
  filter.frequency.exponentialRampToValueAtTime(460, t + 0.17);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(0.42, t + 0.024);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.21);
}

/** Warm editorial tab marimba ping (boosted) */
export function playTab(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(560, t);
  osc.frequency.exponentialRampToValueAtTime(340, t + 0.075);
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.1);
}

/** Refreshing two-note chime for checking/unchecking items */
export function playToggle(on: boolean): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const notes = on ? [523.25, 783.99] : [440, 329.63];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = t + i * 0.048;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.26, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}

/** Soft upward unfold when opening a screenshot / zoomed feature card */
export function playOpen(): void {
  playPaperFold();
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(310, t);
  osc.frequency.exponentialRampToValueAtTime(587.33, t + 0.11);
  gain.gain.setValueAtTime(0.24, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.18);
}

/** Soft downward tuck when closing a modal / lightbox */
export function playClose(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(460, t);
  osc.frequency.exponentialRampToValueAtTime(210, t + 0.095);
  gain.gain.setValueAtTime(0.26, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.13);
}

/** Warm refreshing chord when navigating between pages */
export function playPage(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const t = ctx.currentTime;

  [349.23, 523.25, 659.25].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = t + i * 0.032;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.17, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.36);
  });
}

/** Tactile cardstock slide + soft tap when a stacking card locks in during scroll */
export function playCardStep(): void {
  const now = performance.now();
  if (now - lastCardScrollTs < 240) return;
  lastCardScrollTs = now;

  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;

  // Soft cardstock brush
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.3, t);
  filter.frequency.setValueAtTime(1350, t);
  filter.frequency.exponentialRampToValueAtTime(620, t + 0.09);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.001, t);
  nGain.gain.linearRampToValueAtTime(0.52, t + 0.015);
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);

  src.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.14);

  // Crisp low detent tap
  const osc = ctx.createOscillator();
  const oGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, t);
  osc.frequency.exponentialRampToValueAtTime(105, t + 0.055);
  oGain.gain.setValueAtTime(0.38, t);
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

  osc.connect(oGain);
  oGain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.065);
}

/** Gentle airy harmonic sweep when crossing into a new page section */
export function playSectionPass(): void {
  const now = performance.now();
  if (now - lastSectionScrollTs < 420) return;
  lastSectionScrollTs = now;

  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(261.63, t);
  osc.frequency.exponentialRampToValueAtTime(392.0, t + 0.18);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.22, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.26);
}
