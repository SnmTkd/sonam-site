"""Cuts Sonam's paintings out of the photos in originals/, with a white paper edge. The paint itself is not changed."""
from PIL import Image, ImageDraw, ImageFilter
import math, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def cut(src, name, pts, width, edge=9, bottom=True):
    im = Image.open(R/'originals'/src).convert('RGB')
    x0, y0 = min(p[0] for p in pts)-edge-3, min(p[1] for p in pts)-edge-3
    x1, y1 = max(p[0] for p in pts)+edge+3, max(p[1] for p in pts)+(edge+3 if bottom else 0)
    S = 3; w, h = x1-x0, y1-y0
    m = Image.new('L', (w*S, h*S)); d = ImageDraw.Draw(m); q = [((x-x0)*S, (y-y0)*S) for x, y in pts]
    d.polygon(q, fill=255); o = m.copy(); e = ImageDraw.Draw(o); r = edge*S
    e.line(q+[q[0]], fill=255, width=2*r)
    for x, y in q: e.ellipse((x-r, y-r, x+r, y+r), fill=255)
    m, o = (a.resize((w, h), Image.LANCZOS) for a in (m, o))
    out = Image.new('RGB', (w, h), 'white'); out.paste(im.crop((x0, y0, x1, y1)), (0, 0), m); out.putalpha(o)
    if w > width: out = out.resize((width, h*width//w), Image.LANCZOS)
    out.save(R/'public/assets'/name, quality=84, method=6); print(name, out.size, (R/'public/assets'/name).stat().st_size)
def flower(cx, cy, r, n=11): return [(round(cx+math.cos(i*math.tau/n)*r*(1+.05*(i%3-1))), round(cy+math.sin(i*math.tau/n)*r*(1+.05*(i%2)))) for i in range(n)]
F, S = 'painting-blue-face.jpg', 'paintings-shelf.jpg'
cut(F, 'art-face.webp', [(195,228),(600,254),(1022,280),(1072,380),(1118,560),(1146,720),(1150,900),(1140,1080),(1118,1200),(1105,1400),(1102,1560),(1090,1700),(1060,1860),(880,1790),(640,1845),(430,1800),(250,1850),(225,1700),(180,1500),(130,1300),(85,1180),(70,1000),(62,800),(75,600),(95,420),(130,300)], 900, 12)
cut(S, 'art-cat-garden.webp', [(705,516),(1000,520),(1392,516),(1396,720),(1400,838),(1330,880),(1285,915),(1245,948),(1142,1030),(1140,1076),(1198,1098),(1194,1240),(950,1246),(705,1256)], 800, 8)
cut(S, 'art-sun.webp', [(82,748),(634,746),(628,1270),(460,1275),(280,1284),(182,1268),(130,1180),(112,1100),(132,1000),(130,956),(76,878)], 700, 8)
cut(S, 'art-cat.webp', [(932,628),(974,652),(1022,641),(1058,652),(1124,626),(1126,675),(1139,716),(1145,783),(1197,808),(1235,860),(1250,945),(1238,974),(960,974),(931,925),(916,862),(904,798),(898,744),(908,700),(930,672)], 500, 7, False)
cut(S, 'art-pink.webp', flower(1349,785,57), 200, 5)
cut(S, 'art-daisy.webp', flower(840,830,37), 120, 4)
cut(S, 'art-daisy-2.webp', flower(883,1106,38), 120, 4)
cut('painting-eyes.jpg', 'art-eyes.webp', [(8,14),(700,8),(1512,10),(1505,560),(1516,1120),(1500,1655),(820,1645),(14,1658)], 900, 14)
cut('painting-mountains.jpg', 'art-mountains.webp', [(70,14),(640,8),(1180,14),(1205,330),(1232,720),(1236,1180),(1232,1645),(640,1652),(64,1642),(62,820)], 760, 12)
