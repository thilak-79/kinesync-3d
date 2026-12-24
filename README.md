# KineSync 3D | Team Veytrix
University of Peradeniya · SpiritX 2.0

This repository starter covers **Thilakshan's AI/ML, biomechanics and FastAPI backend**. It includes working MediaPipe image-space inference, quality-aware 3D analytics, squat state machine, 2D comparison, deterministic coaching insights, local storage, HTTP API, JSON schemas, a synthetic fixture and tests.

**Important scope:** The calibrated 3D coordinates, audio alignment and camera parameters are supplied by Neilavan's computer vision module. Monisha owns the React application. No real reconstruction is fabricated as a fallback. A synthetic test session is always labelled `synthetic`.

## 1. Initial repository setup (Windows PowerShell)

Use Python 3.12 x64 and Git. The instructions assume the package was extracted to `Desktop\kinesync-3d` and you have no pre-existing team repo. If one exists, clone that repository, copy only the new files into your feature branch after inspecting conflicts, and skip initial repo creation.

From the extracted repository root:

```powershell
git --version
py -3.12 --version
git init -b main
git add README.md .gitignore contracts docs
git commit -m "Initialize KineSync 3D shared project contracts"
```

Create a new empty repository named `kinesync-3d` on GitHub. A private repo is recommended during development. **Do not initialize it with a README or license** if using the local initial commit. Replace `YOUR_GITHUB_USERNAME` with your actual account:

```powershell
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/kinesync-3d.git
git push -u origin main
git switch -c develop
git push -u origin develop
git switch -c feature/ai-backend
git add backend .github
git status
git commit -m "Implement AI pose and biomechanics backend"
git push -u origin feature/ai-backend
```

Alternative if GitHub CLI is already installed: after the initial commit and before adding an origin, run `gh auth login`, then `gh repo create kinesync-3d --private --source=. --remote=origin --push`; continue with `git switch -c develop`.

Invite Monisha and Neilavan in GitHub repository Settings → Collaborators. Open a pull request from `feature/ai-backend` to `develop`. Review test results, coordinate schema fixes, then merge. Members branch from the latest `develop` using `feature/frontend-visualization` and `feature/computer-vision`. Keep `main` stable and merge a tested release from develop later.

Do not commit recordings, consent records, models, tokens, local database files, virtual environments or private personal data.

## 2. Install dependencies

All commands below start at the repository root, except where stated.

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements-pose.txt
.\.venv\Scripts\python.exe -m scripts.download_model
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Using the full venv executable avoids changing PowerShell execution policy. If you prefer a traditional activated shell, run `.\.venv\Scripts\Activate.ps1` when permitted. For core analytics only, use `requirements.txt`; install `requirements-pose.txt` before video inference.

The download script uses the versioned official Pose Landmarker Lite model URL, verifies its SHA-256 checksum, and stores it in `backend/models`. The model file is not included or committed. Python 3.12 Linux dependencies and an official example image were tested during creation. Repeat the test suite on your Windows machine.

## 3. Launch backend and verify synthetic workflow

