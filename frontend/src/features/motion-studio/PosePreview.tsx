import type { JointMap, JointPosition } from '../../types/biomechanics';

interface PosePreviewProps {
  joints: JointMap;
  title?: string;
}

/**
 * Projects a 3D joint [x, y, z] (metres, y up, z forward) onto a 2D side-view SVG.
 * Returns null when the joint is missing so we never render it at [0,0,0].
 */
function projectSideView(pos: JointPosition): { x: number; y: number } | null {
  if (!pos) return null;
  const [, y, z] = pos;
  const svgX = 140 + z * 160;
  const svgY = 235 - y * 135;
  return { x: svgX, y: svgY };
}

export function PosePreview({
  joints,
  title = 'Side-view 2D skeletal preview (synthetic fixture)',
}: PosePreviewProps) {
  const shoulder = projectSideView(joints.left_shoulder);
  const hip = projectSideView(joints.left_hip);
  const knee = projectSideView(joints.left_knee);
  const ankle = projectSideView(joints.left_ankle);

  const segments: Array<[typeof shoulder, typeof shoulder, string]> = [
    [shoulder, hip, 'var(--ks-text-primary)'],
    [hip, knee, 'var(--ks-accent-primary)'],
    [knee, ankle, 'var(--ks-accent-comparison)'],
  ];

  const points = [
    { label: 'Shoulder', pt: shoulder },
    { label: 'Hip', pt: hip },
    { label: 'Knee', pt: knee },
    { label: 'Ankle', pt: ankle },
  ];

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 280 260"
        role="img"
        aria-label={title}
        className="w-full max-w-[280px] rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)]"
      >
        <line
          x1="24"
          y1="227"
          x2="256"
          y2="227"
          stroke="var(--ks-border-subtle)"
          strokeWidth="1.5"
        />

        {segments.map(([a, b, color], idx) =>
          a && b ? (
            <line
              key={idx}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ) : null,
        )}

        {points.map(({ label, pt }) =>
          pt ? (
            <circle
              key={label}
              cx={pt.x}
              cy={pt.y}
              r="5"
              fill="var(--ks-bg-panel)"
              stroke="var(--ks-accent-primary)"
              strokeWidth="2"
            >
              <title>{label}</title>
            </circle>
          ) : null,
        )}
      </svg>
      {!knee && (
        <p className="mt-2 text-xs text-[var(--ks-status-warning)]">
          Left knee joint unavailable at this timestamp — segment hidden.
        </p>
      )}
    </div>
  );
}
