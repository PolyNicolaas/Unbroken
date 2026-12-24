from badge import *
from PIL import Image,ImageDraw
top=lambda x,y:-y+abs(x)*.6          # open at the top
bot=lambda x,y:y+abs(x)*.6
side=lambda x,y:-x*1.0-y*.4
stem=lambda p,g:(p.x-g.bounds[0])*.35 # legs from the left stem when they cost the same
mid=lambda p,g:abs(p.x-(g.bounds[0]+g.bounds[2])/2)*.6
def items(gs,ang,pref,pick):return [(g,ang,pref,pick) for g in gs]
def mv(gs,x,y):return [A.translate(g,x,y) for g in gs]
def rrect(w,h,r):return box(-w/2+r,-h/2+r,w/2-r,h/2-r).buffer(r,quad_segs=16)
def ell(a,b,n=180):return Polygon([(a*math.cos(t),b*math.sin(t)) for t in np.linspace(0,2*math.pi,n,endpoint=False)])
def heart(w):
    t=np.linspace(0,2*math.pi,240,endpoint=False);x=16*np.sin(t)**3;y=13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t);k=w/32
    return Polygon(np.c_[x*k,y*k]).buffer(1.5).buffer(-1.5)
def shield(w,h):
    P=[(-w/2,h/2),(w/2,h/2)];
    for t in np.linspace(0,1,40):P.append((w/2*(1-t**2.4),h/2-h*.42-h*.58*t))
    for t in np.linspace(1,0,40):P.append((-w/2*(1-t**2.4),h/2-h*.42-h*.58*t))
    return Polygon(P).buffer(-1.2).buffer(1.2)
def scallop(a,b,n,r):
    c=ell(a,b);L=c.exterior.length;return unary_union([c]+[Point(c.exterior.interpolate((i+.5)/n,normalized=True)).buffer(r) for i in range(n)]).buffer(.5).buffer(-.5)
def star(R,r,n=5):return Polygon([((R if i%2==0 else r)*math.sin(i*math.pi/n),(R if i%2==0 else r)*math.cos(i*math.pi/n)) for i in range(2*n)]).buffer(.6).buffer(-.6)
S='sans';O={}
UP=[90];DN=[270]

def tied(gs,ang,pick=stem):   # F and D tied to R and E along the tops; R and E have the legs
    return [(gs[0],('tie',1),top,pick),(gs[1],ang,top,pick),(gs[2],ang,top,pick),(gs[3],('tie',2),top,pick)]
# ---- all inside
f=rrect(46,31,2.5);a,_=row('FRED',S,11,3.0);b,_=row('80',S,11,3.4)
O['in','Rounded box']=(f,items(mv(a,0,15.5-1.8-11),UP,top,stem)+items(mv(b,0,-15.5+1.8),DN,top,mid),[])
f=ell(27,19);a=arch('FRED',S,9.6,3.0,60);b,_=row('80',S,11,3.2)
O['in','Oval']=(f,items(mv(a,0,-60+4.4),[90,80,100,70,110],top,stem)+items(mv(b,0,-19+2.4),[270,260,280],top,mid),[])
R=23.5;f=ell(R,R);a,_=row('FRED',S,10,2.6);b,_=row('80',S,12,3.2)
O['in','Circle']=(f,tied(mv(a,0,3.4),[90])+items(mv(b,0,-R+5.0),[270,255,285],top,mid),[])
f=heart(56);a,_=row('FRED',S,10,2.6);b,_=row('80',S,9.6,2.6)
O['in','Heart']=(f,tied(mv(a,0,-3.4),[90,80,100,70,110])+items(mv(b,0,-15.9),[270,255,285,240,300],top,mid),[])
f=shield(44,42);a,_=row('FRED',S,11,2.8);b,_=row('80',S,13,3.0)
O['in','Shield']=(f,items(mv(a,0,21-1.8-11),UP,top,stem)+items(mv(b,0,-10.8),[270,255,285],top,mid),[])
f=scallop(25.5,18.5,18,3.4);a,_=row('FRED',S,9.6,2.7);b,_=row('80',S,11,3.2)
O['in','Scalloped plaque']=(f,tied(mv(a,0,3.6),[90,85,95])+items(mv(b,0,-14.8),[270,265,275],top,mid),[])
# ---- all outside
f=rrect(46,7,2);a,_=row('FRED',S,12,3.2);b,_=row('80',S,13,3.6)
O['out','Bar']=(f,[],items(mv(a,0,3.5+1.35),DN,top,stem)+items(mv(b,0,-3.5-1.35-13),UP,bot,mid))
R=16;f=ell(R,R);a=arch('FRED',S,9.4,4.6,R+2.0);b,_=row('80',S,11,3.0)
O['out','Circle']=(f,[],items(a,list(range(190,355,5)),top,stem)+items(mv(b,0,-R-1.6-11),[90,75,105,60,120],bot,mid))
f=ell(23,7.5);a=arch('FRED',S,11,3.2,70);b,_=row('80',S,12,3.4)
O['out','Oval']=(f,[],items(mv(a,0,-70+7.5+1.75),[270,260,280,250,290],top,stem)+items(mv(b,0,-7.5-1.4-12),[90,80,100],bot,mid))
def rowout(shape,capx,name,lift=1.0):
    a,wa=row('FRED',S,capx,2.3);b,wb=row('80',S,capx,2.3);x0,y0,x1,y1=shape.bounds;ws=x1-x0;g=2.4;W=wa+wb+ws+2*g;xs=-W/2
    base=rrect(W+3,2.4,1.1);cx=xs+wa+g+ws/2;sh=A.translate(shape,cx-(x0+x1)/2,2.5-y0)
    F=base.union(sh).union(LineString([(cx,0),(cx,2.5+lift)]).buffer(.9)).buffer(.3).buffer(-.3)
    O['out',name]=(F,[],items(mv(a,xs+wa/2,2.6),DN,top,stem)+items(mv(b,W/2-wb/2,2.6),DN,top,mid))
