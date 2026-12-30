import { Activity, Download } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { MOCK_SESSIONS } from '../../mocks/sessions';
import { formatAngleDeg } from '../../utils/formatAngle';
import { BiomechanicsCharts } from '../analytics/components/BiomechanicsCharts';
import { exportSessionPdf } from '../reports/exportService';

export function AthleteDashboardPreview() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const session = MOCK_SESSIONS[0];
  const initialRep = Number(searchParams.get('rep')) || session.repetitions[0]?.rep_id || 1;
  const [selectedRepId, setSelectedRepId] = useState<number>(initialRep);

  const activeRep =
    session.repetitions.find((r) => r.rep_id === selectedRepId) ?? session.repetitions[0];
  const activeTime = activeRep?.bottom_s ?? activeRep?.start_s ?? 0;

  const handleSelectRep = (repId: number) => {
    setSelectedRepId(repId);
    setSearchParams({ rep: String(repId) });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">My Squat Review</h1>
          <p className="text-xs text-[var(--ks-text-secondary)]">
            Athlete: {session.athlete_code} · {session.exercise} · {session.duration_s.toFixed(1)} s · {session.completed_reps} reps
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => exportSessionPdf(session)}>
            <Download className="h-3.5 w-3.5" />
            <span>Download Sample Report</span>
          </Button>
          <Button onClick={() => navigate(`/demo?rep=${selectedRepId}&t=${activeTime}`)}>
            <Activity className="h-4 w-4" />
            <span>Review in 3D</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {session.repetitions.map((rep) => (
          <Button
            key={rep.rep_id}
            variant={rep.rep_id === selectedRepId ? 'primary' : 'secondary'}
            onClick={() => handleSelectRep(rep.rep_id)}
          >
            Repetition {rep.rep_id}
          </Button>
        ))}
      </div>

      {activeRep && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Panel title="Selected Timestamp">
            <p className="text-lg font-semibold tabular-nums">{activeTime.toFixed(2)} s</p>
          </Panel>
          <Panel title="Left Knee Peak Flexion">
            <p className="text-lg font-semibold tabular-nums text-[var(--ks-accent-primary)]">
              {formatAngleDeg(activeRep.left_peak_deg)}
            </p>
          </Panel>
          <Panel title="Right Knee Peak Flexion">
            <p className="text-lg font-semibold tabular-nums text-[var(--ks-accent-comparison)]">
              {formatAngleDeg(activeRep.right_peak_deg)}
            </p>
          </Panel>
        </div>
      )}

      <Panel title="Movement Graph">
        <BiomechanicsCharts
          frames={session.frames}
          currentTimeSec={activeTime}
          onSelectTime={(t) => navigate(`/demo?rep=${selectedRepId}&t=${t}`)}
        />
      </Panel>
    </div>
  );
}
