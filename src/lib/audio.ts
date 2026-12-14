const MUTE_KEY = 'ho_so_dem_sfx_muted_v1';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

function playFilteredNoise(
  duration: number,
  filterFreq: number,
  filterType: BiquadFilterType,
  gainPeak: number,
  q = 1.2,
): void {
  if (loadMuted()) return;
  const ctx = getContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
  filter.Q.value = q;

  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  noise.start(now);
  noise.stop(now + duration);
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  slideToFreq?: number,
): void {
  if (loadMuted()) return;
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + delay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideToFreq) {
    osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Crisp paper sheet turn */
export function playPaperFlip(): void {
  playFilteredNoise(0.16, 1650, 'bandpass', 0.09, 0.9);
}

/** Corkboard thumbtack pin */
export function playPin(): void {
  playTone(170, 0.09, 'triangle', 0.12, 0, 75);
  playFilteredNoise(0.04, 2400, 'highpass', 0.05);
}

/** Subtle chime when bookmarking a clue */
export function playClue(): void {
  playTone(587.33, 0.18, 'sine', 0.07);
  playTone(880, 0.24, 'sine', 0.05, 0.05);
}

/** Card flip whoosh */
export function playCardFlip(): void {
  playFilteredNoise(0.14, 900, 'bandpass', 0.06, 0.7);
}

/** Dramatic chord when finding a logical contradiction */
export function playStringMatch(): void {
  playTone(220, 0.55, 'triangle', 0.09, 0);
  playTone(329.63, 0.5, 'sine', 0.08, 0.06);
  playTone(440, 0.65, 'sine', 0.07, 0.12);
}

/** Soft muted pluck for non-contradicting speculative string */
export function playStringMiss(): void {
  playTone(196, 0.16, 'sine', 0.06, 0, 140);
}

/** Heavy rubber stamp impact when closing a case */
export function playStamp(success: boolean): void {
  playTone(115, 0.18, 'triangle', 0.18, 0, 46);
  playFilteredNoise(0.12, 600, 'lowpass', 0.12);
  if (success) {
    playTone(293.66, 0.6, 'sine', 0.07, 0.14);
    playTone(440, 0.75, 'sine', 0.06, 0.22);
    playTone(587.33, 0.9, 'sine', 0.05, 0.3);
  } else {
    playTone(164.81, 0.45, 'sawtooth', 0.04, 0.14, 146.83);
  }
}
