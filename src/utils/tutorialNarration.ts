// Real-Time Tutorial & Playbook Voice Narration Engine
// Uses Web Speech API (speechSynthesis) with eager gesture priming, low-latency chunk
// streaming, rapid local-voice fallback on remote stalls, strong utterance retention,
// and live word-boundary (onboundary) progress tracking.

import { getGameStorage } from "./storage";

export type NarrationStatus = "idle" | "speaking" | "paused" | "blocked";

export type NarrationRate = 0.85 | 1 | 1.15 | 1.3;

export interface NarrationPreferences {
  enabled: boolean;
  rate: NarrationRate;
  volume: number;
  voiceURI: string; // "" = auto-select best English voice
  autoAdvance: boolean;
}

export interface NarrationSegment {
  id: string;
  text: string;
}

export interface NarrationState {
  supported: boolean;
  status: NarrationStatus;
  activeSegmentId: string | null;
  segmentIndex: number;
  totalSegments: number;
  activeChunkText: string;
  spokenCharIndex: number;
  segmentProgress: number;
}

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
  score: number;
}

interface SpeechChunk {
  segmentId: string;
  segmentIndex: number;
  text: string;
  segmentCharStart: number;
  segmentTotalChars: number;
}

const PREFS_STORAGE_KEY = "legacy_tutorial_narration_prefs";

const DEFAULT_PREFS: NarrationPreferences = {
  enabled: true,
  rate: 1,
  volume: 0.95,
  voiceURI: "",
  autoAdvance: false,
};

let cachedPrefs: NarrationPreferences | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesSubscribed = false;
let gestureUnlockerInstalled = false;
let narrationGesturePrimed = false;

let activeSessionId = 0;
let activeSegments: NarrationSegment[] = [];
let activeChunks: SpeechChunk[] = [];
let activeChunkIdx = -1;
let activeSegmentIdx = -1;
let activeSpokenCharIdx = 0;
let currentStatus: NarrationStatus = "idle";
let activeOnComplete: (() => void) | null = null;
// Strong reference prevents Chrome/Chromium from garbage-collecting active utterances mid-speech
let activeUtterance: SpeechSynthesisUtterance | null = null;
let primeUtterance: SpeechSynthesisUtterance | null = null;
let startGuardTimer: number | null = null;
let nextChunkTimer: number | null = null;

type StateListener = (state: NarrationState) => void;
type PrefsListener = (prefs: NarrationPreferences) => void;
type VoicesListener = (voices: VoiceOption[]) => void;

const stateListeners = new Set<StateListener>();
const prefsListeners = new Set<PrefsListener>();
const voicesListeners = new Set<VoicesListener>();

export function isNarrationSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function getNarrationState(): NarrationState {
  const chunk =
    activeChunkIdx >= 0 && activeChunkIdx < activeChunks.length
      ? activeChunks[activeChunkIdx]
      : null;
  const segmentTotal = chunk ? Math.max(1, chunk.segmentTotalChars) : 1;
  const spokenInSegment = chunk
    ? Math.min(segmentTotal, chunk.segmentCharStart + Math.max(0, activeSpokenCharIdx))
    : 0;
  const segmentProgress =
    currentStatus === "idle" || !chunk
      ? 0
      : Math.max(0.02, Math.min(1, spokenInSegment / segmentTotal));

  return {
    supported: isNarrationSupported(),
    status: currentStatus,
    activeSegmentId:
      activeSegmentIdx >= 0 && activeSegmentIdx < activeSegments.length
        ? activeSegments[activeSegmentIdx].id
        : null,
    segmentIndex: activeSegmentIdx,
    totalSegments: activeSegments.length,
    activeChunkText: chunk?.text || "",
    spokenCharIndex: activeSpokenCharIdx,
    segmentProgress,
  };
}

