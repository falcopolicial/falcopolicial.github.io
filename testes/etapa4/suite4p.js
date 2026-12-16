// Etapa 4: testes do núcleo puro de revisões (sem navegador, sem Firebase). Dados fictícios.
// Cada teste: condição inicial, ação, resultado esperado (escrito antes da implementação), observado, aprovado/reprovado.
// Sai com código 1 se qualquer verificação falhar. FALCO_FORCAR_FALHA=1 acrescenta uma falha proposital.
const fs=require('fs');
const R4=new Function(fs.readFileSync(process.env.REV4||'/tmp/e21/p/rev4-puro.js','utf8')+';return REV4')();
const M3=new Function(fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8')+';return{PAR3,planR,seqBloco}')();
const P=R4.PAR4;const{avalia,proxI,unidade,tolR,prioR,estR,ritmoRevR,erroSt,erroMarca,addR}=R4;
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,400)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,240):''))};
const only=process.argv[2];const run=(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{fn()}catch(e){ok(id+' (erro no teste)',false,e.stack.split('\n').slice(0,3).join(' '))}};
const C=(s,d,ev={},x={})=>({s,d,v4:true,k:'rev',ev:{q:0,ac:null,av:null,...ev},sid:'s'+d+s+(x.pg?JSON.stringify(x.pg):'')+(x.sid||''),...x});
const U=(id,ini,pg=[],x={})=>({id,ini,pg,...x});
const last=p=>p.hist[p.hist.length-1];
const J=JSON.stringify;

/* ============ A. aquisição e escopo ============ */
run('A1',()=>{const p=unidade(U('t1','2027-03-01',[[1,30]]),[],P);
 ok('A1 Primeira revisão: 1 dia após a leitura, escopo p. 1–30, sem contato registrado',p.length===1&&p[0].due==='2027-03-02'&&J(p[0].pg)===J([[1,30]])&&p[0].n===1&&p[0].why==='ini',J(p))});
run('A2',()=>{const a=unidade(U('t1','2027-03-01',[[1,30]]),[C('t1','2027-03-02',{q:12,ac:11})],P);const b=unidade(U('t2','2027-03-04',[[31,60]]),[],P);const c=unidade(U('t3','2027-03-06',[[61,100]]),[],P);
 ok('A2 Aula de 100 p. em três trechos: cada trecho tem o próprio vencimento (1–30 revisado ter → +7; 31–60 vence sex; 61–100 vence dom)',a[0].due==='2027-03-09'&&b[0].due==='2027-03-05'&&c[0].due==='2027-03-07',[a[0].due,b[0].due,c[0].due].join(' '))});
run('A3',()=>{const b=unidade(U('t2','2027-03-04',[[31,60]]),[C('t1','2027-03-02',{q:12,ac:11})],P);
 ok('A3 Revisão de terça (trecho 1–30) não é evidência do trecho 31–60 lido na quinta',b[0].hist.length===0&&b[0].due==='2027-03-05',J(b[0]))});
run('A3b',()=>{const b=unidade(U('t2','2027-03-04',[[31,60]]),[C('t2','2027-03-03',{q:12,ac:11})],P);
 ok('A3b Contato com data anterior à aquisição é ignorado (cronologia)',b[0].hist.length===0,J(b[0]))});
run('A4',()=>{const p=unidade(U('t1','2027-03-01',[[1,30]]),[C('t1','2027-03-02',{av:'bem'}),C('t1','2027-03-02',{av:'bem'},{sid:'dup'})],P);
 ok('A4 Dois registros no mesmo dia para o mesmo trecho contam como um contato',p[0].hist.length===1,J(p[0].hist))});
run('A5',()=>{const p=unidade(U('t1','2027-03-01',[[1,40]]),[C('t1','2027-03-02',{q:10,ac:9},{pg:[[1,25]]})],P);const rv=p.find(x=>x.id==='t1'),rs=p.find(x=>x.id!=='t1');
 ok('A5 Revisão parcial (p. 1–25 de 1–40): a parte revisada segue; o resto (26–40) continua pendente com a data original',rv&&rs&&J(rv.pg)===J([[1,25]])&&J(rs.pg)===J([[26,40]])&&rs.due==='2027-03-02'&&rv.due==='2027-03-09'&&/^t1~/.test(rs.id)&&rs.id.includes(C('t1','2027-03-02',{},{pg:[[1,25]]}).sid),J(p.map(x=>[x.id,x.pg,x.due])))});
