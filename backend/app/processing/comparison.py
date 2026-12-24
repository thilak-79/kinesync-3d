"""Paired 2D/3D/reference statistics, never treat 3D as ground truth."""
import bisect
import numpy as np
from .biomechanics import compute_angles

def nearest_pixels(sequence,timestamp,max_error,threshold,times=None):
    if sequence is None: return None,None
    frames=sequence.frames
    times=[f.timestamp for f in frames] if times is None else times
    idx=bisect.bisect_left(times,timestamp)
    candidates=[i for i in (idx-1,idx) if 0<=i<len(times)]
    if not candidates: return None,None
    closest=min(candidates,key=lambda i:abs(times[i]-timestamp))
    delta=abs(times[closest]-timestamp)
    if delta>max_error: return None,None
    lm=frames[closest].landmarks
    return {key: value.pixel if value is not None and value.visibility is not None and value.visibility>=threshold and (value.presence is None or value.presence>=threshold) else None for key,value in lm.items()},delta

def compare_errors(estimate,reference):
    pairs=[(a,b) for a,b in zip(estimate,reference) if a is not None and b is not None]
    if not pairs: return {"n":0,"mae_deg":None,"rmse_deg":None,"bias_deg":None}
    e=np.array([a-b for a,b in pairs])
    return {"n":len(e),"mae_deg":float(np.mean(np.abs(e))),"rmse_deg":float(np.sqrt(np.mean(e**2))),"bias_deg":float(np.mean(e))}

def comparison_summary(frames):
    result={}
    for name in ("left_knee_flexion","right_knee_flexion","left_trunk_thigh_angle","right_trunk_thigh_angle"):
        a=[f["angles"].get(name) for f in frames]
        raw=[f["raw_angles"].get(name) for f in frames]
        b=[f["baseline_angles"].get(name) for f in frames]
        ref=[f["reference_angles"].get(name) for f in frames]
        # Reference errors use identical paired timestamps across both methods.
        common=[i for i,(x,y,z) in enumerate(zip(a,b,ref)) if None not in (x,y,z)]
        select=lambda v:[v[i] for i in common]
        result[name]={"2d_3d_difference":compare_errors(b,a),
                      "raw_2d_3d_difference":compare_errors(b,raw),
                      "comparison_processing":"2D raw image angles vs 3D filtered angles; raw_2d_3d_difference compares against unsmoothed quality-screened 3D.",
                      "2d_vs_reference":compare_errors(select(b),select(ref)),
                      "3d_vs_reference":compare_errors(select(a),select(ref)),
                      "raw_3d_vs_reference":compare_errors(select(raw),select(ref)),
                      "reference_note":"Only common timestamps with an independent supplied reference are included."}
    return result

def repeatability(reps):
    result={}
    complete=[r for r in reps if r["status"]=="complete"]
    for side in ("left","right"):
        vals=[r[f"{side}_peak_deg"] for r in complete if r[f"{side}_peak_deg"] is not None]
        curves=[r[f"normalized_{side}_deg"] for r in complete if r[f"normalized_{side}_deg"] is not None]
        result[side]={"n_peaks":len(vals),"peak_sd_deg":float(np.std(vals,ddof=1)) if len(vals)>=2 else None,
                      "n_curves":len(curves),"mean_pointwise_sd_deg":float(np.std(curves,axis=0,ddof=1).mean()) if len(curves)>=2 else None}
    return result
