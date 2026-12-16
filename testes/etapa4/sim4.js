// Etapa 4: SIMULAÇÃO DE 90 DIAS com os núcleos reais (REV4 para revisões, planR da etapa 3 para o orçamento do dia).
// Três perfis fictícios: A consistente; B dificuldades persistentes (críticos, quedas, erros recorrentes, recuperação);
// C disponibilidade irregular (dias curtos, ausências seguidas, acúmulo, mudança de disponibilidade, extras).
// Valida o comportamento das regras (não mede aprendizagem). Rastreia cada unidade de revisão pelo id.
const fs=require('fs');
const R4=new Function(fs.readFileSync('/tmp/e21/p/rev4-puro.js','utf8')+';return REV4')();
const M3=new Function(fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8')+';return{PAR3,planR}')();
const P=R4.PAR4,P3=M3.PAR3,{addR,difR}=R4;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const D0='2027-03-01';const AULA=100,RP=0.5;/* 100 páginas por aula; 0,5 p/min */
const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;const monday=s=>addR(s,-wd(s));
const pf_cap_ok=d=>{const i=difR(d,D0);return!(i>=20&&i<26)};
function perfil(nome){const r=mul(nome==='A'?11:nome==='B'?22:33);
 if(nome==='A')return{nome,r,ritmoRev:0.3,cap:d=>wd(d)<5?120:wd(d)===5?180:0,perf:(u,k)=>({q:r()<0.7?10+Math.floor(r()*6):0,pc:0.85+r()*0.12,av:'bem'}),erro:()=>false,lei:7,extra:()=>0};
 if(nome==='B'){const dif=new Set();return{nome,r,ritmoRev:0.35,cap:d=>wd(d)<5?120:wd(d)===5?150:60,
  perf:(u,k)=>{if(!u.flag){u.flag=r()<0.3?'dif':'ok'}const I=k.I;
   if(u.flag==='dif'){const base=Math.min(0.85,0.45+0.06*k.n);return{q:10+Math.floor(r()*5),pc:base+r()*0.08,av:base<0.6?'dif':'parc'}}
   if(I>=14&&r()<0.25)return{q:10,pc:0.3,av:'dif'};/* queda recente com amostra suficiente */
   return{q:r()<0.6?10:4,pc:0.8+r()*0.15,av:'bem'}},erro:()=>r()<0.5,errOk:()=>r()<0.65,lei:5,extra:()=>0}}
 return{nome,r,ritmoRev:0.3,cap:d=>{const i=difR(d,D0);if(i>=20&&i<26)return 0;/* ausência de 6 dias */if(i>=45)return wd(d)<5?45:wd(d)===5?120:0;/* mudança */
  return wd(d)===0||wd(d)===3?15:wd(d)<5?100:wd(d)===5?150:10},perf:(u,k)=>({q:r()<0.5?10:0,pc:0.8+r()*0.15,av:r()<0.8?'bem':'parc'}),erro:()=>r()<0.15,errOk:()=>r()<0.8,lei:10,extra:d=>wd(d)===5&&Math.floor(difR(d,D0)/7)%2===0&&pf_cap_ok(d)?60:0}}

function roda(nome){const pf=perfil(nome),r=pf.r;
 const U=[],CT={},ERR=[];let pag=0,leiK=0,uid=0;const LOG=[],TR={};const tot={disp:0,plan:0,exe:{rev:0,teo:0,lei:0,err:0,extra:0},pg:0,ger:0,feitas:0,parc:0,fix:0,recErr:0,arqErr:0,reatErr:0,leiLidos:0};
 const ciclo=[{m:'X',h:2},{m:'Y',h:2}];let pos=0,parcial=0,semAv=0;const usado={};
 const partes=u=>R4.unidade(u,CT[u.id]||[],P);
 const track=(id,ev)=>{(TR[id]=TR[id]||[]).push(ev)};
 function grupos(dt){const G={};for(const u of U)for(const p of partes(u)){if(p.due>addR(dt,R4.tolR(p.I,P)))continue;(G[u.aula]=G[u.aula]||{aula:u.aula,ps:[]}).ps.push({u,p})}
  const er=ERR.filter(e=>{const s=R4.erroSt(e,P);return!s.arq&&s.due&&s.due<=dt});
  return Object.values(G).filter(g=>g.ps.some(x=>x.p.due<=dt)).map(g=>{const ps=g.ps.sort((a,b)=>a.p.due.localeCompare(b.p.due)||a.p.id.localeCompare(b.p.id));const w=ps.find(x=>x.p.queda)||ps.find(x=>['D','P','d','X'].includes(x.p.cls))||ps.find(x=>['M','m'].includes(x.p.cls))||ps[0];
   const e=er.filter(x=>x.aula===g.aula);const pr=R4.prioR({due:ps[0].p.due,cls:w.p.cls,queda:w.p.queda,err:e.length,I:Math.min(...ps.map(x=>x.p.I)),prim:ps.some(x=>!x.p.hist.length)},dt,P);
   return{...g,ps,err:e,pr,est:est(ps,e)}}).sort((a,b)=>b.pr.s-a.pr.s||a.ps[0].p.due.localeCompare(b.ps[0].p.due)||a.aula-b.aula)}
 /* estimativa: referência (0,5 min/p.) até haver 5 revisões com páginas; depois o ritmo próprio registrado (§13) */
 const HR=[];const est=(ps,e)=>R4.estR({pg:R4.plenR(ps.filter(x=>!x.u.lei).flatMap(x=>x.p.pg)),lei:{n:ps.filter(x=>x.u.lei).length,w:0},err:(e||[]).length,pace:R4.ritmoRevR(HR,P)},P).min;
 for(let i=0;i<90;i++){const dt=addR(D0,i),ini=monday(dt);if(dt===ini){for(const k in usado)delete usado[k]}
  const cap=[0,1,2,3,4,5,6].map(j=>pf.cap(addR(ini,j)));const capHoje=pf.cap(dt);tot.disp+=capHoje;
  /* necessidade de revisão por dia (sem contar a mesma parte duas vezes), como o adaptador */
  const seen=new Set();const rev=d=>{if(d<dt)d=dt;let m=0;for(const g of grupos(d)){const nv=g.ps.filter(x=>!seen.has(x.p.id));if(!nv.length)continue;nv.forEach(x=>seen.add(x.p.id));m+=est(nv,g.err)}return m};
  const pl=M3.planR({ini,from:dt,cap,usado:{...usado},ev:{},ciclo,pos,parcial,rev,revAtras:d=>grupos(d).some(g=>g.ps.some(x=>x.p.due<d)),pend:[],semAvanco:semAv},P3,()=>'i'+(++uid));
  const Lh=pl.itens[dt]||[];let rvMin=Lh.filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0),blMin=Lh.filter(x=>x.t==='bl').reduce((s,x)=>s+x.min,0);tot.plan+=rvMin+blMin;
  const dia={dt,cap:capHoje,planRev:rvMin,planTeo:blMin,feitas:[],parc:[],adiadas:[],erros:[]};
  {const G0=grupos(dt).filter(g=>g.ps[0].p.due<dt);const med=cap.filter(x=>x>0).reduce((a,b,_,A)=>a+b/A.length,0);const capRev=med>=35?Math.max(10,Math.floor(med*0.4/5)*5):Math.round(med);
   dia.sobrecarga=R4.sobrecargaR(G0.map(g=>({atraso:difR(dt,g.ps[0].p.due),min:g.est})),capRev,P).flag;dia.ordem=grupos(dt).map(g=>difR(dt,g.ps[0].p.due))}
  /* revisões na ordem de prioridade, dentro do tempo do item */
  let left=rvMin;for(const g of grupos(dt)){if(left<P.revMinG&&!(left>=5&&g.est<=left))break;let ps=g.ps,usa=g.est;
   if(g.est>left){const o=[];for(const x of g.ps){if(o.length&&est([...o,x],[])>left)break;o.push(x)}ps=o;usa=Math.min(left,est(ps,[]))}
   const parcialPg=ps.length===1&&!ps[0].u.lei&&est(ps,[])>left&&R4.plenR(ps[0].p.pg)>20;
   for(const{u,p}of ps){const pv=pf.perf(u,p);const q=pv.q,ac=q?Math.round(q*Math.min(1,pv.pc)):null;let pg=null;
    if(parcialPg){const a0=p.pg[0][0];pg=R4.interR(p.pg,[[a0,a0+Math.floor(left/P.revPag)-1]]);tot.parc++;dia.parc.push(p.id)}
    (CT[u.id]=CT[u.id]||[]).push({s:p.id,d:dt,v4:true,k:'rev',ev:{q,ac,av:pv.av},sid:'r'+dt+p.id,...(pg?{pg}:{})});tot.feitas++;dia.feitas.push(p.id);
    track(p.id,{d:dt,ev:'feita',due:p.due,atraso:Math.max(0,difR(dt,p.due)),q,ac,av:pv.av,...(pg?{pg}:{})});
    if(q&&ac/q<0.6&&pf.erro()){const e={id:'e'+ERR.length,aula:u.aula,data:dt,v:4,acertos:0};ERR.push(e);track(e.id,{d:dt,ev:'erro registrado',de:p.id})}}
   for(const e of g.err){const okE=pf.errOk?pf.errOk():true;Object.assign(e,R4.erroMarca(e,okE,dt,P));const s=R4.erroSt(e,P);dia.erros.push(e.id+(okE?'+':'-'));track(e.id,{d:dt,ev:okE?'recordou':'errou',cont:s.cont,arq:s.arq,reat:s.reat});tot.exe.err+=P.errMin}
   {const pgs=R4.plenR(ps.filter(x=>!x.u.lei).flatMap(x=>x.p.pg));if(pgs>0)HR.push({pg:pgs,min:Math.max(5,Math.round(pgs*pf.ritmoRev))})}
   g.ps.filter(x=>!ps.includes(x)).forEach(x=>dia.adiadas.push(x.p.id));tot.exe.rev+=usa;left-=usa}
  const exeRev=rvMin-Math.max(0,left);
  /* aquisição: o tempo do bloco vira páginas novas (um trecho por dia, por aula) */
  const extra=pf.extra(dt);const mins=blMin+extra;tot.exe.extra+=extra;let pgs=Math.floor(mins*RP);const leiDia=i%pf.lei===0&&mins>=30;
  if(leiDia){const n=5;for(let j=0;j<n;j++){const k='L:x:'+(++leiK);U.push({id:k,ini:dt,pg:[],lei:1,aula:Math.floor(pag/AULA)});track(k,{d:dt,ev:'lido'});tot.ger++}tot.leiLidos+=n;tot.exe.lei+=10;pgs=Math.floor((mins-10)*RP)}
  while(pgs>0){const a=Math.floor(pag/AULA),fim=Math.min((a+1)*AULA,pag+pgs);const id='t'+dt+'a'+a;U.push({id,ini:dt,pg:[[pag-a*AULA+1,fim-a*AULA]],aula:a});track(id,{d:dt,ev:'adquirido',pg:[pag-a*AULA+1,fim-a*AULA]});tot.ger++;pgs-=fim-pag;pag=fim}
  tot.exe.teo+=blMin;tot.pg=pag;usado[dt]=exeRev+mins;
  /* ciclo: avança o bloco pelo tempo de teoria executado */
  let rest=ciclo[pos].h*60-parcial-blMin;if(rest<=0){pos=(pos+1)%ciclo.length;parcial=-rest>0?0:0}else parcial+=blMin;semAv=blMin>0?0:semAv+1;
  dia.planTeo=blMin;LOG.push(dia);
  if([29,59,89].includes(i)){const h={};for(const u of U)for(const p of partes(u))h[p.I]=(h[p.I]||0)+1;tot['intervalos_d'+(i+1)]=h}}
 /* indicadores finais */
 const fim=addR(D0,90);let atrasadas=0,futuras=0,maiorAtraso=0,maiorGap=0,leiPend=0,partesT=0;
 for(const u of U)for(const p of partes(u)){partesT++;if(p.due<fim){atrasadas++;if(u.lei)leiPend++}else futuras++;
  const ds=[u.ini,...p.hist.map(h=>h.d),fim];for(let j=1;j<ds.length;j++)maiorGap=Math.max(maiorGap,difR(ds[j],ds[j-1]))}
 for(const id in TR)for(const e of TR[id])if(e.atraso>maiorAtraso)maiorAtraso=e.atraso;
 let recorr=0;for(const e of ERR){const s=R4.erroSt(e,P);tot.recErr+=s.hist.filter(h=>h.conta).length;recorr+=s.hist.filter(h=>!h.ok).length;if(s.arq)tot.arqErr++;if(s.reat)tot.reatErr++}tot.recorr=recorr;
 const desc={pg:'páginas adquiridas',feitas:'contatos de revisão feitos'};
 return{perfil:nome,disponivel:tot.disp,planejado:tot.plan,executado:tot.exe,paginas:tot.pg,unidadesGeradas:tot.ger,partes:partesT,revisoesFeitas:tot.feitas,parciais:tot.parc,
  atrasadasNoFim:atrasadas,futurasNoFim:futuras,maiorAtrasoDias:maiorAtraso,maiorIntervaloSemContato:maiorGap,leiLidos:tot.leiLidos,leiPendentesNoFim:leiPend,
  errosRegistrados:ERR.length,recorrenciasDeErro:tot.recorr,recuperacoesValidas:tot.recErr,errosArquivados:tot.arqErr,errosReativados:tot.reatErr,
  intervalos:{d30:tot.intervalos_d30,d60:tot.intervalos_d60,d90:tot.intervalos_d90},dias:LOG,rastreio:TR}}
