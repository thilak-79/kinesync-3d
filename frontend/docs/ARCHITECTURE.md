# KineSync 3D — Frontend Architecture & Limitations

## Architecture Overview
KineSync 3D uses a feature-based React + TypeScript + Vite architecture:
- `src/app/`: Application root and React Router configuration.
- `src/components/`: Shared layout shell (`AppLayout`, `Sidebar`, `Topbar`, `MobileNavigation`) and reusable UI primitives (`Button`, `Panel`, `QualityIndicator`, `SearchInput`, `EmptyState`, `ErrorState`).
- `src/features/`: Domain modules (`dashboard`, `motion-studio`, `skeleton`, `video-player`, `analytics`, `new-analysis`, `calibration`, `sync`, `reports`, `history`, `settings`).
- `src/services/`: `SessionService` interface, `mockSessionService`, `contractAdapter`, and `apiClient` (`VITE_API_BASE_URL`).
- `src/mocks/`: Controlled copy of `synthetic_results.json` (337 frames, 3 reps) and `squatGenerator.ts`.

## Known Limitations
- **Live FastAPI Backend**: `apiClient.ts` is implemented against `docs/TEAM_INTEGRATION.md`, but live end-to-end testing requires Member 1's FastAPI server running locally.
- **3D Reconstruction & Calibration**: Member 3's ChArUco calibration and triangulation algorithms run outside the frontend; the UI consumes their JSON outputs.
- **Synthetic Demo Mode**: `KS-SYN-001` and `KS-SYN-002` are synthetic fixtures and do not contain real smartphone videos.
