from PIL import Image;import numpy as np;from scipy import ndimage as ndi;import sys
def faces(n, minmain):
  a=np.array(Image.open(f's_{n}.png').convert('RGB')).astype(int)
  r,g,b=a[...,0],a[...,1],a[...,2]
  fg=~((g>r+50)&(g>b+50))
  lab,k=ndi.label(fg);s=ndi.sum(fg,lab,range(1,k+1));o=ndi.find_objects(lab)
  skin=fg&(r>g+12)&(g>b)&(r>120)
  # eyes: dark pixels; face = skin blob containing the topmost skin region
  out=[]
  for i in sorted([i for i in range(k) if s[i]>minmain],key=lambda i:o[i][1].start):
    m=lab==i+1; sk=skin&m
    sl,sk_n=ndi.label(sk)
    best=None
    for j,ob in enumerate(ndi.find_objects(sl),1):
      area=(sl[ob]==j).sum()
      if area<300: continue
      top=ob[0].start
      if best is None or top<best[0]: best=(top,area,ob)
    # face height: rows of that blob until its width narrows (neck) -- use bbox height capped
    if best: out.append(best[1])
    else: out.append(0)
  return out
for n in sys.argv[1:]:
  r=faces(n, 30000 if n in ('light','best') else 50000)
  print(n, r, 'med',int(np.median([x for x in r if x])))
