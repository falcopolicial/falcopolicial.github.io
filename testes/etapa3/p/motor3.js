/* ===================== ETAPA 3: adaptador FALCO -> motor =====================
   Fronteira entre o núcleo (motor3-puro) e os dados. Tudo o que é específico do concurso atual está em CONC3
   (catálogo de matérias e aulas, cadernos, lei, prazo e pesos). Para outro concurso (etapa 6) basta outro CONC3:
   o núcleo não muda. Nada aqui grava dados: só lê EA(aula), sessões, revisões e ajustes. */
const P3=()=>({...PAR3,...((S.cfg&&S.cfg.par)||{})});
const CONC3={id:'pmdf-soldado',
 materias:()=>MAT,aulas:m=>ordAulas(m),paginas:a=>totPag(a),
 caderno:a=>!!(TEC[a.gran]&&TEC[a.gran][0]),abrangente:a=>!!(TEC[a.gran]&&TEC[a.gran][1]==='A'),
 lei:a=>leiConf(a)?Math.max(0,(EA(a).lei.tot||0)-(EA(a).lei.lidas||0)):0,
 peso:m=>(S.cfg&&S.cfg.par&&S.cfg.par.peso&&S.cfg.par.peso[m])||null, // sem peso oficial: null (não inventa)
 prova:()=>(S.cfg&&S.cfg.prova)||null};
/* ---- evidências para o ritmo (cache limpo junto com EA) ---- */
let R3C=null;{const _c=EAC.clear;EAC.clear=()=>{R3C=null;_c()}}
function amostras3(){if(R3C)return R3C;const P=P3(),o={pdf:[],q:[],lei:[]};
 S.assuntos.forEach(a=>{const e=EA(a);if(!e)return;const T=e.T;let cov=a.lp&&+a.lp.ate>0?[[1,+a.lp.ate]]:[];
  e.teo.forEach(s=>{if(s.mt!=='pdf'||!s.pg)return;const pg=clip([[+s.pg[0],+s.pg[1]]],T),tot=plen(pg),nov=plen(menos(pg,cov));cov=uni([...cov,...pg]);
   if(+s.min>0&&tot>0&&nov>=tot*P.novaFrac)o.pdf.push({m:a.m,u:nov,min:+s.min,d:s.data})})});
 S.sessoes.forEach(s=>{if(!okSes(s)||!(+s.min>0))return;
  if(['questoes','reforco'].includes(s.tipo)&&+s.q>0&&s.fin!=='prova')o.q.push({m:s.m,u:+s.q,min:+s.min,d:s.data});
  if(s.tipo==='lei'&&Array.isArray(s.ld)&&s.ld.length)o.lei.push({m:s.m,u:s.ld.length,min:+s.min,d:s.data})});
 return R3C=o}
/* ritmo por matéria quando houver dados suficientes; senão o geral; senão null (estimativa indisponível) */
function ritmo3(mod,m){const P=P3(),A=amostras3()[mod]||[],mu=mod==='pdf'?P.ritPag:1;const r=m&&ritmoR(A.filter(x=>x.m===m),P,mu);if(r)return{...r,por:'materia'};const g=ritmoR(A,P,mu);return g?{...g,por:'geral'}:null}
/* ---- desempenho e conhecimento prévio da aula ---- */
const qsAula3=a=>CONC3.abrangente(a)?[]:EA(a).ss.filter(s=>s.x===3&&+s.q>0&&s.esc!=='cad').map(s=>({q:+s.q,ac:+s.ac||0,data:s.data,fin:s.tipo==='revisao'?'rev':(s.fin||'fix')}));
function dom3(a){const P=P3(),r=domR(qsAula3(a).filter(x=>['fix','rev','ref'].includes(x.fin)),P);r.abr=CONC3.abrangente(a);return r}
function prev3(a){return prevR(qsAula3(a),P3())}
const DOMN={sem:'Sem questões',insuf:'Amostra insuficiente',crit:'Desempenho crítico',dev:'Em desenvolvimento',bom:'Bom desempenho'};
const RETN={nao:'Retenção ainda não verificada',insuf:'Retenção: poucas questões depois do estudo',ok:'Retenção confirmada em contato posterior',baixa:'Retenção baixa em contato posterior'};
function domTxt(a){const d=dom3(a),P=P3();if(d.abr)return'Caderno por abrangência: os resultados ficam no caderno e não medem esta aula sozinha.';
 if(d.cls==='sem')return'Sem questões desta aula ainda.';
 return`${DOMN[d.cls]}${d.p!=null?` · ${d.p}% em ${d.q} questões, ${d.dias} dia${d.dias>1?'s':''}`:''}${d.cls==='insuf'?` (precisa de ${P.amQ}+ questões em ${P.amDias}+ dias)`:''} · ${RETN[d.ret.st]}${d.consol?' · conteúdo consolidado':''}${d.conf?` · confiança ${d.conf}`:''}`}
