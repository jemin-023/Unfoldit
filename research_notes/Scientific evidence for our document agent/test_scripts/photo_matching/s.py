import json,sys,numpy as np
from collections import Counter
x=json.load(open(sys.argv[1]))
for fs in(10,12):
  for w in(400,500,600,700,800,900,1100,1500):
    g=[r for r in x['a'] if r[0]==fs and r[1]==w]; print(fs,w,Counter(r[2] for r in g),'weekday-caught',sum(r[3] for r in g))
print([r for r in x['a'] if r[2]=='wrong'][:8])
for w in(600,900,1500):
  g=[r for r in x['c'] if r['w']==w]; k=[r for r in g if r['v']<2]; u=[r for r in g if r['v']==2]
  pick=lambda r,f,s: (s*r[f][0]>s*r[f][1])==(r['v']==0) and r[f][0]!=r[f][1]
  print(w,'version pick: inl',np.mean([pick(r,'inl',1) for r in k]),'ham',np.mean([pick(r,'ham',-1) for r in k]),'jac',np.mean([pick(r,'jac',1) for r in k]),'ncc',np.mean([pick(r,'ncc',1) for r in k]),'ocr',Counter('right' if r['ocr']==r['true'] else 'none' if r['ocr'] is None else 'wrong' for r in g))
  print('  family: inl own/other',np.median([max(r['inl'][:2]) for r in g]),np.median([r['inl'][2] for r in g]),'own>other',np.mean([max(r['inl'][:2])>r['inl'][2] for r in g]),'ham own/other',np.median([min(r['ham'][:2]) for r in g]),np.median([r['ham'][2] for r in g]),'own<other',np.mean([min(r['ham'][:2])<r['ham'][2] for r in g]),'jac',np.median([max(r['jac'][:2]) for r in g]),np.median([r['jac'][2] for r in g]),'own>other',np.mean([max(r['jac'][:2])>r['jac'][2] for r in g]))
  print('  ncc known-true',np.percentile([r['ncc'][r['v']] for r in k],[0,5,50]),'known-false',np.percentile([r['ncc'][1-r['v']] for r in k],[50,95,100]),'unseen max',np.percentile([max(r['ncc']) for r in u],[50,95,100]))
print('vv jaccard',np.mean([r['vj'] for r in x['c']]))
