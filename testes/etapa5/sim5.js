// Etapa 5: SIMULAÇÃO DE 90 DIAS com os núcleos reais — REV4 (revisões e orçamento 40/50/60), planR e ajusteCicloR da
// etapa 3 (plano e ciclo), EST5 (ordem das aulas, fases, viabilidade) e o catálogo real (111 aulas, páginas) com a base REF5.
// Estratégia A = etapa 4 publicada: aulas na ordem do catálogo, fase fixa, ajuste do ciclo sem fator de outro concurso
// nem sinal de simulado, viabilidade antiga (só páginas ÷ ritmo, 60% do tempo).
// Estratégia B = etapa 5: ordem por correspondência (prevista antes de complementar/outro concurso), ajuste com os dois
// fatores novos (mesmo limite de ±15%), recomendação de fase com confirmação do aluno, viabilidade completa.
// Mesmas condições nas duas: capacidade, ritmo, desempenho por aula (hash da chave, igual nas duas), revisões REV4.
// O desempenho NÃO melhora por causa da estratégia (sem ganho de aprendizagem inventado). Dados fictícios de aluno.
const fs=require('fs');
const R4=new Function(fs.readFileSync('/tmp/e21/p/rev4-puro.js','utf8')+';return REV4')();
const E=new Function(fs.readFileSync('/tmp/e21/p/estr5-puro.js','utf8')+';return EST5')();
const msrc=fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8');let msrc5=msrc;for(const[a,b]of JSON.parse(fs.readFileSync('/tmp/e21/e5/subst5.json','utf8')))msrc5=msrc5.replace(a,b);
const MA=new Function(msrc+';return{PAR3,planR,ajusteCicloR,cicloAjR,domR,viabR}')(),MB=new Function(msrc5+';return{PAR3,planR,ajusteCicloR,cicloAjR,domR}')();
const REF=JSON.parse(fs.readFileSync('/tmp/e21/e5/ref5.json','utf8'));
const html=fs.readFileSync('/tmp/e21/new.html','utf8');const GRAN=JSON.parse(html.match(/const GRAN=(\[[\s\S]*?\]);\n/)[1]);
const PRE=(()=>{const t=html.match(/const PRESETS=\{([\s\S]*?)\n\};/)[1];const o={};for(const l of t.split('\n').filter(Boolean)){const k=l.match(/'([^']+)':/)[1];o[k]=JSON.parse(l.slice(l.indexOf(':[')+1).replace(/,$/,'').replace(/'/g,'"'))}return o})();
const PRE3_ANTIGO=PRE['Fase 3 – Pré-edital (35 h)'].map(x=>x[0]==='Legislação da PMDF'&&x[1]===1?['Realidade de Goiás',1]:x);/* modelo publicado antes da etapa 5 */
const P=R4.PAR4,{addR,difR}=R4;const hsh=k=>{let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296};
const D0='2027-03-01';const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7,monday=s=>addR(s,-wd(s));
const W={};REF.questoes.filter(q=>q.sit==='valida'&&q.gid).forEach(q=>W[q.gid]=(W[q.gid]||0)+1);/* peso de cobertura prioritária: questões de 2018 mapeadas à aula */
const AUL=GRAN.map((g,i)=>({i,m:g[0],nome:g[1],pg:g[2],gid:g[3],corr:REF.outros.includes(g[0])?'outro':(REF.corresp[g[3]]||'parc'),w:W[g[3]]||0}));
const PREV=new Set(REF.historico.areas.flatMap(a=>Object.keys(a.mats)));
function eventos(f,ini){const par=Math.round((Date.parse(ini)-Date.parse(monday(D0)))/6048e5)%2===0,ev={},a=(d,o)=>(ev[d]=ev[d]||[]).push(o);
 if(f===1&&par)a(6,{t:'red',min:60});if(f>=2)a(6,{t:'red',min:60});if(f>=3)a(2,{t:'red',min:60});if(f===2&&par)a(5,{t:'sim',min:270});if(f>=3)a(5,{t:'sim',min:270});if(f>=4)a(2,{t:'sim',min:270});return ev}

