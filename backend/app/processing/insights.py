def generate_insights(frames,reps,coverage,minimum):
    findings=[]
    if coverage<minimum:
        findings.append({"kind":"quality","text":f"Both knees were measurable in {coverage:.1%} of analysed frames. Review camera coverage before comparison."})
        return findings
    good=[r for r in reps if r["status"]=="complete"]
    if len(good)<2:
        return [{"kind":"quality","text":"At least two completed, sufficiently measured repetitions are needed for comparison."}]
    first,last=good[0],good[-1]
    for side in ("left","right"):
        a,b=first[f"{side}_peak_deg"],last[f"{side}_peak_deg"]
        if a is not None and b is not None:
            findings.append({"kind":"observation","text":f"{side.title()} peak knee flexion changed by {b-a:+.1f} degrees from repetition {first['rep_id']} to {last['rep_id']}.","rep_ids":[first["rep_id"],last["rep_id"]]})
    findings.append({"kind":"observation","text":f"Final completed repetition duration changed by {last['duration_s']-first['duration_s']:+.2f} seconds relative to the first.","rep_ids":[first["rep_id"],last["rep_id"]]})
    a,b=first["mean_bilateral_difference_deg"],last["mean_bilateral_difference_deg"]
    if a is not None and b is not None:
        findings.append({"kind":"observation","text":f"Mean bilateral knee-angle difference changed by {b-a:+.1f} degrees across those repetitions."})
    return findings
