/* ---------- etapa 2: progresso individual das aulas ----------
   Fonte única do estado de cada aula: EA(a). Tudo é derivado das sessões salvas
   (nunca de tarefas agendadas) e de confirmações explícitas gravadas no assunto.
   Nada aqui altera o catálogo (GRAN/TEC): só lê. */
const GMAP={};GRAN.forEach(([m,n,p,g,r],o)=>{GMAP[g]={m,n,p,g,r,o}});
const cadDe=gid=>{const x=TEC[gid];return x&&/^\d+$/.test(String(x[0]))?String(x[0]):null};
const CADS={};Object.keys(TEC).forEach(g=>{const c=cadDe(g);if(c)(CADS[c]=CADS[c]||[]).push(g)});
const totPag=a=>a&&a.gran&&GMAP[a.gran]?GMAP[a.gran].p:null;
const oficial=a=>!!(a&&a.gran&&GMAP[a.gran]);
const FIN={diag:'Diagnóstico',fix:'Fixação',rev:'Revisão',ref:'Reforço',prova:'Treino de prova'};
const MTN={pdf:'PDF principal',sint:'PDF sintético',out:'Outro material'};
const STN={ni:'Não iniciado',ta:'Teoria em andamento',tc:'Teoria concluída',fa:'Fixação em andamento',fr:'Fixação realizada'};
const RDT={1:1,2:7,3:30};
/* intervalos de páginas: [[de,ate],...] */
function uni(R){const L=(R||[]).filter(Boolean).map(([a,b])=>[+a,+b]).filter(([a,b])=>a>=1&&b>=a).sort((x,y)=>x[0]-y[0]);const o=[];for(const r of L){const l=o[o.length-1];if(l&&r[0]<=l[1]+1)l[1]=Math.max(l[1],r[1]);else o.push([...r])}return o}
const plen=R=>R.reduce((s,[a,b])=>s+b-a+1,0);
function menos(R,X){const out=[];for(const[a,b]of R){let sg=[[a,b]];for(const[c,d]of X){const n=[];for(const[p,q]of sg){if(d<p||c>q){n.push([p,q]);continue}if(c>p)n.push([p,c-1]);if(d<q)n.push([d+1,q])}sg=n}out.push(...sg)}return out}
const clip=(R,T)=>T?R.map(([a,b])=>[a,Math.min(b,T)]).filter(([a,b])=>a<=b):R;
const pgTxt=R=>R.length?R.map(([a,b])=>a===b?'p. '+a:'p. '+a+'–'+b).join(', '):'';
const okSes=s=>stOf('sessoes',s.id)!=='fail';
const isTeo=s=>s.x===3&&!!s.mt&&s.tipo==='estudo';
function sesDe(a){const k=a.nome.trim().toLowerCase();return[...S.sessoes.values()].filter(s=>okSes(s)&&(s.aid===a.id||(!s.aid&&s.m===a.m&&(s.assunto||'').trim().toLowerCase()===k))).sort((x,y)=>x.data.localeCompare(y.data)||(x.ts||0)-(y.ts||0))}
let EAC=new Map();
/* estado da aula */
function EA(a){if(!a)return null;const c=EAC.get(a.id);if(c)return c;
 const T=totPag(a),ss=sesDe(a),teo=ss.filter(isTeo),exc=clip(uni((a.px||[]).map(x=>[x.de,x.ate])),T);
 const efT=T?Math.max(0,T-plen(exc)):null;
 let cob=[],tcAuto=null;const lp=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];
 if(lp.length)cob=clip(uni(lp),T);
 for(const s of teo){if(s.mt==='pdf'&&s.pg){cob=clip(uni([...cob,s.pg]),T);if(!tcAuto&&efT&&plen(menos(cob,exc))>=efT)tcAuto={d:s.data,por:'paginas',sid:s.id}}}
 if(!tcAuto&&efT&&lp.length&&plen(menos(cob,exc))>=efT)tcAuto={d:a.lp.d,por:'paginas'};
 const lidas=plen(menos(cob,exc)),pp=efT?Math.min(100,Math.round(lidas/efT*100)):null;
 const sc=teo.find(s=>s.tc);let tc=sc?{d:sc.data,por:sc.mt==='sint'?'sintetico':'sessao',sid:sc.id}:null;
 if(!tc&&tcAuto)tc=tcAuto;if(!tc&&a.tc)tc={...a.tc,por:a.tc.por||'manual'};
 const velhas=ss.filter(s=>s.x!==3&&(s.tipo==='estudo'||s.tipo==='questoes'));
 const leg=!teo.length&&!a.tc&&!a.lp&&!a.ln&&!!(a.estudado||velhas.length);
 const fixS=ss.filter(s=>s.x===3&&+s.q>0&&s.fin==='fix'),fxc=fixS.find(s=>s.fxc);
 const iniciou=teo.length>0||lp.length>0||leg;
 let st='ni';if(tc)st=fxc?'fr':fixS.length?'fa':'tc';else if(iniciou)st='ta';
 let cont=null,falta=[],lac=[];
 if(T){falta=menos(menos([[1,T]],cob),exc);const lastPdf=[...teo].reverse().find(s=>s.mt==='pdf'&&s.pg);const p=lastPdf?+lastPdf.pg[1]+1:(lp.length?+a.lp.ate+1:1);
  if(falta.length){const r=falta.find(([x,y])=>y>=p);cont=r?Math.max(r[0],p):falta[0][0]}
  const mx=cob.length?cob[cob.length-1][1]:0;lac=falta.filter(([x,y])=>y<mx)}
 const q={tot:0,ac:0};const fq={};ss.forEach(s=>{if(s.x===3&&+s.q>0){const f=s.fin||'fix';const o=fq[f]||(fq[f]={q:0,ac:0,cad:0});o.q+=+s.q||0;o.ac+=+s.ac||0;if(s.esc==='cad')o.cad+=+s.q||0}});
 const cadOk=!!(TEC[a.gran]&&TEC[a.gran][0]);
 const e={T,efT,exc,cob,lidas,pp,cont,falta,lac,teo,sint:teo.filter(s=>s.mt==='sint').length,out:teo.filter(s=>s.mt==='out').length,
  ra:teo.filter(s=>s.ra).length,tc,st,leg,fix:fixS.length,fxc:!!fxc,fq,ss,velhas:velhas.length,cad:cadDe(a.gran),
  teoSt:tc?'tc':iniciou?'ta':'ni',fixSt:fxc?'fr':fixS.length?'fa':null,fixPend:!!tc&&!fxc&&cadOk&&!leg};
 const L=leiDe(a),cf=leiConf(a);/* cobertura só para correspondência confirmada; provisória fica como consulta */
 e.lei=L?{c:L.c,p:!!L.p,sit:leiSit(a),tot:cf?L.k.length:0,lidas:cf?L.k.filter(k=>leiLidas().has(k)).length:0}:null;
 e.series=series(a,e);EAC.set(a.id,e);return e}