run('A5b',()=>{const p=unidade(U('t1','2027-03-01',[[1,40]]),[C('t1','2027-03-02',{q:10,ac:9},{pg:[[1,25]]}),C('t1~'+C('t1','2027-03-02',{},{pg:[[1,25]]}).sid,'2027-03-03',{q:10,ac:9})],P);
 ok('A5b O resto revisado depois segue o próprio calendário, sem perder a identidade',p.length===2&&p.every(x=>x.hist.length===1)&&p.find(x=>x.id!=='t1').due==='2027-03-10',J(p.map(x=>[x.id,x.due,x.hist.length])))});
run('A5c',()=>{const p=unidade(U('t1','2027-03-01',[[1,40]]),[C('t1','2027-03-02',{q:10,ac:9},{pg:[[50,60]]})],P);
 ok('A5c Escopo revisado fora do trecho não marca nada como revisado',p.length===1&&p[0].hist.length===0,J(p))});
run('A6',()=>{const p=unidade(U('s1','2027-03-01',[],{mat:['sint']}),[C('s1','2027-03-02',{av:'parc'})],P);
 ok('A6 Sintético sem páginas: revisão por unidade inteira; parcial → intervalo de 3 dias',p.length===1&&p[0].due==='2027-03-05',J(p))});
run('A7',()=>{const e=estR({pg:30,sint:1,lei:{n:4,w:0},err:2},P);
 ok('A7 Estimativa estruturada: 30 p.×0,5 + sintético 10 + 4 dispositivos×1 + 2 erros×2 = 33 min (referência)',e.min===33&&e.ref==='ref',J(e))});
run('A8',()=>{const e=estR({pg:200},P),z=estR({pg:0},P);
 ok('A8 Estimativa limitada a 45 min por atividade e 0 quando não há o que revisar',e.min===45&&z.min===0,J([e,z]))});
run('A9',()=>{const r=ritmoRevR([{min:10,pg:20},{min:12,pg:20},{min:8,pg:20},{min:15,pg:20},{min:10,pg:20}],P),r4=ritmoRevR([{min:10,pg:20}],P);
 ok('A9 Ritmo próprio de revisão só com 5+ revisões com páginas (mediana 0,5 min/p.); com menos, referência',r===0.5&&r4===null,J([r,r4]))});

/* ============ B. retenção e intervalos ============ */
const seq=(evs,ini='2027-03-01')=>{let L=[],d=addR(ini,1);const out=[];for(const ev of evs){L.push(C('t',d,ev));const p=unidade(U('t',ini,[[1,20]]),L,P)[0];out.push(p.I);d=p.due}return out};
run('B1',()=>{const I=seq([{q:10,ac:9},{q:10,ac:9},{q:10,ac:10},{q:12,ac:11},{q:10,ac:9},{q:10,ac:9}]);
 ok('B1 Bom desempenho consistente amplia um degrau por contato: 7, 14, 30, 45, 60, 60',J(I)===J([7,14,30,45,60,60]),J(I))});
run('B2',()=>{const I=seq([{q:10,ac:7},{q:10,ac:7}]);ok('B2 Desempenho intermediário: 3 a 7 dias (3, 3)',J(I)===J([3,3]),J(I))});
run('B3',()=>{const I=seq([{q:10,ac:9},{q:10,ac:9},{q:10,ac:5}]);ok('B3 Desempenho baixo reduz: 7, 14 e depois 3',J(I)===J([7,14,3]),J(I))});
run('B4',()=>{const L=[C('t','2027-03-02',{q:10,ac:10}),C('t','2027-03-09',{q:10,ac:9}),C('t','2027-03-23',{q:20,ac:17}),C('t','2027-04-22',{q:10,ac:3})];
 const p=unidade(U('t','2027-03-01',[[1,20]]),L,P)[0];
 ok('B4 Queda recente (100%, 90%, 85% e 30% com amostra suficiente): histórico preservado, queda detectada, revisão antecipada para 3 dias, média não esconde',p.hist.length===4&&p.queda&&p.I===3&&p.due==='2027-04-25'&&p.why==='queda'&&p.ret.niv===0,J({I:p.I,due:p.due,why:p.why,q:p.queda,ret:p.ret}))});
