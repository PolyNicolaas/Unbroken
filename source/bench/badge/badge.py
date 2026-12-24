import json,math,numpy as np
from shapely.geometry import *
from shapely.ops import unary_union,nearest_points
from shapely import affinity as A
G=json.load(open('glyphs.json'));d=.88
def smooth(P):
    P=[tuple(p) for p in P]
    if len(P)<3:return P
    cl=math.dist(P[0],P[-1])<1e-6
    def corner(Q,i):
        if i in(0,len(Q)-1):
            if not cl:return True
            a,b,c=Q[-2],Q[0],Q[1]
        else:a,b,c=Q[i-1],Q[i],Q[i+1]
        return abs(math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])))>math.radians(46)
    fx=[corner(P,i) for i in range(len(P))]
    for _ in range(4):
        Q=[];F=[]
        for i,p in enumerate(P):
            if fx[i]:Q.append(p);F.append(True)
            if i==len(P)-1:break
            q=P[i+1]
            for t in(.25,.75):Q.append((p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])));F.append(False)
        if cl and not fx[0]:Q.append(Q[0]);F.append(False)
        P,fx=Q,F
    return P
def glyph(c,font,cap):
    "strokes, y up, baseline 0, left 0"
    g=MultiLineString([smooth(s) for s in G[font][c] if len(s)>1]);x0,y0,x1,y1=g.bounds
    g=A.translate(g,-x0,-y1);return A.scale(g,cap,-cap,origin=(0,0))
def row(t,font,cap,gap):
    x=0;out=[]
    for c in t:
        g=glyph(c,font,cap);out.append(A.translate(g,x,0));x+=g.bounds[2]+gap
    w=x-gap;return [A.translate(g,-w/2,0) for g in out],w
def arch(t,font,cap,gap,R,up=True):
    "letters standing on a circle of radius R centred 0,0 (their feet on it)"
    gs=[glyph(c,font,cap) for c in t];Rm=R+cap*.35;tot=sum(g.bounds[2] for g in gs)+gap*(len(gs)-1);a=tot/2/Rm;out=[]
    for g in gs:
        w=g.bounds[2];m=a-w/2/Rm;h=A.translate(g,-w/2,R);out.append(A.rotate(h,math.degrees(m),origin=(0,0)));a-=(w+gap)/Rm
    return out
def EIGHT(g):
    b=g.bounds;m=(b[0]+b[2])/2;v=LineString([(m,b[1]-1),(m,b[3]+1)]).intersection(g);return (len(v.geoms) if hasattr(v,'geoms') else 1)>=3 and g.buffer(d/2).intersection(Point(b[0],b[1]).buffer(.05*(b[3]-b[1]))).is_empty
def opened(g,pref,avoid=None):
    "the ribbon round a glyph, every counter opened with a cut one strand wide"
    P=g.buffer(d/2,quad_segs=12)
    P=Polygon(P.exterior,[r for r in P.interiors if Polygon(r).area>.5]) if P.geom_type=='Polygon' else P
    cx,cy=P.centroid.coords[0];H=P.bounds[3]-P.bounds[1]
    if len(P.interiors)==2 and getattr(pref,'eight',1) and P.bounds[3]-P.bounds[1]>1.25*(P.bounds[2]-P.bounds[0]) and EIGHT(g):
        # an 8: one upright cut through its waist, so both halves pinch in evenly
        c=[Polygon(r).centroid for r in P.interiors];mx=(P.bounds[0]+P.bounds[2])/2;lo,hi=sorted(c,key=lambda p:p.y)
        Q=P.difference(LineString([(mx,lo.y),(mx,hi.y)]).buffer(d/2,cap_style=2))
        if Q.geom_type=='Polygon':P=Q
    for _ in range(4):
        n=len(P.interiors)
        if not n:break
        best=None
        for ln in g.geoms:
            for s in np.arange(0,ln.length,.25):
                p=ln.interpolate(s);q=ln.interpolate(min(ln.length,s+.05));p0=ln.interpolate(max(0,s-.05));tx,ty=q.x-p0.x,q.y-p0.y;L=math.hypot(tx,ty) or 1;tx/=L;ty/=L
                cut=LineString([(p.x-ty*d*1.3,p.y+tx*d*1.3),(p.x+ty*d*1.3,p.y-tx*d*1.3)]).buffer(d*.5,cap_style=2)
                if g.intersection(cut.buffer(.35)).length>2.2*d:continue
                Q=P.difference(cut)
                if Q.geom_type!='Polygon' or len(Q.interiors)>=n:continue
                sc=pref((p.x-cx)/H,(p.y-cy)/H)+(0 if avoid is None or avoid.distance(p)>1.8*d else 5)
                if best is None or sc<best[0]:best=(sc,Q)
        if not best:break
        P=best[1]
    return P
