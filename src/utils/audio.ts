// Web Audio API Pro-Grade Football & Executive Sound Synthesizer
// Routes all procedural audio through stereo panning, algorithmic ConvolverNode hall ambience,
// warm mastering EQ, and a soft-knee dynamics compressor across all 3 sound packs.
import { getGameStorage } from "./storage";

export type SoundPack = "studio" | "stadium" | "retro";

export type SoundType =
  | "click"
  | "hover_soft"
  | "tab_switch"
  | "modal_open"
  | "modal_close"
  | "save_chime"
  | "boot_sting"
  | "boot_step"
  | "boot_ready"
  | "dossier_open"
  | "paper"
  | "contract_sign"
  | "coin_commission"
  | "cash"
  | "scout_ping"
  | "negotiation_tension"
  | "inbox_notify"
  | "draft_card"
  | "tick"
  | "bump"
  | "camera"
  | "sparkle"
  | "success"
  | "achievement"
  | "goal"
  | "trophy"
  | "award"
  | "completed"
  | "whoosh"
  | "milestone"
  | "whistle"
  | "crowd"
  | "cheer"
  | "level_up"
  | "special_drill"
  | "fail"
  | "error";

let audioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let dryBusNode: GainNode | null = null;
let roomSendNode: GainNode | null = null;
let hallSendNode: GainNode | null = null;
let masterFilterNode: BiquadFilterNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let pinkNoiseBufferCache: AudioBuffer | null = null;
let whiteNoiseBufferCache: AudioBuffer | null = null;
let hallImpulseCache: AudioBuffer | null = null;
let unlockListenerInstalled = false;

let cachedSoundEnabled: boolean | null = null;
let cachedVolume: number | null = null;
let cachedPack: SoundPack | null = null;

export const SOUND_PACKS: { id: SoundPack; label: string; desc: string }[] = [
  { id: "studio", label: "Tactile Studio", desc: "Warm modern clicks, studio chimes & broadcast ambience" },
  { id: "stadium", label: "Classic Stadium", desc: "Resonant whistles, acoustic thuds & brass fanfare" },
  { id: "retro", label: "Retro Arcade", desc: "Crisp 8-bit chiptune blips & nostalgic arpeggios" },
];

export const getSoundVolume = (): number => {
  if (cachedVolume === null) {
    try {
      const raw = getGameStorage().getItem("sound_volume");
      const parsed = raw !== null ? parseFloat(raw) : 0.75;
      cachedVolume = Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 0.75;
    } catch {
      cachedVolume = 0.75;
    }
  }
  return cachedVolume;
};

export const setSoundVolume = (vol: number) => {
  const clamped = Math.max(0, Math.min(1, vol));
  cachedVolume = clamped;
  if (masterGainNode && audioCtx) {
    masterGainNode.gain.setTargetAtTime(clamped, audioCtx.currentTime, 0.015);
  }
  try {
    getGameStorage().setItem("sound_volume", clamped.toFixed(2));
  } catch {}
};

export const getSoundPack = (): SoundPack => {
  if (cachedPack === null) {
    try {
      const raw = getGameStorage().getItem("sound_pack");
      if (raw === "studio" || raw === "stadium" || raw === "retro") {
        cachedPack = raw;
      } else {
        cachedPack = "studio";
      }
    } catch {
      cachedPack = "studio";
    }
  }
  return cachedPack;
};

export const setSoundPack = (pack: SoundPack) => {
  cachedPack = pack;
  try {
    getGameStorage().setItem("sound_pack", pack);
  } catch {}
};

export const setSoundEnabled = (enabled: boolean) => {
  cachedSoundEnabled = enabled;
  try {
    getGameStorage().setItem("sound_enabled", String(enabled));
  } catch {}
};

export const isSoundEnabled = (): boolean => {
  if (cachedSoundEnabled === null) {
    try {
      cachedSoundEnabled = getGameStorage().getItem("sound_enabled") !== "false";
    } catch {
      cachedSoundEnabled = true;
    }
  }
  return cachedSoundEnabled;
};

function createHallImpulse(ctx: AudioContext, duration = 1.15, decay = 3.2): AudioBuffer {
  if (hallImpulseCache && hallImpulseCache.sampleRate === ctx.sampleRate) {
    return hallImpulseCache;
  }
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);

  // Subtle low-passed stereo exponential decay tail
  let lpL = 0;
  let lpR = 0;
  const alpha = 0.24;
  for (let i = 0; i < length; i++) {
    const t = i / length;
    const env = Math.pow(1 - t, decay) * Math.min(1, i / (ctx.sampleRate * 0.012));
    const nL = (Math.random() * 2 - 1) * env;
    const nR = (Math.random() * 2 - 1) * env;
    lpL = lpL + alpha * (nL - lpL);
    lpR = lpR + alpha * (nR - lpR);
    left[i] = lpL * 0.48;
    right[i] = lpR * 0.48;
  }
  hallImpulseCache = impulse;
  return impulse;
}

