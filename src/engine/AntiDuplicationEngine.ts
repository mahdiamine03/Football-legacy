import { getGameStorage } from "../utils/storage";

const PERSISTENT_SEEN_KEY = "football_legacy_quiz_seen_fingerprints_v2";
const MAX_PERSISTENT_FINGERPRINTS = 450;

export class AntiDuplicationEngine {
  private static sessionSeenFingerprints: Set<string> = new Set();
  private static recentEntities: string[] = [];
  private static MAX_RECENT_ENTITIES = 20;
  private static initialized = false;

  private static ensureInitialized(): void {
    if (this.initialized) return;
    this.initialized = true;
    try {
      const raw = getGameStorage().getItem(PERSISTENT_SEEN_KEY);
      if (raw) {
        const parsed: string[] = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((fp) => this.sessionSeenFingerprints.add(fp));
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  private static persist(): void {
    try {
      const all = Array.from(this.sessionSeenFingerprints);
      const trimmed =
        all.length > MAX_PERSISTENT_FINGERPRINTS
          ? all.slice(all.length - MAX_PERSISTENT_FINGERPRINTS)
          : all;
      if (trimmed.length !== all.length) {
        this.sessionSeenFingerprints = new Set(trimmed);
      }
      getGameStorage().setItem(PERSISTENT_SEEN_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  }

  // Generate a robust semantic signature
  public static generateFingerprint(entity: string, category: string, subkey: string = ""): string {
    const cleanEntity = entity.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
    const cleanCategory = category.trim().toLowerCase();
    const cleanSub = subkey.trim().toLowerCase().replace(/[^a-z0-9]/g, "_");
    return `${cleanCategory}::${cleanEntity}::${cleanSub}`;
  }

  // Check if a question or entity was already used
  public static hasBeenSeen(fingerprint: string): boolean {
    this.ensureInitialized();
    return this.sessionSeenFingerprints.has(fingerprint);
  }

  // Check if this specific entity was seen recently (prevents multiple questions on the same player/club in a row)
  public static isEntityOverused(entityName: string): boolean {
    this.ensureInitialized();
    const clean = entityName.trim().toLowerCase();
    const count = this.recentEntities.filter((e) => e === clean).length;
    return count >= 2;
  }

  // Record that a question has been presented
  public static recordQuestion(fingerprint: string, entityName?: string): void {
    this.ensureInitialized();
    this.sessionSeenFingerprints.add(fingerprint);
    if (entityName) {
      this.recentEntities.push(entityName.trim().toLowerCase());
      if (this.recentEntities.length > this.MAX_RECENT_ENTITIES) {
        this.recentEntities.shift();
      }
    }
    this.persist();
  }

  // Clear session entity cooldown while preserving rolling history (unless full reset)
  public static resetSession(clearPersistent: boolean = false): void {
    this.recentEntities = [];
    if (clearPersistent) {
      this.sessionSeenFingerprints.clear();
      try {
        getGameStorage().removeItem(PERSISTENT_SEEN_KEY);
      } catch {
        // ignore
      }
    }
  }
}

