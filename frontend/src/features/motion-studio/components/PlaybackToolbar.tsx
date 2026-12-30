import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import type { PlaybackSpeed } from '../hooks/useStudioPlayback';

interface PlaybackToolbarProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  onStepFrame: (dir: -1 | 1) => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  loopRep: boolean;
  onToggleLoopRep: () => void;
  hasSelectedRep: boolean;
}

const SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 1, 1.5, 2];

export function PlaybackToolbar({
  isPlaying,
  onTogglePlay,
  onRestart,
  onStepFrame,
  speed,
  onSpeedChange,
  loopRep,
  onToggleLoopRep,
  hasSelectedRep,
}: PlaybackToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onTogglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </Button>
        <Button variant="secondary" onClick={onRestart} aria-label="Restart">
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          onClick={() => onStepFrame(-1)}
          aria-label="Previous frame"
        >
          <SkipBack className="h-4 w-4" />
        </Button>
        <Button
          variant="secondary"
          onClick={() => onStepFrame(1)}
          aria-label="Next frame"
        >
          <SkipForward className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              className={`rounded px-2 py-1 text-xs tabular-nums cursor-pointer ${
                speed === s
                  ? 'bg-[var(--ks-accent-primary)] text-[var(--ks-bg-canvas)] font-semibold'
                  : 'bg-[var(--ks-bg-canvas)] text-[var(--ks-text-secondary)] border border-[var(--ks-border-subtle)]'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ks-text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={loopRep}
            disabled={!hasSelectedRep}
            onChange={onToggleLoopRep}
          />
          Loop rep
        </label>
      </div>
    </div>
  );
}
