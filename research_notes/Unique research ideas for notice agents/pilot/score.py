"""Linkless matching pilot. Deterministic, no fitting. Rules are in PROTOCOL.md. Usage: python score.py > results.txt"""
import json,re,itertools
from datetime import date
D=json.load(open("notices.json",encoding="utf-8")); N=D["notices"]; B={n["id"]:n for n in N}
STOP=set("the of for to and in on at a an by is reg regarding from into with date last online 2025 2026 2027 26 27".split())
SER=re.compile(r"(Notice/2026/|Press Note/2026|DACE.*KU/26|\(Date-Ext-Int.*)$")   # printed number has no serial
def dt(s): return date.fromisoformat(s[:10])
def diff(a,b):
    if a==b: return False
    if "/" in a or "/" in b or not (a[:4].isdigit() and b[:4].isdigit()): return True
    if a[:10]!=b[:10]: return True
    return len(a)>10 and len(b)>10
def same(a,b): return not diff(a,b)
def words(s): return {w for w in re.findall(r"[a-z0-9]+",s.lower()) if w not in STOP}
def prog(c,p): return bool(set(c["programme"])&set(p["programme"]))
def signals(c,p,M,serial_blank=False):
    s=dict(memo=0,subject=0,proximity=0,contradiction=0,triple=0,reference=0,oldvalue=0)
    m1,m2=c["memo"],p["memo"]
    if serial_blank: m1,m2=[None if m and SER.search(m) else m for m in (m1,m2)]
    s["memo"]=int(bool(m1 and m2 and re.sub(r"\W","",m1.lower())==re.sub(r"\W","",m2.lower())))
    key="subject" if M==0 else "subject_masked"
    a,b=words(c[key]),words(p["subject"])
    s["subject"]=int(bool(a and b) and len(a&b)/len(a|b)>=.5)
    if c["date"] and p["date"]: s["proximity"]=int(0<=(dt(c["date"])-dt(p["date"])).days<=45)
    for (e,ph,v,o),(e2,ph2,v2,_) in itertools.product(c["slots"],p["slots"]):
        if e!=e2: continue
        if diff(v,v2): s["contradiction"]=1
        if prog(c,p) and c["session"] and c["session"]==p["session"] and ph==ph2: s["triple"]=1
        if o and same(o,v2) and M<2: s["oldvalue"]=1
    if M==0 and p["date"] in c["ref_dates"]: s["reference"]=1
    return s
W=dict(memo=1,subject=1,proximity=1,contradiction=1,triple=1,reference=2,oldvalue=2)
FIVE=["memo","subject","proximity","contradiction","triple"]
def pts(s,drop=()): return sum(W[k]*v for k,v in s.items() if k not in drop)
def cands(c):
    if not c["date"]: return []
    i=N.index(c)
    return [p for p in N if p["issuer"]==c["issuer"] and p["date"] and p is not c and (p["date"]<c["date"] or (p["date"]==c["date"] and N.index(p)<i))]
def chain(c):   # all ancestors
    out=set(); st=[q for p in c["label"]["parents"] for q in B[p]["label"]["parents"]]
    while st:
        q=st.pop()
        if q not in out: out.add(q); st+=B[q]["label"]["parents"]
    return out-set(c["label"]["parents"])
def restaters(c):  # later notices repeating the value being replaced
    par=[B[p] for p in c["label"]["parents"]]; r=set()
    for p in cands(c):
        if p["id"] in c["label"]["parents"] or p["label"]["kind"]=="change" or not par: continue
        for (e,ph,v,_) in c["slots"]:
            for q in par:
                for (e2,ph2,v2,_) in q["slots"]:
                    if e==e2 and ph==ph2 and diff(v,v2) and any(e3==e and ph3==ph and same(v3,v2) and prog(p,q) and p["session"]==q["session"] for e3,ph3,v3,_ in p["slots"]) and p["date"]>=q["date"]: r.add(p["id"])
    return r
