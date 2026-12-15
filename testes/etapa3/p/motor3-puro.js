/* ===================== ETAPA 3: MOTOR METODOLÓGICO CENTRAL (núcleo puro) =====================
   Camadas da FALCO a partir desta etapa:
     1. Evidências de aprendizagem: EA(aula) — inalterada, continua sendo a única leitura do histórico.
     2. Este núcleo: funções puras. Recebem números e listas, devolvem decisões. Não leem o Firebase, o catálogo,
        nomes de matérias, de aulas ou do concurso. Com as mesmas entradas e a mesma data, a saída é a mesma.
     3. Adaptador FALCO (motor3.js): monta as entradas a partir do catálogo, do histórico e dos ajustes.
     4. Telas: painel, missão, semana e registro só exibem o que o motor decidiu.
   Parâmetros: PAR3. São hipóteses iniciais documentadas, não dados oficiais do concurso; podem ser trocados em
   cfg().par sem mexer no código. */
const PAR3={
 /* desempenho e domínio */
 crit:60,bom:80,          // abaixo de 60% crítico; 60 a 79% em desenvolvimento; a partir de 80% bom
 amQ:30,amDias:2,         // amostra mínima para classificar: 30 questões pertinentes em 2 dias distintos
 retQ:10,retDias:7,       // retenção: 10+ questões de revisão/reforço feitas 7+ dias depois da 1ª fixação
 prevQ:30,prevDias:2,prevPct:80, // conhecimento prévio: diagnóstico com 30+ questões, 2+ dias, 80%+
 /* ritmo individual */
 ritSes:3,ritMin:60,ritPag:30,ritCorte:3, // 3 sessões válidas, 60+ min e 30+ páginas novas; descarta sessões com ritmo 3x acima/abaixo da mediana
 novaFrac:0.8,            // sessão de leitura só entra no ritmo se 80%+ das páginas forem novas (releitura não conta)
 maxMin:600,              // sessão com mais de 10 h é tratada como registro inconsistente
 qMin:3,                  // estimativa inicial: 3 min por questão (com correção) até haver ritmo próprio
 leiUn:3,                 // estimativa inicial: 3 min por dispositivo (unidade de leitura) até haver ritmo próprio
 /* orçamento de tempo */
 revFrac:0.4,             // revisões ocupam no máximo 40% do dia quando dividem o dia com o ciclo
 revPag:0.5,revMinG:10,revMaxG:45, // estimativa de revisão: 0,5 min por página do trecho, de 10 a 45 min por aula
 minBloco:25,             // não abre um bloco com menos de 25 min livres no dia
 minUtil:20,              // tempo mínimo para iniciar uma nova atividade útil dentro do bloco
 fixFrac:0.25,fixMin:20,  // fixação estimada: 25% do tempo de leitura da aula, no mínimo 20 min
 semContato:21            // matéria do ciclo sem contato há 21+ dias é sinalizada
};
const med3=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
const add3=(s,n)=>{const[y,m,d]=s.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d+n));return t.toISOString().slice(0,10)};
const dif3=(a,b)=>Math.round((Date.UTC(...a.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(...b.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);

/* RITMO. am = [{u: unidades (páginas novas, questões ou dispositivos), min}].
   Fórmula: r = Σu / Σmin das sessões válidas, depois de descartar as atípicas (ritmo da sessão fora de
   [mediana/3, mediana×3]). Sem 3 sessões válidas, 60 min e o mínimo de unidades: null (estimativa indisponível). */
function ritmoR(am,P,minU){const ok0=am.filter(x=>x.min>=5&&x.min<=P.maxMin&&x.u>0);if(ok0.length<P.ritSes)return null;
 const m0=med3(ok0.map(x=>x.u/x.min));const ok=ok0.filter(x=>x.u/x.min<=m0*P.ritCorte&&x.u/x.min>=m0/P.ritCorte);
 const U=ok.reduce((s,x)=>s+x.u,0),M=ok.reduce((s,x)=>s+x.min,0);if(ok.length<P.ritSes||M<P.ritMin||U<(minU||1))return null;
 return{v:U/M,n:ok.length,desc:am.length-ok.length,U,M}}

/* DESEMPENHO. qs = questões pertinentes à aula [{q,ac,data,fin}] (o adaptador já tirou caderno inteiro,
   caderno por abrangência, diagnóstico e treino de prova). Cobertura, fixação, desempenho, retenção e
   confiança ficam separados: um não deduz o outro. Repetição das mesmas questões não é identificável (o TEC
   não informa questão a questão): por isso a amostra exige dias distintos e a confiança nunca é "alta" sem 3 dias. */
function domR(qs,P){const rel=qs.filter(x=>+x.q>0);const q=rel.reduce((s,x)=>s+(+x.q),0),ac=rel.reduce((s,x)=>s+(+x.ac||0),0);
 const dias=new Set(rel.map(x=>x.data)).size,p=q?Math.round(ac/q*100):null,am=q>=P.amQ&&dias>=P.amDias;
 const cls=!q?'sem':!am?'insuf':p<P.crit?'crit':p<P.bom?'dev':'bom';
 const fx=rel.filter(x=>x.fin==='fix').map(x=>x.data).sort()[0]||null;
 const R=fx?rel.filter(x=>x.fin!=='fix'&&dif3(x.data,fx)>=P.retDias):[];const rq=R.reduce((s,x)=>s+(+x.q),0),rac=R.reduce((s,x)=>s+(+x.ac||0),0),rp=rq?Math.round(rac/rq*100):null;
 const ret=!rq?'nao':rq<P.retQ?'insuf':rp>=P.bom?'ok':'baixa';
 const conf=!q?null:am&&dias>=3?'alta':am?'media':'baixa';
 return{q,ac,p,dias,cls,conf,am,ret:{q:rq,ac:rac,p:rp,st:ret},consol:cls==='bom'&&ret==='ok'}}

/* CONHECIMENTO PRÉVIO. Só diagnóstico específico da aula. Validado exige a mesma amostra do domínio e 80%+.
   Nunca conclui teoria, nunca vira página lida, nunca gera revisão: só muda a recomendação (leitura objetiva). */
function prevR(qs,P){const d=qs.filter(x=>x.fin==='diag'&&+x.q>0);const q=d.reduce((s,x)=>s+(+x.q),0),ac=d.reduce((s,x)=>s+(+x.ac||0),0);
 if(!q)return null;const dias=new Set(d.map(x=>x.data)).size,p=Math.round(ac/q*100);
 return{q,ac,p,dias,st:q>=P.prevQ&&dias>=P.prevDias&&p>=P.prevPct?'valid':'insuf',em:d.map(x=>x.data).sort().pop()}}

/* CAPACIDADE: a disponibilidade diária vale como limite de cada dia e a semanal como limite da soma. Se a soma dos
   dias passar do limite semanal, todos os dias são reduzidos na mesma proporção (múltiplos de 5 min). */
function capR(dias,limSem){const t=dias.reduce((s,x)=>s+x,0);if(!limSem||t<=limSem)return dias.slice();const f=limSem/t;const c=dias.map(x=>Math.floor(x*f/5)*5);return c}
/* PLANO DA SEMANA. Entradas: ini (segunda), from (primeiro dia a planejar), cap[7] (minutos disponíveis por dia),
   usado{data:min já feitos}, ev{dia:[eventos da fase]}, semEventos, ciclo[{m,h}], pos, parcial (min já feitos do
   bloco atual), rev(data)->min de revisão que vencem até a data e ainda não foram planejadas, revAtras(data),
   pend[eventos que não couberam antes]. Regras, nesta ordem:
   1. nada passa da capacidade do dia (a soma nunca ultrapassa cap - usado);
   2. eventos da fase (simulado, redação) entram só se couberem; senão tentam o dia seguinte e, no fim, ficam no déficit;
   3. revisões vencidas usam até revFrac do dia quando há espaço para o ciclo; num dia curto, só ocupam o dia se
      já estiverem atrasadas; o que não couber passa para o dia seguinte e aparece no déficit (nunca é apagado);
   4. o resto do dia segue o ciclo, a partir do bloco atual e do tempo já feito dele (o bloco pode atravessar dias);
   5. sem revisão vencida não há reserva de revisão. */
function planR(I,P,nid){const c=I.ciclo||[],it={},def=[];if(!c.length)return{itens:it,end:{pos:0,parcial:0},def};
 let pos=(I.pos||0)%c.length,rest=c[pos].h*60-(I.parcial||0);if(rest<=0){pos=(pos+1)%c.length;rest=c[pos].h*60}
 let pend=[...(I.pend||[])],carry=0;
 for(let d=0;d<7;d++){const dt=add3(I.ini,d);if(dt<I.from)continue;let left=Math.max(0,(I.cap[d]||0)-((I.usado||{})[dt]||0));const L=[];
  const evs=(!I.semEventos||dt>I.from)?((I.ev||{})[d]||[]):[];const nx=[];
  for(const e of [...pend,...evs]){if(e.min<=left){L.push({id:nid(),...e});left-=e.min}else nx.push(e)}pend=nx;
  const need=(I.rev?I.rev(dt):0)+carry;let rv=0;
  if(need>0&&left>0){if(left>=P.minBloco+P.revMinG)rv=Math.min(need,Math.max(P.revMinG,Math.floor(left*P.revFrac/5)*5));
   else if(I.revAtras&&I.revAtras(dt))rv=Math.min(need,left);
   if(rv>0){rv=Math.round(rv);L.push({id:nid(),t:'rev',min:rv});left-=rv}}
  carry=Math.max(0,need-rv);
  let g=0;while(left>=Math.min(P.minBloco,rest)&&left>0&&g++<60){const ch=Math.min(rest,left),ult=ch>=rest;
   L.push({id:nid(),t:'bl',m:c[pos].m,min:Math.round(ch),bi:pos,ult});left-=ch;rest-=ch;
   if(rest<=0){pos=(pos+1)%c.length;rest=c[pos].h*60}}
  it[dt]=L}
 if(carry>0)def.push({t:'rev',min:Math.round(carry)});pend.forEach(e=>def.push({...e,nao:1}));
 return{itens:it,end:{pos,parcial:c[pos].h*60-rest},def}}

/* PROJEÇÃO do conteúdo dos blocos futuros (o que provavelmente cabe em cada bloco).
   blocos: [{id,m,min}] em ordem; est[m] = {r: páginas/min ou null, aulas:[{id,rest,tot,cad,lei}]} (aulas ainda
   sem teoria concluída, na ordem do edital). Sem ritmo conhecido, a quantidade de páginas fica em aberto e não há
   transição de aula. A projeção nunca grava nada: é recalculada a cada novo registro. */
function projR(blocos,est,P){const st={},out={};
 for(const b of blocos){const E=est[b.m];if(!E){out[b.id]=[];continue}const s=st[b.m]||(st[b.m]={i:0,rest:E.aulas.map(a=>a.rest)});
  let left=b.min;const seq=[];let g=0;
  while(left>0&&g++<20){const a=E.aulas[s.i];if(!a)break;
   if(s.rest[s.i]==null||!E.r){seq.push({t:'teo',aid:a.id,pg:null});break}
   const need=s.rest[s.i]/E.r;
   if(need>left){const pg=Math.max(0,Math.floor(left*E.r));seq.push({t:'teo',aid:a.id,pg});s.rest[s.i]-=pg;left=0;break}
   seq.push({t:'teo',aid:a.id,pg:s.rest[s.i],fim:1});left-=need;s.rest[s.i]=0;
   if(a.cad&&left>=P.minUtil){const fm=Math.min(left,Math.max(P.fixMin,(a.tot||0)/E.r*P.fixFrac));seq.push({t:'fix',aid:a.id,min:Math.round(fm)});left-=fm}
   if(a.lei>0&&left>=P.minUtil){const lm=Math.min(left,a.lei*P.leiUn);seq.push({t:'lei',aid:a.id,min:Math.round(lm)});left-=lm}
   s.i++;if(left<P.minUtil)break}
  out[b.id]=seq}
 return out}
