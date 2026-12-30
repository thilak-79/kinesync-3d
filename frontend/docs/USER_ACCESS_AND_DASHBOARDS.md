# User Access, Public Pages & Dashboards

## Why One Common Login Page (`/login`)
KineSync 3D uses a single `"Sign in to KineSync 3D"` page instead of separate role-specific login pages. Once Member 1 implements authentication on the FastAPI backend, the backend will determine the user's role and session ownership from their account.

## Why Coach and Athlete Views Differ
- **Coach Preview (`/demo/coach`)**: Shows multiple sessions (including `KS-SYN-002` with missing-data review flags), repetition comparison tables, and sample exports.
- **Athlete Preview (`/demo/athlete`)**: Focuses on a single athlete's squat review (`KS-SYN-001`), repetition selector (`Repetition 1–3`), peak knee flexion angles, and a `"Review in 3D"` button that opens Motion Studio at that repetition's timestamp.

## How Guest Demo Mode (`/demo`) Works
- `/demo` renders `MotionStudioPage` with the bundled `MOCK_SESSIONS[0]` (`KS-SYN-001`) directly, without calling FastAPI or modifying `localStorage` (`ks_data_mode`, `ks_api_url`).
- Guest routes are isolated under `DemoLayout` (`Synthetic demo — sample data only`) and never accept arbitrary backend session IDs.
