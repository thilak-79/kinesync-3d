"""Rule-based, configurable squat FSM; no medical inference."""
import numpy as np
from .biomechanics import calculate_range_of_motion

def detect_repetitions(frames,options):
    phases=["unavailable"]*len(frames)
    reps=[]
    armed=False; active=None; state="waiting_for_standing"; last_t=None
    def finish(end,complete,reason):
        nonlocal active,state,armed
        s=active["start"]; peak=active["peak"]
        selection=frames[s:end+1]
        left=[f["angles"]["left_knee_flexion"] for f in selection]
        right=[f["angles"]["right_knee_flexion"] for f in selection]
        bilateral=[f["angles"]["knee_difference"] for f in selection]
        cov=sum(l is not None and r is not None for l,r in zip(left,right))/len(selection)
        complete=bool(complete and cov>=options.min_coverage)
        duration=frames[end]["timestamp"]-frames[s]["timestamp"]
        def peak_value(x):
            vals=[v for v in x if v is not None]
            # No peak measurement if the bottom frame is unusable.
            return max(vals) if complete and vals and x[peak-s] is not None else None
        def normalized(values):
            if not complete or len(values)<2 or any(v is None for v in values) or duration<=0: return None
            ts=np.array([f["timestamp"] for f in selection])
            return np.interp(np.linspace(ts[0],ts[-1],101),ts,values).tolist()
        reps.append({"rep_id":len(reps)+1,"status":"complete" if complete else "incomplete",
                     "reason": None if complete else reason or "insufficient coverage",
                     "start_s":frames[s]["timestamp"],"bottom_s":frames[peak]["timestamp"],
                     "end_s":frames[end]["timestamp"],"duration_s":duration,
                     "descent_s":frames[peak]["timestamp"]-frames[s]["timestamp"],
                     "ascent_s":frames[end]["timestamp"]-frames[peak]["timestamp"],
                     "left_peak_deg":peak_value(left),"right_peak_deg":peak_value(right),
                     "mean_bilateral_difference_deg":float(np.mean([x for x in bilateral if x is not None])) if complete and any(x is not None for x in bilateral) else None,
                     "coverage":cov,"left_rom_deg":calculate_range_of_motion(left) if complete else None,
                     "right_rom_deg":calculate_range_of_motion(right) if complete else None,
                     "normalized_left_deg":normalized(left),"normalized_right_deg":normalized(right)})
        active=None;armed=False;state="waiting_for_standing"
    for i,f in enumerate(frames):
        t=f["timestamp"]
        l,r=f["angles"]["left_knee_flexion"],f["angles"]["right_knee_flexion"]
        if last_t is not None and t-last_t>options.max_frame_gap_s:
            if active is not None: finish(i-1,False,"timestamp gap")
            armed=False;state="waiting_for_standing"
        last_t=t
        if l is None or r is None:
            if active is not None: finish(max(active["start"],i-1),False,"missing knee measurement")
            armed=False;state="waiting_for_standing"
            continue
        angle=(l+r)/2
        if active is None:
            if angle<=options.standing_angle_deg:
                armed=True;state="standing"
            if armed and angle>=options.start_angle_deg:
                active={"start":i,"peak":i,"peak_value":angle}; state="descending"
            phases[i]=state
            continue
        if angle>active["peak_value"]:
            active["peak"]=i;active["peak_value"]=angle
        if active["peak_value"]>=options.bottom_angle_deg:
            state="bottom" if active["peak_value"]-angle<options.reversal_deg else "ascending"
        elif active["peak_value"]-angle>=options.reversal_deg:
            state="ascending"
        phases[i]=state
        if angle<=options.standing_angle_deg:
            elapsed=t-frames[active["start"]]["timestamp"]
            good=active["peak_value"]>=options.bottom_angle_deg and elapsed>=options.min_rep_s
            finish(i,good,"depth or duration threshold not reached")
            armed=True;state="standing";phases[i]=state
    if active is not None: finish(len(frames)-1,False,"trial ended before return to standing")
    for f,p in zip(frames,phases): f["phase"]=p
    return reps
