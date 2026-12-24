"""KineSync 3D local FastAPI backend. Run one worker on localhost."""
from contextlib import asynccontextmanager
from pathlib import Path
import os
import uuid
from typing import Annotated
from fastapi import FastAPI, BackgroundTasks, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from .schemas import (CreateSession, CalibrationProfile, CalibrationSelection, SyncProfile,
                      ReconstructionInput, PoseSequence, PoseOptions, AnalysisOptions, Camera)
from .storage import Store,write_json,read_json
from .processing.pipeline import analyze_reconstruction,export_csv
from .processing.synthetic import make_demo
from .processing.pose import extract_pose

BASE=Path(__file__).resolve().parents[1]
VIDEO_TYPES={".mp4":"video/mp4",".mov":"video/quicktime",".mkv":"video/x-matroska",".avi":"video/x-msvideo",".webm":"video/webm"}
MAX_BYTES=250*1024*1024

def create_app(data_dir=None,model_path=None):
    store=Store(data_dir or os.getenv("KINESYNC_DATA_DIR",str(BASE/"data")))
    model=Path(model_path or os.getenv("KINESYNC_MODEL_PATH",str(BASE/"models"/"pose_landmarker_lite.task")))
    @asynccontextmanager
    async def lifespan(app):
        store.recover()
        yield
    app=FastAPI(title="KineSync 3D API",version="1.0.0",lifespan=lifespan)
    app.state.store=store
    app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:5173","http://127.0.0.1:5173"],allow_methods=["*"],allow_headers=["*"])

    def session(key):
        record=store.get(key)
        if record is None: raise HTTPException(404,"Session not found")
        return record,store.session_dir(key)
    def idle(record):
        if record["status"]=="processing": raise HTTPException(409,"Session is processing")
    def file_json(path):
        if not path.is_file(): raise HTTPException(404,f"{path.stem} is not available")
        return read_json(path)
    def invalidate(d,*,sync=False,reconstruction=True):
        for file in (["result.json"]+(["reconstruction.json"] if reconstruction else [])+(["sync.json"] if sync else [])):
            (d/file).unlink(missing_ok=True)
    def video(d,camera):
        for ext,media in VIDEO_TYPES.items():
            path=d/f"video_{camera}{ext}"
            if path.is_file(): return path,media
        raise HTTPException(404,f"Camera {camera} video missing")
    def optional_video(d,camera):
        try:return video(d,camera)[0]
        except HTTPException:return None
    def detail(key):
        record,d=session(key)
        record["uploads"]={camera:optional_video(d,camera) is not None for camera in ("A","B")}
        record["pose_ready"]={camera:(d/f"pose_{camera}.json").is_file() for camera in ("A","B")}
        record["sync_ready"]=(d/"sync.json").is_file()
        record["reconstruction_ready"]=(d/"reconstruction.json").is_file()
        record["results_ready"]=(d/"result.json").is_file()
        return record

    @app.get("/api/health")
    def health():
        return {"status":"ok","schema_version":"1.0","model_file_present":model.is_file(),"scope":"localhost_mvp"}
    @app.post("/api/sessions",status_code=201)
    def create(body:CreateSession):
        return store.create(body)
    @app.get("/api/sessions")
    def history():
        return store.list()
    @app.get("/api/sessions/{key}")
    @app.get("/api/sessions/{key}/status")
    def get_session(key:str):
        return detail(key)
    @app.delete("/api/sessions/{key}",status_code=204)
    def delete_session(key:str):
        with store.lock:
            rec,d=session(key);idle(rec);store.delete(key)
        return Response(status_code=204)

    @app.post("/api/sessions/{key}/videos/{camera}",status_code=201)
    def upload(key:str,camera:Camera,file:Annotated[UploadFile,File()]):
        with store.lock:
            rec,d=session(key);idle(rec)
            suffix=Path(file.filename or "").suffix.lower()
            if suffix not in VIDEO_TYPES: raise HTTPException(415,"Unsupported video extension")
            temporary=d/f"upload_{uuid.uuid4().hex}.tmp"
            count=0
            try:
                with temporary.open("wb") as out:
                    while chunk:=file.file.read(1024*1024):
                        count+=len(chunk)
                        if count>MAX_BYTES: raise HTTPException(413,"Video exceeds 250 MiB")
                        out.write(chunk)
                if not count: raise HTTPException(400,"Empty file")
                destination=d/f"video_{camera}{suffix}"
                os.replace(temporary,destination)
                for ext in VIDEO_TYPES:
                    if ext!=suffix: (d/f"video_{camera}{ext}").unlink(missing_ok=True)
            finally:
                temporary.unlink(missing_ok=True);file.file.close()
            (d/f"pose_{camera}.json").unlink(missing_ok=True)
            (d/f"overlay_{camera}.mp4").unlink(missing_ok=True)
            invalidate(d,sync=True)
            store.update_status(key,"created",0,f"Camera {camera} uploaded")
            return detail(key)
    @app.get("/api/sessions/{key}/videos/{camera}")
    def serve_video(key:str,camera:Camera):
        rec,d=session(key);path,media=video(d,camera)
        return FileResponse(path,media_type=media)
    @app.get("/api/sessions/{key}/overlays/{camera}")
    def serve_overlay(key:str,camera:Camera):
        _,d=session(key)
        path=d/f"overlay_{camera}.mp4"
        if not path.is_file(): raise HTTPException(404,"Overlay unavailable")
        return FileResponse(path,media_type="video/mp4")

    @app.post("/api/calibrations",status_code=201)
    def calibration_create(body:CalibrationProfile):
        return store.save_calibration(body)
    @app.get("/api/calibrations")
    def calibration_list():
        return store.calibrations()
    @app.get("/api/calibrations/{calibration_id}")
    def calibration_get(calibration_id:str):
        cal=store.calibration(calibration_id)
        if cal is None: raise HTTPException(404,"Calibration not found")
        return {"calibration_id":calibration_id,**cal}
    @app.put("/api/sessions/{key}/calibration")
    def select_calibration(key:str,body:CalibrationSelection):
        with store.lock:
            rec,d=session(key);idle(rec)
            if not store.calibration(body.calibration_id): raise HTTPException(404,"Calibration not found")
            store.set_calibration(key,body.calibration_id);invalidate(d)
            store.update_status(key,"created",0,"Calibration selected")
            return detail(key)

    # Neilavan's algorithm supplies this object; manual offsets are supported.
    @app.post("/api/sessions/{key}/sync")
    @app.put("/api/sessions/{key}/sync")
    def sync_set(key:str,body:SyncProfile):
        with store.lock:
            rec,d=session(key);idle(rec)
            write_json(d/"sync.json",body.model_dump())
            invalidate(d)
            store.update_status(key,"created",0,"Alignment metadata saved; verify before reconstruction")
            return body
    @app.get("/api/sessions/{key}/sync")
    def sync_get(key:str):
        _,d=session(key);return file_json(d/"sync.json")

    def pose_job(key,d,cameras,options):
        try:
            for i,camera in enumerate(cameras):
                store.update_status(key,"processing",int(100*i/len(cameras)),f"Extracting landmarks for camera {camera}")
                src,_=video(d,camera)
                overlay=d/f"overlay_{camera}.mp4"
                temp_overlay=d/f"overlay_{camera}.work.mp4"
                try:
                    seq=extract_pose(src,camera,model,options,temp_overlay,lambda p,m:store.update_status(key,"processing",min(99,int((i+p/100)*100/len(cameras))),m))
                    write_json(d/f"pose_{camera}.json",seq.model_dump())
                    if temp_overlay.exists(): os.replace(temp_overlay,overlay)
                    else: overlay.unlink(missing_ok=True)
                finally: temp_overlay.unlink(missing_ok=True)
            store.update_status(key,"pose_ready",100,"Pose landmarks available")
        except Exception as exc:
            store.update_status(key,"failed",0,f"Pose extraction failed: {exc}")

    def start_pose(key,cameras,options,tasks):
        with store.lock:
            rec,d=session(key);idle(rec)
            if not model.is_file(): raise HTTPException(409,"Model missing; run python -m scripts.download_model")
            for c in cameras: video(d,c)
            invalidate(d)
            for c in cameras:
                (d/f"pose_{c}.json").unlink(missing_ok=True)
                (d/f"overlay_{c}.mp4").unlink(missing_ok=True)
            store.update_status(key,"processing",0,"Queued pose extraction")
            tasks.add_task(pose_job,key,d,cameras,options)
            return detail(key)
    @app.post("/api/sessions/{key}/pose",status_code=202)
    def pose_both(key:str,tasks:BackgroundTasks,options:PoseOptions=PoseOptions()):
        return start_pose(key,["A","B"],options,tasks)
    @app.post("/api/sessions/{key}/pose/{camera}",status_code=202)
    def pose_single(key:str,camera:Camera,tasks:BackgroundTasks,options:PoseOptions=PoseOptions()):
        return start_pose(key,[camera],options,tasks)
    @app.get("/api/sessions/{key}/pose/{camera}")
    def pose_get(key:str,camera:Camera):
        _,d=session(key);return file_json(d/f"pose_{camera}.json")

    def real_inputs(key,rec,d):
        if not rec["calibration_id"]: raise HTTPException(409,"Select a calibration profile")
        cal=store.calibration(rec["calibration_id"])
        if cal is None: raise HTTPException(409,"Calibration profile missing")
        sync=SyncProfile.model_validate(file_json(d/"sync.json"))
        if not sync.verified: raise HTTPException(409,"Verify synchronization before processing")
        poses={c:PoseSequence.model_validate(file_json(d/f"pose_{c}.json")) for c in ("A","B")}
        for c,seq in poses.items():
            g=cal["cameras"][c]
            if (g["width"],g["height"])!=(seq.width,seq.height):
                raise HTTPException(409,f"Camera {c} calibration image size does not match pose pixels")
            if seq.camera_id!=c: raise HTTPException(409,"Pose camera ID mismatch")
        return cal,sync,poses
    @app.get("/api/sessions/{key}/integration")
    def integration_export(key:str):
        rec,d=session(key);idle(rec)
        cal,sync,poses=real_inputs(key,rec,d)
        return {"schema_version":"1.0","session_id":key,"calibration_id":rec["calibration_id"],"calibration":cal,
                "sync":sync.model_dump(),"poses":{c:p.model_dump() for c,p in poses.items()},
                "instructions":"Return ReconstructionInput at POST /api/sessions/{key}/reconstruction. Use aligned time starting at 0."}

    @app.post("/api/sessions/{key}/reconstruction")
    def reconstruction_import(key:str,body:ReconstructionInput):
        with store.lock:
            rec,d=session(key);idle(rec)
            if body.source=="calibrated_dual_view":
                cal,sync,poses=real_inputs(key,rec,d)
                if rec["calibration_id"]!=body.calibration_id: raise HTTPException(409,"Calibration ID mismatch")
                start=body.camera_a_start_s;end=start+body.frames[-1].timestamp
                for camera,lo,hi in (("A",start,end),("B",sync.scale*start+sync.offset_s,sync.scale*end+sync.offset_s)):
                    seq=poses[camera]
                    if lo<seq.frames[0].timestamp-.05 or hi>seq.frames[-1].timestamp+.05:
                        raise HTTPException(422,f"Reconstruction timeline exceeds camera {camera} pose coverage")
            write_json(d/"reconstruction.json",body.model_dump());invalidate(d,reconstruction=False)
            store.update_status(key,"reconstruction_ready",0,"Reconstruction imported",body.source)
            return detail(key)
    @app.post("/api/sessions/{key}/synthetic")
    def synthetic_import(key:str,reps:int=Query(3,ge=1,le=10)):
        with store.lock:
            rec,d=session(key);idle(rec)
            demo=make_demo(reps)
            write_json(d/"reconstruction.json",demo.model_dump());invalidate(d,reconstruction=False)
            store.update_status(key,"reconstruction_ready",0,"Synthetic test fixture loaded","synthetic")
            return detail(key)

    def analysis_job(key,d,body,options,pose,sync):
        try:
            result=analyze_reconstruction(body,options,pose,sync,lambda p,m:store.update_status(key,"processing",p,m,body.source))
            result["session_id"]=key
            write_json(d/"result.json",result)
            store.update_status(key,"completed",100,"Analysis complete",body.source)
        except Exception as exc:
            store.update_status(key,"failed",0,f"Analysis failed: {exc}",body.source)
    @app.post("/api/sessions/{key}/analyze",status_code=202)
    def analyze(key:str,tasks:BackgroundTasks,options:AnalysisOptions=AnalysisOptions()):
        with store.lock:
            rec,d=session(key);idle(rec)
            body=ReconstructionInput.model_validate(file_json(d/"reconstruction.json"))
            pose=sync=None
            if body.source=="calibrated_dual_view":
                cal,sync,poses=real_inputs(key,rec,d);pose=poses[body.baseline_camera]
            invalidate(d,reconstruction=False)
            store.update_status(key,"processing",0,"Queued movement analysis",body.source)
            tasks.add_task(analysis_job,key,d,body,options,pose,sync)
            return detail(key)
    @app.get("/api/sessions/{key}/results")
    def results(key:str):
        _,d=session(key);return file_json(d/"result.json")
    @app.get("/api/sessions/{key}/analytics")
    def analytics(key:str):
        result=results(key)
        return {k:v for k,v in result.items() if k!="frames"}
    @app.get("/api/sessions/{key}/skeleton")
    def skeleton(key:str):
        result=results(key)
        return {"session_id":key,"source":result["source"],"units":result["units"],
                "frames":[{k:f[k] for k in ("timestamp","joints","quality","camera_a_time_s","camera_b_time_s")} for f in result["frames"]]}
    @app.get("/api/sessions/{key}/export.csv")
    def csv_export(key:str):
        return Response(export_csv(results(key)),media_type="text/csv",headers={"Content-Disposition":f'attachment; filename="kinesync_{key}.csv"'})
    @app.get("/api/sessions/{key}/export.json")
    def json_export(key:str):
        _,d=session(key);p=d/"result.json"
        if not p.is_file(): raise HTTPException(404,"Analysis result not available")
        return FileResponse(p,media_type="application/json",filename=f"kinesync_{key}.json")
    return app

app=create_app()