run('B5',()=>{const L=[C('t','2027-03-02',{q:10,ac:10}),C('t','2027-03-09',{q:10,ac:9}),C('t','2027-03-23',{q:20,ac:17}),C('t','2027-04-22',{q:10,ac:3}),C('t','2027-04-25',{q:10,ac:9}),C('t','2027-05-02',{q:10,ac:9})];
 const p=unidade(U('t','2027-03-01',[[1,20]]),L,P)[0];
 ok('B5 Recuperação gradual depois da queda: 3 → 7 → 14 (sem voltar direto a 45)',J(p.hist.map(h=>h.I))===J([7,14,30,3,7,14]),J(p.hist.map(h=>h.I)))});
run('B6',()=>{const L=[C('t','2027-03-02',{q:10,ac:9}),C('t','2027-03-09',{q:10,ac:9}),C('t','2027-03-23',{q:10,ac:9}),C('t','2027-04-22',{q:1,ac:0})];const p=unidade(U('t','2027-03-01',[[1,20]]),L,P)[0];
 ok('B6 Uma questão errada (amostra 1) não derruba o ciclo: cai só um degrau (30 → 14)',p.I===14&&!p.queda,J({I:p.I,why:p.why}))});
run('B7',()=>{const I=seq([{q:5,ac:5},{q:5,ac:5},{q:5,ac:5},{q:5,ac:5},{q:5,ac:5}]);
 ok('B7 Amostra insuficiente (<10) favorável não gera ampliação significativa: no máximo 30 dias',Math.max(...I)<=30&&I[0]===3,J(I))});
run('B8',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:10,ac:null})],P)[0];
 ok('B8 Questões sem acertos informados: retenção não verificada e intervalo mantido (1)',p.ret.tipo==='nv'&&p.I===1&&p.due==='2027-03-03',J(p.ret))});
run('B9',()=>{const a=avalia({q:0,ac:null,av:'bem'},P),b=avalia({q:0,ac:null,av:'dif'},P),c=avalia({q:0,ac:null,av:null},P);
 ok('B9 Recuperação ativa sem questões: autoavaliação é percepção (sem nota inventada); sem avaliação = não verificada',a.cls==='b'&&a.ret.tipo==='perc'&&a.ret.p==null&&b.cls==='P'&&c.cls==='N'&&c.ret.tipo==='nv',J([a,b,c]))});
run('B10',()=>{const I=seq([{av:'bem'},{av:'bem'},{av:'bem'},{av:'bem'},{av:'bem'}]);
 ok('B10 Só "Recordei bem" repetido: crescimento moderado após contatos coerentes, limitado a 30 (3, 7, 14, 30, 30)',J(I)===J([3,7,14,30,30]),J(I))});
run('B11',()=>{const a=avalia({q:12,ac:12,av:'dif'},P),b=avalia({q:4,ac:4,av:'dif'},P),c=avalia({q:4,ac:2,av:'bem'},P);
 ok('B11 Evidências contraditórias bloqueiam crescimento (objetiva boa + dificuldade; preliminar e percepção em extremos opostos)',a.cls==='X'&&b.cls==='X'&&proxI(14,'X',[],P).I===7&&proxI(3,'X',[],P).I===3,J([a.cls,b.cls,c.cls]))});
run('B12',()=>{const L=[C('t','2027-03-02',{q:10,ac:9}),C('t','2027-04-30',{q:10,ac:9})];const p=unidade(U('t','2027-03-01',[[1,20]]),L,P)[0];
 ok('B12 Revisão muito atrasada não promove artificialmente: sobe um degrau (7 → 14), contado do contato real',p.I===14&&p.due==='2027-05-14',J({I:p.I,due:p.due}))});
run('B13',()=>{const L=[C('t','2027-03-02',{q:10,ac:9}),C('t','2027-04-30',{q:0,ac:null})];const p=unidade(U('t','2027-03-01',[[1,20]]),L,P)[0];
 ok('B13 Atraso e ausência de questões não são prova de esquecimento: intervalo mantido (7)',p.I===7,J({I:p.I,why:p.why}))});
run('B14',()=>{const I=seq([{q:10,ac:9},{q:10,ac:9},{q:10,ac:9},{q:10,ac:9},{q:10,ac:9},{q:10,ac:10},{q:10,ac:9}]);const p=proxI(60,'B',['B','B'],P);
 ok('B14 Conteúdo consolidado entra em manutenção (60 dias) e o motivo indica manutenção',I.slice(-3).every(x=>x===60)&&p.why==='manut',J(I))});
