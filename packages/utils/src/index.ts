// ──────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────

export const APP_NAME = 'PsychoAI';

export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const PASSWORD_RULES =
  'Password must be at least 8 characters with 1 uppercase, 1 lowercase, 1 digit, and 1 special character.';

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCK_DURATION_MINUTES = 15;

export const PAGINATION_DEFAULTS = Object.freeze({
  page: 1,
  limit: 20,
  maxLimit: 100,
});

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

/**
 * Clamp a pagination page/limit to valid ranges.
 */
export function clampPagination(page?: number, limit?: number) {
  const p = Math.max(1, page ?? PAGINATION_DEFAULTS.page);
  const l = Math.min(
    PAGINATION_DEFAULTS.maxLimit,
    Math.max(1, limit ?? PAGINATION_DEFAULTS.limit),
  );
  return { page: p, limit: l, skip: (p - 1) * l };
}

/**
 * Format a full name from first and last name.
 */
export function formatFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

/**
 * Calculate percentage, clamped to 0–100.
 */
export function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (value / total) * 100)) * 10) / 10;
}

/**
 * Sleep for a given number of milliseconds. Useful for retry backoff.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generate a time-based greeting.
 */
export function getGreeting(name: string): string {
  const hour = new Date().getHours();
  let period: string;
  if (hour < 12) period = 'Good morning';
  else if (hour < 17) period = 'Good afternoon';
  else period = 'Good evening';
  return `${period}, ${name}`;
}
