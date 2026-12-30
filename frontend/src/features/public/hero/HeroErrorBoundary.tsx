import { Component, type ReactNode } from 'react';
import type { JointMap } from '../../../types/biomechanics';
import { PosePreview } from '../../motion-studio/PosePreview';

interface Props {
  fallbackJoints: JointMap;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class HeroErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="space-y-2 py-4 text-center">
          <p className="text-xs text-[var(--ks-status-warning)]">
            3D WebGL preview unavailable — showing 2D fallback.
          </p>
          <PosePreview joints={this.props.fallbackJoints} />
        </div>
      );
    }
    return this.props.children;
  }
}
