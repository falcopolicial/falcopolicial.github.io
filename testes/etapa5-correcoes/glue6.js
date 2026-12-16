/* ---- Etapa 5 · correções: fases que mudam o ciclo e introdução progressiva de matérias ----
   Referência de pesos: Edital nº 04/2023-DGP/PMDF (Soldado QPPMC, Instituto AOCP; DODF nº 10-A, 24/01/2023).
   Conhecimentos Gerais por matéria vêm do edital; Conhecimentos Específicos (40), que o edital não divide, vêm da
   distribuição do caderno de prova de 2023 (uma prova: amostra pequena). É referência histórica, não regra do
   próximo concurso (o próximo edital, quando registrado, prevalece). */
const REF6={doc:'Edital nº 04/2023-DGP/PMDF (DODF nº 10-A, 24/01/2023)',total:80,
 areas:[{nome:'Conhecimentos Gerais',q:40,mats:{'Língua Portuguesa':10,'Inglês':4,'Matemática e Raciocínio Lógico':9,'Atualidades':7,'Legislação da PMDF':10}},
  {nome:'Conhecimentos Específicos',q:40,mats:{'Direito Constitucional':6,'Direito Administrativo':6,'Direito Penal':6,'Direito Processual Penal':6,'Direito Penal Militar':6,'Direito Processual Penal Militar':6,'Criminologia':4}}],
 prova:'Caderno da prova objetiva de 2023 (tipo 03, Instituto AOCP): questões 41–46 Constitucional e Direitos Humanos, 47–52 Administrativo, 53–58 Penal, 59–64 Processual Penal, 65–70 Penal Militar, 71–76 Processual Penal Militar, 77–80 Criminologia',
 elim:['Língua Portuguesa','Legislação da PMDF'],
 dentro:{'Legislação Extravagante':'no edital de 2023 as leis penais e processuais especiais estão dentro de Direito Penal e Processual Penal (na prova de 2023, 3 das 6 questões de Processual Penal foram de leis especiais: 11.340, 9.099 e 9.296)','Realidade de Goiás':'não faz parte do edital da PMDF'}};
function peso6(){return c3('p6',()=>{const o={};REF6.areas.forEach(A=>{const L=Object.keys(A.mats),def=L.filter(m=>A.mats[m]==null);const resto=A.q-L.reduce((s,m)=>s+(A.mats[m]||0),0);
 L.forEach(m=>{o[m]={peso:A.mats[m]!=null?A.mats[m]:resto/def.length,areaFrac:A.q/REF6.total,area:A.nome,est:A.mats[m]==null}})});
 REF6.elim.forEach(m=>{if(o[m])o[m].elim=true});return o})}
function aulasPrev6(m){return CONC3.aulas(m).filter(a=>{const k=CONC3.corr(a);return k!=='comp'&&k!=='outro'})}
function ctx6(f){const c=S.cfg||{},t=today(),W=peso6(),C=ciclo(),noC=new Set(C.map(b=>b.m)),P=P3();
 const ses=[...S.sessoes.values()].filter(okSes),cont=new Set(ses.map(s=>s.m));
 const d0=c.faseDesde||c.inicio||null,mats={};
 MAT.forEach(m=>{const w=W[m];if(!w)return;const A=aulasPrev6(m);let tot=0,lid=0,dif=0;
  A.forEach(a=>{const e=EA(a);if(e&&e.efT){tot+=e.efT;if(e.tc)lid+=e.efT;else{const cov=uni(e.teo.filter(s=>s.pg).map(s=>[+s.pg[0],+s.pg[1]]));lid+=Math.min(e.efT,plen(clip(cov,e.efT)))}}
   const d=dom3(a);if(d&&(d.cls==='crit'||d.queda))dif++});
  const a0=A.slice().sort((x,y)=>(x.o??1e4)-(y.o??1e4))[0],e0=a0&&EA(a0);
  mats[m]={peso:w.peso,elim:!!w.elim,areaFrac:w.areaFrac,aulas:A.length,semMat:!A.length,cont:cont.has(m),fund:!!(e0&&e0.tc),cob:tot?lid/tot:0,dif,
   fora:noC.has(m)?0:(d0?Math.max(0,dif3(t,d0)):0)}});
 const cap=capDias3();let dd=0,de=0;/* regularidade só conta dias desde o início do uso: aluno novo não é "irregular" */
 for(let i=1;i<=14;i++){const d=add(t,-i);if(c.inicio&&d<c.inicio)break;if(cap[(pd(d).getDay()+6)%7]>0){dd++;if(minDia3(d)>0)de++}}
 const capT=cap[(pd(t).getDay()+6)%7],orc=capT*(P.revFrac||0.4),rv=revNecessidade3().rev(t);
 const hSem=Math.round(cap.reduce((a,x)=>a+x,0)/30)/2;
 return{f,hSem,ciclo:C.map(b=>({m:b.m,h:+b.h||0})),pos:c.pos||0,parc:parcBloco(),mats,reg:dd>=7?de/dd:null,rev:orc>0?rv/orc:null,diasProva:c.prova?dif3(c.prova,t):null}}
