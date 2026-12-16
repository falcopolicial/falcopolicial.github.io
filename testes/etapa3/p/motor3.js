/* ===================== ETAPA 3: adaptador FALCO -> motor =====================
   Fronteira entre o núcleo (motor3-puro) e os dados. Tudo o que é específico do concurso atual está em CONC3
   (catálogo de matérias e aulas, cadernos, lei, prazo e pesos). Para outro concurso (etapa 6) basta outro CONC3:
   o núcleo não muda. Nada aqui grava dados: só lê EA(aula), sessões, revisões e ajustes. */
const P3=()=>({...PAR3,...((S.cfg&&S.cfg.par)||{})});
const CONC3={id:'pmdf-soldado',
 materias:()=>MAT,aulas:m=>ordAulas(m),paginas:a=>totPag(a),
 caderno:a=>!!(TEC[a.gran]&&TEC[a.gran][0]),abrangente:a=>!!(TEC[a.gran]&&TEC[a.gran][1]==='A'),
 lei:a=>leiConf(a)?Math.max(0,(EA(a).lei.tot||0)-(EA(a).lei.lidas||0)):0,
 leiPend:a=>{if(!leiConf(a))return[];const L=leiLidas();return(leiDe(a).k||[]).filter(k=>!L.has(k))},
 palavras:k=>LEIPAL[k]||null,
 peso:m=>(S.cfg&&S.cfg.par&&S.cfg.par.peso&&S.cfg.par.peso[m])||null, // sem peso oficial: null (não inventa)
 prova:()=>(S.cfg&&S.cfg.prova)||null};
/* ---- cache das evidências do motor (limpo junto com EA) ---- */
let R3C=null;{const _c=EAC.clear;EAC.clear=()=>{R3C=null;_c()}}
const c3=(k,f)=>{R3C=R3C||{};return k in R3C?R3C[k]:(R3C[k]=f())};
const sesOrd3=L=>[...L].sort((x,y)=>(x.data||'').localeCompare(y.data||'')||((x.ts||0)-(y.ts||0))||String(x.id).localeCompare(String(y.id)));
/* amostras do ritmo: PDF (páginas novas, em ordem cronológica), questões (com correção) e lei (palavras lidas) */
function amostras3(){return c3('am',()=>{const P=P3(),o={pdf:[],q:[],lei:[]};
 S.assuntos.forEach(a=>{const e=EA(a);if(!e)return;const T=e.T;let cov=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];
  sesOrd3(e.teo).forEach(s=>{if(s.mt!=='pdf'||!s.pg)return;const pg=clip([[+s.pg[0],+s.pg[1]]],T),tot=plen(pg),nov=plen(menos(pg,cov));cov=uni([...cov,...pg]);
   if(+s.min>0&&tot>0&&nov>=tot*P.novaFrac)o.pdf.push({m:a.m,u:nov,min:+s.min,d:s.data})})});
 sesOrd3([...S.sessoes.values()]).forEach(s=>{if(!okSes(s)||!(+s.min>0))return;
  if(['questoes','reforco'].includes(s.tipo)&&+s.q>0&&s.fin!=='prova')o.q.push({m:s.m,u:+s.q,min:+s.min,d:s.data});
  if(s.tipo==='lei'&&Array.isArray(s.ld)&&s.ld.length){const w=s.ld.reduce((t,k)=>t+(CONC3.palavras(k)||60),0);o.lei.push({m:s.m,u:w,min:+s.min,d:s.data})}});
 return o})}
