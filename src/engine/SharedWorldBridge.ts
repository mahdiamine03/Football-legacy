/**
 * SharedWorldBridge.ts
 *
 * Lightweight public football-industry event bus that connects Agent Career and
 * Scout Career inside the same evolving Football Legacy universe.
 *
 * Confidentiality boundary:
 * - Only PUBLIC football-world signals are shared (completed transfers,
 *   publicly reported club recruitment needs, standout lower-league matches,
 *   expiring-contract market signals).
 * - Private scout dossiers, private club internal shortlists, and private
 *   agent representation fee terms are NEVER exposed across modes.
 */

export type SharedWorldEventType =
  | "TRANSFER_COMPLETED"
  | "CLUB_RECRUITMENT_NEED"
  | "BREAKOUT_PERFORMANCE"
  | "CONTRACT_EXPIRING_ALERT"
  | "AGENCY_MILESTONE"
  | "SCOUT_APPOINTMENT"
  | "MANAGERIAL_CHANGE"
  | "FINANCIAL_CRISIS"
  | "INDUSTRY_AWARD"
  | "RIVAL_SIGNING";

export interface SharedWorldPublicEvent {
  id: string;
  timestamp: number;
  dateLabel: string;
  sourceMode: "AGENT" | "SCOUT";
  type: SharedWorldEventType;
  headline: string;
  detail: string;
  clubName?: string;
  fromClubName?: string;
  playerName?: string;
  position?: string;
  league?: string;
  feeMillions?: number;
}

const STORAGE_KEY = "football_legacy_shared_world_events_v1";
const MAX_EVENTS = 60;

function readRawEvents(): SharedWorldPublicEvent[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRawEvents(events: SharedWorldPublicEvent[]): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(0, MAX_EVENTS)));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function publishSharedWorldEvent(
  event: Omit<SharedWorldPublicEvent, "id" | "timestamp">,
): SharedWorldPublicEvent {
  const full: SharedWorldPublicEvent = {
    ...event,
    id: `swe_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  const existing = readRawEvents();
  const deduped = existing.filter(
    (e) => !(e.headline === full.headline && e.dateLabel === full.dateLabel),
  );
  writeRawEvents([full, ...deduped]);
  return full;
}

export function getSharedWorldEvents(options?: {
  limit?: number;
  type?: SharedWorldEventType;
  excludeMode?: "AGENT" | "SCOUT";
}): SharedWorldPublicEvent[] {
  let list = readRawEvents();
  if (options?.type) {
    list = list.filter((e) => e.type === options.type);
  }
  if (options?.excludeMode) {
    list = list.filter((e) => e.sourceMode !== options.excludeMode);
  }
  return list.slice(0, options?.limit ?? 20);
}
