"""Cuts the medals out of the original photos. Only a mask is applied: no pixel inside the cut is changed."""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
R=Path(__file__).resolve().parent.parent
def cut(src,polys,circles,edge,out,width,box,smooth=1.2):
    im=Image.open(R/'originals'/src).convert('RGB'); m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    for p in polys: d.polygon(p,fill=255)
    for x,y,rx,ry in circles: d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(smooth))
    pad=edge*2; W,H=im.size
    big=Image.new('L',(W+pad*2,H+pad*2),0); big.paste(m,(pad,pad))
    paper=big
    for _ in range(edge//4): paper=paper.filter(ImageFilter.MaxFilter(9))
    paper=paper.filter(ImageFilter.GaussianBlur(2)).point(lambda v:0 if v<110 else 255 if v>145 else int((v-110)*7.3))
    o=Image.new('RGBA',big.size,(251,248,242,0)); o.putalpha(paper)
    ph=Image.new('RGB',big.size,(251,248,242)); ph.paste(im,(pad,pad)); o.paste(ph,(0,0),big); o.putalpha(paper)
    o=o.crop(paper.getbbox()); h=round(o.height*width/o.width); o=o.resize((width,h),Image.LANCZOS)
    o.save(R/'public/assets'/out,quality=84,method=6); print(out,o.size,(R/'public/assets'/out).stat().st_size)
green=[(552,60),(556,30),(590,42),(650,80),(700,113),(750,143),(808,165),(820,300),(832,420),(848,560),(865,700),(880,800),(895,900),(905,950),(930,955),(945,990),(985,1000),(998,1030),(985,1055),(960,1062),(900,1100),(650,1100),(600,1090),(568,1086),(552,1058),(560,1032),(595,1028),(612,985),(600,800),(588,650),(578,500),(565,350),(553,200)]
rib=[(748,142),(748,62),(770,22),(800,28),(850,60),(920,100),(1000,138),(1050,170),(1110,250),(1170,340),(1220,440),(1270,540),(1320,640),(1360,720),(1390,800),(1415,900),(1440,980),(1470,1060),(1499,1130),(1499,1560),(1332,1592),(1300,1490),(1270,1370),(1235,1260),(1200,1120),(1170,1000),(1140,900),(1098,805),(1070,880),(1052,950),(1055,1030),(1065,1120),(1090,1200),(1120,1270),(1150,1350),(1175,1440),(1230,1520),(1290,1592),(1082,1625),(1070,1520),(1072,1420),(1075,1330),(1065,1230),(1045,1130),(1020,1050),(990,980),(960,900),(935,820),(928,700),(930,560),(922,460),(905,380),(885,310),(850,240),(815,160)]
cut('apac-olympics-2024.jpg',[green,rib],[(788,1301,289,291)],16,'medal-apac.webp',900,None)
# Torn above the signatures, so nobody's signature is published
tear=[(1428,712),(1390,706),(1340,711),(1290,704),(1240,709),(1180,705),(1130,709),(1088,715),(1040,713),(990,717),(930,712),(860,716),(790,715),(720,719),(660,718),(600,725),(560,738),(520,744),(470,751),(420,747),(360,755),(300,750),(240,757),(180,749),(120,756),(70,748),(36,752)]
cert=[(3,88),(200,76),(410,61),(700,44),(1000,29),(1300,14),(1447,8),(1436,300)]+tear
clasp=[(420,0),(513,0),(508,26),(492,48),(488,80),(498,140),(450,140),(448,60),(428,30)]
cut('sko-2025-certificate.webp',[cert,clasp],[],12,'medal-sko.webp',1300,None)
