"""Deterministic, clearly labelled kinematic fixture for software testing."""
import numpy as np
from ..schemas import ReconstructionInput, ReconstructionFrame, FrameQuality

def make_demo(reps=3,fps=30):
    frames=[]; duration=reps*3.4+1.0
    for i in range(round(duration*fps)+1):
        t=i/fps
        cycle=(t-.5)%3.4
        if t<.5 or t>=.5+reps*3.4: angle=0.
        elif cycle<=2.8: angle=95*(1-np.cos(2*np.pi*cycle/2.8))/2
        else: angle=0.
        joints={}; px={}
        for side,x,delta in [("left",-.16,0),("right",.16,2.5)]:
            theta=np.radians(max(0,angle-delta)); half=theta/2
            ankle=np.array([x,.06,0.])
            knee=ankle+np.array([0,.44*np.cos(half),.44*np.sin(half)])
            hip=knee+np.array([0,.45*np.cos(half),-.45*np.sin(half)])
            shoulder=hip+np.array([0,.48*np.cos(theta/4),.48*np.sin(theta/4)])
            for name,point in zip(("ankle","knee","hip","shoulder"),(ankle,knee,hip,shoulder)):
                key=f"{side}_{name}"
                joints[key]=tuple(point.tolist())
                # Orthographic side-view fixture; actual real baseline comes from pose pixels.
                px[key]=(float(640+350*point[2]),float(600-350*point[1]))
        frames.append(ReconstructionFrame(timestamp=t,joints=joints,baseline_2d=px,
                      quality=FrameQuality(status="reliable",per_joint={n:"reliable" for n in joints}),
                      reference_angles={"left_knee_flexion":float(angle),"right_knee_flexion":float(max(0,angle-2.5))}))
    return ReconstructionInput(source="synthetic",frames=frames)
