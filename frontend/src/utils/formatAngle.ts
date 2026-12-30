/**
 * Format joint angle in degrees. Never displays null/missing as 0°.
 */
export function formatAngleDeg(angle: number | null): string {
  if (angle === null || Number.isNaN(angle)) {
    return 'Unavailable';
  }
  return `${angle.toFixed(1)}°`;
}

export function formatPhaseLabel(phase: string): string {
  return phase
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
