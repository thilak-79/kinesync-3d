"""Version 1.0 data contract. Never substitute monocular world coordinates for 3D."""
from typing import Literal, Annotated
import math
from pydantic import BaseModel, ConfigDict, Field, FiniteFloat, model_validator

Quality = Literal["reliable", "review", "unavailable"]
Camera = Literal["A", "B"]
Source = Literal["synthetic", "calibrated_dual_view"]
Vec2 = tuple[FiniteFloat, FiniteFloat]
Vec3 = tuple[FiniteFloat, FiniteFloat, FiniteFloat]
Matrix3 = tuple[Vec3, Vec3, Vec3]
Nonnegative = Annotated[FiniteFloat, Field(ge=0)]
Probability = Annotated[FiniteFloat, Field(ge=0, le=1)]
SCHEMA_VERSION = "1.0"
KEY_JOINTS = tuple(f"{side}_{joint}" for side in ("left", "right")
                   for joint in ("shoulder", "hip", "knee", "ankle"))
JOINT_NAMES = ("nose", "left_eye_inner", "left_eye", "left_eye_outer",
               "right_eye_inner", "right_eye", "right_eye_outer", "left_ear", "right_ear",
               "mouth_left", "mouth_right", "left_shoulder", "right_shoulder",
               "left_elbow", "right_elbow", "left_wrist", "right_wrist",
               "left_pinky", "right_pinky", "left_index", "right_index",
               "left_thumb", "right_thumb", "left_hip", "right_hip", "left_knee",
               "right_knee", "left_ankle", "right_ankle", "left_heel",
               "right_heel", "left_foot_index", "right_foot_index")
class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

class CreateSession(StrictModel):
    label: str = Field(default="Squat session", min_length=1, max_length=100)
    athlete_code: str = Field(default="anonymous", min_length=1, max_length=50)
    exercise: Literal["squat"] = "squat"

class CameraGeometry(StrictModel):
    K: Matrix3
    D: list[FiniteFloat] = Field(min_length=4, max_length=14)
    R: Matrix3
    t: Vec3
    width: int = Field(gt=0, le=10000)
    height: int = Field(gt=0, le=10000)
    reprojection_rms_px: Nonnegative
    @model_validator(mode="after")
    def geometry(self):
        import numpy as np
        r = np.asarray(self.R)
        if not np.allclose(r @ r.T, np.eye(3), atol=0.015) or not np.isclose(np.linalg.det(r), 1, atol=0.015):
            raise ValueError("R must be a proper rotation matrix")
        if self.K[0][0] <= 0 or self.K[1][1] <= 0 or not np.allclose(self.K[2], [0,0,1], atol=1e-5):
            raise ValueError("Invalid K")
        if len(self.D) not in (4,5,8,12,14):
            raise ValueError("Unsupported OpenCV distortion vector size")
        return self

class CalibrationProfile(StrictModel):
    schema_version: Literal["1.0"] = "1.0"
    label: str = Field(min_length=1, max_length=100)
    units: Literal["m"] = "m"
    convention: Literal["right_handed_y_up"] = "right_handed_y_up"
    # x,z directions named explicitly by Neilavan in his calibration profile.
    axes_description: str = Field(min_length=5, max_length=400)
    cameras: dict[Camera, CameraGeometry]
    @model_validator(mode="after")
    def both(self):
        import numpy as np
        if set(self.cameras) != {"A","B"}:
            raise ValueError("Both A and B geometry are required")
        centres = [-(np.array(v.R).T @ np.array(v.t)) for v in self.cameras.values()]
        if np.linalg.norm(centres[0]-centres[1]) < 1e-4:
            raise ValueError("Camera centres coincide")
        return self

class CalibrationSelection(StrictModel):
    calibration_id: str = Field(pattern=r"^[0-9a-f]{32}$")

class SyncProfile(StrictModel):
    # B native time = scale * A native time + offset_s.
    method: Literal["audio", "manual", "audio_manual"]
    offset_s: FiniteFloat = Field(ge=-3600, le=3600)
    scale: FiniteFloat = Field(default=1, gt=0.95, lt=1.05)
    verified: bool = False
    reliability_score: Probability | None = None
    drift_detected: bool = False
    note: str = Field(default="", max_length=500)

class PoseLandmark(StrictModel):
    pixel: Vec2
    visibility: Probability | None = None
    presence: Probability | None = None

