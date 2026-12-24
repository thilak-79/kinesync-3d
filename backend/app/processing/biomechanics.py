"""Geometry in either 2D or 3D, with consistent knee-flexion convention."""
import numpy as np

def calculate_joint_angle(a,b,c):
    if any(x is None for x in (a,b,c)):
        return None
    u=np.asarray(a,dtype=float)-np.asarray(b,dtype=float)
    v=np.asarray(c,dtype=float)-np.asarray(b,dtype=float)
    norms=np.linalg.norm(u)*np.linalg.norm(v)
    if not np.isfinite(norms) or norms<1e-12:
        return None
    return float(np.degrees(np.arccos(np.clip(np.dot(u,v)/norms,-1,1))))

def calculate_knee_flexion(hip,knee,ankle):
    angle=calculate_joint_angle(hip,knee,ankle)
    return None if angle is None else 180-angle

def calculate_trunk_thigh_angle(shoulder,hip,knee):
    # Geometric included angle; does not establish full anatomical hip flexion.
    return calculate_joint_angle(shoulder,hip,knee)

def distance(a,b):
    if a is None or b is None: return None
    return float(np.linalg.norm(np.asarray(a)-np.asarray(b)))

def calculate_range_of_motion(values):
    v=[x for x in values if x is not None]
    return None if len(v)<2 else max(v)-min(v)

def calculate_bilateral_difference(left,right):
    return None if left is None or right is None else abs(left-right)

def calculate_joint_velocity(previous,current,delta_t,max_gap_s=.20):
    if previous is None or current is None or not 0<delta_t<=max_gap_s: return None
    return float(np.linalg.norm(np.asarray(current)-np.asarray(previous))/delta_t)

def compute_angles(joints):
    out={}
    for side in ("left","right"):
        s,h,k,a=(joints.get(f"{side}_{x}") for x in ("shoulder","hip","knee","ankle"))
        out[f"{side}_knee_flexion"]=calculate_knee_flexion(h,k,a)
        out[f"{side}_trunk_thigh_angle"]=calculate_trunk_thigh_angle(s,h,k)
    out["knee_difference"]=calculate_bilateral_difference(out["left_knee_flexion"], out["right_knee_flexion"])
    return out

def measurements(joints):
    out={}
    for side in ("left","right"):
        h,k,a=(joints.get(f"{side}_{x}") for x in ("hip","knee","ankle"))
        out[f"{side}_thigh_length_m"]=distance(h,k)
        out[f"{side}_shank_length_m"]=distance(k,a)
    h=[joints.get("left_hip"),joints.get("right_hip")]
    out["hip_height_m"]=None if any(x is None for x in h) else (h[0][1]+h[1][1])/2
    return out
