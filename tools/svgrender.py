"""SVG-Version von render.py (gleiche Logik, Ausgabe als SVG-String)."""
import math, sys, os
sys.path.insert(0, "/mnt/project-files/trainingsplan/generator")
from figures import pose
from exercises import EX

NEAR="#1e3a5f"; FAR="#9db2c9"; PAD="#b8c0cc"; EQ="#6b7280"; EQL="#d3d9e1"; CABLE="#e07b24"; BAND="#2e9d5b"; DARK="#374151"; GROUND="#c7ced8"
BACK_KINDS={"pad","equip","equip_light","box"}

def prim_points(p):
    k=p[0]
    if k in ("pad","equip","equip_light","cable","band","plateline"): return [p[1],p[2]]
    if k in ("plate","roller","wheel"):
        (x,y),r=p[1],p[2]; return [(x-r,y-r),(x+r,y+r)]
    if k in ("db","dot","bar","handle","arrow"):
        x,y=p[1]; return [(x-.08,y-.08),(x+.08,y+.08)]
    if k=="box":
        _,x,y,w,h=p; return [(x,y),(x+w,y+h)]
    return []

def build(key):
    e=EX[key]; out=[]
    for label,spec,pf in e["frames"]:
        J=pose(spec); g=e["ground"]
        if g=="auto":
            g=min(J[k][1] for k in J if k.startswith(("toe","ankle","knee","hand","hip","shoulder")))-0.035
        props=pf(J,g if g is not None else 0) if pf else []
        out.append((label,spec,J,g,props))
    return out

def f(v): return f"{v:.1f}"

