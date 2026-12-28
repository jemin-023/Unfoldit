import fitz,cv2,numpy as np,random,datetime as dt,re,sys,json,pytesseract
from concurrent.futures import ThreadPoolExecutor
pytesseract.pytesseract.tesseract_cmd=r'C:/Program Files/Tesseract-OCR/tesseract.exe'
import os; os.environ['OMP_THREAD_LIMIT']='1'
PW,PH=595,842; S=2480/PW
progs=['Ph.D. Programme','M.Sc. Physics','B.Com. (Hons.)','M.A. History','LL.B. Programme','M.Tech. Computer Science','B.Ed. Programme','MBA (Executive)','Diploma in German','M.Phil. Economics']
subj=['admission','fee payment','examination form submission','hostel application']
def fd(d): return d.strftime('%A, %B ')+f'{d.day}, {d.year}'
def page(p,s,d,fs):
    doc=fitz.open(); pg=doc.new_page(width=PW,height=PH)
    pg.insert_textbox((60,50,535,140),'UNIVERSITY OF NORTHFIELD\nADMISSION AND EXAMINATION BRANCH\nRef. No. Admission Br. /Notice/2026/\nPUBLIC NOTICE',fontname='tibo',fontsize=14,align=1)
    pg.insert_textbox((60,150,535,190),f'Extension of last date of {s} for {p}\n16.11.2026',fontname='tibo',fontsize=fs)
    t=f'It is hereby notified for information of all concerned that the last date of {s} for {p} for the academic session 2026-27 has been extended till\n@@\nCandidates who have already completed the process need not apply again. The candidates are advised to complete all formalities well within the stipulated time and to visit the official website regularly for updates. No request for further extension shall be entertained under any circumstances. The fee once paid shall be governed by the refund rules of the University as notified from time to time. All other terms and conditions of the original notification shall remain unchanged. Heads of Departments are requested to give wide publicity to this notice among students.'
    a,b=t.split('@@'); y=205
    pg.insert_textbox((60,y,535,y+5*fs),a,fontname='tiro',fontsize=fs)
    yd=y+5*fs; pg.insert_text((60,yd+fs),fd(d)+'.',fontname='tibo',fontsize=fs)
    pg.insert_textbox((60,yd+1.6*fs,535,800),b,fontname='tiro',fontsize=fs)
    pg.insert_text((380,790),'Registrar',fontname='tibo',fontsize=fs)
    px=pg.get_pixmap(matrix=fitz.Matrix(S,S),colorspace=fitz.csGRAY)
    im=np.frombuffer(px.samples,np.uint8).reshape(px.h,px.stride)[:,:px.w].copy()
    w=fitz.get_text_length(fd(d)+'.',fontname='tibo',fontsize=fs)
    return im,[int(v*S) for v in (58,yd-1,60+w+4,yd+1.35*fs)],a+fd(d)+b
def photo(im,w,r):
    h=int(w*im.shape[0]/im.shape[1]); m=int(.12*w); H,W=h+2*m,w+2*m
    j=lambda:r.uniform(-.04,.04)*w
    dst=np.float32([[m+j(),m+j()],[m+w+j(),m+j()],[m+w+j(),m+h+j()],[m+j(),m+h+j()]])
    src=np.float32([[0,0],[im.shape[1],0],[im.shape[1],im.shape[0]],[0,im.shape[0]]])
    M=cv2.getPerspectiveTransform(src,dst); k=im.shape[1]/w
    pre=cv2.GaussianBlur(im,(0,0),max(.4*k,.01))
    out=cv2.warpPerspective(pre,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=70).astype(np.float32)
    out*=np.linspace(r.uniform(.6,.9),1,W)[None,:]
    out=cv2.GaussianBlur(out,(0,0),r.uniform(.6,1.0)); out+=np.random.default_rng(r.randrange(10**9)).normal(0,6,out.shape)
    out=cv2.imdecode(cv2.imencode('.jpg',np.clip(out,0,255).astype(np.uint8),[1,70])[1],0)
    return out,M
def rect(ph,M): return cv2.warpPerspective(ph,np.linalg.inv(M),(2480,3508),flags=cv2.INTER_CUBIC,borderValue=255)
def ocr(im): return re.sub(r'\s+',' ',pytesseract.image_to_string(im,config='--psm 6'))
MN='January February March April May June July August September October November December'.split()
WD='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split()
def dates(t):
    o=[]
    for m in re.finditer(r'(?:(\w+)[,.]? )?('+'|'.join(MN)+r') (\d{1,2})[,.] ?(\d{4})',t):
        try:o.append((dt.date(int(m[4]),MN.index(m[2])+1,int(m[3])),m[1]))
        except ValueError:pass
    return o