function perfil(n){const rr=k=>hsh(n+'|'+k);const base={nome:n,rr,pace:()=>0.5,ritmoRev:0.3,aceita:()=>true,porMat:false,prova:null,oficialDia:null,fase:1,ciclo:PRE['Fase 1 – Base (20 h)'],hist:null};
 if(n==='1-consistente')return{...base,desc:'3 h nos dias úteis, 4 h no sábado; desempenho bom e estável; modelo Fase 1',cap:d=>wd(d)<5?180:wd(d)===5?240:0,pc:a=>0.8+rr(a.i+'p')*0.12};
 if(n==='2-dificuldades')return{...base,desc:'2h30 nos dias úteis e 5 h no sábado; dificuldade persistente em Direito Penal e Direito Constitucional; já na Fase 2 (simulado a cada 15 dias) e informa o resultado por matéria',fase:2,ciclo:PRE['Fase 2 – Consolidação (30 h)'],cap:d=>wd(d)<5?150:wd(d)===5?300:60,
  pc:a=>['Direito Penal','Direito Constitucional'].includes(a.m)?0.45+rr(a.i+'p')*0.12:0.74+rr(a.i+'p')*0.12,porMat:true};
 if(n==='3-irregular')return{...base,desc:'disponibilidade irregular (ausência de 6 dias, redução de horas no dia 45); escolheu o modelo Fase 3 antigo (com Realidade de Goiás); adia a primeira recomendação de fase',
  cap:d=>{const i=difR(d,D0);if(i>=20&&i<26)return 0;if(i>=45)return wd(d)<5?60:wd(d)===5?120:0;return wd(d)===0||wd(d)===3?30:wd(d)<5?120:wd(d)===5?150:20},pc:a=>0.72+rr(a.i+'p')*0.15,
  fase:3,ciclo:PRE3_ANTIGO,aceita:(k)=>k>0};
 if(n==='4-previo-desigual')return{...base,desc:'conhecimento prévio forte em Português e Inglês (lê mais rápido e acerta mais), fraco nas leis; modelo Fase 3 atual',cap:d=>wd(d)<5?150:wd(d)===5?240:0,
  pace:m=>['Língua Portuguesa','Inglês'].includes(m)?0.8:0.45,pc:a=>['Língua Portuguesa','Inglês'].includes(a.m)?0.88+rr(a.i+'p')*0.1:0.6+rr(a.i+'p')*0.14,fase:3,ciclo:PRE['Fase 3 – Pré-edital (35 h)']};
 return{...base,desc:'prova em 75 dias, edital oficial publicado no dia 5, base incompleta (30% de LP, DC e DP já lidos); modelo Fase 3 antigo; 4 h nos dias úteis',cap:d=>wd(d)<5?240:wd(d)===5?240:60,
  pc:a=>0.66+rr(a.i+'p')*0.2,fase:3,ciclo:PRE3_ANTIGO,prova:addR(D0,75),oficialDia:addR(D0,5),hist:['Língua Portuguesa','Direito Constitucional','Direito Penal']}}

