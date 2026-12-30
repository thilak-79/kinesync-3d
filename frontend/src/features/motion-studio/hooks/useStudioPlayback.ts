import { useCallback, useEffect, useRef, useState } from 'react';
import type { MovementFrame, Repetition } from '../../../types/biomechanics';

export type PlaybackSpeed = 0.25 | 0.5 | 1 | 1.5 | 2;

export function useStudioPlayback(options: {
  frames: MovementFrame[];
  repetitions: Repetition[];
  currentTimeSec: number;
  setCurrentTimeSec: (t: number) => void;
  minTime: number;
  maxTime: number;
}) {
  const { frames, repetitions, currentTimeSec, setCurrentTimeSec, minTime, maxTime } = options;
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [selectedRepId, setSelectedRepId] = useState<number | null>(null);
  const [loopRep, setLoopRep] = useState(false);

  const timeRef = useRef(currentTimeSec);
  useEffect(() => {
    timeRef.current = currentTimeSec;
  }, [currentTimeSec]);

  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;

    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      const next = timeRef.current + dt;

      const activeRep = selectedRepId
        ? repetitions.find((r) => r.rep_id === selectedRepId)
        : null;

      if (loopRep && activeRep && next >= activeRep.end_s) {
        timeRef.current = activeRep.start_s;
        setCurrentTimeSec(activeRep.start_s);
      } else if (next >= maxTime) {
        timeRef.current = maxTime;
        setCurrentTimeSec(maxTime);
        setIsPlaying(false);
        return;
      } else {
        timeRef.current = next;
        setCurrentTimeSec(next);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, maxTime, loopRep, selectedRepId, repetitions, frames.length, setCurrentTimeSec]);

  const stepFrame = useCallback(
    (dir: -1 | 1) => {
      if (frames.length === 0) return;
      let idx = 0;
      let best = Infinity;
      for (let i = 0; i < frames.length; i += 1) {
        const d = Math.abs(frames[i].timestamp - timeRef.current);
        if (d < best) {
          best = d;
          idx = i;
        }
      }
      const nextIdx = Math.min(Math.max(idx + dir, 0), frames.length - 1);
      setIsPlaying(false);
      setCurrentTimeSec(frames[nextIdx].timestamp);
    },
    [frames, setCurrentTimeSec],
  );

  const jumpToRep = useCallback(
    (repId: number, target: 'start' | 'bottom' = 'start') => {
      const rep = repetitions.find((r) => r.rep_id === repId);
      if (!rep) return;
      setSelectedRepId(repId);
      setIsPlaying(false);
      setCurrentTimeSec(target === 'bottom' && rep.bottom_s !== null ? rep.bottom_s : rep.start_s);
    },
    [repetitions, setCurrentTimeSec],
  );

  return {
    isPlaying,
    togglePlay: () => setIsPlaying((p) => !p),
    restart: () => {
      setIsPlaying(false);
      setCurrentTimeSec(minTime);
    },
    speed,
    setSpeed,
    stepFrame,
    selectedRepId,
    setSelectedRepId,
    loopRep,
    setLoopRep,
    jumpToRep,
  };
}