/* ---- revisões: minutos estimados por aula a partir do escopo de páginas ---- */
const pgsEsc3=t=>{let n=0;String(t||'').replace(/(\d+)\s*[–-]\s*(\d+)/g,(_,a,b)=>{n+=Math.max(0,b-a+1);return''});return n};
function revMin3(g){const P=P3();const pg=g.rs.reduce((s,r)=>s+pgsEsc3(escopoRev(g.a,r)),0);return Math.max(P.revMinG,Math.min(P.revMaxG,Math.round(pg*P.revPag)||P.revMinG))}
function revNecessidade3(){const seen=new Set(),t=today();
 return{rev:dt=>{let m=0;revGrupos(dt<t?t:dt).forEach(g=>{const k=g.a.id+'|'+g.rs.map(r=>r.s+r.n).join(',');if(seen.has(k))return;seen.add(k);m+=revMin3(g)});return m},
  revAtras:dt=>revGrupos(dt).some(g=>g.rs.some(r=>r.due<dt))}}
/* ---- gerador da semana (substitui o anterior, mesma assinatura) ---- */
const capDias3=()=>{const c=S.cfg||{};const dh=Array.isArray(c.diasH)&&c.diasH.length===7;return capR(diasMin(),dh&&c.horasSemana?Math.round(+c.horasSemana*60):null)};
const capSig3=()=>capDias3().join(',');
function minHoje3(){const t=today();let m=0;S.sessoes.forEach(s=>{if(okSes(s)&&s.data===t)m+=+s.min||0});return m}
/* ---- projeção do conteúdo dos blocos ---- */
let PROJ={};
function estMat3(m){const r=ritmo3('pdf',m);return{r:r?r.v:null,aulas:CONC3.aulas(m).filter(a=>!EA(a).tc).map(a=>{const e=EA(a);return{id:a.id,rest:e.efT?Math.max(0,e.efT-e.lidas):null,tot:e.efT||null,cad:CONC3.caderno(a),lei:CONC3.lei(a)}})}}
function projecao3(itens){const t=today(),bl=[];Object.keys(itens).sort().forEach(d=>{if(d<t)return;(itens[d]||[]).forEach(x=>{if(x.t!=='bl'||x.ok||x.mov)return;bl.push({id:x.id,m:x.m,min:Math.max(0,x.min-(x.and?minItem(x.id):0)),d})})});
 const est={};bl.forEach(b=>{if(!est[b.m])est[b.m]=estMat3(b.m)});const M=missao();
 if(M&&M.d===t&&M.aid&&est[M.m]){const i=est[M.m].aulas.findIndex(a=>a.id===M.aid);if(i>0)est[M.m].aulas=[est[M.m].aulas[i],...est[M.m].aulas.filter((_,j)=>j!==i)]}
 const pj=projR(bl,est,P3());bl.forEach(b=>{pj[b.id]=(pj[b.id]||[]).map(s=>({...s,est:b.d>t?1:0}))});return pj}
function projTxt3(x,d,t){const q=PROJ[x.id];if(!q||!q.length)return'';const A=id=>S.assuntos.get(id);const teo=q.filter(s=>s.t==='teo');
 const fim=teo.find(s=>s.fim),nx=teo.length>1?A(teo[teo.length-1].aid):null;
 return`${teo[0].pg?` · ~${teo[0].pg} p.`:''}${fim?' · pode concluir a aula':''}${q.some(s=>s.t==='fix')?' + fixação':''}${q.some(s=>s.t==='lei')?' + lei':''}${nx?` → ${nx.nome}`:''}${d>t?' · estimativa':''}`}
/* ---- recomendação da matéria (alimenta a missão). Ordem de prioridade dentro do bloco:
   1 revisões vencidas da matéria (até revFrac do bloco, no mínimo a mais antiga);
   2 continuidade da teoria da aula atual (aula em andamento antes de aula nova; ordem do edital);
   3 lacuna anterior à página atual (opcional, depois do trecho atual);
   4 lei seca confirmada da aula, ainda não lida;
   5 questões da aula (diagnóstico antes da teoria; fixação depois);
   6 fixação pendente de aula já concluída (a mais recente);
   7 reforço por dificuldade consistente (fila de reforço).
   Desempate: data de vencimento, depois ordem do edital, depois id. Nada aqui é obrigatório: são etapas possíveis. */
