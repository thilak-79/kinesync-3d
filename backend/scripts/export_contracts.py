import json
from pathlib import Path
from app.schemas import ReconstructionInput,PoseSequence,CalibrationProfile,SyncProfile,AnalysisOptions
from app.processing.synthetic import make_demo
from app.processing.pipeline import analyze_reconstruction
def main():
    root=Path(__file__).resolve().parents[2]/"contracts";root.mkdir(exist_ok=True)
    for name,model in [("reconstruction",ReconstructionInput),("pose_sequence",PoseSequence),("calibration",CalibrationProfile),("sync",SyncProfile),("analysis_options",AnalysisOptions)]:
        (root/f"{name}.schema.json").write_text(json.dumps(model.model_json_schema(),indent=2),encoding="utf-8")
    demo=make_demo()
    (root/"synthetic_reconstruction.json").write_text(json.dumps(demo.model_dump(),separators=(",",":")),encoding="utf-8")
    result=analyze_reconstruction(demo,AnalysisOptions());result["session_id"]="synthetic-fixture"
    (root/"synthetic_results.json").write_text(json.dumps(result,separators=(",",":")),encoding="utf-8")
    print("Wrote schema and synthetic fixtures to",root)
if __name__=="__main__":main()
