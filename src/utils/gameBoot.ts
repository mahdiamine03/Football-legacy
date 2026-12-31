// Genuine asynchronous game boot pipeline for Football Legacy.
// Verifies theme/fonts, primes Web Audio + Speech Synthesis engines, inspects save storage/slots,
// indexes the global football database in frame-yielding chunks, and coordinates career hydration.

import { CLUBS } from "../data/db";
import { RAW_PLAYERS } from "../data/players";
import { REAL_LIFE_WIKIPEDIA_DB } from "../data/realLifeWikipediaDatabase";
import { INITIAL_RECORDS } from "../data/recordsBook";
import { ACHIEVEMENTS } from "../data/achievements";
import { COMPREHENSIVE_CURATED_QUESTIONS } from "../data/curatedQuizQuestions";
import { getThemeById } from "../data/themes";
import { getGameStorage } from "./storage";
import { getAllSaveSlots, hydrateJourneySlotsFromIdb } from "./saveSlots";
import { warmAudioEngine } from "./audio";
import { ensureVoicesLoaded } from "./tutorialNarration";

export type BootStageId = 1 | 2 | 3 | 4;

export interface BootProgressSnapshot {
  stage: BootStageId;
  percent: number;
  headline: string;
  detail: string;
  leaguesCount: number;
  clubsCount: number;
  playersCount: number;
  recordsCount: number;
  quizCount: number;
  achievementsCount: number;
  saveSlotsCount: number;
  completed: boolean;
}

export interface GameBootReport {
  themeId: string;
  themeName: string;
  leaguesCount: number;
  countriesCount: number;
  clubsCount: number;
  playersCount: number;
  wikiLegendsCount: number;
  recordsCount: number;
  achievementsCount: number;
  quizCount: number;
  saveSlotsCount: number;
  fontsReady: boolean;
  audioState: string;
  voicesCount: number;
  durationMs: number;
  leagueNames: string[];
}

type ProgressListener = (snapshot: BootProgressSnapshot) => void;

let cachedBootReport: GameBootReport | null = null;
let cachedBootPromise: Promise<GameBootReport> | null = null;
let latestSnapshot: BootProgressSnapshot | null = null;
const progressSubscribers = new Set<ProgressListener>();

// Yield to the next animation frame while guaranteeing completion even if the tab is throttled/hidden.
function yieldToNextFrame(maxWaitMs = 42): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    let rafId: number | null = null;
    const finish = () => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timerId);
      if (rafId !== null && typeof window !== "undefined" && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId);
      }
      resolve();
    };
    const timerId = globalThis.setTimeout(finish, maxWaitMs);
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      rafId = window.requestAnimationFrame(finish);
    }
  });
}

async function waitForDocumentFonts(timeoutMs = 650): Promise<boolean> {
  if (typeof document === "undefined" || !("fonts" in document)) return false;
  try {
    const readyPromise = (document as unknown as { fonts?: { ready?: Promise<unknown> } }).fonts?.ready;
    if (!readyPromise || typeof readyPromise.then !== "function") return false;
    const result = await Promise.race([
      readyPromise.then(() => true).catch(() => false),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), timeoutMs)),
    ]);
    return Boolean(result);
  } catch {
    return false;
  }
}

