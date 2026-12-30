interface InsightsPanelProps {
  insights?: string[];
  limitations?: string[];
}

export function InsightsPanel({ insights = [], limitations = [] }: InsightsPanelProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ks-accent-primary)]">
          Coaching Observations
        </h3>
        {insights.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--ks-text-secondary)]">
            No coaching observations supplied for this session.
          </p>
        ) : (
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[var(--ks-text-primary)]">
            {insights.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--ks-status-warning)]">
          Measurement Limitations
        </h3>
        {limitations.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--ks-text-secondary)]">
            No additional limitations reported.
          </p>
        ) : (
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-[var(--ks-text-secondary)]">
            {limitations.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
