/**
 * Format seconds as MM:SS.d (e.g., 00:04.2) with tabular alignment.
 */
export function formatTimeSec(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const minStr = String(mins).padStart(2, '0');
  const secStr = secs.toFixed(2).padStart(5, '0');
  return `${minStr}:${secStr} s`;
}
