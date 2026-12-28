import sys; sys.path.insert(0,sys.argv[1])
import t as T, random, numpy as np, cv2, datetime as dt
from concurrent.futures import ThreadPoolExecutor
T.fd=lambda d:d.strftime('%d.%m.%Y')
def mut(d,r):  # change exactly one digit of dd.mm.yyyy, day only
    c=[x for x in range(1,31) if (x//10==d.day//10)!=(x%10==d.day%10)]
    return d.replace(day=r.choice(c))
def job(i):
    r=random.Random(500+i); d0=dt.date(2026,12,r.randrange(1,31)); ds=[d0,mut(d0,r)]
    while True:
        u=mut(d0,r)
        if u not in ds: ds.append(u);break
    p,s=T.progs[i%10],T.subj[i//10%4]; P=[T.page(p,s,d,12) for d in ds]; F=[T.feat(x[0]) for x in P]; o=[]
    hv=int((T.ph64(P[0][0])!=T.ph64(P[1][0])).sum()); of=T.page(T.progs[(i+3)%10],s,ds[0],12)[0]
    for w in (600,900,1500):
        for v in (0,1,2):
            f,M=T.photo(P[v][0],w,r); fp=T.feat(f); n=[];h=[]
            for k in (0,1):
                _,H=T.align(fp,F[k])
                if H is None: n.append(-1);h.append(64);continue
                al=cv2.warpPerspective(f,np.diag([2.48,2.48,1])@H,(2480,3508),flags=cv2.INTER_CUBIC,borderValue=255)
                n.append(T.ncc(al,P[k][0],P[k][1])); h.append(int((T.ph64(al)!=T.ph64(P[k][0])).sum()))
            o.append((i,w,v,n,h,hv,int((T.ph64(al)!=T.ph64(of)).sum())))
    return o
with ThreadPoolExecutor(8) as ex: A=sum(ex.map(job,range(80)),[])
print('phash distance between two versions',np.percentile([a[5] for a in A],[0,50,100]))
for w in (600,900,1500):
    g=[a for a in A if a[1]==w]; k=[a for a in g if a[2]<2]; u=[a for a in g if a[2]==2]
    print(w,'ncc pick',np.mean([a[3][a[2]]>a[3][1-a[2]] for a in k]),'n',len(k),'phash aligned own',np.median([min(a[4]) for a in g]),'other family',np.median([a[6] for a in g]),
     'phash strict pick',np.mean([a[4][a[2]]<a[4][1-a[2]] for a in k]))
    tr=lambda q:[a for a in q if a[0]<40]; te=lambda q:[a for a in q if a[0]>=40]
    th=max(max(a[3]) for a in tr(u)) # threshold rejecting every unseen version in the tuning half
    ok=[max(a[3])>th and a[3][a[2]]>a[3][1-a[2]] for a in te(k)]; fa=[max(a[3])>th for a in te(u)]
    wr=[max(a[3])>th and a[3][a[2]]<=a[3][1-a[2]] for a in te(k)]
    print('   thr',round(th,3),'test: accepted right',sum(ok),'/',len(ok),'accepted wrong',sum(wr),'unseen falsely accepted',sum(fa),'/',len(fa))
