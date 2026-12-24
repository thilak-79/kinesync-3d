import unittest
import numpy as np
from app.processing.biomechanics import *
from app.processing.filtering import smooth_joint
from app.processing.comparison import compare_errors,nearest_pixels
from app.schemas import AnalysisOptions, PoseSequence, PoseFrame, PoseLandmark, ReconstructionInput

class GeometryTests(unittest.TestCase):
    def test_straight_knee(self): self.assertAlmostEqual(calculate_knee_flexion((0,2,0),(0,1,0),(0,0,0)),0)
    def test_right_angle(self): self.assertAlmostEqual(calculate_knee_flexion((1,0,0),(0,0,0),(0,0,1)),90)
    def test_2d_included_angle(self): self.assertAlmostEqual(calculate_joint_angle((1,0),(0,0),(0,1)),90)
    def test_degenerate_and_missing(self):
        self.assertIsNone(calculate_joint_angle((0,0),(0,0),(1,1)))
        self.assertIsNone(calculate_knee_flexion(None,(1,2,3),(0,1,2)))
    def test_velocity_no_gap(self):
        self.assertAlmostEqual(calculate_joint_velocity([0,0,0],[.1,0,0],.1),1)
        self.assertIsNone(calculate_joint_velocity([0,0,0],[1,0,0],.5))
    def test_range_and_bilateral(self):
        self.assertEqual(calculate_range_of_motion([None,20,40]),20)
        self.assertEqual(calculate_bilateral_difference(98,90),8)
    def test_paired_reference(self):
        s=compare_errors([90,None,120],[100,95,120])
        self.assertEqual(s["n"],2);self.assertAlmostEqual(s["mae_deg"],5)
        self.assertAlmostEqual(s["rmse_deg"],np.sqrt(50))
    def test_alignment_and_visibility(self):
        seq=PoseSequence(camera_id="A",width=100,height=100,frames=[
            PoseFrame(timestamp=0,landmarks={"left_hip":PoseLandmark(pixel=(25,30),visibility=.9)}),
            PoseFrame(timestamp=.1,landmarks={"left_hip":PoseLandmark(pixel=(30,30),visibility=.2)})])
        pixels,delta=nearest_pixels(seq,.005,.02,.6)
        self.assertEqual(pixels["left_hip"],(25,30))
        self.assertIsNone(nearest_pixels(seq,.05,.02,.6)[0])
        self.assertIsNone(nearest_pixels(seq,.1,.02,.6)[0]["left_hip"])
    def test_schema_rejects_nan_and_duplicate_times(self):
        with self.assertRaises(ValueError):
            PoseLandmark(pixel=(float("nan"),1))
        with self.assertRaises(ValueError):
            PoseSequence(camera_id="A",width=1,height=1,frames=[PoseFrame(timestamp=0,landmarks={})]*2)
    def test_filter_short_gap_spike_and_long_gap(self):
        t=np.arange(100)/30
        v=[[float(x),0,0] for x in t]
        v[20]=[0,3,0];v[35]=None
        for i in range(52,65): v[i]=None
        raw,out,spikes,flags=smooth_joint(v,t,AnalysisOptions())
        self.assertTrue(spikes[20])
        for i in [20,35,*range(52,65)]: self.assertIsNone(out[i])
        self.assertIsNotNone(out[36]);self.assertTrue(any(flags))
    def test_filter_short_run_and_low_sample_rate(self):
        v=[[0,0,0],[.1,0,0],[.2,0,0]]
        raw,out,spikes,flags=smooth_joint(v,[0,.1,.2],AnalysisOptions())
        self.assertEqual(out,v);self.assertFalse(any(flags))
