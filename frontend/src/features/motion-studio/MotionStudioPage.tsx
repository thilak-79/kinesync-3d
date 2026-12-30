import { ArrowLeft, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Session } from '../../types/session';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/ErrorState';
import { Panel } from '../../components/ui/Panel';
import { useSession } from '../../hooks/useSession';
import { useTimeline } from '../../hooks/useTimeline';
import { BiomechanicsCharts } from '../analytics/components/BiomechanicsCharts';
import { InsightsPanel } from '../analytics/components/InsightsPanel';
import { RepComparisonTable } from '../analytics/components/RepComparisonTable';
import {
  exportSessionCsv,
  exportSessionJson,
  exportSessionPdf,
} from '../reports/exportService';
import { SkeletonViewer } from '../skeleton/components/SkeletonViewer';
import { DualVideoPlayer } from '../video-player/components/DualVideoPlayer';
import { PlaybackToolbar } from './components/PlaybackToolbar';
import { useStudioPlayback } from './hooks/useStudioPlayback';
import { MeasurementsPanel } from './MeasurementsPanel';
import { Timeline } from './Timeline';

export function MotionStudioPage({ demoSession }: { demoSession?: Session }) {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fetched = useSession(demoSession ? undefined : sessionId);
  const session = demoSession ?? fetched.session;
  const loading = demoSession ? false : fetched.loading;
  const error = demoSession ? null : fetched.error;
  const { currentTimeSec, setCurrentTimeSec, minTime, maxTime, activeFrame } =
    useTimeline(session?.frames ?? []);
  const [selectedJoint, setSelectedJoint] = useState<string | null>(null);

  useEffect(() => {
    const tParam = searchParams.get('t');
    if (tParam !== null) {
      const parsed = Number(tParam);
      if (Number.isFinite(parsed)) setCurrentTimeSec(parsed);
    }
  }, [searchParams, setCurrentTimeSec]);

  const playback = useStudioPlayback({
    frames: session?.frames ?? [],
    repetitions: session?.repetitions ?? [],
    currentTimeSec,
    setCurrentTimeSec,
    minTime,
    maxTime,
  });

  if (loading) {
    return (
      <Panel>
        <p className="text-sm text-[var(--ks-text-secondary)]">
          Loading Motion Studio session...
        </p>
      </Panel>
    );
  }

  if (error || !session || !activeFrame) {
    return (
      <ErrorState
        title="Session unavailable"
        description={error ?? 'Could not load frames for this session.'}
        action={
          <Button variant="secondary" onClick={() => navigate('/history')}>
            Back to Session History
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-[var(--ks-text-primary)]">
              {session.label}
            </h2>
            <span className="rounded-full border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)] px-2.5 py-0.5 text-xs text-[var(--ks-text-secondary)]">
              {session.id}
            </span>
            {session.source === 'synthetic' && (
              <span className="rounded-full border border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 px-2.5 py-0.5 text-xs text-[var(--ks-status-warning)]">
                Synthetic demo
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[var(--ks-text-secondary)]">
            {session.notes}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => exportSessionPdf(session)}>
            <Download className="h-3.5 w-3.5" />
            <span>PDF</span>
          </Button>
          <Button variant="secondary" onClick={() => exportSessionCsv(session)}>
            <span>CSV</span>
          </Button>
          <Button variant="secondary" onClick={() => exportSessionJson(session)}>
            <span>JSON</span>
          </Button>
          <Button variant="ghost" onClick={() => navigate('/history')}>
            <ArrowLeft className="h-4 w-4" />
            <span>Sessions</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title="Interactive 3D Skeleton"
          subtitle="Click any joint to inspect · Drag to orbit · Scroll to zoom"
          className="lg:col-span-2"
        >
          <div className="space-y-4">
            <DualVideoPlayer
              videoAUrl={session.video_a_url}
              videoBUrl={session.video_b_url}
              activeFrame={activeFrame}
              isPlaying={playback.isPlaying}
              playbackRate={playback.speed}
            />
            <SkeletonViewer
              joints={activeFrame.joints}
              rawJoints={activeFrame.raw_joints}
              perJointQuality={activeFrame.quality.per_joint}
              selectedJoint={selectedJoint}
              onSelectJoint={setSelectedJoint}
            />
            <PlaybackToolbar
              isPlaying={playback.isPlaying}
              onTogglePlay={playback.togglePlay}
              onRestart={playback.restart}
              onStepFrame={playback.stepFrame}
              speed={playback.speed}
              onSpeedChange={playback.setSpeed}
              loopRep={playback.loopRep}
              onToggleLoopRep={() => playback.setLoopRep((v) => !v)}
              hasSelectedRep={playback.selectedRepId !== null}
            />
            <Timeline
              currentTimeSec={currentTimeSec}
              minTime={minTime}
              maxTime={maxTime}
              onChange={setCurrentTimeSec}
            />
          </div>
        </Panel>

        <Panel
          title="Frame Measurements"
          subtitle={selectedJoint ? `Selected: ${selectedJoint}` : 'Synchronized to master timeline'}
        >
          <MeasurementsPanel frame={activeFrame} />
        </Panel>
      </div>

      <Panel title="Synchronized Movement Analytics">
        <BiomechanicsCharts
          frames={session.frames}
          currentTimeSec={currentTimeSec}
          onSelectTime={setCurrentTimeSec}
        />
      </Panel>

      <Panel title="Repetition Comparison">
        <RepComparisonTable
          repetitions={session.repetitions}
          selectedRepId={playback.selectedRepId}
          onJumpToRep={playback.jumpToRep}
        />
      </Panel>

      <InsightsPanel
        insights={session.insights}
        limitations={session.limitations}
      />
    </div>
  );
}
