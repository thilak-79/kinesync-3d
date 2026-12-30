# KineSync 3D — Integration Checklist

## Implemented by Member 2 (Frontend)
- Feature-based React + TypeScript + Vite workstation (`Dashboard`, `New Analysis`, `Calibration`, `Video Sync`, `Motion Studio`, `Session History`, `Settings`).
- Interactive Three.js 3D skeleton (`SkeletonViewer`, `SkeletonBody`) with WebGL fallback.
- Synchronized Recharts analytics (`BiomechanicsCharts`) and `RepComparisonTable`.
- Offline A4 PDF, CSV, and JSON report exports (`exportService.ts`).
- Strict `calibration.schema.json` and `reconstruction.schema.json` validators.
- Typed FastAPI client (`apiClient.ts`) and `fastApiSessionService.ts`.

## Automatically Tested
- `biomechanicsUtils.test.ts`: angle formatting (`0.0°` vs `Unavailable`), time formatting, variable-FPS frame lookup.
- `integrationSync.test.ts`: 337-frame `synthetic_results.json` fixture, affine sync mapping (`+0.20s` / `-0.20s`).
- `workflowIntegration.test.ts`: `CreateSession` (`exercise: "squat"`), strict calibration & reconstruction validation, backend URL routing, HTTP 204, offline error handling (mocked HTTP).

## Waiting on Teammates
- **Member 1 (Backend)**: Live FastAPI server running at `http://127.0.0.1:8000/api` for end-to-end disposable session testing.
- **Member 3 (CV)**: ChArUco calibration JSON and `ReconstructionInput` 3D triangulation outputs.
