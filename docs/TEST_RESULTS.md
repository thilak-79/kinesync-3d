# Verification performed before packaging

Environment: Linux, Python 3.12.16, FastAPI 0.141.1, Pydantic 2.13.4, NumPy 2.3.5, SciPy 1.17.0, PyAV 19.1.0, MediaPipe 0.10.35. Repeat the dependency install/tests on Windows.

| Check | Observed result |
|---|---|
| unittest discover -s tests -v | 24 tests passed |
| Model download script | Version-1 Lite model checksum verified |
| Actual MediaPipe inference using a short video constructed from Google's official example still image, no audio | 15 sampled frames, 15 with detections, 33 landmark slots/frame |
| Diagnostic overlay decode | 15 frames; input last timestamp 0.933333 s, overlay last timestamp 0.933 s |
| API pose smoke test | Two uploads of the same permitted sample, both camera pose endpoints, both overlay endpoints passed |
| Running Uvicorn + HTTP smoke (scripts.demo) | Synthetic demo returned completed, 337 frames, 3 complete reps, 0 incomplete reps, coverage 1.0 |
| OpenAPI | 21 API paths generated |
| External reconstruction interface | Isolated virtual-input contract test passed; verified flow only, not actual geometry |

The example video, example image, MediaPipe model, local database and result files from those checks are excluded from the archive. The contracts folder contains only explicitly labelled synthetic fixtures.

The synthetic result is a mathematical software test. It establishes neither real-world movement accuracy nor participant performance. Actual phone recordings, validated calibration, synchronization, reconstruction, and independent reference experiments remain necessary. No Windows installation, remote GitHub push or live final demonstration was performed.