function getNoiseBuffer(ctx: AudioContext, pink: boolean): AudioBuffer {
  if (pink && pinkNoiseBufferCache && pinkNoiseBufferCache.sampleRate === ctx.sampleRate) {
    return pinkNoiseBufferCache;
  }
  if (!pink && whiteNoiseBufferCache && whiteNoiseBufferCache.sampleRate === ctx.sampleRate) {
    return whiteNoiseBufferCache;
  }

  const length = Math.floor(ctx.sampleRate * 2.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (pink) {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    pinkNoiseBufferCache = buffer;
  } else {
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    whiteNoiseBufferCache = buffer;
  }

  return buffer;
}

function getAudioNodes(): {
  ctx: AudioContext;
  dry: AudioNode;
  wet: AudioNode;
  hall: AudioNode;
} | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      masterGainNode = audioCtx.createGain();
      dryBusNode = audioCtx.createGain();
      roomSendNode = audioCtx.createGain();
      hallSendNode = audioCtx.createGain();

      // Mastering tilt / smooth high-end air control
      masterFilterNode = audioCtx.createBiquadFilter();
      masterFilterNode.type = "lowpass";
      masterFilterNode.frequency.setValueAtTime(11500, audioCtx.currentTime);
      masterFilterNode.Q.setValueAtTime(0.6, audioCtx.currentTime);

      compressorNode = audioCtx.createDynamicsCompressor();
      compressorNode.threshold.setValueAtTime(-14, audioCtx.currentTime);
      compressorNode.knee.setValueAtTime(18, audioCtx.currentTime);
      compressorNode.ratio.setValueAtTime(4.5, audioCtx.currentTime);
      compressorNode.attack.setValueAtTime(0.004, audioCtx.currentTime);
      compressorNode.release.setValueAtTime(0.18, audioCtx.currentTime);

      // Gentle stereo room ambience (damped dual-tap delay)
      const delayL = audioCtx.createDelay(0.25);
      const delayR = audioCtx.createDelay(0.25);
      delayL.delayTime.setValueAtTime(0.023, audioCtx.currentTime);
      delayR.delayTime.setValueAtTime(0.037, audioCtx.currentTime);

      const roomFilter = audioCtx.createBiquadFilter();
      roomFilter.type = "lowpass";
      roomFilter.frequency.setValueAtTime(2100, audioCtx.currentTime);

      const feedback = audioCtx.createGain();
      feedback.gain.setValueAtTime(0.2, audioCtx.currentTime);

      const wetOut = audioCtx.createGain();
      wetOut.gain.setValueAtTime(0.15, audioCtx.currentTime);

      roomSendNode.connect(delayL);
      roomSendNode.connect(delayR);
      delayL.connect(roomFilter);
      delayR.connect(roomFilter);
      roomFilter.connect(feedback);
      feedback.connect(delayL);
      roomFilter.connect(wetOut);

      // Algorithmic Stereo Hall Convolver for fanfares, trophies & broadcast stings
      try {
        const convolver = audioCtx.createConvolver();
        convolver.buffer = createHallImpulse(audioCtx, 1.15, 3.2);
        const hallOut = audioCtx.createGain();
        hallOut.gain.setValueAtTime(0.24, audioCtx.currentTime);
        hallSendNode.connect(convolver);
        convolver.connect(hallOut);
        hallOut.connect(masterGainNode);
      } catch {
        hallSendNode.connect(wetOut);
      }

      dryBusNode.connect(masterGainNode);
      wetOut.connect(masterGainNode);

      masterGainNode.gain.setValueAtTime(getSoundVolume(), audioCtx.currentTime);
      masterGainNode.connect(masterFilterNode);
      masterFilterNode.connect(compressorNode);
      compressorNode.connect(audioCtx.destination);
    }
  }
  if (!audioCtx || !masterGainNode || !dryBusNode || !roomSendNode || !hallSendNode) return null;
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  masterGainNode.gain.setTargetAtTime(getSoundVolume(), audioCtx.currentTime, 0.01);
  return { ctx: audioCtx, dry: dryBusNode, wet: roomSendNode, hall: hallSendNode };
}

export function installAudioUnlockListener(): void {
  if (typeof window === "undefined" || unlockListenerInstalled) return;
  unlockListenerInstalled = true;
  const unlock = () => {
    const nodes = getAudioNodes();
    if (nodes && nodes.ctx.state === "suspended") {
      nodes.ctx.resume().catch(() => {});
    }
  };
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
}