function comp6(f){return c3('c6|'+f,()=>EST6.compR(ctx6(f)))}
const hBr6=h=>String(Math.round(h*10)/10).replace('.',',')+' h';
const FREQ6=f=>`simulado ${['—','não há','a cada 15 dias','1 por semana','2 por semana'][f]}; redação ${['—','a cada 15 dias','1 por semana','2 por semana','2 por semana'][f]}`;
const ATIV6=f=>{const a=EST6.PAR6.ativ[f]||{},b=[];if(a.fixFrac)b.push(`fixação até ${Math.round(a.fixFrac*100)}% do tempo de leitura`);if(a.refFrac)b.push(`reforço de dificuldade até ${Math.round(a.refFrac*100)}% do bloco`);if(a.pendDias)b.push(`pendências com ${a.pendDias}+ dias viram prioridade`);return b.length?b.join('; '):'fixação e reforço na referência inicial'};
/* prévia da mudança: motivo, matérias que entram, distribuição, frequência das atividades e impacto */
function previa6(r,f0,f1,mot){const C=ciclo(),I=EST6.impactoR(C,r.ciclo,ctx6(f1).hSem);
 return`${mot?`<p class="sm"><b>Por quê:</b> ${mot}</p>`:''}
 ${r.entra.length?`<p class="sm"><b>Entram no ciclo:</b> ${r.entra.map(e=>`${esc(e.m)} (${esc(e.why)})`).join('; ')}.</p>`:'<p class="sm">Nenhuma matéria nova agora.</p>'}
 ${r.muda.length?`<p class="sm"><b>Distribuição por semana:</b> ${r.muda.map(x=>`${esc(x.m)} ${x.de?hBr6(x.de):'—'} → ${hBr6(x.para)}`).join('; ')}.</p>`:''}
 ${f0!==f1?`<p class="sm"><b>Atividades:</b> ${FREQ6(f0)} → ${FREQ6(f1)}. ${esc(ATIV6(f1))}.</p>`:''}
 <p class="sm"><b>Impacto:</b> horas da semana continuam ${hBr6(ctx6(f1).hSem)}; ${I.matsAntes} → ${I.matsDepois} matérias; cada matéria volta a cada ~${String(I.diasDepois).replace('.',',')} dia(s). O bloco em andamento, o progresso, o histórico, as revisões pendentes e as aulas em andamento continuam como estão.</p>
 ${r.espera.length?`<p class="xs mut">Ainda fora: ${r.espera.map(e=>`${esc(e.m)} (${esc(e.why)})`).join('; ')}.</p>`:''}`}
/* mudança de fase: o próximo replanejamento traz as atividades da nova fase (simulados, redações) para os dias que faltam */
let REV6=0;
function aplica6(r,extra){const C=ciclo();if(!r.ciclo.length)return;if(extra&&extra.fase!=null&&extra.fase!==(cfg().fase??1)){REV6=1;setTimeout(()=>{if(REV6)replanejar(1)},600)}patchCfg({...(extra||{}),ciclo:r.ciclo,pos:r.pos,posTs:cfg().posTs||Date.now(),ciclo6:{de:today(),antes:C.map(b=>({m:b.m,h:b.h}))}});toast('Ciclo atualizado. As horas da semana não mudaram.')}
