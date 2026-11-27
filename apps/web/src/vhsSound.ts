let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

/**
 * 3-stage motorized 1986 slot-in VCR cassette loading sound:
 * flap micro-latch -> DC servo motor pull -> heavy die-cast carriage drop clunk.
 */
export function playCassetteInsertSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Stage 1: Flap latch click
  const latch = ctx.createOscillator();
  latch.type = 'square';
  latch.frequency.setValueAtTime(240, now);
  latch.frequency.exponentialRampToValueAtTime(75, now + 0.06);
  const g1 = ctx.createGain();
  g1.gain.setValueAtTime(0.09, now);
  g1.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  latch.connect(g1).connect(ctx.destination);
  latch.start(now);
  latch.stop(now + 0.075);

  // Stage 2: DC loading servo motor whine
  const servo = ctx.createOscillator();
  servo.type = 'sawtooth';
  servo.frequency.setValueAtTime(310, now + 0.06);
  servo.frequency.linearRampToValueAtTime(275, now + 0.34);
  const servoFilter = ctx.createBiquadFilter();
  servoFilter.type = 'lowpass';
  servoFilter.frequency.value = 900;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.035, now + 0.06);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
  servo.connect(servoFilter).connect(g2).connect(ctx.destination);
  servo.start(now + 0.06);
  servo.stop(now + 0.37);

  // Stage 3: Heavy carriage drop clunk onto spindle hubs
  const clunk = ctx.createOscillator();
  clunk.type = 'triangle';
  clunk.frequency.setValueAtTime(135, now + 0.35);
  clunk.frequency.exponentialRampToValueAtTime(38, now + 0.52);
  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0.18, now + 0.35);
  g3.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
  clunk.connect(g3).connect(ctx.destination);
  clunk.start(now + 0.35);
  clunk.stop(now + 0.55);
}

/**
 * High-speed magnetic tape reel rewind / fast-forward turbine whir.
 */
export function playTapeWhirSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const len = Math.floor(ctx.sampleRate * 0.42);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    ch[i] = (Math.random() * 2 - 1) * 0.65;
  }

  const src = ctx.createBufferSource();
  src.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(850, now);
  filter.frequency.exponentialRampToValueAtTime(2600, now + 0.28);
  filter.frequency.exponentialRampToValueAtTime(1150, now + 0.41);
  filter.Q.value = 5.5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.085, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now);
}

/**
 * Heavy tactile piano-key solenoid click.
 */
export function playPianoKeyClick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(115, now + 0.045);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

/**
 * Precision optical rotary encoder tick when spinning the aluminum Jog dial.
 */
export function playJogDetentTick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1180, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.018);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.022);
}
