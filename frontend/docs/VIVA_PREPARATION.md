# KineSync 3D — Competition Viva Preparation (25 Q&As)

## 2-Minute Demonstration Speaking Guide
> "Hello judges, I'm Member 2 of Team Veytrix, responsible for the KineSync 3D frontend and 3D visualization. KineSync 3D is a local-first dual-smartphone biomechanics workstation for bodyweight squats. On the Dashboard, a coach can search sessions by ID or quality status and open any session in Motion Studio. Inside Motion Studio, one master timeline controls the interactive Three.js 3D skeleton, the synchronized Recharts knee-flexion and trunk-thigh graphs, and the measurement inspector. Missing or occluded joints are never faked as zero—they are hidden on the skeleton and shown as gaps on the chart. Finally, we can export a print-ready A4 PDF, CSV, or JSON report offline."

## 25 Technical Questions & Answers
1. **Why React?** Component-based UI lets us isolate the 3D viewer, charts, and timeline cleanly.
2. **Why TypeScript?** Strict typing against `contracts/` prevents runtime bugs like treating `null` angles as `0`.
3. **Why Vite?** Fast local dev server and optimized production bundling for offline competition demos.
4. **How does Tailwind CSS work with your design tokens?** `tokens.css` defines CSS variables (`--ks-bg-panel`, `--ks-accent-primary`), and Tailwind utilities reference them.
5. **How does the master timeline work?** `useTimeline` holds one `currentTimeSec` state; all views derive from it.
6. **Why not assume 30 FPS?** `findNearestFrame` searches by actual `timestamp` in seconds, supporting variable frame rates.
7. **How is the 3D skeleton rendered?** Using Three.js via React Three Fiber (`@react-three/fiber`) and Drei `OrbitControls`.
8. **How do you prevent mirroring anatomical left/right?** World coordinates are right-handed Y-up; rotating the camera orbits around the fixed world axes.
9. **What happens if WebGL is unavailable?** `SkeletonViewer` detects WebGL support and falls back to the 2D SVG `PosePreview`.
10. **How are missing joints handled?** `null` coordinates are skipped in `SkeletonBody` and shown as `Unavailable` in `MeasurementsPanel`.
11. **How do charts handle missing data?** Recharts `<Line connectNulls={false} />` breaks the line at `null` values.
12. **How does click-to-seek work?** Clicking the Recharts `LineChart` updates `currentTimeSec`, moving the cursor, skeleton, and measurements together.
13. **How are two videos synchronized?** Using the affine mapping `B_native = scale * A_native + offset_s` in `timeMapping.ts`.
14. **Why not apply the offset twice?** When `camera_a_time_s` and `camera_b_time_s` are supplied per frame, `DualVideoPlayer` uses them directly.
15. **How does `contractAdapter.ts` help?** It converts the backend's `synthetic_results.json` format into typed frontend `Session` objects.
16. **How will FastAPI connect later?** `apiClient.ts` already targets `VITE_API_BASE_URL` (`http://127.0.0.1:8000/api`) with typed endpoints.
17. **Why is `KS-SYN-001` badged `Synthetic demo`?** To maintain scientific honesty—synthetic fixtures are never presented as real athlete measurements.
18. **What is the 250 MiB check in `NewAnalysisPage`?** It enforces the backend's per-video upload limit before sending files.
19. **Why revoke object URLs?** `URL.revokeObjectURL` prevents memory leaks when replacing or removing local video previews.
20. **How does the Calibration page work?** It displays ChArUco profile metadata, reprojection RMS error, and allows JSON import without running OpenCV in the browser.
21. **Why require human verification on Video Sync?** `verified=true` must only be set after a coach visually confirms the clap cue.
22. **How are PDF reports generated?** `exportService.ts` uses `jsPDF` to generate an A4 report with a synthetic disclaimer when applicable.
23. **How are user preferences saved?** Non-sensitive settings (mode, API URL) are stored in `localStorage`; raw videos are never stored there.
24. **How did you keep files modular?** Every component, hook, service, and utility has a single responsibility and stays under 200 lines.
25. **What is left for teammates?** Member 1's live FastAPI server and Member 3's ChArUco calibration & 3D triangulation outputs.