run('B15',()=>{const ups=[1,3,7,14,30,45].map(I=>proxI(I,'B',['B'],P).I);
 ok('B15 Um contato nunca sobe mais de um degrau da escada',J(ups)===J([7,7,14,30,45,60]),J(ups))});
run('B16',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:10,ac:9})],P)[0];
 ok('B16 Revisão feita não cria outra para o mesmo dia (próxima ≥ dia seguinte)',p.due>'2027-03-02',p.due)});
run('B17',()=>{const leg=[{s:'t',d:'2027-03-02',v4:false,k:'rev',ev:{},sid:'L1'}];const p=unidade(U('t','2027-03-01',[[1,20]]),leg,P)[0];
 const l2=unidade(U('t','2027-03-01',[[1,20]]),[...leg,{s:'t',d:'2027-03-08',v4:false,k:'rev',ev:{},sid:'L2'}],P)[0];
 const l3=unidade(U('t','2027-03-01',[[1,20]]),[...leg,{s:'t',d:'2027-03-08',v4:false,k:'rev',ev:{},sid:'L2'},{s:'t',d:'2027-04-02',v4:false,k:'rev',ev:{},sid:'L3'}],P)[0];
 ok('B17 Revisões antigas mantêm o calendário anterior até o 1º contato novo (R2 = aquisição+7; R3 = +30; R4 = feita+45)',p.due==='2027-03-08'&&l2.due==='2027-03-31'&&l3.due==='2027-05-17'&&p.why==='leg',[p.due,l2.due,l3.due].join(' '))});
run('B18',()=>{const leg=[{s:'t',d:'2027-03-02',v4:false,k:'rev',ev:{},sid:'L1'},C('t','2027-03-08',{q:10,ac:9})];const p=unidade(U('t','2027-03-01',[[1,20]]),leg,P)[0];
 ok('B18 Depois do 1º contato novo, a política nova vale a partir do contato real (7 → 14)',p.I===14&&p.due==='2027-03-22',J({I:p.I,due:p.due}))});
run('B19',()=>{const a=avalia({q:4,ac:4,av:null},P),b=avalia({q:4,ac:3,av:'parc'},P),c=avalia({q:9,ac:2,av:null},P);
 ok('B19 Amostra preliminar fica marcada como preliminar (não objetiva)',a.ret.tipo==='prelim'&&a.cls==='b'&&b.cls==='m'&&c.cls==='d',J([a,b,c]))});
run('B20',()=>{const r=['B','b','M','m','D','P','d','X','N'].map(c=>proxI(7,c,[],P).why);
 ok('B20 Cada decisão tem um motivo curto (ampliada, mantida, antecipada, queda, contraditória)',r.every(Boolean)&&r.every(w=>P.porque[w]),J(r))});
/* fixação/reforço que satisfaz revisão */
run('B21',()=>{const fx=(d,ev)=>({s:'t',d,v4:true,k:'fix',ev,sid:'fx'+d});
 const a=unidade(U('t','2027-03-01',[[1,20]]),[fx('2027-03-01',{q:20,ac:18})],P)[0];
 const b=unidade(U('t','2027-03-01',[[1,20]]),[fx('2027-03-02',{q:20,ac:18})],P)[0];
 const c=unidade(U('t','2027-03-01',[[1,20]]),[fx('2027-03-02',{q:5,ac:5})],P)[0];
 const d=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:10,ac:9}),fx('2027-03-04',{q:20,ac:18})],P)[0];
 ok('B21 Fixação satisfaz a revisão só em dia posterior, com ≥10 questões e dentro da tolerância do vencimento; a relação fica rastreável',a.hist.length===0&&b.hist.length===1&&b.hist[0].k==='fix'&&b.hist[0].sid==='fx2027-03-02'&&c.hist.length===0&&d.hist.length===1,J([a.hist,b.hist,c.hist,d.hist.length]))});

/* ============ C. lei e erros (núcleo) ============ */
run('C1',()=>{const p=unidade(U('L:cpm:1','2027-03-01',[],{lei:1}),[],P)[0];
 ok('C1 Dispositivo confirmado lido gera revisão 1 dia depois',p.due==='2027-03-02',J(p))});
run('C2',()=>{const e={id:'e1',data:'2027-03-01',v:4,acertos:0};let x=e;for(let i=0;i<3;i++)x={...x,...erroMarca(x,true,'2027-03-01',P)};const s=erroSt(x,P);
 ok('C2 Três "Recordei" no mesmo dia do registro não contam nem arquivam (clique repetido no mesmo dia fica uma vez no histórico)',!s.arq&&s.cont===0&&s.hist.length===1&&s.hist.every(h=>!h.conta),J(s))});
