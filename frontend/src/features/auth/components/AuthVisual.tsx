import squatWireframe from '../../../assets/branding/squat-wireframe.jpg';

export function AuthVisual() {
  return (
    <div className="relative flex flex-col items-center justify-center">
      <img
        src={squatWireframe}
        alt="3D wireframe athlete performing a bodyweight squat with joint markers"
        className="ks-auth-athlete-mask w-full max-w-[520px] object-contain select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none -mt-12 flex items-center justify-center"
        style={{ transform: 'rotateX(70deg)' }}
      >
        <div className="flex h-16 w-80 items-center justify-center rounded-full border border-[#50E3C2]/45 shadow-[0_0_28px_rgba(80,227,194,0.25)]">
          <div className="h-10 w-56 rounded-full border border-[#50E3C2]/60" />
        </div>
      </div>
      <div className="mt-2 inline-flex items-center gap-2 text-xs text-[#CBD5E1]">
        <span className="h-2 w-2 rounded-full bg-[var(--ks-accent-primary)]" />
        <span>Bodyweight squat · Illustration</span>
      </div>
    </div>
  );
}
