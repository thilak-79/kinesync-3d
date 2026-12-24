import csv
from io import StringIO
from .biomechanics import compute_angles, measurements, calculate_joint_velocity, calculate_range_of_motion
from .filtering import smooth_joint
from .repetitions import detect_repetitions
from .comparison import nearest_pixels, comparison_summary, repeatability
from .insights import generate_insights
from ..schemas import KEY_JOINTS

def analyze_reconstruction(data,options,baseline_pose=None,sync=None,progress=lambda p,m:None):
    timestamps=[f.timestamp for f in data.frames]
    names=sorted(set(KEY_JOINTS).union(*(set(f.joints) for f in data.frames)))
    raw={}; filtered={}; spikes={}; filtered_flags={}
    for i,name in enumerate(names):
        values=[]
        for f in data.frames:
            # Reliable joints only. A review frame may contain reliable per-joint data.
            status=f.quality.per_joint.get(name,f.quality.status)
            values.append(f.joints.get(name) if status=="reliable" and f.quality.status!="unavailable" else None)
        raw[name],filtered[name],spikes[name],filtered_flags[name]=smooth_joint(values,timestamps,options)
        progress(15+int(40*(i+1)/len(names)),"Filtering trajectories")
    frames=[]; previous=None; origin_height=None
    baseline_times=[f.timestamp for f in baseline_pose.frames] if baseline_pose is not None else None
    for idx,f in enumerate(data.frames):
        j={n:filtered[n][idx] for n in names}
        orig={n:list(f.joints[n]) if f.joints.get(n) is not None else None for n in names}
        clean={n:raw[n][idx] for n in names}
        raw_angles=compute_angles(clean); angles=compute_angles(j)
        m=measurements(j)
        if origin_height is None and m["hip_height_m"] is not None:
            origin_height=m["hip_height_m"]
        m["hip_displacement_m"]=None if origin_height is None or m["hip_height_m"] is None else m["hip_height_m"]-origin_height
        velocity={n:None if previous is None else calculate_joint_velocity(previous["joints"][n],j[n],f.timestamp-previous["timestamp"],options.max_frame_gap_s) for n in names}
        baseline_time=data.camera_a_start_s+f.timestamp
        if data.baseline_camera=="B" and sync is not None:
            baseline_time=sync.scale*baseline_time+sync.offset_s
        if data.source=="synthetic":
            pixels,delta=f.baseline_2d,None
        else:
            pixels,delta=nearest_pixels(baseline_pose,baseline_time,options.max_baseline_time_error_s,options.baseline_min_visibility,baseline_times)
        baseline_angles=compute_angles(pixels or {})
        reasons=list(f.quality.reasons)
        rejected=[n for n in names if spikes[n][idx]]
        if rejected: reasons.append("isolated position spike rejected")
        status=f.quality.status
        if not any(v is not None for v in j.values()): status="unavailable"
        elif status=="reliable" and any(j[n] is None for n in KEY_JOINTS): status="review"
        row={"timestamp":f.timestamp,"camera_a_time_s":data.camera_a_start_s+f.timestamp,
             "camera_b_time_s":None if sync is None else sync.scale*(data.camera_a_start_s+f.timestamp)+sync.offset_s,
             "raw_joints":orig,"joints":j,"raw_angles":raw_angles,"angles":angles,
             "baseline_angles":baseline_angles,"baseline_time_error_s":delta,
             "reference_angles":f.reference_angles,"measurements":m,"joint_speed_m_s":velocity,
             "quality":{"status":status,"reprojection_error_px":f.quality.reprojection_error_px,
                        "per_joint":{n:("unavailable" if j[n] is None else "reliable") for n in names},
                        "source_per_joint":f.quality.per_joint,"reasons":reasons,
                        "rejected_spikes":rejected,"filtered_joints":[n for n in names if filtered_flags[n][idx] and j[n] is not None]}}
        frames.append(row);previous=row
    progress(70,"Detecting repetitions")
    reps=detect_repetitions(frames,options)
    coverage=sum(f["angles"]["left_knee_flexion"] is not None and f["angles"]["right_knee_flexion"] is not None for f in frames)/len(frames)
    completed=[x for x in reps if x["status"]=="complete"]
    metrics={"frame_count":len(frames),"both_knees_coverage":coverage,"completed_reps":len(completed),
             "incomplete_reps":len(reps)-len(completed),
             "left_knee_rom_deg":calculate_range_of_motion([f["angles"]["left_knee_flexion"] for f in frames]),
             "right_knee_rom_deg":calculate_range_of_motion([f["angles"]["right_knee_flexion"] for f in frames]),
             "reference_frames":sum(bool(f["reference_angles"]) for f in frames)}
    progress(85,"Building comparison and coaching insights")
    return {"schema_version":"1.0","source":data.source,"calibration_id":data.calibration_id,
            "units":{"position":"m","angle":"degree","time":"s"},
            "options":options.model_dump(),"frames":frames,"repetitions":reps,"summary":metrics,
            "comparison":comparison_summary(frames),"repeatability":repeatability(reps),
            "insights":generate_insights(frames,reps,coverage,options.min_coverage),
            "limitations":["Knee flexion and trunk-thigh angle are geometric estimates.",
                           "Quality flags measure declared reliability, not clinical accuracy.",
                           "2D/3D disagreement alone does not establish accuracy.",
                           "Repetition timing starts at the configured start threshold.",
                           "Synthetic data demonstrates software behaviour only." if data.source=="synthetic" else "Calibration and reconstruction quality must be experimentally validated."]}

def export_csv(result):
    f=StringIO()
    writer=csv.writer(f)
    writer.writerow(["timestamp_s","source","left_knee_3d_deg","right_knee_3d_deg","left_knee_2d_deg","right_knee_2d_deg","left_trunk_thigh_deg","right_trunk_thigh_deg","quality","phase"])
    for frame in result["frames"]:
        a,b=frame["angles"],frame["baseline_angles"]
        writer.writerow([frame["timestamp"],result["source"],a["left_knee_flexion"],a["right_knee_flexion"],b["left_knee_flexion"],b["right_knee_flexion"],a["left_trunk_thigh_angle"],a["right_trunk_thigh_angle"],frame["quality"]["status"],frame["phase"]])
    return f.getvalue()
