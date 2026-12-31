import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import extra, extra2, extra3, svgrender as r, cairosvg
keys=sys.argv[1].split(",")
parts=[]; 
for i,k in enumerate(keys):
    s=r.svg(k); inner=s[s.index('>')+1:-6]
    parts.append(f'<g transform="translate({(i%3)*330},{(i//3)*170})"><text x="0" y="168" font-size="11">{k}</text>{inner}</g>')
rows=(len(keys)+2)//3
out=f'<svg xmlns="http://www.w3.org/2000/svg" width="990" height="{rows*170+10}" stroke-linecap="round"><rect width="100%" height="100%" fill="white"/>'+"".join(parts)+'</svg>'
cairosvg.svg2png(bytestring=out.encode(), write_to=sys.argv[2])