run('C3',()=>{let x={id:'e1',data:'2027-03-01',v:4,acertos:0};const m=(ok,d)=>{x={...x,...erroMarca(x,ok,d,P)}};
 m(true,'2027-03-02');const s1=erroSt(x,P);m(true,'2027-03-03');const s2=erroSt(x,P);m(true,'2027-03-09');m(true,'2027-04-08');const s4=erroSt(x,P);
 ok('C3 Recuperações em dias distintos e intervalos crescentes (1, 7, 30): a antecipada não conta; a 3ª válida arquiva com histórico',s1.cont===1&&s1.due==='2027-03-09'&&s2.cont===1&&s4.cont===3&&s4.arq&&x.arq===true&&s4.hist.length===4,J([s1.due,s2.cont,s4.cont,s4.arq]))});
run('C4',()=>{let x={id:'e1',data:'2027-03-01',v:4,acertos:0};const m=(ok,d)=>{x={...x,...erroMarca(x,ok,d,P)}};
 m(true,'2027-03-02');m(false,'2027-03-05');const s=erroSt(x,P);
 ok('C4 Recorrência depois de recuperar: zera a contagem e antecipa para o dia seguinte, sem apagar histórico',s.cont===0&&s.due==='2027-03-06'&&s.hist.length===2,J(s))});
run('C5',()=>{let x={id:'e1',data:'2027-01-01',acertos:3,arq:true};const s0=erroSt(x,P);x={...x,...erroMarca(x,false,'2027-03-05',P)};const s=erroSt(x,P);
 ok('C5 Entrada arquivada antes desta etapa continua arquivada; recorrência reativa (data real do erro novo)',s0.arq&&s0.leg&&!s.arq&&x.arq===false&&s.due==='2027-03-06'&&s.reat,J([s0,s]))});
run('C6',()=>{const s=erroSt({id:'e1',data:'2027-01-10',acertos:1},P);
 ok('C6 Entrada antiga sem histórico: mantém a contagem (1) e parte da data de registro, sem inventar datas',s.cont===1&&s.due==='2027-01-17'&&s.leg&&s.hist.length===0,J(s))});
run('C7',()=>{let x={id:'e1',data:'2027-03-01',v:4,acertos:0};x={...x,...erroMarca(x,false,'2027-03-02',P)};const y={...x,...erroMarca(x,false,'2027-03-02',P)};
 ok('C7 Clique repetido em "Errei de novo" no mesmo dia não duplica o histórico',(y.rec||[]).length===1,J(y.rec))});

/* ============ D. prioridade e orçamento ============ */
const G=(o)=>({id:'g',due:'2027-03-10',ord:1,cls:null,queda:false,err:0,I:7,n:2,...o});
run('D1',()=>{const h='2027-03-12';const L=[G({id:'a',due:'2027-03-10',cls:'B'}),G({id:'b',due:'2027-03-12',cls:'D'})].map(g=>({g,p:prioR(g,h,P)})).sort((x,y)=>y.p.s-x.p.s);
 ok('D1 Dificuldade recente relevante passa à frente de manutenção levemente atrasada, com motivo',L[0].g.id==='b'&&/dificuldade/i.test(L[0].p.why),J(L.map(x=>[x.g.id,x.p])))});
run('D2',()=>{const h='2027-04-30';const a=prioR(G({id:'a',due:'2027-03-10',cls:'B'}),h,P),b=prioR(G({id:'b',due:'2027-04-30',cls:'D',queda:true}),h,P);
 ok('D2 Anti-abandono: revisão atrasada há mais de 14 dias sobe acima de dificuldade nova',a.s>b.s&&/atrasada/.test(a.why),J([a,b]))});
run('D3',()=>{const h='2027-03-12';const a=prioR(G({id:'a'}),h,P),b=prioR(G({id:'b'}),h,P);
 ok('D3 Prioridade determinística: mesma entrada, mesma saída',J(a)===J(b),J(a))});