/* ritmo por matéria quando houver dados suficientes; senão o geral; senão null (estimativa indisponível) */
function ritmo3(mod,m){return c3('r|'+mod+'|'+(m||''),()=>{const P=P3(),A=amostras3()[mod]||[],mu=mod==='pdf'?P.ritPag:1;const r=m&&ritmoR(A.filter(x=>x.m===m),P,mu);if(r)return{...r,por:'materia'};const g=ritmoR(A,P,mu);return g?{...g,por:'geral'}:null})}
/* ritmo de questões OBSERVADO (min/questão) ou null; a referência inicial (qMin) fica no núcleo e é mostrada como referência */
const minQ3=m=>{const r=ritmo3('q',m);return r?1/r.v:null};
/* questões por fixação típica do aluno (mediana das fixações registradas, com 3+); senão a referência fixQ */
function fixQ3(){return c3('fq',()=>{const L=[...S.sessoes.values()].filter(s=>okSes(s)&&s.fin==='fix'&&+s.q>0).map(s=>+s.q);return L.length>=3?med3(L):null})}
/* ---- desempenho e conhecimento prévio da aula ---- */
const tsS3=s=>s.ts||Date.parse(s.data+'T12:00')||0;
const teoTs3=a=>{const L=EA(a).teo;if(!L.length)return null;return Math.min(...L.map(tsS3))};
const teoData3=a=>{const L=EA(a).teo;if(!L.length)return null;return L.map(s=>s.data).sort()[0]};
/* EVIDÊNCIAS DA AULA: interpretação ÚNICA usada pelo desempenho (dom3), pelo ajuste do ciclo (statsMat3), pelo
   reforço (fila) e pela dificuldade (difNivel3). Separa: questões pertinentes depois do início da teoria (pos), antes
   da teoria (pre), diagnóstico (diag), sem finalidade/registros antigos (ind: só sinal preliminar), sem acertos
   informados (sa). Fora: caderno inteiro, caderno por abrangência, treino de prova. Cada questão pertinente leva o
   escopo do momento em que foi feita: cob (fração da teoria já estudada) e tcAt (teoria já concluída).
   ts = corte no tempo (ajuste do ciclo congelado). */
function evid3(a,ts){return c3('ev|'+a.id+'|'+(ts||''),()=>{const e=EA(a),t0=teoTs3(a),T=e.T,ef=e.efT;
 const teo=sesOrd3(e.teo).filter(s=>!ts||tsS3(s)<=ts);const lp=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];
 const exc=clip(uni((a.px||[]).map(x=>[x.de,x.ate])),T);
 const cobEm=t=>{if(!ef)return null;let c=lp.slice();teo.forEach(s=>{if(s.mt==='pdf'&&s.pg&&tsS3(s)<=t)c=uni([...c,[+s.pg[0],+s.pg[1]]])});return Math.min(1,plen(menos(clip(c,T),exc))/ef)};
 const tcS=e.tc&&e.tc.sid?S.sessoes.get(e.tc.sid):null;const tcTs=tcS?tsS3(tcS):null;
 const tcEm=(t,d)=>!e.tc?false:tcTs!=null?tcTs<=t:(e.tc.d?e.tc.d<d:false);
 const Q=CONC3.abrangente(a)?[]:e.ss.filter(s=>+s.q>0&&s.esc!=='cad'&&s.fin!=='prova'&&(!ts||tsS3(s)<=ts)).map(s=>({q:+s.q,ac:s.sa?null:(+s.ac||0),sa:!!s.sa,data:s.data,ts:s.ts||null,min:s.min,
  fin:s.tipo==='revisao'?'rev':s.tipo==='reforco'?'ref':(s.fin||(s.x===3&&s.tipo==='questoes'?'fix':'ind'))}));
 const rel=x=>['fix','rev','ref'].includes(x.fin);const depois=x=>t0!=null&&(x.ts==null?x.data>=teoData3(a):x.ts>=t0);
 const pos=Q.filter(x=>rel(x)&&depois(x)).map(x=>{const t=x.ts||Date.parse(x.data+'T23:59');return{...x,cob:cobEm(t),tcAt:tcEm(t,x.data)}});
 return{Q,pos,pre:Q.filter(x=>rel(x)&&!depois(x)),ind:Q.filter(x=>x.fin==='ind'),diag:Q.filter(x=>x.fin==='diag'),abr:CONC3.abrangente(a),t0}})}
