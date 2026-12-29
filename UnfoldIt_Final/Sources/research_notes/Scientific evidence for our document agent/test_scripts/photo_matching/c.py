import sys; sys.path.insert(0,sys.argv[1])
import t as T,random,datetime as dt,json,fitz,numpy as np
from concurrent.futures import ThreadPoolExecutor
d=fitz.open(sys.argv[2])
for i,p in enumerate(d):
    if 'mam' in p.get_text() and 'Conditional' in p.get_text() or i in(3,4): p.get_pixmap(dpi=110).save(f'{sys.argv[1]}/upi{i}.png'); print('page',i)
# digit height
x=fitz.open();g=x.new_page(width=200,height=200);g.insert_text((20,150),'0',fontname='tibo',fontsize=100);m=g.get_pixmap(colorspace=fitz.csGRAY);a=np.frombuffer(m.samples,np.uint8).reshape(m.h,m.stride);r=np.where((a<128).any(1))[0];print('digit height/font size',(r[-1]-r[0]+1)/100)
R=random.Random(7);J=[]
for i in range(40):
    d0=dt.date(2026,11,20)+dt.timedelta(R.randrange(20));ds=[d0]
    while len(ds)<3:
        q=d0+dt.timedelta(R.randrange(1,30))
        if q not in ds:ds.append(q)
    J.append((i,T.progs[i%10],T.subj[i//10],ds))
def f(j):
    i,p,s,ds=j;r=random.Random(100+i);P=[T.page(p,s,q,12) for q in ds];o=[]
    for v in(0,1,2):
        ph,M=T.photo(P[v][0],600,r);q=T.dates(T.ocr(T.rect(ph,M)))
        if q:o.append((str(ds[v]),str(q[0][0]),q[0][1]))
    return o
def verdict(d,w):
    y=int(d[:4]); 
    if y not in(2026,2027):return 'year'
    if w not in T.WD:return 'unreadable weekday'
    return 'ok' if T.WD[dt.date.fromisoformat(d).weekday()]==w else 'mismatch'
with ThreadPoolExecutor(8) as ex:O=sum(ex.map(f,J),[])
for t,g,w in O:
    if t!=g:print('WRONG',t,g,w,verdict(g,w))
from collections import Counter
print('right',Counter(verdict(g,w) for t,g,w in O if t==g))
