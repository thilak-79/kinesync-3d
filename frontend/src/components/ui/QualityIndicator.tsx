import type { QualityStatus } from '../../types/quality';

interface QualityIndicatorProps {
  status: QualityStatus;
}

const STATUS_CONFIG: Record<QualityStatus, { label: string; classes: string }> = {
  reliable: {
    label: 'Reliable',
    classes:
      'border-[var(--ks-status-reliable)]/40 bg-[var(--ks-status-reliable)]/10 text-[var(--ks-status-reliable)]',
  },
  review: {
    label: 'Review',
    classes:
      'border-[var(--ks-status-warning)]/40 bg-[var(--ks-status-warning)]/10 text-[var(--ks-status-warning)]',
  },
  unavailable: {
    label: 'Unavailable',
    classes:
      'border-[var(--ks-status-error)]/40 bg-[var(--ks-status-error)]/10 text-[var(--ks-status-error)]',
  },
};

export function QualityIndicator({ status }: QualityIndicatorProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