const qsAula3=a=>evid3(a).Q;
function dom3(a){return c3('d|'+a.id,()=>{const P=P3(),e=EA(a),v=evid3(a);
 const r=domR(v.pos,P,{cob:e.efT?Math.min(1,e.lidas/e.efT):null,tc:!!e.tc});r.abr=v.abr;r.ind=v.ind.length;r.pre=v.pre.reduce((s,x)=>s+x.q,0);return r})}
function prev3(a){return prevR(qsAula3(a),P3(),teoTs3(a),teoData3(a))}
/* páginas estudadas desde a última sessão de questões pertinentes da aula (base da fixação intermediária) */
function semFix3(a){const e=EA(a),v=evid3(a);if(!e.efT)return 0;const lq=v.pos.length?Math.max(...v.pos.map(x=>x.ts||Date.parse(x.data+'T23:59'))):null;
 if(lq==null)return e.lidas;let c=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];e.teo.forEach(s=>{if(s.mt==='pdf'&&s.pg&&tsS3(s)<=lq)c=uni([...c,[+s.pg[0],+s.pg[1]]])});
 const exc=clip(uni((a.px||[]).map(x=>[x.de,x.ate])),e.T);return Math.max(0,e.lidas-plen(menos(clip(c,e.T),exc)))}
/* sinal de reforço (fila) com as mesmas evidências: questões pertinentes depois da teoria + registros antigos sem
   finalidade e a base agregada antiga (estes dois só como sinal preliminar). Questões antes da teoria, diagnóstico,
   caderno inteiro, abrangência e sem acertos informados não entram. */
function qRef3(a){const e=EA(a);if(e.leg||(!e.teo.length&&!e.tc)||CONC3.abrangente(a))return{q:0,ac:0};const v=evid3(a);
 if(a.qBase==null)return{q:+a.q||0,ac:+a.ac||0};/* registro agregado antigo (2.1), sem sessões separáveis */
 let q=+a.qBase||0,ac=+a.acBase||0;
 [...v.pos,...v.ind].forEach(x=>{if(!x.sa){q+=x.q;ac+=x.ac}});return{q,ac}}
/* dificuldade: confirmada (amostra suficiente e crítico, ou queda recente com amostra) x sinal preliminar (regra 2.1) */
function difNivel3(a){const d=dom3(a);if(d.cls==='crit'||d.queda)return'conf';return fila().some(x=>x.id===a.id)?'prelim':null}
const DOMN={sem:'Sem questões',insuf:'Amostra insuficiente',crit:'Desempenho crítico',dev:'Em desenvolvimento',bom:'Bom desempenho'};
const RETN={nao:'Retenção ainda não verificada',insuf:'Retenção: poucas questões depois do estudo',ok:'Retenção confirmada em contato posterior',baixa:'Retenção baixa em contato posterior'};
const pc1=x=>(Math.round(x*10)/10).toString().replace('.',',');
function domTxt(a){const d=dom3(a),P=P3();if(d.abr)return'Caderno por abrangência: os resultados ficam no caderno e não medem esta aula sozinha.';
 if(d.cls==='sem')return'Sem questões desta aula depois do estudo'+(d.pre?` (${d.pre} questões feitas antes da teoria não contam aqui)`:'')+(d.semAc?` · ${d.semAc} questões sem acertos informados (informação insuficiente)`:'')+'.';
 const e=EA(a),pp=x=>Number.isInteger(x)?x:pc1(x);
 const esc=d.esc==='integral'?'':d.cobAval!=null?` · avalia só o trecho estudado (até ${Math.round(d.cobAval*100)}% da teoria quando as questões foram feitas)`:' · escopo das questões desconhecido';
 /* abrangência não comprovada (questões sem a teoria concluída ou escopo desconhecido): estimativa, sem certeza */
 return`${d.esc!=='integral'?'Estimativa de domínio: ':''}${d.bomTrecho?'Bom desempenho no trecho estudado':DOMN[d.cls]}${d.pe!=null?` · ${pp(d.pe)}% em ${d.q} questões, ${d.dias} dia${d.dias>1?'s':''} (acumulado)`:''}${d.cls==='insuf'?` (precisa de ${P.amQ}+ questões em ${P.amDias}+ dias)`:''}${esc}`+
  `${d.queda?` · QUEDA RECENTE: ${pp(d.rec.pe)}% nas últimas ${d.rec.q} questões, reavaliar`:''} · ${RETN[d.ret.st]}${d.consol?' · conteúdo consolidado':''}${d.conf?` · confiança ${d.conf}`:''}${d.dup?' · possível repetição de registro (contado uma vez)':''}${d.semAc?` · ${d.semAc} questões sem acertos informados`:''}${d.ind?` · ${d.ind} registro(s) sem finalidade não contam`:''}`}
