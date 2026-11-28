const DAY_MS = 24 * 60 * 60 * 1000;

/** Days until the next Dec 25 (local time). 0 on Christmas day itself. */
export function daysUntilChristmas(now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let christmas = new Date(now.getFullYear(), 11, 25);
  if (today > christmas) christmas = new Date(now.getFullYear() + 1, 11, 25);
  return Math.round((christmas.getTime() - today.getTime()) / DAY_MS);
}

/** Milliseconds until the next local midnight (+1s margin). */
export function msUntilMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime() + 1000;
}