function recom3(m){const P=P3(),E=[],b=blocoAtual(),blocoMin=b&&b.m===m?Math.max(0,b.h*60-parcBloco()):null;
 let rvMin=0;const lim=Math.max(P.revMinG,(blocoMin||0)*P.revFrac);
 revGrupos().filter(g=>g.a.m===m).sort((x,y)=>(x.rs[0]?.due||'').localeCompare(y.rs[0]?.due||'')||((x.a.o??1e4)-(y.a.o??1e4))).forEach((g,i)=>{const mm=revMin3(g);if(i===0||rvMin+mm<=lim){rvMin+=mm;E.push({t:'rev',aid:g.a.id,why:'Revise antes de avançar: há revisão vencida desta matéria.'})}});
 const a=proxAula(m);
 if(a){const e=EA(a),pv=prev3(a);
  if(!e.tc){E.push({t:'pdf',aid:a.id,why:(e.st==='ta'?'Continue esta aula: a teoria ainda está em andamento.':'Comece esta aula: é a próxima do edital nesta matéria.')+(pv&&pv.st==='valid'?` Você já demonstrou conhecimento prévio (${pv.p}% em ${pv.q} questões): faça uma leitura objetiva e a recuperação ativa.`:'')});
   const lac=(e.lac||[])[0];if(lac)E.push({t:'lac',aid:a.id,de:lac[0],ate:lac[1],why:`Há uma lacuna antes da página atual (p. ${lac[0]}–${lac[1]}): recupere quando terminar o trecho de hoje.`})}
  if(leiConf(a)&&e.lei.lidas<e.lei.tot)E.push({t:'lei',aid:a.id,why:'Leia os dispositivos de lei confirmados desta aula.'});
  if(CONC3.caderno(a))E.push({t:'q',aid:a.id,why:e.teo.length||e.tc?'Faça questões para fixar o que estudou.':'Questões antes da teoria servem de diagnóstico (não contam como estudo).'})}
 const fp=CONC3.aulas(m).filter(x=>x!==a&&EA(x).fixPend).sort((x,y)=>(EA(y).tc.d||'').localeCompare(EA(x).tc.d||''))[0];
 if(fp)E.push({t:'fixp',aid:fp.id,fin:'fix',why:'Faça questões: a teoria foi concluída e a fixação está pendente.'});
 const rf=fila().filter(x=>x.m===m&&(!a||x.id!==a.id))[0];
 if(rf)E.push({t:'ref',aid:rf.id,fin:'ref',why:`Reforce este assunto: ${pct(rf.ac,rf.q)}% de acerto em ${rf.q} questões.`});
 return E}
/* ---- sinais para a seção secundária ---- */
function semContato3(){const P=P3(),t=today(),last={};S.sessoes.forEach(s=>{if(okSes(s)&&(!last[s.m]||s.data>last[s.m]))last[s.m]=s.data});
 const cm=[...new Set(ciclo().map(x=>x.m))];const algum=Object.keys(last).length>0;
 return{longe:cm.filter(m=>algum&&last[m]&&dif3(t,last[m])>=P.semContato).map(m=>({m,d:last[m]})),fora:MAT.filter(m=>!cm.includes(m)&&CONC3.aulas(m).length)}}
function viab3(){const pr=CONC3.prova(),t=today();if(!pr||pr<=t)return null;const r=ritmo3('pdf');const cm=[...new Set(ciclo().map(x=>x.m))];
 let pg=0;cm.forEach(m=>CONC3.aulas(m).forEach(a=>{const e=EA(a);if(!e.tc&&e.efT)pg+=Math.max(0,e.efT-e.lidas)}));
 const dias=dif3(pr,t),cap=capDias3().reduce((s,x)=>s+x,0)/7*dias;
 if(!r)return{pg,dias,cap:Math.round(cap),sem:1};const need=pg/r.v;return{pg,dias,cap:Math.round(cap),need:Math.round(need),ok:need<=cap*0.6}}
/* base para revisões próprias da lei seca (etapa 4): dispositivos confirmados efetivamente lidos e quando */
function leiBase3(){const L=leiLidas(),o=[];S.assuntos.forEach(a=>{if(!leiConf(a))return;leiDe(a).k.forEach(k=>{if(L.has(k)&&!o.some(x=>x.k===k))o.push({k,lido:L.get(k),aid:a.id})})});return o}