/* ---- revisões: minutos por revisão individual (chave estável aula|série|n; um grupo que ganha trechos novos não
   recontabiliza as revisões que já foram planejadas) ---- */
const pgsEsc3=t=>{let n=0;String(t||'').replace(/(\d+)\s*[–-]\s*(\d+)/g,(_,a,b)=>{n+=Math.max(0,b-a+1);return''});return n};
const revK3=(a,r)=>a.id+'|'+(r.s||'')+'|'+r.n;
function revMinRs3(a,rs){const P=P3();const pg=rs.reduce((s,r)=>s+pgsEsc3(escopoRev(a,r)),0);return Math.max(P.revMinG,Math.min(P.revMaxG,Math.round(pg*P.revPag)||P.revMinG))}
function revMin3(g){return revMinRs3(g.a,g.rs)}
function revNecessidade3(){const seen=new Set(),t=today();
 return{rev:dt=>{let m=0;revGrupos(dt<t?t:dt).forEach(g=>{const nov=g.rs.filter(r=>!seen.has(revK3(g.a,r)));if(!nov.length)return;nov.forEach(r=>seen.add(revK3(g.a,r)));m+=revMinRs3(g.a,nov)});return m},
  revAtras:dt=>revGrupos(dt).some(g=>g.rs.some(r=>r.due<dt)),seen}}
/* ---- orçamento ---- */
const capDias3=()=>{const c=S.cfg||{};const dh=Array.isArray(c.diasH)&&c.diasH.length===7;return capR(diasMin(),dh&&c.horasSemana?Math.round(+c.horasSemana*60):null)};
const capSig3=()=>capDias3().join(',');
const minDia3=d=>{let m=0;S.sessoes.forEach(s=>{if(okSes(s)&&s.data===d)m+=+s.min||0});return m};
function minHoje3(){return minDia3(today())}
/* tempo realizado de um item do plano: sessões ligadas ao item ou à missão daquele item */
function feitoItem3(x){const M=missao();let m=minItem(x.id);if(M&&M.it===x.id){let k=0;S.sessoes.forEach(s=>{if(okSes(s)&&s.ms===M.id&&s.item!==x.id)k+=+s.min||0});m+=k}return m}
/* saldo da semana: limite semanal menos o que já foi feito antes de "from" */
function semRest3(ini,from){const tot=capDias3().reduce((s,x)=>s+x,0);let f=0;for(let d=ini;d<from;d=add(d,1))f+=minDia3(d);return Math.max(0,tot-f)}
function semAvanco3(){const t=today();let u=null;S.sessoes.forEach(s=>{if(okSes(s)&&s.tipo==='estudo'&&s.data<t&&(!u||s.data>u))u=s.data});return u?Math.max(0,dif3(t,u)-1):0}
function taf3(){const c=S.cfg||{};const T=c.taf;return T&&+T.min>0?{min:+T.min,dias:[0,2,4],comp:!!T.comp}:null}
/* ---- ajuste moderado do ciclo (congelado para o bloco atual: usa só evidências até o início do bloco) ---- */
function statsMat3(m,ts){const P=P3(),dia=ts?new Date(ts).toISOString().slice(0,10):today();const A=CONC3.aulas(m);let tot=0,lid=0,nao=0,dif=0,pend=0,last=null;
 A.forEach(a=>{const e=EA(a);const L=e.teo.filter(s=>!ts||(s.ts||0)<=ts);if(!e.efT)return;tot+=e.efT;
  const cov=uni(L.filter(s=>s.pg).map(s=>[+s.pg[0],+s.pg[1]]));lid+=Math.min(e.efT,plen(clip(cov,e.efT)));if(!L.length)nao++;
  const d=domR(evid3(a,ts).pos,P,{});if(d.cls==='crit'||d.queda)dif++;/* mesmos critérios de dom3/difNivel3 */
  if(e.fixPend&&e.tc&&e.tc.d&&dif3(dia,e.tc.d)>=P.pendDias)pend++});
 S.sessoes.forEach(s=>{if(okSes(s)&&s.m===m&&(!ts||(s.ts||0)<=ts)&&(!last||s.data>last))last=s.data});
 return{m,cob:tot?lid/tot:1,naoEst:A.length?nao/A.length:0,dif,pend,dias:last?dif3(dia,last):null,peso:CONC3.peso(m)}}
