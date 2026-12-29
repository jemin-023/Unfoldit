"""Small reproducible thought experiments. Python 3.10+, no external packages.
Run: python replay.py. No networking, OCR, model or mobile measurements.
A probe is perfectly informative about one bit. Priors are uniform and independent.
All examples except the ONS source change are invented inputs. Never use as advice.
"""
from itertools import product, permutations
from functools import lru_cache
from statistics import mean
from math import isclose

def compare(names,costs,decision):
    """Enumerate every possible world and all adaptive, single-bit test choices."""
    worlds=list(product([0,1],repeat=len(names)))
    labels=[decision(*x) for x in worlds]
    universe=tuple(range(len(worlds)))
    def split(ids,j):
        return [tuple(i for i in ids if worlds[i][j]==b) for b in range(2)]
    def unresolved(ids):
        return len({labels[i] for i in ids})>1
    @lru_cache(None)
    def optimal(ids):
        if not unresolved(ids): return (0,None)
        return min((costs[j]+sum(len(t)*optimal(t)[0] for t in parts)/len(ids),j)
                   for j in range(len(names)) if all(parts:=split(ids,j)))
    @lru_cache(None)
    def relevant(ids,k):
        # Under full support k matters iff a single bit flip changes an outcome.
        bit=1<<(len(names)-1-k)
        return any((i^bit) in ids and labels[i]!=labels[i^bit] for i in ids)
    def simulate(order,skip=False):
        costs_seen=[];counts=[]
        for i,w in enumerate(worlds):
            ids=universe
            paid=n=0
            while unresolved(ids):
                j=optimal(ids)[1] if order is None else next(k for k in order if all(split(ids,k)) and (not skip or relevant(ids,k)))
                n+=1
                paid+=costs[j]
                ids=split(ids,j)[w[j]]
            assert {labels[k] for k in ids}=={labels[i]}
            counts.append(n)
            costs_seen.append(paid)
        return mean(costs_seen),mean(counts),max(costs_seen)
    value,first=optimal(universe)
    adaptive=simulate(None)
    assert isclose(value,adaptive[0])
    fixed,order=min((simulate(p),p) for p in permutations(range(len(names))))
    filtered,best=min((simulate(p,True),p) for p in permutations(range(len(names))))
    print(len(worlds),'worlds | cost, mean probes, worst cost')
    print('read all',sum(costs),len(names),sum(costs))
    print('best fixed with stopping',fixed,[names[j] for j in order])
    print('best fixed skipping irrelevant',filtered,[names[j] for j in best])
    print('adaptive',adaptive,'first',names[first],'saving vs fixed %',round((1-value/fixed[0])*100,2))
    return fixed,adaptive

def evidence(route,a,b,c,d):
    # Invented. Two forms have DIFFERENT evidence requirements.
    return (a or b) if route==0 else (c or d)
def invoice(total,paid,rounding,due):
    # Four known present values, integer cents. A simplified BR-CO-16 fixture.
    # No currency conversion, other Peppol rules or authenticating a bill.
    return (10000+100*total)-(1000*paid)+2*rounding==9000+2*due
def qualification(extended,after_old,after_new):
    # Two possible cutoffs. If the user is after the old one, check extension.
    # A relative time flag for the new cutoff is independent only in that branch.
    return (not after_old) or (extended and not after_new)

def stable_actions(sets):
    return set.intersection(*sets) if sets else set()
def check_observations():
    # When resolving route is unnecessary, a single approved local step suffices.
    assert stable_actions([{'save draft','collect A'},{'save draft','collect C'}])=={'save draft'}
    assert not stable_actions([])
    assert not stable_actions([{'collect A'},{'collect C'}])
    # Two plausible OCR readings agree but the true value is outside that list.
    assert {x>=60 for x in (62,65)}=={True} and (52>=60)==False
    print('Shared-step, empty-set, conflict and omitted-world examples verified.')

def correction():
    # UK ONS Time use in the public sector, 21 Nov 2024, section 5.
    # Real delta manually entered. Figure 6 keeps the overall 62%.
    # The uses in a user's draft are synthetic.
    artifacts={'quoted share':lambda p:f'{p}%', 'at least 64%':lambda p:p>=64,
               'majority':lambda p:p>50, 'overall Figure 6':lambda p:'62%'}
    def snapshot(p):return {k:f(p) for k,f in artifacts.items()}
    old,new=snapshot(62),snapshot(65)
    changes=[k for k in artifacts if old[k]!=new[k]]
    assert changes==['quoted share','at least 64%']
    assert old['quoted share']==new['overall Figure 6']!=new['quoted share']
    for k in artifacts:print(k,old[k],'->',new[k])
    print('2 changed outputs, 1 unchanged conclusion requiring refreshed support, 1 unrelated.')
    # Even unchanged answers can have revoked support or a changed destination.
    approved=('office A','body 1','attachment 1','revision 1')
    for j in range(4):
        current=list(approved)
        current[j]='edited'
        assert tuple(current)!=approved
    print('4 changed approval tuples rejected by equality check.')

def receipt(events):
    """Toy fold. Acknowledgement does not mean final approval. Reject mismatched cases."""
    seen={};state='draft'
    for eid,case,kind in events:
        if case!='X': continue
        if eid in seen:
            if seen[eid]!=kind:return 'conflicting event'
            continue
        seen[eid]=kind
        if kind=='timeout':state='unknown effect'
        elif kind=='ack':state='acknowledged'
        elif kind=='return':state='needs repair'
    return state
if __name__=='__main__':
    for label,fields,weights,fn in [
        ('Two evidence routes',['route','A','B','C','D'],[1,1,1,1,1],evidence),
        ('Expensive route',['route','A','B','C','D'],[6,1,1,1,1],evidence),
        ('Invoice',['total','paid','rounding','due'],[1,1,1,1],invoice),
        ('Conditional cutoff',['extended','after old','after new if late'],[1,1,1],qualification)]:
        print('\n'+label)
        compare(fields,weights,fn)
    print()
    correction()
    check_observations()
    a=[(1,'X','timeout'),(2,'Y','ack')]
    assert receipt(a)=='unknown effect'
    a.extend([(3,'X','ack')]*2)
    assert receipt(a)=='acknowledged'
    assert receipt(a+[(4,'X','return')])=='needs repair'
    assert receipt(a+[(3,'X','return')])=='conflicting event'
    print('Timeout, other-case receipt, duplicate, return and conflicting event checked.')
    for n in (30,100,300,600):
        print(n,'zero observed failures, one-sided 95% exact upper bound',round(100*(1-.05**(1/n)),4),'%')
