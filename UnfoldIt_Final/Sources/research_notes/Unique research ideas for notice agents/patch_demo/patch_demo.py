"""Which unread or misread pieces could change a Ph.D. refund verdict?
Usage: python patch_demo.py [work_folder_of_ink_test  ink_test.py]
Parts 1 and 2 need only Python. Part 3 needs opencv: run ink_test.py, then make_regions.py, then this.
Rule rows were typed by hand from the DU refund notification of 1 June 2026.
"""
import sys, json, datetime as dt
D=dt.date
GENERAL=[(0,100),(30,50),(10**6,0)]   # page 1, clauses a to c
PHD=[(0,100),(15,50),(10**6,0)]       # page 2, clauses f to h
def pct(rows,late): return next(p for lim,p in rows if late<=lim)

print("PART 1. Page 2 of the refund rules is missing. Ph.D. student, 0 to 40 days late.")
diff=[n for n in range(41) if pct(GENERAL,n)!=pct(PHD,n)]
print(f"  page 1 alone gives a different percentage on {len(diff)} of 41 days: {diff[0]} to {diff[-1]} days late")
for w in (D(2026,12,18),D(2026,12,28)):
    n=(w-D(2026,12,10)).days; print(f"  last date 10 Dec, withdraw {w}: page 1 only {pct(GENERAL,n)}%, both pages {pct(PHD,n)}%")

print("PART 2. One digit of the day or year is misread. Does the printed weekday catch it?")
def misreads(d):
    """valid dates one digit away in 'Month D[D], YYYY' (same number of digits)"""
    out=[]
    for part,s in (("day",str(d.day)),("year",str(d.year))):
        for i in range(len(s)):
            for c in "0123456789":
                t=s[:i]+c+s[i+1:]
                if t==s or t[0]=="0": continue
                try: out.append((part,D(d.year,d.month,int(t)) if part=="day" else D(int(t),d.month,d.day)))
                except ValueError: pass
    return out
for part in ("day","year"):
    tot=miss=0; pairs=set()
    for k in range(365):
        d=D(2026,1,1)+dt.timedelta(k)
        for p,m in misreads(d):
            if p!=part: continue
            tot+=1
            if m.weekday()==d.weekday():
                miss+=1
                if part=="day": pairs.add(tuple(sorted((d.day%10,m.day%10))))
    print(f"  {part}: {tot} valid one digit misreads over all dates of 2026, {tot-miss} caught, {miss} pass", "last digit pairs "+str(sorted(pairs)) if pairs else "")
print("  Sweep: withdraw 0 to 40 days after the true last date. Session check = date from 1 June 2026 to 31 May 2027.")
for last in (D(2026,11,25),D(2026,12,10),D(2026,12,20)):
    n=[0,0,0]; left={}
    for k in range(41):
        w=last+dt.timedelta(k)
        for p,m in misreads(last):
            if pct(PHD,max(0,(w-m).days))==pct(PHD,k): continue
            n[0]+=1
            if m.weekday()!=last.weekday(): continue
            n[1]+=1
            if not D(2026,6,1)<=m<=D(2027,5,31): continue
            n[2]+=1; left.setdefault(str(m),[]).append(k)
    print(f"  last date {last}: {41*len(misreads(last))} (misread, day) pairs, {n[0]} flip the verdict, {n[1]} also pass the weekday check, {n[2]} also pass the session check; days late: {left}")

if len(sys.argv)>2:
    import cv2, numpy as np
    print("PART 3. Real leftover regions: is the same picture printed at the same place on another page of the document?")
    W=sys.argv[1]; src=open(sys.argv[2]).read(); ns={"cv2":cv2,"np":np}; exec(src[src.index("def regions"):src.index("tot=hit=0")],ns)
    ocr=json.load(open(W+"/ocr.json",encoding="utf-8-sig")); G={k:cv2.imread(W+"/"+k,0) for k in ocr}
    def seen_elsewhere(k,x,y,w,h,th=.6):
        best=0
        for o in G:
            if o==k or o.rsplit("_p",1)[0]!=k.rsplit("_p",1)[0]: continue
            t=G[k][y:y+h,x:x+w]; a=G[o][max(0,y-70):y+h+70,max(0,x-90):x+w+90]
            if a.shape[0]>=h and a.shape[1]>=w and t.std()>5: best=max(best,float(cv2.matchTemplate(a,t,cv2.TM_CCOEFF_NORMED).max()))
        return best>=th
    reg=json.load(open(W+"/regions.json")); c=[r["n"] for r in reg if seen_elsewhere(r["page"],*r["box"])]
    n5=[r["n"] for r in reg if r["page"].startswith("du_refund")]
    print(f"  cleared as repeated: {len(c)} of {len(reg)} ({len(n5)} are on the five page document):",c); print("  left to look at:",[r["n"] for r in reg if r["n"] not in c])
    tot=0; cl=[]
    for k,L in ocr.items():
        if not k.startswith("du_refund"): continue
        for l in L:
            if len(l["text"].replace(" ",""))<4: continue
            b=l["boxes"]; x=int(min(q[0] for q in b)); y=int(min(q[1] for q in b)); w=int(max(q[0]+q[2] for q in b))-x; h=int(max(q[1]+q[3] for q in b))-y
            tot+=1
            if seen_elsewhere(k,x,y,w,h): cl.append((k[-6:-4],l["text"]))
    print(f"  same test on {tot} lines the OCR did read: {len(cl)} would be cleared if they were unread:")
    for q in cl: print("   ",*q)