rowout(heart(10.5),9,'Heart, in a row');rowout(star(5.6,2.6),9,'Star, in a row',2.6)
cake=unary_union([box(-22,-7,22,1.5),box(-13,1.5,13,8.5)]).buffer(-.9).buffer(1.8).buffer(-.9)
a,_=row('80',S,11,3.6);b,_=row('FRED',S,11,3.0)
O['out','Two-tier cake']=(cake,[],items(mv(a,0,8.5+1.35),DN,top,mid)+items(mv(b,0,-7-1.6-11),UP,top,stem))
if __name__=='__main__':
    from scipy.spatial import cKDTree
    out={}
    for k,(f,i,o) in O.items():
        P,w=make(f,i,o);L=P.exterior;n=int(L.length/.1);q=np.array([L.interpolate(j*L.length/n).coords[0] for j in range(n)]);m=9
        for j,nb in enumerate(cKDTree(q).query_ball_point(q,.86)):
            for z in nb:
                g=abs(j-z);g=min(g,n-g)
                if g>24:m=min(m,math.dist(q[j],q[z]))
        x0,y0,x1,y1=P.bounds;out[k]=(q,(x1-x0+.84,y1-y0+.84),L.length)
        print(k,'%.0f x %.0f'%out[k][1],'lap %.0f ml %.1f min %.0f'%(L.length,L.length*26*.252/1000,max(L.length/20,20)*27/60),'gap<.86:',None if m==9 else round(m,2),w,L.is_simple)
    for side_,ttl in(('in','All the text inside the frame'),('out','All the text outside the frame')):
        K=[k for k in out if k[0]==side_];bg=(245,244,240);k=19;cw,ch=1400,1120;Im=Image.new('RGB',(cw*2,130+ch*3),bg);D=ImageDraw.Draw(Im);D.text((50,30),ttl,fill=(30,25,20),font_size=76)
        for n,key in enumerate(K):
            q,(w,h),L=out[key];ox=(n%2)*cw+cw/2;oy=130+(n//2)*ch;cx=(q[:,0].min()+q[:,0].max())/2;cy=(q[:,1].min()+q[:,1].max())/2
            lab=chr(65+n)if side_=='in' else chr(71+n)
            D.text((ox-650,oy+20),f'{lab}  {key[1]}',fill=(30,25,20),font_size=56);D.text((ox-650,oy+88),f'{w:.0f} x {h:.0f} mm · {L*26*.252/1000:.1f} ml',fill=(110,100,90),font_size=42)
            r=.42*k
            for x,y in q:
                X=ox+(x-cx)*k;Y=oy+ch/2+60-(y-cy)*k;D.ellipse([X-r,Y-r,X+r,Y+r],fill=(92,58,40))
        Im.resize((1400,(130+ch*3)//2),Image.LANCZOS).save(f'badge-options-{side_}side.png')
