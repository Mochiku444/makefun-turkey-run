// Sound: every effect and the music loop are synthesized with Web Audio — no audio
// files. The context is created lazily and resumed on the first user gesture; effects
// are panned with a StereoPannerNode toward the side of the field they happen on.

/** Note frequencies for the little folk loop and the jingles (Hz). */
const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, E5: 659.25, G5: 783.99 };
/** The music loop: a bouncy harvest melody over a root-fifth bass, 8 bars of 8ths. */
const MELODY = [NOTE.E4, NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.G4, NOTE.C5, NOTE.A4, NOTE.F4, NOTE.A4, NOTE.G4, NOTE.E4, NOTE.D4, NOTE.E4, NOTE.G4, 0];
const BASS = [NOTE.C4 / 2, NOTE.G4 / 2, NOTE.F4 / 2, NOTE.G4 / 2];
const STEP_SECONDS = 0.21;

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;
  let nextNoteTime = 0;
  let musicOn = false;

  /** Create (once) and resume the context; call from any user gesture. */
  function unlock() {
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  /** A destination panned toward pan (-1 left .. 1 right), or the plain master bus. */
  function bus(pan) {
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      panner.connect(master);
      return panner;
    }
    return master;
  }

  /** One oscillator blip with an envelope. */
  function tone(freq, seconds, type, volume, pan, slideTo, delay = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(bus(pan));
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  /** A short burst of filtered noise: whooshes, thuds, feather rustle. */
  function noise(seconds, volume, pan, freqFrom, freqTo, delay = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freqFrom, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqTo), t0 + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus(pan));
    source.start(t0);
  }

  /** Schedule the loop's notes a little ahead of time; called every animation frame. */
  function pumpMusic() {
    if (!ctx || muted || !musicOn) return;
    if (!nextNoteTime) nextNoteTime = ctx.currentTime + 0.06;
    while (nextNoteTime < ctx.currentTime + 0.18) {
      const delay = nextNoteTime - ctx.currentTime;
      const stepIndex = musicStep % MELODY.length;
      const note = MELODY[stepIndex];
      if (note) toneAt(note, delay);
      if (stepIndex % 4 === 0) toneAt(BASS[(stepIndex / 4) % BASS.length], delay, 'triangle', 0.5);
      musicStep += 1;
      nextNoteTime += STEP_SECONDS;
    }
  }

  function toneAt(freq, delay, type = 'square', volume = 0.32) {
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + STEP_SECONDS * 0.95);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + STEP_SECONDS);
  }

  return {
    unlock,
    get muted() { return muted; },
    setMuted(value) {
      muted = value;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.02);
    },
    /** Start or stop the music loop (title and play). */
    setMusic(on) {
      musicOn = on;
      if (!on) nextNoteTime = 0;
    },
    /** Per-frame: keep the music scheduled. */
    update() { pumpMusic(); },
    jump() { tone(420, 0.16, 'square', 0.20, 0, 880); },
    flap() { tone(620, 0.14, 'square', 0.16, 0, 990); noise(0.12, 0.10, 0, 1800, 700); },
    duck() { noise(0.10, 0.08, 0, 900, 300); },
    corn(pan) { tone(880, 0.09, 'square', 0.16, pan); tone(1318, 0.12, 'square', 0.14, pan, 0, 0.07); },
    golden(pan) { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.14, 'triangle', 0.18, pan, 0, i * 0.06)); },
    knife(pan) { noise(0.22, 0.20, pan, 3200, 500); },
    hit(pan) { noise(0.25, 0.30, pan, 700, 120); tone(160, 0.25, 'sawtooth', 0.22, pan, 60); },
    stumble() { tone(300, 0.18, 'square', 0.14, 0, 140); },
    spotted() { tone(196, 0.12, 'sawtooth', 0.20, -0.4); tone(196, 0.12, 'sawtooth', 0.20, -0.4, 0, 0.14); },
    splash() { noise(0.3, 0.16, 0, 500, 150); },
    caught() { [523, 440, 349, 262].forEach((f, i) => tone(f, 0.22, 'sawtooth', 0.18, 0, 0, i * 0.16)); },
    escaped() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.20, 0, 0, i * 0.11)); },
    click() { tone(700, 0.06, 'square', 0.12, 0); },
    /** A fork appears: a two-note question, left then right. */
    fork() { tone(392, 0.14, 'triangle', 0.20, -0.3); tone(523, 0.16, 'triangle', 0.20, 0.3, 0, 0.13); },
    /** A side is chosen: a short, committed blip in the chosen side's ear. */
    choose(pan) { tone(659, 0.10, 'square', 0.16, pan); tone(880, 0.14, 'square', 0.16, pan, 0, 0.08); },
    /** Pie eaten mid-run: a contented little arpeggio. */
    pie(pan) { [784, 988, 1175].forEach((f, i) => tone(f, 0.12, 'triangle', 0.17, pan, 0, i * 0.07)); },
  };
}
