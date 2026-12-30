import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface HeroControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onResetCamera: () => void;
}

export function HeroControls({
  isPlaying,
  onTogglePlay,
  onResetCamera,
}: HeroControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </Button>
        <Button
          variant="ghost"
          className="px-3 py-1.5 text-xs"
          onClick={onResetCamera}
          aria-label="Reset camera"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </Button>
      </div>
      <span className="text-xs text-[var(--ks-text-secondary)]">Drag to rotate</span>
    </div>
  );
}
