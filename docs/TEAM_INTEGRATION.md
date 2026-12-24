# Team integration contract | version 1.0

The schema JSON files in `contracts/` are the source of truth for request formats. `synthetic_reconstruction.json` and `synthetic_results.json` are synthetic fixtures. Share the contracts with Monisha and Neilavan before parallel implementation. If a schema changes, coordinate the change and regenerate the contracts.

## Shared conventions

- Single tracked person, one controlled squat trial per session. Use a participant code and keep recordings private.
- Each camera pose timestamp is seconds from that video's first decoded presentation frame (PTS). PyAV uses video PTS, preserving variable frame timing. Do not assume frame index / advertised FPS.
- `sync.scale` and `sync.offset_s` define the affine mapping **B native time = scale × A native time + offset_s**. Example: if the same clap occurs at A=1.0 s, B=1.4 s, offset=+0.4 s for scale=1.
- Neilavan's audio pipeline must adjust its extracted audio timeline to the same first-video-frame origin before computing the reported mapping. Verify at a visible clap and check drift at the end.
- Analysis timestamps begin at zero on the overlapping trial. If Camera A starts the analysed portion at native time 2.0 s, set `camera_a_start_s=2.0`. Each frontend frame includes `camera_a_time_s` and `camera_b_time_s` for playback.
- Pixel positions are [px, py], origin top-left, x right and y down, relative to the decoded image dimensions. Keep orientation, scaling and cropping consistent with calibration.
- 3D coordinates are [x,y,z] in metres, in a right-handed world coordinate system with y up. Specify positive x/z directions in the calibration profile. Extrinsics are world-to-camera: X_cam = R X_world + t. Convert the native ChArUco frame to the agreed up axis before exporting matrices and points; preserve internal consistency.
- Knee flexion = 180° minus the included hip–knee–ankle angle (straight = 0). Trunk–thigh angle = included shoulder–hip–knee angle, a geometric proxy. Left/right labels always refer to the athlete.
- `null` = unavailable. Every real non-null 3D position must have explicit per-joint quality; a frame marked unavailable invalidates its joint measurements. Conservative analytics also exclude individual review/unavailable joints. A review frame may contain eligible reliable points.
- Confidence indicators are model outputs/engineering scores rather than calibrated probabilities of correctness.
- Raw and filtered positions and measurements are preserved. The original raw coordinate dictionary may contain low-quality points for debugging; `raw_angles` use quality-screened, spike-rejected positions.
- A 2D baseline can be derived from the chosen side camera; no pseudo-3D MediaPipe world landmarks.

## Neilavan: integration workflow

1. Register calibration with POST /api/calibrations. Send K, D, R, t, image width/height for A and B, reprojection RMS, units, axes description. Server validates dimensions, rotation matrix and distinct virtual camera centres. It cannot certify the actual calibration.
2. Attach ID via PUT /api/sessions/{id}/calibration with `{"calibration_id":"returned_id"}`.
3. Save verified synchronization with POST /api/sessions/{id}/sync. Example (illustrative only):

```json
{"method":"audio_manual","offset_s":0.4,"scale":1.0,
 "verified":true,"reliability_score":0.95,"drift_detected":false,
 "note":"Sample shape; set verified only after a visible clap check"}
```

4. GET /api/sessions/{id}/integration. The response fields are `schema_version`, `session_id`, `calibration_id`, `calibration`, `sync`, `poses.A`, `poses.B`, `instructions`.
5. Implement your reconstruction algorithm. Align timestamped poses using the mapping and reject unreliable correspondences; undistort/triangulate in your calibrated geometry. Return `ReconstructionInput` matching the schema, including quality flags, all measured per-joint statuses, reprojection residual where available, and null points when unavailable.
6. POST /api/sessions/{id}/reconstruction. Then POST /api/sessions/{id}/analyze with an AnalysisOptions object ({} uses defaults).

Illustrative structure for a *single* real frame (a valid submission must contain at least three frames and matching registered calibration/pose inputs):

```json
{
 "schema_version":"1.0",
 "source":"calibrated_dual_view",
 "units":"m",
 "convention":"right_handed_y_up",
 "calibration_id":"replace_with_registered_id",
 "camera_a_start_s":2.0,
 "baseline_camera":"A",
 "frames":[
   {"timestamp":0.0,
    "joints":{"left_hip":[0.15,1.0,0.2],"left_knee":[0.2,0.55,0.24],"left_ankle":null},
    "quality":{"status":"review","reprojection_error_px":1.8,
      "per_joint":{"left_hip":"reliable","left_knee":"reliable","left_ankle":"unavailable"},
      "reasons":["ankle occluded"]},
    "reference_angles":{}}
 ]
}
```

Use real calculated values. Source label is explicit. Optional independent reference angles are accepted only when measured and timestamp matched; leave them empty otherwise. Synthetic fixtures are not human references. The real 2D baseline is computed from stored pose observations, so do not send baseline_2d for real inputs. Time mismatch above the configured tolerance produces a null baseline. The pipeline calculates both raw and filtered 3D comparisons.

