import json, sys, numpy as np
from PIL import Image
BS={"Dummy":1,"Zach":1,"Hew":0.595,"Donny":0.585,"JT":0.83,"Jackson":0.5,"Greg":0.5,"Johnny":0.5,"Amber":0.5,"Stan Lee":0.5,"Bird":0.5,"Buddy Harley":0.5,"Phil":0.5,"J.E.D.":0.5,"Trent":0.5,"Sam":0.53,"Don Yeti":0.5,"Halvorsen":1.2}
t=json.load(open('tables.json'))
cache={}
def frames(d):
    im=Image.open(d['url']).convert('RGBA'); a=np.array(im)[:,:,3]
    n=d['frames']; sw=im.width//n; sh=im.height; out=[]
    for i in range(n):
        c=a[:,i*sw:(i+1)*sw]>40
        ys=np.where(c.any(1))[0]; xs=np.where(c.any(0))[0]
        if len(ys)==0: out.append(None); continue
        out.append(dict(ph=ys[-1]-ys[0]+1,pw=xs[-1]-xs[0]+1,top=int(ys[0]),bot=int(ys[-1]),area=int(c.sum()),sh=sh,sw=sw))
    return out
res={}
for fid,tab in t.items():
    res[fid]={}
    for an,d in tab.items():
        try: fr=frames(d)
        except Exception as e: continue
        rows=[]
        for i,m in enumerate(fr):
            if m is None: rows.append(None); continue
            k=122*max(1,m['sh']/128)*BS.get(fid,1)*(d.get('scale') or 1)*((d.get('fs') or [])[i] if d.get('fs') and i<len(d['fs']) else 1)
            r=k/m['sh']
            rows.append(dict(H=m['ph']*r,W=m['pw']*r,A=(m['area']**.5)*r,top=m['top'],bot=m['bot'],sh=m['sh'],k=k))
        res[fid][an]=dict(frames=rows,scale=d.get('scale'),fs=d.get('fs'))
json.dump(res,open('measured.json','w'))
print("ok",sum(len(v) for v in res.values()))
