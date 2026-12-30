import { ArrowRight, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { QualityIndicator } from '../../components/ui/QualityIndicator';
import { MOCK_SESSIONS } from '../../mocks/sessions';
import { BiomechanicsCharts } from '../analytics/components/BiomechanicsCharts';
import { RepComparisonTable } from '../analytics/components/RepComparisonTable';
import { exportSessionCsv, exportSessionPdf } from '../reports/exportService';

export function CoachDashboardPreview() {
  const navigate = useNavigate();
  const primary = MOCK_SESSIONS[0];
  const occlusion = MOCK_SESSIONS[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Coach Dashboard Preview</h1>
          <p className="text-xs text-[var(--ks-text-secondary)]">
            Synthetic coach workspace — review repetitions, inspect quality flags, and export sample reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => exportSessionPdf(primary)}>
            <Download className="h-3.5 w-3.5" />
            <span>Sample PDF</span>
          </Button>
          <Button variant="secondary" onClick={() => exportSessionCsv(primary)}>
            <span>Sample CSV</span>
          </Button>
          <Button onClick={() => navigate('/demo')}>
            <span>Open Motion Studio</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[primary, occlusion].map((s) => (
          <Panel
            key={s.id}
            title={s.label}
            subtitle={`${s.id} · ${s.duration_s.toFixed(1)} s · ${s.completed_reps} reps`}
            actions={<QualityIndicator status={s.quality_status} />}
          >
            <p className="text-xs text-[var(--ks-text-secondary)]">{s.notes}</p>
          </Panel>
        ))}
      </div>

      <Panel title="Official Synthetic Fixture — Knee Flexion">
        <BiomechanicsCharts
          frames={primary.frames}
          currentTimeSec={5.3}
          onSelectTime={(t) => navigate(`/demo?t=${t}`)}
        />
      </Panel>

      <Panel title="Repetition Comparison (KS-SYN-001)">
        <RepComparisonTable
          repetitions={primary.repetitions}
          selectedRepId={null}
          onJumpToRep={(repId, target) => {
            const rep = primary.repetitions.find((r) => r.rep_id === repId);
            const t = target === 'bottom' && rep?.bottom_s !== null ? rep?.bottom_s : rep?.start_s;
            navigate(`/demo?rep=${repId}&t=${t ?? 0}`);
          }}
        />
      </Panel>
    </div>
  );
}