function emitState() {
  const snapshot = getNarrationState();
  stateListeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

function emitPrefs() {
  const prefs = getNarrationPreferences();
  prefsListeners.forEach((fn) => {
    try {
      fn(prefs);
    } catch {
      // Ignore subscriber errors
    }
  });
}

function emitVoices() {
  const list = getAvailableNarrationVoices();
  voicesListeners.forEach((fn) => {
    try {
      fn(list);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function subscribeNarrationState(listener: StateListener): () => void {
  stateListeners.add(listener);
  listener(getNarrationState());
  return () => {
    stateListeners.delete(listener);
  };
}

export function subscribeNarrationPreferences(listener: PrefsListener): () => void {
  prefsListeners.add(listener);
  listener(getNarrationPreferences());
  return () => {
    prefsListeners.delete(listener);
  };
}

export function subscribeNarrationVoices(listener: VoicesListener): () => void {
  ensureVoicesLoaded();
  voicesListeners.add(listener);
  listener(getAvailableNarrationVoices());
  return () => {
    voicesListeners.delete(listener);
  };
}

export function getNarrationPreferences(): NarrationPreferences {
  if (cachedPrefs) return cachedPrefs;
  try {
    const raw = getGameStorage().getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validRates: NarrationRate[] = [0.85, 1, 1.15, 1.3];
      const rate = validRates.includes(parsed.rate) ? parsed.rate : DEFAULT_PREFS.rate;
      const volume =
        typeof parsed.volume === "number" && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_PREFS.volume;
      cachedPrefs = {
        enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : DEFAULT_PREFS.enabled,
        rate,
        volume,
        voiceURI: typeof parsed.voiceURI === "string" ? parsed.voiceURI : "",
        autoAdvance:
          typeof parsed.autoAdvance === "boolean"
            ? parsed.autoAdvance
            : DEFAULT_PREFS.autoAdvance,
      };
      return cachedPrefs;
    }
  } catch {
    // Fallback to defaults
  }
  cachedPrefs = { ...DEFAULT_PREFS };
  return cachedPrefs;
}

export function updateNarrationPreferences(
  patch: Partial<NarrationPreferences>,
): NarrationPreferences {
  const current = getNarrationPreferences();
  const next: NarrationPreferences = {
    ...current,
    ...patch,
  };
  cachedPrefs = next;
  try {
    getGameStorage().setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Non-fatal
  }
  if (!next.enabled) {
    stopNarration();
  }
  emitPrefs();
  return next;
}

function scoreVoice(v: SpeechSynthesisVoice, preferLocalOnly = false): number {
  const name = v.name.toLowerCase();
  const lang = (v.lang || "").toLowerCase();

  let score = 0;

  if (lang === "en-gb") score += 48;
  else if (lang === "en-us") score += 46;
  else if (lang.startsWith("en")) score += 36;
  else return -100;

  if (preferLocalOnly && !v.localService) {
    return -100;
  }

  // Prefer instant local/OS voices so playback starts in real time without network lag
  if (v.localService) {
    score += 42;
  }

  if (name.includes("natural") || name.includes("neural")) score += 26;
  if (name.includes("enhanced") || name.includes("premium")) score += 24;
  if (name.includes("google uk english male")) score += 22;
  else if (name.includes("google uk english")) score += 20;
  else if (name.includes("google us english")) score += 18;

  if (
    name.includes("daniel") ||
    name.includes("samantha") ||
    name.includes("oliver") ||
    name.includes("arthur") ||
    name.includes("serena") ||
    name.includes("karen") ||
    name.includes("moira") ||
    name.includes("tessa") ||
    name.includes("ryan") ||
    name.includes("guy") ||
    name.includes("aria") ||
    name.includes("sonia") ||
    name.includes("libby") ||
    name.includes("david") ||
    name.includes("zira") ||
    name.includes("george") ||
    name.includes("hazel") ||
    name.includes("ava")
  ) {
    score += 18;
  }

  if (
    name.includes("espeak") ||
    name.includes("albert") ||
    name.includes("bad news") ||
    name.includes("bahh") ||
    name.includes("bells") ||
    name.includes("boing") ||
    name.includes("bubbles") ||
    name.includes("cellos") ||
    name.includes("good news") ||
    name.includes("jester") ||
    name.includes("organ") ||
    name.includes("superstar") ||
    name.includes("trinoids") ||
    name.includes("whisper") ||
    name.includes("wobble") ||
    name.includes("zarvox") ||
    name.includes("compact") ||
    name.includes("flo") ||
    name.includes("grandma") ||
    name.includes("grandpa") ||
    name.includes("reed") ||
    name.includes("rocko") ||
    name.includes("sandy") ||
    name.includes("shelley")
  ) {
    score -= 70;
  }

  if (v.default) score += 8;
  return score;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isNarrationSupported()) return [];
  try {
    const raw = window.speechSynthesis.getVoices();
    if (raw && raw.length > 0) {
      cachedVoices = raw;
    }
  } catch {
    // Ignore browser quirks
  }
  return cachedVoices;
}

export function ensureVoicesLoaded(): void {
  if (!isNarrationSupported()) return;
  refreshVoices();
  if (!voicesSubscribed) {
    voicesSubscribed = true;
    const onChanged = () => {
      refreshVoices();
      emitVoices();
    };
    try {
      window.speechSynthesis.addEventListener("voiceschanged", onChanged);
    } catch {
      window.speechSynthesis.onvoiceschanged = onChanged;
    }
  }
}

/**
 * Unlocks browser speechSynthesis queue inside a user gesture without audible output,
 * eliminating autoplay blocks and cold-start lag when tours/guides begin speaking.
 */
export function primeNarrationOnGesture(): void {
  if (!isNarrationSupported()) return;
  ensureVoicesLoaded();
  if (narrationGesturePrimed || currentStatus === "speaking") return;
  narrationGesturePrimed = true;

  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.rate = 10;
    primeUtterance = u;
    u.onend = () => {
      if (primeUtterance === u) primeUtterance = null;
    };
    u.onerror = () => {
      if (primeUtterance === u) primeUtterance = null;
    };
    window.speechSynthesis.speak(u);
  } catch {
    // Safe fallback if browser restricts silent prime
  }
}

export function installNarrationGestureUnlocker(): void {
  if (typeof window === "undefined" || gestureUnlockerInstalled) return;
  gestureUnlockerInstalled = true;
  const onGesture = () => {
    primeNarrationOnGesture();
    if (narrationGesturePrimed) {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
    }
  };
  window.addEventListener("pointerdown", onGesture, { passive: true });
  window.addEventListener("keydown", onGesture, { passive: true });
}

export function getAvailableNarrationVoices(): VoiceOption[] {
  ensureVoicesLoaded();
  const seen = new Set<string>();
  const englishVoices: VoiceOption[] = [];

  for (const v of cachedVoices) {
    const score = scoreVoice(v, false);
    if (score < 0) continue;
    if (seen.has(v.voiceURI)) continue;
    seen.add(v.voiceURI);
    englishVoices.push({
      voiceURI: v.voiceURI,
      name: v.name
        .replace(/^Microsoft\s+/i, "")
        .replace(/\s+Online\s+\(Natural\)/i, " (Natural)")
        .replace(/\s+-\s+English\s+\([^)]+\)$/i, ""),
      lang: v.lang,
      localService: v.localService,
      score,
    });
  }

  englishVoices.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return englishVoices.slice(0, 18);
}

function resolveVoice(
  preferredURI: string,
  localOnlyFallback = false,
): SpeechSynthesisVoice | null {
  ensureVoicesLoaded();
  if (cachedVoices.length === 0) return null;

  if (preferredURI && !localOnlyFallback) {
    const exact = cachedVoices.find((v) => v.voiceURI === preferredURI);
    if (exact) return exact;
  }

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const v of cachedVoices) {
    const s = scoreVoice(v, localOnlyFallback);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  if (bestScore >= 0 && best) return best;

  if (!localOnlyFallback) {
    const anyEn = cachedVoices.find((v) => (v.lang || "").toLowerCase().startsWith("en"));
    return anyEn || cachedVoices.find((v) => v.default) || cachedVoices[0] || null;
  }
  return null;
}

export function formatTextForSpeech(raw: string): string {
  if (!raw) return "";
  let text = raw.trim();

  text = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "");
  text = text.replace(/`+/g, "");
  text = text.replace(/^(?:Play loop|How to progress)\s*:\s*/i, "");

  text = text.replace(/\b1\)\s*/g, "");
  text = text.replace(/\b2\)\s*/g, "Then, ");
  text = text.replace(/\b3\)\s*/g, "Next, ");
  text = text.replace(/\b4\)\s*/g, "Finally, ");
  text = text.replace(/\b(\d+)\)\s*/g, "");
  text = text.replace(/^\d+\.\s+/, "");

  text = text.replace(/\s*(?:→|->)\s*/g, ", and then ");
  text = text.replace(/\s*·\s*/g, ", ");
  text = text.replace(/\s*•\s*/g, ", ");
  text = text.replace(/\s*\|\s*/g, ", ");

  text = text.replace(/(\d+s?)\s*[–—-]\s*(\d+s?)/g, "$1 to $2");
  text = text.replace(/\s*[—–]\s*/g, ", ");

  text = text.replace(/\bManager Rel\./gi, "manager relationship");
  text = text.replace(/\bRel\./gi, "relationship");
  text = text.replace(/\bLeague Avg\.?/gi, "league average");
  text = text.replace(/\bAvg\./gi, "average");
  text = text.replace(/\be\.g\.,?\s*/gi, "for example, ");
  text = text.replace(/\bi\.e\.,?\s*/gi, "that is, ");
  text = text.replace(/\betc\./gi, "and so on");
  text = text.replace(/\bvs\.?(?=\s|$)/gi, "versus");

  text = text.replace(/€\s*(\d+(?:\.\d+)?)\s*M(\+)?/gi, (_, num, plus) =>
    plus ? `${num} million euros or more` : `${num} million euros`,
  );
  text = text.replace(/€\s*(\d+(?:\.\d+)?)\s*k(\+)?/gi, (_, num, plus) =>
    plus ? `${num} thousand euros or more` : `${num} thousand euros`,
  );
  text = text.replace(/€\s*(\d+(?:,\d+)*(?:\.\d+)?)/g, "$1 euros");
  text = text.replace(/\$\s*(\d+(?:\.\d+)?)\s*M(\+)?/gi, (_, num, plus) =>
    plus ? `${num} million dollars or more` : `${num} million dollars`,
  );
  text = text.replace(/\$\s*(\d+(?:\.\d+)?)\s*k(\+)?/gi, (_, num, plus) =>
    plus ? `${num} thousand dollars or more` : `${num} thousand dollars`,
  );
  text = text.replace(/\$\s*(\d+(?:,\d+)*(?:\.\d+)?)/g, "$1 dollars");
  text = text.replace(/£\s*(\d+(?:\.\d+)?)\s*M(\+)?/gi, (_, num, plus) =>
    plus ? `${num} million pounds or more` : `${num} million pounds`,
  );
  text = text.replace(/£\s*(\d+(?:\.\d+)?)\s*k(\+)?/gi, (_, num, plus) =>
    plus ? `${num} thousand pounds or more` : `${num} thousand pounds`,
  );
  text = text.replace(/£\s*(\d+(?:,\d+)*(?:\.\d+)?)/g, "$1 pounds");

  text = text.replace(/(\d+(?:,\d+)*)\+/g, "$1 plus");
  text = text.replace(/\+\s*(\d+)/g, "plus $1");

  text = text.replace(/\bBallon d['’]Ors\b/gi, "Ballon dor awards");
  text = text.replace(/\bBallon d['’]Or\b/gi, "Ballon dor");
  text = text.replace(/\b1v1s\b/gi, "one on ones");
  text = text.replace(/\b1v1\b/gi, "one on one");
  text = text.replace(/\b50\/50\b/g, "fifty fifty");
  text = text.replace(/\b(\d+)-Sec\b/gi, "$1-second");
  text = text.replace(/\bJan\b/g, "January");
  text = text.replace(/\bAug\b/g, "August");
  text = text.replace(/\bDec\b/g, "December");

  text = text.replace(/\bClub XI\b/gi, "club starting eleven");
  text = text.replace(/\bStarting XI\b/gi, "starting eleven");
  text = text.replace(/\bXI\b/g, "starting eleven");
  text = text.replace(/\bFUT\b/g, "Ultimate Team");
  text = text.replace(/\bPAC\b/g, "Pace");
  text = text.replace(/\bSHO\b/g, "Shooting");
  text = text.replace(/\bPAS\b/g, "Passing");
  text = text.replace(/\bDRI\b/g, "Dribbling");
  text = text.replace(/\bDEF\b/g, "Defending");
  text = text.replace(/\bPHY\b/g, "Physical");
  text = text.replace(/\bGKs\b/g, "goalkeepers");
  text = text.replace(/\bGK\b/g, "goalkeeper");
  text = text.replace(/\bST\b/g, "striker");
  text = text.replace(/\bCF\b/g, "center forward");
  text = text.replace(/\bCB\b/g, "center back");
  text = text.replace(/\bCDM\b/g, "defensive midfielder");
  text = text.replace(/\bCAM\b/g, "attacking midfielder");
  text = text.replace(/\bCM\b/g, "central midfielder");
  text = text.replace(/\bLB\b/g, "left back");
  text = text.replace(/\bRB\b/g, "right back");
  text = text.replace(/\bLW\b/g, "left winger");
  text = text.replace(/\bRW\b/g, "right winger");

  text = text.replace(/\bOVR\/POT\b/g, "overall and potential");
  text = text.replace(/\bxG\/xA\b/g, "expected goals and expected assists");
  text = text.replace(/\bxG\b/g, "expected goals");
  text = text.replace(/\bxA\b/g, "expected assists");
  text = text.replace(/\bOVR\b/g, "overall");
  text = text.replace(/\bPOT\b/g, "potential");
  text = text.replace(/\bREP\s*(\d+)\s*plus/gi, "reputation $1 or higher");
  text = text.replace(/\bREP\b/g, "reputation");
  text = text.replace(/\bFFAR\b/g, "FIFA agent regulations");
  text = text.replace(/\bHQ\b/g, "headquarters");
  text = text.replace(/\bPR\b/g, "public relations");
  text = text.replace(/\bVAR\b/g, "V A R");
  text = text.replace(/\bKPIs\b/g, "key stats");
  text = text.replace(/\bKPI\b/g, "key stat");
  text = text.replace(/\bAction Points\s*\(AP\)/gi, "Action Points");
  text = text.replace(/\bAP\b/g, "Action Points");
  text = text.replace(/\bXP\b/g, "experience");
  text = text.replace(/\bUI\b/g, "interface");
  text = text.replace(/\bIQ\b/g, "I Q");
  text = text.replace(/\bU(\d{2})\b/g, "under $1");
  text = text.replace(/\bGOAT\b/g, "Greatest of All Time");
  text = text.replace(/\bDB\b/g, "database");

  text = text.replace(/\bInstant Sim\b/gi, "instant simulation");
  text = text.replace(/\bCareer Sim\b/gi, "career simulation");
  text = text.replace(/\bSeason Sims\b/gi, "season simulations");
  text = text.replace(/\bSeason Sim\b/gi, "season simulation");
  text = text.replace(/\bSim Tester\b/gi, "simulation tester");
  text = text.replace(/\bSimming\b/gi, "simulating");
  text = text.replace(/\bSim\b/g, "simulation");
  text = text.replace(/\bsim\b/g, "simulate");

  text = text.replace(/\s*&\s*/g, " and ");
  text = text.replace(/([a-zA-Z]+)\/([a-zA-Z]+)/g, "$1 or $2");

  text = text.replace(/,\s*and then,\s*/gi, ", and then ");
  text = text.replace(/\.\s*\./g, ".");
  text = text.replace(/,\s*,/g, ",");
  text = text.replace(/\s{2,}/g, " ").trim();

  if (text && !/[.!?]$/.test(text)) {
    text += ".";
  }

  return text;
}

function buildSpeechChunks(segments: NarrationSegment[]): SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  const MAX_LEN = 190;

  segments.forEach((seg, segIdx) => {
    const clean = formatTextForSpeech(seg.text);
    if (!clean) return;

    const rawChunks: string[] = [];
    if (clean.length <= MAX_LEN) {
      rawChunks.push(clean);
    } else {
      const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
      let buffer = "";

      const flushBuffer = () => {
        const trimmed = buffer.trim();
        if (trimmed) rawChunks.push(trimmed);
        buffer = "";
      };

      for (const sentence of sentences) {
        if (sentence.length > MAX_LEN) {
          flushBuffer();
          const clauses = sentence.split(/(?<=[,;:])\s+/).filter(Boolean);
          let clauseBuf = "";
          for (const clause of clauses) {
            if ((clauseBuf + " " + clause).trim().length > MAX_LEN && clauseBuf) {
              rawChunks.push(clauseBuf.trim());
              clauseBuf = clause;
            } else {
              clauseBuf = clauseBuf ? `${clauseBuf} ${clause}` : clause;
            }
          }
          if (clauseBuf.trim()) rawChunks.push(clauseBuf.trim());
          continue;
        }

        if ((buffer + " " + sentence).trim().length > MAX_LEN && buffer) {
          flushBuffer();
          buffer = sentence;
        } else {
          buffer = buffer ? `${buffer} ${sentence}` : sentence;
        }
      }
      flushBuffer();
    }

    const totalChars = Math.max(
      1,
      rawChunks.reduce((acc, c) => acc + c.length, 0),
    );
    let offset = 0;
    for (const chunkText of rawChunks) {
      chunks.push({
        segmentId: seg.id,
        segmentIndex: segIdx,
        text: chunkText,
        segmentCharStart: offset,
        segmentTotalChars: totalChars,
      });
      offset += chunkText.length;
    }
  });

  return chunks;
}

function clearTimers() {
  if (startGuardTimer !== null) {
    window.clearTimeout(startGuardTimer);
    startGuardTimer = null;
  }
  if (nextChunkTimer !== null) {
    window.clearTimeout(nextChunkTimer);
    nextChunkTimer = null;
  }
}

export function stopNarration(): void {
  activeSessionId += 1;
  clearTimers();
  activeUtterance = null;
  activeSegments = [];
  activeChunks = [];
  activeChunkIdx = -1;
  activeSegmentIdx = -1;
  activeSpokenCharIdx = 0;
  activeOnComplete = null;
  currentStatus = "idle";

  if (isNarrationSupported()) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore browser errors
    }
  }
  emitState();
}

export function pauseNarration(): void {
  if (!isNarrationSupported()) return;
  if (currentStatus !== "speaking") return;
  try {
    window.speechSynthesis.pause();
    currentStatus = "paused";
    emitState();
  } catch {
    stopNarration();
  }
}

export function resumeNarration(): void {
  if (!isNarrationSupported()) return;
  if (currentStatus !== "paused") return;
  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      currentStatus = "speaking";
      emitState();
      return;
    }
  } catch {
    // Fall through to restart current segment
  }
  if (activeSegments.length > 0 && activeSegmentIdx >= 0) {
    const remaining = activeSegments.slice(activeSegmentIdx);
    const doneCb = activeOnComplete || undefined;
    speakNarrationSegments(remaining, { onComplete: doneCb, force: true });
  } else {
    currentStatus = "idle";
    emitState();
  }
}

function speakChunkAt(
  sessionId: number,
  chunkIdx: number,
  useFallbackDefaultVoice = false,
): void {
  if (sessionId !== activeSessionId) return;
  if (!isNarrationSupported()) return;

  if (chunkIdx >= activeChunks.length) {
    clearTimers();
    activeUtterance = null;
    const doneCb = activeOnComplete;
    activeChunkIdx = -1;
    activeSegmentIdx = -1;
    activeSpokenCharIdx = 0;
    currentStatus = "idle";
    activeOnComplete = null;
    emitState();
    if (doneCb) doneCb();
    return;
  }

  const chunk = activeChunks[chunkIdx];
  const prefs = getNarrationPreferences();
  const utterance = new SpeechSynthesisUtterance(chunk.text);

  if (useFallbackDefaultVoice) {
    const localVoice = resolveVoice("", true);
    if (localVoice) {
      utterance.voice = localVoice;
      utterance.lang = localVoice.lang || "en-US";
    } else {
      utterance.lang = "en-US";
    }
  } else {
    const voice = resolveVoice(prefs.voiceURI, false);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-US";
    } else {
      utterance.lang = "en-US";
    }
  }

  utterance.rate = prefs.rate;
  utterance.pitch = 1.02;
  utterance.volume = prefs.volume;

  activeUtterance = utterance;
  activeChunkIdx = chunkIdx;
  activeSegmentIdx = chunk.segmentIndex;
  activeSpokenCharIdx = 0;
  emitState();

  let started = false;
  let settled = false;

  const advanceToNext = () => {
    if (settled || sessionId !== activeSessionId) return;
    settled = true;
    clearTimers();
    activeSpokenCharIdx = chunk.text.length;
    const nextChunk = activeChunks[chunkIdx + 1];
    const isSameSegment = nextChunk && nextChunk.segmentIndex === chunk.segmentIndex;
    nextChunkTimer = window.setTimeout(
      () => {
        speakChunkAt(sessionId, chunkIdx + 1, useFallbackDefaultVoice);
      },
      isSameSegment ? 14 : 85,
    );
  };

  utterance.onstart = () => {
    if (sessionId !== activeSessionId) return;
    started = true;
    narrationGesturePrimed = true;
    if (startGuardTimer !== null) {
      window.clearTimeout(startGuardTimer);
      startGuardTimer = null;
    }
    currentStatus = "speaking";
    activeSpokenCharIdx = 0;
    emitState();
  };

  utterance.onboundary = (ev) => {
    if (sessionId !== activeSessionId || settled) return;
    if (typeof ev.charIndex === "number" && ev.charIndex >= 0) {
      activeSpokenCharIdx = ev.charIndex;
      emitState();
    }
  };

  utterance.onpause = () => {
    if (sessionId !== activeSessionId) return;
    currentStatus = "paused";
    emitState();
  };

  utterance.onresume = () => {
    if (sessionId !== activeSessionId) return;
    currentStatus = "speaking";
    emitState();
  };

  utterance.onend = () => {
    advanceToNext();
  };

  utterance.onerror = (ev) => {
    if (settled || sessionId !== activeSessionId) return;
    clearTimers();
    const errCode = (ev as SpeechSynthesisErrorEvent)?.error;

    if (errCode === "canceled" || errCode === "interrupted") {
      settled = true;
      return;
    }

    if (errCode === "not-allowed") {
      settled = true;
      activeUtterance = null;
      currentStatus = "blocked";
      activeSegmentIdx = -1;
      activeSpokenCharIdx = 0;
      emitState();
      return;
    }

    if (!useFallbackDefaultVoice) {
      settled = true;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
      nextChunkTimer = window.setTimeout(() => {
        speakChunkAt(sessionId, chunkIdx, true);
      }, 20);
      return;
    }

    advanceToNext();
  };

  // Rapidly detect autoplay blocks or stalled remote voices on the opening chunk
  if (chunkIdx === 0) {
    startGuardTimer = window.setTimeout(() => {
      if (settled || sessionId !== activeSessionId) return;
      if (started || window.speechSynthesis.speaking) return;

      if (!useFallbackDefaultVoice && utterance.voice && !utterance.voice.localService) {
        settled = true;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        speakChunkAt(sessionId, 0, true);
        return;
      }

      if (!window.speechSynthesis.pending) {
        settled = true;
        activeUtterance = null;
        currentStatus = "blocked";
        activeSegmentIdx = -1;
        activeSpokenCharIdx = 0;
        emitState();
      }
    }, 480);
  }

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    settled = true;
    activeUtterance = null;
    currentStatus = "blocked";
    activeSegmentIdx = -1;
    activeSpokenCharIdx = 0;
    emitState();
  }
}

export function speakNarrationSegments(
  segments: NarrationSegment[],
  options?: {
    onComplete?: () => void;
    force?: boolean;
  },
): void {
  if (!isNarrationSupported()) return;

  const prefs = getNarrationPreferences();
  if (!prefs.enabled && !options?.force) {
    stopNarration();
    return;
  }

  const cleanSegments = segments.filter((s) => s.text && s.text.trim().length > 0);
  const chunks = buildSpeechChunks(cleanSegments);
  if (chunks.length === 0) {
    stopNarration();
    return;
  }

  ensureVoicesLoaded();
  activeSessionId += 1;
  const sessionId = activeSessionId;
  clearTimers();

  const wasActive =
    window.speechSynthesis.speaking || window.speechSynthesis.pending;
  if (wasActive) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  activeSegments = cleanSegments;
  activeChunks = chunks;
  activeChunkIdx = 0;
  activeSegmentIdx = 0;
  activeSpokenCharIdx = 0;
  activeOnComplete = options?.onComplete || null;
  currentStatus = "speaking";
  emitState();

  // Invoke synchronously on direct gestures or idle queues so audio starts in real time
  if (options?.force || !wasActive) {
    speakChunkAt(sessionId, 0, false);
  } else {
    nextChunkTimer = window.setTimeout(() => {
      speakChunkAt(sessionId, 0, false);
    }, 15);
  }
}

export function speakTestSample(): void {
  primeNarrationOnGesture();
  speakNarrationSegments(
    [
      {
        id: "test",
        text: "Hey there, welcome to Football Legacy. Voice narration is ready to walk you through every mode in real time.",
      },
    ],
    { force: true },
  );
}

export function extractReadableSegmentsFromElement(
  container: HTMLElement | null,
): NarrationSegment[] {
  if (!container) return [];
  const nodes = container.querySelectorAll<HTMLElement>("h2, h3, h4, p, li");
  const segments: NarrationSegment[] = [];
  const seen = new Set<string>();

  nodes.forEach((node, idx) => {
    if (node.closest("button")) return;
    const raw = (node.innerText || node.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!raw || raw.length < 5) return;
    if (/^[A-Z0-9\s·•-]{2,14}$/.test(raw) && raw.split(" ").length <= 2) return;
    if (seen.has(raw)) return;
    seen.add(raw);
    segments.push({ id: `guide-seg-${idx}`, text: raw });
  });

  return segments;
}

// Install first-gesture speechSynthesis unlocker immediately in browser contexts
installNarrationGestureUnlocker();
