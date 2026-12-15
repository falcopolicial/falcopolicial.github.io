// Etapa 3 (v2, ajustes da auditoria): testes do núcleo puro do motor (sem navegador, sem Firebase). Dados fictícios.
// Sai com código 1 se qualquer verificação falhar. FALCO_FORCAR_FALHA=1 acrescenta uma falha proposital (teste da suíte).
const fs=require('fs');const src=fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8');
const K=new Function(src+';return{PAR3,planR,projR,ritmoR,domR,prevR,capR,add3,dif3,med3,seqBloco,fixEst3,leiEst3,ajusteCicloR,viabR,cicloAjR,dataOk3}')();
const {PAR3:P,planR,projR,ritmoR,domR,prevR,capR,add3,dif3,seqBloco,fixEst3,leiEst3,ajusteCicloR,viabR}=K;
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,220):''))};
const only=process.argv[2];const run=(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{fn()}catch(e){ok(id+' (erro no teste)',false,e.stack.split('\n').slice(0,2).join(' '))}};
const mkid=()=>{let n=0;return()=>'i'+(++n)};
const CIC=[{m:'A',h:2},{m:'B',h:1.5},{m:'C',h:1},{m:'D',h:2},{m:'E',h:1}];
const soma=L=>(L||[]).filter(x=>!x.sep).reduce((s,x)=>s+x.min,0);
const base=o=>({ini:'2027-01-04',from:'2027-01-04',cap:[180,180,180,180,180,0,0],usado:{},ev:{},ciclo:CIC,pos:0,parcial:0,...o});
const semId=o=>JSON.stringify(o,(k,v)=>k==='id'?undefined:v);
const EM=(o)=>({rP:0.5,rQ:3,fixQ:20,rL:null,aulas:[],pend:[],...o});
const AU=(id,rest,tot,x={})=>({id,rest,tot,cad:true,leiN:0,leiW:0,...x});
const Q=(q,ac,data,fin='fix',x={})=>({q,ac,data,fin,...x});

/* ---------------- testes anteriores (mesma intenção; ajustes de API documentados) ---------------- */
run('T02',()=>{const r=planR(base({cap:[30,30,30,30,30,30,30]}),P,mkid());const d=Object.values(r.itens);
 ok('T02 Com 30 min por dia, cada dia recebe no máximo 30 min',d.every(L=>soma(L)<=30),d.map(soma).join(','));
 ok('T02 Com 30 min, o bloco atravessa dias: A (2 h) ocupa 4 dias seguidos e só então vem B',d.slice(0,4).every(L=>L.length===1&&L[0].m==='A')&&d[4][0].m==='B'&&d[3][0].ult&&!d[2][0].ult,JSON.stringify(d.map(L=>L.map(x=>x.m+x.min))));});
run('T03',()=>{const cap=[60,240,0,120,30,300,90];const r=planR(base({cap}),P,mkid());const d=Object.keys(r.itens).sort().map(k=>soma(r.itens[k]));
 ok('T03 Disponibilidade diferente por dia: cada dia respeita o seu limite e usa o que cabe',d.every((v,i)=>v<=cap[i])&&d[2]===0&&d[1]===240&&d[5]===300,d.join(','));});
run('T04',()=>{const c=capR([240,240,240,240,240,240,240],600);ok('T04 Limite semanal de 10 h com 4 h/dia em 7 dias: os dias são reduzidos e a soma não passa de 10 h',c.reduce((s,x)=>s+x,0)<=600&&c.every(x=>x%5===0&&x>0),c.join(','));
 const r=planR(base({cap:c}),P,mkid());const tot=Object.values(r.itens).reduce((s,L)=>s+soma(L),0);ok('T04 O plano da semana fica dentro do limite semanal',tot<=600,tot);
 ok('T04 Sem limite semanal menor que a soma, nada muda',capR([60,60],600).join()==='60,60');});
run('T06',()=>{const r=planR(base({pos:0,parcial:90,cap:[60,60,60,60,60,60,60]}),P,mkid());const L=Object.values(r.itens);
 ok('T06 Bloco iniciado ontem (90 de 120 min): hoje só faltam 30 min de A e depois vem B',L[0][0].m==='A'&&L[0][0].min===30&&L[0][0].ult&&L[0][1].m==='B'&&L[0][1].min===30,JSON.stringify(L[0]));});
run('T07',()=>{const r1=planR(base({cap:[60,60,60,60,60,0,0]}),P,mkid());const r2=planR(base({ini:'2027-01-11',from:'2027-01-11',cap:[60,60,60,60,60,0,0],pos:r1.end.pos,parcial:r1.end.parcial}),P,mkid());
 const ult=Object.values(r1.itens).flat().pop(),pri=Object.values(r2.itens).flat()[0];
 ok('T07 Mudança de semana: a semana seguinte começa no mesmo bloco e no tempo restante, sem recomeçar o ciclo',r1.end.pos===3&&r1.end.parcial===30&&ult.m==='D'&&pri.m==='D'&&pri.bi===3,JSON.stringify({end:r1.end,ult,pri}));});
run('T10',()=>{ok('T10 Duas sessões não bastam para o ritmo: estimativa indisponível (null)',ritmoR([{u:20,min:40},{u:20,min:40}],P,30)===null);
 ok('T10 Três sessões com 60+ min e 30+ páginas: ritmo calculado',Math.abs(ritmoR([{u:20,min:40},{u:20,min:40},{u:20,min:40}],P,30).v-0.5)<1e-9);
 ok('T10 Três sessões curtas (menos de 60 min no total): null',ritmoR([{u:10,min:15},{u:10,min:15},{u:10,min:15}],P,30)===null);});
run('T11',()=>{const A=[{u:30,min:60},{u:30,min:60},{u:30,min:60}],B=[{u:10,min:60},{u:10,min:60},{u:10,min:60}];
 const ra=ritmoR(A,P,30).v,rb=ritmoR(B,P,30).v;ok('T11 Ritmos diferentes por disciplina: A 0,5 p/min e B 0,17 p/min',Math.abs(ra-0.5)<1e-9&&Math.abs(rb-1/6)<1e-9,ra+' / '+rb);
 const pj=projR([{id:'a',m:'A',min:60},{id:'b',m:'B',min:60}],{A:EM({rP:ra,aulas:[AU('a1',100,100)]}),B:EM({rP:rb,aulas:[AU('b1',100,100)]})},P,'2027-01-04');
 ok('T11 Mesmo tempo, conteúdo previsto diferente: 30 p. em A e 10 p. em B',pj.a[0].pg===30&&pj.b[0].pg===10,JSON.stringify(pj));});
run('T12',()=>{const am=[{u:20,min:40},{u:20,min:40},{u:20,min:40},{u:200,min:10},{u:2,min:120},{u:20,min:900}];const r=ritmoR(am,P,30);
 ok('T12 Sessões inconsistentes (200 p. em 10 min, 2 p. em 2 h, 15 h) são excluídas e o ritmo fica 0,5 p/min',r&&Math.abs(r.v-0.5)<1e-9&&r.desc===3,JSON.stringify(r));
 const r2=ritmoR([{u:20,min:40},{u:20,min:40},{u:20,min:40},{u:10,min:70}],P,30);ok('T12 (v2) Leitura lenta legítima (10 p. em 70 min, menos de 1/3 do ritmo típico) fica no ritmo e é contada como lenta',r2&&r2.n===4&&r2.lentas===1,JSON.stringify(r2));});
run('T15',()=>{const d=domR([Q(15,6,'2027-01-04'),Q(15,7,'2027-01-06')],P,{tc:true});ok('T15 30 questões em 2 dias com 43%: desempenho crítico com amostra suficiente',d.cls==='crit'&&d.am&&d.p===43,JSON.stringify(d));
 const d2=domR([Q(20,13,'2027-01-04'),Q(10,8,'2027-01-05')],P,{tc:true});ok('T15 70% com amostra: em desenvolvimento',d2.cls==='dev');
 const d3=domR([Q(30,10,'2027-01-04')],P,{tc:true});ok('T15 30 questões em um só dia: amostra insuficiente (precisa de 2 dias)',d3.cls==='insuf');});
