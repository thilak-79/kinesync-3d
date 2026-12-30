import { useEffect, useMemo, useRef, useState } from 'react';
import type { MovementFrame } from '../../../types/biomechanics';
import { findNearestFrame } from '../../../utils/findNearestFrame';
import { HERO_INITIAL_TIME_SEC } from './heroSceneConfig';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useSquatPlayback(
  frames: MovementFrame[],
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const minTime = frames.length > 0 ? frames[0].timestamp : 0;
  const maxTime = frames.length > 0 ? frames[frames.length - 1].timestamp : 0;
  const initialTime =
    HERO_INITIAL_TIME_SEC >= minTime && HERO_INITIAL_TIME_SEC <= maxTime
      ? HERO_INITIAL_TIME_SEC
      : minTime;

  const [currentTimeSec, setCurrentTimeSec] = useState<number>(initialTime);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [tabVisible, setTabVisible] = useState<boolean>(
    () => typeof document === 'undefined' || document.visibilityState === 'visible',
  );

  const timeRef = useRef(initialTime);
  useEffect(() => {
    timeRef.current = currentTimeSec;
  }, [currentTimeSec]);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (!isPlaying || !isVisible || !tabVisible || frames.length === 0) return;

    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      let next = timeRef.current + dt;
      if (next > maxTime) next = minTime;
      timeRef.current = next;
      setCurrentTimeSec(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isVisible, tabVisible, frames.length, minTime, maxTime]);

  const activeFrame = useMemo(
    () => findNearestFrame(frames, currentTimeSec),
    [frames, currentTimeSec],
  );

  return {
    currentTimeSec,
    isPlaying,
    togglePlay: () => setIsPlaying((p) => !p),
    activeFrame,
  };
}
