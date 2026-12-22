"""Vystřihne princeznu a oblečky z naskenovaného obrázku do assets/*.png"""
import sys, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent
im = ImageOps.exif_transpose(Image.open(R/'Princezna_s_oblecky.jpg')).convert('RGB')
K = im.width/2268
# jméno: (x0,y0,x1,y1) v náhledu 2268x1636, výška výstupu
ITEMS = {
 'princezna': (1375,165,2268,1075),
 'saty_cervene': (345,380,915,1450),
 'saty_ruzove': (880,818,1440,1600),
 'tricko': (1258,158,1440,302),
 'kratasy': (1290,310,1430,412),
 'kalhoty': (780,430,975,630),
 'mikina': (790,630,892,768),
 'zezlo': (1050,405,1195,768),
 'lahev': (1205,592,1315,822),
 'bacurky': (1704,1128,1776,1182),
 'boty': (1698,1198,1772,1272),
 'hvezda': (2098,158,2188,230),
}
# růžové šaty mají slabé obrysy, proto je okraj obkreslený ručně
RUZOVE=[(1185,850),(1184,905),(1163,950),(1107,1060),(1042,1170),(1006,1270),(981,1350),(946,1430),(921,1500),(908,1560),(883,1600),(1437,1600),(1398,1520),(1369,1430),(1359,1340),(1349,1260),(1330,1150),(1322,1030),(1314,945),(1306,900),(1304,850)]
def spoj_nohavice(g):
    """posune nohavice k sobě, aby seděly na nohách princezny"""
    a=np.asarray(g).copy(); H,W=a.shape[:2]; c=None
    a[int(H*.885):]=0
    for y in range(H):
        x=np.where(a[y,:,3]>128)[0]
        if len(x)<2: continue
        i=np.argmax(np.diff(x)); gap=x[i+1]-x[i]
        if y<H*.25 or gap<4: continue
        mid=(x[i]+x[i+1])//2
        if c is None:
            c=mid; y0=int(H*.12); f1=1-gap/(x[-1]-x[0])
            for yy in range(y0,y):  # plynulé zúžení nad rozkrokem
                f=1-(1-f1)*(yy-y0)/(y-y0)
                src=np.round((np.arange(W)-c)/f+c).astype(int); ok=(src>=0)&(src<W)
                r=np.zeros_like(a[yy]); r[ok]=a[yy][src[ok]]; a[yy]=r
        r=np.zeros_like(a[y]); L=a[y,:mid]; P=a[y,mid:]
        dl=(c-1)-x[i]; dp=(c+1)-x[i+1]
        for sx in range(W):
            d=sx+(dl if sx<mid else dp)
            if 0<=d<W and a[y,sx,3]>r[d,3]: r[d]=a[y,sx]
        a[y]=r
    return Image.fromarray(a)
meta={}
for n,(a,b,c,d) in ITEMS.items():
    g = im.crop([round(v*K) for v in (a,b,c,d)])
    p = np.asarray(g).astype(float)
    sat = p.max(2)-p.min(2); lum = p.min(2)
    ink = (lum<150) | ((lum<225)&(sat>40))
    if n=='hvezda': m = lum<150
    else:
        ink = nd.binary_closing(np.pad(ink,20), iterations=6)[20:-20,20:-20]
        if n=='saty_ruzove': ink[-4:]=True
        if n=='princezna': ink[:,-4:] |= (np.arange(ink.shape[0])>round((840-b)*K))[:,None] & (np.arange(ink.shape[0])<round((888-b)*K))[:,None]
        m = nd.binary_fill_holes(ink)
        m = nd.binary_opening(m, iterations=2)
    if n=='saty_ruzove':
        t=Image.new('L',g.size); ImageDraw.Draw(t).polygon([((x-a)*K,(y-b)*K) for x,y in RUZOVE],fill=255)
        m = (np.asarray(t)>0)|m&(np.arange(m.shape[0])<110*K)[:,None]
    lab,k = nd.label(m); sz = nd.sum(m,lab,range(1,k+1))
    keep = [i+1 for i,s in enumerate(sz) if s>(sz.max()*(.5 if n=='saty_cervene' else .02) if n!='hvezda' else 20)]
    m = np.isin(lab,keep)
    A = Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3))
    g.putalpha(A)
    s = .62 if n in('princezna',) or n.startswith('saty') else .9
    g = g.resize((round(g.width*s),round(g.height*s)),Image.LANCZOS)
    g.save(R/'assets'/f'{n}.webp',quality=88,method=6)
    if n in('kalhoty','kratasy'): spoj_nohavice(g).save(R/'assets'/f'{n}_na.webp',quality=88,method=6)
    meta[n]=[a,b,c-a,d-b]
print(json.dumps(meta))
