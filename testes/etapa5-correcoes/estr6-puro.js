/* ===================== ETAPA 5 · CORREÇÕES: COMPOSIÇÃO DO CICLO POR FASE (puro, determinístico) =====================
   Recebe dados por matéria (pesos da referência, evidências do aluno) e devolve o ciclo proposto, o que entra,
   o que espera e por quê. Não lê a tela nem o banco; não usa nomes de matérias (eles chegam nos dados).
   Princípios: a disponibilidade semanal nunca muda aqui (a volta do ciclo tem as horas da semana do aluno);
   nenhuma matéria sai do ciclo; o bloco em andamento continua com o tempo que falta; o que não tem fonte (peso,
   material) não é inventado: fica de fora da conta e é explicado. */
const EST6=(()=>{
const PAR6={
 passo:0.5,            // granularidade das horas de um bloco
 hMin:1,hMinEss:2,     // menor tempo semanal de uma matéria no ciclo (essencial: 2 h); presets homologados usam 1 h+
 essArea:0.4,essAulas:10,
 hSplit:3.5,           // matéria com mais de 3,5 h na volta vira dois blocos (como Língua Portuguesa nos modelos)
 regDias:14,regMin:0.5,// regularidade: estudo em pelo menos metade dos dias com disponibilidade nos últimos 14
 revMax:1.5,           // sobrecarga: revisões vencidas de hoje acima de 1,5 vez o orçamento de revisão do dia
 fundFrac:0.5,         // fundamentos: metade das essenciais do ciclo com a 1ª aula prevista concluída
 novas:[1,1,2,99,99],  // quantas matérias novas por avaliação em cada fase (0 a 4)
 espera:[28,21,14,7,0],// dias que uma matéria pertinente pode ficar fora do ciclo na fase antes de entrar mesmo sem os portões
 provaDias:120,        // com a prova a 120 dias ou menos, todas as pertinentes com material entram (cabendo)
 ess:{x:1.5},dif:{x:1.5},cons:{cob:0.9,x:0.6},lac:{cob:0.3,x:1.2},
 /* frequência de atividades por fase (sobrepõe a referência do planejador; o aluno ainda pode ajustar) */
 ativ:[{},{},{fixFrac:0.3,refFrac:0.3,pendDias:5},{fixFrac:0.3,refFrac:0.35,pendDias:4},{fixFrac:0.3,refFrac:0.35,pendDias:3}]};
const r2=(h,p)=>Math.round(h/p)*p;

/* essencial: eliminatória na referência OU matéria com material amplo (10+ aulas no catálogo) numa área que vale
   40%+ da prova (quando a área não é dividida por matéria, o peso individual não decide sozinho) */
function essR(mats,P){P=P||PAR6;const o={};Object.entries(mats).forEach(([m,x])=>{o[m]=!!(x.peso>0&&(x.elim||((x.areaFrac||0)>=P.essArea&&(x.aulas||0)>=P.essAulas)))});return o}

/* ctx: {f, hSem, ciclo:[{m,h}], pos, parc (min feitos no bloco atual), mats:{m:{peso,elim,aulas,semMat,cont,fund,cob,dif,fora,fixo}},
        reg (0..1|null), rev (razão revisões vencidas/orçamento|null), diasProva (número|null)} */
function compR(ctx,P){P=P||PAR6;const f=ctx.f,hSem=Math.max(1,ctx.hSem||0),M=ctx.mats||{},E=essR(M,P);
 const C=ctx.ciclo||[],noCiclo=new Set(C.map(b=>b.m)),R=[],espera=[],entra=[];
 /* portões da introdução */
 const essC=[...noCiclo].filter(m=>E[m]),fundOk=essC.length?essC.filter(m=>M[m]&&M[m].fund).length/essC.length:1;
 const sobre=ctx.rev!=null&&ctx.rev>P.revMax,irreg=ctx.reg!=null&&ctx.reg<P.regMin,perto=ctx.diasProva!=null&&ctx.diasProva<=P.provaDias;
 const tudo=f>=4||perto,gFund=f>=2||fundOk>=P.fundFrac||tudo;
 /* fixos: matérias do ciclo sem peso na referência (ex.: Redação, outro concurso) mantêm as horas que têm */
 const fixos=C.filter(b=>!(M[b.m]&&M[b.m].peso>0)).reduce((a,b)=>a+(+b.h||0),0);
 const livre=Math.max(0,hSem-fixos);
 /* mínimo por matéria: 2 h para essencial na base; se a semana não comporta, 1 h para todas; no limite, meia hora */
 const pc0=[...noCiclo].filter(m=>M[m]&&M[m].peso>0),nv=(lv,m)=>lv===0?(E[m]&&f<=1?P.hMinEss:P.hMin):lv===1?P.hMin:P.passo;
 let lvl=0;while(lvl<2&&pc0.reduce((a,m)=>a+nv(lvl,m),0)>livre+1e-9)lvl++;
 const minH=m=>nv(lvl,m);
 const pertC=[...noCiclo].filter(m=>M[m]&&M[m].peso>0);let ocup=pertC.reduce((a,m)=>a+minH(m),0);
 const cand=Object.entries(M).filter(([m,x])=>x.peso>0&&!noCiclo.has(m)).map(([m,x])=>({m,x,forc:(x.fora||0)>=P.espera[f],sc:x.peso*(x.elim?1.5:1)*(E[m]?1.2:1)}))
  .sort((a,b)=>(b.forc-a.forc)||(b.sc-a.sc)||a.m.localeCompare(b.m));
 let n=0;const lim=tudo?99:P.novas[f];
 cand.forEach(c=>{const why=[];
  if(c.x.semMat){espera.push({m:c.m,why:'sem material no catálogo: entra quando houver material cadastrado (nada é inventado)'});return}
  if(ocup+minH(c.m)>livre+1e-9&&!(E[c.m]&&!n)){espera.push({m:c.m,why:`não cabe nas ${hSem} h da semana sem reduzir matérias abaixo do mínimo`});return}
  /* essenciais (base) e pós-edital/prova próxima não esperam portões nem cota; as demais entram no máximo
     P.novas[f] por avaliação; quem passou do limite de espera dispensa os portões, mas respeita a cota */
  if(!E[c.m]&&!tudo){
   if(!c.forc){
    if(sobre){espera.push({m:c.m,why:'revisões acumuladas: primeiro pôr as revisões em dia'});return}
    if(irreg){espera.push({m:c.m,why:'estudo irregular nos últimos 14 dias: ampliar agora espalharia ainda mais o tempo'});return}
    if(!gFund){espera.push({m:c.m,why:`fundamentos das essenciais ainda em construção (${Math.round(fundOk*100)}% com a 1ª aula concluída)`});return}}
   if(n>=lim){espera.push({m:c.m,why:`${lim===1?'uma inclusão':lim+' inclusões'} por vez nesta fase: entra na próxima avaliação`});return}
   n++}
  why.push(f>=4?'pós-edital: todas as matérias pertinentes com material entram, por prioridade':perto?`prova em ${ctx.diasProva} dias: todas as pertinentes entram`:E[c.m]?`essencial (${c.x.elim?'eliminatória na referência':'núcleo da área principal'}): faz parte da base`:c.forc?`fora do ciclo há ${c.x.fora} dias (limite da fase: ${P.espera[f]})`:`peso ${Math.round(c.x.peso*10)/10} na referência${c.x.elim?', eliminatória':''}`);
  entra.push({m:c.m,why:why.join('; ')});ocup+=minH(c.m)});
 /* distribuição das horas livres entre as pertinentes (ciclo + novas) */
 const S=[...pertC,...entra.map(e=>e.m)],raw={};
 S.forEach(m=>{const x=M[m];let k=x.peso;if(f<=1&&E[m])k*=P.ess.x;if(x.dif>0)k*=P.dif.x;if(f>=3&&x.cob>=P.cons.cob&&!x.dif)k*=P.cons.x;if(f>=3&&x.cob<P.lac.cob)k*=P.lac.x;raw[m]=k});
 const H=distR(S,raw,minH,livre,P);
 /* bloco em andamento: nunca fica menor que o já feito + 30 min */
 const atual=C.length?C[((ctx.pos||0)%C.length+C.length)%C.length]:null;
 /* montagem: mantém a ordem e os blocos existentes; novas entram espaçadas */
 const blocos=C.map((b,i)=>({m:b.m,h:+b.h||0,i}));const porM={};blocos.forEach(b=>{(porM[b.m]=porM[b.m]||[]).push(b)});
 Object.entries(porM).forEach(([m,L])=>{if(H[m]==null)return;const tot=L.reduce((a,b)=>a+b.h,0)||L.length;let rest=H[m];
  L.forEach((b,k)=>{const h=k===L.length-1?rest:Math.max(P.passo,r2(H[m]*(b.h||1)/tot,P.passo));b.h=Math.max(P.passo,r2(h,P.passo));rest-=b.h})});
 let out=blocos.map(b=>({m:b.m,h:b.h,i:b.i}));
 entra.forEach((e,k)=>{const h=H[e.m];const parts=h>P.hSplit?[r2(h/2,P.passo),h-r2(h/2,P.passo)]:[h];
  parts.forEach((ph,j)=>{const at=Math.min(out.length,Math.round((k+1+j*0.5)*out.length/(entra.length+1))+j);out.splice(at,0,{m:e.m,h:ph,i:null})})});
 let novaPos=out.findIndex(b=>b.i===(atual?((ctx.pos||0)%C.length+C.length)%C.length:-1));if(novaPos<0)novaPos=0;
 if(atual&&ctx.parc!=null){const b=out[novaPos];const need=Math.ceil(((ctx.parc||0)+30)/60/P.passo)*P.passo;if(b.h<need){const d=need-b.h;b.h=need;
  /* tira a diferença da maior outra matéria pertinente, sem passar do mínimo */
  const o=out.filter((x,j)=>j!==novaPos&&H[x.m]!=null).sort((a,b)=>b.h-a.h)[0];if(o)o.h=Math.max(P.passo,o.h-d)}}
 const muda=[];const antes={},depois={};C.forEach(b=>antes[b.m]=(antes[b.m]||0)+(+b.h||0));out.forEach(b=>depois[b.m]=(depois[b.m]||0)+b.h);
 Object.keys({...antes,...depois}).forEach(m=>{const a=Math.round((antes[m]||0)*10)/10,d=Math.round((depois[m]||0)*10)/10;if(a!==d)muda.push({m,de:a,para:d})});
 if(sobre)R.push('revisões acumuladas acima do orçamento: novas matérias esperam (exceto as que passaram do limite de espera)');
 if(irreg)R.push('estudo irregular nos últimos 14 dias');
 if(!gFund)R.push(`fundamentos: ${Math.round(fundOk*100)}% das essenciais do ciclo com a 1ª aula concluída (portão: ${P.fundFrac*100}%)`);
 const tot=out.reduce((a,b)=>a+b.h,0);
 return{ciclo:out.map(({m,h})=>({m,h})),pos:novaPos,entra,espera,muda,R,ess:E,fundOk,volta:Math.round(tot*10)/10,ativ:P.ativ[f]||{}}}

/* horas livres → matérias, proporcional ao peso ajustado, com mínimo por matéria e soma exata (passo de 0,5 h) */
function distR(S,raw,minH,livre,P){const H={};if(!S.length)return H;const st=P.passo;let base=0;S.forEach(m=>{H[m]=minH(m);base+=H[m]});
 const sobra=Math.max(0,livre-base),tot=S.reduce((a,m)=>a+raw[m],0)||1,fr={};
 S.forEach(m=>{const alvo=sobra*raw[m]/tot,k=Math.floor(alvo/st+1e-9);H[m]+=k*st;fr[m]=alvo/st-k});
 let passos=Math.round((livre-S.reduce((a,m)=>a+H[m],0))/st);
 /* maior resto primeiro (método de Hamilton); empate: maior peso ajustado, depois nome */
 const ord=S.slice().sort((a,b)=>fr[b]-fr[a]||raw[b]-raw[a]||a.localeCompare(b));
 for(let i=0;passos>0&&i<ord.length*4;i++){H[ord[i%ord.length]]+=st;passos--}
 for(let i=0;passos<0&&i<ord.length*4;i++){const m=ord[ord.length-1-i%ord.length];if(H[m]-st>=minH(m)-1e-9){H[m]-=st;passos++}}
 return H}

/* impacto estimado de uma mudança de ciclo, em linguagem do aluno */
function impactoR(antes,depois,hSem){const va=antes.reduce((a,b)=>a+(+b.h||0),0),vd=depois.reduce((a,b)=>a+(+b.h||0),0),d=x=>Math.round(x/(hSem/7)*10)/10;
 const ma=new Set(antes.map(b=>b.m)).size,md=new Set(depois.map(b=>b.m)).size;
 return{voltaAntes:va,voltaDepois:vd,diasAntes:hSem?d(va):null,diasDepois:hSem?d(vd):null,matsAntes:ma,matsDepois:md}}

return{PAR6,essR,compR,distR,impactoR}})();
if(typeof module!=='undefined')module.exports=EST6;
