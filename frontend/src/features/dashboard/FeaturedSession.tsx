import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Session } from '../../types/session';
import { findNearestFrame } from '../../utils/findNearestFrame';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { QualityIndicator } from '../../components/ui/QualityIndicator';
import { AnglePreviewChart } from '../motion-studio/AnglePreviewChart';
import { PosePreview } from '../motion-studio/PosePreview';

interface FeaturedSessionProps {
  session: Session;
}

export function FeaturedSession({ session }: FeaturedSessionProps) {
  const navigate = useNavigate();
  const previewTimeSec = 1.6;
  const frame = findNearestFrame(session.frames, previewTimeSec);

  return (
    <Panel
      title={`Featured Session · ${session.label}`}
      subtitle={`${session.exercise} · ${session.id} · ${session.recorded_at}`}
      actions={
        <div className="flex items-center gap-2">
          {session.source === 'synthetic' && (
            <span className="rounded-full border border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 px-2.5 py-0.5 text-xs text-[var(--ks-status-warning)]">
              Synthetic demo
            </span>
          )}
          <QualityIndicator status={session.quality_status} />
          <Button onClick={() => navigate(`/studio/${session.id}`)}>
            <span>Open Review</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center">
          {frame && (
            <PosePreview
              joints={frame.joints}
              title={`Side-view pose at ${previewTimeSec.toFixed(1)} s`}
            />
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-2">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
              <div className="text-xs text-[var(--ks-text-secondary)]">Duration</div>
              <div className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ks-text-primary)]">
                {session.duration_s.toFixed(1)} s
              </div>
            </div>
            <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
              <div className="text-xs text-[var(--ks-text-secondary)]">Repetitions</div>
              <div className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ks-text-primary)]">
                {session.completed_reps}
              </div>
            </div>
            <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-3">
              <div className="text-xs text-[var(--ks-text-secondary)]">Preview Time</div>
              <div className="mt-0.5 text-base font-semibold tabular-nums text-[var(--ks-text-primary)]">
                {previewTimeSec.toFixed(2)} s
              </div>
            </div>
          </div>

          <AnglePreviewChart
            frames={session.frames}
            currentTimeSec={previewTimeSec}
            height={160}
          />
        </div>
      </div>
    </Panel>
  );
}
