import { useMemo, useState } from 'react';
import type { MovementFrame } from '../types/biomechanics';
import { findNearestFrame } from '../utils/findNearestFrame';

/**
 * Single master timeline state (currentTimeSec) shared by all
 * Motion Studio components so pose, angles, phase, and cursor stay aligned.
 */
export function useTimeline(frames: MovementFrame[]) {
  const minTime = frames.length > 0 ? frames[0].timestamp : 0;
  const maxTime = frames.length > 0 ? frames[frames.length - 1].timestamp : 0;

  const [currentTimeSec, setCurrentTimeSec] = useState<number>(minTime);

  const clampedTime = Math.min(Math.max(currentTimeSec, minTime), maxTime);

  const activeFrame = useMemo(
    () => findNearestFrame(frames, clampedTime),
    [frames, clampedTime],
  );

  return {
    currentTimeSec: clampedTime,
    setCurrentTimeSec,
    minTime,
    maxTime,
    activeFrame,
  };
}