// orçamento: o planejador da etapa 3 recebe a necessidade de revisão (sem segundo planejador)
const base=o=>({ini:'2027-03-01',from:'2027-03-01',cap:[120,120,120,120,120,0,0],usado:{},ev:{},ciclo:[{m:'A',h:2},{m:'B',h:2}],pos:0,parcial:0,...o});
const soma=L=>(L||[]).filter(x=>!x.sep).reduce((s,x)=>s+x.min,0);let n=0;const nid=()=>'i'+(++n);
run('D4',()=>{const r=M3.planR(base({rev:()=>0}),M3.PAR3,nid);ok('D4 Dia sem revisões: nenhum tempo de revisão reservado',Object.values(r.itens).every(L=>!L.some(x=>x.t==='rev')),'')});
run('D5',()=>{const r=M3.planR(base({rev:d=>d==='2027-03-01'?300:0,revAtras:()=>false}),M3.PAR3,nid);const d=r.itens['2027-03-01'];const rv=d.filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0);
 ok('D5 Revisões maiores que a disponibilidade: até 40% no dia, o resto passa aos dias seguintes, com déficit rastreável se sobrar',rv<=48&&rv>0&&d.some(x=>x.t==='bl')&&r.itens['2027-03-02'].some(x=>x.t==='rev'),J(Object.entries(r.itens).map(([k,L])=>k.slice(5)+':'+L.map(x=>x.t+x.min).join(','))))});
run('D6',()=>{const r=M3.planR(base({cap:[10,10,10,10,10,0,0],rev:d=>d==='2027-03-01'?30:0,revAtras:()=>true}),M3.PAR3,nid);const d=r.itens['2027-03-01'];
 ok('D6 Dia de 10 min com revisão atrasada: atividade útil (revisão curta), sem passar de 10 min',soma(d)<=10&&d.length>0,J(d))});
run('D7',()=>{const P3=M3.PAR3;const E={rP:0.5,rQ:3,fixQ:20,rL:null,aulas:[{id:'a1',rest:40,tot:80,cad:true,leiN:0,leiW:0,semFix:0}],pend:[{t:'rev',aid:'r1',est:30,desde:'2027-02-01'},{t:'rev',aid:'r2',est:30,desde:'2027-02-02'}]};
 const s=M3.seqBloco(E,60,P3,'2027-03-01').seq;const rv=s.filter(x=>x.t==='rev'&&x.cabe).reduce((a,x)=>a+x.est,0);
 ok('D7 Proteção do avanço: revisões não tomam o bloco inteiro (avanço teórico continua na missão)',s.some(x=>x.t==='pdf'||x.t==='lac')&&rv<60,J(s.map(x=>[x.t,x.est,x.cabe])))});

run('D8',()=>{const a=R4.sobrecargaR([{atraso:3,min:20},{atraso:16,min:15}],48,P),b=R4.sobrecargaR([{atraso:2,min:30}],48,P),c=R4.sobrecargaR([{atraso:5,min:100},{atraso:6,min:60}],48,P);
 ok('D8 Sobrecarga estrutural sinalizada (atraso >14 dias ou acúmulo > 3 dias do limite de revisão), sem mudar o limite de 40%',a.flag&&!b.flag&&c.flag&&c.dias===4,J([a,b,c]))});
run('B22',()=>{const leg=[{s:'t',n:1,d:'2027-03-02',v4:false,k:'rev',ev:{},sid:'X'},{s:'t',n:2,d:'2027-03-02',v4:false,k:'rev',ev:{},sid:'X'}];const p=unidade(U('t','2027-03-01',[[1,20]]),leg,P)[0];
 ok('B22 Migração: R1 e R2 antigas concluídas juntas no mesmo dia mantêm a R3 em aquisição+30 (sem pendência nova ao abrir)',p.due==='2027-03-31'&&p.hist.length===2,J({due:p.due,h:p.hist.length}))});
run('B23',()=>{const a=avalia({q:1,ac:1},P),b=avalia({q:2,ac:2},P),c=avalia({q:1,ac:0},P),d=avalia({q:3,ac:3},P);
 ok('B23 Autoauditoria: 1–2 questões acertadas não sustentam crescimento (não verificada); 1 errada só desce um degrau; 3+ já é sinal preliminar',a.cls==='N'&&b.cls==='N'&&c.cls==='d'&&d.cls==='b',J([a.cls,b.cls,c.cls,d.cls]))});
run('B24',()=>{const leg={s:'t',n:1,d:'2027-03-02',v4:false,k:'rev',ev:{},sid:'L1'},fx={s:'t',d:'2027-03-08',v4:true,k:'fix',ev:{q:20,ac:18},sid:'F'};const p=unidade(U('t','2027-03-01',[[1,20]]),[leg,fx],P)[0];
 ok('B24 Migração: fixação antiga não altera o calendário de um trecho que só tem revisões antigas (vencimento mantido até a 1ª revisão nova)',p.due==='2027-03-08'&&p.hist.length===1,J({due:p.due,h:p.hist.length}))});
