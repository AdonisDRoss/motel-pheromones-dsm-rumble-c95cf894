from PIL import Image;import numpy as np;from scipy import ndimage as ndi;import sys
def meas(n):
  im=Image.open(f's_{n}.png').convert('RGB'); W,H=im.size
  a=np.array(im).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
  fg=~((g>r+50)&(g>b+50)); mm=50000*W*H/(2688*1512)
  lab,k=ndi.label(fg);s=ndi.sum(fg,lab,range(1,k+1));o=ndi.find_objects(lab)
  ms=sorted([i for i in range(k) if s[i]>mm],key=lambda i:o[i][1].start)
  # glasses: dark pixel rows in top 35% of frame; measure lens frame width via dark blob? use head: hair (dark brown) blob area
  hair=fg&(r<110)&(r>35)&(g<80)&(b<60)&(r>g+8)
  out=[]
  for i in ms:
    m=lab==i+1; hh=(hair&m).sum()
    out.append(int(hh))
  f=1512/H  # normalise to 1512-high sheets
  return [int(x*f*f) for x in out], [ (o[i][0].stop-o[i][0].start)*f for i in ms]
ref=meas('idle')[0]; rm=np.median(ref)
for n in sys.argv[1:]:
  h,hs=meas(n); med=np.median(h) if h else 0
  print(n, len(h), h, 'k~%.2f'%((rm/med)**0.5 if med else 0), [int(x) for x in hs])
