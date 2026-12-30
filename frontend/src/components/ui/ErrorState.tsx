import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function ErrorState({ title, description, action }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[var(--ks-radius-lg)] border border-[var(--ks-status-error)]/40 bg-[var(--ks-status-error)]/10 px-6 py-10 text-center"
    >
      <AlertTriangle className="mb-3 h-7 w-7 text-[var(--ks-status-error)]" />
      <h2 className="text-base font-semibold text-[var(--ks-text-primary)]">
        {title}
      </h2>
      <p className="mt-1 max-w-md text-sm text-[var(--ks-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