function ajCiclo3(ts){const k='aj|'+(ts||'now');return c3(k,()=>{const P=P3();if(S.cfg&&S.cfg.par&&S.cfg.par.ajCiclo===false)return{};
 const L=[...S.sessoes.values()].filter(s=>okSes(s)&&(!ts||(s.ts||0)<=ts));const d0=L.map(s=>s.data).sort()[0];const dia=ts?new Date(ts).toISOString().slice(0,10):today();
 const hist={dias:d0?dif3(dia,d0):0,ses:L.length};const c=ciclo();return ajusteCicloR(c.map(x=>({...statsMat3(x.m,ts),h:x.h})),P,hist)})}
/* ciclo ajustado em minutos com o total EXATO do ciclo original (resíduos de arredondamento reconciliados) */
const cicloAj3=ts=>cicloAjR(ciclo(),ajCiclo3(ts||null));
const hAtual3=()=>{const b=blocoAtual0();if(!b)return null;const c=cicloAj3((cfg()||{}).posTs||null);return c[b.i]?c[b.i].h:b.h};
/* ---- matérias sem contato, nunca estudadas e fora do ciclo ---- */
function semContato3(){const P=P3(),t=today(),last={};S.sessoes.forEach(s=>{if(okSes(s)&&(!last[s.m]||s.data>last[s.m]))last[s.m]=s.data});
 const cm=[...new Set(ciclo().map(x=>x.m))];const ini=(S.cfg&&S.cfg.inicio)||Object.values(last).sort()[0]||t;
 return{longe:cm.filter(m=>last[m]&&dif3(t,last[m])>=P.semContato).map(m=>({m,d:last[m]})),
  nunca:cm.filter(m=>!last[m]&&dif3(t,ini)>=P.semContato),
  fora:MAT.filter(m=>!cm.includes(m)&&CONC3.aulas(m).length)}}
