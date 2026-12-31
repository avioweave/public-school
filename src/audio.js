// Playback: pre-rendered clips joined with the Web Audio API, an optional
// procedural radio-static effect, and the browser's own speech voices as a
// second option.

export function staticPlan(level, durationS, rng = Math.random) {
  // Decide where crackles and dropouts land. Pure, so it can be tested.
  const crackles = [];
  const dropouts = [];
  if (level > 0) {
    const nCrackle = Math.round(durationS * (2 + level * 14));
    for (let i = 0; i < nCrackle; i++) crackles.push({ t: rng() * durationS, gain: 0.2 + rng() * 0.8 * level });
    const nDrop = level < 0.35 ? 0 : Math.round(durationS * level * 0.8);
    for (let i = 0; i < nDrop; i++) {
      dropouts.push({ t: 0.15 + rng() * Math.max(0.1, durationS - 0.3), len: 0.03 + rng() * 0.07 * level, depth: 0.5 + level * 0.45 });
    }
  }
  return { crackles, dropouts, noise: level * 0.32, squelch: level > 0 ? 0.25 + level * 0.25 : 0 };
}

export function pickFormat(canPlayType) {
  try {
    if (canPlayType && canPlayType('audio/ogg; codecs="opus"')) return 'ogg';
  } catch { /* ignore */ }
  return 'mp3';
}

export class ClipPlayer {
  constructor({ base = './audio/', fetchImpl = (...a) => fetch(...a), AudioContextImpl } = {}) {
    this.base = base;
    this.fetch = fetchImpl;
    this.AC = AudioContextImpl || globalThis.AudioContext || globalThis.webkitAudioContext;
    this.manifest = null;
    this.buffers = new Map();
    this.ctx = null;
    this.format = 'ogg';
    this.playing = null;
    this.log = [];
  }

  async load() {
    const res = await this.fetch(this.base + 'manifest.json');
    if (!res.ok) throw new Error('Could not load the voice list');
    this.manifest = await res.json();
    const probe = typeof document !== 'undefined' ? document.createElement('audio') : null;
    this.format = pickFormat(probe ? probe.canPlayType.bind(probe) : null);
    return this.manifest;
  }

  context() {
    if (!this.ctx) this.ctx = new this.AC();
    if (this.ctx.state === 'suspended' && this.ctx.resume) this.ctx.resume();
    return this.ctx;
  }

  async buffer(voice, speed, token) {
    const key = `${voice}/${speed}/${token}`;
    if (this.buffers.has(key)) return this.buffers.get(key);
    const clip = this.manifest.clips[key];
    if (!clip) throw new Error(`No clip for ${key}`);
    const p = (async () => {
      const res = await this.fetch(this.base + clip[this.format].file);
      const data = await res.arrayBuffer();
      return await this.context().decodeAudioData(data);
    })();
    this.buffers.set(key, p);
    p.catch(() => this.buffers.delete(key));
    return p;
  }

  preload(voice, speed, tokens) {
    return Promise.all(tokens.map((t) => this.buffer(voice, speed, t).catch(() => null)));
  }

  stop() {
    if (this.playing) {
      for (const n of this.playing.nodes) { try { n.stop(); } catch { /* already stopped */ } }
      this.playing = null;
    }
  }

