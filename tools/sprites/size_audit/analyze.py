import json, numpy as np
R=json.load(open('measured.json'))
# rows that are naturally not upright (excluded from standing comparison)
SKIP=("knock","down","getUp","crouch","jump","air","fall","slam","carry","grab","spin","flip","dash","backDash","sweep","ultFall","ultSpin","victory","hurt","dead","sit","lie","roll","tag","ultAim","intro")
def med(a): return float(np.median(a))
bad=[]
for fid,tab in R.items():
    if "idle" not in tab: print(fid,"no idle"); continue
    ih=[f['H'] for f in tab['idle']['frames'] if f]; ia=[f['A'] for f in tab['idle']['frames'] if f]
    IH,IA=med(ih),med(ia)
    for an,row in tab.items():
        fr=[f for f in row['frames'] if f]
        if not fr: continue
        H=[f['H'] for f in fr]; A=[f['A'] for f in fr]
        upright = not any(s.lower() in an.lower() for s in SKIP)
        mh=med(H)/IH; ma=med(A)/IA
        # adjacent jump within row
        jmp=max([abs(H[i+1]-H[i])/max(H[i],1) for i in range(len(H)-1)] or [0])
        ja=max([abs(A[i+1]-A[i])/max(A[i],1) for i in range(len(A)-1)] or [0])
        if upright and (mh<0.85 or mh>1.18 or ma<0.80 or ma>1.22):
            bad.append((fid,an,'rowSize',round(mh,2),round(ma,2),len(fr)))
        if upright and (ja>0.30):
            bad.append((fid,an,'frameJump',round(jmp,2),round(ja,2),len(fr)))
    print(f"{fid:13s} idleH={IH:5.1f} idleA={IA:5.1f}")
print(len(bad)); 
import collections
c=collections.Counter(b[0] for b in bad); print(dict(c))
json.dump(bad,open('bad.json','w'))
