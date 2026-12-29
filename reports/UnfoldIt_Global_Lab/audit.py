"""Run with Python 3.10+ in the original project. Read only. No third-party packages."""
import json
from collections import Counter, defaultdict
from pathlib import Path
base = Path(__file__).resolve().parents[2]
def read(file):
    return json.loads(file.read_text(encoding='utf-8-sig'))
pilot=base/'research_notes'/'Unique research ideas for notice agents'/'pilot'/'notices.json'
rows=read(pilot)['notices']
byid={r['id']:r for r in rows}
def fields(r,phase=True):
    m=defaultdict(set)
    for event,scope,value,old in r['slots']:
        m[(event,scope if phase else '')].add(value)
    return m
def compare(phase=True,strong=False):
    counts=Counter()
    children=set()
    affected=set()
    for c in rows:
        if c['label']['kind']!='change': continue
        if strong and c['label']['tier'] not in ('T1','T2'): continue
        children.add(c['id'])
        for parent in c['label']['parents']:
            p=byid[parent]
            a,b=fields(p,phase),fields(c,phase)
            shared=a.keys() & b.keys()
            lost=a.keys()-b.keys()
            changed={k for k in shared if a[k]!=b[k]}
            same=shared-changed
            mode='disjoint' if not shared else 'partial' if lost else 'contains'
            counts[mode]+=1
            counts['same_and_different']+=bool(changed and same)
            counts['pairs']+=1
            counts['parent_keys']+=len(a)
            counts['absent_keys']+=len(lost)
            counts['repeated_keys']+=len(same)
            counts['different_keys']+=len(changed)
            counts['multi_parent_keys']+=sum(len(s)>1 for s in a.values())
            if lost: affected.add(c['id'])
            if phase and not strong:
                print(parent,'->',c['id'],c['label']['tier'],mode,'absent', sorted(lost),'identical',sorted(same),'different',sorted(changed))
    print('T1+T2' if strong else 'All','Event and phase' if phase else 'Event only',len(children),len(affected),dict(counts))
    assert counts['parent_keys']==sum(counts[k] for k in ['absent_keys','different_keys','repeated_keys'])
print('Rows',len(rows), Counter(r['label']['kind'] for r in rows))
compare()
compare(False)
compare(True,True)
compare(False,True)
cells=read(base/'tests'/'answers'/'run_2026-12-29.json')['cells']
print('Original scoring only',len(cells))
for key in ('T1|','T2|ChatGPT|S|','T2|ChatGPT|P|'):
    records=[v['score'] for k,v in cells.items() if k.startswith(key)]
    print(key,len(records),Counter(k for r in records for k,x in r.items() if x=='y'))
    print('Original misses',[k for k,v in cells.items() if k.startswith(key) and v['score'].get('r')=='n'])
for f in sorted((base/'evidence'/'our_method'/'results').glob('*.json')):
    r=read(f)
    print(f.name,r['links_opened'],'opened,',len(r['could_not_read']),'unread,',r['seconds'],'s')