### Automated bridge (optional after Neilavan writes code)

Place Neilavan's trusted Python module in the backend package or install it in the same virtual environment. Agree on an entrypoint that accepts the integration dictionary and returns a ReconstructionInput-compatible dictionary. The supplied local bridge invokes that callable, validates it, uploads the result and queues analysis. Example module name below is a future integration target, and is not present in this starter:

```powershell
.\.venv\Scripts\python.exe -m scripts.cv_bridge YOUR_SESSION_ID cv_pipeline.bridge:reconstruct
```

For JSON-file exchange instead, call the API with PowerShell once the teammate has actually exported the file:

```powershell
$base = "http://127.0.0.1:8000/api"
$id = "YOUR_SESSION_ID"
$cal = Invoke-RestMethod -Method Post -Uri "$base/calibrations" -ContentType "application/json" -InFile "data/calibration.json"
Invoke-RestMethod -Method Put -Uri "$base/sessions/$id/calibration" -ContentType "application/json" -Body (@{calibration_id=$cal.calibration_id} | ConvertTo-Json)
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/sync" -ContentType "application/json" -InFile "data/sync.json"
Invoke-WebRequest "$base/sessions/$id/integration" -OutFile "data/integration_bundle.json"
# Neilavan runs reconstruction and returns data/reconstruction.json.
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/reconstruction" -ContentType "application/json" -InFile "data/reconstruction.json"
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/analyze" -ContentType "application/json" -Body '{}'
```

## Monisha: frontend endpoint map

Local API base URL: http://127.0.0.1:8000/api

| Method / path | Use |
|---|---|
| GET /health | Backend health + model file present |
| POST /sessions | Create session (label, athlete_code, exercise) |
| GET /sessions | History |
| GET /sessions/{id}/status | Poll status, progress and stage message |
| POST /sessions/{id}/videos/A or B | Multipart upload, field file |
| GET /sessions/{id}/videos/A or B | Source video URL |
| GET /sessions/{id}/overlays/A or B | Diagnostic annotated video URL |
| POST /sessions/{id}/pose | Run pose extraction |
| GET /sessions/{id}/pose/A or B | Pixel observations |
| GET /calibrations | Available calibration profiles |
| POST /calibrations | Register computed profile |
| PUT /sessions/{id}/calibration | Select profile |
| POST /sessions/{id}/sync | Save actual verified sync |
| GET /sessions/{id}/sync | Read offset and drift |
| POST /sessions/{id}/reconstruction | Submit processed 3D data |
| POST /sessions/{id}/synthetic | Load clearly labelled test fixture |
| POST /sessions/{id}/analyze | Queue analysis, {} default |
| GET /sessions/{id}/results | Whole session result |
| GET /sessions/{id}/skeleton | 3D frames with quality and video time mapping |
| GET /sessions/{id}/analytics | Reps, summary, comparisons, repeatability, insights |
| GET /sessions/{id}/export.csv | Per-frame CSV |
| GET /sessions/{id}/export.json | Full JSON download |
| DELETE /sessions/{id} | Remove session and local files |

HTTP 202 means queued. Poll until pose_ready / completed / failed. Handle 404 prereqs, 409 busy/missing validation, 413 oversized file, 415 unsupported extension and 422 schema validation. Session statuses include created, processing, pose_ready, reconstruction_ready, completed, failed.

The result payload fields:

- `source`, `units`, `calibration_id`, `session_id`, `schema_version`, `options`.
- `frames[].timestamp`, `camera_a_time_s`, `camera_b_time_s`, `raw_joints`, `joints`, `angles`, `raw_angles`, `baseline_angles`, `quality`, `phase`, `measurements`, `joint_speed_m_s`.
- `repetitions[]` with status, start/bottom/end timestamps, peak left/right angles, duration and optional normalized curves (101 samples from 0–100%).
- `summary` counts, coverage and ROM; `comparison` paired differences and independent reference errors; `repeatability` within-session peak and curve variation; `insights` observations; `limitations`.
- Display a persistent indicator for source=synthetic. Display null as a chart gap and hide unsupported skeleton segments. Do not infer clinical risk from a numerical difference. Align video by camera-native timestamps.

For initial frontend tests, load `contracts/synthetic_results.json` directly. It contains synthetic geometry and analytics only; no corresponding original video is bundled. True synchronized replay requires genuine source videos and the valid time map.

## Analysis options

All options are configurable through POST analyze. Use `contracts/analysis_options.schema.json` or Swagger for types/defaults. The filter uses a 3 Hz provisional low-pass and rejects isolated position jumps when neighbours agree. A short internal gap can aid offline filtering but is restored to null in output. The default knee-flexion FSM has standing 20°, start 35°, bottom 65° and reversal 8° thresholds. These settings define software detection, not safe squat targets. Validate them experimentally.

## Regenerate fixtures and schemas

From backend:
```powershell
.\.venv\Scripts\python.exe -m scripts.export_contracts
```
