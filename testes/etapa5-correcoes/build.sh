set -e
cd /tmp/e21
python3 /tmp/e21/leis/build_lei.py >/dev/null
rm -rf ew/lei && cp -r lei ew/lei
python3 patch2.py /tmp/e21/e2.html >/dev/null
python3 patch21.py /tmp/e21/e2.html /tmp/e21/new21.html >/dev/null
python3 /tmp/e21/p/mkleipal.py /tmp/e21/new21.html >/dev/null
python3 patch3.py /tmp/e21/new21.html /tmp/e21/tmp3.html >/dev/null
python3 patch3b.py /tmp/e21/tmp3.html /tmp/e21/tmp3b.html >/dev/null
python3 /tmp/e21/e4/patch4.py /tmp/e21/tmp3b.html /tmp/e21/new4b.html
python3 /tmp/e21/e5/patch5.py /tmp/e21/new4b.html /tmp/e21/new5.html && python3 /tmp/e21/e6/patch6.py /tmp/e21/new5.html /tmp/e21/new.html
node -e "const s=require('fs').readFileSync('/tmp/e21/new.html','utf8');const m=s.match(/<script>\n\{([\s\S]*)\n\}\n<\/script>/);new Function(m[1]);console.log('sintaxe ok')"
python3 /tmp/e1/mktest.py new.html ew/index.html
python3 - <<'PY'
p='/tmp/e21/ew/index.html';s=open(p).read()
a='go();boot();\n}'
assert s.count(a)==1
s=s.replace(a,"if(window.__U)window.__F={EA:id=>{const a=S.assuntos.get(id);const e=EA(a);return e&&{st:e.st,teoSt:e.teoSt,fixSt:e.fixSt,fixPend:e.fixPend,leg:e.leg,lidas:e.lidas,efT:e.efT,pp:e.pp,cont:e.cont,tc:e.tc,fix:e.fix,fxc:e.fxc,sint:e.sint,lac:e.lac,series:e.series.length,teo:e.teo.length,lei:e.lei}},revs:id=>revsDe(S.assuntos.get(id)).map(r=>({n:r.n,due:r.due,done:r.done||null,s:r.s,leg:!!r.leg,susp:!!r.susp,esc:escopoRev(S.assuntos.get(id),r),I:r.I||null,why:r.why||null,cls:r.cls||null,k:r.k||null,lei:r.lei||null,orf:!!r.orf,queda:!!r.queda,ret:r.ret||null,spg:r.spg||null,sid:r.sid||null})),grupos:dt=>revGrupos(dt).map(g=>({id:g.a.id,rs:g.rs.map(r=>[r.n,r.due,escopoRev(g.a,r)]),s:g.rs.map(r=>r.s),err:(g.err||[]).map(e=>e.id),why:g.why,prio:g.prio,min:revMin3(g)})),errs:()=>[...S.erros.values()].map(e=>({id:e.id,aid:e.aid||null,sid:e.sid||null,arq:!!e.arq,acertos:e.acertos||0,st:errSt4(e)})),lu:()=>[...leiUn4().values()],prox:m=>{const a=proxAula(m);return a&&a.id},fila:()=>fila().map(a=>({id:a.id,q:a.q,ac:a.ac})),hoje:()=>revsHoje().length,cfg:()=>S.cfg,aul:()=>{const L=Object.values(plano().itens).flat();const A=aulasPlano(plano().itens);return L.filter(x=>x.t==='bl').map(x=>({m:x.m,ok:!!x.ok,a:A[x.id]?A[x.id].id:null}))},plano:()=>plano(),parc:()=>parcBloco(),av:()=>avanco(),ms:()=>missao(),lei:gid=>LEI[gid],leiLidas:()=>[...leiLidas().keys()],proj:()=>{AUL=aulasPlano(plano().itens);return PROJ},dom:id=>dom3(S.assuntos.get(id)),prev:id=>prev3(S.assuntos.get(id)),ritmo:(mo,m)=>ritmo3(mo,m),recom:m=>recom3(m).map(x=>({t:x.t,aid:x.aid,why:x.why,de:x.de})),viab:()=>viab3(),sc:()=>semContato3(),leiBase:()=>leiBase3(),par:()=>P3(),orc:()=>({...orc4(),nv:orcN4(),fr:P3().revFrac}),rr:()=>revResto4((plano().itens[today()]||[]).find(x=>x.t==='rev'&&!x.mov)),rep:()=>replanejar(),def:()=>plano().def,info:id=>{const a=S.assuntos.get(id);return{m:a.m,o:a.o,gran:a.gran,tec:TEC[a.gran]||null,outras:cadOutras(a),lei:leiSit(a),leiU:CONC3.lei(a),T:totPag(a)}},all:()=>[...S.assuntos.values()].map(a=>a.id),dtxt:id=>domTxt(S.assuntos.get(id)),p3:()=>painel3(),hoje3:()=>minHoje3(),capd:()=>capDias3(),est:m=>estado3(m,{revs:true}),rc:(m,d)=>recom3(m,d),aj:ts=>ajCiclo3(ts||null),cicl:()=>cicloAj3(),hat:()=>hAtual3(),disp:m=>dispBloco3(m),feito:id=>{const f=itemPlano(id);return f?feitoItem3(f.x):null},semr:()=>semRest3(plano().ini,today()),revn:()=>{const R=revNecessidade3();const o=[];for(let i=0;i<7;i++)o.push(R.rev(add(today(),i)));return o},revk:()=>{const R=revNecessidade3();for(let i=0;i<7;i++)R.rev(add(today(),i));return[...R.seen]},f5:()=>({fase:fase5(),snap:snap5(today()),viab:viab5(),txt:viab5Txt(viab5()),estr:estr5()}),c6:f=>comp6(f==null?(cfg().fase??1):f),x6:f=>ctx6(f==null?(cfg().fase??1):f),par3:()=>P3(),snap5:d=>snap5(d),ord5:m=>ord5(CONC3.aulas(m).filter(a=>!EA(a).tc)).map(a=>a.id),corr:id=>CONC3.corr(S.assuntos.get(id)),diag5:m=>diag5(m),simc:m=>simCrit5(m,today()),snap:()=>JSON.stringify({c:S.cfg,s:[...S.sessoes.values()],a:[...S.assuntos.values()]}),gerar:()=>gerar(monday(today()),today(),{pos:cfg().pos||0,parcial:0}).itens};\n"+a)
open(p,'w').write(s)
PY
echo build ok
