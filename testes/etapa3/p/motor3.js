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
const minQ3=m=>{const r=ritmo3('q',m);return r?1/r.v:P3().qMin};
/* questões por fixação típica do aluno (mediana das fixações registradas, com 3+); senão a referência fixQ */
function fixQ3(){return c3('fq',()=>{const L=[...S.sessoes.values()].filter(s=>okSes(s)&&s.fin==='fix'&&+s.q>0).map(s=>+s.q);return L.length>=3?med3(L):P3().fixQ})}
/* ---- desempenho e conhecimento prévio da aula ---- */
const teoTs3=a=>{const L=EA(a).teo;if(!L.length)return null;return Math.min(...L.map(s=>s.ts||Date.parse(s.data+'T00:00')||0))};
/* questões da aula com finalidade: fix/rev/ref/diag. Sem finalidade (registros antigos) = 'ind', fora do domínio.
   Caderno inteiro e caderno por abrangência ficam fora (não medem esta aula). */
const qsAula3=a=>CONC3.abrangente(a)?[]:EA(a).ss.filter(s=>+s.q>0&&s.esc!=='cad'&&s.fin!=='prova').map(s=>({q:+s.q,ac:+s.ac||0,data:s.data,ts:s.ts||null,min:s.min,
 fin:s.tipo==='revisao'?'rev':s.tipo==='reforco'?'ref':(s.fin||(s.x===3&&s.tipo==='questoes'?'fix':'ind'))}));
function dom3(a){return c3('d|'+a.id,()=>{const P=P3(),e=EA(a),t0=teoTs3(a),Q=qsAula3(a);
 const pos=Q.filter(x=>['fix','rev','ref'].includes(x.fin)&&(t0==null?false:(x.ts==null||x.ts>=t0)));
 const r=domR(pos,P,{cob:e.efT?Math.min(1,e.lidas/e.efT):null,tc:!!e.tc});r.abr=CONC3.abrangente(a);r.ind=Q.filter(x=>x.fin==='ind').length;
 r.pre=Q.filter(x=>['fix','rev','ref'].includes(x.fin)&&(t0==null||(x.ts!=null&&x.ts<t0))).reduce((s,x)=>s+x.q,0);return r})}
function prev3(a){return prevR(qsAula3(a),P3(),teoTs3(a))}
/* dificuldade: confirmada (amostra suficiente e crítico) x sinal preliminar (regra 2.1: 10+ questões e < 70%) */
function difNivel3(a){const d=dom3(a);if(d.cls==='crit')return'conf';return fila().some(x=>x.id===a.id)?'prelim':null}
const DOMN={sem:'Sem questões',insuf:'Amostra insuficiente',crit:'Desempenho crítico',dev:'Em desenvolvimento',bom:'Bom desempenho'};
const RETN={nao:'Retenção ainda não verificada',insuf:'Retenção: poucas questões depois do estudo',ok:'Retenção confirmada em contato posterior',baixa:'Retenção baixa em contato posterior'};
const pc1=x=>(Math.round(x*10)/10).toString().replace('.',',');
function domTxt(a){const d=dom3(a),P=P3();if(d.abr)return'Caderno por abrangência: os resultados ficam no caderno e não medem esta aula sozinha.';
 if(d.cls==='sem')return'Sem questões desta aula depois do estudo'+(d.pre?` (${d.pre} questões feitas antes da teoria não contam aqui)`:'')+'.';
 const e=EA(a);return`${d.bomTrecho?'Bom desempenho no trecho estudado':DOMN[d.cls]}${d.pe!=null?` · ${Number.isInteger(d.pe)?d.pe:pc1(d.pe)}% em ${d.q} questões, ${d.dias} dia${d.dias>1?'s':''}`:''}${d.cls==='insuf'?` (precisa de ${P.amQ}+ questões em ${P.amDias}+ dias)`:''}${d.esc==='parcial'?` · avalia só ${e.efT?Math.round(e.lidas/e.efT*100)+'% da teoria':'o trecho estudado'}`:''} · ${RETN[d.ret.st]}${d.consol?' · conteúdo consolidado':''}${d.conf?` · confiança ${d.conf}`:''}${d.dup?' · possível repetição de registro':''}${d.ind?` · ${d.ind} registro(s) sem finalidade não contam`:''}`}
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
  const Q=qsAula3(a).filter(x=>['fix','rev','ref'].includes(x.fin)&&(!ts||(x.ts||0)<=ts));if(domR(Q,P,{}).cls==='crit')dif++;
  if(e.fixPend&&e.tc&&e.tc.d&&dif3(dia,e.tc.d)>=P.pendDias)pend++});
 S.sessoes.forEach(s=>{if(okSes(s)&&s.m===m&&(!ts||(s.ts||0)<=ts)&&(!last||s.data>last))last=s.data});
 return{m,cob:tot?lid/tot:1,naoEst:A.length?nao/A.length:0,dif,pend,dias:last?dif3(dia,last):null,peso:CONC3.peso(m)}}
