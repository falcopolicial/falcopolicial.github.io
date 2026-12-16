// Etapa 4 (correções finais): SIMULAÇÃO DE 90 DIAS com os núcleos reais (REV4 para revisões e orçamento adaptativo,
// planR da etapa 3 para o plano do dia). Três perfis fictícios: A consistente; B dificuldades persistentes (críticos,
// quedas, erros recorrentes); C disponibilidade irregular (dias curtos, ausência, redução de horas, estudo extra).
// Cada perfil roda com duas políticas nas MESMAS condições: "fixo" (40% sempre) e "adapt" (40/50/60 por acúmulo).
// O acaso é controlado: cada resultado sai de um hash da chave (perfil + unidade + nível), igual nas duas políticas.
// Uma revisão agrupada gera UM registro de sessão: questões e acertos do conjunto; com mais de uma unidade, é evidência
// do conjunto (esc 'grupo'), nunca resultado inventado por unidade. Dispositivo de lei só recebe a autoavaliação.
// Valida o comportamento das regras (não mede aprendizagem).
const fs=require('fs');
const R4=new Function(fs.readFileSync('/tmp/e21/p/rev4-puro.js','utf8')+';return REV4')();
const M3=new Function(fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8')+';return{PAR3,planR}')();
const P=R4.PAR4,P3=M3.PAR3,{addR,difR}=R4;
/* acaso controlado: mesmo valor para a mesma chave, em qualquer política */
const hsh=k=>{let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296};
const D0='2027-03-01';const AULA=100,RP=0.5;/* 100 páginas por aula; 0,5 p/min */
const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;const monday=s=>addR(s,-wd(s));
function perfil(nome,semExtra){const rr=k=>hsh(nome+'|'+k);
 /* tendência de cada unidade (fixa por unidade e nível): pc = acerto esperado, q = questões feitas */
 if(nome==='A')return{nome,rr,ritmoRev:0.3,cap:d=>wd(d)<5?120:wd(d)===5?180:0,tend:(u,n)=>({q:rr(u.id+n+'q')<0.7?10+Math.floor(rr(u.id+n+'n')*6):0,pc:0.85+rr(u.id+n+'p')*0.12,av:'bem'}),erro:k=>false,errOk:k=>true,lei:7,leiAv:'bem',extra:()=>0};
 if(nome==='B')return{nome,rr,ritmoRev:0.35,cap:d=>wd(d)<5?120:wd(d)===5?150:60,
  tend:(u,n,I)=>{const dif=rr(u.id+'flag')<0.3;if(dif){const b=Math.min(0.85,0.45+0.06*n);return{q:10+Math.floor(rr(u.id+n+'n')*5),pc:b+rr(u.id+n+'p')*0.08,av:b<0.6?'dif':'parc'}}
   if(I>=14&&rr(u.id+n+'queda')<0.25)return{q:10,pc:0.3,av:'dif'};/* queda com amostra suficiente */
   return{q:rr(u.id+n+'q')<0.6?10:4,pc:0.8+rr(u.id+n+'p')*0.15,av:'bem'}},erro:k=>rr(k)<0.5,errOk:k=>rr(k)<0.65,lei:5,leiAv:'parc',extra:()=>0};
 return{nome,rr,ritmoRev:0.3,cap:d=>{const i=difR(d,D0);if(i>=20&&i<26)return 0;/* ausência de 6 dias */if(i>=45)return wd(d)<5?45:wd(d)===5?120:0;/* redução de horas */
  return wd(d)===0||wd(d)===3?15:wd(d)<5?100:wd(d)===5?150:10},tend:(u,n)=>({q:rr(u.id+n+'q')<0.5?10:0,pc:0.8+rr(u.id+n+'p')*0.15,av:rr(u.id+n+'a')<0.8?'bem':'parc'}),erro:k=>rr(k)<0.15,errOk:k=>rr(k)<0.8,lei:10,leiAv:'bem',
  extra:d=>!semExtra&&wd(d)===5&&Math.floor(difR(d,D0)/7)%2===0&&!(difR(d,D0)>=20&&difR(d,D0)<26)?60:0}}

function roda(nome,pol,o={}){const pf=perfil(nome,o.semExtra);
 const U=[],CT={},ERR=[],SES=[];let pag=0,leiK=0,uid=0;const LOG=[],TR={};
 const tot={disp:0,plan:0,exe:{rev:0,teo:0,lei:0,err:0,extra:0},estRev:0,realRev:0,pg:0,ger:0,feitas:0,parc:0,leiLidos:0,dias:[0,0,0],estr:0};
 const ciclo=[{m:'X',h:2},{m:'Y',h:2}];let pos=0,parcial=0,semAv=0;const usado={};let orc={n:0,d:null,baixo:0};
 const partes=u=>R4.unidade(u,CT[u.id]||[],P);
 const track=(id,ev)=>{(TR[id]=TR[id]||[]).push(ev)};
 const HR=[];const pace=()=>R4.ritmoRevR(HR,P);
 const est=(ps,e)=>R4.estR({pg:R4.plenR(ps.filter(x=>!x.u.lei).flatMap(x=>x.p.pg)),lei:{n:ps.filter(x=>x.u.lei).length,w:0},err:(e||[]).length,pace:pace()},P).min;
 /* esforço por modalidade, sem contar o mesmo minuto duas vezes: as partes somam o total da sessão */
 const modal=(ps,e,tot)=>{const t=R4.plenR(ps.filter(x=>!x.u.lei).flatMap(x=>x.p.pg))*(pace()||P.revPag),l=ps.filter(x=>x.u.lei).length*P.revLeiDisp,er=(e||[]).length*P.errMin,s=t+l+er||1;
  const a={teo:Math.round(tot*t/s),lei:Math.round(tot*l/s)};a.err=tot-a.teo-a.lei;return a};
 function grupos(dt){const G={};for(const u of U)for(const p of partes(u)){if(p.due>addR(dt,R4.tolR(p.I,P)))continue;(G[u.aula]=G[u.aula]||{aula:u.aula,ps:[]}).ps.push({u,p})}
  const er=ERR.filter(e=>{const s=R4.erroSt(e,P);return!s.arq&&s.due&&s.due<=dt});
  const aulas=new Set([...Object.keys(G).map(Number),...er.map(e=>e.aula)]);
  return[...aulas].map(a=>{const g=G[a]||{aula:a,ps:[]};const ps=g.ps.sort((x,y)=>x.p.due.localeCompare(y.p.due)||x.p.id.localeCompare(y.p.id));const e=er.filter(x=>x.aula===a);
   if(!ps.some(x=>x.p.due<=dt)&&!e.length)return null;
   const w=ps.find(x=>x.p.queda)||ps.find(x=>['D','P','d','X'].includes(x.p.cls))||ps.find(x=>['M','m'].includes(x.p.cls))||ps[0]||{p:{}};
   const due=[...ps.map(x=>x.p.due),...e.map(x=>R4.erroSt(x,P).due)].sort()[0];
   const pr=R4.prioR({due,cls:w.p.cls,queda:w.p.queda,err:e.length,I:ps.length?Math.min(...ps.map(x=>x.p.I)):1,prim:ps.some(x=>!x.p.hist.length)},dt,P);
   return{aula:a,ps,err:e,pr,due,est:est(ps,e)}}).filter(Boolean).sort((a,b)=>b.pr.s-a.pr.s||a.due.localeCompare(b.due)||a.aula-b.aula)}
 for(let i=0;i<90;i++){const dt=addR(D0,i),ini=monday(dt);if(dt===ini){for(const k in usado)delete usado[k]}
  const cap=[0,1,2,3,4,5,6].map(j=>pf.cap(addR(ini,j)));const capHoje=pf.cap(dt);tot.disp+=capHoje;
  /* orçamento do dia: avaliação diária com histerese (política adaptativa) ou 40% fixo */
  const G0=grupos(dt).filter(g=>g.due<dt).map(g=>({atraso:difR(dt,g.due),min:g.est}));const capN=R4.capNR(cap,P);
  const al=R4.alvoOrcR(G0,capN,P);if(pol==='adapt')orc=R4.orcR(orc,al.n,dt,P);const nv=pol==='adapt'?orc.n:0;
  const P3x={...P3,revFrac:P.orc[nv]};tot.dias[nv]++;
  /* sobrecarga estrutural: o acúmulo não caberia nem com 60% (na política fixa, medido pela mesma conta, para comparar) */
  const estr=R4.estruturalR(2,G0,capN,P)&&(pol!=='adapt'||nv===2);if(estr)tot.estr++;
  /* necessidade de revisão por dia (sem contar a mesma parte duas vezes), como o adaptador */
  const seen=new Set();const rev=d=>{if(d<dt)d=dt;let m=0;for(const g of grupos(d)){const nv=g.ps.filter(x=>!seen.has(x.p.id)),ne=g.err.filter(e=>!seen.has(e.id));if(!nv.length&&!ne.length)continue;nv.forEach(x=>seen.add(x.p.id));ne.forEach(e=>seen.add(e.id));m+=est(nv,ne)}return m};
  const semRest=cap.reduce((a,b)=>a+b,0)-Object.values(usado).reduce((a,b)=>a+b,0);
  const pl=M3.planR({ini,from:dt,cap,usado:{...usado},ev:{},ciclo,pos,parcial,rev,revAtras:d=>grupos(d).some(g=>g.due<d),pend:[],semAvanco:semAv,semRest},P3x,()=>'i'+(++uid));
  const Lh=pl.itens[dt]||[];let rvMin=Lh.filter(x=>x.t==='rev').reduce((s,x)=>s+x.min,0),blMin=Lh.filter(x=>x.t==='bl').reduce((s,x)=>s+x.min,0);tot.plan+=rvMin+blMin;
  const dia={dt,cap:capHoje,nivel:nv,alvo:al.n,estr,semRest,planRev:rvMin,planTeo:blMin,feitas:[],parc:[],adiadas:[],erros:[],sess:[]};
  {const med=cap.filter(x=>x>0).reduce((a,b,_,A)=>a+b/A.length,0);const capRev=med>=35?Math.max(10,Math.floor(med*P.orc[nv]/5)*5):Math.round(med);
   dia.sobrecarga=R4.sobrecargaR(G0,capRev,P).flag;dia.ordem=grupos(dt).map(g=>difR(dt,g.due))}
  /* revisões na ordem de prioridade, dentro do tempo do item; uma sessão por grupo (aula) */
  let left=rvMin;for(const g of grupos(dt)){if(left<P.revMinG&&!(left>=5&&g.est<=left))break;let ps=g.ps,er=g.err,usa=g.est;
   if(g.est>left){const o=[];for(const x of g.ps){if(o.length&&est([...o,x],[])>left)break;o.push(x)}ps=o;er=est(ps,g.err)<=left?g.err:[];usa=Math.min(left,est(ps,er))}
   const parcialPg=ps.length===1&&!ps[0].u.lei&&est(ps,[])>left&&R4.plenR(ps[0].p.pg)>20;
   /* resultado da sessão: tendência média das unidades de teoria; questões e acertos do conjunto */
   const teo=ps.filter(x=>!x.u.lei),Td=teo.map(x=>pf.tend(x.u,x.p.hist.length+1,x.p.I));
   const q=Td.length?Math.round(Td.reduce((a,t)=>a+t.q,0)/Td.length):0,pc=Td.length?Td.reduce((a,t)=>a+t.pc,0)/Td.length:0;
   const ac=q?Math.round(q*Math.min(1,pc)):null;const avs=[...Td.map(t=>t.av),...(ps.some(x=>x.u.lei)?[pf.leiAv]:[])];/* autoavaliação da sessão: a pior percebida */
   const av=avs.includes('dif')?'dif':avs.includes('parc')?'parc':avs.length?'bem':null;const grp=ps.length>1;const sid='r'+dt+'a'+g.aula;
   for(const{u,p}of ps){let pg=null;
    if(parcialPg){const a0=p.pg[0][0];pg=R4.interR(p.pg,[[a0,a0+Math.floor(left/P.revPag)-1]]);tot.parc++;dia.parc.push(p.id)}
    const ev=u.lei?{av,lei:1}:{q,ac,av,...(grp?{esc:'grupo'}:{})};
    (CT[u.id]=CT[u.id]||[]).push({s:p.id,d:dt,v4:true,k:'rev',ev,sid,...(pg?{pg}:{})});tot.feitas++;dia.feitas.push(p.id);
    track(p.id,{d:dt,ev:'feita',due:p.due,atraso:Math.max(0,difR(dt,p.due)),sid,I:p.I})}
   if(q&&ac/q<0.6&&pf.erro(sid+'e')){const e={id:'e'+ERR.length,aula:g.aula,data:dt,v:4,acertos:0};ERR.push(e);track(e.id,{d:dt,ev:'erro registrado',sid})}
   for(const e of er){const okE=pf.errOk(e.id+'|'+((e.rec||[]).length));Object.assign(e,R4.erroMarca(e,okE,dt,P,sid));const s=R4.erroSt(e,P);dia.erros.push(e.id+(okE?'+':'-'));track(e.id,{d:dt,ev:okE?'recordou':'errou',cont:s.cont,arq:s.arq,reat:s.reat,sid})}
   const md=modal(ps,er,usa);const pgs=R4.plenR(ps.filter(x=>!x.u.lei).flatMap(x=>x.p.pg));
   const real=Math.min(left,Math.max(5,Math.round(pgs*pf.ritmoRev+ps.filter(x=>x.u.lei).length*P.revLeiDisp+er.length*P.errMin)));
   if(pgs>0)HR.push({pg:pgs,min:Math.max(5,Math.round(pgs*pf.ritmoRev))});
   SES.push({sid,dt,aula:g.aula,un:ps.map(x=>x.p.id),err:er.map(e=>e.id),q,ac,av,grupo:grp,estimado:usa,real,modal:md});dia.sess.push(sid);
   g.ps.filter(x=>!ps.includes(x)).forEach(x=>dia.adiadas.push(x.p.id));tot.exe.rev+=md.teo;tot.exe.lei+=md.lei;tot.exe.err+=md.err;tot.estRev+=usa;tot.realRev+=real;left-=usa}
  const exeRev=rvMin-Math.max(0,left);
  /* aquisição: o tempo do bloco (e o extra voluntário) vira páginas novas (um trecho por dia, por aula) */
  const extra=pf.extra(dt);const mins=blMin+extra;tot.exe.extra+=extra;let pgs=Math.floor(mins*RP);const leiDia=i%pf.lei===0&&mins>=30;
  if(leiDia){const n=5;for(let j=0;j<n;j++){const k='L:x:'+(++leiK);U.push({id:k,ini:dt,pg:[],lei:1,aula:Math.floor(pag/AULA)});track(k,{d:dt,ev:'lido'});tot.ger++}tot.leiLidos+=n;pgs=Math.floor((mins-10)*RP)}
  while(pgs>0){const a=Math.floor(pag/AULA),fim=Math.min((a+1)*AULA,pag+pgs);const id='t'+dt+'a'+a;U.push({id,ini:dt,pg:[[pag-a*AULA+1,fim-a*AULA]],aula:a});track(id,{d:dt,ev:'adquirido',pg:[pag-a*AULA+1,fim-a*AULA]});tot.ger++;pgs-=fim-pag;pag=fim}
  tot.exe.teo+=blMin;tot.pg=pag;usado[dt]=exeRev+mins;dia.extra=extra;dia.pag=pag;
  /* ciclo: avança o bloco pelo tempo de teoria executado (o extra também é teoria registrada) */
  let rest=ciclo[pos].h*60-parcial-mins;if(rest<=0){pos=(pos+1)%ciclo.length;parcial=0}else parcial+=mins;semAv=mins>0?0:semAv+1;
  LOG.push(dia);
  if([29,59,89].includes(i)){const h={};for(const u of U)for(const p of partes(u))h[p.I]=(h[p.I]||0)+1;tot['intervalos_d'+(i+1)]=h}}
 /* indicadores finais */
 const fim=addR(D0,90);let atrasadas=0,futuras=0,maiorAtrasoExe=0,maiorAtrasoPend=0,maiorGap=0,leiPend=0,partesT=0,minPend=0;const pendG={};
 for(const u of U)for(const p of partes(u)){partesT++;if(p.due<fim){atrasadas++;maiorAtrasoPend=Math.max(maiorAtrasoPend,difR(fim,p.due));if(u.lei)leiPend++;(pendG[u.aula]=pendG[u.aula]||[]).push({u,p})}else futuras++;
  const ds=[u.ini,...p.hist.map(h=>h.d)];for(let j=1;j<ds.length;j++)maiorGap=Math.max(maiorGap,difR(ds[j],ds[j-1]))}
 for(const a in pendG)minPend+=est(pendG[a],[]);
 for(const id in TR)for(const e of TR[id])if(e.atraso>maiorAtrasoExe)maiorAtrasoExe=e.atraso;
 let recorr=0,recVal=0,arq=0,reat=0;for(const e of ERR){const s=R4.erroSt(e,P);recVal+=s.hist.filter(h=>h.conta).length;recorr+=s.hist.filter(h=>!h.ok).length;if(s.arq)arq++;if(s.reat)reat++}
 const dist={};for(const u of U)for(const p of partes(u))dist[p.I]=(dist[p.I]||0)+1;
 return{perfil:nome,politica:pol,disponivel:tot.disp,planejado:tot.plan,executado:tot.exe,esforcoRevisao:{estimado:tot.estRev,real:tot.realRev},paginas:tot.pg,unidadesGeradas:tot.ger,partes:partesT,revisoesFeitas:tot.feitas,parciais:tot.parc,
  atrasadasNoFim:atrasadas,minutosPendentesNoFim:minPend,futurasNoFim:futuras,maiorAtrasoExecutadas:maiorAtrasoExe,maiorAtrasoPendentes:maiorAtrasoPend,maiorIntervaloSemContato:maiorGap,distribuicaoIntervalos:dist,
  diasPorNivel:{'40%':tot.dias[0],'50%':tot.dias[1],'60%':tot.dias[2]},diasSobrecargaEstrutural:tot.estr,leiLidos:tot.leiLidos,leiPendentesNoFim:leiPend,
  errosRegistrados:ERR.length,recorrenciasDeErro:recorr,recuperacoesValidas:recVal,errosArquivados:arq,errosReativados:reat,
  intervalos:{d30:tot.intervalos_d30,d60:tot.intervalos_d60,d90:tot.intervalos_d90},dias:LOG,sessoes:SES,rastreio:TR,_U:U,_CT:CT,_ERR:ERR}}

const out={},cmp={};for(const n of ['A','B','C']){out[n]=roda(n,'adapt');cmp[n]={fixo:roda(n,'fixo'),adapt:out[n]}}
const C0=roda('C','adapt',{semExtra:true});
/* verificações de comportamento (não de aprendizagem) */
const V=[];const ok=(n,c,d='')=>{V.push({n,ok:!!c,d});console.log((c?'OK   ':'FALHA')+' | '+n+(d?' | '+d:''))};
const A=out.A,B=out.B,C=out.C;const capOk=x=>x.dias.every(d=>d.planRev+d.planTeo<=d.cap);
ok('S1 Nenhum dia planeja mais do que o disponível (A, B, C, nas duas políticas)',['A','B','C'].every(n=>capOk(cmp[n].fixo)&&capOk(cmp[n].adapt)));
ok('S2 Revisão não passa do nível do dia (40, 50 ou 60%) nos dias com tempo para teoria (exceto dias curtos com revisão atrasada); na política fixa, nunca passa de 40%',
 ['A','B','C'].every(n=>cmp[n].adapt.dias.every(d=>d.cap<35||d.planRev<=Math.max(P3.revMinG,Math.floor(d.cap*P.orc[d.nivel]/5)*5)+1)&&cmp[n].fixo.dias.every(d=>d.cap<35||d.planRev<=Math.max(P3.revMinG,Math.floor(d.cap*0.4/5)*5)+1)));
ok('S3 O edital avança nos três perfis, inclusive nos dias em 60% (aquisição não para)',A.paginas>1000&&B.paginas>800&&C.paginas>400&&[A,B,C].every(x=>x.dias.filter(d=>d.nivel===2&&d.cap>=60).every(d=>d.planTeo>0)),[A.paginas,B.paginas,C.paginas].join(' / '));
ok('S4 Perfil A consistente: intervalos crescem (maioria das unidades em 14+ dias no fim) e o nível de 60% é raro',Object.entries(A.intervalos.d90).filter(([k])=>+k>=14).reduce((s,[,v])=>s+v,0)>0.5*Object.values(A.intervalos.d90).reduce((a,b)=>a+b,0)&&A.diasPorNivel['60%']<=5,J(A.intervalos.d90)+' '+J(A.diasPorNivel));
/* S5: queda real (contato com desempenho baixo depois de um favorável) → intervalo antecipado → recuperação depois */
{let quedas=0,antec=0,recup=0;const ex=[];for(const u of B._U)for(const p of R4.unidade(u,B._CT[u.id]||[],P)){const h=p.hist;for(let j=1;j<h.length;j++){if(['D','d','P'].includes(h[j].cls)&&['B','b'].includes(h[j-1].cls)){quedas++;
   const I0=h[j-1].I,I1=h[j].I;if(I1<I0){antec++;if(h.slice(j+1).some(x=>x.I>I1)){recup++;if(ex.length<2)ex.push(p.id+': '+h.map(x=>x.cls+x.I).join(' → '))}}}}}
 ok('S5 Perfil B: quedas reais detectadas antecipam a revisão (intervalo menor) e há recuperação posterior (intervalo volta a crescer)',quedas>0&&antec===quedas&&recup>0,`${quedas} quedas, ${antec} antecipadas, ${recup} recuperadas · ex.: ${ex.join(' | ')}`)}
/* S6: cada arquivamento com 3 recuperações válidas em dias distintos e crescentes, respeitando o espaçamento mínimo */
{let arq=0,bad=[];for(const x of [A,B,C])for(const e of x._ERR){const s=R4.erroSt(e,P);if(!s.arq)continue;arq++;const li=s.hist.map(h=>!h.ok).lastIndexOf(true);const v=s.hist.slice(li+1).filter(h=>h.conta).map(h=>h.d);
  let ult=li>=0?s.hist[li].d:e.data,okS=v.length===3;v.forEach((d,j)=>{const min=addR(addR(ult,P.errGaps[j]),-P.errTol[j]);if(!(d>ult&&d>=min))okS=false;ult=d});if(!okS)bad.push(e.id)}
 ok('S6 Caderno: todo arquivamento tem 3 recuperações válidas em dias distintos, cada uma depois do intervalo mínimo (1, 7, 30 dias menos a tolerância)',arq>0&&!bad.length,`${arq} arquivados · ${B.errosRegistrados} erros em B, ${B.recuperacoesValidas} recuperações válidas, ${B.errosReativados} reativados${bad.length?' · inválidos: '+bad.join(','):''}`)}
ok('S7 Perfil C: na ausência de 6 dias nada é feito nem apagado; na volta, as atrasadas vêm primeiro',C.dias.slice(20,26).every(d=>!d.feitas.length)&&C.dias[26].feitas.length>0&&C.dias[26].ordem[0]>=6,'1º dia da volta: '+C.dias[26].feitas.length+' feitas; atraso do 1º grupo '+C.dias[26].ordem[0]+' dias');
/* S8: conciliação por id: cada unidade original continua inteira (as partes cobrem exatamente as páginas originais) */
{let bad=[],n=0;for(const x of [A,B,C])for(const u of x._U){n++;const ps=R4.unidade(u,x._CT[u.id]||[],P);const ids=ps.every(p=>p.id===u.id||p.id.startsWith(u.id+'~'));
  const cob=u.lei?ps.length===1:R4.plenR(R4.uniR(ps.flatMap(p=>p.pg)))===R4.plenR(u.pg)&&ps.reduce((s,p)=>s+R4.plenR(p.pg),0)===R4.plenR(u.pg);if(!ids||!cob)bad.push(u.id)}
 ok('S8 Pendências nunca somem: cada id original continua rastreável, e suas partes cobrem exatamente as páginas originais, sem sobreposição',!bad.length,`${n} unidades conferidas${bad.length?' · com problema: '+bad.slice(0,5).join(','):''}`)}
ok('S9 Intervalo sem contato e atraso são medidas diferentes: o maior intervalo sem contato não passa da escada (60) + tolerância (10) + atraso; o maior atraso depois do vencimento das revisões feitas fica abaixo de 30 dias (A e B)',
 A.maiorIntervaloSemContato<=60+10+A.maiorAtrasoExecutadas&&B.maiorIntervaloSemContato<=60+10+B.maiorAtrasoExecutadas&&A.maiorAtrasoExecutadas<30&&B.maiorAtrasoExecutadas<30,
 `sem contato A ${A.maiorIntervaloSemContato} / B ${B.maiorIntervaloSemContato} dias; atraso das feitas A ${A.maiorAtrasoExecutadas} / B ${B.maiorAtrasoExecutadas}; atraso das pendentes A ${A.maiorAtrasoPendentes} / B ${B.maiorAtrasoPendentes}`);
ok('S10 Sobrecarga: o nível sobe em C depois da redução de horas e fica normal no começo do perfil A; a sobrecarga estrutural só é reconhecida no nível de 60%',
 C.dias.slice(46).some(d=>d.nivel>0)&&A.dias.slice(0,20).every(d=>d.nivel===0)&&[A,B,C].every(x=>x.dias.every(d=>!d.estr||d.nivel===2)),'C: dias 50% '+C.diasPorNivel['50%']+', 60% '+C.diasPorNivel['60%']+', estrutural '+C.diasSobrecargaEstrutural);
/* S11: extra voluntário: entra como teoria, reduz o saldo da semana e o plano seguinte continua dentro do saldo */
{const dEx=C.dias.filter(d=>d.extra>0);const seg=dEx.map(d=>C.dias.find(x=>x.dt===addR(d.dt,1))).filter(x=>x&&wd(x.dt)!==0||x&&true).filter(Boolean);const sem=seg.map(x=>C0.dias.find(y=>y.dt===x.dt));
 ok('S11 Perfil C: estudo extra entra no avanço do edital (mais páginas que sem extra), reduz o saldo da semana no dia seguinte e o plano continua dentro do saldo e do disponível',
  C.executado.extra>0&&C.paginas>C0.paginas&&seg.every((x,i)=>x.semRest<=sem[i].semRest)&&seg.some((x,i)=>x.semRest<sem[i].semRest)&&C.dias.every(d=>d.planRev+d.planTeo<=Math.max(0,d.semRest)),
  `extra ${C.executado.extra} min; páginas com extra ${C.paginas} × sem extra ${C0.paginas}; saldo da semana no dia seguinte (com × sem): ${seg.map((x,i)=>x.semRest+' × '+sem[i].semRest).join(', ')}`)}
/* S12: registro coerente: unidades da mesma sessão têm o mesmo resultado; lei não recebe questões; minutos sem duplicar */
{let bad=0;for(const x of [A,B,C])for(const s of x.sessoes){const m=s.modal;if(m.teo+m.lei+m.err!==s.estimado)bad++}
 let lq=0;for(const x of [A,B,C])for(const id in x._CT)for(const c of x._CT[id])if(id.startsWith('L:')&&(c.ev.q||c.ev.ac))lq++;
 let gx=0;for(const x of [A,B,C]){const SS=new Map(x.sessoes.map(s=>[s.sid,s]));for(const id in x._CT)for(const c of x._CT[id]){const s=SS.get(c.sid);if(s&&s.grupo&&!id.startsWith('L:')&&c.ev.esc!=='grupo')gx++}}
 const plan=[A,B,C].every(x=>x.dias.every(d=>x.sessoes.filter(s=>s.dt===d.dt).reduce((a,s)=>a+s.estimado,0)<=d.planRev));
 ok('S12 Registro coerente: cada revisão agrupada é uma sessão com um único resultado do conjunto (evidência de grupo, não por unidade); lei não recebe questões; minutos por modalidade somam o total, sem duplicar, e não passam do item do dia',!bad&&!lq&&!gx&&plan,`sessões ${A.sessoes.length+B.sessoes.length+C.sessoes.length}; problemas ${bad}/${lq}/${gx}`)}
/* comparação das políticas */
const ind=x=>({paginas:x.paginas,tempo:{revisao_teoria:x.executado.rev,revisao_lei:x.executado.lei,caderno_erros:x.executado.err,teoria:x.executado.teo,extra:x.executado.extra},esforcoRevisao:x.esforcoRevisao,
 revisoesAtrasadasNoFim:x.atrasadasNoFim,minutosEstimadosPendentes:x.minutosPendentesNoFim,maiorAtrasoExecutadas:x.maiorAtrasoExecutadas,maiorAtrasoPendentes:x.maiorAtrasoPendentes,
 maiorIntervaloSemContato:x.maiorIntervaloSemContato,distribuicaoIntervalos:x.distribuicaoIntervalos,diasPorNivel:x.diasPorNivel,avancoEdital:x.paginas,integridade:x.partes>=x.unidadesGeradas?'ok':'falha',diasSobrecargaEstrutural:x.diasSobrecargaEstrutural});
const COMP={};for(const n of ['A','B','C'])COMP[n]={fixo40:ind(cmp[n].fixo),adaptativo:ind(cmp[n].adapt)};
{const c=COMP.C;ok('S13 Comparação (C, sobrecarga): o adaptativo reduz de forma material o acúmulo e os atrasos sem parar o edital',c.adaptativo.minutosEstimadosPendentes<c.fixo40.minutosEstimadosPendentes*0.85&&c.adaptativo.maiorAtrasoPendentes<=c.fixo40.maiorAtrasoPendentes&&c.adaptativo.paginas>=c.fixo40.paginas*0.75,
  `pendente ${c.fixo40.minutosEstimadosPendentes} → ${c.adaptativo.minutosEstimadosPendentes} min; atrasadas ${c.fixo40.revisoesAtrasadasNoFim} → ${c.adaptativo.revisoesAtrasadasNoFim}; maior atraso pendente ${c.fixo40.maiorAtrasoPendentes} → ${c.adaptativo.maiorAtrasoPendentes}; páginas ${c.fixo40.paginas} → ${c.adaptativo.paginas}`)}
{const a=COMP.A,b=COMP.B;ok('S14 Comparação (A e B): quando o atraso passa dos gatilhos, o adaptativo reduz pendências e atrasos; o edital continua avançando (A perde no máximo 10% das páginas; B, com sobrecarga persistente, avança menos, mas avança)',
 a.adaptativo.minutosEstimadosPendentes<a.fixo40.minutosEstimadosPendentes&&a.adaptativo.maiorAtrasoExecutadas<=a.fixo40.maiorAtrasoExecutadas&&a.adaptativo.paginas>=a.fixo40.paginas*0.9&&b.adaptativo.minutosEstimadosPendentes<b.fixo40.minutosEstimadosPendentes&&b.adaptativo.paginas>=b.fixo40.paginas*0.6,
 `A: pendente ${a.fixo40.minutosEstimadosPendentes} → ${a.adaptativo.minutosEstimadosPendentes} min, páginas ${a.fixo40.paginas} → ${a.adaptativo.paginas}; B: pendente ${b.fixo40.minutosEstimadosPendentes} → ${b.adaptativo.minutosEstimadosPendentes} min, páginas ${b.fixo40.paginas} → ${b.adaptativo.paginas}`)}
function J(x){return JSON.stringify(x)}
const strip=x=>{const{_U,_CT,_ERR,...r}=x;return r};
const OUTF=process.env.OUT||'/tmp/e21/e4/simulacao-90-dias.json';
fs.writeFileSync(OUTF,JSON.stringify({gerado:new Date().toISOString(),perfis:{A:strip(A),B:strip(B),C:strip(C)},comparacao:COMP,verificacoes:V},null,1));
fs.writeFileSync(OUTF.replace('.json','-comparacao.json'),JSON.stringify(COMP,null,1));
for(const n of ['A','B','C'])for(const k of ['fixo40','adaptativo']){const x=COMP[n][k];console.log(n,k.padEnd(10),J({pg:x.paginas,atr:x.revisoesAtrasadasNoFim,minPend:x.minutosEstimadosPendentes,atrExe:x.maiorAtrasoExecutadas,atrPend:x.maiorAtrasoPendentes,gap:x.maiorIntervaloSemContato,niv:x.diasPorNivel,estr:x.diasSobrecargaEstrutural,t:x.tempo}))}
const f=V.filter(x=>!x.ok).length;console.log(`${V.length-f}/${V.length} verificações`);process.exit(f?1:0);
