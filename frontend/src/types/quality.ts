/**
 * Measurement quality types aligned with KineSync 3D backend contracts.
 */

export type QualityStatus = 'reliable' | 'review' | 'unavailable';

export interface MeasurementQuality {
  status: QualityStatus;
  reprojection_error_px: number | null;
  per_joint: Record<string, QualityStatus>;
  reasons: string[];
}
