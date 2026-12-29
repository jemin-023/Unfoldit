"""Synthetic storage and routing experiment. Python 3.10+. No app, network or user data.
Run: python lab.py > my_run.json. Default SQLite is UNENCRYPTED; this is not vault code.
"""
import sqlite3, sys, json, platform, math, time, statistics, tempfile, random
from pathlib import Path
from collections import Counter

def quant(x, fraction):
    return sorted(x)[math.ceil(fraction*len(x))-1]

def measure(count, directory):
    file=directory/f"test-{count}.sqlite"
    db=sqlite3.connect(file)
    db.executescript("""
        PRAGMA page_size=4096;
        PRAGMA cache_size=-4096;
        CREATE TABLE docs(id INTEGER PRIMARY KEY, version INTEGER, reference BLOB, title TEXT, anchor BLOB);
        CREATE TABLE claims(id INTEGER PRIMARY KEY,doc INTEGER,source INTEGER,metric INTEGER,cohort INTEGER,period INTEGER,
            value INTEGER, page INTEGER, span INTEGER, kind INTEGER);
        CREATE TABLE uses(claim INTEGER,artifact INTEGER,slot INTEGER,kind INTEGER,PRIMARY KEY(claim,artifact,slot)) WITHOUT ROWID;
    """)
    # Synthetic scale assumptions: 10 tracked facts per file, one output use per fact.
    # Population fields are numeric dictionary IDs. Dictionary contents excluded.
    rng=random.Random(41)
    def claims():
        for i in range(1,10*count+1):
            yield (i,(i-1)//10+1,rng.randrange(1000),rng.randrange(20),rng.randrange(5),
                   rng.randrange(2016,2026),rng.randrange(10000),rng.randrange(1,25),rng.randrange(1,3000),i%3)
    t=time.perf_counter()
    with db:
        db.executemany("INSERT INTO docs VALUES(?,1,?,?,?)",((i,bytes(32),f"Research file {i}",bytes(64)) for i in range(1,count+1)))
        db.executemany("INSERT INTO claims VALUES(?,?,?,?,?,?,?,?,?,?)",claims())
        db.execute("INSERT INTO uses SELECT id,doc,span,kind FROM claims")
    base=file.stat().st_size
    with db:
        db.execute("CREATE INDEX watches ON claims(source,metric,cohort,period)")
        db.execute("CREATE INDEX bydoc ON claims(doc)")
    indexed=file.stat().st_size
    build_s=time.perf_counter()-t
    key=(147,7,1,2024)
    condition=" WHERE source=? AND metric=? AND cohort=? AND period=?"
    expr="SELECT count(*) FROM claims "
    a=expr+"INDEXED BY watches"+condition
    b=expr+"NOT INDEXED"+condition
    assert db.execute(a,key).fetchone()==db.execute(b,key).fetchone()
    # A single-query exact lookup benchmark, using only key fields. Same first 30 inputs.
    queries=[(rng.randrange(1000),rng.randrange(20),rng.randrange(5),rng.randrange(2016,2026)) for _ in range(500)]
    def trial(sql,n):
        data=[]; answers=[]
        for k in queries[:n]:
            t=time.perf_counter_ns()
            answers.append(db.execute(sql,k).fetchone()[0])
            data.append((time.perf_counter_ns()-t)/1e6)
        return {"n":n,"median_ms":round(statistics.median(data),5),"p95_ms":round(quant(data,.95),5)},answers
    fast,fa=trial(a,500); scan,sa=trial(b,30)
    assert fa[:30]==sa
    # Compare a single set-based join, which is a stronger baseline than repeated scans.
    db.execute("CREATE TEMP TABLE events(source INTEGER,metric INTEGER,cohort INTEGER,period INTEGER,PRIMARY KEY(source,metric,cohort,period)) WITHOUT ROWID")
    for k in queries:db.execute("INSERT OR IGNORE INTO events VALUES(?,?,?,?)",k)
    joins={}
    for plan,parts in [('batch_scan','claims c NOT INDEXED CROSS JOIN events e'),('batch_index','events e CROSS JOIN claims c INDEXED BY watches')]:
        sql="SELECT count(*) FROM "+parts+" WHERE c.source=e.source AND c.metric=e.metric AND c.cohort=e.cohort AND c.period=e.period"
        times=[]
        for i in range(7):
            t=time.perf_counter_ns()
            hits=db.execute(sql).fetchone()[0]
            times.append((time.perf_counter_ns()-t)/1e6)
        joins[plan]={'median_ms':round(statistics.median(times),4),'hits':hits,'plan':[r[-1] for r in db.execute('EXPLAIN QUERY PLAN '+sql)]}
    assert joins['batch_scan']['hits']==joins['batch_index']['hits']
    hits_per_source=db.execute("SELECT max(n) FROM (SELECT count(*) AS n FROM claims GROUP BY source)").fetchone()[0]
    distinct=db.execute('SELECT count(*) FROM events').fetchone()[0]
    db.close()
    return dict(docs=count,claims=count*10,base_bytes=base,indexed_bytes=indexed,
        indexed_MiB=round(indexed/2**20,3),bytes_per_claim=round(indexed/(10*count),2),
        build_s=round(build_s,3),index=fast,scan=scan,
        unique_update_keys=distinct,largest_source_group=hits_per_source,**joins)