/* ===== correções finais da etapa 4 ===== */
run('K1',()=>{const a=avalia({q:200,ac:119},P),b=avalia({q:200,ac:159},P),c=avalia({q:200,ac:160},P),d=avalia({q:200,ac:120},P);
 ok('K1 Percentual exato: 119/200 = 59,5% é crítico; 159/200 = 79,5% é intermediário; 80% e 60% exatos já mudam de faixa; arredondado só na exibição',a.cls==='D'&&b.cls==='M'&&c.cls==='B'&&d.cls==='M'&&a.ret.p===60&&a.ret.pe===59.5,J([a,b].map(x=>[x.cls,x.ret.p,x.ret.pe])))});
run('K2',()=>{const L=[{q:-5,ac:2},{q:10.5,ac:9},{q:10,ac:11},{q:10,ac:-1},{q:10,ac:8.5},{q:12,ac:null},{q:12,ac:''}].map(e=>avalia(e,P));
 ok('K2 Registros inconsistentes (negativos, fracionários, acertos > questões) e questões sem acertos não viram desempenho (nem zero)',L.every(x=>x.cls==='N'&&x.ret.p==null),J(L.map(x=>[x.cls,x.ret.inv||0])))});
run('K3',()=>{const g=avalia({q:12,ac:12,esc:'grupo'},P),f=avalia({q:20,ac:19,esc:'geral'},P),u=avalia({q:12,ac:12},P);const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:12,ac:12,esc:'grupo'})],P)[0];
 ok('K3 Revisão agrupada ou escopo desconhecido: 10+ questões valem como evidência do conjunto (sinal), não objetiva de cada unidade; 1 → 3 dias, não 7',g.cls==='b'&&g.ret.tipo==='conj'&&f.cls==='b'&&u.cls==='B'&&p.I===3,J([g.cls,f.cls,u.cls,p.I]))});
run('K4',()=>{const a=avalia({q:12,ac:12,lei:1,av:'parc'},P),b=avalia({q:12,ac:3,lei:1},P);
 ok('K4 Dispositivo de lei: questões da sessão não são atribuídas a ele (só a autoavaliação)',a.cls==='m'&&a.ret.tipo==='perc'&&b.cls==='N',J([a.cls,b.cls]))});
run('K5',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-01',{q:12,ac:12})],P)[0];const q=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:10,ac:9}),C('t','2027-03-04',{q:10,ac:10})],P)[0];
 ok('K5 Contato antes da data prevista (no dia do estudo, ou longe do vencimento) conta, mas não amplia o intervalo; uma atividade não sobe vários níveis',p.I===1&&p.why==='cedo'&&p.due==='2027-03-02'&&q.I===7&&q.why==='cedo',J([[p.I,p.why],[q.I,q.why,q.due]]))});
run('K6',()=>{const fx=(s,d)=>({s,d,v4:true,k:'fix',ev:{q:20,ac:20},sid:'fx'+d});const a=unidade(U('t','2027-03-01',[[1,20]]),[fx('*','2027-03-02')],P)[0],b=unidade(U('t','2027-03-01',[[1,20]]),[fx('t','2027-03-02')],P)[0],c=unidade(U('t','2027-03-01',[[1,20]]),[fx('outro','2027-03-02')],P)[0];
 ok('K6 Fixação só atende a revisão da unidade indicada como escopo inequívoco; com evidência geral (1 → 3, não 7); fixação de outro trecho não beneficia',a.hist.length===0&&b.hist.length===1&&b.I===3&&b.ret.tipo==='conj'&&c.hist.length===0,J([a.hist.length,b.I,b.ret.tipo,c.hist.length]))});
run('K7',()=>{const h='2027-05-01';const velha=R4.prioR({due:'2027-03-20',cls:'B',queda:false,err:0,I:14},h,P),nova=R4.prioR({due:'2027-04-16',cls:'D',queda:true,err:1,I:3},h,P);
 ok('K7 Proteção contra abandono: revisão de manutenção atrasada 42 dias passa à frente de uma com dificuldade e queda atrasada 15 dias (o atraso acima de 14 dias continua somando)',velha.s>nova.s,J([velha,nova]))});
