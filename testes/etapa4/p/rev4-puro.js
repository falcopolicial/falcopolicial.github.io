/* ===================== ETAPA 4: NÚCLEO DE REVISÕES ADAPTATIVAS (puro) =====================
   Funções puras: recebem unidades, contatos e números; devolvem estado, intervalo, prioridade e estimativa.
   Não leem o Firebase, o catálogo, nomes de matérias, de aulas ou do concurso. Mesma entrada → mesma saída.
   Camadas separadas: avalia (evidência → classe), proxI (classe → próximo intervalo), unidade (histórico → estado),
   prioR (estado → prioridade), estR (escopo → esforço). O encaixe na disponibilidade é do planejador da etapa 3. */
const REV4=(()=>{
const PAR4={escada:[1,3,7,14,30,45,60],qObj:10,qPrel:3,crit:60,bom:80,capPerc:30,legDT:[1,7,30],legMan:45,
 tol:[[1,0],[3,1],[7,2],[14,3],[30,7]],tolMax:10,
 errGaps:[1,7,30],errTol:[0,2,10],errArq:3,errMin:2,
 revPag:0.5,revSint:10,revLeiDisp:1,revLeiFrac:0.5,revMinG:10,revMaxG:45,paceMin:5,
 atrasoMax:14,starve:14,
 orc:[0.4,0.5,0.6],orcMod:{dias:2,atraso:7},orcAlto:{dias:3,atraso:14},orcDesce:2,
 porque:{ini:'primeira revisão, 1 dia após o estudo',leg:'calendário anterior mantido até o próximo contato',cresce:'intervalo ampliado: bom desempenho',
  manut:'manutenção do conteúdo consolidado',mantem:'intervalo mantido: evidência insuficiente para ampliar',medio:'intervalo curto: desempenho intermediário',
  reduz:'antecipada: dificuldade no último contato',queda:'antecipada: queda recente de desempenho',contra:'intervalo mantido: evidências contraditórias',cedo:'intervalo mantido: contato antes da data prevista'}};
const D0=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));
const addR=(s,n)=>new Date(D0(s)+n*864e5).toISOString().slice(0,10);
const difR=(a,b)=>Math.round((D0(a)-D0(b))/864e5);
/* faixas de páginas [[de,ate],...] */
const uniR=L=>{const s=(L||[]).map(x=>[+x[0],+x[1]]).filter(x=>x[1]>=x[0]).sort((a,b)=>a[0]-b[0]);const o=[];for(const x of s){const u=o[o.length-1];if(u&&x[0]<=u[1]+1)u[1]=Math.max(u[1],x[1]);else o.push(x.slice())}return o};
const plenR=L=>uniR(L).reduce((s,x)=>s+x[1]-x[0]+1,0);
const interR=(A,B)=>{const o=[];for(const a of uniR(A))for(const b of uniR(B)){const de=Math.max(a[0],b[0]),ate=Math.min(a[1],b[1]);if(ate>=de)o.push([de,ate])}return uniR(o)};
const menosR=(A,B)=>{let o=uniR(A);for(const b of uniR(B)){const n=[];for(const a of o){if(b[1]<a[0]||b[0]>a[1]){n.push(a);continue}if(a[0]<b[0])n.push([a[0],b[0]-1]);if(a[1]>b[1])n.push([b[1]+1,a[1]])}o=n}return o};
const tolR=(I,P)=>{for(const[x,t]of(P||PAR4).tol)if(I<=x)return t;return(P||PAR4).tolMax};
const nivel=(p,P)=>p<P.crit?0:p<P.bom?1:2;
/* 1. evidência de um contato → classe e retenção observada (sem nota inventada) */
/* quantidades válidas: inteiros, sem negativos, acertos ≤ questões. Registro inconsistente não vira desempenho. */
function qv4(ev){const q=Number(ev.q),a=ev.ac;if(!(q>0)||!Number.isInteger(q))return{q:0,ac:null,inv:ev.q!=null&&ev.q!==0&&ev.q!==''&&!(q>=0&&Number.isInteger(q))};
 if(a==null||a===''||ev.sa)return{q,ac:null};const n=Number(a);if(!Number.isInteger(n)||n<0||n>q)return{q,ac:null,inv:true};return{q,ac:n}}
/* 1. evidência de um contato → classe e retenção observada (sem nota inventada). Percentual EXATO nas decisões;
   arredondado só para exibir. esc: 'unid' (questões do próprio escopo), 'grupo' (revisão agrupada) ou 'geral' (escopo
   das questões desconhecido): nos dois últimos, 10+ questões não valem como evidência objetiva de cada unidade. */
