import tempfile,unittest
from pathlib import Path
from fastapi.testclient import TestClient
from app.main import create_app
from app.processing.synthetic import make_demo
from app.storage import write_json

def profile():
    return {"label":"Virtual profile (test only)","axes_description":"Virtual right-handed y-up world frame",
            "cameras":{c:{"K":[[800,0,320],[0,800,240],[0,0,1]],"D":[0,0,0,0,0],
                          "R":[[1,0,0],[0,1,0],[0,0,1]],"t":[x,0,0],"width":640,"height":480,"reprojection_rms_px":1}
                       for c,x in (("A",0),("B",1))}}
class APITests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.app=create_app(Path(self.tmp.name)/"data",Path(self.tmp.name)/"missing.task")
        self.c=TestClient(self.app);self.c.__enter__()
        r=self.c.post("/api/sessions",json={"athlete_code":"test"})
        self.assertEqual(r.status_code,201);self.key=r.json()["id"];self.url=f"/api/sessions/{self.key}"
    def tearDown(self):
        self.c.__exit__(None,None,None);self.tmp.cleanup()
    def test_health_and_full_synthetic_lifecycle(self):
        self.assertEqual(self.c.get("/api/health").status_code,200)
        self.assertEqual(self.c.get(self.url+"/results").status_code,404)
        self.assertEqual(self.c.post(self.url+"/synthetic").status_code,200)
        self.assertEqual(self.c.post(self.url+"/analyze",json={}).status_code,202)
        self.assertEqual(self.c.get(self.url+"/status").json()["status"],"completed")
        result=self.c.get(self.url+"/results").json()
        self.assertEqual(result["summary"]["completed_reps"],3)
        self.assertEqual(result["source"],"synthetic")
        self.assertEqual(self.c.get(self.url+"/analytics").status_code,200)
        self.assertEqual(self.c.get(self.url+"/skeleton").json()["source"],"synthetic")
        self.assertIn("synthetic",self.c.get(self.url+"/export.csv").text)
        self.assertEqual(self.c.get(self.url+"/export.json").status_code,200)
        self.assertEqual(self.c.get("/api/sessions").json()[0]["id"],self.key)
        self.assertEqual(self.c.delete(self.url).status_code,204)
        self.assertEqual(self.c.get(self.url).status_code,404)
    def test_upload_invalidates_result(self):
        self.c.post(self.url+"/synthetic")
        self.c.post(self.url+"/analyze",json={})
        # Test bytes only. Actual container decoding is exercised in the separate pose smoke test.
        self.assertEqual(self.c.post(self.url+"/videos/A",files={"file":("test.mp4",b"test","video/mp4")}).status_code,201)
        self.assertFalse(self.c.get(self.url).json()["results_ready"])
        self.assertEqual(self.c.get(self.url+"/videos/A").content,b"test")
        self.assertEqual(self.c.post(self.url+"/videos/A",files={"file":("test.exe",b"bad")}).status_code,415)
        self.assertEqual(self.c.post(self.url+"/pose/A",json={}).status_code,409)
    def test_calibration_and_sync(self):
        p=self.c.post("/api/calibrations",json=profile())
        self.assertEqual(p.status_code,201,p.text)
        key=p.json()["calibration_id"]
        self.assertEqual(self.c.put(self.url+"/calibration",json={"calibration_id":key}).status_code,200)
        self.assertEqual(self.c.post(self.url+"/sync",json={"method":"manual","offset_s":.2,"verified":False}).status_code,200)
        self.assertEqual(self.c.get(self.url+"/sync").json()["offset_s"],.2)
        self.assertEqual(self.c.get(self.url+"/integration").status_code,409)
        bad=profile();bad["cameras"]["B"]["t"]=[0,0,0]
        self.assertEqual(self.c.post("/api/calibrations",json=bad).status_code,422)
    def test_real_import_has_no_synthetic_fallback(self):
        body=make_demo(1).model_dump()
        body["source"]="calibrated_dual_view";body["calibration_id"]="fake"
        for f in body["frames"]:f["baseline_2d"]=None
        response=self.c.post(self.url+"/reconstruction",json=body)
        self.assertEqual(response.status_code,409,response.text)
    def test_external_reconstruction_contract_with_virtual_stub(self):
        # Integration-contract simulation ONLY, held in a temporary directory.
        # This does not test real calibration accuracy or claim real participant data.
        p=self.c.post("/api/calibrations",json=profile()).json()
        calibration=p["calibration_id"]
        self.c.put(self.url+"/calibration",json={"calibration_id":calibration})
        self.c.post(self.url+"/sync",json={"method":"manual","offset_s":0,"verified":True,"note":"Virtual contract test only"})
        data=make_demo(1).model_dump()
        # Use virtual projections as stored camera observations for this isolated test.
        d=self.app.state.store.session_dir(self.key)
        for cam in ("A","B"):
            pose={"camera_id":cam,"width":640,"height":480,"frames":[
                {"timestamp":f["timestamp"],"landmarks":{k:{"pixel":v,"visibility":1,"presence":1} for k,v in f["baseline_2d"].items()}}
                for f in data["frames"]]}
            write_json(d/f"pose_{cam}.json",pose)
        bundle=self.c.get(self.url+"/integration")
        self.assertEqual(bundle.status_code,200,bundle.text)
        self.assertEqual(bundle.json()["calibration_id"],calibration)
        data["source"]="calibrated_dual_view";data["calibration_id"]=calibration
        for f in data["frames"]:
            f["baseline_2d"]=None
            f["reference_angles"]={}
        r=self.c.post(self.url+"/reconstruction",json=data)
        self.assertEqual(r.status_code,200,r.text)
        r=self.c.post(self.url+"/analyze",json={})
        self.assertEqual(r.status_code,202,r.text)
        result=self.c.get(self.url+"/results").json()
        self.assertEqual(result["summary"]["completed_reps"],1)
        self.assertEqual(result["frames"][10]["baseline_time_error_s"],0)
        self.assertGreater(result["comparison"]["left_knee_flexion"]["2d_3d_difference"]["n"],0)
        self.assertEqual(result["comparison"]["left_knee_flexion"]["3d_vs_reference"]["n"],0)
    def test_mutation_while_processing_blocked(self):
        self.app.state.store.update_status(self.key,"processing",10,"Busy")
        self.assertEqual(self.c.delete(self.url).status_code,409)
        self.assertEqual(self.c.post(self.url+"/synthetic").status_code,409)