CH=[n for n in N if n["label"]["kind"]=="change"]; OR=[n for n in N if n["label"]["kind"]=="orphan"]; NO=[n for n in N if n["label"]["kind"]=="none"]
T12=[n for n in CH if n["label"]["tier"] in("T1","T2")]; T3=[n for n in CH if n["label"]["tier"]=="T3"]
def last(c,P): return max(P,key=lambda p:(p["date"],N.index(p)))["id"] if P else None
def r_base(c,M,**k): return last(c,cands(c))
def r_vote(c,M,drop=(),sb=False,**k):
    s=[(pts(signals(c,p,M,sb),drop),p) for p in cands(c)]; s=[x for x in s if x[0]>=3]
    if not s: return None
    m=max(x[0] for x in s); return last(c,[p for q,p in s if q==m])
def r_trip(c,M,**k): return last(c,[p for p in cands(c) if signals(c,p,M)["triple"]])
def r_tripcon(c,M,**k):
    "post hoc: a slot with same programme, session, phase and event whose value differs"
    return last(c,[p for p in cands(c) if any(e==e2 and ph==ph2 and diff(v,v2) and prog(c,p) and c["session"] and c["session"]==p["session"] for (e,ph,v,_) in c["slots"] for (e2,ph2,v2,_) in p["slots"])])
def r_soft(c,M,**k):
    "post hoc: as above, but a session or phase missing on the child is skipped, not failed"
    return last(c,[p for p in cands(c) if any(e==e2 and (ph==ph2 or not ph) and diff(v,v2) and prog(c,p) and (not c["session"] or c["session"]==p["session"]) for (e,ph,v,_) in c["slots"] for (e2,ph2,v2,_) in p["slots"])])
def r_one(sig): return lambda c,M,**k: last(c,[p for p in cands(c) if signals(c,p,M)[sig]])
def evalr(f,M,C,**k):
    o=dict(right=0,wrong_same_chain=0,restater=0,wrong=0,none=0); bad=[]
    for c in C:
        g=f(c,M,**k)
        if g is None: o["none"]+=1
        elif g in c["label"]["parents"]: o["right"]+=1; continue
        elif g in chain(c): o["wrong_same_chain"]+=1
        elif g in restaters(c): o["restater"]+=1
        else: o["wrong"]+=1
        bad.append(f"{c['id']}->{g}")
    return o,bad
def fl(f,M,C,**k): r=[(c["id"],f(c,M,**k)) for c in C]; return [f"{a}->{b}" for a,b in r if b]
def row(name,f,M,**k):
    a,_=evalr(f,M,T12,**k); b,_=evalr(f,M,T3,**k); x=len(fl(f,M,NO,**k)); y=len(fl(f,M,OR,**k))
    fm=lambda o:f"{o['right']:>2} right {o['wrong_same_chain']+o['restater']:>2} same-chain {o['wrong']:>2} wrong {o['none']:>2} none"
    print(f"{name:<26} T1+T2: {fm(a)} | T3: {fm(b)} | false parent on no-parent {x}/{len(NO)}, on orphan {y}/{len(OR)}")
iss=sorted({n["issuer"] for n in N})
print("CORPUS",len(N),"notices,",len(iss),"issuers"); 
for i in iss: print("  ",i,sum(n["issuer"]==i for n in N),"notices,",sum(n["issuer"]==i for n in CH),"true pairs")
print("read as image:",sum(n["read"]=="image" for n in N)," text layer:",sum(n["read"]=="text" for n in N)," failed or unusable:",len(D["failed_or_unusable"]))
print("change notices with a read parent",len(CH),{t:sum(n["label"]["tier"]==t for n in CH) for t in("T1","T2","T3")},"| orphans",len(OR),"| no-parent",len(NO),"| excluded",len(N)-len(CH)-len(OR)-len(NO))
# pairs
TP=[(c,p) for c in CH for p in cands(c) if p["id"] in c["label"]["parents"]]
NP=[]
for c in N:
    if c["label"]["kind"]=="excluded": continue
    for p in cands(c):
        if p["id"] in c["label"]["parents"] or p["id"] in chain(c) or p["id"] in restaters(c): continue
        if (dt(c["date"])-dt(p["date"])).days<=120: NP.append((c,p))