Terminal 1 (working directory `backend`):

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Use one Uvicorn worker; the local MVP uses process-local locking and background tasks. Open [Swagger UI](http://127.0.0.1:8000/docs).

Terminal 2 (working directory `backend`):

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
.\.venv\Scripts\python.exe -m scripts.demo
```

Expected synthetic test: 337 frames, 3 completed repetitions, 0 incomplete repetitions, source `synthetic`. Results are written to `data/demo_exports/synthetic_results.json` and `synthetic_results.csv`. The fixture is a virtual deterministic kinematic test, with an analytic reference. It is not evidence of human movement accuracy.

### Manual API smoke test

```powershell
$base = "http://127.0.0.1:8000/api"
$s = Invoke-RestMethod -Method Post -Uri "$base/sessions" -ContentType "application/json" -Body '{"label":"Synthetic test","athlete_code":"synthetic"}'
$id = $s.id
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/synthetic"
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/analyze" -ContentType "application/json" -Body '{}'
Invoke-RestMethod "$base/sessions/$id/status"
# Once status is completed:
$r = Invoke-RestMethod "$base/sessions/$id/results"
$r.source
$r.summary
$r.repetitions | Select-Object rep_id,status,duration_s,left_peak_deg,right_peak_deg
$r.insights
Invoke-WebRequest "$base/sessions/$id/export.csv" -OutFile "data/demo_exports/manual_result.csv"
```

The automated demo polls until completion; manual status checks can be repeated while processing.

## 4. Pose estimation with any authorized upright sample video

Use your own recording or a permitted sample. No dual-camera physical setup is necessary to verify the AI module.

```powershell
# Replace path with a real local video path
$video = "C:\Users\Master\Downloads\sample_squat.mp4"
.\.venv\Scripts\python.exe -m scripts.pose_cli "$video" --camera A --output data/pose_A.json --fps 30
```

The result contains timestamped image-pixel positions and visibility/presence for 33 landmark slots. Missing and out-of-frame points are null. An annotated MP4 appears at `data/pose_A.overlay.mp4` (silent diagnostic overlay, matching sampled timestamps). Add `--no-overlay` for faster tests. Inspect the output and watch the overlay for landmark identity and occlusion errors. Do not use monocular MediaPipe world coordinates as multiview reconstruction.

If a phone video contains display-rotation metadata, transcode to physically upright pixels with Neilavan's preprocessing and calibrate for the same resolution/orientation. Do not mirror, crop, or resize without recording the coordinate transform. The current decoder explicitly rejects rotation metadata and resolution changes.

### Test real pose over the API

```powershell
$base = "http://127.0.0.1:8000/api"
$s = Invoke-RestMethod -Method Post -Uri "$base/sessions" -ContentType "application/json" -Body '{"label":"Pose smoke test","athlete_code":"anonymous"}'
$id = $s.id
$videoA = "C:\Users\Master\Downloads\camera_a.mp4"
$videoB = "C:\Users\Master\Downloads\camera_b.mp4"
curl.exe -f -X POST "$base/sessions/$id/videos/A" -F "file=@$videoA"
curl.exe -f -X POST "$base/sessions/$id/videos/B" -F "file=@$videoB"
Invoke-RestMethod -Method Post -Uri "$base/sessions/$id/pose" -ContentType "application/json" -Body '{"max_inference_fps":30,"overlay":true}'
Invoke-RestMethod "$base/sessions/$id/status"
# Wait for pose_ready; monitor status if still processing.
Invoke-WebRequest "$base/sessions/$id/pose/A" -OutFile "data/pose_A.json"
Invoke-WebRequest "$base/sessions/$id/pose/B" -OutFile "data/pose_B.json"
Invoke-WebRequest "$base/sessions/$id/overlays/A" -OutFile "data/overlay_A.mp4"
```

For a single uploaded camera, POST to `/api/sessions/{id}/pose/A`. Pose readiness does not mean calibrated 3D is ready.

## 5. Integrate with both teammates

See [TEAM_INTEGRATION.md](docs/TEAM_INTEGRATION.md) for the exact schemas, APIs, timestamp conventions and the optional automated CV bridge.

Sequence for a real session:

1. Upload A and B to a new session and run pose extraction.
2. Neilavan computes valid camera calibration (same pixel coordinate system) and supplies the calibration JSON. Register via POST `/api/calibrations`; attach via PUT `/api/sessions/{id}/calibration`.
3. Neilavan supplies clap-based or manual synchronization JSON, verified by visible recording cues. POST to `/api/sessions/{id}/sync`.
4. GET `/api/sessions/{id}/integration` supplies both poses, selected calibration and verified time mapping. Neilavan reconstructs and returns the agreed `ReconstructionInput`.
5. POST reconstruction, then POST analyze. The backend can also call the local teammate Python function through `scripts.cv_bridge`, after that function has been implemented.
6. Monisha polls status, fetches results, renders the returned visualizations and exports the coach report.

The API returns the original and filtered measurements, per-frame quality flags, repeat metrics and comparison data. The frontend can start today from `contracts/synthetic_results.json` and switch to live results when ready.

## 6. Code map (Thilakshan)

| Module | File | Test |
|---|---|---|
| 1.1 Pose estimation | `processing/pose.py` | Pose CLI and API sample-video smoke |
| 1.2 Biomechanics | `processing/biomechanics.py` | Geometry, angle, velocity and ROM tests |
| 1.3 Repetition FSM | `processing/repetitions.py` | 3-rep fixture, incomplete, gaps |
| 1.4 Signal processing | `processing/filtering.py` | Short/long gaps, spike rejection |
| 1.5 2D vs 3D | `processing/comparison.py` | Paired angles, MAE/RMSE, references |
| 1.6 Insights | `processing/insights.py` | Quality & comparative observations |
| 1.7 Backend | `main.py`, `storage.py`, `schemas.py` | SQLite, API lifecycle and validation tests |
| Orchestration | `processing/pipeline.py` | Integration and export tests |

All Python paths in the table are relative to `backend/app`.

## 7. Development order and checkpoints

| Stage | Your action | Evidence |
|---|---|---|
| 1 | Run Git setup, dependency install and local API | Health returns ok |
| 2 | Run unit tests, inspect angle results and filter assumptions | All tests pass |
| 3 | Run MediaPipe sample-video CLI | JSON landmarks and overlay |
| 4 | Run synthetic API demo | 3 complete reps; CSV and JSON |
| 5 | Agree shared contracts with teammates | Schema fixtures and interface review |
| 6 | Run actual calibrated pipeline when teammate code is available | Real source, visual alignment and quality evidence |
| 7 | Collect independent references, measure error and time | Real experiment logs, no invented values |
| 8 | Commit, push PR, integrate develop branch | CI passes and reviewer can reproduce |

## 8. Update branch and share progress

After working in your feature branch:

```powershell
git status
git add backend contracts docs
git diff --cached --stat
git commit -m "Test and refine movement analysis and team integration"
git push
```

Before integrating later upstream work, commit or stash your own changes, then:

```powershell
git fetch origin
git switch feature/ai-backend
git merge origin/develop
# Resolve any merge conflicts carefully, then run tests from backend.
git push
```

Keep synthetic data clearly labelled and avoid publishing participant videos. Test actual camera inputs, projection consistency, frame alignment, angle error, failure recovery and user experience before competition submission.

## 9. Known engineering limits

- The rep thresholds, filter cutoff and spike detector are configurable pilot defaults, not validated coaching or clinical thresholds.
- Only one subject, squat analysis, a single local laptop and 180-second clips are supported. Typical trial duration should be 10–20 seconds.
- The 2D baseline is raw single-camera image geometry. The result also includes raw 3D comparison and the filtered 3D comparison. Compare independent ground truth on identical paired timestamps.
- Reliable 3D requires Neilavan's real calibration, synchronization and triangulation; the import endpoint cannot independently verify anatomical accuracy.
- Processing runs inside one server process. A restart marks unfinished work failed. Re-run the stage after a restart.
- No authentication is included. Bind to localhost; do not expose this local participant-data backend publicly. Network deployment needs authentication/access controls and a production worker.
- A generated overlay is diagnostic and has no audio. Use original videos for synchronization review.
- Repetition duration is from crossing the start-angle threshold to returning to standing. It does not measure the entire movement from the first subtle descent.
- A clip starting while bent is ignored until a new standing position is detected. Interrupted attempts after a detected start are marked incomplete.
- Geometry-aware smoothing preserves null at unreliable samples. Missing values are not presented as measured results.
- Frontend and real camera software integration, field accuracy and Windows-specific installation still need team testing.

## References
- [Google MediaPipe Pose Landmarker Python guide](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/python)
- [PyAV time and presentation timestamps](https://pyav.org/docs/stable/api/time.html)
- [FastAPI background tasks](https://fastapi.tiangolo.com/tutorial/background-tasks/)
- [FastAPI file uploads](https://fastapi.tiangolo.com/tutorial/request-files/)
- [GitHub importing local code](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
