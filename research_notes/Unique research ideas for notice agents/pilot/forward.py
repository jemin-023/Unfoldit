"""Forward view: 'I hold this paper. Has it been replaced, and which notice is the newest in its chain?'
Post hoc addition by the coordinator, 28 Dec 2026, after the first results. Same notices, same rules as score.py. Links hidden (M2).
Truth comes from the hand labels, inside this corpus only: 'not replaced' means no replacement among the notices read."""
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import score as s
H=[n for n in s.N if n["label"]["kind"]!="excluded"]
def desc(link):
    kids={}
    for c in H:
        for p in link(c): kids.setdefault(p,set()).add(c["id"])
    out={}
    for n in H:
        seen=set(); st=[n["id"]]
        while st:
            for k in kids.get(st.pop(),()):
                if k not in seen: seen.add(k); st.append(k)
        out[n["id"]]=seen
    return out
newest=lambda S: max(S,key=lambda i:(s.B[i]["date"],s.N.index(s.B[i]))) if S else None
T=desc(lambda c:c["label"]["parents"]); rep=[n["id"] for n in H if T[n["id"]]]; cur=[n["id"] for n in H if not T[n["id"]]]
print("held papers",len(H),"replaced",len(rep),"not replaced in corpus",len(cur))
print(f"{'rule':<28}{'warned/replaced':<18}{'right newest':<15}{'wrong newest':<15}{'missed':<9}false warning/not replaced")
for nm,f in (("latest earlier, same issuer",s.r_base),("pre-set vote",s.r_vote),("programme+session+event",s.r_trip),("POST HOC + value differs",s.r_tripcon),("POST HOC soft blanks",s.r_soft)):
    P=desc(lambda c:[x for x in [f(c,2)] if x])
    w=[i for i in rep if P[i]]; ok=[i for i in w if newest(P[i])==newest(T[i])]; fw=[i for i in cur if P[i]]
    print(f"{nm:<28}{f'{len(w)}/{len(rep)}':<18}{len(ok):<15}{len(w)-len(ok):<15}{len(rep)-len(w):<9}{len(fw)}/{len(cur)}")
    if "soft" in nm: print("   missed",[i for i in rep if not P[i]],"wrong newest",[i for i in w if i not in ok],"false",fw)
