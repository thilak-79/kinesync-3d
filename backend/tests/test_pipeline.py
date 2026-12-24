import unittest,json
from app.processing.synthetic import make_demo
from app.processing.pipeline import analyze_reconstruction,export_csv
from app.schemas import AnalysisOptions, ReconstructionInput

class PipelineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.demo=make_demo();cls.result=analyze_reconstruction(cls.demo,AnalysisOptions())
    def test_three_squats(self):
        self.assertEqual(self.result["summary"]["completed_reps"],3)
        self.assertEqual(self.result["source"],"synthetic")
        self.assertEqual(self.result["summary"]["both_knees_coverage"],1.0)
        self.assertEqual(len(self.result["repetitions"][0]["normalized_left_deg"]),101)
        self.assertAlmostEqual(self.result["repetitions"][0]["left_peak_deg"],95,delta=2)
    def test_comparison_and_export(self):
        s=self.result["comparison"]["left_knee_flexion"]
        self.assertEqual(s["2d_vs_reference"]["n"],len(self.demo.frames))
        self.assertLess(s["3d_vs_reference"]["mae_deg"],1)
        self.assertIn("timestamp_s,source",export_csv(self.result))
        json.dumps(self.result,allow_nan=False)
    def test_occlusion_invalidates_angles_and_reps(self):
        data=make_demo(1).model_dump()
        i=57
        data["frames"][i]["quality"]["per_joint"]["left_ankle"]="unavailable"
        r=analyze_reconstruction(ReconstructionInput.model_validate(data),AnalysisOptions())
        self.assertIsNone(r["frames"][i]["angles"]["left_knee_flexion"])
        self.assertEqual(r["summary"]["completed_reps"],0)
        self.assertGreaterEqual(r["summary"]["incomplete_reps"],1)
    def test_truncated_rep_is_incomplete(self):
        data=make_demo(1).model_dump()
        data["frames"]=data["frames"][:65]
        r=analyze_reconstruction(ReconstructionInput.model_validate(data),AnalysisOptions())
        self.assertEqual(r["summary"]["completed_reps"],0)
        self.assertEqual(r["summary"]["incomplete_reps"],1)
    def test_no_independent_reference_returns_null(self):
        data=make_demo(1).model_dump()
        for f in data["frames"]: f["reference_angles"]={}
        r=analyze_reconstruction(ReconstructionInput.model_validate(data),AnalysisOptions())
        self.assertIsNone(r["comparison"]["left_knee_flexion"]["3d_vs_reference"]["mae_deg"])
    def test_insights_quality_gates(self):
        self.assertTrue(any(x["kind"]=="observation" for x in self.result["insights"]))
        data=make_demo(1).model_dump()
        for f in data["frames"]: f["quality"]["status"]="unavailable"
        r=analyze_reconstruction(ReconstructionInput.model_validate(data),AnalysisOptions())
        self.assertEqual(r["summary"]["both_knees_coverage"],0)
        self.assertTrue(all(x["kind"]=="quality" for x in r["insights"]))
    def test_timestamp_gap_breaks_rep(self):
        data=make_demo(1).model_dump()
        for f in data["frames"][55:]:f["timestamp"]+=.4
        r=analyze_reconstruction(ReconstructionInput.model_validate(data),AnalysisOptions())
        self.assertEqual(r["summary"]["completed_reps"],0)
