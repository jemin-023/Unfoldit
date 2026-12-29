"""Exploratory candidate generation on the project's existing manual annotations.
Run in original workspace. Also run an independent mixed scheduling simulation.
"""
from pathlib import Path
from statistics import median
import math,json,random,sys
def pilot(include_context=False):
    file=Path(__file__).resolve().parents[2]/'research_notes'/'Unique research ideas for notice agents'/'pilot'/'notices.json'
    if not file.exists():return 'Original project input unavailable'
    rows=[r for r in json.loads(file.read_text(encoding='utf8'))['notices'] if include_context or r['label']['kind']!='excluded']
    def keys(r,kind):
        if kind=='issuer':return {r['issuer']}
        if kind=='program':return set(r['programme'])
        if kind=='event':return {s[0] for s in r['slots']}
        if kind=='phase':return {(s[0],s[1]) for s in r['slots']}
    def match(a,b,kind):
        return bool(keys(a,kind)&keys(b,kind))
    def test(p,c,method):
        if p['issuer']!=c['issuer']:return False
        a=match(p,c,'program'); b=match(p,c,'event'); d=match(p,c,'phase')
        return {'issuer':True,'program':a,'event':b,'either':a or b,'both':a and b,'strict':a and d and bool(p['session']) and p['session']==c['session']}[method]
    out={}
    for m in ['issuer','event','program','either','both','strict']:
        allc=edges=strong=found=strongFound=0;miss=[]
        for i,c in enumerate(rows):
            if c['label']['kind']=='excluded':continue
            # Same-day order follows stored record order, as in original pilot.
            earlier=[p for j,p in enumerate(rows) if p['date'] and c['date'] and (p['date'],j)<(c['date'],i)]
            candidates={p['id'] for p in earlier if test(p,c,m)}
            allc+=len(candidates)
            parents=set(c['label']['parents'])
            hits=candidates&parents
            edges+=len(parents);found+=len(hits)
            if c['label']['tier'] in ('T1','T2'):
                strong+=len(parents);strongFound+=len(hits)
            miss.extend([p+'->'+c['id'] for p in sorted(parents-hits)])
        out[m]={'candidate_pairs':allc,'retained':found,'labeled_edges':edges,'strong_retained':strongFound,'strong_edges':strong,'misses':miss}
    return out
def mixed():
    rng=random.Random(917)
    day=1440;end=7*day
    updates=sorted(rng.randrange(end) for _ in range(1400))
    def online(t):return not 2*day<=t<3*day
    delivered=[online(t) and rng.random()>=.1 for t in updates]
    # 1 in 20 events marked urgent independently of delivery.
    urgent=[rng.random()<.05 for _ in updates]
    def stats(data):
        x=sorted(data)
        return dict(n=len(x),median=median(x),p95=x[math.ceil(.95*len(x))-1],max=max(x))
    result={}
    for every in [60,360,1440]:
        for priority in [False,True]:
            wakes={t for t in range(every,end+1,every) if online(t)}
            if priority:wakes.update(t for t,h,u in zip(updates,delivered,urgent) if h and u)
            delays=[];i=0
            for t in sorted(wakes):
                while i<len(updates) and updates[i]<=t:
                    delays.append(t-updates[i]);i+=1
            assert i==len(updates)
            result[str(every)+('_urgent' if priority else '_alone')]=dict(sessions=len(wakes),all=stats(delays),urgent=stats([d for d,u in zip(delays,urgent) if u]),urgent_arriving_online=stats([d for d,u,t in zip(delays,urgent,updates) if u and online(t)]))
    return result
if __name__=='__main__':print(json.dumps(dict(pilot=pilot(),with_context_parent=pilot(True),mixed=mixed()),indent=2))
