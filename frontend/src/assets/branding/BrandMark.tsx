/**
 * Original minimal joint-and-segment brand mark for KineSync 3D.
 */
interface BrandMarkProps {
  collapsed?: boolean;
}

export function BrandMark({ collapsed = false }: BrandMarkProps) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="6"
          stroke="var(--ks-border-subtle)"
          strokeWidth="1.5"
        />
        <line
          x1="9"
          y1="7"
          x2="18"
          y2="14"
          stroke="var(--ks-accent-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="18"
          y1="14"
          x2="11"
          y2="21"
          stroke="var(--ks-accent-comparison)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="9" cy="7" r="2.5" fill="var(--ks-text-primary)" />
        <circle cx="18" cy="14" r="2.5" fill="var(--ks-accent-primary)" />
        <circle cx="11" cy="21" r="2.5" fill="var(--ks-accent-comparison)" />
      </svg>
      {!collapsed && (
        <div className="leading-tight">
          <span className="block text-sm font-semibold tracking-tight text-[var(--ks-text-primary)]">
            KineSync 3D
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-[var(--ks-text-secondary)]">
            Biomechanics
          </span>
        </div>
      )}
    </div>
  );
}
