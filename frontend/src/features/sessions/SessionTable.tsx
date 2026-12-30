import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { SessionSummary } from '../../types/session';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { QualityIndicator } from '../../components/ui/QualityIndicator';

interface SessionTableProps {
  sessions: SessionSummary[];
  onClearFilters?: () => void;
}

export function SessionTable({ sessions, onClearFilters }: SessionTableProps) {
  const navigate = useNavigate();

  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No matching sessions"
        description="Try adjusting your search query or quality filter."
        action={
          onClearFilters ? (
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--ks-border-subtle)] text-xs uppercase tracking-wider text-[var(--ks-text-secondary)]">
            <th className="py-3 pr-4 font-medium">Session ID</th>
            <th className="py-3 pr-4 font-medium">Exercise</th>
            <th className="py-3 pr-4 font-medium">Date</th>
            <th className="py-3 pr-4 font-medium">Duration</th>
            <th className="py-3 pr-4 font-medium">Reps</th>
            <th className="py-3 pr-4 font-medium">Quality</th>
            <th className="py-3 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--ks-border-subtle)]">
          {sessions.map((s) => (
            <tr
              key={s.id}
              className="hover:bg-[var(--ks-bg-panel-hover)]/60 transition-colors"
            >
              <td className="py-3 pr-4 font-medium text-[var(--ks-text-primary)]">
                <div>{s.id}</div>
                <div className="text-xs text-[var(--ks-text-secondary)]">
                  {s.source === 'synthetic' ? 'Synthetic demo' : 'Dual-view'}
                </div>
              </td>
              <td className="py-3 pr-4 text-[var(--ks-text-primary)]">
                {s.exercise}
              </td>
              <td className="py-3 pr-4 tabular-nums text-[var(--ks-text-secondary)]">
                {s.recorded_at}
              </td>
              <td className="py-3 pr-4 tabular-nums text-[var(--ks-text-primary)]">
                {s.duration_s.toFixed(1)} s
              </td>
              <td className="py-3 pr-4 tabular-nums text-[var(--ks-text-primary)]">
                {s.completed_reps}
              </td>
              <td className="py-3 pr-4">
                <QualityIndicator status={s.quality_status} />
              </td>
              <td className="py-3 text-right">
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/studio/${s.id}`)}
                >
                  <span>Review</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