/* revisões espaçadas por trecho (etapa 2.1, decisão 2).
   Cada sessão de teoria que acrescenta páginas novas (ou o 1º contato com um material sem páginas) cria um
   trecho com a data em que foi estudado. Releitura não cria trecho. Sessões do mesmo dia formam um trecho só.
   Cada trecho tem R1 (+1), R2 (+7) e R3 (+30) a partir da sua própria data; depois da R3, manutenção a cada 45 dias.
   Uma revisão feita só vale para trechos que já tinham sido estudados na data dela (nada herda revisão antiga).
   O agrupamento acontece na hora de mostrar: tudo o que vence da mesma aula vira uma atividade só (revGrupos). */
function trechos(a,e){const out=[];let acc=e.exc.slice();const lp=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];if(lp.length)acc=uni([...acc,...lp]);const vistos=new Set();
 for(const s of e.teo){let tr=null;
  if(s.mt==='pdf'&&s.pg){const nv=menos(clip(uni([s.pg]),e.T),acc);acc=uni([...acc,s.pg]);if(plen(nv))tr={pg:nv}}
  else{const k=s.mt+(s.pg?'':'-np');if(!vistos.has(k)){vistos.add(k);tr={mat:s.mt}}}
  if(!tr)continue;const ult=out[out.length-1];
  if(ult&&ult.ini===s.data){ult.sids.push(s.id);if(tr.pg)ult.pg=uni([...ult.pg,...tr.pg]);if(tr.mat&&!ult.mat.includes(tr.mat))ult.mat.push(tr.mat);if(stOf('sessoes',s.id)==='pend')ult.pend=true;continue}
  out.push({id:s.id,ini:s.data,sids:[s.id],pg:tr.pg||[],mat:tr.mat?[tr.mat]:[],pend:stOf('sessoes',s.id)==='pend'})}
 return out}
