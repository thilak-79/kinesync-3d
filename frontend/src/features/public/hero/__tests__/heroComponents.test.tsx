import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MovementFrame } from '../../../../types/biomechanics';
import { HeroMeasurements } from '../HeroMeasurements';
import { prefersReducedMotion } from '../useSquatPlayback';

describe('Homepage 3D Hero helpers', () => {
  it('displays Unavailable instead of 0.0° when knee measurements are null', () => {
    const frame: MovementFrame = {
      timestamp: 3.8,
      camera_a_time_s: 3.8,
      camera_b_time_s: null,
      joints: {
        left_shoulder: [0, 1.4, 0],
        left_hip: [0, 0.9, 0],
        left_knee: null,
        left_ankle: [0, 0.06, 0],
        right_shoulder: [0.3, 1.4, 0],
        right_hip: [0.3, 0.9, 0],
        right_knee: [0.3, 0.5, 0.1],
        right_ankle: [0.3, 0.06, 0],
      },
      angles: {
        left_knee_flexion: null,
        right_knee_flexion: 92.5,
        left_trunk_thigh_angle: null,
        right_trunk_thigh_angle: 110,
        knee_difference: null,
      },
      quality: {
        status: 'review',
        reprojection_error_px: 2.1,
        per_joint: { left_knee: 'unavailable' },
        reasons: [],
      },
      phase: 'bottom',
      repetition_id: 2,
    };

    const view = render(<HeroMeasurements frame={frame} />);
    expect(view.getByText('Unavailable')).toBeTruthy();
    expect(view.getByText('92.5°')).toBeTruthy();
    expect(view.getByText('Rep 2')).toBeTruthy();
  });

  it('respects prefers-reduced-motion media query', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({ matches: true }),
    );
    expect(prefersReducedMotion()).toBe(true);
    vi.unstubAllGlobals();
  });
});
