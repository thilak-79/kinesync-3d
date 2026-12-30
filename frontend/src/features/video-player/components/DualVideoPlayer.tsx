import { useEffect, useRef } from 'react';
import type { MovementFrame } from '../../../types/biomechanics';

interface DualVideoPlayerProps {
  videoAUrl?: string;
  videoBUrl?: string;
  activeFrame: MovementFrame;
  isPlaying: boolean;
  playbackRate: number;
}

export function DualVideoPlayer({
  videoAUrl,
  videoBUrl,
  activeFrame,
  isPlaying,
  playbackRate,
}: DualVideoPlayerProps) {
  const refA = useRef<HTMLVideoElement>(null);
  const refB = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const videos = [
      { el: refA.current, time: activeFrame.camera_a_time_s },
      { el: refB.current, time: activeFrame.camera_b_time_s },
    ];
    for (const { el, time } of videos) {
      if (!el || time === null) continue;
      el.playbackRate = playbackRate;
      if (Math.abs(el.currentTime - time) > 0.08) {
        el.currentTime = time;
      }
      if (isPlaying && el.paused) {
        el.play().catch(() => {});
      } else if (!isPlaying && !el.paused) {
        el.pause();
      }
    }
  }, [activeFrame.camera_a_time_s, activeFrame.camera_b_time_s, isPlaying, playbackRate]);

  if (!videoAUrl && !videoBUrl) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      {videoAUrl && (
        <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-2">
          <div className="mb-1 flex items-center justify-between text-xs text-[var(--ks-text-secondary)]">
            <span>Camera A</span>
            <span className="tabular-nums">
              {activeFrame.camera_a_time_s !== null
                ? `${activeFrame.camera_a_time_s.toFixed(2)} s`
                : 'Unavailable'}
            </span>
          </div>
          <video ref={refA} src={videoAUrl} muted playsInline className="w-full rounded" />
        </div>
      )}
      {videoBUrl && (
        <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-2">
          <div className="mb-1 flex items-center justify-between text-xs text-[var(--ks-text-secondary)]">
            <span>Camera B</span>
            <span className="tabular-nums">
              {activeFrame.camera_b_time_s !== null
                ? `${activeFrame.camera_b_time_s.toFixed(2)} s`
                : 'Unavailable'}
            </span>
          </div>
          <video ref={refB} src={videoBUrl} muted playsInline className="w-full rounded" />
        </div>
      )}
    </div>
  );
}
