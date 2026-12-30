import type { Repetition } from '../../../types/biomechanics';
import { formatAngleDeg } from '../../../utils/formatAngle';
import { Button } from '../../../components/ui/Button';

interface RepComparisonTableProps {
  repetitions: Repetition[];
  selectedRepId: number | null;
  onJumpToRep: (repId: number, target: 'start' | 'bottom') => void;
}

export function RepComparisonTable({
  repetitions,
  selectedRepId,
  onJumpToRep,
}: RepComparisonTableProps) {
  if (repetitions.length === 0) {
    return (
      <p className="text-xs text-[var(--ks-text-secondary)]">
        No repetitions detected in this session.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-[var(--ks-border-subtle)] text-xs uppercase tracking-wider text-[var(--ks-text-secondary)]">
            <th className="py-2.5 pr-3 font-medium">Rep</th>
            <th className="py-2.5 pr-3 font-medium">Status</th>
            <th className="py-2.5 pr-3 font-medium">Duration</th>
            <th className="py-2.5 pr-3 font-medium">Peak Left</th>
            <th className="py-2.5 pr-3 font-medium">Peak Right</th>
            <th className="py-2.5 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--ks-border-subtle)]">
          {repetitions.map((rep) => {
            const isSelected = selectedRepId === rep.rep_id;
            return (
              <tr
                key={rep.rep_id}
                className={
                  isSelected
                    ? 'bg-[var(--ks-accent-primary)]/10'
                    : 'hover:bg-[var(--ks-bg-panel-hover)]/50'
                }
              >
                <td className="py-2.5 pr-3 font-semibold tabular-nums">
                  Rep {rep.rep_id}
                </td>
                <td className="py-2.5 pr-3 capitalize text-[var(--ks-text-secondary)]">
                  {rep.status}
                </td>
                <td className="py-2.5 pr-3 tabular-nums">
                  {rep.duration_s.toFixed(2)} s
                </td>
                <td className="py-2.5 pr-3 tabular-nums text-[var(--ks-accent-primary)]">
                  {formatAngleDeg(rep.left_peak_deg)}
                </td>
                <td className="py-2.5 pr-3 tabular-nums text-[var(--ks-accent-comparison)]">
                  {formatAngleDeg(rep.right_peak_deg)}
                </td>
                <td className="py-2.5 text-right">
                  <div className="inline-flex gap-1.5">
                    <Button
                      variant="secondary"
                      className="px-2.5 py-1 text-xs"
                      onClick={() => onJumpToRep(rep.rep_id, 'start')}
                    >
                      Start
                    </Button>
                    {rep.bottom_s !== null && (
                      <Button
                        variant="secondary"
                        className="px-2.5 py-1 text-xs"
                        onClick={() => onJumpToRep(rep.rep_id, 'bottom')}
                      >
                        Bottom
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