print("\nPAIRWISE: true pairs",len(TP),"(two children accept two parents) | hard non-pairs",len(NP),"(combinations, so not independent; by issuer",{i:sum(c["issuer"]==i for c,_ in NP) for i in iss if any(c["issuer"]==i for c,_ in NP)},")")
for M in (0,1,2):
    print(f" M{M}",["nothing masked","reference masked","reference and old value masked"][M])
    st=[signals(c,p,M) for c,p in TP]; sn=[signals(c,p,M) for c,p in NP]
    for k in FIVE+(["reference"] if M==0 else [])+(["oldvalue"] if M<2 else []): print(f"   {k:<14} true found {sum(s[k] for s in st):>2}/{len(TP)}   false {sum(s[k] for s in sn):>4}/{len(NP)}")
    print(f"   {'vote>=3':<14} true found {sum(pts(s)>=3 for s in st):>2}/{len(TP)}   false {sum(pts(s)>=3 for s in sn):>4}/{len(NP)}")
    for k in FIVE: print(f"     vote without {k:<14} true {sum(pts(s,(k,))>=3 for s in st):>2}   false {sum(pts(s,(k,))>=3 for s in sn):>4}")
print("\nSIGNAL COVERAGE (notices that print the field)  memo",sum(bool(n["memo"]) for n in N)," with a serial",sum(bool(n["memo"] and not SER.search(n["memo"])) for n in N)," session",sum(bool(n["session"]) for n in N)," issue date",sum(bool(n["date"]) for n in N)," subject",sum(bool(n["subject"]) for n in N),"of",len(N))
print("\nRETRIEVAL: link each notice to one earlier notice of the same issuer, or none")
for M in (0,1,2):
    print(f" M{M}")
    if M==0: row("  baseline: latest earlier",r_base,M)
    row("  vote>=3 (pre-set)",r_vote,M); 
    if M==2:
        for k in FIVE: row(f"    vote without {k}",r_vote,M,drop=(k,))
        row("    vote, blank serial=none",r_vote,M,sb=True)
    row("  triple then latest",r_trip,M)
    if M==2:
        for k in ("memo","subject","proximity","contradiction"): row(f"  {k} then latest",r_one(k),M)
        row("  POST HOC triple+changed",r_tripcon,M); row("  POST HOC soft blanks",r_soft,M)
    if M==0: row("  reference then latest",r_one("reference"),M)
    if M<2: row("  old value then latest",r_one("oldvalue"),M)
print("\nBY ISSUER, M2, all true children: right / total  (baseline | vote | triple | post hoc soft)")
for i in iss:
    C=[c for c in CH if c["issuer"]==i]
    if C: print(f"   {i:<14}"," | ".join(f"{evalr(f,2,C)[0]['right']}/{len(C)}" for f in (r_base,r_vote,r_trip,r_soft)))
print("\nERRORS M2"); 
for nm,f in (("vote",r_vote),("triple",r_trip),("post hoc triple+changed",r_tripcon),("post hoc soft",r_soft)):
    print("  ",nm,"children:",evalr(f,2,CH)[1]); print("     no-parent:",fl(f,2,NO)); print("     orphan:",fl(f,2,OR))
print("\nDETECTION: is it a change at all?")
KEY=re.compile(r"exten|revis|re-?open|postpon|corrigendum|re-?schedul|updated schedule",re.I)
for nm,C in (("change",CH),("orphan change",OR),("no-parent",NO)): 
    h=[c["id"] for c in C if KEY.search(c["subject"])]; print(f"   keyword in subject: {nm} {len(h)}/{len(C)}", "missed "+str([c["id"] for c in C if c["id"] not in h]) if nm!="no-parent" else "false "+str(h))
