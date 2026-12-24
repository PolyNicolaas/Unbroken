"""Draws jobs.json (from sheet.js) as printed: the line at its own width. python3 draw.py jobs.json out.png columns scale"""
import json,sys,math
from PIL import Image,ImageDraw
J=json.load(open(sys.argv[1]));cols=int(sys.argv[3]);k=float(sys.argv[4]);bg=(245,244,240)
cw=max(int(j['size'][0]*k) for j in J)+50;ch=max(int(j['size'][1]*k) for j in J)+(100 if any(j['label'] for j in J) else 40)
Im=Image.new('RGB',(cw*cols,ch*math.ceil(len(J)/cols)),bg);D=ImageDraw.Draw(Im)
for i,j in enumerate(J):
    ox,oy=(i%cols)*cw,(i//cols)*ch;q=j['line'];x0=min(p[0] for p in q);x1=max(p[0] for p in q);y0=min(p[1] for p in q);y1=max(p[1] for p in q)
    f=lambda p:(ox+cw/2+(p[0]-(x0+x1)/2)*k,oy+(ch+(55 if j['label'] else 0))/2-(p[1]-(y0+y1)/2)*k)
    P=[f(p) for p in q];r=j['w']*k/2
    for x,y in P:D.ellipse([x-r,y-r,x+r,y+r],fill=(92,58,40))
    r*=.22
    for x,y in P:D.ellipse([x-r,y-r,x+r,y+r],fill=(150,108,80))
    if j['label']:D.text((ox+20,oy+12),j['label'],fill=(30,25,20) if j['ok'] else (190,40,30),font_size=26)
    if not j['ok']:D.text((ox+20,oy+44),', '.join(n['code']+' '+str(n.get('part','')) for n in j['notes']),fill=(190,40,30),font_size=20)
Im.save(sys.argv[2])
