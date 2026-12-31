let _seq = 0;

/**
 * Generates a collision-proof ID even when called multiple times within the same millisecond.
 * Preserves the exact prefix so any startsWith/prefix checks remain compatible.
 */
export function makeUniqueId(prefix: string): string {
  _seq = (_seq + 1) % 1_000_000;
  return `${prefix}_${Date.now()}_${_seq.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
