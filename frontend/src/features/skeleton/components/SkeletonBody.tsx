import { Html } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import type { JointMap, JointPosition } from '../../../types/biomechanics';
import type { QualityStatus } from '../../../types/quality';
import { BONE_CONNECTIONS, JOINT_LABELS } from '../utils/boneConnections';

interface SkeletonBodyProps {
  joints: JointMap;
  perJointQuality: Record<string, QualityStatus>;
  selectedJoint: string | null;
  onSelectJoint: (jointName: string) => void;
  showLabels: boolean;
}

function BoneSegment({
  start,
  end,
  color,
  highlighted,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  highlighted: boolean;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize(),
    );
    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  if (length < 0.001) return null;

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[highlighted ? 0.022 : 0.015, highlighted ? 0.022 : 0.015, length, 12]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export function SkeletonBody({
  joints,
  perJointQuality,
  selectedJoint,
  onSelectJoint,
  showLabels,
}: SkeletonBodyProps) {
  const jointEntries = Object.entries(joints) as Array<[string, JointPosition]>;

  return (
    <group>
      {BONE_CONNECTIONS.map((conn) => {
        const a = joints[conn.from];
        const b = joints[conn.to];
        if (!a || !b) return null;

        const isHighlighted =
          selectedJoint === conn.from || selectedJoint === conn.to;
        const color = isHighlighted
          ? '#F4BF65'
          : conn.side === 'left'
            ? '#50E3C2'
            : conn.side === 'right'
              ? '#7FB7FF'
              : '#A6B6C9';

        return (
          <BoneSegment
            key={`${conn.from}-${conn.to}`}
            start={a}
            end={b}
            color={color}
            highlighted={isHighlighted}
          />
        );
      })}

      {jointEntries.map(([name, pos]) => {
        if (!pos) return null;
        const q = perJointQuality[name] ?? 'reliable';
        const isSelected = selectedJoint === name;
        const color = isSelected
          ? '#F4BF65'
          : q === 'review'
            ? '#F4BF65'
            : q === 'unavailable'
              ? '#F87171'
              : name.startsWith('left_')
                ? '#50E3C2'
                : '#7FB7FF';

        return (
          <mesh
            key={name}
            position={pos}
            onClick={(e) => {
              e.stopPropagation();
              onSelectJoint(name);
            }}
          >
            <sphereGeometry args={[isSelected ? 0.042 : 0.03, 16, 16]} />
            <meshStandardMaterial color={color} />
            {showLabels && JOINT_LABELS[name] && (
              <Html distanceFactor={4} position={[0, 0.06, 0]}>
                <span className="whitespace-nowrap rounded bg-[#0B111B]/85 px-1.5 py-0.5 text-[10px] text-[#F1F5F9] border border-[#28384A]">
                  {JOINT_LABELS[name]}
                </span>
              </Html>
            )}
          </mesh>
        );
      })}
    </group>
  );
}