/* ---- estado da matéria para a decisão do bloco (seqBloco) ---- */
function estado3(m,o){o=o||{};const P=P3(),t=today(),r=ritmo3('pdf',m),rl=ritmo3('lei',m);
 const L=CONC3.aulas(m).filter(a=>!EA(a).tc);const ta=L.filter(a=>EA(a).st==='ta');let ord=[...ta,...L.filter(a=>EA(a).st!=='ta')];
 if(o.aid){const i=ord.findIndex(a=>a.id===o.aid);if(i>0)ord=[ord[i],...ord.filter((_,j)=>j!==i)]}
 const lw=a=>{const ks=CONC3.leiPend(a);return{leiN:ks.length,leiW:ks.length&&ks.every(k=>CONC3.palavras(k))?ks.reduce((s,k)=>s+CONC3.palavras(k),0):0}};
 const E={rP:r?r.v:null,rQ:minQ3(m),fixQ:fixQ3(),rL:rl?rl.v:null,aulas:ord.map(a=>{const e=EA(a);return{id:a.id,rest:e.efT?Math.max(0,e.efT-e.lidas):null,tot:e.efT||null,cad:CONC3.caderno(a),semFix:semFix3(a),...lw(a)}}),pend:[],prot:!!o.prot};
 if(o.revs){const temRv=(plano().itens[t]||[]).some(x=>x.t==='rev'&&!x.ok&&!x.mov);
  revGrupos().filter(g=>g.a.m===m).sort((x,y)=>(x.rs[0]?.due||'').localeCompare(y.rs[0]?.due||'')||((x.a.o??1e4)-(y.a.o??1e4))).forEach(g=>E.pend.push({t:'rev',aid:g.a.id,est:revMin3(g),desde:g.due,fora:temRv?1:0}))}
 CONC3.aulas(m).forEach(a=>{const e=EA(a);if(!e.tc)return;const x={id:a.id,tot:e.efT,cad:CONC3.caderno(a),...lw(a)};
  if(e.fixPend&&x.cad)E.pend.push({t:'fixp',aid:a.id,fin:'fix',est:fixEst3(x,E,P),desde:e.tc.d||null});
  if(x.leiN)E.pend.push({t:'leip',aid:a.id,est:leiEst3(x,E,P),desde:e.tc.d||null})});
 const a0=ord[0];if(a0){const e=EA(a0);const lac=(e.lac||[])[0];if(lac)E.pend.push({t:'lac',aid:a0.id,de:lac[0],ate:lac[1],est:E.rP?Math.max(P.minCurto,Math.round((lac[1]-lac[0]+1)/E.rP)):P.minUtil,desde:null});
  if(CONC3.caderno(a0))E.pend.push({t:'diag',aid:a0.id,est:Math.round((fixQ3()||P.fixQ)*(E.rQ||P.qMin)),desde:null});
  const l0=lw(a0);if(l0.leiN)E.pend.push({t:'leip',aid:a0.id,est:leiEst3(l0,E,P),desde:null})}
 /* reforço também da aula em andamento (dificuldade no trecho já estudado) */
 fila().filter(x=>x.m===m).forEach(x=>{const a=S.assuntos.get(x.id);E.pend.push({t:'ref',aid:x.id,fin:'ref',nivel:difNivel3(a)==='conf'?'conf':'prelim',est:Math.round(metaRef(pct(x.ac,x.q))*(E.rQ||P.qMin)),desde:null})});
 /* queda recente com amostra: reavaliação por reforço mesmo sem estar na fila */
 CONC3.aulas(m).forEach(a=>{const d=dom3(a);if(d.queda&&!E.pend.some(x=>x.t==='ref'&&x.aid===a.id))E.pend.push({t:'ref',aid:a.id,fin:'ref',nivel:'conf',queda:1,est:Math.round(P.fixQ*(E.rQ||P.qMin)),desde:null})});
 return E}
/* tempo efetivamente disponível para o bloco hoje: o saldo do item de hoje no plano; sem item, o resto do bloco
   limitado ao que ainda cabe no dia */
function dispBloco3(m){const it=itemHoje(m);if(it){/* saldo do item, limitado ao que ainda cabe no dia depois do estudo já feito
  (inclusive extra) e do saldo das revisões/eventos do dia */const t=today(),d=(new Date(t+'T12:00').getDay()+6)%7;
  const out=(plano().itens[t]||[]).filter(x=>x.id!==it.id&&!x.ok&&!x.mov&&!x.sep&&x.t!=='bl').reduce((s,x)=>s+Math.max(0,x.min-feitoItem3(x)),0);
  return Math.max(0,Math.min(it.min-feitoItem3(it),capDias3()[d]-minHoje3()-out))}const b=blocoAtual();const d=(new Date(today()+'T12:00').getDay()+6)%7;
 return Math.max(0,Math.min(b&&b.m===m?b.h*60-parcBloco():P3().minUtil,capDias3()[d]-minHoje3()))}
