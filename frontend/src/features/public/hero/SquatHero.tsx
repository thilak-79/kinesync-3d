import { lazy, Suspense, useRef, useState } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MOCK_SESSIONS } from '../../../mocks/sessions';
import { PosePreview } from '../../motion-studio/PosePreview';
import { HeroControls } from './HeroControls';
import { HeroErrorBoundary } from './HeroErrorBoundary';
import { HeroMeasurements } from './HeroMeasurements';
import { HERO_CAMERA_POSITION, HERO_CAMERA_TARGET } from './heroSceneConfig';
import { useSquatPlayback } from './useSquatPlayback';

const LazySquatScene = lazy(() =>
  import('./SquatScene').then((m) => ({ default: m.SquatScene })),
);

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function SquatHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [webglSupported] = useState(() => isWebGLSupported());

  const demoSession = MOCK_SESSIONS[0];
  const { isPlaying, togglePlay, activeFrame } = useSquatPlayback(
    demoSession.frames,
    containerRef,
  );

  const handleResetCamera = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(...HERO_CAMERA_POSITION);
    controls.target.set(...HERO_CAMERA_TARGET);
    controls.update();
  };

  if (!activeFrame) return null;

  return (
    <div
      ref={containerRef}
      className="rounded-[var(--ks-radius-lg)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-panel)] p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between text-xs text-[var(--ks-text-secondary)]">
        <span className="font-medium text-[var(--ks-text-primary)]">3D Squat Preview</span>
        <span className="text-[var(--ks-status-warning)]">Synthetic demo</span>
      </div>

      {webglSupported ? (
        <HeroErrorBoundary fallbackJoints={activeFrame.joints}>
          <Suspense
            fallback={
              <div className="flex h-[340px] sm:h-[400px] items-center justify-center rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[var(--ks-bg-canvas)] text-xs text-[var(--ks-text-secondary)]">
                Loading 3D skeleton...
              </div>
            }
          >
            <LazySquatScene frame={activeFrame} controlsRef={controlsRef} />
          </Suspense>
        </HeroErrorBoundary>
      ) : (
        <div className="space-y-2 py-2 text-center">
          <p className="text-xs text-[var(--ks-status-warning)]">
            2D fallback (WebGL unavailable)
          </p>
          <PosePreview joints={activeFrame.joints} />
        </div>
      )}

      <HeroMeasurements frame={activeFrame} />
      <HeroControls
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onResetCamera={handleResetCamera}
      />
    </div>
  );
}