function ajCiclo3(ts){const k='aj|'+(ts||'now');return c3(k,()=>{const P=P3();if(S.cfg&&S.cfg.par&&S.cfg.par.ajCiclo===false)return{};
 const L=[...S.sessoes.values()].filter(s=>okSes(s)&&(!ts||(s.ts||0)<=ts));const d0=L.map(s=>s.data).sort()[0];const dia=ts?new Date(ts).toISOString().slice(0,10):today();
 const hist={dias:d0?dif3(dia,d0):0,ses:L.length};const c=ciclo();return ajusteCicloR(c.map(x=>({...statsMat3(x.m,ts),h:x.h})),P,hist)})}
const hAj3=(m,h,ts)=>{const a=ajCiclo3(ts)[m];return a&&a.f!==1?Math.round(h*60*a.f/5)*5/60:h};
const cicloAj3=()=>ciclo().map(x=>({...x,h0:x.h,h:hAj3(x.m,x.h,null)}));
const hAtual3=()=>{const b=blocoAtual0();return b?hAj3(b.m,b.h,(cfg()||{}).posTs||null):null};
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
 const E={rP:r?r.v:null,rQ:minQ3(m),fixQ:fixQ3(),rL:rl?rl.v:null,aulas:ord.map(a=>{const e=EA(a);return{id:a.id,rest:e.efT?Math.max(0,e.efT-e.lidas):null,tot:e.efT||null,cad:CONC3.caderno(a),...lw(a)}}),pend:[]};
 if(o.revs){const temRv=(plano().itens[t]||[]).some(x=>x.t==='rev'&&!x.ok&&!x.mov);
  revGrupos().filter(g=>g.a.m===m).sort((x,y)=>(x.rs[0]?.due||'').localeCompare(y.rs[0]?.due||'')||((x.a.o??1e4)-(y.a.o??1e4))).forEach(g=>E.pend.push({t:'rev',aid:g.a.id,est:revMin3(g),desde:g.due,fora:temRv?1:0}))}
 CONC3.aulas(m).forEach(a=>{const e=EA(a);if(!e.tc)return;const x={id:a.id,tot:e.efT,cad:CONC3.caderno(a),...lw(a)};
  if(e.fixPend&&x.cad)E.pend.push({t:'fixp',aid:a.id,fin:'fix',est:fixEst3(x,E,P),desde:e.tc.d||null});
  if(x.leiN)E.pend.push({t:'leip',aid:a.id,est:leiEst3(x,E,P),desde:e.tc.d||null})});
 const a0=ord[0];if(a0){const e=EA(a0);const lac=(e.lac||[])[0];if(lac)E.pend.push({t:'lac',aid:a0.id,de:lac[0],ate:lac[1],est:E.rP?Math.max(P.minCurto,Math.round((lac[1]-lac[0]+1)/E.rP)):P.minUtil,desde:null});
  if(CONC3.caderno(a0))E.pend.push({t:'diag',aid:a0.id,est:Math.round(fixQ3()*E.rQ),desde:null});
  const l0=lw(a0);if(l0.leiN)E.pend.push({t:'leip',aid:a0.id,est:leiEst3(l0,E,P),desde:null})}
 fila().filter(x=>x.m===m&&(!a0||x.id!==a0.id)).forEach(x=>{const a=S.assuntos.get(x.id);E.pend.push({t:'ref',aid:x.id,fin:'ref',nivel:difNivel3(a)==='conf'?'conf':'prelim',est:Math.round(metaRef(pct(x.ac,x.q))*E.rQ),desde:null})});
 return E}
/* tempo efetivamente disponível para o bloco hoje: o saldo do item de hoje no plano; sem item, o resto do bloco
   limitado ao que ainda cabe no dia */
function dispBloco3(m){const it=itemHoje(m);if(it)return Math.max(0,it.min-feitoItem3(it));const b=blocoAtual();const d=(new Date(today()+'T12:00').getDay()+6)%7;
 return Math.max(0,Math.min(b&&b.m===m?b.h*60-parcBloco():P3().minUtil,capDias3()[d]-minHoje3()))}
/* ---- projeção do conteúdo dos blocos (mesma decisão da missão) ---- */
let PROJ={};
function projecao3(itens){const t=today(),bl=[];Object.keys(itens).sort().forEach(d=>{if(d<t)return;(itens[d]||[]).forEach(x=>{if(x.t!=='bl'||x.ok||x.mov)return;bl.push({id:x.id,m:x.m,min:Math.max(0,x.min-(d===t?feitoItem3(x):0)),d})})});
 const est={};const M=missao();bl.forEach(b=>{if(!est[b.m])est[b.m]=estado3(b.m,{revs:b.d===t,aid:M&&M.d===t&&M.m===b.m?M.aid:null})});
 const pj=projR(bl,est,P3(),t);bl.forEach(b=>{pj[b.id]=(pj[b.id]||[]).map(s=>({...s,est:b.d>t?1:0}))});return pj}
