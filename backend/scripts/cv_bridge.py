"""Optional integration CLI. Neilavan supplies the local callable after implementing CV.
Run only your team's trusted Python module. No arbitrary remote code is fetched.
"""
import argparse,importlib
import httpx
from app.schemas import ReconstructionInput
def main():
    p=argparse.ArgumentParser()
    p.add_argument("session_id")
    p.add_argument("entrypoint",help="Local module:function (e.g. cv_pipeline.bridge:reconstruct)")
    p.add_argument("--url",default="http://127.0.0.1:8000")
    args=p.parse_args()
    module,fn=args.entrypoint.rsplit(":",1)
    reconstruct=getattr(importlib.import_module(module),fn)
    with httpx.Client(base_url=args.url,timeout=120,trust_env=False) as c:
        base=f"/api/sessions/{args.session_id}"
        response=c.get(base+"/integration");response.raise_for_status()
        contract=response.json()
        result=ReconstructionInput.model_validate(reconstruct(contract))
        if result.source!="calibrated_dual_view":
            raise ValueError("Real bridge expects calibrated_dual_view source")
        response=c.post(base+"/reconstruction",json=result.model_dump());response.raise_for_status()
        response=c.post(base+"/analyze",json={});response.raise_for_status()
        print("Analysis queued. Poll",base+"/status")
if __name__=="__main__":main()
