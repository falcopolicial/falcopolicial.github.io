set -e
cd /tmp/e2
python3 patch2.py new.html >/dev/null
node -e "const s=require('fs').readFileSync('/tmp/e2/new.html','utf8');const m=s.match(/<script>\n\{([\s\S]*)\n\}\n<\/script>/);new Function(m[1]);console.log('sintaxe ok')"
python3 /tmp/e1/mktest.py new.html ew/index.html
python3 - <<'PY'
p='/tmp/e2/ew/index.html';s=open(p).read()
a='go();boot();\n}'
assert s.count(a)==1
s=s.replace(a,"if(window.__U)window.__F={EA:id=>{const a=S.assuntos.get(id);const e=EA(a);return e&&{st:e.st,leg:e.leg,lidas:e.lidas,efT:e.efT,pp:e.pp,cont:e.cont,tc:e.tc,fix:e.fix,fxc:e.fxc,sint:e.sint,lac:e.lac,series:e.series.length,teo:e.teo.length}},revs:id=>revsDe(S.assuntos.get(id)).map(r=>({n:r.n,due:r.due,done:r.done||null,s:r.s,leg:!!r.leg,esc:escopoRev(S.assuntos.get(id),r)})),prox:m=>{const a=proxAula(m);return a&&a.id},fila:()=>fila().map(a=>({id:a.id,q:a.q,ac:a.ac})),hoje:()=>revsHoje().length,cfg:()=>S.cfg,aul:()=>{const L=Object.values(plano().itens).flat();const A=aulasPlano(plano().itens);return L.filter(x=>x.t==='bl').map(x=>({m:x.m,ok:!!x.ok,a:A[x.id]?A[x.id].id:null}))},parc:()=>parcBloco(),av:()=>avanco()};\n"+a)
open(p,'w').write(s)
PY
python3 mkhomolog2.py >/dev/null
