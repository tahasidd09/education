const UNIT_MS: Record<string, number> = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/**
 * Parses simple duration strings like "15m", "30d", "12h" into milliseconds.
 * Used to compute refresh-token expiry consistently with the JWT `expiresIn` value.
 */
export function parseDuration(input: string): number {
  const match = /^(\d+)(ms|s|m|h|d)$/.exec(input.trim());
  if (!match) {
    throw new Error(`Invalid duration string: "${input}"`);
  }
  const [, valueStr, unit] = match;
  return Number(valueStr) * UNIT_MS[unit as string];
}