function avalia(ev,P){P=P||PAR4;ev=ev||{};const V=qv4(ev),qv=ev.lei?0:(V.ac!=null?V.q:0);const pe=qv?100*V.ac/qv:null,p=pe==null?null:Math.round(pe);
 const per=ev.av==='dif'?0:ev.av==='parc'?1:ev.av==='bem'?2:null,conj=ev.esc==='grupo'||ev.esc==='geral';const x={...(V.inv?{inv:1}:{}),...(conj&&qv?{esc:ev.esc}:{})};
 if(qv>=P.qObj&&!conj){const n=nivel(pe,P);if(n===2&&per===0)return{cls:'X',ret:{tipo:'obj',niv:n,p,pe,q:qv,av:ev.av||null}};return{cls:['D','M','B'][n],ret:{tipo:'obj',niv:n,p,pe,q:qv,av:ev.av||null}}}
 if(qv>0){const n=nivel(pe,P),t=conj?'conj':'prelim';/* amostra mínima (1–2 questões) acertada não sustenta crescimento sozinha */if(per==null)return{cls:qv<P.qPrel&&n>0?'N':['d','m','b'][n],ret:{tipo:t,niv:n,p,pe,q:qv,...x}};
  if(Math.abs(n-per)===2)return{cls:'X',ret:{tipo:t,niv:Math.min(n,per),p,pe,q:qv,av:ev.av,...x}};const m=Math.min(n,per);return{cls:['P','m','b'][m],ret:{tipo:t,niv:m,p,pe,q:qv,av:ev.av,...x}}}
 if(per!=null)return{cls:['P','m','b'][per],ret:{tipo:'perc',niv:per,p:null,av:ev.av,...x}};
 return{cls:'N',ret:{tipo:'nv',niv:null,p:null,...x}}}
const FAV=c=>c==='B'||c==='b';
/* 2. classe → próximo intervalo (um degrau no máximo para cima) */
function proxI(I,cls,prev,P){P=P||PAR4;const E=P.escada,up=x=>E.find(y=>y>x)||E[E.length-1],down=x=>[...E].reverse().find(y=>y<x)||E[0];const pf=prev&&prev.length&&FAV(prev[prev.length-1]);
 switch(cls){
  case'B':if(I>=E[E.length-1])return{I:E[E.length-1],why:'manut'};return{I:I<7?7:up(I),why:'cresce'};
  case'b':{let n=I<3?3:pf?Math.min(up(I),P.capPerc):I;if(n<I)n=I;return{I:n,why:n>I?'cresce':'mantem'}}
  case'M':case'm':{const n=I<3?3:Math.min(I,7);return{I:n,why:'medio'}}
  case'D':{const n=I<=3?1:3,q=!!(prev&&prev.some(FAV))||I>=14;return{I:n,why:q?'queda':'reduz',queda:q}}
  case'P':return{I:I<=3?1:3,why:'reduz'};
  case'd':return{I:down(I),why:'reduz'};
  case'X':return{I:Math.min(I,7),why:'contra'};
  default:return{I,why:'mantem'}}}
/* 3. histórico de uma unidade → partes com estado (revisão parcial divide; o resto mantém a data original)
   u: {id, ini, pg:[[de,ate]]|[]}; contatos: [{s, d, v4, k:'rev'|'fix', ev:{q,ac,av}, sid, pg?}] */
