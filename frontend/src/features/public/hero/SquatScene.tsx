import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { MovementFrame } from '../../../types/biomechanics';
import { SkeletonBody } from '../../skeleton/components/SkeletonBody';
import {
  HERO_CAMERA_POSITION,
  HERO_CAMERA_TARGET,
  HERO_DPR,
} from './heroSceneConfig';

interface SquatSceneProps {
  frame: MovementFrame;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export function SquatScene({ frame, controlsRef }: SquatSceneProps) {
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(...HERO_CAMERA_POSITION);
    controls.target.set(...HERO_CAMERA_TARGET);
    controls.update();
  }, [controlsRef]);

  return (
    <div
      className="relative h-[340px] sm:h-[400px] w-full overflow-hidden rounded-[var(--ks-radius-md)] border border-[var(--ks-border-subtle)]"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, rgba(80, 227, 194, 0.10) 0%, rgba(11, 17, 27, 0.98) 70%)',
      }}
    >
      <Canvas
        dpr={HERO_DPR}
        camera={{ position: HERO_CAMERA_POSITION, fov: 42 }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[3, 5, 4]} intensity={0.95} />
        <directionalLight position={[-3, 3, -2]} intensity={0.35} color="#7FB7FF" />
        <gridHelper args={[4, 14, '#28384A', '#182638']} />
        <SkeletonBody
          joints={frame.joints}
          perJointQuality={frame.quality.per_joint}
          selectedJoint={null}
          onSelectJoint={() => {}}
          showLabels={false}
        />
        <OrbitControls
          ref={controlsRef}
          target={HERO_CAMERA_TARGET}
          enableZoom={false}
          enablePan={false}
          minDistance={1.4}
          maxDistance={4.2}
          maxPolarAngle={Math.PI / 2 - 0.04}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
}
