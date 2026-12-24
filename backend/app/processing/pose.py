"""MediaPipe Tasks VIDEO inference with PyAV timestamps and pixel-space output."""
from pathlib import Path
from fractions import Fraction
import math
from ..schemas import JOINT_NAMES, PoseSequence, PoseFrame, PoseLandmark

EDGES=[("left_shoulder","right_shoulder"),("left_shoulder","left_elbow"),("left_elbow","left_wrist"),("right_shoulder","right_elbow"),("right_elbow","right_wrist"),
("left_shoulder","left_hip"),("right_shoulder","right_hip"),("left_hip","right_hip"),("left_hip","left_knee"),("left_knee","left_ankle"),("right_hip","right_knee"),("right_knee","right_ankle"),
("left_ankle","left_heel"),("left_heel","left_foot_index"),("right_ankle","right_heel"),("right_heel","right_foot_index")]

def draw_overlay(rgb,landmarks,min_confidence):
    from PIL import Image, ImageDraw
    image=Image.fromarray(rgb)
    draw=ImageDraw.Draw(image)
    def valid(name):
        item=landmarks.get(name)
        if item is None or item.visibility is None or item.visibility<min_confidence or (item.presence is not None and item.presence<min_confidence): return None
        return item.pixel
    for a,b in EDGES:
        p,q=valid(a),valid(b)
        if p is not None and q is not None: draw.line([p,q],fill=(18,220,235),width=4)
    for name in JOINT_NAMES:
        p=valid(name)
        if p is None: continue
        x,y=p
        draw.ellipse((x-3,y-3,x+3,y+3),fill=(255,207,85))
    return image

def extract_pose(video_path,camera,model_path,options,overlay_path=None,progress=lambda p,m:None):
    try:
        import av
        import mediapipe as mp
        import numpy as np
    except ImportError as exc:
        raise RuntimeError("Install backend/requirements-pose.txt to run video inference.") from exc
    if not Path(model_path).is_file(): raise ValueError("MediaPipe Lite .task file is missing. Run scripts.download_model.")
    settings=mp.tasks.vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(model_path)),
        running_mode=mp.tasks.vision.RunningMode.VIDEO, num_poses=1,
        min_pose_detection_confidence=options.min_confidence,
        min_pose_presence_confidence=options.min_confidence,
        min_tracking_confidence=options.min_confidence)
    frames=[]; width=height=None; start=last_time=None; last_ms=-1
    overlay_container=None; overlay_stream=None
    try:
        with av.open(str(video_path)) as container:
            stream=container.streams.video[0]
            duration=float(stream.duration*stream.time_base) if stream.duration is not None else None
            with mp.tasks.vision.PoseLandmarker.create_from_options(settings) as landmarker:
                for frame in container.decode(stream):
                    if frame.time is None or not math.isfinite(frame.time):
                        raise ValueError("Video has missing presentation timestamps; transcode with Neilavan's preprocessing first.")
                    # Decode and calibration must share the same orientation.
                    if getattr(frame,"rotation",0) or int(stream.metadata.get("rotate","0"))%360:
                        raise ValueError("Phone rotation metadata detected. Preprocess to physically upright pixels before calibration and pose inference.")
                    if start is None: start=float(frame.time)
                    timestamp=float(frame.time)-start
                    if timestamp>180: raise ValueError("Trim smartphone recording to 180 seconds or less.")
                    if last_time is not None and timestamp-last_time < 1/options.max_inference_fps-1e-7: continue
                    millis=max(last_ms+1,round(timestamp*1000))
                    rgb=np.ascontiguousarray(frame.to_ndarray(format="rgb24"))
                    h,w=rgb.shape[:2]
                    if width is None: width,height=w,h
                    if (w,h)!=(width,height): raise ValueError("Video changes resolution during recording.")
                    result=landmarker.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=rgb),millis)
                    landmarks={name:None for name in JOINT_NAMES}
                    if result.pose_landmarks:
                        for name,lm in zip(JOINT_NAMES,result.pose_landmarks[0]):
                            # Out-of-frame observations are not valid for triangulation.
                            if not (0<=lm.x<1 and 0<=lm.y<1): continue
                            def score(value):
                                return float(value) if value is not None and math.isfinite(value) and 0<=value<=1 else None
                            landmarks[name]=PoseLandmark(pixel=(float(lm.x*w),float(lm.y*h)),visibility=score(lm.visibility),presence=score(lm.presence))
                    frames.append(PoseFrame(timestamp=timestamp,landmarks=landmarks))
                    if len(frames)>6000: raise ValueError("Too many sampled frames. Use a shorter clip or reduce inference FPS.")
                    if options.overlay and overlay_path is not None:
                        if overlay_container is None:
                            overlay_container=av.open(str(overlay_path),mode="w")
                            overlay_stream=overlay_container.add_stream("libx264",rate=options.max_inference_fps)
                            overlay_stream.width=w+(w%2);overlay_stream.height=h+(h%2)
                            overlay_stream.pix_fmt="yuv420p"
                            overlay_stream.time_base=Fraction(1,1000)
                            overlay_stream.codec_context.time_base=Fraction(1,1000)
                        annotated=np.asarray(draw_overlay(rgb,landmarks,options.min_confidence))
                        if w%2 or h%2: annotated=np.pad(annotated,((0,h%2),(0,w%2),(0,0)),mode="edge")
                        of=av.VideoFrame.from_ndarray(annotated,format="rgb24")
                        of.pts=millis;of.time_base=Fraction(1,1000)
                        for packet in overlay_stream.encode(of): overlay_container.mux(packet)
                    last_time=timestamp;last_ms=millis
                    if len(frames)%15==0:
                        progress(min(95,int(100*timestamp/duration)) if duration else min(95,len(frames)//5),f"Camera {camera}: {len(frames)} frames")
        if not frames: raise ValueError("No decodable video frames.")
        if overlay_container:
            for packet in overlay_stream.encode(): overlay_container.mux(packet)
        return PoseSequence(camera_id=camera,width=width,height=height,frames=frames)
    finally:
        if overlay_container: overlay_container.close()