run('T16',()=>{const d=domR([Q(1,1,'2027-01-04')],P,{tc:true});ok('T16 1 questão certa (100%) não vira “bom desempenho”: amostra insuficiente, confiança baixa',d.cls==='insuf'&&d.p===100&&d.conf==='baixa'&&!d.consol,JSON.stringify(d));});
run('T17',()=>{/* (final) escopo por questão: questões feitas com a teoria já concluída levam tcAt */const Q=(q,ac,data,fin='fix')=>({q,ac,data,fin,tcAt:true});const d=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05')],P,{tc:true});ok('T17 Bom desempenho sem contato posterior: retenção não verificada e não consolidado',d.cls==='bom'&&d.ret.st==='nao'&&!d.consol,JSON.stringify(d));
 const d2=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05'),Q(12,11,'2027-01-15','rev')],P,{tc:true});ok('T17 (v2) Teoria concluída e 12 questões de revisão 11 dias depois (92%): retenção confirmada e conteúdo consolidado',d2.ret.st==='ok'&&d2.consol,JSON.stringify(d2.ret));
 const d3=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05'),Q(12,5,'2027-01-15','rev')],P,{tc:true});ok('T17 Retenção baixa (42%) depois de 11 dias: não consolidado, mesmo com bom desempenho inicial',d3.ret.st==='baixa'&&!d3.consol,JSON.stringify({cls:d3.cls,p:d3.p,ret:d3.ret}));
 const d4=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05'),Q(12,11,'2027-01-15','rev')].map(({tcAt,...x})=>x),P,{});ok('T17 (v2) Mesmos acertos sem saber quanto da teoria foi estudado: não consolidado',!d4.consol&&d4.esc==='desconhecido');});
run('T18',()=>{const v=prevR([Q(20,17,'2027-01-04','diag'),Q(15,13,'2027-01-05','diag')],P,null);ok('T18 Diagnóstico de 35 questões em 2 dias com 86% (sem teoria ainda): conhecimento prévio validado',v.st==='valid'&&v.p===86,JSON.stringify(v));
 const d=domR([Q(20,17,'2027-01-04','diag'),Q(15,13,'2027-01-05','diag')].filter(x=>['fix','rev','ref'].includes(x.fin)),P,{});ok('T18 O diagnóstico não entra no desempenho da aula (não é fixação)',d.cls==='sem');});
run('T19',()=>{const v=prevR([Q(10,10,'2027-01-04','diag')],P,null);ok('T19 Diagnóstico com 10 questões (100%): insuficiente para validar conhecimento prévio',v.st==='insuf');
 ok('T19 Sem diagnóstico: nada (null)',prevR([Q(10,10,'2027-01-04','fix')],P,null)===null);});
run('T25p',()=>{const r=planR(base({from:'2027-01-06',cap:[120,120,120,120,120,0,0],pos:1,parcial:0}),P,mkid());const d=Object.keys(r.itens).sort();
 ok('T25 Dia perdido: o replanejamento a partir de quarta não soma o que faltou de segunda e terça (quarta fica com 2 h)',!r.itens['2027-01-04']&&soma(r.itens['2027-01-06'])===120,d.map(k=>k+':'+soma(r.itens[k])).join(' '));});
run('T26p',()=>{const a=planR(base({cap:[180,180,180,180,180,0,0]}),P,mkid()),b=planR(base({cap:[60,60,60,60,60,240,0]}),P,mkid());
 const sa=Object.keys(a.itens).sort().map(k=>soma(a.itens[k])),sb=Object.keys(b.itens).sort().map(k=>soma(b.itens[k]));
 ok('T26 Mudança de disponibilidade: o novo plano segue os novos limites (60 nos dias úteis, 4 h no sábado)',sb.join()==='60,60,60,60,60,240,0'&&sa.join()==='180,180,180,180,180,0,0',sb.join());});
run('T28',()=>{const r=planR(base({cap:[60,60,60,60,60,60,60],rev:dt=>dt==='2027-01-04'?300:0,revAtras:()=>true}),P,mkid());const L=Object.keys(r.itens).sort().map(k=>r.itens[k]);
 ok('T28 Revisões (5 h) maiores que o dia (1 h): nenhum dia passa de 1 h',L.every(x=>soma(x)<=60),L.map(soma).join(','));
 const rv=L.flat().filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0);ok('T28 O que não coube fica no déficit da semana (nada é apagado)',rv+(r.def.find(x=>x.t==='rev')||{min:0}).min===300,rv+' + '+JSON.stringify(r.def));
 const r2=planR(base({cap:[180,180,180,180,180,0,0],rev:dt=>dt==='2027-01-04'?300:0,revAtras:()=>false}),P,mkid());const d0=r2.itens['2027-01-04'];
 ok('T28 Com 3 h livres, revisão ocupa no máximo 40% do dia e o ciclo continua',d0.filter(x=>x.t==='rev')[0].min<=72&&d0.some(x=>x.t==='bl'),JSON.stringify(d0.map(x=>x.t+x.min)));
 const r3=planR(base({}),P,mkid());ok('T28 Sem revisão vencida não existe reserva de tempo para revisão',!Object.values(r3.itens).flat().some(x=>x.t==='rev'));});
run('T29p',()=>{const A=[{u:20,min:40},{u:20,min:40},{u:20,min:40},{u:40,min:40}];const a=ritmoR(A,P,30).v,b=ritmoR(A.slice(0,3),P,30).v;
 ok('T29 Excluir uma sessão recalcula o ritmo (0,625 → 0,5 p/min)',Math.abs(a-0.625)<1e-9&&Math.abs(b-0.5)<1e-9,a+' → '+b);});
run('T32p',()=>{const est={A:EM({aulas:[AU('a1',40,40),AU('a2',60,60)],pend:[{t:'fixp',aid:'a0',est:20,desde:'2026-12-20'}]})};const antes=JSON.stringify(est);
 const pj=projR([{id:'x',m:'A',min:120,d:'2027-01-04'}],JSON.parse(antes),P,'2027-01-04');const depois=JSON.stringify(est);
 ok('T32 (v2) A projeção roda sobre uma cópia: o estado real (aulas, páginas, pendências) é idêntico antes e depois',antes===depois,depois.slice(0,120));
 ok('T32 A projeção não contém campo de conclusão real (ok, feito, tc)',!/"ok"|"tc"|"feito"/.test(JSON.stringify(pj)),JSON.stringify(pj.x));
 const pj2=projR([{id:'x',m:'A',min:120}],{A:EM({rP:null,aulas:[AU('a1',40,40)]})},P,'2027-01-04');ok('T32/T10 Sem ritmo, a quantidade de páginas fica em aberto e não há transição de aula',pj2.x.length===1&&pj2.x[0].pg===null);});
run('T09p',()=>{const pj=projR([{id:'x',m:'A',min:160}],{A:EM({aulas:[AU('a1',20,40,{leiN:5,leiW:500}),AU('a2',100,100)]})},P,'2027-01-04');const s=pj.x.map(x=>x.t+(x.aid||'')).join(',');
 ok('T09 Aula termina dentro do bloco: fixação, lei e depois a próxima aula, no mesmo bloco',s==='teoa1,fixa1,leia1,teoa2',s+' '+JSON.stringify(pj.x));
 const E=EM({aulas:[AU('a1',40,40,{cad:false}),AU('a2',100,100)]});const S1=seqBloco(E,95,P,'2027-01-04').seq;
 ok('T09 (v2) Sobram 15 min depois de concluir a aula: a aula seguinte NÃO aparece como executável',!S1.some(x=>x.aid==='a2'&&x.cabe)&&S1.filter(x=>x.cabe).length===1,JSON.stringify(S1));
 const E2=EM({aulas:[AU('a1',40,40,{cad:false}),AU('a2',100,100)]});const S2=seqBloco(E2,105,P,'2027-01-04').seq;
 ok('T09 (v2) Sobrando 25 min, a aula seguinte começa (12 p.) e o restante dela continua para o próximo bloco',S2.some(x=>x.aid==='a2'&&x.cabe&&x.pg===12)&&E2.aulas[0].id==='a2'&&E2.aulas[0].rest===88,JSON.stringify({S2,rest:E2.aulas[0]}));
 const pj3=projR([{id:'x',m:'A',min:120},{id:'y',m:'A',min:120}],{A:EM({aulas:[AU('a1',100,100,{cad:false}),AU('a2',100,100,{cad:false})]})},P,'2027-01-04');
 ok('T09 Blocos seguidos da mesma matéria mostram aulas/trechos diferentes (não a mesma aula em todos)',pj3.x[0].aid==='a1'&&pj3.y.some(z=>z.aid==='a2'),JSON.stringify(pj3));});
run('T38',()=>{const C=[{m:'mat-x9',h:1},{m:'mat-y7',h:0.5}];const r=planR(base({ciclo:C,cap:[60,60,60,0,0,0,0]}),P,mkid());const L=Object.values(r.itens).flat();
 ok('T38 Catálogo fictício (matérias sem nome conhecido): o núcleo funciona só com ids',L.length>0&&L.every(x=>['mat-x9','mat-y7'].includes(x.m))&&soma(L)===180,JSON.stringify(L.map(x=>x.m+x.min)));
 const pj=projR([{id:'b',m:'mat-x9',min:60}],{'mat-x9':EM({rP:1,aulas:[AU('zz-1',30,30,{cad:false}),AU('zz-2',50,50,{cad:false})]})},P,'2027-01-04');ok('T38 Projeção com aulas fictícias',pj.b.map(x=>x.aid).join()==='zz-1,zz-2',JSON.stringify(pj.b));
 const aj=ajusteCicloR([{m:'q1',h:1,cob:0.1,naoEst:0.9,dif:0,pend:0,dias:null},{m:'q2',h:1,cob:0.9,naoEst:0,dif:0,pend:0,dias:1}],P,{dias:30,ses:40});ok('T38 Ajuste do ciclo também só com ids fictícios',aj.q1.f>1&&aj.q2.f<1,JSON.stringify(aj));});
run('T39',()=>{const C=[{m:'A',h:3},{m:'B',h:0.5},{m:'C',h:0.5},{m:'D',h:3},{m:'E',h:0.5}];let pos=0,par=0,ini='2027-01-04';const dias={};
 for(let w=0;w<4;w++){const r=planR(base({ini,from:ini,ciclo:C,cap:[45,45,45,45,45,0,0],pos,parcial:par}),P,mkid());Object.entries(r.itens).forEach(([d,L])=>L.forEach(x=>{if(x.m)(dias[x.m]=dias[x.m]||[]).push(d)}));pos=r.end.pos;par=r.end.parcial;ini=add3(ini,7)}
 ok('T39 Mesmo com blocos desiguais e só 45 min em dias úteis, todas as matérias aparecem em 4 semanas',Object.keys(dias).length===5,Object.keys(dias).join());
 let maxGap=0;Object.values(dias).forEach(L=>{const u=[...new Set(L)].sort();for(let i=1;i<u.length;i++)maxGap=Math.max(maxGap,dif3(u[i],u[i-1]))});
 const tot=C.reduce((s,x)=>s+x.h*60,0),lim=Math.ceil(tot/45/5)*7+7;ok('T39 (v2) Tempo máximo sem contato fica dentro de uma volta do ciclo (limite pela soma das horas e pela disponibilidade)',maxGap<=lim,`maior intervalo ${maxGap} dias, limite ${lim}`);
 const st=[{m:'A',h:2,cob:0.5,naoEst:0.4,dif:0,pend:0,dias:2},{m:'B',h:2,cob:0.5,naoEst:0.4,dif:3,pend:0,dias:2},{m:'C',h:2,cob:0.5,naoEst:0.4,dif:0,pend:0,dias:null}];
 const aj=ajusteCicloR(st,P,{dias:30,ses:40});const T0=st.reduce((s,x)=>s+x.h,0),T1=st.reduce((s,x)=>s+x.h*aj[x.m].f,0);
 ok('T39 (v2) Dificuldade persistente (3 aulas críticas) aumenta B de forma moderada (até +15%)',aj.B.f>1&&aj.B.f<=1.15&&aj.B.raz.some(r=>/dificuldade/.test(r)),JSON.stringify(aj.B));
 ok('T39 (v2) Matéria do ciclo nunca estudada ganha prioridade e a razão aparece',aj.C.f>aj.A.f&&aj.C.raz.includes('nunca estudada'),JSON.stringify(aj.C));
 ok('T39 (v2) O total de horas do ciclo não muda com o ajuste (só a distribuição)',Math.abs(T0-T1)<0.02,T0+' → '+T1.toFixed(3));});
run('T40',()=>{const I=base({rev:dt=>dt==='2027-01-05'?40:0,revAtras:()=>false,ev:{5:[{t:'sim',min:240}]}});const a=JSON.stringify(planR(I,P,mkid())),b=JSON.stringify(planR(I,P,mkid()));
 ok('T40 Determinismo: mesmas entradas e mesma data, mesmo plano (inclusive ids)',a===b);
 const d1=JSON.stringify(domR([Q(15,6,'2027-01-04'),Q(15,7,'2027-01-06')],P,{tc:true})),d2=JSON.stringify(domR([Q(15,7,'2027-01-06'),Q(15,6,'2027-01-04')],P,{tc:true}));ok('T40 O desempenho não depende da ordem dos registros',d1===d2);
 const r1=JSON.stringify(ritmoR([{u:20,min:40},{u:30,min:50},{u:25,min:45}],P,30)),r2=JSON.stringify(ritmoR([{u:25,min:45},{u:20,min:40},{u:30,min:50}],P,30));ok('T40 O ritmo não depende da ordem das sessões',r1===r2);
 const p1=planR(base({from:'2027-01-06',pos:2,parcial:20}),P,mkid()),p2=planR(base({from:'2027-01-06',pos:2,parcial:20}),P,mkid());
 ok('T40 (v2) Replanejamento repetido com o mesmo estado: plano idêntico (sem acumular nem deslocar)',semId(p1)===semId(p2));
 const E1=EM({aulas:[AU('a1',30,60),AU('a2',60,60)],pend:[{t:'fixp',aid:'z',est:20,desde:'2026-12-01'},{t:'fixp',aid:'y',est:20,desde:'2026-12-10'}]}),E2=EM({aulas:[AU('a1',30,60),AU('a2',60,60)],pend:[{t:'fixp',aid:'y',est:20,desde:'2026-12-10'},{t:'fixp',aid:'z',est:20,desde:'2026-12-01'}]});
 ok('T40 (v2) A decisão do bloco não depende da ordem das pendências',semId(seqBloco(E1,120,P,'2027-01-04').seq)===semId(seqBloco(E2,120,P,'2027-01-04').seq));});
run('T02ev',()=>{const r=planR(base({cap:[60,60,60,60,60,120,0],ev:{5:[{t:'sim',min:240}]}}),P,mkid());
 ok('T02 Simulado de 4 h num sábado de 2 h não é encaixado acima do limite: fica no déficit',!Object.values(r.itens).flat().some(x=>x.t==='sim')&&r.def.some(x=>x.t==='sim'&&x.nao),JSON.stringify(r.def));});

/* T37 simulação básica de 30 dias (preservada, agora com invariantes independentes). Modelo simplificado: ritmos
   fixos e revisões de 20 min em +1, +7 e +30 da conclusão da aula. A simulação integrada (sim3int.js) usa o app. */
run('T37',()=>{const C=[{m:'A',h:2},{m:'B',h:1.5},{m:'C',h:1},{m:'D',h:2},{m:'E',h:1}];
 const R0={A:0.5,B:0.4,C:0.6,D:0.3,E:0.5};const aulas={};C.forEach(c=>aulas[c.m]=Array.from({length:8},(_,i)=>({id:c.m+i,tot:c.m==='B'?300:60,lidas:0,ini:null,fim:null})));
 let pos=0,par=0;const cap0=[180,180,180,180,180,240,0],cap1=[120,120,120,120,120,240,60];const revs=[];const hist=[];const err=[];let feitoTot=0,extraTot=0,defMax=0;const minMat={};const log=[];
 const D='2027-01-04';const falta=new Set([2,3,17]);
 for(let d=0;d<30;d++){const dt=add3(D,d),wd=(new Date(dt+'T12:00:00Z').getUTCDay()+6)%7,ini=add3(dt,-wd);const cap=d<14?cap0:cap1;
  const rev=x=>{let m=0;revs.forEach(r=>{if(!r.done&&r.due<=x&&!r.pl){r.pl=x;m+=r.min}});return m};
  const r=planR({ini,from:dt,cap,usado:{},ev:{},ciclo:C,pos,parcial:par,rev,revAtras:x=>revs.some(r=>!r.done&&r.due<x)},P,mkid());
  revs.forEach(r=>delete r.pl);
  const hoje=r.itens[dt]||[];const tot=soma(hoje);if(tot>cap[wd])err.push(dt+' plano '+tot+'>'+cap[wd]);
  Object.entries(r.itens).forEach(([k,L])=>{const w=(new Date(k+'T12:00:00Z').getUTCDay()+6)%7;if(soma(L)>cap[w])err.push(k+' futuro '+soma(L))});
  defMax=Math.max(defMax,(r.def.find(x=>x.t==='rev')||{min:0}).min);
  if(falta.has(d)){hist.push({dt,plan:tot,feito:0});continue}
  const frac=d===8?0.5:1;let feito=0;
  for(const x of hoje){const min=Math.floor(x.min*frac);if(!min)continue;
   if(x.t==='rev'){let m=min;revs.filter(r=>!r.done&&r.due<=dt).sort((a,b)=>a.due.localeCompare(b.due)).forEach(r=>{if(m>=r.min){r.done=dt;m-=r.min}})}
   if(x.t==='bl'){const L=aulas[x.m];let left=min;minMat[x.m]=(minMat[x.m]||0)+min;
    while(left>0){const a=L.find(a=>a.lidas<a.tot);if(!a)break;const pg=Math.min(a.tot-a.lidas,Math.floor(left*R0[x.m]));if(pg<=0)break;if(!a.ini)a.ini=dt;a.lidas+=pg;left-=pg/R0[x.m];log.push({dt,aid:a.id,pg});
     if(a.lidas>=a.tot){a.fim=dt;[1,7,30].forEach(n=>revs.push({a:a.id,due:add3(dt,n),min:20}))}}
    par+=min;if(par>=C[pos].h*60-0.5){pos=(pos+1)%C.length;par=0}}
   feito+=min}
  if(d===10){extraTot+=60;const a=aulas.E.find(a=>a.lidas<a.tot);const pg=Math.min(a.tot-a.lidas,20);a.lidas+=pg;log.push({dt,aid:a.id,pg,extra:1})}
  feitoTot+=feito;hist.push({dt,plan:tot,feito})}
 ok('T37 30 dias: nenhum dia (hoje nem futuro) foi planejado acima da disponibilidade',!err.length,err.slice(0,4).join('; '));
 const dF=hist.findIndex(x=>x.dt===add3(D,4));ok('T37 Depois de 2 faltas seguidas, o dia seguinte não recebe a carga acumulada',hist[dF].plan<=cap0[4],JSON.stringify(hist.slice(1,6)));
 const pgLog=log.reduce((s,x)=>s+x.pg,0),pgEst=Object.values(aulas).flat().reduce((s,a)=>s+a.lidas,0);
 ok('T37 (v2) Progresso só com estudo registrado: páginas no estado = soma do registro de execução; nada em dia de falta',pgLog===pgEst&&!log.some(x=>falta.has(dif3(x.dt,D))),pgLog+' = '+pgEst);
 const B0=aulas.B[0],B1=aulas.B[1];ok('T37 (v2) Aula longa: B0 só termina com as 300 p. lidas, e B1 só começa depois disso',(B0.lidas<300?!B0.fim&&!B1.ini:!!B0.fim&&(!B1.ini||B1.ini>=B0.fim)),JSON.stringify({B0,B1}));
 const vencidas=revs.filter(r=>!r.done&&r.due<=add3(D,29)).length,futuras=revs.filter(r=>!r.done&&r.due>add3(D,29)).length,feitas=revs.filter(r=>r.done).length;
 ok('T37 (v2) Reconciliação das revisões: geradas = feitas + vencidas pendentes + futuras (todas com estado conhecido)',revs.length===feitas+vencidas+futuras,`geradas ${revs.length} = feitas ${feitas} + vencidas ${vencidas} + futuras ${futuras}`);
 const totExec=Object.values(minMat).reduce((s,x)=>s+x,0),share=C.map(c=>({m:c.m,esp:c.h/C.reduce((s,x)=>s+x.h,0),real:(minMat[c.m]||0)/totExec}));
 ok('T37 (v2) Distribuição real das horas segue o ciclo (cada matéria a no máximo 8 pontos da sua parte)',share.every(x=>Math.abs(x.esp-x.real)<=0.08),share.map(x=>x.m+':'+Math.round(x.esp*100)+'/'+Math.round(x.real*100)).join(' '));
 fs.writeFileSync('/tmp/e21/sim30.json',JSON.stringify({modelo:'básico (simplificado)',hist,planTot:hist.reduce((s,x)=>s+x.plan,0),feitoTot,extraTot,aulas:Object.fromEntries(Object.entries(aulas).map(([m,L])=>[m,L.filter(a=>a.lidas).map(a=>a.id+':'+a.lidas+'/'+a.tot)])),revs:{geradas:revs.length,feitas,vencidasPendentes:vencidas,futuras},defMax,minPorMateria:minMat},null,1));});

/* ---------------- novas verificações (item 13 da auditoria; as do app estão em suite3.js) ---------------- */
run('N01',()=>{const r=planR(base({cap:[20,20,20,20,20,0,0]}),P,mkid());const d=Object.keys(r.itens).sort().slice(0,5).map(k=>r.itens[k]);
 ok('N01 Semana com 20 min diários: cada dia útil recebe 20 min de continuidade breve (antes: zero)',d.every(L=>soma(L)===20&&L[0].t==='bl'&&L[0].curto),d.map(L=>L.map(x=>x.m+x.min+(x.curto?'c':''))).join(' '));
 ok('N01 O bloco de 2 h atravessa os dias curtos sem ser dado como concluído antes',d.every(L=>L[0].m==='A'&&!L[0].ult));});
run('N02',()=>{const r=planR(base({cap:[10,10,10,10,10,0,0]}),P,mkid());const d=r.itens['2027-01-04'];
 ok('N02 Dia com 10 min úteis: 10 min de atividade planejada',soma(d)===10,JSON.stringify(d));
 const E=EM({aulas:[AU('a1',100,100)]});const S=seqBloco(E,10,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('N02 Com 10 min, a missão é uma continuidade breve da leitura (5 p. a 0,5 p/min), sem concluir nada',S.length===1&&S[0].t==='pdf'&&S[0].pg===5&&!S[0].fim,JSON.stringify(S));
 const r5=planR(base({cap:[5,5,5,5,5,0,0]}),P,mkid());ok('N02 Com 5 min (abaixo do mínimo útil de 10), nada é planejado',Object.values(r5.itens).every(L=>!L.length));});
run('N05',()=>{const r=planR(base({from:'2027-01-06',cap:[180,180,180,180,180,180,0],semRest:200}),P,mkid());const tot=Object.values(r.itens).reduce((s,L)=>s+soma(L),0);
 ok('N05 Orçamento semanal depois de mudança no meio da semana: com 200 min de saldo, o resto da semana soma no máximo 200',tot<=200&&tot>=190,tot);});
run('N06',()=>{const st=[{m:'A',h:2,cob:0.5,naoEst:0.3,dif:0,pend:0,dias:3},{m:'B',h:2,cob:0.5,naoEst:0.3,dif:3,pend:0,dias:3}];
 const a1=ajusteCicloR(st,P,{dias:30,ses:40});ok('N06 Dificuldade persistente muda a prioridade de forma moderada (B ganha, A perde, ambos dentro de ±15%)',a1.B.f>1&&a1.A.f<1&&a1.B.f<=1.15&&a1.A.f>=0.85,JSON.stringify(a1));
 const a0=ajusteCicloR(st,P,{dias:5,ses:4});ok('N06 Com histórico curto (5 dias), não há ajuste',a0.A.f===1&&a0.B.f===1,JSON.stringify(a0));});
run('N07',()=>{const d=domR([Q(1,0,'2027-01-04')],P,{tc:true});const st=[{m:'A',h:2,cob:0.5,naoEst:0.3,dif:d.cls==='crit'?1:0,pend:0,dias:3},{m:'B',h:2,cob:0.5,naoEst:0.3,dif:0,pend:0,dias:3}];
 const aj=ajusteCicloR(st,P,{dias:30,ses:40});ok('N07 Uma questão errada (0/1) não é dificuldade confirmada e não altera o ciclo',d.cls==='insuf'&&aj.A.f===1&&aj.B.f===1,JSON.stringify({cls:d.cls,aj}));});
run('N08',()=>{const aj=ajusteCicloR([{m:'A',h:2,cob:0.5,naoEst:0.3,dif:0,pend:0,dias:2},{m:'N',h:2,cob:0,naoEst:1,dif:0,pend:0,dias:null}],P,{dias:30,ses:40});
 ok('N08 Matéria relevante nunca estudada: sinalizada e com prioridade maior, dentro do limite',aj.N.f>1&&aj.N.f<=1.15&&aj.N.raz.includes('nunca estudada'),JSON.stringify(aj.N));});
run('N10',()=>{const E=EM({aulas:[AU('a3',100,100,{cad:false})],pend:[{t:'fixp',aid:'nova',est:20,desde:'2027-01-02'},{t:'fixp',aid:'velha',est:20,desde:'2026-12-01'},{t:'fixp',aid:'media',est:20,desde:'2026-12-20'}]});
 const S=seqBloco(E,120,P,'2027-01-04').seq;const i=id=>S.findIndex(x=>x.aid===id&&x.cabe);
 ok('N10 Fixações antigas não são esquecidas: a mais antiga vem primeiro, como principal',S[0].aid==='velha'&&S[0].papel==='principal'&&i('media')>0&&i('media')<i('a3'),S.map(x=>x.t+':'+x.aid+':'+x.papel).join(' '));
 ok('N10 Sem parar o edital: a teoria continua no mesmo bloco (pendências antigas usam no máximo 50%)',S.some(x=>x.t==='pdf'&&x.cabe&&x.est>=60),S.map(x=>x.t+x.est).join(' '));
 const E2=EM({aulas:[AU('a3',100,100,{cad:false})],pend:[{t:'fixp',aid:'nova',est:20,desde:'2027-01-02'}]});const S2=seqBloco(E2,60,P,'2027-01-04').seq;
 /* (correções finais, mudança de expectativa documentada) antes: “pendência recente não passa na frente da teoria”. A auditoria
    final pediu que a fixação não seja adiada: a fixação de uma aula já concluída vem antes de COMEÇAR a aula nova, limitada a
    50% do bloco, e a teoria continua no mesmo bloco. Com aula em andamento, a continuidade da leitura segue primeiro (F23). */
 ok('N10 (final) Pendência recente de aula concluída vem antes de começar a aula nova, sem parar o edital (a teoria ocupa o resto do bloco)',S2[0].t==='q'&&S2[0].aid==='nova'&&S2.some(x=>x.t==='pdf'&&x.cabe&&x.est>=30),S2.map(x=>x.t+':'+x.aid+':'+x.est).join(' '));});
run('N11',()=>{const E=EM({aulas:[AU('a1',30,60,{cad:false,leiN:8,leiW:1600}),AU('a2',60,60,{cad:false})]});const S1=seqBloco(E,65,P,'2027-01-04').seq;
 ok('N11 Aula concluída sem tempo para a lei: a lei não some, fica pendente',!S1.some(x=>x.t==='lei'&&x.cabe)&&E.pend.some(x=>x.t==='leip'&&x.aid==='a1'),JSON.stringify(E.pend));
 const S2=seqBloco(E,120,P,'2027-01-11').seq;ok('N11 No bloco seguinte (7 dias depois), a lei pendente entra como principal antes da teoria',S2[0].t==='lei'&&S2[0].aid==='a1'&&S2[0].papel==='principal',S2.map(x=>x.t+':'+x.aid+':'+x.papel).join(' '));});
run('N13',()=>{const a=AU('a',0,100);const e1=fixEst3(a,EM({rQ:2,fixQ:20}),P),e2=fixEst3(a,EM({rQ:4,fixQ:20}),P),e3=fixEst3(a,EM({rQ:null,fixQ:null,rP:0.5}),P);
 ok('N13 Ritmo de questões muda a estimativa da fixação (2 min/q → 40 min; 4 min/q → 80 min)',e1===40&&e2===80,e1+' / '+e2);
 ok('N13 Sem ritmo de questões: estimativa inicial de 25% do tempo de leitura (100 p. a 0,5 p/min → 50 min)',e3===50,e3);});
run('N14',()=>{const a={leiN:10,leiW:2000},b={leiN:10,leiW:500};const x1=leiEst3(a,EM({rL:null}),P),x2=leiEst3(b,EM({rL:null}),P),x3=leiEst3(a,EM({rL:200}),P);
 ok('N14 Mesmo número de dispositivos, textos de tamanhos diferentes: esforços diferentes (20 x 10 min)',x1===20&&x2===10,x1+' / '+x2);
 ok('N14 Ritmo próprio de lei (200 palavras/min) reduz a estimativa (20 → 10 min)',x3===10,x3);
 ok('N14 Dispositivos sem texto conhecido: estimativa conservadora de 3 min cada',leiEst3({leiN:4,leiW:0},EM(),P)===12);});
run('N15',()=>{const qs=[Q(20,19,'2027-01-04'),Q(20,19,'2027-01-05'),Q(12,12,'2027-01-15','rev')];const d=domR(qs,P,{cob:0.3,tc:false});
 ok('N15 Aula 30% estudada com 95% de acerto e retenção: “bom no trecho estudado”, não consolidado, confiança não é alta',d.cls==='bom'&&d.bomTrecho&&!d.consol&&d.conf!=='alta'&&d.esc==='parcial',JSON.stringify(d));});
run('N16',()=>{const d=domR([Q(100,80,'2027-01-04'),Q(100,79,'2027-01-05')],P,{tc:true});
 ok('N16 159/200 = 79,5%: “em desenvolvimento”, não “bom” (o arredondamento é só para exibir)',d.cls==='dev'&&d.pe===79.5&&d.p===80,JSON.stringify({cls:d.cls,pe:d.pe,p:d.p}));
 const v=prevR([Q(100,80,'2027-01-04','diag'),Q(100,79,'2027-01-05','diag')],P,null);ok('N16 No conhecimento prévio também: 79,5% não valida',v.st==='insuf',JSON.stringify(v));
 const inv=domR([Q(10,12,'2027-01-04'),Q(-3,0,'2027-01-04'),Q(10,5,'04/01/2027'),Q(10.5,5,'2027-01-04'),Q(10,5,'2027-01-04')],P,{tc:true});
 ok('N16 Entradas inválidas (acertos > questões, negativas, data fora do formato, fracionárias) são descartadas e contadas',inv.q===10&&inv.inv===4,JSON.stringify({q:inv.q,inv:inv.inv}));});
run('N17',()=>{const qs=[Q(20,18,'2027-01-04','fix',{min:40}),Q(20,18,'2027-01-04','fix',{min:40}),Q(20,18,'2027-01-05'),Q(20,18,'2027-01-12','rev')];const d=domR(qs,P,{tc:true});
 ok('N17 Registros idênticos no mesmo dia: possível repetição, confiança não chega a alta',d.dup===1&&d.conf!=='alta',JSON.stringify({dup:d.dup,conf:d.conf}));});
run('N18',()=>{const v=prevR([Q(20,18,'2027-01-10','diag',{ts:200}),Q(20,18,'2027-01-11','diag',{ts:300})],P,100);
 ok('N18 Diagnóstico registrado depois da teoria não vale como conhecimento prévio',v&&v.st==='depois'&&v.depois===2,JSON.stringify(v));
 const v2=prevR([Q(20,18,'2027-01-01','diag',{ts:50}),Q(20,18,'2027-01-02','diag',{ts:60})],P,100);ok('N18 Diagnóstico anterior à teoria continua valendo',v2.st==='valid');});
run('N19',()=>{const r=planR(base({cap:[30,30,30,30,30,30,30],rev:dt=>dt==='2027-01-04'?300:0,revAtras:()=>true}),P,mkid());const L=Object.keys(r.itens).sort().map(k=>r.itens[k]);
 ok('N19 Revisões acumuladas em dias curtos (30 min): nenhum dia passa de 30 min',L.every(x=>soma(x)<=30),L.map(soma).join(','));
 let seq=0,maxSeq=0;L.forEach(x=>{seq=x.some(y=>y.t==='bl'&&y.min>=10)?0:seq+1;maxSeq=Math.max(maxSeq,seq)});
 ok('N19 Proteção contra estagnação: nunca mais de 1 dia seguido só de revisão; o edital avança pelo menos dia sim, dia não',maxSeq<=P.estagDias&&L.filter(x=>x.some(y=>y.t==='bl')).length>=3,'maior sequência sem avanço: '+maxSeq+' | '+L.map(x=>x.map(y=>y.t+y.min).join('+')).join(' | '));
 const rv=L.flat().filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0);ok('N19 A revisão que não coube continua no déficit (sem revisão fictícia, sem apagar)',rv+(r.def.find(x=>x.t==='rev')||{min:0}).min===300,rv+' + déficit '+JSON.stringify(r.def));
 const r2=planR(base({cap:[30,30,30,30,30,30,30],rev:dt=>dt==='2027-01-04'?300:0,revAtras:()=>true,semAvanco:3}),P,mkid());ok('N19 Vindo de dias sem avanço, já o primeiro dia guarda tempo para o edital',r2.itens['2027-01-04'].some(y=>y.t==='bl'),JSON.stringify(r2.itens['2027-01-04']));});
run('N21',()=>{const w=[];let pos=0,par=0;for(let k=0;k<3;k++){const ini=add3('2027-01-04',7*k);const r=planR(base({ini,from:ini,cap:[180,180,180,180,180,180,0],ev:{5:[{t:'sim',min:270}]},pos,parcial:par}),P,mkid());pos=r.end.pos;par=r.end.parcial;w.push({r,ini})}
 ok('N21 Simulado (4h30) incompatível 3 semanas seguidas: marcado como incompatível toda semana, nunca encaixado acima do limite',w.every(({r})=>r.def.some(x=>x.t==='sim'&&x.inc)&&!Object.values(r.itens).flat().some(x=>x.t==='sim')),w.map(({r})=>JSON.stringify(r.def)).join(' '));
 ok('N21 Alternativa compatível: treino parcial de questões (90 min no sábado), identificado como treino e não como simulado',w.every(({r,ini})=>(r.itens[add3(ini,5)]||[]).some(x=>x.t==='simp'&&x.min===90)),JSON.stringify(w[0].r.itens[add3(w[0].ini,5)]));
 const ok2=planR(base({cap:[180,180,180,180,180,300,0],ev:{5:[{t:'sim',min:270}]}}),P,mkid());ok('N21 Com um dia de 5 h, o simulado integral entra',ok2.itens['2027-01-09'].some(x=>x.t==='sim'));});
run('N21b',()=>{const r=planR(base({cap:[180,180,180,180,180,120,0],ev:{6:[{t:'red',min:60}]}}),P,mkid());const L=Object.entries(r.itens).flatMap(([d,L])=>L.filter(x=>x.t==='red').map(x=>({d,...x})));
 ok('N21b Redação marcada para um dia sem disponibilidade (domingo): vai para o dia mais próximo com tempo (sábado), sem déficit',L.length===1&&L[0].d==='2027-01-09'&&L[0].orig===6&&!r.def.length,JSON.stringify({L,def:r.def}));
 const r2=planR(base({from:'2027-01-09',cap:[180,180,180,180,180,30,0],ev:{6:[{t:'red',min:60}]}}),P,mkid());ok('N21b Sem nenhum dia possível na semana: fica no déficit, sem passar do disponível',r2.def.some(x=>x.t==='red'&&x.nao)&&Object.values(r2.itens).every(L=>soma(L)<=30),JSON.stringify(r2.def));});
run('N25',()=>{const r=planR(base({pos:0,parcial:111,cap:[120,120,120,120,120,0,0]}),P,mkid());const d0=r.itens['2027-01-04'];
 ok('N25 (achado da simulação) Sobra de 9 min de um bloco: vira um item de 10 min executável que encerra o bloco, e o ciclo segue',d0[0].m==='A'&&d0[0].min===10&&d0[0].ult&&d0[1].m==='B',JSON.stringify(d0));
 const S=seqBloco(EM({aulas:[AU('a9',50,50)]}),10,P,'2027-01-04').seq.filter(x=>x.cabe);ok('N25 Com 10 min, a missão tem uma etapa executável (não fica vazia)',S.length===1&&S[0].est===10,JSON.stringify(S));});
run('N22',()=>{const a=planR(base({taf:{min:120,dias:[0,2,4],comp:false}}),P,mkid()),b=planR(base({taf:{min:120,dias:[0,2,4],comp:true}}),P,mkid());
 const est=r=>Object.values(r.itens).flat().filter(x=>x.t!=='taf').reduce((s,x)=>s+x.min,0),taf=r=>Object.values(r.itens).flat().filter(x=>x.t==='taf').reduce((s,x)=>s+x.min,0);
 ok('N22 TAF com orçamento próprio: 2 h de TAF não tiram tempo do estudo (estudo continua 15 h)',est(a)===900&&taf(a)===120,est(a)+' + TAF '+taf(a));
 ok('N22 TAF dentro das horas de estudo: o estudo diminui o mesmo tanto e o total respeita a disponibilidade',est(b)===780&&taf(b)===120,est(b)+' + TAF '+taf(b));});
run('N12p',()=>{const mk=()=>EM({aulas:[AU('a1',30,60,{leiN:3,leiW:300}),AU('a2',60,60)],pend:[{t:'fixp',aid:'z',est:20,desde:'2026-12-01'},{t:'rev',aid:'a0',est:15,desde:'2027-01-03'}]});
 const ms=seqBloco(mk(),120,P,'2027-01-04').seq.filter(x=>x.cabe&&!x.fora).map(x=>(x.t==='pdf'?'teo':x.t==='q'?'fix':x.t)+':'+x.aid);
 const pj=projR([{id:'b',m:'M',min:120,d:'2027-01-04'}],{M:mk()},P,'2027-01-04').b.map(x=>x.t+':'+x.aid);
 ok('N12 Missão e projeção do mesmo bloco: mesma sequência executável',JSON.stringify(ms)===JSON.stringify(pj),JSON.stringify({ms,pj}));
 const S=seqBloco(mk(),120,P,'2027-01-04').seq;const tc=S.filter(x=>x.cabe).reduce((s,x)=>s+x.est,0);
 ok('N12 O que é executável cabe no tempo disponível; o que não cabe aparece como opcional',tc<=120&&S.filter(x=>!x.cabe).every(x=>x.papel==='opcional'),tc+' min; '+S.map(x=>x.t+':'+x.papel+':'+x.cabe).join(' '));});
/* ---------------- correções finais (auditoria): testes metodológicos e operacionais ----------------
   Cada teste mostra a condição inicial (no nome), o comportamento esperado e o resultado observado (detalhe). */
const {cicloAjR,dataOk3}=K;
run('F01',()=>{/* PDF longo: 300 p., 30 p/h (0,5 p/min), bloco de 120 min, aula com caderno */
 const E=EM({rP:0.5,rQ:null,fixQ:null,aulas:[AU('a1',300,300)]});const L=[];
 for(let k=0;k<6&&E.aulas.length;k++){L.push(seqBloco(E,120,P,add3('2027-01-04',k)).seq.filter(x=>x.cabe))}
 const fx=L.map(S=>S.filter(x=>x.why==='fix-trecho').reduce((s,x)=>s+x.est,0)),rd=L.map(S=>S.filter(x=>x.t==='pdf').reduce((s,x)=>s+x.est,0));
 ok('F01 PDF de 300 p. a 30 p/h em blocos de 120 min: todo bloco em que a aula não termina tem questões do trecho estudado (não vira só teoria)',L.slice(0,4).every(S=>S.some(x=>x.why==='fix-trecho'&&x.nq>0)),'fixação por bloco: '+fx.join(',')+' | leitura: '+rd.join(','));
 ok('F01 A leitura continua sendo a maior parte do bloco (mín. 55%) e as questões ficam em até 30%',L.slice(0,4).every((S,i)=>rd[i]>=66&&fx[i]<=36),rd.join(',')+' / '+fx.join(','));
 ok('F01 As questões são do trecho já estudado (marcadas como trecho, com número estimado pela referência inicial de 3 min/q, sem ritmo próprio)',L[0].filter(x=>x.why==='fix-trecho').every(x=>x.trecho&&x.nq===Math.round(x.est/3)),JSON.stringify(L[0]));});
run('F02',()=>{/* (ajuste de redação do teste: a lei do trecho é proporcional ao trecho lido; com 30 min de lei para 300 p., o 1º bloco
   (60 p.) daria 6 min, abaixo da atividade mínima de 10 min, e a lei entra a partir do 2º bloco) */
 const E=EM({rP:0.5,aulas:[AU('a1',300,300,{leiN:12,leiW:3000})]});const L=[];for(let k=0;k<6&&E.aulas.length;k++)L.push(seqBloco(E,120,P,add3('2027-01-04',k)).seq.filter(x=>x.cabe));
 const ant=L.slice(0,-1).flat().filter(x=>x.why==='lei-trecho'),pos=L[L.length-1].filter(x=>x.t==='lei'&&!x.trecho),tot=ant.concat(pos).reduce((s,x)=>s+x.est,0)+E.pend.filter(x=>x.t==='leip').reduce((s,x)=>s+x.est,0);
 ok('F02 Aula com lei confirmada (12 dispositivos, ~30 min), aquisição parcial: a lei do trecho entra durante a leitura, antes de a aula terminar, como complementar e em até 15% do bloco',ant.length>=1&&ant.every(x=>x.papel==='complementar'&&x.est<=18),L.map((S,i)=>'bloco'+(i+1)+': '+S.map(x=>x.why+':'+x.est).join(' ')).join(' | '));
 ok('F02 Lei feita no trecho + lei depois da conclusão = estimativa da aula (30 min), sem repetir nem perder',tot===30,'total '+tot);
 const E2=EM({rP:0.5,aulas:[AU('a1',300,300)]});const S2=seqBloco(E2,120,P,'2027-01-04').seq;ok('F02 Sem lei confirmada na aula: nenhuma etapa de lei',!S2.some(x=>x.t==='lei'),S2.map(x=>x.why).join(' '));});
run('F03',()=>{const E=EM({rP:0.5,aulas:[AU('a1',300,300)]});const S=seqBloco(E,20,P,'2027-01-04').seq;
 ok('F03 Sessão curta (20 min): não força questões depois de cada pequena sessão, só leitura',S.length===1&&S[0].t==='pdf',S.map(x=>x.t+x.est).join(' '));
 const E2=EM({rP:0.5,aulas:[AU('a1',300,300,{semFix:0})]});seqBloco(E2,60,P,'2027-01-04');const S2=seqBloco(E2,60,P,'2027-01-05').seq;
 ok('F03 Fixação intermediária só depois de ~40 páginas sem fixação: 1º bloco de 60 min (30 p.) só lê; o 2º (60 p. acumuladas) já fixa',S2.some(x=>x.why==='fix-trecho'),S2.map(x=>x.why+':'+x.est).join(' '));});
run('F04',()=>{const E=EM({rQ:2,fixQ:40,aulas:[AU('a1',300,300)]});let S=null;for(let k=0;k<3&&!S;k++)S=seqBloco(E,120,P,add3('2027-01-04',k)).seq.find(x=>x.why==='fix-trecho');
 ok('F04 Número de questões pelo ritmo individual (2 min/q): questões do trecho = tempo de fixação / 2',S&&S.nq===Math.round(S.est/2),JSON.stringify(S));});
const D=(d)=>'2027-'+d;const QT=(q,ac,data,fin)=>({q,ac,data,fin,tcAt:true});
run('F05',()=>{const qs=[QT(100,100,D('01-10'),'fix'),QT(100,100,D('01-11'),'fix'),QT(100,100,D('01-25'),'rev'),QT(20,0,D('03-01'),'rev')];const d=domR(qs,P,{tc:true});
 ok('F05 100/100, 100/100, 100/100 (revisão) e 0/20 (revisão em 01/03): queda recente detectada e o conteúdo deixa de estar consolidado',d.queda&&!d.consol&&d.conf!=='alta',JSON.stringify({p:d.p,rec:d.rec,ret:d.ret,queda:d.queda,consol:d.consol,conf:d.conf}));
 ok('F05 O acumulado continua visível (94%) separado do recente (0%) e da retenção atual',d.p===94&&d.rec.pe===0&&d.ret.atual.pe===0,JSON.stringify({p:d.p,rec:d.rec,atual:d.ret.atual}));});
run('F06',()=>{const qs=[QT(100,100,D('01-10'),'fix'),QT(100,100,D('01-11'),'fix'),QT(100,100,D('01-25'),'rev'),QT(1,0,D('03-01'),'rev')];const d=domR(qs,P,{tc:true});
 ok('F06 Uma questão errada depois de histórico consistente: não derruba o domínio (sem queda, continua consolidado)',!d.queda&&d.consol,JSON.stringify({rec:d.rec,queda:d.queda,consol:d.consol}));
 const qs2=[QT(100,100,D('01-10'),'fix'),QT(100,100,D('01-11'),'fix'),QT(100,100,D('01-25'),'rev'),QT(8,0,D('03-01'),'rev')];const d2=domR(qs2,P,{tc:true});
 ok('F06 Poucas questões erradas (8, abaixo da amostra de 10): a janela recente inclui o histórico e não há queda conclusiva',!d2.queda,JSON.stringify(d2.rec));});
run('F07',()=>{const qs=[QT(100,100,D('01-10'),'fix'),QT(100,100,D('01-11'),'fix'),QT(100,100,D('01-25'),'rev'),QT(20,0,D('03-01'),'rev'),QT(15,13,D('03-03'),'ref'),QT(10,9,D('03-05'),'ref')];const d=domR(qs,P,{tc:true});
 ok('F07 Recuperação depois do reforço (13/15 e 9/10): a queda deixa de valer e a retenção atual volta a ser boa',!d.queda&&d.ret.st==='ok'&&d.consol,JSON.stringify({rec:d.rec,ret:d.ret,consol:d.consol}));});
run('F08',()=>{const qs=[{q:20,ac:19,data:D('01-04'),fin:'fix',cob:0.9},{q:20,ac:19,data:D('01-05'),fin:'fix',cob:0.9},{q:15,ac:14,data:D('01-15'),fin:'rev',cob:0.9}];const d=domR(qs,P,{});
 ok('F08 Questões com 90% da aula lida (consCob 0,9) e ótimo desempenho: escopo parcial, “bom no trecho”, nunca consolidado',d.esc==='parcial'&&d.bomTrecho&&!d.consol&&d.cobAval===0.9,JSON.stringify({esc:d.esc,cobAval:d.cobAval,consol:d.consol}));
 const qs2=[{q:20,ac:19,data:D('01-04'),fin:'fix',cob:0.3},{q:20,ac:19,data:D('01-05'),fin:'fix',cob:0.3},QT(5,5,D('01-20'),'rev')];const d2=domR(qs2,P,{});
 ok('F08 Questões de um trecho (30%) e depois a leitura avança: o trecho não consolida a aula inteira (5 questões integrais não bastam)',!d2.consol&&d2.int.cls==='insuf',JSON.stringify({int:d2.int,consol:d2.consol}));});
run('F09',()=>{const r=QT(15,14,D('01-04'),'fix');const d=domR([r,{...r},{...r}],P,{tc:true});
 ok('F09 O mesmo registro repetido 3 vezes no mesmo dia: conta uma vez (15 questões), marca 2 suspeitas e não vira amostra',d.q===15&&d.dup===2&&d.cls==='insuf',JSON.stringify({q:d.q,dup:d.dup,cls:d.cls}));
 const d2=domR([QT(20,18,D('01-04'),'fix'),QT(20,18,D('01-05'),'fix'),QT(12,11,D('01-15'),'rev'),QT(12,11,D('01-15'),'rev')],P,{tc:true});
 ok('F09 Retenção com registro suspeito de repetição: a cópia não soma e a confiança não chega a alta',d2.dup===1&&d2.ret.q===12&&d2.conf!=='alta',JSON.stringify({dup:d2.dup,ret:d2.ret,conf:d2.conf}));});
run('F10',()=>{const d=domR([QT(20,16,D('01-04'),'fix'),QT(20,16,D('01-05'),'fix'),{q:30,ac:null,data:D('01-06'),fin:'fix',sa:1,tcAt:true}],P,{tc:true});
 ok('F10 30 questões sem acertos informados: não contam como erradas (percentual 80% sobre 40), ficam registradas e sinalizadas',d.q===40&&d.p===80&&d.semAc===30,JSON.stringify({q:d.q,p:d.p,semAc:d.semAc}));});
run('F11',()=>{const v=prevR([Q(20,18,D('01-04'),'diag'),Q(20,18,D('01-04'),'diag')],P,null,D('01-04'));
 ok('F11 Diagnóstico sem horário no mesmo dia do 1º estudo da teoria: ordem incerta, não vale como conhecimento prévio',v&&v.st!=='valid'&&v.incerto===2,JSON.stringify(v));
 const v2=prevR([Q(20,18,D('01-02'),'diag'),Q(20,18,D('01-03'),'diag')],P,null,D('01-04'));ok('F11 Diagnóstico sem horário em dias anteriores à teoria: ordem comprovada pela data, conhecimento prévio validado',v2.st==='valid',JSON.stringify(v2));});
run('F12',()=>{const E=EM({aulas:[],pend:[{t:'fixp',aid:'z',est:40,desde:'2026-12-01'}]});const S=seqBloco(E,10,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('F12 Teoria toda concluída, fixação antiga pendente (40 min) e só 10 min: a missão tem 10 min de questões executáveis',S.length===1&&S[0].t==='fixp'&&S[0].est===10&&S[0].parc,JSON.stringify(S));
 ok('F12 O restante (30 min) continua pendente e rastreável',E.pend.length===1&&E.pend[0].est===30,JSON.stringify(E.pend));});
run('F13',()=>{const E=EM({aulas:[],pend:[{t:'fixp',aid:'z',est:30,desde:'2027-01-03'},{t:'leip',aid:'z',est:12,desde:'2027-01-03'}]});const S=seqBloco(E,60,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('F13 Matéria com teoria concluída e pendências recentes (fixação e lei): o bloco executa as duas',S.some(x=>x.t==='fixp')&&S.some(x=>x.t==='lei')&&E.pend.length===0,S.map(x=>x.t+':'+x.est).join(' '));
 const E2=EM({aulas:[],pend:[{t:'leip',aid:'z',est:40,desde:'2027-01-03'}]});seqBloco(E2,15,P,'2027-01-04');ok('F13 Lei parcialmente executada (15 de 40 min): o restante (25 min) fica pendente',E2.pend[0]&&E2.pend[0].est===25,JSON.stringify(E2.pend));});
run('F14',()=>{const E=EM({prot:true,aulas:[AU('a1',60,60)],pend:[{t:'rev',aid:'r1',est:15}]});const S=seqBloco(E,10,P,'2027-01-04').seq;
 ok('F14 Bloco protegido de 10 min (revisões pendentes no dia): o tempo é de aquisição; a revisão aparece só como opcional',S.find(x=>x.cabe).t==='pdf'&&S.find(x=>x.t==='rev').papel==='opcional',S.map(x=>x.t+':'+x.papel).join(' '));
 const r=planR(base({cap:[30,30,30,30,30,30,30],rev:dt=>dt==='2027-01-04'?60:0,revAtras:()=>true}),P,mkid());const d0=r.itens['2027-01-04'];
 ok('F14 No plano, o tempo de avanço reservado num dia com revisões é marcado como protegido',d0.filter(x=>x.t==='bl').every(x=>x.prot),JSON.stringify(d0));
 const pj=projR([{id:'b',m:'M',min:10,prot:1}],{M:EM({aulas:[AU('a1',60,60)],pend:[{t:'rev',aid:'r1',est:15}]})},P,'2027-01-04').b;
 ok('F14 Projeção do bloco protegido = missão (só teoria)',pj.length===1&&pj[0].t==='teo',JSON.stringify(pj));});
run('F15',()=>{const r=planR(base({cap:[0,0,0,0,0,0,0],rev:()=>30,revAtras:()=>true,ev:{5:[{t:'red',min:60}]}}),P,mkid());
 ok('F15 Disponibilidade zero: nenhum item planejado; revisões e redação vão para o déficit',Object.values(r.itens).every(L=>!L.length)&&r.def.length>0,JSON.stringify(r.def));
 const r2=planR(base({semRest:0}),P,mkid());ok('F15 Saldo semanal zero: nada planejado',Object.values(r2.itens).every(L=>!L.length));
 const S=seqBloco(EM({aulas:[AU('a1',60,60)]}),0,P,'2027-01-04').seq;ok('F15 Bloco de 0 min: nenhuma etapa executável',!S.some(x=>x.cabe));});
run('F16',()=>{const r=planR(base({cap:[180,180,180,180,180,300,0],semRest:240,ev:{5:[{t:'sim',min:270}],3:[{t:'red',min:60}]}}),P,mkid());const tot=Object.values(r.itens).reduce((s,L)=>s+soma(L),0);
 ok('F16 Eventos (simulado 4h30, redação 1h) com saldo semanal de 4 h: o total não passa de 4 h e o que não cabe fica no déficit',tot<=240&&r.def.some(x=>x.t==='sim'),tot+' | '+JSON.stringify(r.def));});
run('F17',()=>{const r=planR(base({ciclo:[],rev:dt=>dt==='2027-01-04'?40:0,revAtras:()=>true,ev:{5:[{t:'red',min:60}]}}),P,mkid());const L=Object.values(r.itens).flat();
 ok('F17 Ciclo vazio com revisões e redação: revisões e evento continuam planejados',L.some(x=>x.t==='rev')&&L.some(x=>x.t==='red')&&!L.some(x=>x.t==='bl'),L.map(x=>x.t+x.min).join(' '));});
run('F18',()=>{const c=[{m:'A',h:1.7},{m:'B',h:1.3},{m:'C',h:2.15},{m:'D',h:0.85}];const T=c.reduce((s,x)=>s+Math.round(x.h*60),0);
 const r=cicloAjR(c,{A:1.25,C:0.75,D:1.1});const T2=r.reduce((s,x)=>s+Math.round(x.h*60),0);
 ok('F18 Ajuste do ciclo com arredondamentos: o total de minutos do ciclo é preservado exatamente',T2===T&&r.every(x=>Number.isInteger(Math.round(x.h*60*1e6)/1e6)),T+' → '+T2+' | '+r.map(x=>x.m+':'+Math.round(x.h*60)).join(' '));});
run('F19',()=>{const t=['2027-02-30','2027-02-29','2028-02-29','2027-04-31','2027-13-01','2027-1-5','2027-12-31'].map(d=>d+':'+dataOk3(d));
 ok('F19 Datas inexistentes são rejeitadas (30/02, 29/02/2027, 31/04, mês 13, formato errado); datas reais aceitas',t.join()==='2027-02-30:false,2027-02-29:false,2028-02-29:true,2027-04-31:false,2027-13-01:false,2027-1-5:false,2027-12-31:true',t.join(' '));
 const d=domR([{q:10,ac:5,data:'2027-02-30',fin:'fix'},{q:'dez',ac:5,data:'2027-02-01',fin:'fix'},{q:NaN,ac:1,data:'2027-02-01',fin:'fix'}],P,{});ok('F19 Questões com data inexistente ou número inválido não entram e são contadas como inválidas',d.q===0&&d.inv===3,JSON.stringify({q:d.q,inv:d.inv}));});
run('F20',()=>{const mk=()=>EM({prot:true,aulas:[AU('a1',300,300,{leiN:6,leiW:1500})],pend:[{t:'rev',aid:'a0',est:15}]});const E=mk();
 const ms=seqBloco(E,120,P,'2027-01-04').seq.filter(x=>x.cabe&&!x.fora).map(x=>(x.t==='pdf'?'teo':x.t==='q'?'fix':x.t)+':'+Math.round(x.est));
 const pj=projR([{id:'b',m:'M',min:120,prot:1}],{M:mk()},P,'2027-01-04').b.map(x=>x.t+':'+x.min);
 ok('F20 Missão e projeção com bloco protegido e fixação/lei do trecho: mesma sequência e mesmos tempos',JSON.stringify(ms)===JSON.stringify(pj),JSON.stringify({ms,pj}));});
run('F21',()=>{const E=EM({rQ:null,fixQ:null,aulas:[AU('a1',4,300)]});const S=seqBloco(E,17,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('F21 (achado da validação integrada) Item de 17 min, faltam 4 p. (8 min): a sobra de 9 min vira fixação da aula, o resto da fixação fica pendente',S.length===2&&S[1].t==='q'&&S[1].est===9&&E.pend.some(x=>x.t==='fixp'),S.map(x=>x.t+':'+x.est).join(' ')+' | pendente '+JSON.stringify(E.pend));});
run('F22',()=>{/* aluno novo: sem ritmo de leitura observado */
 const E=EM({rP:null,rQ:null,fixQ:null,aulas:[AU('a1',250,300,{semFix:50,leiN:28,leiW:6000})]});const S=seqBloco(E,120,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('F22 Sem ritmo de leitura ainda (aluno novo), 50 p. já registradas sem fixação: o bloco não vira só teoria; há questões do trecho lido e lei proporcional ao que foi lido',S[0].t==='pdf'&&S[0].pg===null&&S.some(x=>x.why==='fix-trecho')&&S.some(x=>x.why==='lei-trecho'),S.map(x=>x.why+':'+x.est+(x.pg===null?'(páginas não estimadas)':'')).join(' '));
 const E2=EM({rP:null,aulas:[AU('a1',290,300,{semFix:10})]});const S2=seqBloco(E2,120,P,'2027-01-04').seq;ok('F22 Sem ritmo e com só 10 p. lidas: o bloco é de leitura (nada inventado sobre páginas)',S2.length===1&&S2[0].t==='pdf'&&S2[0].pg===null,S2.map(x=>x.t+':'+x.est).join(' '));});
run('F23',()=>{/* (achado da validação integrada) a aula terminou no bloco anterior e a fixação/lei ficaram pendentes */
 const E=EM({rP:null,aulas:[AU('a2',80,80)],pend:[{t:'fixp',aid:'a1',fin:'fix',est:30,desde:'2027-01-04'},{t:'leip',aid:'a1',est:20,desde:'2027-01-04'}]});const S=seqBloco(E,90,P,'2027-01-05').seq.filter(x=>x.cabe);
 ok('F23 Aula concluída ontem com fixação (30 min) e lei (20 min) pendentes: o bloco de hoje faz a fixação e a lei (até 50% do bloco: 30 + 15 min) ANTES de começar a aula nova; os 5 min de lei que sobram continuam pendentes',S[0].t==='q'&&S[0].aid==='a1'&&S[0].est===30&&S[1].t==='lei'&&S[1].est===15&&S[2].t==='pdf'&&S[2].aid==='a2'&&S[2].est===45&&E.pend.some(x=>x.t==='leip'&&x.est===5),S.map(x=>x.t+':'+x.aid+':'+x.est).join(' '));
 const E2=EM({rP:null,aulas:[AU('a2',40,80)],pend:[{t:'fixp',aid:'a1',fin:'fix',est:30,desde:'2027-01-04'}]});const S2=seqBloco(E2,60,P,'2027-01-05').seq.filter(x=>x.cabe);
 ok('F23 Se a aula seguinte já está em andamento, a continuidade da leitura vem primeiro (a pendência recente usa a sobra ou espera)',S2[0].t==='pdf',S2.map(x=>x.t+':'+x.aid+':'+x.est).join(' '));});
run('F23b',()=>{const E=EM({rP:null,aulas:[AU('a2',80,80)],pend:[{t:'rev',aid:'r',est:24},{t:'fixp',aid:'a1',fin:'fix',est:60,desde:'2027-01-04'}]});const S=seqBloco(E,60,P,'2027-01-05').seq.filter(x=>x.cabe);
 ok('F23 Com revisão no mesmo bloco (60 min: 24 de revisão), a fixação da aula concluída usa até metade do que resta e a aula nova ainda começa',S.some(x=>x.t==='pdf'&&x.est>=15)&&S.some(x=>x.why==='pos-aula'),S.map(x=>x.t+':'+x.est).join(' '));});
run('F24',()=>{const mk=()=>EM({aulas:[AU('a1',250,300)],pend:[{t:'ref',aid:'a1',fin:'ref',nivel:'conf',est:30,desde:null}]});const S=seqBloco(mk(),120,P,'2027-01-04').seq.filter(x=>x.cabe);
 ok('F24 Dificuldade confirmada na aula em andamento (PDF longo): o reforço tem parte garantida do bloco (até 25%) e a leitura continua',S.some(x=>x.t==='ref'&&x.est===30&&x.papel==='principal')&&S.some(x=>x.t==='pdf'&&x.est>=60),S.map(x=>x.t+':'+x.est+':'+x.papel).join(' '));
 const S2=seqBloco(mk(),20,P,'2027-01-04').seq.filter(x=>x.cabe);ok('F24 Sessão curta (20 min): não força o reforço, só leitura',!S2.some(x=>x.t==='ref'),S2.map(x=>x.t+':'+x.est).join(' '));
 const E3=EM({aulas:[AU('a1',250,300)],pend:[{t:'ref',aid:'a1',fin:'ref',nivel:'prelim',est:30,desde:null}]});const S3=seqBloco(E3,120,P,'2027-01-04').seq;ok('F24 Sinal preliminar (amostra pequena): reforço só como opcional',S3.filter(x=>x.t==='ref').every(x=>x.papel==='opcional'),S3.map(x=>x.t+':'+x.papel).join(' '));});
run('N24',()=>{if(process.env.FALCO_FORCAR_FALHA)ok('N24 Falha proposital para testar o código de saída',false);else ok('N24 A suíte sai com código 1 quando há falha (conferido por codigo-saida.sh)',true)});

const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);if(!process.env.FALCO_FORCAR_FALHA&&!only)fs.writeFileSync('/tmp/e21/suite3p.result.json',JSON.stringify(R,null,1));process.exitCode=f?1:0;