function projTxt3(x,d,t){const q=PROJ[x.id];if(!q||!q.length)return'';const A=id=>S.assuntos.get(id);const teo=q.filter(s=>s.t==='teo');
 const fim=teo.find(s=>s.fim),nx=teo.length>1?A(teo[teo.length-1].aid):null;
 return`${teo[0]&&teo[0].pg?` · ~${teo[0].pg} p.`:''}${fim?' · pode concluir a aula':''}${q.some(s=>s.t==='fix')?' + fixação':''}${q.some(s=>s.t==='fixp')?' · fixação pendente':''}${q.some(s=>s.t==='lei')?' + lei':''}${nx?` → ${nx.nome}`:''}${x.curto?' · continuidade breve':''}${d>t?' · estimativa':''}`}
/* ---- recomendação da matéria (alimenta a missão): a decisão executável do bloco, com tempo, papel e motivo ---- */
const WHY3={rev:'Revise antes de avançar: há revisão vencida desta matéria.','rev-dia':'Revisão vencida desta matéria: faz parte do tempo de revisão do dia.',
 'pend-antiga':'Pendência antiga: resolva agora para não ficar esquecida (sem parar o edital).',continua:'Continue esta aula: a teoria ainda está em andamento.',nova:'Comece esta aula: é a próxima do edital nesta matéria.',
 fixp:'Faça questões: a teoria foi concluída e a fixação está pendente.',leip:'Leia a lei confirmada desta aula (a teoria já foi concluída).',lac:'Recupere a lacuna antes da página atual depois do trecho de hoje.',
 ref:'Dificuldade confirmada: reforce este assunto.','ref-prelim':'Sinal preliminar de dificuldade (amostra pequena): reforce se sobrar tempo.',diag:'Questões antes da teoria servem de diagnóstico (não contam como estudo).'};
function recom3(m,dispMin){const P=P3(),t=today(),M=missao();const E=estado3(m,{revs:true,aid:M&&M.d===t&&M.m===m?M.aid:null});const disp=dispMin!=null?dispMin:dispBloco3(m);
 const{seq}=seqBloco(E,disp,P,t);const out=[],vis=new Set();
 seq.forEach(x=>{let tt=x.t,fin=x.fin;if(tt==='diag'){tt='q';fin=null}if(tt==='fixp'&&x.why==='pend-antiga')tt='fixp';
  const k=tt+'|'+x.aid;if(vis.has(k))return;vis.add(k);const a=S.assuntos.get(x.aid);let why=WHY3[x.why]||'';
  if(x.why==='pos-aula')why=tt==='q'?'Aula concluída: fixe com questões.':'Aula concluída: leia os dispositivos confirmados.';
  if(tt==='q'&&x.why==='diag'&&a&&(EA(a).teo.length||EA(a).leg))why='Questões do trecho estudado (fixação), se sobrar tempo.';
  if(x.t==='pdf'&&a){const pv=prev3(a);if(pv&&pv.st==='valid')why+=` Você já demonstrou conhecimento prévio (${pv.p}% em ${pv.q} questões): faça uma leitura objetiva e a recuperação ativa.`}
  if(x.why==='pend-antiga'&&x.desde)why=`Pendente desde ${br(x.desde)}: `+(tt==='lei'?'leia a lei confirmada desta aula.':'faça a fixação desta aula.')+' Resolva sem parar o edital.';
  if(tt==='ref'&&a){const f=fila().find(f=>f.id===a.id);if(f)why=(x.nivel==='conf'?`Dificuldade confirmada: ${pct(f.ac,f.q)}% em ${f.q} questões.`:`Sinal preliminar: ${pct(f.ac,f.q)}% em ${f.q} questões (amostra pequena).`)+' Reforce este assunto.'}
  out.push({t:tt,aid:x.aid,...(fin?{fin}:{}),...(x.de?{de:x.de,ate:x.ate}:{}),why,est:Math.round(x.est||0),papel:x.papel,cabe:!!x.cabe,prio:x.prio,disp:Math.round(disp),...(x.pg!=null?{pg:x.pg}:{}),...(x.parc?{parc:1}:{})})});
 return out}
/* ---- viabilidade parcial (só teoria) ---- */
function viab3(){const pr=CONC3.prova(),t=today();if(!pr||pr<=t)return null;const r=ritmo3('pdf');const cm=[...new Set(ciclo().map(x=>x.m))];
 let pg=0;cm.forEach(m=>CONC3.aulas(m).forEach(a=>{const e=EA(a);if(!e.tc&&e.efT)pg+=Math.max(0,e.efT-e.lidas)}));
 const dias=dif3(pr,t),cap=capDias3().reduce((s,x)=>s+x,0)/7*dias;
 let tt=0,tq=0;S.sessoes.forEach(s=>{if(!okSes(s))return;tt+=+s.min||0;if(s.tipo==='estudo')tq+=+s.min||0});const frac=tt>=600?tq/tt:null;
 return{pg,dias,cap:Math.round(cap),frac,...viabR(pg,r?r.v:null,cap,frac)}}
/* base para revisões próprias da lei seca (etapa 4): dispositivos confirmados efetivamente lidos e quando */
function leiBase3(){const L=leiLidas(),o=[];S.assuntos.forEach(a=>{if(!leiConf(a))return;leiDe(a).k.forEach(k=>{if(L.has(k)&&!o.some(x=>x.k===k))o.push({k,lido:L.get(k),aid:a.id})})});return o}