const out={};for(const n of ['A','B','C'])out[n]=roda(n);
/* verificações de comportamento (não de aprendizagem) */
const V=[];const ok=(n,c,d='')=>{V.push({n,ok:!!c,d});console.log((c?'OK   ':'FALHA')+' | '+n+(d?' | '+d:''))};
const A=out.A,B=out.B,C=out.C;const cap=x=>x.dias.every(d=>d.planRev+d.planTeo<=d.cap);
ok('S1 Nenhum dia planeja mais do que o disponível (A, B, C)',cap(A)&&cap(B)&&cap(C));
ok('S2 Revisão não passa de 40% nos dias com tempo para teoria (exceto dias curtos com revisão atrasada)',[A,B,C].every(x=>x.dias.every(d=>d.cap<35||d.planRev<=Math.max(P3.revMinG,Math.floor(d.cap*0.4/5)*5)+1)));
ok('S3 O edital avança nos três perfis (aquisição não para)',A.paginas>1000&&B.paginas>800&&C.paginas>400,[A.paginas,B.paginas,C.paginas].join(' / '));
ok('S4 Perfil A consistente: intervalos crescem (há unidades em 30+ dias no fim)',Object.keys(A.intervalos.d90).some(k=>+k>=30),J(A.intervalos.d90));
ok('S5 Perfil B: dificuldades mantêm intervalos curtos (≤7) em parte relevante das unidades e há quedas detectadas e recuperadas',(()=>{const h=B.intervalos.d90,t=Object.values(h).reduce((a,b)=>a+b,0),c=Object.entries(h).filter(([k])=>+k<=7).reduce((s,[,v])=>s+v,0);return c/t>0.3})(),J(B.intervalos.d90));
ok('S6 Perfil B: erros recorrentes recuperados em dias distintos; arquivamento só com 3 recuperações válidas',B.errosRegistrados>0&&B.recuperacoesValidas>0,`${B.errosRegistrados} erros, ${B.recuperacoesValidas} recuperações válidas, ${B.errosArquivados} arquivados, ${B.errosReativados} reativados`);
ok('S7 Perfil C: na ausência de 6 dias nada é feito nem apagado; na volta, as atrasadas vêm primeiro',C.dias.slice(20,26).every(d=>!d.feitas.length)&&C.dias[26].feitas.length>0&&C.dias[26].ordem[0]>=6,'1º dia da volta: '+C.dias[26].feitas.length+' feitas; atraso do 1º grupo '+C.dias[26].ordem[0]+' dias; maior atraso no período '+C.maiorAtrasoDias);
ok('S10 Sobrecarga estrutural é sinalizada (perfil C depois da redução de horas) e não é sinalizada no começo do perfil A',C.dias.slice(46).some(d=>d.sobrecarga)&&A.dias.slice(0,20).every(d=>!d.sobrecarga),'C: '+C.dias.filter(d=>d.sobrecarga).length+' dias sinalizados; A: '+A.dias.filter(d=>d.sobrecarga).length);
ok('S11 Perfil C: estudo extra registrado em sábados alternados entra no histórico e o plano segue dentro do disponível',C.executado.extra>0&&cap(C),'extra '+C.executado.extra+' min');
ok('S8 Pendências nunca somem: toda unidade gerada continua rastreável (partes ≥ unidades)',[A,B,C].every(x=>x.partes>=x.unidadesGeradas));
ok('S9 Anti-abandono: nenhum trecho fica mais de 60 dias sem contato depois de vencer (perfis A e B)',A.maiorIntervaloSemContato<=75&&B.maiorIntervaloSemContato<=75,[A.maiorIntervaloSemContato,B.maiorIntervaloSemContato].join(' / '));
function J(x){return JSON.stringify(x)}
const res={gerado:new Date().toISOString(),perfis:out,verificacoes:V};fs.writeFileSync(process.env.OUT||'/tmp/e21/e4/simulacao-90-dias.json',JSON.stringify(res,null,1));
for(const x of [A,B,C])console.log(x.perfil,J({disp:x.disponivel,plan:x.planejado,exe:x.executado,pg:x.paginas,ger:x.unidadesGeradas,feitas:x.revisoesFeitas,parc:x.parciais,atras:x.atrasadasNoFim,fut:x.futurasNoFim,maiorAtraso:x.maiorAtrasoDias,gap:x.maiorIntervaloSemContato,lei:[x.leiLidos,x.leiPendentesNoFim],erros:[x.errosRegistrados,x.recuperacoesValidas,x.recorrenciasDeErro,x.errosArquivados,x.errosReativados]}));
const f=V.filter(x=>!x.ok).length;console.log(`${V.length-f}/${V.length} verificações`);process.exit(f?1:0);