  /**
   * play(tokens, {voice, speed, gapMs, staticLevel}) -> Promise resolving
   * when playback ends. Words are joined with short gaps; static and the
   * radio band filter apply when staticLevel > 0.
   */
  async play(tokens, { voice, speed = 'normal', gapMs = 200, staticLevel = 0, rng = Math.random } = {}) {
    this.stop();
    const ctx = this.context();
    const buffers = await Promise.all(tokens.map((t) => this.buffer(voice, speed, t)));
    const start = ctx.currentTime + 0.08;
    const lead = staticLevel > 0 ? 0.18 : 0;
    let t = start + lead;
    const times = [];
    buffers.forEach((b, i) => {
      times.push(t);
      t += b.duration + (i < buffers.length - 1 ? gapMs / 1000 * (0.8 + rng() * 0.4) : 0);
    });
    const voiceEnd = t;
    const total = voiceEnd - start;
    const plan = staticPlan(staticLevel, total, rng);
    const nodes = [];

    const voiceBus = ctx.createGain();
    let out = voiceBus;
    if (staticLevel > 0) {
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300; hp.Q.value = 0.7;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = 0.7;
      const drive = ctx.createWaveShaper(); drive.curve = softClip(1 + staticLevel * 4); drive.oversample = '2x';
      voiceBus.connect(hp); hp.connect(lp); lp.connect(drive);
      out = drive;
      // Dropouts: brief dips in the voice.
      for (const d of plan.dropouts) {
        const at = start + d.t;
        voiceBus.gain.setValueAtTime(1, at);
        voiceBus.gain.linearRampToValueAtTime(1 - d.depth, at + 0.01);
        voiceBus.gain.setValueAtTime(1 - d.depth, at + d.len);
        voiceBus.gain.linearRampToValueAtTime(1, at + d.len + 0.015);
      }
    }
    const master = ctx.createGain();
    master.gain.value = 0.9;
    out.connect(master);
    master.connect(ctx.destination);

    buffers.forEach((b, i) => {
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.connect(voiceBus);
      src.start(times[i]);
      nodes.push(src);
    });

    let end = voiceEnd;
    if (staticLevel > 0) {
      const tail = plan.squelch;
      end = voiceEnd + tail;
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer(ctx, end - start + 0.1, rng);
      const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 1500; band.Q.value = 0.5;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0, start);
      ng.gain.linearRampToValueAtTime(plan.noise * 1.6, start + 0.02);   // key-up burst
      ng.gain.linearRampToValueAtTime(plan.noise, start + lead);
      ng.gain.setValueAtTime(plan.noise, voiceEnd);
      ng.gain.linearRampToValueAtTime(plan.noise * 2.2, voiceEnd + 0.03); // squelch tail
      ng.gain.exponentialRampToValueAtTime(0.0001, end);
      noise.connect(band); band.connect(ng); ng.connect(master);
      noise.start(start);
      noise.stop(end + 0.05);
      nodes.push(noise);
      // Crackle: short clicks of unfiltered noise.
      const click = noiseBuffer(ctx, 0.012, rng);
      for (const c of plan.crackles) {
        const s = ctx.createBufferSource();
        s.buffer = click;
        const g = ctx.createGain(); g.gain.value = c.gain * 0.5;
        s.connect(g); g.connect(master);
        s.start(start + c.t);
        nodes.push(s);
      }
    }
    const entry = { tokens: tokens.slice(), voice, speed, gapMs, staticLevel, seconds: end - start };
    this.log.push(entry);
    const handle = { nodes };
    this.playing = handle;
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, (end - ctx.currentTime) * 1000)));
    if (this.playing === handle) this.playing = null;
    return entry;
  }
}

function softClip(k) {
  const n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(k * x) / Math.tanh(k);
  }
  return curve;
}

function noiseBuffer(ctx, seconds, rng) {
  const rate = ctx.sampleRate || 48000;
  const len = Math.max(1, Math.floor(rate * seconds));
  const buf = ctx.createBuffer(1, len, rate);
  const data = buf.getChannelData(0);
  let pink = 0;
  for (let i = 0; i < len; i++) {
    const white = rng() * 2 - 1;
    pink = 0.97 * pink + 0.03 * white * 4;   // gently darkened
    data[i] = (white * 0.6 + pink * 0.4);
  }
  return buf;
}

/** A short, soft "ok" tick (two quiet sine blips) for a practiced intro. */
export function playTick(ctx) {
  if (!ctx || !ctx.createOscillator) return;
  const t = ctx.currentTime + 0.01;
  for (const [i, f] of [[0, 880], [1, 1320]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + i * 0.07);
    g.gain.exponentialRampToValueAtTime(0.12, t + i * 0.07 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.09);
    o.connect(g); g.connect(ctx.destination);
    o.start(t + i * 0.07);
    o.stop(t + i * 0.07 + 0.1);
  }
}

// --- Browser speech voices ---------------------------------------------

export function browserVoices() {
  if (typeof speechSynthesis === 'undefined') return [];
  return speechSynthesis.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
}

export function speakWithBrowser(text, { voiceName, rate = 1 } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof speechSynthesis === 'undefined') return reject(new Error('This browser has no speech voices'));
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = browserVoices().find((x) => x.name === voiceName);
    if (v) u.voice = v;
    u.lang = v ? v.lang : 'en-US';
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = (e) => reject(e.error ? new Error(e.error) : e);
    speechSynthesis.speak(u);
  });
}