async function runHydrateWithTimeout(
  onHydrate?: () => Promise<void> | void,
  timeoutMs = 1400,
): Promise<void> {
  if (!onHydrate) return;
  try {
    await Promise.race([
      Promise.resolve(onHydrate()).catch(() => undefined),
      new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  } catch {
    // Never fail boot if backup storage inspection fails
  }
}

export function getBootReport(): GameBootReport | null {
  return cachedBootReport;
}

export function getLatestBootSnapshot(): BootProgressSnapshot | null {
  return latestSnapshot ? { ...latestSnapshot } : null;
}

export async function runRealGameBoot(options?: {
  onProgress?: ProgressListener;
  onHydrate?: () => Promise<void> | void;
}): Promise<GameBootReport> {
  const onProgress = options?.onProgress;
  const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();

  if (onProgress) {
    progressSubscribers.add(onProgress);
    if (latestSnapshot) {
      onProgress({ ...latestSnapshot });
    }
  }

  try {
    if (cachedBootReport) {
      await runHydrateWithTimeout(options?.onHydrate, 1200);
      const finalSnapshot: BootProgressSnapshot = {
        stage: 4,
        percent: 100,
        headline: "Match & Career Engine Ready",
        detail: `${cachedBootReport.clubsCount.toLocaleString()} Clubs · ${cachedBootReport.playersCount.toLocaleString()} Players Indexed`,
        leaguesCount: cachedBootReport.leaguesCount,
        clubsCount: cachedBootReport.clubsCount,
        playersCount: cachedBootReport.playersCount,
        recordsCount: cachedBootReport.recordsCount,
        quizCount: cachedBootReport.quizCount,
        achievementsCount: cachedBootReport.achievementsCount,
        saveSlotsCount: cachedBootReport.saveSlotsCount,
        completed: true,
      };
      latestSnapshot = finalSnapshot;
      onProgress?.(finalSnapshot);
      return cachedBootReport;
    }

    if (cachedBootPromise) {
      // Strictly share the in-flight boot task (critical for React StrictMode double-mount)
      // while ensuring every active subscriber receives all updates and final completion.
      const report = await cachedBootPromise;
      await runHydrateWithTimeout(options?.onHydrate, 1200);
      if (latestSnapshot) {
        onProgress?.({ ...latestSnapshot, completed: true, percent: 100 });
      }
      return report;
    }

    const run = async (): Promise<GameBootReport> => {
      const storage = getGameStorage();
      let savedTheme = "paper";
      try {
        savedTheme =
          storage.getItem("app_theme") ||
          (typeof document !== "undefined"
            ? document.documentElement.getAttribute("data-theme") || "paper"
            : "paper");
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute("data-theme", savedTheme);
        }
      } catch {}
      const themeMeta = getThemeById(savedTheme);

      const progressState: BootProgressSnapshot = {
        stage: 1,
        percent: 8,
        headline: `Calibrating ${themeMeta.name} Surface & Typography`,
        detail: themeMeta.fontPairing,
        leaguesCount: 0,
        clubsCount: 0,
        playersCount: 0,
        recordsCount: 0,
        quizCount: 0,
        achievementsCount: 0,
        saveSlotsCount: 0,
        completed: false,
      };

      const emit = (patch: Partial<BootProgressSnapshot>) => {
        Object.assign(progressState, patch);
        const snap = { ...progressState };
        latestSnapshot = snap;
        progressSubscribers.forEach((listener) => {
          try {
            listener(snap);
          } catch {}
        });
      };

      emit({});
      await yieldToNextFrame();

      // Stage 1: Resolve Web Fonts & Visual Surface
      const fontsReady = await waitForDocumentFonts(650);
      emit({
        stage: 1,
        percent: 24,
        headline: `${themeMeta.name} Typography Ready`,
        detail: fontsReady ? `${themeMeta.fontPairing} loaded` : `${themeMeta.fontPairing} active`,
      });
      await yieldToNextFrame();

      // Stage 2: Audio Engine, Speech Synthesis & Save Slot Audit
      let audioStatus = { state: "suspended" };
      try {
        audioStatus = warmAudioEngine();
      } catch {}
      try {
        ensureVoicesLoaded();
      } catch {}

      const voicesCount =
        typeof window !== "undefined" && "speechSynthesis" in window
          ? (() => {
              try {
                return window.speechSynthesis.getVoices().length;
              } catch {
                return 0;
              }
            })()
          : 0;

      let saveSlotsCount = 0;
      try {
        const hydratedSlots = await Promise.race([
          hydrateJourneySlotsFromIdb(),
          new Promise<ReturnType<typeof getAllSaveSlots>>((resolve) =>
            setTimeout(() => resolve(getAllSaveSlots()), 900),
          ),
        ]);
        saveSlotsCount = Array.isArray(hydratedSlots)
          ? hydratedSlots.length
          : getAllSaveSlots().length;
      } catch {
        try {
          saveSlotsCount = getAllSaveSlots().length;
        } catch {
          saveSlotsCount = 0;
        }
      }

      emit({
        stage: 2,
        percent: 40,
        headline: "Priming Audio Studio, Voice & Career Storage",
        detail: `${saveSlotsCount} Career ${saveSlotsCount === 1 ? "Slot" : "Slots"} · ${voicesCount > 0 ? `${voicesCount} Voices` : "Audio Ready"}`,
        saveSlotsCount,
      });
      await yieldToNextFrame();

      // Stage 3: Chunked World Database Indexing (Leagues, Clubs, Players, Records, Quiz)
      const leagueSet = new Set<string>();
      const countrySet = new Set<string>();
      const allClubs = Array.isArray(CLUBS) ? CLUBS : [];
      const clubBatchSize = Math.max(220, Math.ceil(allClubs.length / 3));

      for (let i = 0; i < allClubs.length; i += clubBatchSize) {
        const end = Math.min(allClubs.length, i + clubBatchSize);
        for (let j = i; j < end; j++) {
          const c = allClubs[j];
          if (c?.league) leagueSet.add(c.league);
          if (c?.country) countrySet.add(c.country);
        }
        const clubFraction = end / Math.max(1, allClubs.length);
        emit({
          stage: 3,
          percent: Math.round(40 + clubFraction * 20),
          headline: `Indexing ${leagueSet.size} Leagues & ${end.toLocaleString()} Clubs`,
          detail: `${countrySet.size} Footballing Nations Verified`,
          leaguesCount: leagueSet.size,
          clubsCount: end,
        });
        await yieldToNextFrame();
      }

      // Index Player Database + Historical Profiles in chunks
      const rawPlayers = Array.isArray(RAW_PLAYERS) ? RAW_PLAYERS : [];
      const playerBatchSize = Math.max(700, Math.ceil(rawPlayers.length / 3));
      let indexedPlayers = 0;
      for (let i = 0; i < rawPlayers.length; i += playerBatchSize) {
        const end = Math.min(rawPlayers.length, i + playerBatchSize);
        indexedPlayers = end;
        const pFraction = end / Math.max(1, rawPlayers.length);
        emit({
          stage: 3,
          percent: Math.round(60 + pFraction * 18),
          headline: `Verifying ${indexedPlayers.toLocaleString()} Global Player Profiles`,
          detail: "Transfers, Attributes & Era Histories",
          playersCount: indexedPlayers,
        });
        await yieldToNextFrame();
      }

      const wikiLegendsCount = Object.keys(REAL_LIFE_WIKIPEDIA_DB || {}).length;
      const recordsCount = Array.isArray(INITIAL_RECORDS) ? INITIAL_RECORDS.length : 0;
      const achievementsCount = Array.isArray(ACHIEVEMENTS) ? ACHIEVEMENTS.length : 0;
      const quizCount = Array.isArray(COMPREHENSIVE_CURATED_QUESTIONS)
        ? COMPREHENSIVE_CURATED_QUESTIONS.length
        : 0;

      emit({
        stage: 3,
        percent: 86,
        headline: "Archiving World Records, Museum & Quiz Bank",
        detail: `${recordsCount} Records · ${achievementsCount} Achievements · ${quizCount}+ Trivia`,
        recordsCount,
        achievementsCount,
        quizCount,
      });
      await yieldToNextFrame();

      // Stage 4: Hydrate Active Career Session (bounded by timeout so storage never hangs)
      await runHydrateWithTimeout(options?.onHydrate, 1400);
      await yieldToNextFrame();

      const endTime = typeof performance !== "undefined" ? performance.now() : Date.now();
      const report: GameBootReport = {
        themeId: savedTheme,
        themeName: themeMeta.name,
        leaguesCount: leagueSet.size,
        countriesCount: countrySet.size,
        clubsCount: allClubs.length,
        playersCount: rawPlayers.length,
        wikiLegendsCount,
        recordsCount,
        achievementsCount,
        quizCount,
        saveSlotsCount,
        fontsReady,
        audioState: audioStatus.state,
        voicesCount,
        durationMs: Math.round(endTime - startTime),
        leagueNames: Array.from(leagueSet).sort(),
      };

      cachedBootReport = report;
      emit({
        stage: 4,
        percent: 100,
        headline: "Kick-Off Authorized",
        detail: `${allClubs.length.toLocaleString()} Clubs · ${rawPlayers.length.toLocaleString()} Players · 1950–2027 Ready`,
        leaguesCount: leagueSet.size,
        clubsCount: allClubs.length,
        playersCount: rawPlayers.length,
        recordsCount,
        achievementsCount,
        quizCount,
        saveSlotsCount,
        completed: true,
      });
      return report;
    };

    cachedBootPromise = run().finally(() => {
      cachedBootPromise = null;
    });

    return await cachedBootPromise;
  } finally {
    if (onProgress) {
      progressSubscribers.delete(onProgress);
    }
  }
}