const pgR=x=>(x||[]).map(o=>Array.isArray(o)?o:[o.de,o.ate]);
function rvDone(a,se,n){return(a.rvd||[]).find(r=>r.n===n&&r.done>=se.ini&&(r.s===se.id||(r.ses||[]).some(x=>se.sids.includes(x))))}
function series(a,e){const out=trechos(a,e);
 out.forEach(se=>{const R=[];let ult=null;
  for(let n=1;n<=3;n++){const d=rvDone(a,se,n);R.push(d?{n,due:add(se.ini,RDT[n]),done:d.done,sid:d.sid,pg:pgR(d.pg)}:{n,due:add(se.ini,RDT[n])});if(d)ult=d}
  while(ult&&ult.n>=3){const d=rvDone(a,se,ult.n+1);R.push(d?{n:ult.n+1,due:add(ult.done,45),done:d.done,sid:d.sid,pg:pgR(d.pg)}:{n:ult.n+1,due:add(ult.done,45)});ult=d||null}
  se.revs=R});return out}
const TOL=n=>n<=1?0:n===2?2:n===3?7:10;
/* revisões do dia agrupadas por aula: entra tudo o que venceu e o que vence dentro da tolerância do nível
   (R2: 2 dias, R3: 7, manutenção: 10), para não espalhar a mesma aula por vários dias seguidos */
function revGrupos(dt){const t=dt||today(),G=[];S.assuntos.forEach(a=>{const L=revsDe(a).filter(r=>!r.done&&!r.susp);if(!L.some(r=>r.due<=t))return;
 const rs=L.filter(r=>r.due<=add(t,TOL(r.n))).sort((x,y)=>x.due.localeCompare(y.due)||x.n-y.n);G.push({a,rs,due:rs[0].due})});
 return G.sort((x,y)=>x.due.localeCompare(y.due))}
function revsDe(a){const e=EA(a),L=[];
 e.series.forEach((se,i)=>se.revs.forEach(r=>L.push({...r,s:se.id,si:i,ses:se.sids,spg:se.pg,pend:se.pend})));
 /* revisões feitas cuja série deixou de existir (sessões de teoria apagadas) continuam no histórico */
 (a.rvd||[]).forEach(r=>{if(!L.some(x=>x.done&&x.n===r.n&&(x.s===r.s||(r.ses||[]).some(y=>(x.ses||[]).includes(y)))))L.push({n:r.n,due:r.done,done:r.done,sid:r.sid,s:r.s,hist:1,pg:pgR(r.pg)})});
 (a.revs||[]).forEach(r=>{if(r.done)L.push({...r,leg:1,s:'L'});else if(!e.teo.length&&!a.ln)L.push({...r,leg:1,s:'L',...(e.leg?{susp:1}:{})})});return L}