def svg(key, W=320, H=150):
    frames=build(key); n=len(frames); gap=26
    fw=(W-gap*(n-1))/n; top=16; fh=H-top
    pts=[]
    for _,_,J,g,props in frames:
        pts+=list(J.values())
        pts+=[(J["head"][0]-.12,J["head"][1]+.12),(J["head"][0]+.12,J["head"][1]-.12)]
        for p in props: pts+=prim_points(p)
        if g is not None: pts.append((min(x for x,_ in pts),g))
    minx,maxx=min(x for x,_ in pts)-.12,max(x for x,_ in pts)+.12
    miny,maxy=min(y for _,y in pts)-.05,max(y for _,y in pts)+.05
    s=min(fw/(maxx-minx),fh/(maxy-miny))
    o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" stroke-linecap="round" stroke-linejoin="round">']
    for i,(label,spec,J,g,props) in enumerate(frames):
        ox=i*(fw+gap)+(fw-(maxx-minx)*s)/2; oy=(fh-(maxy-miny)*s)/2
        def T(p): return (ox+(p[0]-minx)*s, top+fh-(oy+(p[1]-miny)*s))
        o.append(f'<rect x="{f(i*(fw+gap))}" y="{top}" width="{f(fw)}" height="{f(fh)}" rx="8" fill="#f4f6f9"/>')
        o.append(f'<text x="{f(i*(fw+gap)+4)}" y="11" font-size="10" font-weight="700" fill="#4b5563" font-family="system-ui,sans-serif">{label}</text>')
        def line(a,b,col,w): o.append(f'<line x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}" stroke="{col}" stroke-width="{f(max(.8,w))}"/>')
        def poly(ps,col,w): o.append(f'<polyline points="{" ".join(f(x)+","+f(y) for x,y in ps)}" fill="none" stroke="{col}" stroke-width="{f(max(.8,w))}"/>')
        def circ(c,r,fill,stroke=None,sw=0):
            st=f' stroke="{stroke}" stroke-width="{f(sw)}"' if stroke else ''
            o.append(f'<circle cx="{f(c[0])}" cy="{f(c[1])}" r="{f(r)}" fill="{fill}"{st}/>')
        def prim(p):
            k=p[0]
            if k=="pad": line(T(p[1]),T(p[2]),PAD,.07*s)
            elif k=="equip": line(T(p[1]),T(p[2]),EQ,.03*s)
            elif k=="equip_light": line(T(p[1]),T(p[2]),EQL,.04*s)
            elif k=="cable": line(T(p[1]),T(p[2]),CABLE,.014*s); circ(T(p[1]),.03*s,EQ)
            elif k=="band": line(T(p[1]),T(p[2]),BAND,.022*s)
            elif k=="plateline": line(T(p[1]),T(p[2]),DARK,.05*s)
            elif k=="plate": c=T(p[1]); circ(c,p[2]*s,"#4b5563"); circ(c,p[2]*s*.25,"#9ca3af")
            elif k=="roller": circ(T(p[1]),p[2]*s,"#9ca3af")
            elif k=="wheel": c=T(p[1]); circ(c,p[2]*s,"#fff",DARK,.025*s); circ(c,p[2]*s*.25,DARK)
            elif k=="db": circ(T(p[1]),.06*s,DARK)
            elif k=="dot": circ(T(p[1]),.04*s,"#9ca3af")
            elif k=="bar":
                x,y=T(p[1]); circ((x,y),.045*s,EQ); line((x-.35*s,y),(x+.35*s,y),EQ,.025*s)
            elif k=="handle":
                x,y=T(p[1]); o.append(f'<rect x="{f(x-.08*s)}" y="{f(y)}" width="{f(.16*s)}" height="{f(.035*s)}" fill="{DARK}"/>')
            elif k=="arrow":
                x,y=T(p[1]); a=.07*s
                o.append(f'<path d="M{f(x)} {f(y-a)}l{f(a*.7)} {f(a)}h{f(-a*1.4)}z" fill="#e07b24"/><line x1="{f(x)}" y1="{f(y)}" x2="{f(x)}" y2="{f(y+a*1.2)}" stroke="#e07b24" stroke-width="{f(max(1,.025*s))}"/>')
            elif k=="box":
                _,x,y,w,h=p; a,b=T((x,y)),T((x+w,y+h))
                o.append(f'<rect x="{f(a[0])}" y="{f(b[1])}" width="{f(b[0]-a[0])}" height="{f(a[1]-b[1])}" fill="#d8dde4"/>')
        if g is not None: line(T((minx+.02,g)),T((maxx-.02,g)),GROUND,.025*s)
        back=lambda p: p[0] in BACK_KINDS or (p[0]=="plate" and len(p)>3)
        for p in props:
            if back(p): prim(p)
        front=spec.get("front",False); lw=.075*s
        sides=[("f",NEAR if front else FAR),("n",NEAR)]
        def limbs(side,col):
            poly([T(J["hip_"+side]),T(J["knee_"+side]),T(J["ankle_"+side]),T(J["toe_"+side])],col,lw)
            poly([T(J["sh_"+side]),T(J["elbow_"+side]),T(J["hand_"+side])],col,lw*.9)
        limbs(*sides[0])
        if front:
            line(T(J["hip"]),T(J["shoulder"]),NEAR,.16*s); line(T(J["sh_f"]),T(J["sh_n"]),NEAR,lw); line(T(J["hip_f"]),T(J["hip_n"]),NEAR,lw)
        else: line(T(J["hip"]),T(J["shoulder"]),NEAR,.12*s)
        line(T(J["shoulder"]),T(J["head"]),NEAR,.05*s); circ(T(J["head"]),.105*s,NEAR)
        limbs(*sides[1])
        for p in props:
            if not back(p): prim(p)
        if i<n-1:
            ax=(i+1)*fw+i*gap; y=top+fh/2
            o.append(f'<path d="M{f(ax+5)} {f(y)}H{f(ax+gap-8)}" stroke="#9ca3af" stroke-width="1.6"/><path d="M{f(ax+gap-4)} {f(y)}l-6 -4v8z" fill="#9ca3af"/>')
    o.append('</svg>')
    return "".join(o)