def leg(g,target_line,ang,others,rng=12,pick=None,minlen=.0):
    "the straight leg from the glyph to the frame's edge, shortest first, clear of everything else"
    best=None
    for ln in g.geoms:
        n=max(2,int(ln.length/.3))
        for k in range(n+1):
            p=ln.interpolate(k/n,normalized=True)
            for a in ang:
                e=(p.x+rng*math.cos(math.radians(a)),p.y+rng*math.sin(math.radians(a)));ray=LineString([(p.x,p.y),e]);h=ray.intersection(target_line)
                if h.is_empty:continue
                q=nearest_points(Point(p),h)[1];L=LineString([(p.x,p.y),(q.x,q.y)])
                if L.length>.1:
                    r=L.difference(Point(p).buffer(.6*d))
                    if r.length and g.distance(r)<.35*d and g.intersection(L.difference(Point(p).buffer(.05))).length+0*1>0:continue
                    if g.intersection(L.difference(Point(p).buffer(.1))).is_empty is False:continue
                    if any(o.distance(L)<1.9*d for o in others):continue
                sc=L.length+(pick(p,g) if pick else 0)
                if best is None or sc<best[0]:best=(sc,L)
    return best[1] if best else None
def tie(g,o):
    "a letter joined to its neighbour along the tops, as a ligature"
    y=min(g.bounds[3],o.bounds[3]);h=LineString([(-99,y-.02),(99,y-.02)]);a=g.intersection(h.buffer(.05)).bounds;b=o.intersection(h.buffer(.05)).bounds
    return LineString([(a[2],y),(b[0],y)]) if a[0]<b[0] else LineString([(a[0],y),(b[2],y)])
def clean(P,r=.33):
    P=P.buffer(-r,quad_segs=10).buffer(2*r,quad_segs=10).buffer(-r,quad_segs=10)
    return P
def make(frame,inside=(),outside=(),angI=None,angO=None):
    """inside/outside: lists of (glyph, angles, opening preference). Everything one loop."""
    P=frame;E=frame.exterior;warn=[]
    for sgn,items in((-1,inside),(1,outside)):
        gs=[i[0] for i in items]
        for i,(g,ang,pref,pick) in enumerate(items):
            L=tie(g,gs[ang[1]]) if ang[0]=='tie' else leg(g,E,ang,[o for j,o in enumerate(gs) if j!=i],pick=pick)
            if L is None:warn.append(f'no leg {i}');continue
            a,b=L.coords[0],L.coords[-1];l=L.length or 1;ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l
            c=L if ang[0]=='tie' else LineString([a,(b[0]+ux*d,b[1]+uy*d)]) if sgn<0 else LineString([a,(b[0]+ux*d*.6,b[1]+uy*d*.6)])
            R=opened(g,pref,avoid=L).union(c.buffer(d/2,cap_style=1))
            R=Polygon(R.exterior,[r for r in R.interiors if Polygon(r).area>.5])
            P=P.difference(R) if sgn<0 else P.union(R)
    P=clean(P)
    if P.geom_type!='Polygon':warn.append('pieces %d'%len(P.geoms));P=max(P.geoms,key=lambda q:q.area)
    if P.interiors:
        big=[r for r in P.interiors if Polygon(r).area>.3]
        if big:warn.append('holes %d'%len(big))
        P=Polygon(P.exterior)
    return P,warn
