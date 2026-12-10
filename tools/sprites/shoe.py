from PIL import Image;import numpy as np;from scipy import ndimage as ndi;import sys
def shoes(n, minmain=50000):
  a=np.array(Image.open(f's_{n}.png').convert('RGB')).astype(int)
  fg=~((a[...,1]>a[...,0]+50)&(a[...,1]>a[...,2]+50))
  lab,k=ndi.label(fg);s=ndi.sum(fg,lab,range(1,k+1));o=ndi.find_objects(lab)
  gray=(a.max(2)-a.min(2)<25)&(a.min(2)>90)
  out=[]
  for i in sorted([i for i in range(k) if s[i]>minmain],key=lambda i:o[i][1].start):
    m=lab==i+1; ys=np.where(m.any(1))[0]; y0,y1=ys[0],ys[-1]
    g=(gray&m); g[:y0+int((y1-y0)*0.6)]=False
    gl,gk=ndi.label(g); 
    if gk==0: out.append(0);continue
    gs=sorted(ndi.sum(g,gl,range(1,gk+1)),reverse=True)
    out.append(int(gs[0]))
  return out
for n in sys.argv[1:]:
  r=shoes(n, 50000 if n not in ('light','best') else 30000)
  print(n, r, 'median',int(np.median([x for x in r if x])))