function revsHoje(){const t=today(),out=[];S.assuntos.forEach(a=>revsDe(a).forEach(r=>{if(!r.done&&!r.susp&&r.due<=t)out.push({a,r})}));return out.sort((x,y)=>x.r.due.localeCompare(y.r.due))}
function revsProx(dias){const t=today(),f=add(t,dias),out=[];S.assuntos.forEach(a=>revsDe(a).forEach(r=>{if(!r.done&&!r.susp&&r.due>t&&r.due<=f)out.push({a,r})}));return out.sort((x,y)=>x.r.due.localeCompare(y.r.due))}
/* escopo de uma revisão: o trecho estudado naquela data (páginas novas e materiais) */
function escopoRev(a,r){if(r.leg)return'';if(r.pg&&r.pg.length&&r.done)return pgTxt(r.pg);const e=EA(a),se=e.series.find(x=>x.id===r.s);if(!se)return r.pg?pgTxt(r.pg):'';
 return[pgTxt(se.pg),se.mat.includes('sint')?'sintético':'',se.mat.includes('out')?'outro material':'',se.mat.some(x=>x==='pdf'||x==='pdf-np')&&!se.pg.length?'PDF (sem páginas registradas)':''].filter(Boolean).join(' + ')}
/* próxima aula de uma matéria: a que está em andamento (continuidade) ou a 1ª não iniciada na ordem do curso */
function ordAulas(m){return[...S.assuntos.values()].filter(a=>a.m===m&&a.o!=null).sort((x,y)=>x.o-y.o)}
function proxAula(m){const L=ordAulas(m).filter(a=>!EA(a).tc);return L.find(a=>EA(a).st==='ta')||L[0]}
/* questões do caderno compartilhado lançadas para o conjunto (não entram em nenhuma aula sozinha) */
function cadQ(c){let q=0,ac=0;S.sessoes.forEach(s=>{if(okSes(s)&&s.esc==='cad'&&String(s.cad)===String(c)){q+=+s.q||0;ac+=+s.ac||0}});return{q,ac}}
function cadOutras(a){const c=cadDe(a.gran);if(!c||CADS[c].length<2)return[];return CADS[c].filter(g=>g!==a.gran).map(g=>GMAP[g]?GMAP[g].n:g)}
/* tempo já feito do bloco atual (para não perder na virada da semana) */
function parcBloco(){const b=blocoAtual(),c=cfg();if(!b||!c.posTs)return 0;let m=0;S.sessoes.forEach(s=>{if(okSes(s)&&s.m===b.m&&['estudo','questoes','lei'].includes(s.tipo)&&(s.ts||0)>c.posTs&&!(s.fx&&s.fx.av))m+=+s.min||0});return Math.min(m,Math.max(0,b.h*60-1))}
/* informação de páginas aproveitável de registros antigos ("p. 12 a 40"), só como sugestão */
function pgAntigas(a){const T=totPag(a),R=[];sesDe(a).filter(s=>s.x!==3).forEach(s=>{const m=String(s.material||'').match(/p(?:ág(?:ina)?s?|g)?\.?\s*(\d{1,4})\s*(?:a|-|–|até)\s*(\d{1,4})/i);if(m){const x=+m[1],y=+m[2];if(x>=1&&y>=x&&(!T||y<=T))R.push([x,y])}});return uni(R)}
function stPill(e){if(e.leg)return'<span class="pill">Legado: confirmar</span>';return`<span class="pill ${e.teoSt==='tc'?'g':''}">${STN[e.teoSt]}</span>${e.fixSt?` <span class="pill ${e.fixSt==='fr'?'g':''}">${STN[e.fixSt]}</span>`:''}`}
function pgBar(e){if(!e.efT)return'<span class="xs mut">sem total de páginas</span>';return`<div class="pgb"><div class="bar"><i class="${e.pp>=100?'g':''}" style="width:${Math.max(e.pp,e.lidas?2:0)}%"></i></div><span class="xs">${e.lidas}/${e.efT} p. · ${e.pp}%</span></div>`}