def schedule():
    # Synthetic week of accepted PUBLIC changes with one 24-hour disconnection.
    # Minutes 2880 to 4319 are offline. Foreground at end + periodic catch-up.
    rng=random.Random(917)
    day=1440; end=7*day
    changes=sorted(rng.randrange(end) for _ in range(1400))
    def online(t): return not 2*day<=t<3*day
    hints=[t for t in changes if online(t) and rng.random()>=.10]
    def evaluate(mode,wakes,reconcile=True):
        times=sorted({t for t in wakes if online(t)})
        lag=[]; ix=0
        if reconcile:
            for t in times:
                while ix<len(changes) and changes[ix]<=t:
                    lag.append(t-changes[ix]);ix+=1
        else:
            lag=[0]*len(hints) # each delivered hint represents only one event
        return dict(policy=mode,scheduled_sessions=len(times),unseen=len(changes)-len(lag),
                    median_delay_min=statistics.median(lag),p95_delay_min=quant(lag,.95),max_delay_min=max(lag))
    return [evaluate('hint_only_one_event_no_sync',hints,False)]+[
        evaluate(f'{interval}_minute_catchup',range(interval,end+1,interval)) for interval in (15,60,360,1440)]+[
        evaluate('hint_plus_daily_catchup',hints+list(range(day,end+1,day)))]

def safeguards():
    # Simulated event identifiers only. These tests implement no access controls.
    cases={}
    def apply(state,page,crash=False):
        cursor,ids=state;changes=set(ids)
        for seq,uid in page:
            if seq<=cursor:continue
            if seq!=cursor+1:return state,'need missing pages'
            changes.add(uid);cursor=seq
        if crash:return state,'rolled back'
        return (cursor,frozenset(changes)),'committed'
    init=(0,frozenset())
    page=[(1,'A'),(2,'B')]
    after,_=apply(init,page)
    cases['duplicate_delivery']=apply(after,page)[0]==after
    cases['gap']=apply(after,[(4,'D')])==(after,'need missing pages')
    cases['crash']=apply(init,page,True)[0]==init
    cases['backfill']=apply(after,[(3,'C'),(4,'D')])[0]==(4,frozenset('ABCD'))
    # One vault snapshot and two disconnected devices. A tombstone must suppress old data.
    backup={'fileA':1,'fileB':3}
    deleted={'fileA':2}
    merged={k:v for k,v in backup.items() if v>deleted.get(k,0)}
    cases['old_copy_of_deleted_file']=merged=={'fileB':3}
    cases['retained_distinct_events']=len(apply(after,[(3,'C'),(4,'D')])[0][1])==4
    assert all(cases.values())
    return cases
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d:
        measurements=[measure(n,Path(d)) for n in (1000,10000,100000)]
    print(json.dumps(dict(python=sys.version.split()[0],os=platform.system(),sqlite=sqlite3.sqlite_version,
          storage=measurements,simulation=schedule(),sanity_checks=safeguards()),indent=2))
