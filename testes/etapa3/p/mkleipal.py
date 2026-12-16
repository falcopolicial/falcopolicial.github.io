# gera p/leipal.js: número de palavras de cada dispositivo usado no mapa da lei (densidade para a estimativa de tempo)
import json,glob,sys
s=open(sys.argv[1]).read();i=s.index('const LEI=');j=s.index('\n',i);L=json.loads(s[i+10:j].rstrip(';'))
ks=sorted(set(k for v in L.values() for k in v['k']))
U={}
for f in sorted(glob.glob('/tmp/e21/lei/*.json')):
    d=json.load(open(f))
    for k,v in d['u'].items(): U[k]=len(' '.join(v.get('t',[])).split())
o={k:U[k] for k in ks if k in U}
open('/tmp/e21/p/leipal.js','w').write('/* palavras por dispositivo (gerado de lei/*.json; dispositivos sem texto ficam de fora) */\nconst LEIPAL='+json.dumps(o,separators=(',',':'))+';\n')
print(len(o),'dispositivos')