function unidade(u,contatos,P){P=P||PAR4;const nova=(id,pg)=>({id,pg:uniR(pg||[]),ini:u.ini,ult:u.ini,I:1,due:addR(u.ini,1),hist:[],legC:0,v4:false,why:'ini',cls:null,ret:{tipo:'nv',niv:null,p:null},queda:false});
 const parts=[nova(u.id,u.pg)];
 const L=(contatos||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)||(a.k==='fix')-(b.k==='fix')||String(a.sid).localeCompare(String(b.sid)));
 const aplica=(p,c,ev)=>{/* revisões antigas: uma por nível (R1, R2... podiam ser feitas juntas); novas: uma por dia e por sessão */
  if(!c.v4?p.hist.some(h=>h.leg&&h.n===c.n&&c.n!=null):p.hist.some(h=>h.d===c.d||h.sid===c.sid))return;
  if(!c.v4){p.legC++;p.ult=c.d;p.hist.push({d:c.d,sid:c.sid,leg:1,n:c.n,k:c.k||'rev',cls:'N'});
   if(!p.v4){p.I=[1,7,30,45][Math.min(p.legC,3)];p.due=p.legC<3?addR(u.ini,P.legDT[p.legC]):addR(c.d,P.legMan);p.why='leg';return}
   const r=proxI(p.I,'N',[],P);p.I=r.I;p.due=addR(c.d,r.I);p.why=r.why;return}
  const a=avalia(ev,P),prev=p.hist.filter(h=>!h.leg).map(h=>h.cls);const Icur=p.v4?p.I:[1,7,30,45][Math.min(p.legC,3)];let r=proxI(Icur,a.cls,prev,P);
  /* contato antes da tolerância do vencimento (ex.: no próprio dia do estudo): conta como contato, mas não amplia o intervalo */
  if(c.d<addR(p.due,-tolR(p.I,P))&&r.I>Icur)r={I:Icur,why:'cedo'};
  p.v4=true;p.I=r.I;p.ult=c.d;p.due=addR(c.d,r.I);p.why=r.why;p.cls=a.cls;p.ret=a.ret;p.queda=!!r.queda;
  p.hist.push({d:c.d,sid:c.sid,k:c.k||'rev',cls:a.cls,I:r.I,why:r.why,ret:a.ret,...(c.pg?{pg:uniR(c.pg)}:{})})};
 for(const c of L){if(c.d<=u.ini&&c.k==='fix')continue;if(c.d<u.ini)continue;
  if(c.k==='fix'){/* fixação/reforço: só quando o adaptador indica esta unidade como o único conteúdo possível (c.s = id),
     em dia posterior, com 10+ questões e já perto do vencimento. O escopo das questões do TEC é desconhecido: evidência geral */
   if(c.s!==u.id)continue;const ev={...c.ev,esc:'geral'};if(qv4(c.ev).q<P.qObj||qv4(c.ev).ac==null)continue;parts.forEach(p=>{if((!p.legC||p.v4)&&c.d>p.ult&&c.d>=addR(p.due,-tolR(p.I,P)))aplica(p,c,ev)});continue}
  const p=parts.find(x=>x.id===c.s);if(!p)continue;
  if(c.pg&&c.pg.length&&p.pg.length){const rv=interR(c.pg,p.pg);if(!plenR(rv))continue;const rest=menosR(p.pg,rv);
   if(plenR(rest)&&!p.hist.some(h=>h.d===c.d)){const r={...p,id:p.id+'~'+c.sid,pg:rest,hist:p.hist.slice()};parts.push(r);p.pg=rv}}
  aplica(p,c,c.ev)}
 parts.forEach(p=>{p.n=p.hist.length+1;p.cons=p.I>=45&&p.cls==='B'});return parts}
/* 4. prioridade de um grupo (aula) — determinística, com motivo curto */
function prioR(g,hoje,P){P=P||PAR4;const at=Math.max(0,difR(hoje,g.due));const dif=['D','P','d','X'].includes(g.cls),med=['M','m'].includes(g.cls);
 const s=Math.min(at,P.atrasoMax)+(at>P.starve?10+(at-P.starve):0)+(dif?6:0)+(g.queda?4:0)+(med?3:0)+(g.err?2:0);
 const why=g.queda?'queda recente de desempenho':dif?'dificuldade no último contato':at>P.starve?`atrasada há ${at} dias`:g.err?'erros do caderno para recuperar':med?'desempenho intermediário no último contato':
  g.prim?'primeira revisão do trecho':at>0?`atrasada há ${at} dia${at>1?'s':''}`:g.I>=45?'manutenção do conteúdo consolidado':'vence hoje';
 return{s,why}}
/* 5. esforço estimado (estrutura, não texto) */
function estR(x,P){P=P||PAR4;const pg=+x.pg||0,ritmo=x.pace||P.revPag;let m=pg*ritmo+(+x.sint||0)*P.revSint+(+x.err||0)*P.errMin;
 const l=x.lei||{};if(l.n>0)m+=l.w>0&&x.rL?Math.max(l.n*0.5,l.w/x.rL*P.revLeiFrac):l.n*P.revLeiDisp;
 if(m<=0)return{min:0,ref:x.pace?'hist':'ref'};return{min:Math.max(P.revMinG,Math.min(P.revMaxG,Math.round(m))),ref:x.pace?'hist':'ref'}}
function ritmoRevR(L,P){P=P||PAR4;const v=(L||[]).filter(x=>x.pg>0&&x.min>0).map(x=>x.min/x.pg).sort((a,b)=>a-b);if(v.length<P.paceMin)return null;
 const m=v.length%2?v[(v.length-1)/2]:(v[v.length/2-1]+v[v.length/2])/2;return Math.round(Math.max(0.2,Math.min(2,m))*100)/100}
/* 5b. sobrecarga estrutural: revisões atrasadas há mais de 14 dias ou atraso acumulado maior que 3 dias do limite de
   revisão. Não muda o limite (40% do dia): só torna visível que a disponibilidade não cobre o ritmo atual. */
