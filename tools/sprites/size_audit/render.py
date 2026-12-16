import json, sys
from PIL import Image, ImageDraw
t=json.load(open('tables.json')); R=json.load(open('measured.json'))
BS={"Dummy":1,"Zach":1,"Hew":0.595,"Donny":0.585,"JT":0.83,"Jackson":0.5,"Greg":0.5,"Johnny":0.5,"Amber":0.5,"Stan Lee":0.5,"Bird":0.5,"Buddy Harley":0.5,"Phil":0.5,"J.E.D.":0.5,"Trent":0.5,"Sam":0.53,"Don Yeti":0.5,"Halvorsen":1.2}
def strip(fid,an,Z=1.6):
    d=t[fid][an]; im=Image.open(d['url']).convert('RGBA'); n=d['frames']; sw=im.width//n; sh=im.height
    out=[]
    for i in range(n):
        k=122*max(1,sh/128)*BS[fid]*(d.get('scale') or 1)*((d.get('frameScale') or d.get('fs') or [1]*n)[i] if (d.get('fs')) and i<len(d['fs']) else 1)
        r=k/sh*Z
        c=im.crop((i*sw,0,(i+1)*sw,sh)); c=c.resize((max(1,int(sw*r)),max(1,int(sh*r))),Image.NEAREST)
        out.append(c)
    return out
def sheet(fid,rows,path,Z=1.6):
    ih=R[fid]['idle']['frames']; IH=sorted(f['H'] for f in ih if f)[len(ih)//2]*Z
    strips=[('idle',strip(fid,'idle',Z))]+[(a,strip(fid,a,Z)) for a in rows]
    H=int(max(c.height for _,s in strips for c in s))+14
    Wmax=max(sum(c.width for c in s)+8*len(s) for _,s in strips)
    img=Image.new('RGBA',(Wmax+110,H*len(strips)),(40,40,48,255)); dr=ImageDraw.Draw(img)
    for ri,(a,s) in enumerate(strips):
        y0=ri*H; base=y0+H-6
        dr.text((3,y0+4),a,fill=(255,255,120,255))
        dr.line((110,base,Wmax+110,base),fill=(90,90,100,255)); dr.line((110,base-IH,Wmax+110,base-IH),fill=(255,80,80,255))
        x=110
        for c in s:
            # bottom-align by cell bottom (feet at cell bottom ~227/232)
            img.alpha_composite(c,(x,int(base-c.height+ (c.height*(232-227)/232 if c.height>0 else 0)))); x+=c.width+8
    img.convert('RGB').save(path)
fid=sys.argv[1]; sheet(fid,sys.argv[3:],sys.argv[2])
