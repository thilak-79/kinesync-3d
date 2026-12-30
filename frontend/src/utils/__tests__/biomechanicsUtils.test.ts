import { describe, expect, it } from 'vitest';
import { generateSquatFrames } from '../../mocks/squatGenerator';
import { findNearestFrame } from '../findNearestFrame';
import { formatAngleDeg } from '../formatAngle';
import { formatTimeSec } from '../formatTime';

describe('biomechanics utilities', () => {
  it('formats valid zero-degree angle as 0.0° and null as Unavailable', () => {
    expect(formatAngleDeg(0)).toBe('0.0°');
    expect(formatAngleDeg(96.44)).toBe('96.4°');
    expect(formatAngleDeg(null)).toBe('Unavailable');
  });

  it('formats timestamps with tabular MM:SS.ss format', () => {
    expect(formatTimeSec(0)).toBe('00:00.00 s');
    expect(formatTimeSec(4.25)).toBe('00:04.25 s');
  });

  it('finds nearest frame by timestamp without assuming 30 FPS', () => {
    const frames25 = generateSquatFrames({ repCount: 1, fps: 25 });
    const nearest = findNearestFrame(frames25, 1.0);
    expect(nearest).not.toBeNull();
    expect(Math.abs((nearest?.timestamp ?? 0) - 1.0)).toBeLessThan(0.05);
  });
});
