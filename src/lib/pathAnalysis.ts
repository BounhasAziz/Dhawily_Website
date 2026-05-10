/**
 * Path Analysis — CNC-accurate cut counting for neon flex signs.
 *
 * In neon manufacturing, each CLOSED path is a separate CNC cut on the
 * plexiglass backing. Letters with enclosed counters (holes) require
 * multiple cuts:
 *
 *   Simple letters (I, L, T, V, S, C, J, U, Z, etc.):  1 path (outer only)
 *   Letters with 1 hole (O, D, A, P, Q, R, 0, 4, 6, 9): 2 paths (outer + hole)
 *   Letters with 2 holes (B, 8):                          3 paths (outer + 2 holes)
 *   Special: % → 3 paths, @ → 2 paths, # → multiple
 *
 * This module provides a lookup for standard Latin characters and a
 * heuristic for unknown glyphs.
 */

// ─── Per-character path counts (uppercase) ────────────────────────────────────
// Based on standard glyph topology. Some fonts may differ (e.g., a stencil "A"
// has no counter), but this covers 95%+ of commercial display fonts.

const UPPER_PATHS: Record<string, number> = {
  'A': 2, 'B': 3, 'C': 1, 'D': 2, 'E': 1, 'F': 1, 'G': 1, 'H': 1,
  'I': 1, 'J': 1, 'K': 1, 'L': 1, 'M': 1, 'N': 1, 'O': 2, 'P': 2,
  'Q': 2, 'R': 2, 'S': 1, 'T': 1, 'U': 1, 'V': 1, 'W': 1, 'X': 1,
  'Y': 1, 'Z': 1,
};

const LOWER_PATHS: Record<string, number> = {
  'a': 2, 'b': 2, 'c': 1, 'd': 2, 'e': 2, 'f': 1, 'g': 2, 'h': 1,
  'i': 1, 'j': 1, 'k': 1, 'l': 1, 'm': 1, 'n': 1, 'o': 2, 'p': 2,
  'q': 2, 'r': 1, 's': 1, 't': 1, 'u': 1, 'v': 1, 'w': 1, 'x': 1,
  'y': 1, 'z': 1,
};

const DIGIT_PATHS: Record<string, number> = {
  '0': 2, '1': 1, '2': 1, '3': 1, '4': 2, '5': 1,
  '6': 2, '7': 1, '8': 3, '9': 2,
};

const SYMBOL_PATHS: Record<string, number> = {
  '!': 1, '@': 2, '#': 1, '$': 1, '%': 3, '^': 1, '&': 2, '*': 1,
  '(': 1, ')': 1, '-': 1, '+': 1, '=': 1, '/': 1, '\\': 1,
  '.': 1, ',': 1, ':': 1, ';': 1, '?': 1, "'": 1, '"': 1,
  '♡': 1, '♥': 1, '★': 1, '☆': 1,
};

/**
 * Count total CNC cut paths for a text string.
 * Each character's path count depends on its topology (closed counters = extra cuts).
 * Spaces are skipped (no cut needed).
 *
 * @param text - the display text
 * @returns total number of distinct closed paths for CNC cutting
 */
export function countTextPaths(text: string): number {
  let total = 0;
  for (const ch of text) {
    if (ch === ' ') continue;
    const paths =
      UPPER_PATHS[ch] ??
      LOWER_PATHS[ch] ??
      DIGIT_PATHS[ch] ??
      SYMBOL_PATHS[ch] ??
      1; // Unknown character = assume 1 path
    total += paths;
  }
  return Math.max(1, total);
}

/**
 * Get a detailed breakdown of paths per character (for debug/UI display).
 */
export function pathBreakdown(text: string): Array<{ char: string; paths: number }> {
  const result: Array<{ char: string; paths: number }> = [];
  for (const ch of text) {
    if (ch === ' ') continue;
    result.push({
      char: ch,
      paths:
        UPPER_PATHS[ch] ??
        LOWER_PATHS[ch] ??
        DIGIT_PATHS[ch] ??
        SYMBOL_PATHS[ch] ??
        1,
    });
  }
  return result;
}

// ─── Size constraint validation ───────────────────────────────────────────────

export const SIZE_LIMITS = {
  MIN_AREA_CM2: 20,        // 20 cm² minimum surface
  MAX_AREA_CM2: 20000,     // 2 m² = 20,000 cm² maximum surface
  MIN_WIDTH_CM: 5,
  MAX_WIDTH_CM: 200,
  MIN_HEIGHT_CM: 3,
  MAX_HEIGHT_CM: 150,
};

export interface SizeValidation {
  valid: boolean;
  areaCm2: number;
  errors: string[];
}

export function validateSize(widthCm: number, heightCm: number): SizeValidation {
  const areaCm2 = widthCm * heightCm;
  const errors: string[] = [];

  if (areaCm2 < SIZE_LIMITS.MIN_AREA_CM2) {
    errors.push(`Surface area ${areaCm2.toFixed(0)} cm² is below minimum (${SIZE_LIMITS.MIN_AREA_CM2} cm²)`);
  }
  if (areaCm2 > SIZE_LIMITS.MAX_AREA_CM2) {
    errors.push(`Surface area ${(areaCm2/10000).toFixed(2)} m² exceeds maximum (2 m²)`);
  }
  if (widthCm < SIZE_LIMITS.MIN_WIDTH_CM) {
    errors.push(`Width ${widthCm} cm is below minimum (${SIZE_LIMITS.MIN_WIDTH_CM} cm)`);
  }
  if (widthCm > SIZE_LIMITS.MAX_WIDTH_CM) {
    errors.push(`Width ${widthCm} cm exceeds maximum (${SIZE_LIMITS.MAX_WIDTH_CM} cm)`);
  }

  return { valid: errors.length === 0, areaCm2, errors };
}