function roda(nome,est){const pf=perfil(nome),B=est==='B',M=B?MB:MA,P3=M.PAR3;
 const read=AUL.map(()=>0),done=AUL.map(()=>false),fixPend=AUL.map(()=>false),Q=AUL.map(()=>[]);
 /* histórico já existente (perfil 5): 30% das páginas de três matérias, lidas antes do início, sem revisão pendente */
 if(pf.hist)for(const m of pf.hist){const L=AUL.filter(a=>a.m===m),T=L.reduce((s,a)=>s+a.pg,0);let r=Math.round(T*0.3);for(const a of L){const k=Math.min(a.pg,r);read[a.i]=k;r-=k;if(k===a.pg){done[a.i]=true;Q[a.i].push({data:addR(D0,-20),q:20,ac:Math.round(20*pf.pc(a)),fin:'fix'})}if(r<=0)break}}
 const U=[],CT={},HR=[];let uid=0,fase=pf.fase,faseDesde=D0,adiado=null,nAdia=0;const FASES=[],SER=[],AJ=[],ORD=[],VIAB={},SIMS=[];
 const tot={semMat:0,disp:0,teo:0,fix:0,rev:0,ev:0,pg:0,pgComp:0,pgOutro:0,porMat:{},dias:[0,0,0]};const last={},gap={},first={};let ses=0,primeiro=null;
 const ciclo0=pf.ciclo.map(([m,h])=>({m,h}));let pos=0,parcial=0,semAv=0;const usado={};let orc={n:0,d:null,baixo:0};
 const partes=u=>R4.unidade(u,CT[u.id]||[],P);const pace=()=>R4.ritmoRevR(HR,P);
 const estm=ps=>R4.estR({pg:R4.plenR(ps.flatMap(x=>x.p.pg)),lei:{n:0,w:0},err:0,pace:pace()},P).min;
 function grupos(dt){const G={};for(const u of U)for(const p of partes(u)){if(p.due>addR(dt,R4.tolR(p.I,P)))continue;(G[u.aula]=G[u.aula]||{aula:u.aula,ps:[]}).ps.push({u,p})}
  return Object.values(G).map(g=>{const ps=g.ps.sort((x,y)=>x.p.due.localeCompare(y.p.due)||x.p.id.localeCompare(y.p.id));if(!ps.some(x=>x.p.due<=dt))return null;
   const w=ps.find(x=>x.p.queda)||ps.find(x=>['D','P','d','X'].includes(x.p.cls))||ps[0];const due=ps[0].p.due;
   const pr=R4.prioR({due,cls:w.p.cls,queda:w.p.queda,err:0,I:Math.min(...ps.map(x=>x.p.I)),prim:ps.some(x=>!x.p.hist.length)},dt,P);return{aula:g.aula,ps,pr,due,est:estm(ps)}}).filter(Boolean).sort((a,b)=>b.pr.s-a.pr.s||a.due.localeCompare(b.due)||a.aula-b.aula)}
 const ordA=m=>{const L=AUL.filter(a=>a.m===m&&!done[a.i]);return L.find(a=>read[a.i]>0)||L[0]};
 const ordB=m=>{const L=AUL.filter(a=>a.m===m&&!done[a.i]);const o=E.ordemR(L.map(a=>({id:a.i,o:a.i,ta:read[a.i]>0,corr:a.corr})));return o.length?AUL[o[0].id]:null};
 const prox=m=>B?ordB(m):ordA(m);
 const stat=(m,dt)=>{const L=AUL.filter(a=>a.m===m),T=L.reduce((s,a)=>s+a.pg,0),lid=L.reduce((s,a)=>s+read[a.i],0);let dif=0;
  L.forEach(a=>{if(!Q[a.i].length)return;const d=M.domR(Q[a.i],P3);if(d.cls==='crit'||d.queda)dif++});
  const o={m,cob:T?lid/T:1,naoEst:L.length?L.filter(a=>!read[a.i]).length/L.length:0,dif,pend:0,dias:last[m]?difR(dt,last[m]):null,peso:null};
  if(B){o.outro=REF.outros.includes(m);const ini=addR(dt,-60);let q=0,ac=0;const D=new Set();SIMS.filter(s=>s.d<=dt&&s.d>=ini).forEach(s=>(s.mat||[]).filter(x=>x.m===m).forEach(x=>{q+=x.q;ac+=x.ac;D.add(s.d)}));
   if(q>=P3.amQ&&D.size>=P3.amDias&&ac/q*100<P3.crit)o.simCrit=`${Math.round(ac/q*1000)/10}% em ${q} questões`}
  return o};
 const fixar=(a,dt,min)=>{const q=Math.max(1,Math.floor(min/2.5)),pc=pf.pc(a);const ac=Math.min(q,Math.round(q*Math.min(1,pc+(hsh(nome+a.i+dt+'f')-0.5)*0.1)));Q[a.i].push({data:dt,q,ac,fin:'fix'});fixPend[a.i]=false;tot.fix+=min;return min};
 for(let i=0;i<90;i++){const dt=addR(D0,i),ini=monday(dt);if(dt===ini)for(const k in usado)delete usado[k];
  const cap=[0,1,2,3,4,5,6].map(j=>pf.cap(addR(ini,j))),capHoje=pf.cap(dt);tot.disp+=capHoje;
  const G0=grupos(dt).filter(g=>g.due<dt).map(g=>({atraso:difR(dt,g.due),min:g.est}));const capN=R4.capNR(cap,P);
  orc=R4.orcR(orc,R4.alvoOrcR(G0,capN,P).n,dt,P);const nv=orc.n;tot.dias[nv]++;const P3x={...P3,revFrac:P.orc[nv]};
  /* ciclo ajustado pelo motor (A: original; B: com os fatores da etapa 5), total de minutos igual */
  const ms=[...new Set(ciclo0.map(x=>x.m))];const hist={dias:primeiro?difR(dt,primeiro):0,ses};
  const aj=M.ajusteCicloR(ciclo0.map(x=>({...stat(x.m,dt),h:x.h})),P3,hist);const ciclo=M.cicloAjR(ciclo0,aj);
  if(i%15===14)AJ.push({d:dt,f:Object.fromEntries(ms.map(m=>[m,Math.round(aj[m].f*100)/100])),raz:Object.fromEntries(ms.filter(m=>aj[m].f!==1).map(m=>[m,aj[m].raz]))});
  const seen=new Set();const rev=d=>{if(d<dt)d=dt;let m=0;for(const g of grupos(d)){const nv=g.ps.filter(x=>!seen.has(x.p.id));if(!nv.length)continue;nv.forEach(x=>seen.add(x.p.id));m+=estm(nv)}return m};
  const semRest=cap.reduce((a,b)=>a+b,0)-Object.values(usado).reduce((a,b)=>a+b,0);
  const pl=M.planR({ini,from:dt,cap,usado:{...usado},ev:eventos(fase,ini),ciclo,pos,parcial,rev,revAtras:d=>grupos(d).some(g=>g.due<d),pend:[],semAvanco:semAv,semRest},P3x,()=>'i'+(++uid));
  const Lh=pl.itens[dt]||[];const rvMin=Lh.filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0);
  /* eventos da fase (simulado/redação) */
  let evMin=0;for(const x of Lh.filter(x=>x.t==='sim'||x.t==='red')){evMin+=x.min;if(x.t==='sim'){const mats=[...new Set(ciclo0.map(c=>c.m))].filter(m=>m!=='Redação').slice(0,10);const qm=6;
    const mat=mats.map(m=>{const L=AUL.filter(a=>a.m===m);const pc=L.reduce((s,a)=>s+pf.pc(a),0)/L.length;return{m,q:qm,ac:Math.min(qm,Math.round(qm*pc+(hsh(nome+dt+m)-0.5)))}});
    SIMS.push({d:dt,total:mats.length*qm,ac:mat.reduce((s,x)=>s+x.ac,0),...(pf.porMat?{mat}:{})})}}
  tot.ev+=evMin;
  /* revisões na ordem de prioridade (REV4), dentro do tempo do item */
  let left=rvMin;for(const g of grupos(dt)){if(left<P.revMinG&&!(left>=5&&g.est<=left))break;let ps=g.ps;if(g.est>left){const o=[];for(const x of g.ps){if(o.length&&estm([...o,x])>left)break;o.push(x)}ps=o}
   const usa=Math.min(left,estm(ps));const a=AUL[g.aula],pc=pf.pc(a),n=ps[0].p.hist.length+1;const q=hsh(nome+g.aula+dt+'q')<0.6?10:0,ac=q?Math.min(q,Math.round(q*Math.min(1,pc+(hsh(nome+g.aula+dt+'r')-0.5)*0.1))):null;
   const av=pc<0.6?'dif':pc<0.8?'parc':'bem';const sid='r'+dt+'a'+g.aula;
   for(const{u,p}of ps)(CT[u.id]=CT[u.id]||[]).push({s:p.id,d:dt,v4:true,k:'rev',ev:{q,ac,av,...(ps.length>1?{esc:'grupo'}:{})},sid});
   if(q)Q[g.aula].push({data:dt,q,ac,fin:'rev'});const pgs=R4.plenR(ps.flatMap(x=>x.p.pg));if(pgs)HR.push({pg:pgs,min:Math.max(5,Math.round(pgs*pf.ritmoRev))});
   tot.rev+=usa;left-=usa;ses++}
  const exeRev=rvMin-Math.max(0,left);
  /* blocos do ciclo: fixação pendente primeiro, depois teoria na aula escolhida pela estratégia */
  let blT=0;for(const x of Lh.filter(x=>x.t==='bl')){let t=x.min;const m=x.m;blT+=t;
   if(!AUL.some(a=>a.m===m)){tot.semMat+=t;tot.porMat[m]=(tot.porMat[m]||0)+t;if(t>0){if(last[m])gap[m]=Math.max(gap[m]||0,difR(dt,last[m]));last[m]=dt;ses++;primeiro=primeiro||dt}continue}
   for(const a of AUL.filter(a=>a.m===m&&fixPend[a.i])){if(t<10)break;t-=fixar(a,dt,Math.min(t,40))}
   while(t>=10){const a=prox(m);if(!a)break;const alt=(B?ordA(m):ordB(m));if(alt&&alt.i!==a.i)ORD.push({d:dt,m,escolhida:a.nome,outra:alt.nome});
    const pgs=Math.min(a.pg-read[a.i],Math.floor(t*(pf.pace(m)||0.5)));if(pgs<=0)break;const de=read[a.i]+1;read[a.i]+=pgs;t-=Math.ceil(pgs/(pf.pace(m)||0.5));tot.teo+=Math.ceil(pgs/(pf.pace(m)||0.5));tot.pg+=pgs;
    if(a.corr==='comp')tot.pgComp+=pgs;if(a.corr==='outro')tot.pgOutro+=pgs;U.push({id:'t'+dt+'a'+a.i+'p'+de,ini:dt,pg:[[de,read[a.i]]],aula:a.i});
    if(read[a.i]>=a.pg){done[a.i]=true;fixPend[a.i]=true;if(t>=10)t-=fixar(a,dt,Math.min(t,40))}}
   tot.porMat[m]=(tot.porMat[m]||0)+x.min-Math.max(0,t);if(x.min-t>0){if(last[m])gap[m]=Math.max(gap[m]||0,difR(dt,last[m]));else first[m]=dt;last[m]=dt;ses++;primeiro=primeiro||dt}}
  usado[dt]=exeRev+blT+evMin;
  let rest=ciclo[pos].h*60-parcial-blT;if(rest<=0){pos=(pos+1)%ciclo.length;parcial=0}else parcial+=blT;semAv=blT>0?0:semAv+1;
  /* fase (só B): retrato do dia com o que já aconteceu; recomendação estável por 7 dias; o aluno confirma ou adia */
  if(B){const Mp=ms.filter(m=>PREV.has(m));let T=0,L=0,av=0,dif=0;const comEv=new Set();
   Mp.forEach(m=>AUL.filter(a=>a.m===m).forEach(a=>{if(a.corr!=='comp'&&a.corr!=='outro'){T+=a.pg;L+=read[a.i]}if(Q[a.i].length){comEv.add(m);const d=MB.domR(Q[a.i],P3);if(['crit','dev','bom'].includes(d.cls)){av++;if(d.cls==='crit'||d.queda)dif++}}}));
   SER.push({oficial:!!(pf.oficialDia&&dt>=pf.oficialDia),diasEstudo:0,
    matsAval:Mp.filter(m=>comEv.has(m)).length,matsPrev:Mp.length,cob:T?L/T:0,matsCont:Mp.filter(m=>last[m]).length,diasFase:difR(dt,faseDesde),dif,avaliadas:av,sims:SIMS.filter(s=>s.d<=dt).length});
   if(blT+exeRev>0)DE.add(dt);SER[SER.length-1].diasEstudo=DE.size;
   const r=E.faseR(fase,SER.slice(-7),dt,adiado);if(r.rec!=null){if(pf.aceita(nAdia)){FASES.push({d:dt,de:fase,para:r.rec,motivos:r.R,acao:'confirmou'});fase=r.rec;faseDesde=dt;adiado=null;SER.length=0}else{FASES.push({d:dt,de:fase,para:r.rec,motivos:r.R,acao:'agora não'});adiado=dt;nAdia++}}}
  if([29,59,89].includes(i)){const ritmo=tot.teo?tot.pg/tot.teo:null;const it=[];let pg=0,fx=0;
   ms.forEach((m,mi)=>{const L=AUL.filter(a=>a.m===m&&!done[a.i]);const o=B?E.ordemR(L.map(a=>({id:a.i,o:a.i,ta:read[a.i]>0,corr:a.corr}))).map(x=>AUL[x.id]):L.sort((x,y)=>(read[y.i]>0)-(read[x.i]>0)||x.i-y.i);
    o.forEach((a,k)=>{const p=a.pg-read[a.i];pg+=p;it.push({id:a.i,pg:p,tier:E.TIER[a.corr]??0,k,mi})});fx+=AUL.filter(a=>a.m===m&&fixPend[a.i]).length});
   it.sort((x,y)=>x.tier-y.tier||x.k-y.k||x.mi-y.mi);const capS=[0,1,2,3,4,5,6].map(j=>pf.cap(addR(monday(dt),j))).reduce((a,b)=>a+b,0);
   const evS=[0,7].map(o=>Object.values(eventos(fase,addR(monday(dt),o))).flat().reduce((s,x)=>s+x.min,0)).reduce((a,b)=>a+b,0)/2;
   if(B){const v=E.viabR5({ritmo,pg,leiMin:0,fixMin:fx*40,prova:pf.prova,hoje:dt,capSemana:Math.max(0,capS-evS),revFrac:P.orc[nv],itens:it,semExt:REF.semMaterial.length});
    VIAB['d'+(i+1)]={status:v.status,need:v.need,disp:v.disp,dias:v.dias,semanas:v.semanas,naoCabem:v.falta.length,naoCabemPrevistas:v.falta.filter(id=>AUL[id].corr!=='comp'&&AUL[id].corr!=='outro').length,semMaterial:v.semMaterial}}
   else{const dias=pf.prova?difR(pf.prova,dt):null;VIAB['d'+(i+1)]=dias==null?{status:null,obs:'sem data de prova: a versão anterior não estima'}:{...MA.viabR(pg,ritmo,capS/7*dias,0.6),dias,obs:'só teoria; ignora revisões, eventos e fixação'}}}}
 /* indicadores finais */
 const fim=addR(D0,90),ms=[...new Set(ciclo0.map(x=>x.m))];let atr=0,maxAtr=0,minPend=0;const pg={};
 for(const u of U)for(const p of partes(u))if(p.due<fim){atr++;maxAtr=Math.max(maxAtr,difR(fim,p.due));(pg[u.aula]=pg[u.aula]||[]).push({u,p})}
 for(const a in pg)minPend+=estm(pg[a]);
 const Wt=AUL.reduce((s,a)=>s+a.w,0),cobP=AUL.reduce((s,a)=>s+a.w*read[a.i]/a.pg,0)/Wt;
 const cicloA=AUL.filter(a=>ms.includes(a.m)),cobG=cicloA.reduce((s,a)=>s+read[a.i],0)/cicloA.reduce((s,a)=>s+a.pg,0);
 const obrig=AUL.filter(a=>a.w>0&&ms.includes(a.m)&&!read[a.i]).length,obrigTot=AUL.filter(a=>a.w>0&&ms.includes(a.m)).length;
 for(const m of ms.filter(m=>m!=='Redação'))if(last[m])gap[m]=Math.max(gap[m]||0,difR(fim,last[m]));else gap[m]=90;
 const iniciadas=AUL.filter(a=>read[a.i]>0&&!done[a.i]).length,invalidas=AUL.filter(a=>done[a.i]&&read[a.i]<a.pg).length;
 return{perfil:nome,descricao:pf.desc,estrategia:B?'B (etapa 5)':'A (etapa 4)',tempo:{disponivel:tot.disp,teoria:tot.teo,fixacao:tot.fix,revisao:tot.rev,simuladosRedacao:tot.ev,blocoSemMaterialNaPlataforma:tot.semMat},
  paginas:tot.pg,paginasComplementares:tot.pgComp,paginasOutroConcurso:tot.pgOutro,coberturaPrioritaria:Math.round(cobP*1000)/10,coberturaGeral:Math.round(cobG*1000)/10,
  conteudoComQuestaoDe2018NaoIniciado:`${obrig} de ${obrigTot} aulas`,revisoesAtrasadasNoFim:atr,minutosPendentesNoFim:minPend,maiorAtrasoPendente:maxAtr,diasPorNivel:{'40%':tot.dias[0],'50%':tot.dias[1],'60%':tot.dias[2]},
  minutosPorMateria:tot.porMat,maiorIntervaloSemContato:gap,fases:FASES,faseFinal:fase,viabilidade:VIAB,aulasIniciadasNaoConcluidas:iniciadas,aulasConcluidasSemTodasAsPaginas:invalidas,
  simulados:SIMS.length,_sims:SIMS,ajustesDoCiclo:AJ,escolhasDiferentesDaOutraEstrategia:ORD.length,exemplosDeEscolha:ORD.slice(0,4)}}
