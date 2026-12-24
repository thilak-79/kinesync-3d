from pathlib import Path
import argparse
from app.processing.pose import extract_pose
from app.schemas import PoseOptions
from app.storage import write_json

def main():
    p=argparse.ArgumentParser(description="Extract pixel-space landmarks from one video.")
    p.add_argument("video",type=Path);p.add_argument("--camera",choices=["A","B"],default="A")
    p.add_argument("--output",type=Path,default=Path("data/pose_A.json"))
    p.add_argument("--model",type=Path,default=Path("models/pose_landmarker_lite.task"))
    p.add_argument("--fps",type=int,default=30);p.add_argument("--no-overlay",action="store_true")
    args=p.parse_args();args.output.parent.mkdir(parents=True,exist_ok=True)
    opts=PoseOptions(max_inference_fps=args.fps,overlay=not args.no_overlay)
    overlay=args.output.with_suffix(".overlay.mp4") if opts.overlay else None
    seq=extract_pose(args.video,args.camera,args.model,opts,overlay,lambda p,m:print(p,m))
    write_json(args.output,seq.model_dump())
    detected=sum(any(x is not None for x in f.landmarks.values()) for f in seq.frames)
    print(f"Frames: {len(seq.frames)}; with detection: {detected}; JSON: {args.output}")
if __name__=="__main__":main()