export function warmAudioEngine(): { ready: boolean; state: string } {
  installAudioUnlockListener();
  const nodes = getAudioNodes();
  if (!nodes) return { ready: false, state: "unavailable" };
  // Pre-build noise and impulse buffers off the critical interaction path
  try {
    getNoiseBuffer(nodes.ctx, true);
    getNoiseBuffer(nodes.ctx, false);
    createHallImpulse(nodes.ctx, 1.15, 3.2);
  } catch {}
  return { ready: true, state: nodes.ctx.state };
}

export function isAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === "running");
}

function jitter(val: number, ratio = 0.018): number {
  return val * (1 + (Math.random() * 2 - 1) * ratio);
}

function routeWithPan(
  ctx: AudioContext,
  source: AudioNode,
  dry: AudioNode,
  pan?: number,
  start?: number,
): AudioNode {
  if (typeof pan === "number" && Math.abs(pan) > 0.01 && typeof ctx.createStereoPanner === "function") {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), start ?? ctx.currentTime);
    source.connect(panner);
    panner.connect(dry);
    return panner;
  }
  source.connect(dry);
  return source;
}

function playTone(
  ctx: AudioContext,
  dry: AudioNode,
  opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    start: number;
    duration: number;
    gainPeak: number;
    attack?: number;
    detuneCents?: number;
    pan?: number;
    filterFreq?: number;
    filterType?: BiquadFilterType;
    filterQ?: number;
    wetNode?: AudioNode;
    wetGain?: number;
  }
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const attack = Math.max(0.0015, opts.attack ?? 0.008);

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.freqStart, opts.start);
  if (typeof opts.detuneCents === "number") {
    osc.detune.setValueAtTime(opts.detuneCents, opts.start);
  }
  if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.freqEnd),
      opts.start + opts.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, opts.start);
  gain.gain.linearRampToValueAtTime(opts.gainPeak, opts.start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.duration);

  if (opts.filterFreq) {
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? "lowpass";
    filter.frequency.setValueAtTime(opts.filterFreq, opts.start);
    if (opts.filterQ) filter.Q.setValueAtTime(opts.filterQ, opts.start);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  const outNode = routeWithPan(ctx, gain, dry, opts.pan, opts.start);
  if (opts.wetNode) {
    const send = ctx.createGain();
    send.gain.setValueAtTime(opts.wetGain ?? 0.5, opts.start);
    outNode.connect(send);
    send.connect(opts.wetNode);
  }

  osc.start(opts.start);
  osc.stop(opts.start + opts.duration + 0.03);
}

function playNoiseBurst(
  ctx: AudioContext,
  dry: AudioNode,
  opts: {
    start: number;
    duration: number;
    gainPeak: number;
    freqStart: number;
    freqEnd?: number;
    q?: number;
    pink?: boolean;
    pan?: number;
    filterType?: BiquadFilterType;
    wetNode?: AudioNode;
    wetGain?: number;
  }
) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx, Boolean(opts.pink));
  noise.loop = opts.duration > 2.4;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType ?? "bandpass";
  filter.frequency.setValueAtTime(opts.freqStart, opts.start);
  if (opts.freqEnd) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.freqEnd),
      opts.start + opts.duration
    );
  }
  filter.Q.setValueAtTime(opts.q ?? 1.4, opts.start);

  const gain = ctx.createGain();
  const attackTime = Math.min(0.08, opts.duration * 0.22);
  gain.gain.setValueAtTime(0.0001, opts.start);
  gain.gain.linearRampToValueAtTime(opts.gainPeak, opts.start + attackTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.duration);

  noise.connect(filter);
  filter.connect(gain);
  const outNode = routeWithPan(ctx, gain, dry, opts.pan, opts.start);

  if (opts.wetNode) {
    const send = ctx.createGain();
    send.gain.setValueAtTime(opts.wetGain ?? 0.45, opts.start);
    outNode.connect(send);
    send.connect(opts.wetNode);
  }

  noise.start(opts.start);
  noise.stop(opts.start + opts.duration + 0.03);
}

// Install unlock listener eagerly in browser contexts
installAudioUnlockListener();

