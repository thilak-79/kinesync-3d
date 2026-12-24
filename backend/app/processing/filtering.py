"""Conservative offline smoothing. Reject isolated spikes, keep gaps visible."""
import numpy as np
from scipy.signal import butter, sosfiltfilt

def valid_runs(mask, times, max_gap):
    start=None
    for i,ok in enumerate(mask):
        if start is not None and (not ok or times[i]-times[i-1]>max_gap):
            yield start,i
            start=None
        if ok and start is None: start=i
    if start is not None: yield start,len(times)

def smooth_joint(values,times,options):
    a=np.array([v if v is not None else [np.nan]*3 for v in values],float)
    t=np.asarray(times,float)
    clean=a.copy()
    rejected=np.zeros(len(t),bool)
    # Only flag a large isolated spike whose immediate neighbours agree.
    for i in range(1,len(t)-1):
        if not np.isfinite(a[i-1:i+2]).all() or max(t[i]-t[i-1],t[i+1]-t[i])>options.max_frame_gap_s:
            continue
        pred=a[i-1]+(a[i+1]-a[i-1])*(t[i]-t[i-1])/(t[i+1]-t[i-1])
        if np.linalg.norm(a[i]-pred)>options.position_spike_m and np.linalg.norm(a[i+1]-a[i-1])<options.position_spike_m/2:
            clean[i]=np.nan
            rejected[i]=True
    valid=np.isfinite(clean).all(axis=1)
    work=clean.copy()
    # Bridge only small internal holes FOR FILTERING. Restore missing output below.
    ids=np.flatnonzero(valid)
    for left,right in zip(ids,ids[1:]):
        if right>left+1 and t[right]-t[left]<=options.max_short_gap_s and max(np.diff(t[left:right+1]))<=options.max_frame_gap_s:
            for d in range(3): work[left+1:right,d]=np.interp(t[left+1:right],t[[left,right]],clean[[left,right],d])
    mask=np.isfinite(work).all(axis=1)
    output=work.copy()
    filtered=np.zeros(len(t),bool)
    for lo,hi in valid_runs(mask,t,options.max_frame_gap_s):
        if hi-lo<5: continue
        tx=t[lo:hi]
        step=float(np.median(np.diff(tx)))
        fs=1/step
        if options.cutoff_hz>=fs/2: continue
        # Resampling lets the filter operate on a regular grid. No extrapolation.
        n=max(2,int(round((tx[-1]-tx[0])/step))+1)
        grid=np.linspace(tx[0],tx[-1],n)
        fs_grid=(n-1)/(tx[-1]-tx[0])
        if options.cutoff_hz>=fs_grid/2: continue
        sos=butter(2,options.cutoff_hz,fs=fs_grid,output="sos")
        regular=np.column_stack([np.interp(grid,tx,work[lo:hi,d]) for d in range(3)])
        try: smoothed=sosfiltfilt(sos,regular,axis=0)
        except ValueError: continue # short valid runs: retain measured geometry
        output[lo:hi]=np.column_stack([np.interp(tx,grid,smoothed[:,d]) for d in range(3)])
        filtered[lo:hi]=True
    output[~valid]=np.nan
    def serial(arr): return [row.tolist() if np.isfinite(row).all() else None for row in arr]
    return serial(clean),serial(output),rejected.tolist(),filtered.tolist()
