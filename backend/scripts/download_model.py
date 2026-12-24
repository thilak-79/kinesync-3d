"""Download the official, versioned Google MediaPipe Pose Landmarker Lite model."""
from pathlib import Path
from urllib.request import urlopen
import hashlib,os,shutil
BASE=Path(__file__).resolve().parents[1]
DEST=BASE/"models"/"pose_landmarker_lite.task"
URL="https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"
# SHA256 of the downloaded version-1 official model, verified during package testing.
EXPECTED="59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a"
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    DEST.parent.mkdir(parents=True,exist_ok=True)
    if DEST.exists() and digest(DEST)==EXPECTED:
        print("Model already verified:",DEST);return
    temp=DEST.with_suffix(".download")
    try:
        with urlopen(URL,timeout=60) as src,temp.open("wb") as out: shutil.copyfileobj(src,out)
        if digest(temp)!=EXPECTED: raise ValueError("Model checksum did not match pinned version")
        os.replace(temp,DEST)
    finally: temp.unlink(missing_ok=True)
    print("Verified model:",DEST)
if __name__=="__main__": main()
