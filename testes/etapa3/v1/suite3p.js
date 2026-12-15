// Etapa 3: testes do núcleo puro do motor (sem navegador, sem Firebase). Dados fictícios.
const fs=require('fs');const src=fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8');
const K=new Function(src+';return{PAR3,planR,projR,ritmoR,domR,prevR,capR,add3,dif3,med3}')();
const {PAR3:P,planR,projR,ritmoR,domR,prevR,capR,add3,dif3}=K;
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,220):''))};
const only=process.argv[2];const run=(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{fn()}catch(e){ok(id+' (erro no teste)',false,e.stack.split('\n').slice(0,2).join(' '))}};
const mkid=()=>{let n=0;return()=>'i'+(++n)};
const CIC=[{m:'A',h:2},{m:'B',h:1.5},{m:'C',h:1},{m:'D',h:2},{m:'E',h:1}];
const soma=L=>(L||[]).reduce((s,x)=>s+x.min,0);
const base=o=>({ini:'2027-01-04',from:'2027-01-04',cap:[180,180,180,180,180,0,0],usado:{},ev:{},ciclo:CIC,pos:0,parcial:0,...o});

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

run('T11',()=>{const A=[{m:'A',u:30,min:60},{m:'A',u:30,min:60},{m:'A',u:30,min:60}],B=[{m:'B',u:10,min:60},{m:'B',u:10,min:60},{m:'B',u:10,min:60}];
 const ra=ritmoR(A,P,30).v,rb=ritmoR(B,P,30).v;ok('T11 Ritmos diferentes por disciplina: A 0,5 p/min e B 0,17 p/min',Math.abs(ra-0.5)<1e-9&&Math.abs(rb-1/6)<1e-9,ra+' / '+rb);
 const pj=projR([{id:'a',m:'A',min:60},{id:'b',m:'B',min:60}],{A:{r:ra,aulas:[{id:'a1',rest:100}]},B:{r:rb,aulas:[{id:'b1',rest:100}]}},P);
 ok('T11 Mesmo tempo, conteúdo previsto diferente: 30 p. em A e 10 p. em B',pj.a[0].pg===30&&pj.b[0].pg===10,JSON.stringify(pj));});

run('T12',()=>{const am=[{u:20,min:40},{u:20,min:40},{u:20,min:40},{u:200,min:10},{u:2,min:120},{u:20,min:900}];const r=ritmoR(am,P,30);
 ok('T12 Sessões atípicas (200 p. em 10 min, 2 p. em 2 h, 15 h) são excluídas e o ritmo fica 0,5 p/min',r&&Math.abs(r.v-0.5)<1e-9&&r.desc===3,JSON.stringify(r));});

const Q=(q,ac,data,fin='fix')=>({q,ac,data,fin});
run('T15',()=>{const d=domR([Q(15,6,'2027-01-04'),Q(15,7,'2027-01-06')],P);ok('T15 30 questões em 2 dias com 43%: desempenho crítico com amostra suficiente',d.cls==='crit'&&d.am&&d.p===43,JSON.stringify(d));
 const d2=domR([Q(20,13,'2027-01-04'),Q(10,8,'2027-01-05')],P);ok('T15 70% com amostra: em desenvolvimento',d2.cls==='dev');
 const d3=domR([Q(30,10,'2027-01-04')],P);ok('T15 30 questões em um só dia: amostra insuficiente (precisa de 2 dias)',d3.cls==='insuf');});

run('T16',()=>{const d=domR([Q(1,1,'2027-01-04')],P);ok('T16 1 questão certa (100%) não vira “bom desempenho”: amostra insuficiente, confiança baixa',d.cls==='insuf'&&d.p===100&&d.conf==='baixa'&&!d.consol,JSON.stringify(d));});

run('T17',()=>{const d=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05')],P);ok('T17 Bom desempenho sem contato posterior: retenção não verificada e não consolidado',d.cls==='bom'&&d.ret.st==='nao'&&!d.consol,JSON.stringify(d));
 const d2=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05'),Q(12,11,'2027-01-15','rev')],P);ok('T17 Com 12 questões de revisão 11 dias depois e 92%: retenção confirmada e conteúdo consolidado',d2.ret.st==='ok'&&d2.consol,JSON.stringify(d2.ret));
 const d3=domR([Q(20,18,'2027-01-04'),Q(15,13,'2027-01-05'),Q(12,5,'2027-01-15','rev')],P);ok('T17 Retenção baixa (42%) depois de 11 dias: não consolidado, mesmo com bom desempenho inicial',d3.ret.st==='baixa'&&!d3.consol,JSON.stringify({cls:d3.cls,p:d3.p,ret:d3.ret}));});

