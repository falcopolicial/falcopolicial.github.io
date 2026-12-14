import re,json,sys,hashlib,collections
s=open(sys.argv[1]).read()
G=json.loads(re.search(r'const GRAN=(\[.*?\]);',s,re.S).group(1))
T=json.loads(re.search(r'const TEC=(\{.*?\});',s,re.S).group(1))
cad=collections.Counter(v[0] for v in T.values() if v[0])
out={'aulas':len(G),'paginas':sum(x[2] for x in G),'sinteticos':sum(len(x[4]) for x in G),'tec_entradas':len(T),
'cadernos_distintos':len(cad),'cadernos_compartilhados':sum(1 for c in cad.values() if c>1),
'tipos':dict(collections.Counter(v[1] for v in T.values())),'ano_minimo':sum(1 for v in T.values() if v[3]),'observacoes':sum(1 for v in T.values() if v[2]),
'sha256_GRAN':hashlib.sha256(json.dumps(G,ensure_ascii=False).encode()).hexdigest()[:16],'sha256_TEC':hashlib.sha256(json.dumps(T,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:16],
'GURL':re.search(r"const GURL='([^']+)'",s).group(1),'TURL':re.search(r"const TURL='([^']+)'",s).group(1)}
print(json.dumps(out,ensure_ascii=False))