def ph64(im):
    a=cv2.dct(np.float32(cv2.resize(im,(32,32),interpolation=cv2.INTER_AREA)))[:8,:8].flatten()
    return a>np.median(a[1:])
orb=cv2.ORB_create(4000)
def feat(im): return orb.detectAndCompute(cv2.resize(im,(1000,1415),interpolation=cv2.INTER_AREA) if im.shape[1]>1000 and im.shape[1]==2480 else im,None)
def align(fp,fl):
    k1,d1=fp;k2,d2=fl
    if d1 is None: return 0,None
    m=[a for a,b in cv2.BFMatcher(cv2.NORM_HAMMING).knnMatch(d1,d2,k=2) if a.distance<.75*b.distance]
    if len(m)<8:return 0,None
    H,ma=cv2.findHomography(np.float32([k1[x.queryIdx].pt for x in m]),np.float32([k2[x.trainIdx].pt for x in m]),cv2.RANSAC,4)
    return (0 if ma is None else int(ma.sum())),H
def ncc(a,b,box):
    x0,y0,x1,y1=box; best=-1
    t=b[y0:y1,x0:x1]; w=a[y0-14:y1+14,max(x0-14,0):x1+14]
    t=cv2.GaussianBlur(t,(0,0),4); 
    return float(cv2.matchTemplate(w,t,cv2.TM_CCOEFF_NORMED).max())
def sh(t): 
    w=re.findall(r'\w+',t.lower()); return {tuple(w[i:i+3]) for i in range(len(w)-2)}
def jac(a,b): return len(a&b)/max(1,len(a|b))
if __name__=='__main__':
    R=random.Random(7); jobs=[]
    for i in range(40):
        p,s=progs[i%10],subj[i//10]
        d0=dt.date(2026,11,20)+dt.timedelta(R.randrange(20)); ds=[d0]
        while len(ds)<3:
            d=d0+dt.timedelta(R.randrange(1,30))
            if d not in ds: ds.append(d)
        jobs.append((i,p,s,ds))
    def A(j):
        i,p,s,ds=j; r=random.Random(i); out=[]
        for fs in (10,12):
            im,box,tx=page(p,s,ds[0],fs)
            for w in (400,500,600,700,800,900,1100,1500):
                f,M=photo(im,w,r); t=ocr(rect(f,M)); q=dates(t)
                st='missing' if not q else ('right' if q[0][0]==ds[0] else 'wrong')
                caught= st=='wrong' and q[0][1] in WD and WD[q[0][0].weekday()]!=q[0][1]
                out.append((fs,w,st,caught,fd(ds[0]),str(q[:1])))
        return out
    def C(j):
        i,p,s,ds=j; r=random.Random(100+i); out=[]
        P=[page(p,s,d,12) for d in ds]; F=[feat(x[0]) for x in P]; T=[sh(x[2]) for x in P]
        # other family sharing the letterhead
        o=page(progs[(i+3)%10],subj[(i//10+1)%4],ds[0],12); Fo=feat(o[0])
        for w in (600,900,1500):
            for v in (0,1,2): # photo of v; the store holds 0 and 1; 2 is an unseen version
                f,M=photo(P[v][0],w,r); fp=feat(f); a=[align(fp,F[k]) for k in (0,1)]; ao=align(fp,Fo)[0]
                hp=ph64(f); hh=[int((hp!=ph64(P[k][0])).sum()) for k in (0,1)]+[int((hp!=ph64(o[0])).sum())]
                rr=[]
                for k in (0,1):
                    if a[k][1] is None: rr.append(-1);continue
                    H=np.diag([2.48,2.48,1])@a[k][1]; al=cv2.warpPerspective(f,H,(2480,3508),flags=cv2.INTER_CUBIC,borderValue=255)
                    rr.append(ncc(al,P[k][0],P[k][1]))
                t=ocr(rect(f,M)); st=sh(t); q=dates(t)
                out.append(dict(w=w,v=v,inl=[a[0][0],a[1][0],ao],ham=hh,ncc=rr,jac=[jac(st,T[0]),jac(st,T[1]),jac(st,sh(o[2]))],ocr=(str(q[0][0]) if q else None),true=str(ds[v]),store=[str(ds[0]),str(ds[1])],vj=jac(T[0],T[1])))
        return out
    with ThreadPoolExecutor(8) as ex:
        a=sum(ex.map(A,jobs),[]); c=sum(ex.map(C,jobs),[])
    json.dump(dict(a=a,c=c),open(sys.argv[1],'w'),default=str)
