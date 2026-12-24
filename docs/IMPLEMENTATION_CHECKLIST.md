# Thilakshan implementation checklist

Mark work done only when you can reproduce its evidence locally.

- [ ] Create repository, develop and feature/ai-backend branch.
- [ ] Install Python environment and model; run all core tests.
- [ ] Run pose CLI on an authorized sample video. Visually inspect overlays and left/right names.
- [ ] Check angle unit tests, degenerate joint vectors and missing-data behaviour.
- [ ] Verify three synthetic squat reps, partial attempts and occlusion tests.
- [ ] Review filtering tests and compare raw vs filtered curves.
- [ ] Verify baseline matching and error calculation using a common reference.
- [ ] Inspect coaching insights, null metrics and quality warnings.
- [ ] Start FastAPI, run scripts.demo and inspect session history and CSV/JSON.
- [ ] Share contracts with Monisha and Neilavan.
- [ ] Check frontend API agreement and no synthetic/real mislabelling.
- [ ] Register actual calibration and verified alignment; process both videos.
- [ ] Run Neilavan's reconstruction through the bridge or JSON import.
- [ ] Run real analysis and inspect synchronized videos, 3D viewer and analytics.
- [ ] Report actual reference errors, valid coverage, setup/processing time and limitations.
- [ ] Run tests and push; review develop and freeze a tested release for submission.