/* ---- projeção do conteúdo dos blocos (mesma decisão da missão) ---- */
let PROJ={};
function projecao3(itens){const t=today(),bl=[];Object.keys(itens).sort().forEach(d=>{if(d<t)return;(itens[d]||[]).forEach(x=>{if(x.t!=='bl'||x.ok||x.mov)return;bl.push({id:x.id,m:x.m,min:Math.max(0,x.min-(d===t?feitoItem3(x):0)),d,prot:!!(x.prot||x.curto)})})});
 const est={};const M=missao();bl.forEach(b=>{if(!est[b.m])est[b.m]=estado3(b.m,{revs:b.d===t,aid:M&&M.d===t&&M.m===b.m?M.aid:null})});
 const pj=projR(bl,est,P3(),t);bl.forEach(b=>{pj[b.id]=(pj[b.id]||[]).map(s=>({...s,est:b.d>t?1:0}))});return pj}
function projTxt3(x,d,t){const q=PROJ[x.id];if(!q||!q.length)return'';const A=id=>S.assuntos.get(id);const teo=q.filter(s=>s.t==='teo');
 const fim=teo.find(s=>s.fim),nx=teo.length>1?A(teo[teo.length-1].aid):null;
 return`${teo[0]&&teo[0].pg?` · ~${teo[0].pg} p.`:''}${fim?' · pode concluir a aula':''}${q.some(s=>s.t==='fix')?' + fixação':''}${q.some(s=>s.t==='fixp')?' · fixação pendente':''}${q.some(s=>s.t==='lei')?' + lei':''}${nx?` → ${nx.nome}`:''}${x.curto?' · continuidade breve':''}${d>t?' · estimativa':''}`}
/* ---- recomendação da matéria (alimenta a missão): a decisão executável do bloco, com tempo, papel e motivo ---- */
const WHY3={rev:'Revise antes de avançar: há revisão vencida desta matéria.','rev-dia':'Revisão vencida desta matéria: faz parte do tempo de revisão do dia.',
 'pend-antiga':'Pendência antiga: resolva agora para não ficar esquecida (sem parar o edital).',continua:'Continue esta aula: a teoria ainda está em andamento.',nova:'Comece esta aula: é a próxima do edital nesta matéria.',
 fixp:'Faça questões: a teoria foi concluída e a fixação está pendente.',leip:'Leia a lei confirmada desta aula (a teoria já foi concluída).',lac:'Recupere a lacuna antes da página atual depois do trecho de hoje.',
 ref:'Dificuldade confirmada: reforce este assunto.','ref-prelim':'Sinal preliminar de dificuldade (amostra pequena): reforce se sobrar tempo.',diag:'Questões antes da teoria servem de diagnóstico (não contam como estudo).',
 'fix-trecho':'Fixação do trecho já estudado: questões do caderno desta aula sobre o que você leu até aqui (o TEC não separa por trecho; o resultado vale só para o trecho). Depois a leitura continua.',
 'lei-trecho':'Lei confirmada desta aula: leia os dispositivos ligados ao que você já estudou e marque os lidos.',
 'rev-prot':'Revisão vencida: fica pendente, porque o tempo deste bloco está reservado para avançar no edital.'};
