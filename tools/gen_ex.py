import sys, json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import extra, extra2, extra3, svgrender as r
from exdata import X, PLANS
import kai_liste, muskeln
kai_liste.apply()
muskeln.apply()
figs={}
for e in X:
    if e["fig"] not in figs: figs[e["fig"]]=r.svg(e["fig"])
# Prüfen: jeder Slot hat >= 2 Kandidaten
for p in PLANS:
    for s in p["slots"]:
        c=[e["id"] for e in X if set(e["cats"])&set(s["cats"]) and (e["eq"]=="beide" or e["eq"]==p["eq"])]
        print(p["id"], s["cats"], len(c))
out="// automatisch erzeugt aus build/exdata.py\nconst FIGS="+json.dumps(figs,ensure_ascii=False)+";\nconst EXERCISES="+json.dumps(X,ensure_ascii=False)+";\nconst MUSCLE_GROUPS="+json.dumps(muskeln.GROUPS,ensure_ascii=False)+";\nconst PLANS="+json.dumps(PLANS,ensure_ascii=False)+";\n"
open(sys.argv[1],'w').write(out); print(len(X),"Übungen",len(figs),"Figuren",len(out)//1024,"KB")