run('K8',()=>{let st={n:0,d:null,baixo:0};const seq=[[1,'2027-03-01'],[2,'2027-03-02'],[2,'2027-03-03'],[0,'2027-03-04'],[2,'2027-03-05'],[0,'2027-03-06'],[0,'2027-03-07'],[0,'2027-03-08'],[0,'2027-03-09'],[0,'2027-03-09']];const o=[];
 for(const[a,d]of seq){st=R4.orcR(st,a,d,P);o.push(st.n)}
 ok('K8 Orçamento adaptativo: sobe um nível por dia (60% só depois de um dia em 50%), desce um nível a cada 2 dias seguidos abaixo, sem oscilar; a mesma data não reavalia',J(o)===J([1,2,2,2,2,2,1,1,0,0]),J(o))});
run('K9',()=>{const capN=R4.capNR([120,0,120,0,60,0,0],P);const a=R4.alvoOrcR([{atraso:3,min:20}],capN,P),b=R4.alvoOrcR([{atraso:8,min:20}],capN,P),c=R4.alvoOrcR([{atraso:2,min:3.5*capN}],capN,P),d=R4.alvoOrcR([],capN,P);
 ok('K9 Capacidade normal usa só dias com tempo (média 100 → 40 min/dia); alvo moderado com atraso > 7 dias ou acúmulo > 2 dias; elevado com > 3 dias ou > 14 dias; sem pendência, normal',capN===40&&a.n===0&&b.n===1&&c.n===2&&d.n===0,J([capN,a.n,b.n,c.n,d.n]))});
run('K10',()=>{const capN=40;ok('K10 Sobrecarga estrutural só é reconhecida no nível de 60% e com acúmulo acima do que 60% cobriria',R4.estruturalR(2,[{min:200}],capN,P)&&!R4.estruturalR(2,[{min:150}],capN,P)&&!R4.estruturalR(1,[{min:400}],capN,P))});
run('K11',()=>{const s=erroSt({id:'e',data:'2027-01-10',acertos:2},P);ok('K11 Caderno: confirmações antigas sem data ficam marcadas como legado (não como recuperações espaçadas comprovadas)',s.contLeg===2&&s.leg&&s.hist.length===0,J(s))});
/* ===== autoauditoria das correções finais: tentativas de provocar falhas ===== */
run('Z1',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:12,ac:12}),C('t','2027-03-09',{q:10,ac:9,av:'dif'})],P)[0];
 ok('Z1 Evidência contraditória (90% nas questões, "tive dificuldade"): não amplia (fica em 7), marcada como contraditória',p.cls==='X'&&p.I===7,J([p.cls,p.I,p.due]))});
run('Z2',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:12,ac:12}),C('t','2027-03-02',{q:12,ac:12},{sid:'b'})],P)[0];
 ok('Z2 Dois contatos no mesmo dia (duplicata ou dois aparelhos): conta um só, sem promover dois níveis',p.hist.length===1&&p.I===7,J([p.hist.length,p.I]))});
run('Z3',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:12,ac:12}),C('t','2027-03-29',{q:12,ac:11})],P)[0];
 ok('Z3 Atraso não é prova de esquecimento: revisão feita 20 dias depois do vencimento, com bom desempenho, sobe um degrau (7 → 14), contado do contato real',p.I===14&&p.due==='2027-04-12',J([p.I,p.due]))});
run('Z4',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:30,ac:30})],P)[0];
 ok('Z4 Um contato excelente (30/30) não salta além da exceção 1 → 7 (nada de 1 → 14 ou 30)',p.I===7,J([p.I]))});
run('Z5',()=>{const p=unidade(U('t','2027-03-01',[[1,20]]),[C('t','2027-03-02',{q:12,ac:12}),C('t','2027-03-09',{q:12,ac:12,esc:'grupo'})],P)[0];
 ok('Z5 Depois de um 1 → 7 objetivo, uma revisão agrupada favorável cresce um degrau só (7 → 14), sem salto pela evidência do conjunto',p.I===14,J([p.I,p.cls]))});
if(process.env.FALCO_FORCAR_FALHA)ok('Falha proposital',false);
const f=R.filter(x=>!x.ok);console.log(`\n${R.length-f.length}/${R.length} aprovados`);
fs.writeFileSync(process.env.OUT||'/tmp/e21/e4/resultado-suite4p.json',J(R,null,1));process.exit(f.length?1:0);