function recom3(m,dispMin){const P=P3(),t=today(),M=missao();const it0=itemHoje(m);const E=estado3(m,{revs:true,aid:M&&M.d===t&&M.m===m?M.aid:null,prot:!!(it0&&(it0.prot||it0.curto))});const disp=dispMin!=null?dispMin:dispBloco3(m);
 const{seq}=seqBloco(E,disp,P,t);const out=[],vis=new Set();
 seq.forEach(x=>{let tt=x.t,fin=x.fin;if(tt==='diag'){tt='q';fin=null}if(tt==='fixp'&&x.why==='pend-antiga')tt='fixp';
  const k=tt+'|'+x.aid;if(vis.has(k))return;vis.add(k);const a=S.assuntos.get(x.aid);let why=WHY3[x.why]||'';
  if(x.why==='pos-aula')why=tt==='q'?'Aula concluída: fixe com questões.':'Aula concluída: leia os dispositivos confirmados.';
  if(tt==='q'&&x.why==='diag'&&a&&(EA(a).teo.length||EA(a).leg))why='Questões do trecho estudado (fixação), se sobrar tempo.';
  if(x.t==='pdf'&&a){const pv=prev3(a);if(pv&&pv.st==='valid')why+=` Você já demonstrou conhecimento prévio (${pv.p}% em ${pv.q} questões): faça uma leitura objetiva e a recuperação ativa.`}
  if(x.why==='pend-antiga'&&x.desde)why=`Pendente desde ${br(x.desde)}: `+(tt==='lei'?'leia a lei confirmada desta aula.':'faça a fixação desta aula.')+' Resolva sem parar o edital.';
  if(tt==='ref'&&a&&x.queda){const d=dom3(a);why=`Queda recente: ${pc1(d.rec.pe)}% nas últimas ${d.rec.q} questões (acumulado ${pc1(d.pe)}%). Reavalie com reforço.`}
  else if(tt==='ref'&&a){const f=fila().find(f=>f.id===a.id);if(f)why=(x.nivel==='conf'?`Dificuldade confirmada: ${pct(f.ac,f.q)}% em ${f.q} questões.`:`Sinal preliminar: ${pct(f.ac,f.q)}% em ${f.q} questões (amostra pequena).`)+' Reforce este assunto.'}
  out.push({t:tt,aid:x.aid,...(x.nq?{nq:x.nq,nqRef:!E.rQ}:{}),...(x.trecho?{trecho:1}:{}),...(fin?{fin}:{}),...(x.de?{de:x.de,ate:x.ate}:{}),why,est:Math.round(x.est||0),papel:x.papel,cabe:!!x.cabe,prio:x.prio,disp:Math.round(disp),...(x.pg!=null?{pg:x.pg}:{}),...(x.parc?{parc:1}:{})})});
 return out}
/* ---- viabilidade parcial (só teoria) ---- */
function viab3(){const pr=CONC3.prova(),t=today();if(!pr||pr<=t)return null;const r=ritmo3('pdf');const cm=[...new Set(ciclo().map(x=>x.m))];
 let pg=0;cm.forEach(m=>CONC3.aulas(m).forEach(a=>{const e=EA(a);if(!e.tc&&e.efT)pg+=Math.max(0,e.efT-e.lidas)}));
 const dias=dif3(pr,t),cap=capDias3().reduce((s,x)=>s+x,0)/7*dias;
 let tt=0,tq=0;S.sessoes.forEach(s=>{if(!okSes(s))return;tt+=+s.min||0;if(s.tipo==='estudo')tq+=+s.min||0});const frac=tt>=600?tq/tt:null;
 return{pg,dias,cap:Math.round(cap),frac,...viabR(pg,r?r.v:null,cap,frac)}}
/* base para revisões próprias da lei seca (etapa 4): dispositivos confirmados efetivamente lidos e quando */
function leiBase3(){const L=leiLidas(),o=[];S.assuntos.forEach(a=>{if(!leiConf(a))return;leiDe(a).k.forEach(k=>{if(L.has(k)&&!o.some(x=>x.k===k))o.push({k,lido:L.get(k),aid:a.id})})});return o}
/* avanço real no conteúdo de uma missão (diferente do tempo do bloco, que avança o ciclo) */
function msAvanco3(M){let pg=0,q=0,ld=0,rv=0;(M.sids||[]).forEach(id=>{const s=S.sessoes.get(id);if(!s)return;if(s.tipo==='estudo'&&s.pg)pg+=Math.max(0,+s.pg[1]-+s.pg[0]+1);if(+s.q>0&&s.tipo!=='revisao')q+=+s.q;if(s.tipo==='lei'&&s.ld)ld+=s.ld.length;if(s.tipo==='revisao')rv++});
 return[pg?`${pg} páginas de teoria`:'',q?`${q} questões`:'',ld?`${ld} dispositivos de lei`:'',rv?`${rv} revisão(ões)`:''].filter(Boolean).join(', ')||'nenhum registro de conteúdo novo'}
