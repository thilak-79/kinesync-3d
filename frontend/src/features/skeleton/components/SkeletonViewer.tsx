import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { JointMap } from '../../../types/biomechanics';
import type { QualityStatus } from '../../../types/quality';
import { Button } from '../../../components/ui/Button';
import { PosePreview } from '../../motion-studio/PosePreview';
import { SkeletonBody } from './SkeletonBody';

interface SkeletonViewerProps {
  joints: JointMap;
  rawJoints?: JointMap;
  perJointQuality: Record<string, QualityStatus>;
  selectedJoint: string | null;
  onSelectJoint: (jointName: string | null) => void;
}

type CameraPreset = 'front' | 'side' | 'top' | 'iso';

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  iso: [1.6, 1.3, 2.0],
  front: [0, 1.0, 2.4],
  side: [2.4, 1.0, 0],
  top: [0, 3.0, 0.01],
};

function isWebGLAvailable(): boolean {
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

export function SkeletonViewer({
  joints,
  rawJoints,
  perJointQuality,
  selectedJoint,
  onSelectJoint,
}: SkeletonViewerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [useRaw, setUseRaw] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());

  const activeJoints = useRaw && rawJoints ? rawJoints : joints;

  const setPreset = (preset: CameraPreset) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const pos = PRESET_POSITIONS[preset];
    controls.object.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(0, 0.8, 0);
    controls.update();
  };

  if (!webglSupported) {
    return (
      <div className="space-y-3">
        <p className="text-xs text-[var(--ks-status-warning)]">
          WebGL is unavailable in this environment — showing 2D side-view fallback.
        </p>
        <PosePreview joints={activeJoints} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['iso', 'front', 'side', 'top'] as CameraPreset[]).map((p) => (
            <Button
              key={p}
              variant="secondary"
              className="px-2.5 py-1 text-xs capitalize"
              onClick={() => setPreset(p)}
            >
              {p === 'iso' ? 'Reset' : p}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ks-text-secondary)]">
          <label className="inline-flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
            />
            Grid
          </label>
          <label className="inline-flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showAxes}
              onChange={(e) => setShowAxes(e.target.checked)}
            />
            Axes
          </label>
          <label className="inline-flex items-center gap-1 cursor-pointer">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => setShowLabels(e.target.checked)}
            />
            Labels
          </label>
          {rawJoints && (
            <label className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={useRaw}
                onChange={(e) => setUseRaw(e.target.checked)}
              />
              Raw
            </label>
          )}
          {selectedJoint && (
            <Button
              variant="ghost"
              className="px-2 py-0.5 text-xs"
              onClick={() => onSelectJoint(null)}
            >
              Clear joint
            </Button>
          )}
        </div>
      </div>

      <div className="h-[340px] w-full overflow-hidden rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)] bg-[#0B111B]">
        <Canvas
          camera={{ position: PRESET_POSITIONS.iso, fov: 45 }}
          onPointerMissed={() => onSelectJoint(null)}
        >
          <color attach="background" args={['#0B111B']} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[3, 5, 4]} intensity={0.9} />
          {showGrid && <gridHelper args={[4, 16, '#28384A', '#182638']} />}
          {showAxes && <axesHelper args={[0.5]} />}
          <SkeletonBody
            joints={activeJoints}
            perJointQuality={perJointQuality}
            selectedJoint={selectedJoint}
            onSelectJoint={(j) => onSelectJoint(j)}
            showLabels={showLabels}
          />
          <OrbitControls
            ref={controlsRef}
            target={[0, 0.8, 0]}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>
      </div>
    </div>
  );
}