print("   orphans where keyword says change and post hoc soft rule finds no parent (evidence of an unseen notice):",sum(bool(KEY.search(c["subject"])) and r_soft(c,2) is None for c in OR),"/",len(OR))
print("   true children that would wrongly look like orphans under the same test:",[c["id"] for c in CH if KEY.search(c["subject"]) and r_soft(c,2) is None])
print("\nORDER: parents with a later or equal date than child:",sum(p["date"]>=c["date"] for c,p in TP),"of",len(TP),"| children by date source: issue dates taken from file name or opening date",sum("issue date" in n["flags"] and "not found" not in n["flags"] for n in N),"| no date",sum(not n["date"] for n in N))
print("\nCITATIONS (change notices with read parent, n=%d)"%len(CH))
g=dict(points_to_parent=[],points_to_other_only=[],none=[]) 
for c in CH:
    if not c["ref_dates"]: g["none"].append(c["id"]); continue
    g["points_to_parent" if any(B[p]["date"] in c["ref_dates"] for p in c["label"]["parents"]) else "points_to_other_only"].append(c["id"])
for k,v in g.items(): print("  ",k,len(v),v if k=="points_to_other_only" else "")
print("   cited date matches more than one notice of that issuer in the corpus:",[c["id"] for c in CH if any(sum(p["issuer"]==c["issuer"] and p["date"]==r for p in N)>1 for r in c["ref_dates"])])
print("   no-parent notices that still cite an earlier notice:",[c["id"] for c in NO if c["ref_dates"]])
print("\nSIDE COUNTS, all change notices read:",len(CH)+len(OR)+1,"(incl. 1 excluded)")
X=[c for c in N if c["label"]["kind"] in("change","orphan","excluded")]
print("   quote the old value (some slot):",sum(any(s[3] for s in c["slots"]) for c in X)); print("   cite an earlier dated notice:",sum(bool(c["ref_dates"]) for c in X)); print("   do neither:",sum(not c["ref_dates"] and not any(s[3] for s in c["slots"]) for c in X))
for t in ("named","vague","explicit all","none"): print("   scope",t,sum(c["scope_type"]==t for c in X))
S=[c for c in CH if any(signals(c,B[p],2)["memo"] for p in c["label"]["parents"])]; S2=[c for c in CH if any(signals(c,B[p],2,True)["memo"] for p in c["label"]["parents"])]
print("   same printed memo string as parent:",len(S),"of",len(CH)," with a real serial:",len(S2),[c["id"] for c in S2])
R=[c for c in X if c["eligibility_cutoff"] and c["eligibility_cutoff"]!="not a window extension"]
print("   RIPPLE, application/registration window extensions:",len(R)); 
for t in sorted({c["eligibility_cutoff"] for c in R}): print("      ",t,sum(c["eligibility_cutoff"]==t for c in R),"" if t=="silent" else [c["id"] for c in R if c["eligibility_cutoff"]==t])
dd=[]
for c in CH:
    par=[B[p] for p in c["label"]["parents"]]
    v=[dt(v2) for (e,ph,v1,_) in c["slots"] for q in par for (e2,ph2,v2,_) in q["slots"] if e==e2 and ph==ph2 and e not in("exam_date","choice_scope") and diff(v1,v2)]
    if v: dd.append((c["id"],(dt(c["date"])-min(v)).days))
print("   DAY OF CHANGE minus earliest old deadline it moves, n=%d: before %d, same day %d, after %d"%(len(dd),sum(x<0 for _,x in dd),sum(x==0 for _,x in dd),sum(x>0 for _,x in dd))); print("     ",sorted(dd,key=lambda x:x[1]))