class PoseFrame(StrictModel):
    timestamp: Nonnegative
    landmarks: dict[str, PoseLandmark | None]

class PoseSequence(StrictModel):
    schema_version: Literal["1.0"] = "1.0"
    camera_id: Camera
    width: int = Field(gt=0)
    height: int = Field(gt=0)
    time_basis: Literal["first_decoded_video_frame"] = "first_decoded_video_frame"
    frames: list[PoseFrame] = Field(min_length=1, max_length=6000)
    @model_validator(mode="after")
    def increasing(self):
        check_times(self.frames)
        return self

class FrameQuality(StrictModel):
    status: Quality
    reprojection_error_px: Nonnegative | None = None
    per_joint: dict[str, Quality] = Field(default_factory=dict)
    reasons: list[str] = Field(default_factory=list)

class ReconstructionFrame(StrictModel):
    timestamp: Nonnegative
    joints: dict[str, Vec3 | None]
    quality: FrameQuality
    # Optional matched camera coordinates, accepted for synthetic input only.
    baseline_2d: dict[str, Vec2 | None] | None = None
    reference_angles: dict[str, Annotated[FiniteFloat, Field(ge=0, le=180)]] = Field(default_factory=dict)

class ReconstructionInput(StrictModel):
    schema_version: Literal["1.0"] = "1.0"
    source: Source
    units: Literal["m"] = "m"
    convention: Literal["right_handed_y_up"] = "right_handed_y_up"
    calibration_id: str | None = None
    # Camera A time at analysis t=0; B follows SyncProfile.
    camera_a_start_s: Nonnegative = 0
    baseline_camera: Camera = "A"
    frames: list[ReconstructionFrame] = Field(min_length=3, max_length=6000)
    @model_validator(mode="after")
    def validate_data(self):
        check_times(self.frames)
        if self.frames[0].timestamp > 1e-6:
            raise ValueError("Analysis timeline must begin at zero")
        if self.frames[-1].timestamp > 180:
            raise ValueError("MVP supports clips of at most 180 seconds")
        for fr in self.frames:
            if set(fr.joints)-set(JOINT_NAMES):
                raise ValueError("Joint names must match MediaPipe anatomical names")
        if self.source=="calibrated_dual_view":
            if not self.calibration_id:
                raise ValueError("Calibration profile ID required for calibrated input")
            for fr in self.frames:
                # External CV must supply reliable evidence for each usable point.
                if fr.baseline_2d is not None:
                    raise ValueError("Real baseline is derived from stored pose observations")
                if any(v is not None and k not in fr.quality.per_joint for k,v in fr.joints.items()):
                    raise ValueError("Per-joint quality required for all measured 3D points")
        return self

class AnalysisOptions(StrictModel):
    cutoff_hz: FiniteFloat = Field(default=3.0, gt=0, le=12)
    max_short_gap_s: FiniteFloat = Field(default=0.10, ge=0, le=0.25)
    max_frame_gap_s: FiniteFloat = Field(default=0.20, gt=0, le=0.5)
    position_spike_m: FiniteFloat = Field(default=0.15, gt=0, le=1)
    standing_angle_deg: FiniteFloat = Field(default=20, ge=0, le=45)
    start_angle_deg: FiniteFloat = Field(default=35, ge=10, le=90)
    bottom_angle_deg: FiniteFloat = Field(default=65, ge=20, le=150)
    reversal_deg: FiniteFloat = Field(default=8, gt=0, le=30)
    min_rep_s: FiniteFloat = Field(default=0.5, gt=0, le=10)
    min_coverage: Probability = 0.9
    baseline_min_visibility: Probability = 0.6
    max_baseline_time_error_s: FiniteFloat = Field(default=0.025, gt=0, le=0.1)
    @model_validator(mode="after")
    def thresholds(self):
        if not self.standing_angle_deg < self.start_angle_deg < self.bottom_angle_deg:
            raise ValueError("Standing < start < bottom angle required")
        return self

class PoseOptions(StrictModel):
    max_inference_fps: int = Field(default=30, ge=5, le=60)
    min_confidence: Probability = 0.5
    overlay: bool = True

def check_times(frames):
    ts=[f.timestamp for f in frames]
    if any(b <= a for a,b in zip(ts,ts[1:])):
        raise ValueError("Timestamps must be strictly increasing")