function sobrecargaR(L,capRev,P){P=P||PAR4;L=L||[];const at=L.reduce((m,x)=>Math.max(m,x.atraso||0),0),min=L.reduce((s,x)=>s+(x.min||0),0);
 return{flag:at>P.starve||(capRev>0&&min>3*capRev),atrasoMax:at,min,dias:capRev>0?Math.ceil(min/capRev):null}}
/* 5c. ORÇAMENTO ADAPTATIVO (temporário): 40% normal, 50% sobrecarga moderada, 60% elevada e persistente.
   capN = capacidade normal de revisão por dia de estudo (40% da média dos próximos dias com tempo; dias sem tempo não contam).
   alvo: moderada se acúmulo atrasado > 2 dias de capN ou atraso > 7 dias; elevada se > 3 dias ou > 14 dias.
   Sobe um nível por dia (elevada só depois de um dia em moderada: persistência); desce um nível depois de 2 avaliações
   seguidas, em dias distintos, abaixo do nível atual (retorno gradual, sem oscilar). Estrutural: no nível 60% e ainda acima
   do limiar elevado calculado com a capacidade de 60%. */
function capNR(caps,P){P=P||PAR4;const v=(caps||[]).filter(x=>x>0);if(!v.length)return 0;return v.reduce((a,b)=>a+b,0)/v.length*P.orc[0]}
function alvoOrcR(L,capN,P){P=P||PAR4;const at=(L||[]).reduce((m,x)=>Math.max(m,x.atraso||0),0),min=(L||[]).reduce((s,x)=>s+(x.min||0),0);
 const alto=(capN>0&&min>P.orcAlto.dias*capN)||at>P.orcAlto.atraso,mod=(capN>0&&min>P.orcMod.dias*capN)||at>P.orcMod.atraso;return{n:alto?2:mod?1:0,min,at}}
function orcR(prev,alvo,hoje,P){P=P||PAR4;const pv=prev&&prev.d?prev:{n:0,d:null,baixo:0};if(pv.d===hoje)return pv;let n=pv.n||0,baixo=pv.baixo||0;
 if(alvo>n){n=n+1;baixo=0}else if(alvo<n){baixo++;if(baixo>=P.orcDesce){n=n-1;baixo=0}}else baixo=0;return{n,d:hoje,baixo}}
function estruturalR(n,L,capN,P){P=P||PAR4;if(n<2||!(capN>0))return false;const min=(L||[]).reduce((s,x)=>s+(x.min||0),0);return min>P.orcAlto.dias*capN*P.orc[2]/P.orc[0]}
/* 6. caderno de erros: recuperação espaçada em dias distintos (1, 7, 30) */
function erroSt(e,P){P=P||PAR4;const leg=!e.v;const rec=(e.rec||[]).slice().sort((a,b)=>a.d.localeCompare(b.d));
 let cont=e.rec?(+e.a0||0):Math.min(+e.acertos||0,P.errArq),arq=e.rec?!!e.arq0:!!e.arq,ult=e.data,due=addR(e.data,P.errGaps[Math.min(cont,2)]),reat=false;const hist=[];
 for(const r of rec){if(r.ok){const conta=!arq&&r.d>ult&&r.d>=addR(due,-P.errTol[Math.min(cont,2)]);hist.push({d:r.d,ok:1,conta});
   if(conta){cont++;ult=r.d;if(cont>=P.errArq){arq=true;due=null}else due=addR(r.d,P.errGaps[cont])}}
  else{hist.push({d:r.d,ok:0});if(arq)reat=true;arq=false;cont=0;ult=r.d;due=addR(r.d,1)}}
 return{cont,arq,due:arq?null:due,hist,leg,reat,contLeg:e.rec?(+e.a0||0):(leg?Math.min(+e.acertos||0,P.errArq):0)}}
function erroMarca(e,ok,d,P,sid){P=P||PAR4;const base=e.rec?{}:{a0:e.v?0:Math.min(+e.acertos||0,P.errArq),arq0:e.v?0:(e.arq?1:0)};const rec=(e.rec||[]).slice();
 const ult=rec[rec.length-1];if(ult&&ult.d===d&&!!ult.ok===!!ok){const s0=erroSt({...e,...base,rec},P);return{...base,rec,acertos:s0.cont,arq:s0.arq}}
 rec.push({d,ok:ok?1:0,...(sid?{sid}:{})});const s=erroSt({...e,...base,rec},P);return{...base,rec,acertos:s.cont,arq:s.arq}}
return{PAR4,qv4,capNR,alvoOrcR,orcR,estruturalR,sobrecargaR,avalia,proxI,unidade,tolR,prioR,estR,ritmoRevR,erroSt,erroMarca,addR,difR,uniR,plenR,interR,menosR}})();
