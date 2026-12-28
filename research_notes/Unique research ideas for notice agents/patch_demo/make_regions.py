import sys,re,json,os,runpy,cv2,numpy as np
W=sys.argv[1]; src=open(sys.argv[2]).read()
ns={}; code=src[src.index('def regions'):src.index('tot=hit=0')]; exec('import cv2,numpy as np\n'+code,ns)
ocr=json.load(open(W+'/ocr.json',encoding='utf-8-sig')); rows=[];out=[];n=0
for k in sorted(ocr):
    L=ocr[k]; g=cv2.imread(W+'/'+k,0); ink=cv2.threshold(g,0,255,cv2.THRESH_BINARY_INV+cv2.THRESH_OTSU)[1]
    h=float(np.median([b[3] for l in L for b in l['boxes']])); m,lab,st,_=cv2.connectedComponentsWithStats(ink,connectivity=8)
    for q in range(1,m):
        x,y,w,hh,a=st[q]
        if (w>10*h or hh>5*h) and a<.12*w*hh or w>10*h and hh<.6*h or hh>5*h and w<.6*h: ink[lab==q]=0
    for x,y,w,hh in ns['regions'](ink,L,h):
        n+=1; c=g[max(0,y-8):y+hh+8,max(0,x-8):x+w+8]; s=min(1.5,60/c.shape[0],560/c.shape[1]); c=cv2.resize(c,None,fx=s,fy=s)
        t=np.full((72,640),255,np.uint8); cv2.putText(t,str(n),(2,40),0,.7,0,2); t[4:4+c.shape[0],60:60+c.shape[1]]=c; rows.append(t)
        out.append(dict(n=n,page=k,box=[x,y,w,hh],h=h))
json.dump(out,open(W+'/regions.json','w'))
while len(rows)%2: rows.append(np.full((72,640),255,np.uint8))
half=len(rows)//2; cv2.imwrite(W+'/sheet.png',np.hstack([np.vstack(rows[:half]),np.vstack(rows[half:])]))
for r in out: print(r['n'],r['page'],r['box'],round(r['h']))