export const playSound = (type: SoundType | string) => {
  if (!isSoundEnabled() || getSoundVolume() <= 0.005) return;

  const nodes = getAudioNodes();
  if (!nodes) return;

  const { ctx, dry, wet, hall } = nodes;
  const now = ctx.currentTime;
  const pack = getSoundPack();
  const ambience = pack === "retro" ? wet : hall;

  switch (type) {
    case "click": {
      if (pack === "retro") {
        playTone(ctx, dry, {
          type: "square",
          freqStart: jitter(760, 0.025),
          freqEnd: 330,
          start: now,
          duration: 0.036,
          gainPeak: 0.062,
          attack: 0.002,
          filterFreq: 2100,
        });
      } else if (pack === "stadium") {
        playNoiseBurst(ctx, dry, {
          start: now,
          duration: 0.016,
          gainPeak: 0.04,
          freqStart: 2200,
          q: 1.3,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: jitter(820, 0.02),
          freqEnd: 155,
          start: now,
          duration: 0.042,
          gainPeak: 0.115,
          attack: 0.002,
          filterFreq: 1380,
          wetNode: wet,
          wetGain: 0.2,
        });
        playTone(ctx, dry, {
          type: "sine",
          freqStart: 215,
          freqEnd: 74,
          start: now,
          duration: 0.04,
          gainPeak: 0.09,
          attack: 0.002,
        });
      } else {
        // Tactile Studio: damped micro-transient + precision ceramic click
        playNoiseBurst(ctx, dry, {
          start: now,
          duration: 0.01,
          gainPeak: 0.026,
          freqStart: 3100,
          q: 1.9,
        });
        playTone(ctx, dry, {
          type: "sine",
          freqStart: jitter(1120, 0.02),
          freqEnd: 430,
          start: now,
          duration: 0.032,
          gainPeak: 0.075,
          attack: 0.002,
          filterFreq: 1950,
          wetNode: wet,
          wetGain: 0.18,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: jitter(320, 0.02),
          freqEnd: 135,
          start: now,
          duration: 0.026,
          gainPeak: 0.05,
          attack: 0.002,
        });
      }
      break;
    }

    case "hover_soft": {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: jitter(1280, 0.025),
        freqEnd: 920,
        start: now,
        duration: 0.018,
        gainPeak: 0.022,
        attack: 0.002,
        filterFreq: 2000,
      });
      break;
    }

    case "tick":
    case "boot_step": {
      const pitchShift = type === "boot_step" ? 0.86 : 1;
      if (pack === "retro") {
        playTone(ctx, dry, {
          type: "square",
          freqStart: jitter(1240 * pitchShift, 0.03),
          freqEnd: 620 * pitchShift,
          start: now,
          duration: 0.02,
          gainPeak: 0.038,
          attack: 0.0015,
          filterFreq: 2200,
        });
      } else {
        playNoiseBurst(ctx, dry, {
          start: now,
          duration: 0.009,
          gainPeak: 0.02,
          freqStart: 3200,
          q: 2.2,
        });
        playTone(ctx, dry, {
          type: "sine",
          freqStart: jitter(1420 * pitchShift, 0.02),
          freqEnd: 640 * pitchShift,
          start: now,
          duration: 0.024,
          gainPeak: type === "boot_step" ? 0.038 : 0.044,
          attack: 0.0015,
          wetNode: wet,
          wetGain: 0.25,
        });
      }
      break;
    }

    case "boot_sting": {
      // Broadcast cold-boot atmospheric swell + warm Fifth chord + crystal harmonic lock
      if (pack === "retro") {
        [261.63, 392.0, 523.25, 783.99].forEach((f, idx) => {
          playTone(ctx, dry, {
            type: "square",
            freqStart: f,
            start: now + idx * 0.06,
            duration: 0.36,
            gainPeak: 0.05,
            attack: 0.008,
            filterFreq: 2300,
            wetNode: wet,
            wetGain: 0.45,
          });
        });
      } else {
        playNoiseBurst(ctx, dry, {
          start: now,
          duration: 0.55,
          gainPeak: 0.032,
          freqStart: 240,
          freqEnd: 920,
          q: 1.1,
          pink: true,
          wetNode: hall,
          wetGain: 0.55,
        });
        // Deep broadcast bass anchor
        playTone(ctx, dry, {
          type: "sine",
          freqStart: 65.41,
          freqEnd: 65.41,
          start: now,
          duration: 0.95,
          gainPeak: 0.14,
          attack: 0.04,
          wetNode: wet,
          wetGain: 0.25,
        });
        // Warm stereo Fifth / Sus2 bed
        [
          { f: 196.0, pan: -0.35, d: 0.03 },
          { f: 293.66, pan: 0.35, d: 0.08 },
          { f: 392.0, pan: -0.2, d: 0.14 },
          { f: 587.33, pan: 0.22, d: 0.21 },
          { f: 783.99, pan: 0, d: 0.28 },
        ].forEach((v) => {
          playTone(ctx, dry, {
            type: "triangle",
            freqStart: v.f,
            start: now + v.d,
            duration: 0.78,
            gainPeak: 0.046,
            attack: 0.025,
            pan: v.pan,
            filterFreq: 2200,
            wetNode: hall,
            wetGain: 0.72,
          });
        });
      }
      break;
    }

    case "boot_ready": {
      // Crisp broadcast readiness lock-in chime
      const chord = pack === "retro"
        ? [523.25, 783.99, 1046.5]
        : [392.0, 587.33, 783.99, 987.77];
      chord.forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + idx * 0.042,
          duration: 0.42,
          gainPeak: 0.056,
          attack: 0.008,
          pan: (idx - (chord.length - 1) / 2) * 0.22,
          filterFreq: pack === "retro" ? 2400 : undefined,
          wetNode: ambience,
          wetGain: 0.65,
        });
      });
      break;
    }

    case "tab_switch": {
      if (pack === "retro") {
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: 520,
          freqEnd: 780,
          start: now,
          duration: 0.045,
          gainPeak: 0.058,
          attack: 0.003,
        });
      } else {
        playNoiseBurst(ctx, dry, {
          start: now,
          duration: 0.05,
          gainPeak: 0.022,
          freqStart: 1200,
          freqEnd: 2400,
          q: 1.5,
          pink: true,
        });
        playTone(ctx, dry, {
          type: "sine",
          freqStart: jitter(587.33, 0.015),
          freqEnd: 880,
          start: now,
          duration: 0.055,
          gainPeak: 0.052,
          attack: 0.005,
          pan: 0.08,
          wetNode: wet,
          wetGain: 0.32,
        });
      }
      break;
    }

    case "modal_open": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: 0.085,
        gainPeak: 0.025,
        freqStart: 620,
        freqEnd: 1650,
        q: 1.2,
        pink: true,
      });
      playTone(ctx, dry, {
        type: pack === "retro" ? "triangle" : "sine",
        freqStart: 392.0,
        freqEnd: 587.33,
        start: now,
        duration: 0.12,
        gainPeak: 0.046,
        attack: 0.008,
        wetNode: wet,
        wetGain: 0.45,
      });
      break;
    }

    case "modal_close": {
      playTone(ctx, dry, {
        type: pack === "retro" ? "triangle" : "sine",
        freqStart: 493.88,
        freqEnd: 329.63,
        start: now,
        duration: 0.085,
        gainPeak: 0.042,
        attack: 0.005,
        wetNode: wet,
        wetGain: 0.3,
      });
      break;
    }

    case "save_chime": {
      [587.33, 880.0].forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + idx * 0.06,
          duration: 0.24,
          gainPeak: 0.054,
          attack: 0.005,
          pan: idx === 0 ? -0.15 : 0.15,
          filterFreq: pack === "retro" ? 2300 : undefined,
          wetNode: ambience,
          wetGain: 0.55,
        });
      });
      break;
    }

    case "paper":
    case "dossier_open": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: 0.11,
        gainPeak: 0.048,
        freqStart: 1450,
        freqEnd: 760,
        q: 1.5,
        pink: true,
        pan: -0.1,
      });
      if (type === "dossier_open") {
        playTone(ctx, dry, {
          type: pack === "retro" ? "triangle" : "sine",
          freqStart: 440,
          freqEnd: 554.37,
          start: now + 0.024,
          duration: 0.15,
          gainPeak: 0.058,
          attack: 0.01,
          pan: 0.12,
          wetNode: ambience,
          wetGain: 0.45,
        });
      }
      break;
    }

    case "draft_card": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: 0.12,
        gainPeak: 0.045,
        freqStart: 1100,
        freqEnd: 2800,
        q: 1.4,
        pink: true,
      });
      playTone(ctx, dry, {
        type: pack === "retro" ? "square" : "sine",
        freqStart: 329.63,
        freqEnd: 987.77,
        start: now,
        duration: 0.18,
        gainPeak: 0.065,
        attack: 0.008,
        filterFreq: 2400,
        wetNode: ambience,
        wetGain: 0.5,
      });
      playTone(ctx, dry, {
        type: "triangle",
        freqStart: 164.81,
        freqEnd: 493.88,
        start: now,
        duration: 0.18,
        gainPeak: 0.036,
        attack: 0.008,
      });
      break;
    }

    case "camera": {
      [0, 0.038].forEach((offset, idx) => {
        playNoiseBurst(ctx, dry, {
          start: now + offset,
          duration: idx === 0 ? 0.024 : 0.032,
          gainPeak: idx === 0 ? 0.092 : 0.068,
          freqStart: idx === 0 ? 2900 : 2100,
          freqEnd: 900,
          q: 1.3,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: idx === 0 ? 480 : 340,
          freqEnd: 110,
          start: now + offset,
          duration: 0.022,
          gainPeak: 0.058,
          attack: 0.002,
        });
      });
      break;
    }

    case "sparkle": {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0];
      notes.forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + idx * 0.045,
          duration: 0.28,
          gainPeak: 0.046,
          attack: 0.006,
          pan: (idx - 1.5) * 0.25,
          filterFreq: pack === "retro" ? 2800 : undefined,
          wetNode: ambience,
          wetGain: 0.7,
        });
      });
      break;
    }

    case "bump": {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 135,
        freqEnd: 52,
        start: now,
        duration: 0.12,
        gainPeak: 0.13,
        attack: 0.004,
      });
      playTone(ctx, dry, {
        type: "triangle",
        freqStart: 190,
        freqEnd: 75,
        start: now,
        duration: 0.09,
        gainPeak: 0.065,
        attack: 0.004,
        filterFreq: 420,
      });
      break;
    }

    case "contract_sign": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: 0.11,
        gainPeak: 0.04,
        freqStart: 2200,
        freqEnd: 1100,
        q: 2.0,
        pan: -0.25,
      });
      const notes =
        pack === "retro"
          ? [523.25, 659.25, 783.99, 1046.5]
          : [392.0, 493.88, 587.33, 739.99, 783.99];
      notes.forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + 0.06 + idx * 0.055,
          duration: 0.44,
          gainPeak: pack === "retro" ? 0.048 : 0.065,
          attack: 0.01,
          pan: (idx - 2) * 0.18,
          filterFreq: pack === "retro" ? 2300 : undefined,
          wetNode: ambience,
          wetGain: 0.65,
        });
        if (pack !== "retro") {
          playTone(ctx, dry, {
            type: "triangle",
            freqStart: f * 2,
            start: now + 0.06 + idx * 0.055,
            duration: 0.28,
            gainPeak: 0.02,
            attack: 0.01,
            pan: (idx - 2) * -0.15,
            filterFreq: 2600,
          });
        }
      });
      break;
    }

    case "cash":
    case "coin_commission": {
      const freqs =
        type === "cash"
          ? pack === "retro"
            ? [1174.66, 1567.98]
            : [1174.66, 1760.0]
          : pack === "retro"
            ? [987.77, 1318.51]
            : [1046.5, 1567.98];
      freqs.forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + idx * 0.065,
          duration: 0.28,
          gainPeak: 0.064,
          attack: 0.004,
          pan: idx === 0 ? -0.18 : 0.18,
          filterFreq: pack === "retro" ? 2600 : undefined,
          wetNode: ambience,
          wetGain: 0.55,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: f * 2,
          start: now + idx * 0.065,
          duration: 0.16,
          gainPeak: 0.024,
          attack: 0.004,
          pan: idx === 0 ? 0.12 : -0.12,
        });
      });
      break;
    }

    case "scout_ping": {
      playTone(ctx, dry, {
        type: pack === "retro" ? "triangle" : "sine",
        freqStart: 880,
        start: now,
        duration: 0.18,
        gainPeak: 0.062,
        attack: 0.006,
        pan: -0.15,
        wetNode: ambience,
        wetGain: 0.6,
      });
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 1318.51,
        start: now + 0.08,
        duration: 0.3,
        gainPeak: 0.05,
        attack: 0.008,
        pan: 0.18,
        wetNode: ambience,
        wetGain: 0.72,
      });
      break;
    }

    case "negotiation_tension": {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 146.83,
        freqEnd: 138.59,
        start: now,
        duration: 0.24,
        gainPeak: 0.105,
        attack: 0.015,
        wetNode: ambience,
        wetGain: 0.45,
      });
      playTone(ctx, dry, {
        type: "triangle",
        freqStart: 220,
        freqEnd: 207.65,
        start: now + 0.1,
        duration: 0.22,
        gainPeak: 0.052,
        attack: 0.012,
        filterFreq: 520,
      });
      break;
    }

    case "inbox_notify": {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 659.25,
        start: now,
        duration: 0.16,
        gainPeak: 0.058,
        attack: 0.006,
        pan: -0.12,
        wetNode: ambience,
        wetGain: 0.55,
      });
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 880,
        start: now + 0.075,
        duration: 0.24,
        gainPeak: 0.062,
        attack: 0.006,
        pan: 0.14,
        wetNode: ambience,
        wetGain: 0.62,
      });
      break;
    }

    case "success": {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((f, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + idx * 0.052,
          duration: 0.28,
          gainPeak: 0.062,
          attack: 0.006,
          pan: (idx - 1) * 0.2,
          filterFreq: pack === "retro" ? 2300 : undefined,
          wetNode: ambience,
          wetGain: 0.55,
        });
      });
      break;
    }

    case "achievement": {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const delay = idx * 0.06;
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: f,
          start: now + delay,
          duration: 0.48,
          gainPeak: 0.064,
          attack: 0.008,
          pan: (idx - 1.5) * 0.22,
          filterFreq: pack === "retro" ? 2500 : undefined,
          wetNode: ambience,
          wetGain: 0.72,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: f * 1.5,
          start: now + delay,
          duration: 0.32,
          gainPeak: 0.024,
          attack: 0.008,
          pan: (idx - 1.5) * -0.18,
          filterFreq: 2800,
        });
      });
      break;
    }

    case "whistle": {
      const whistleBlasts = [0, 0.19];
      whistleBlasts.forEach((delay, idx) => {
        const time = now + delay;
        const duration = idx === 0 ? 0.12 : 0.29;

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const oscMod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const gain = ctx.createGain();
        const bandpass = ctx.createBiquadFilter();
        const send = ctx.createGain();

        oscMod.type = "sine";
        oscMod.frequency.setValueAtTime(42, time);
        modGain.gain.setValueAtTime(135, time);

        oscMod.connect(modGain);
        modGain.connect(osc1.frequency);
        modGain.connect(osc2.frequency);

        osc1.type = pack === "retro" ? "triangle" : "sine";
        osc1.frequency.setValueAtTime(2260, time);
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(2410, time);

        bandpass.type = "bandpass";
        bandpass.frequency.setValueAtTime(2330, time);
        bandpass.Q.setValueAtTime(3.6, time);

        const peak = pack === "stadium" ? 0.1 : 0.072;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peak, time + 0.014);
        gain.gain.setValueAtTime(peak, time + duration - 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        osc1.connect(bandpass);
        osc2.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(dry);

        send.gain.setValueAtTime(0.48, time);
        gain.connect(send);
        send.connect(ambience);

        playNoiseBurst(ctx, dry, {
          start: time,
          duration,
          gainPeak: 0.03,
          freqStart: 2800,
          q: 2.2,
          pink: true,
        });

        oscMod.start(time);
        osc1.start(time);
        osc2.start(time);
        oscMod.stop(time + duration + 0.02);
        osc1.stop(time + duration + 0.02);
        osc2.stop(time + duration + 0.02);
      });
      break;
    }

    case "goal": {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 165,
        freqEnd: 30,
        start: now,
        duration: 0.18,
        gainPeak: 0.25,
        attack: 0.003,
      });
      // Stereo crowd stadium swell
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: pack === "stadium" ? 2.2 : 1.7,
        gainPeak: pack === "stadium" ? 0.13 : 0.09,
        freqStart: 420,
        freqEnd: 820,
        q: 1.2,
        pink: true,
        pan: -0.25,
        wetNode: ambience,
        wetGain: 0.55,
      });
      playNoiseBurst(ctx, dry, {
        start: now + 0.03,
        duration: pack === "stadium" ? 2.1 : 1.6,
        gainPeak: pack === "stadium" ? 0.11 : 0.08,
        freqStart: 480,
        freqEnd: 880,
        q: 1.15,
        pink: true,
        pan: 0.25,
        wetNode: ambience,
        wetGain: 0.55,
      });
      [261.63, 392.0, 523.25].forEach((freq, idx) => {
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "triangle",
          freqStart: freq,
          start: now + 0.05,
          duration: 0.65,
          gainPeak: 0.04,
          attack: 0.04,
          pan: (idx - 1) * 0.25,
          filterFreq: 1600,
          wetNode: ambience,
          wetGain: 0.68,
        });
      });
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 2260,
        start: now + 0.06,
        duration: 0.24,
        gainPeak: 0.045,
        attack: 0.01,
        wetNode: wet,
        wetGain: 0.4,
      });
      break;
    }

    case "cheer":
    case "crowd": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: type === "cheer" ? 1.3 : 1.5,
        gainPeak: pack === "stadium" ? 0.095 : 0.072,
        freqStart: type === "cheer" ? 480 : 560,
        freqEnd: type === "cheer" ? 840 : 320,
        q: 1.05,
        pink: true,
        pan: -0.2,
        wetNode: ambience,
        wetGain: 0.55,
      });
      playNoiseBurst(ctx, dry, {
        start: now + 0.02,
        duration: type === "cheer" ? 1.25 : 1.45,
        gainPeak: pack === "stadium" ? 0.085 : 0.064,
        freqStart: type === "cheer" ? 520 : 510,
        freqEnd: type === "cheer" ? 890 : 340,
        q: 1.1,
        pink: true,
        pan: 0.22,
        wetNode: ambience,
        wetGain: 0.55,
      });
      if (type === "cheer") {
        [392.0, 493.88, 587.33].forEach((freq, idx) => {
          playTone(ctx, dry, {
            type: "sine",
            freqStart: freq,
            start: now + 0.06 + idx * 0.048,
            duration: 0.36,
            gainPeak: 0.034,
            attack: 0.02,
            pan: (idx - 1) * 0.22,
            wetNode: ambience,
            wetGain: 0.62,
          });
        });
      }
      break;
    }

    case "whoosh": {
      playNoiseBurst(ctx, dry, {
        start: now,
        duration: 0.24,
        gainPeak: 0.06,
        freqStart: 1050,
        freqEnd: 180,
        q: 1.4,
        pink: true,
        wetNode: wet,
        wetGain: 0.35,
      });
      break;
    }

    case "award": {
      const notes = [440.0, 554.37, 659.25, 880.0, 1108.73];
      notes.forEach((freq, idx) => {
        const delay = idx * 0.068;
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: freq,
          start: now + delay,
          duration: 0.56,
          gainPeak: 0.058,
          attack: 0.012,
          pan: (idx - 2) * 0.16,
          filterFreq: pack === "retro" ? 2400 : undefined,
          wetNode: ambience,
          wetGain: 0.72,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: freq,
          detuneCents: 6,
          start: now + delay,
          duration: 0.5,
          gainPeak: 0.034,
          attack: 0.012,
          pan: (idx - 2) * -0.14,
          filterFreq: 2600,
        });
      });
      break;
    }

    case "trophy": {
      const scale = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
      scale.forEach((freq, idx) => {
        const delay = idx * 0.068;
        playTone(ctx, dry, {
          type: pack === "studio" ? "triangle" : pack === "retro" ? "square" : "sawtooth",
          freqStart: freq,
          start: now + delay,
          duration: 0.54,
          gainPeak: 0.05,
          attack: 0.012,
          pan: (idx - 3) * 0.12,
          filterFreq: pack === "stadium" ? 2600 : 1950,
          wetNode: ambience,
          wetGain: 0.78,
        });
        playTone(ctx, dry, {
          type: "sine",
          freqStart: freq * 0.5,
          start: now + delay,
          duration: 0.54,
          gainPeak: 0.046,
          attack: 0.012,
        });
      });
      break;
    }

    case "level_up":
    case "special_drill":
    case "milestone": {
      const chords =
        type === "special_drill"
          ? [392.0, 493.88, 587.33, 783.99]
          : [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
      chords.forEach((freq, idx) => {
        const delay = idx * 0.052;
        playTone(ctx, dry, {
          type: pack === "retro" ? "square" : "sine",
          freqStart: freq,
          start: now + delay,
          duration: 0.45,
          gainPeak: 0.056,
          attack: 0.01,
          pan: (idx - (chords.length - 1) / 2) * 0.15,
          filterFreq: pack === "retro" ? 2600 : undefined,
          wetNode: ambience,
          wetGain: 0.68,
        });
        playTone(ctx, dry, {
          type: "triangle",
          freqStart: freq * 2,
          start: now + delay,
          duration: 0.34,
          gainPeak: 0.022,
          attack: 0.01,
          filterFreq: 3000,
        });
      });
      break;
    }

    case "completed": {
      const roots = [130.81, 196.0, 261.63, 329.63, 392.0, 523.25, 659.25];
      roots.forEach((freq, i) => {
        playTone(ctx, dry, {
          type: i < 2 && pack === "stadium" ? "triangle" : "sine",
          freqStart: freq,
          start: now,
          duration: 1.4,
          gainPeak: 0.04,
          attack: 0.12,
          pan: (i - 3) * 0.14,
          filterFreq: 1650,
          wetNode: ambience,
          wetGain: 0.78,
        });
      });
      break;
    }

    case "error": {
      playTone(ctx, dry, {
        type: pack === "retro" ? "square" : "triangle",
        freqStart: 220,
        freqEnd: 165,
        start: now,
        duration: 0.11,
        gainPeak: 0.072,
        attack: 0.005,
        filterFreq: 680,
      });
      playTone(ctx, dry, {
        type: pack === "retro" ? "square" : "triangle",
        freqStart: 165,
        freqEnd: 115,
        start: now + 0.095,
        duration: 0.16,
        gainPeak: 0.072,
        attack: 0.005,
        filterFreq: 560,
      });
      break;
    }

    case "fail": {
      playTone(ctx, dry, {
        type: pack === "retro" ? "square" : "triangle",
        freqStart: 240,
        freqEnd: 110,
        start: now,
        duration: 0.28,
        gainPeak: 0.082,
        attack: 0.008,
        filterFreq: 520,
      });
      playTone(ctx, dry, {
        type: "sine",
        freqStart: 120,
        freqEnd: 65,
        start: now + 0.04,
        duration: 0.24,
        gainPeak: 0.058,
        attack: 0.008,
      });
      break;
    }

    default: {
      playTone(ctx, dry, {
        type: "sine",
        freqStart: jitter(960, 0.02),
        freqEnd: 420,
        start: now,
        duration: 0.032,
        gainPeak: 0.062,
        attack: 0.003,
      });
      break;
    }
  }
};
