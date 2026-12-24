"""Exercise the running API and export synthetic results. No equipment needed."""
import argparse,time
from pathlib import Path
import httpx

def main():
    p=argparse.ArgumentParser();p.add_argument("--url",default="http://127.0.0.1:8000");args=p.parse_args()
    with httpx.Client(base_url=args.url,timeout=30,trust_env=False) as c:
        def post(url,body=None):
            r=c.post(url,json=body) if body is not None else c.post(url)
            r.raise_for_status();return r.json()
        def get(url):
            r=c.get(url);r.raise_for_status();return r.json()
        print("Health:",get("/api/health"))
        s=post("/api/sessions",{"label":"Synthetic 3-squat demo","athlete_code":"synthetic"})
        base=f"/api/sessions/{s['id']}"
        post(base+"/synthetic")
        post(base+"/analyze",{})
        deadline=time.monotonic()+120
        while time.monotonic()<deadline:
            state=get(base+"/status")
            print(state["status"],state["progress"],state["message"])
            if state["status"]=="completed": break
            if state["status"]=="failed": raise RuntimeError(state["message"])
            time.sleep(.5)
        else: raise TimeoutError("Analysis did not finish within 120 seconds")
        result=get(base+"/results")
        assert result["source"]=="synthetic"
        assert result["summary"]["completed_reps"]==3
        path=Path("data/demo_exports");path.mkdir(parents=True,exist_ok=True)
        for suffix,name in [("/export.json","synthetic_results.json"),("/export.csv","synthetic_results.csv")]:
            r=c.get(base+suffix);r.raise_for_status();(path/name).write_bytes(r.content)
        print("PASS: synthetic demo",result["summary"],"session_id:",s["id"])
if __name__=="__main__":main()
