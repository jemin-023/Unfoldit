"""Which ink on the page did the OCR never read?
Usage: python ink_test.py work_folder a.pdf b.pdf ...
1. Render pages at 150 dpi, OCR with word boxes (Windows OCR).
2. Cover the read words. Group leftover ink into text-line-sized blobs.
3. Intact page: count leftover regions (false alarms, or real unread marks).
4. Delete one OCR line at a time: is a NEW region reported where it was?
"""
import sys, os, json, subprocess, fitz, cv2, numpy as np
W=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__)); imgs=[]
for p in sys.argv[2:]:
    for i,pg in enumerate(fitz.open(p)):
        f=os.path.join(W,f"{os.path.splitext(os.path.basename(p))[0]}_p{i+1}.png"); pg.get_pixmap(dpi=150).save(f); imgs.append(f)
out=os.path.join(W,'ocr.json')
subprocess.run(['powershell','-NoProfile','-ExecutionPolicy','Bypass','-File',os.path.join(here,'ocr_boxes.ps1'),out,*imgs],check=True)
ocr=json.load(open(out,encoding='utf-8-sig'))
def regions(ink,lines,h):
    m=ink.copy(); pad=max(2,int(h*.3))
    for l in lines:
        for x,y,w,hh in l['boxes']: m[max(0,int(y)-pad):int(y+hh)+pad, max(0,int(x)-pad):int(x+w)+pad]=0
    j=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,int(h*1.5)),np.uint8))
    n,_,st,_=cv2.connectedComponentsWithStats(j); r=[]
    for x,y,w,hh,a in st[1:]:
        real=int((m[y:y+hh,x:x+w]>0).sum())
        if hh>=.5*h and w>=1.5*h and real>=.12*w*hh and real>=.5*h*h: r.append((int(x),int(y),int(w),int(hh)))
    return r
tot=hit=0; rep=[]
for f in imgs:
    k=os.path.basename(f); L=ocr.get(k) or []; L=[L] if isinstance(L,dict) else L
    g=cv2.imread(f,0); ink=cv2.threshold(g,0,255,cv2.THRESH_BINARY_INV+cv2.THRESH_OTSU)[1]
    H=[b[3] for l in L for b in l['boxes']]
    if not H: rep.append((k,0,'no text read',0,0)); continue
    h=float(np.median(H))
    n,lab,st,_=cv2.connectedComponentsWithStats(ink,connectivity=8)   # drop rules and table frames, also when tilted
    for q in range(1,n):
        x,y,w,hh,a=st[q]
        if (w>10*h or hh>5*h) and a<.12*w*hh or w>10*h and hh<.6*h or hh>5*h and w<.6*h: ink[lab==q]=0
    base=regions(ink,L,h); vis=g.copy(); vis=cv2.cvtColor(vis,cv2.COLOR_GRAY2BGR)
    for x,y,w,hh in base: cv2.rectangle(vis,(x,y),(x+w,y+hh),(0,0,255),3)
    cv2.imwrite(os.path.join(W,'vis_'+k),vis); t=c=0
    for i,l in enumerate(L):
        if len(l['text'].replace(' ',''))<4: continue
        bx=l['boxes']; x0=min(b[0] for b in bx);y0=min(b[1] for b in bx);x1=max(b[0]+b[2] for b in bx);y1=max(b[1]+b[3] for b in bx)
        r=[q for q in regions(ink,L[:i]+L[i+1:],h) if q not in base and q[0]<x1 and q[0]+q[2]>x0 and q[1]<y1 and q[1]+q[3]>y0]
        t+=1; c+=bool(r)
    tot+=t; hit+=c; rep.append((k,len(L),len(base),c,t))
print('page | OCR lines | leftover regions, nothing deleted | deleted lines flagged | tried')
for r in rep: print(' | '.join(map(str,r)))
print('TOTAL deleted lines flagged',hit,'of',tot,'; leftover regions on',len(imgs),'intact pages:',sum(r[2] for r in rep if isinstance(r[2],int)))