const DE=new Set();
const out=[];for(const n of['1-consistente','2-dificuldades','3-irregular','4-previo-desigual','5-prova-proxima']){for(const e of['A','B']){DE.clear();out.push(roda(n,e))}}
/* verificações da simulação (não medem aprendizagem; conferem regras e trade-offs) */
const R=[];const ok=(n,c,d='')=>{R.push({n,ok:!!c,det:String(d).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(d?' | '+String(d).slice(0,200):''))};
const par=n=>[out.find(x=>x.perfil===n&&x.estrategia[0]==='A'),out.find(x=>x.perfil===n&&x.estrategia[0]==='B')];
for(const n of['1-consistente','2-dificuldades','3-irregular','4-previo-desigual','5-prova-proxima']){const[a,b]=par(n);
 ok(`S ${n}: mesma disponibilidade nas duas estratégias`,a.tempo.disponivel===b.tempo.disponivel,a.tempo.disponivel);
 ok(`S ${n}: nenhuma aula concluída sem todas as páginas (sem conclusão fictícia)`,a.aulasConcluidasSemTodasAsPaginas===0&&b.aulasConcluidasSemTodasAsPaginas===0);
 ok(`S ${n}: B não lê mais páginas complementares/de outro concurso que A`,b.paginasComplementares+b.paginasOutroConcurso<=a.paginasComplementares+a.paginasOutroConcurso,`A ${a.paginasComplementares}+${a.paginasOutroConcurso} · B ${b.paginasComplementares}+${b.paginasOutroConcurso}`);
 ok(`S ${n}: fatores do ciclo sempre entre 0,85 e 1,15`,[a,b].every(x=>x.ajustesDoCiclo.every(j=>Object.values(j.f).every(f=>f>=0.849&&f<=1.151))));
 ok(`S ${n}: B não muda de fase sem 7 dias de critério (ou edital oficial)`,b.fases.every(f=>f.motivos.length>0));}
{const[a,b]=par('3-irregular');ok('S 3-irregular: com conteúdo de outro concurso no ciclo, B dá menos minutos a Realidade de Goiás',(b.minutosPorMateria['Realidade de Goiás']||0)<(a.minutosPorMateria['Realidade de Goiás']||0)||(a.minutosPorMateria['Realidade de Goiás']||0)===0,`A ${a.minutosPorMateria['Realidade de Goiás']} · B ${b.minutosPorMateria['Realidade de Goiás']}`);
 ok('S 3-irregular: a primeira recomendação é adiada pelo aluno e respeitada',b.fases.length===0||b.fases[0].acao==='agora não',JSON.stringify(b.fases.map(f=>[f.d,f.para,f.acao])))}
{const[a,b]=par('5-prova-proxima');ok('S 5-prova-proxima: edital oficial → fase 4 recomendada logo após o registro',b.fases.some(f=>f.para===4&&f.d<=addR(D0,6)),JSON.stringify(b.fases.map(f=>[f.d,f.para])));
 ok('S 5-prova-proxima: viabilidade da etapa 5 inclui revisões e eventos (tempo disponível menor que a conta antiga)',b.viabilidade.d30.disp!=null&&a.viabilidade.d30.disp!=null&&b.viabilidade.d30.disp<a.viabilidade.d30.disp,`A ${a.viabilidade.d30.disp} · B ${b.viabilidade.d30.disp}`)}
{const[a,b]=par('2-dificuldades');const q=b._sims.filter(x=>x.d>=addR(D0,29)&&x.d<addR(D0,89)).flatMap(x=>x.mat||[]).filter(x=>x.m==='Direito Penal').reduce((s,x)=>s+x.q,0);const sinal=b.ajustesDoCiclo.some(j=>Object.values(j.raz).flat().some(r=>/simulados/.test(r)));
 ok('S 2-dificuldades: sinal de simulado por matéria só com 30+ questões da matéria em 60 dias (conservador; a dificuldade já aparece pelas questões das aulas)',(q>=30)===sinal&&b.ajustesDoCiclo.slice(-1)[0].raz['Direito Penal'].some(r=>/dificuldade confirmada/.test(r)),`Direito Penal nos simulados dos últimos 60 dias: ${q} questões; sinal ${sinal}`)}
const f=R.filter(x=>!x.ok);console.log(`\n${R.length-f.length}/${R.length} aprovados`);
fs.writeFileSync(process.env.OUT||'/tmp/e21/e5/simulacao-90-dias.json',JSON.stringify({gerado:'simulação determinística (hash), dados fictícios',resultados:out,verificacoes:R},null,1));
const resumo=out.map(x=>({perfil:x.perfil,est:x.estrategia[0],teo:x.tempo.teoria,fix:x.tempo.fixacao,rev:x.tempo.revisao,ev:x.tempo.simuladosRedacao,pg:x.paginas,comp:x.paginasComplementares,outro:x.paginasOutroConcurso,cobP:x.coberturaPrioritaria,cobG:x.coberturaGeral,naoIni:x.conteudoComQuestaoDe2018NaoIniciado,atr:x.revisoesAtrasadasNoFim,minPend:x.minutosPendentesNoFim,maxAtr:x.maiorAtrasoPendente,fase:x.faseFinal,fases:x.fases.map(f=>f.d+':'+f.de+'→'+f.para+'('+f.acao+')').join(' '),viab90:JSON.stringify(x.viabilidade.d90),gapMax:Math.max(...Object.entries(x.maiorIntervaloSemContato).filter(([k])=>k!=='Redação').map(([,v])=>v)),difEsc:x.escolhasDiferentesDaOutraEstrategia}));
fs.writeFileSync('/tmp/e21/e5/simulacao-90-dias-resumo.json',JSON.stringify(resumo,null,1));console.table(resumo.map(({viab90,fases,...r})=>r));
process.exit(f.length?1:0);
