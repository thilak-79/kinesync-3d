import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--ks-radius-md)] border border-dashed border-[var(--ks-border-subtle)] px-6 py-10 text-center">
      <p className="text-sm font-medium text-[var(--ks-text-primary)]">{title}</p>
      <p className="mt-1 max-w-md text-xs text-[var(--ks-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