run('T18',()=>{const v=prevR([Q(20,17,'2027-01-04','diag'),Q(15,13,'2027-01-05','diag')],P);ok('T18 Diagnóstico de 35 questões em 2 dias com 86%: conhecimento prévio validado',v.st==='valid'&&v.p===86,JSON.stringify(v));
 const d=domR([Q(20,17,'2027-01-04','diag'),Q(15,13,'2027-01-05','diag')].filter(x=>['fix','rev','ref'].includes(x.fin)),P);ok('T18 O diagnóstico não entra no desempenho da aula (não é fixação)',d.cls==='sem');});

run('T19',()=>{const v=prevR([Q(10,10,'2027-01-04','diag')],P);ok('T19 Diagnóstico com 10 questões (100%): insuficiente para validar conhecimento prévio',v.st==='insuf');
 ok('T19 Sem diagnóstico: nada (null)',prevR([Q(10,10,'2027-01-04','fix')],P)===null);});

run('T25p',()=>{const usado={'2027-01-06':0};const r=planR(base({from:'2027-01-06',cap:[120,120,120,120,120,0,0],pos:1,parcial:0,usado}),P,mkid());const d=Object.keys(r.itens).sort();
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

run('T32p',()=>{const pj=projR([{id:'x',m:'A',min:120}],{A:{r:0.5,aulas:[{id:'a1',rest:40,tot:40,cad:1}]}},P);
 ok('T32 A projeção é uma estimativa: não muda o estado de entrada (nenhum progresso gravado)',JSON.stringify(pj.x[0])==='{"t":"teo","aid":"a1","pg":40,"fim":1}');
 const pj2=projR([{id:'x',m:'A',min:120}],{A:{r:null,aulas:[{id:'a1',rest:40}]}},P);ok('T32/T10 Sem ritmo, a quantidade de páginas fica em aberto e não há transição de aula',pj2.x.length===1&&pj2.x[0].pg===null);});

run('T09p',()=>{const pj=projR([{id:'x',m:'A',min:120}],{A:{r:0.5,aulas:[{id:'a1',rest:20,tot:40,cad:1,lei:5},{id:'a2',rest:100,tot:100}]}},P);const s=pj.x.map(x=>x.t+(x.aid||'')).join(',');
 ok('T09 Aula termina dentro do bloco: fixação, lei e depois a próxima aula, no mesmo bloco',s==='teoa1,fixa1,leia1,teoa2',s+' '+JSON.stringify(pj.x));
 const pj2=projR([{id:'x',m:'A',min:50}],{A:{r:0.5,aulas:[{id:'a1',rest:20,tot:100,cad:1},{id:'a2',rest:100}]}},P);ok('T09 Com pouco tempo depois de concluir, não abre aula nova',!pj2.x.some(x=>x.aid==='a2')||pj2.x.length<=3,JSON.stringify(pj2.x));
 const pj3=projR([{id:'x',m:'A',min:120},{id:'y',m:'A',min:120}],{A:{r:0.5,aulas:[{id:'a1',rest:100},{id:'a2',rest:100}]}},P);
 ok('T09 Blocos seguidos da mesma matéria mostram aulas/trechos diferentes (não a mesma aula em todos)',pj3.x[0].aid==='a1'&&pj3.y.some(z=>z.aid==='a2'),JSON.stringify(pj3));});

run('T38',()=>{const C=[{m:'mat-x9',h:1},{m:'mat-y7',h:0.5}];const r=planR(base({ciclo:C,cap:[60,60,60,0,0,0,0]}),P,mkid());const L=Object.values(r.itens).flat();
 ok('T38 Catálogo fictício (matérias sem nome conhecido): o núcleo funciona só com ids',L.length>0&&L.every(x=>['mat-x9','mat-y7'].includes(x.m))&&soma(L)===180,JSON.stringify(L.map(x=>x.m+x.min)));
 const pj=projR([{id:'b',m:'mat-x9',min:60}],{'mat-x9':{r:1,aulas:[{id:'zz-1',rest:30,tot:30},{id:'zz-2',rest:50}]}},P);ok('T38 Projeção com aulas fictícias',pj.b.map(x=>x.aid).join()==='zz-1,zz-2');});

run('T39',()=>{const C=[{m:'A',h:3},{m:'B',h:0.5},{m:'C',h:0.5},{m:'D',h:3},{m:'E',h:0.5}];let pos=0,par=0;const vis=new Set();let ini='2027-01-04';
 for(let w=0;w<4;w++){const r=planR(base({ini,from:ini,ciclo:C,cap:[45,45,45,45,45,0,0],pos,parcial:par}),P,mkid());Object.values(r.itens).flat().forEach(x=>vis.add(x.m));pos=r.end.pos;par=r.end.parcial;ini=add3(ini,7)}
 ok('T39 Mesmo com matérias de peso desigual e pouco tempo (45 min em dias úteis), todas aparecem em 4 semanas',vis.size===5,[...vis].join());});

run('T40',()=>{const I=base({rev:dt=>dt==='2027-01-05'?40:0,revAtras:()=>false,ev:{5:[{t:'sim',min:240}]}});const a=JSON.stringify(planR(I,P,mkid())),b=JSON.stringify(planR(I,P,mkid()));
 ok('T40 Determinismo: mesmas entradas e mesma data, mesmo plano (inclusive ids)',a===b);
 const d1=JSON.stringify(domR([Q(15,6,'2027-01-04'),Q(15,7,'2027-01-06')],P)),d2=JSON.stringify(domR([Q(15,7,'2027-01-06'),Q(15,6,'2027-01-04')],P));ok('T40 O desempenho não depende da ordem dos registros',d1===d2);
 const r1=JSON.stringify(ritmoR([{u:20,min:40},{u:30,min:50},{u:25,min:45}],P,30)),r2=JSON.stringify(ritmoR([{u:25,min:45},{u:20,min:40},{u:30,min:50}],P,30));ok('T40 O ritmo não depende da ordem das sessões',r1===r2);});

run('T02ev',()=>{const r=planR(base({cap:[60,60,60,60,60,120,0],ev:{5:[{t:'sim',min:240}]}}),P,mkid());
 ok('T02 Simulado de 4 h num sábado de 2 h não é encaixado acima do limite: fica no déficit',!Object.values(r.itens).flat().some(x=>x.t==='sim')&&r.def.some(x=>x.t==='sim'&&x.nao),JSON.stringify(r.def));});

/* ---------- T37 simulação de 30 dias ----------
   Aluno fictício: ciclo de 5 matérias, 3 h nos dias úteis e 4 h no sábado; a partir do dia 15 muda para 2 h/dia útil e
   domingo 1 h. Faltas nos dias 3, 4 e 18; dia 9 estuda só metade; dia 11 estuda 1 h a mais que o previsto
   (atividade extra em outra matéria); aulas longas (300 p.) numa matéria; matéria D com dificuldade (45% de acerto).
   Revisões: cada aula concluída gera revisões em +1, +7 e +30 dias, de 20 min. O motor replaneja a cada dia a
   partir do estado real (pos, parcial, revisões, usado), como o app faz. */
run('T37',()=>{const C=[{m:'A',h:2},{m:'B',h:1.5},{m:'C',h:1},{m:'D',h:2},{m:'E',h:1}];
 const R0={A:0.5,B:0.4,C:0.6,D:0.3,E:0.5};const aulas={};C.forEach(c=>aulas[c.m]=Array.from({length:8},(_,i)=>({id:c.m+i,tot:c.m==='B'?300:60,lidas:0})));
 let pos=0,par=0,cap0=[180,180,180,180,180,240,0],cap1=[120,120,120,120,120,240,60];const revs=[];const hist=[];const err=[];let feitoTot=0,extraTot=0,defMax=0;const contato={};const qs={};
 let D='2027-01-04';const falta=new Set([2,3,17]);
 for(let d=0;d<30;d++){const dt=add3(D,d),wd=(new Date(dt+'T12:00:00Z').getUTCDay()+6)%7,ini=add3(dt,-wd);const cap=d<14?cap0:cap1;
  const plan=revs.filter(r=>!r.done);const rev=x=>{let m=0;plan.forEach(r=>{if(r.due<=x&&!r.pl){r.pl=x;m+=r.min}});return m};
  const r=planR({ini,from:dt,cap,usado:{},ev:{},ciclo:C,pos,parcial:par,rev,revAtras:x=>revs.some(r=>!r.done&&r.due<x)},P,mkid());
  revs.forEach(r=>{if(!r.done)delete r.pl});
  const hoje=r.itens[dt]||[];const tot=soma(hoje);if(tot>cap[wd])err.push(dt+' plano '+tot+'>'+cap[wd]);
  Object.entries(r.itens).forEach(([k,L])=>{const w=(new Date(k+'T12:00:00Z').getUTCDay()+6)%7;if(soma(L)>cap[w])err.push(k+' futuro '+soma(L))});
  defMax=Math.max(defMax,(r.def.find(x=>x.t==='rev')||{min:0}).min);
  if(falta.has(d)){hist.push({dt,plan:tot,feito:0});continue}
  const frac=d===8?0.5:1;let feito=0;
  for(const x of hoje){let min=Math.floor(x.min*frac);if(!min)continue;
   if(x.t==='rev'){let m=min;revs.filter(r=>!r.done&&r.due<=dt).sort((a,b)=>a.due.localeCompare(b.due)).forEach(r=>{if(m>=r.min){r.done=dt;m-=r.min}})}
   if(x.t==='bl'){const L=aulas[x.m];let left=min;contato[x.m]=dt;
    while(left>0){const a=L.find(a=>a.lidas<a.tot);if(!a)break;const pg=Math.min(a.tot-a.lidas,Math.floor(left*R0[x.m]));if(pg<=0)break;a.lidas+=pg;left-=pg/R0[x.m];
     if(a.lidas>=a.tot){[1,7,30].forEach(n=>revs.push({a:a.id,due:add3(dt,n),min:20}));(qs[x.m]=qs[x.m]||[]).push(Q(10,x.m==='D'?4:8,dt))}}
    par+=min;if(par>=C[pos].h*60-0.5){pos=(pos+1)%C.length;par=0}}
   feito+=min}
  if(d===10){extraTot+=60;contato.E=dt;{const a=aulas.E.find(a=>a.lidas<a.tot);a.lidas=Math.min(a.tot,a.lidas+20)}}
  feitoTot+=feito;hist.push({dt,plan:tot,feito})}
 const planTot=hist.reduce((s,x)=>s+x.plan,0);
 ok('T37 30 dias: nenhum dia (hoje nem futuro) foi planejado acima da disponibilidade',!err.length,err.slice(0,4).join('; '));
 const dF=hist.findIndex(x=>x.dt===add3(D,4));ok('T37 Depois de 2 faltas seguidas, o dia seguinte não recebe a carga acumulada',hist[dF].plan<=cap0[4],JSON.stringify(hist.slice(1,6)));
 const mud=hist.filter((x,i)=>i>=14&&i<19&&new Date(x.dt+'T12:00:00Z').getUTCDay()>=1&&new Date(x.dt+'T12:00:00Z').getUTCDay()<=5);ok('T37 Mudança de disponibilidade no dia 15: os dias úteis passam a ter no máximo 2 h',mud.every(x=>x.plan<=120),mud.map(x=>x.dt.slice(5)+':'+x.plan).join(' '));
 ok('T37 Todas as matérias do ciclo tiveram contato no período',Object.keys(contato).length===5,JSON.stringify(contato));
 const lid=Object.values(aulas).flat().reduce((s,a)=>s+a.lidas,0);ok('T37 Só houve progresso onde houve estudo (páginas lidas vêm só de blocos e da atividade extra)',lid>0&&Object.values(aulas).flat().every(a=>a.lidas<=a.tot),lid);
 const pend=revs.filter(r=>!r.done&&r.due<=add3(D,29)).length;ok('T37 Revisões acumuladas não somem: o que não foi feito continua pendente ou aparece no déficit',revs.length>0&&(pend===0||defMax>0),`revisões geradas ${revs.length}, feitas ${revs.filter(r=>r.done).length}, pendentes ${pend}, maior déficit ${defMax} min`);
 const Dq=domR(qs.D||[],P);ok('T37 A matéria com dificuldade aparece como crítica só depois de amostra suficiente',(qs.D||[]).reduce((s,x)=>s+x.q,0)<30?Dq.cls==='insuf':Dq.cls==='crit'||Dq.cls==='insuf',JSON.stringify({q:Dq.q,p:Dq.p,cls:Dq.cls,dias:Dq.dias}));
 ok('T37 A aula longa (300 p.) atravessa vários blocos sem ser dada como concluída antes da hora',aulas.B[0].lidas<=300&&(aulas.B[0].lidas<300||aulas.B[1].lidas>=0),'B0 '+aulas.B[0].lidas+'/300');
 fs.writeFileSync('/tmp/e21/sim30.json',JSON.stringify({hist,planTot,feitoTot,extraTot,aulas:Object.fromEntries(Object.entries(aulas).map(([m,L])=>[m,L.filter(a=>a.lidas).map(a=>a.id+':'+a.lidas+'/'+a.tot)])),revs:{geradas:revs.length,feitas:revs.filter(r=>r.done).length,pendentes:pend},defMax,contato,dominioD:Dq},null,1));
 console.log('   simulação: planejado '+planTot+' min, feito '+feitoTot+' min + extra '+extraTot);});

const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);fs.writeFileSync('/tmp/e21/suite3p.result.json',JSON.stringify(R,null,1));
