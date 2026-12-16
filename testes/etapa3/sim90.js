// Etapa 3 (correções finais): SIMULAÇÃO DE 90 DIAS DO NÚCLEO (sem navegador). Distribuição acumulada do ciclo,
// voltas completas, maior intervalo sem contato por matéria, reação à dificuldade persistente e preservação do total.
// O núcleo usado é o mesmo do app (planR, ajusteCicloR, cicloAjR). Pesos oficiais NÃO são usados (etapa 5).
const fs=require('fs');const src=fs.readFileSync('/tmp/e21/p/motor3-puro.js','utf8');
const K=new Function(src+';return{PAR3,planR,ajusteCicloR,cicloAjR,add3,dif3}')();const {PAR3:P,planR,ajusteCicloR,cicloAjR,add3,dif3}=K;
const C0=[['Língua Portuguesa',2],['Direito Constitucional',3],['Direito Penal',3],['Língua Portuguesa',2],['Direito Administrativo',3],['Direito Processual Penal',3],['Direito Penal Militar',2],['Direito Processual Penal Militar',2]].map(([m,h])=>({m,h}));
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+det:''))};
function sim(nome,{cap,dif,falta,revFrac}){let nid=0;const id=()=>'i'+(++nid);const D0='2027-01-04';let pos=0,parcial=0,voltas=0;
 const ms=[...new Set(C0.map(x=>x.m))];const porM={},ult={},gap={},dias={};ms.forEach(m=>{porM[m]=0;gap[m]=0;dias[m]=0});const ses={n:0};const aj=[];let totPlan=0,totCap=0,cicloTot=[];
 const NEED=6000;/* minutos de teoria por matéria (igual para todas: sem pesos inventados) */
 for(let w=0;w<13;w++){const ini=add3(D0,7*w);const dia=add3(ini,0);
  const st=C0.map(x=>({m:x.m,h:x.h,cob:Math.min(1,porM[x.m]/NEED),naoEst:porM[x.m]?0:1,dif:dif&&dif(x.m,w),pend:0,dias:ult[x.m]?dif3(dia,ult[x.m]):null,peso:0}));
  const a=ajusteCicloR(st,P,{dias:7*w,ses:ses.n});const c=cicloAjR(C0,a);cicloTot.push(c.reduce((s,x)=>s+Math.round(x.h*60),0));aj.push(Object.fromEntries(ms.map(m=>[m,a[m].f])));
  const r=planR({ini,from:ini,cap,usado:{},ev:{},ciclo:c,pos,parcial,rev:dt=>Math.round(revFrac*(cap[(dif3(dt,ini)+7)%7]||0)),revAtras:()=>false},P,id);
  for(let d=0;d<7;d++){const dt=add3(ini,d);totCap+=cap[d];if(falta&&falta(7*w+d))continue;
   const L=r.itens[dt]||[];L.forEach(x=>{totPlan+=x.min;if(x.t!=='bl')return;porM[x.m]+=x.min;ult[x.m]=dt;ses.n++})}
  /* o aluno cumpre o planejado nos dias em que estuda; dias de falta não avançam (o próximo plano parte de onde parou) */
  const feitos=Object.entries(r.itens).filter(([dt])=>!(falta&&falta(dif3(dt,D0)))).flatMap(([,L])=>L.filter(x=>x.t==='bl'));
  let p2=pos,par2=parcial;feitos.forEach(x=>{if(x.bi!==p2)return;par2+=x.min;const tot=Math.round(c[p2].h*60);if(par2>=tot-1||x.ult){p2=(p2+1)%c.length;par2=0;if(p2===0)voltas++}});pos=p2;parcial=par2}
 /* maior intervalo sem contato, dia a dia */
 const contato={};ms.forEach(m=>contato[m]=[]);
 const dv=sn=>{const t=Object.values(sn.porM).reduce((a,b)=>a+b,0);return Math.max(...ms.map(m=>Math.abs(sn.porM[m]/t*100-alvo[m]*100)))};
 return{nome,porM,voltas,voltaSnap:voltaSnap.map(x=>({dia:x.dia,desvio:+dv(x).toFixed(1),pct:Object.fromEntries(ms.map(m=>[m,+(x.porM[m]/Object.values(x.porM).reduce((a,b)=>a+b,0)*100).toFixed(1)]))})),aj,cicloTot,totPlan,totCap,ult}}
/* versão com rastreio diário de contato para o maior intervalo */
function simG(nome,o){let nid=0;const id=()=>'i'+(++nid);const D0='2027-01-04';let pos=0,parcial=0,voltas=0,hFz=null;const ms=[...new Set(C0.map(x=>x.m))];
 const porM={},ult={},maxGap={};ms.forEach(m=>{porM[m]=0;maxGap[m]=0});let sesN=0;const voltaSnap=[];const aj=[],cicloTot=[];let totPlan=0,totCap=0,totFeito=0;const NEED=6000;
 for(let w=0;w<13;w++){const ini=add3(D0,7*w);
  const st=C0.map(x=>({m:x.m,h:x.h,cob:Math.min(1,porM[x.m]/NEED),naoEst:porM[x.m]?0:1,dif:o.dif?o.dif(x.m,w):0,pend:0,dias:ult[x.m]?dif3(ini,ult[x.m]):null,peso:0}));
  const a=ajusteCicloR(st,P,{dias:7*w,ses:sesN});const c=cicloAjR(C0,a);cicloTot.push(c.reduce((s,x)=>s+Math.round(x.h*60),0));aj.push(Object.fromEntries(ms.map(m=>[m,a[m].f])));
  /* como no app: o plano é refeito a partir do estado real (posição e tempo já feito no bloco); um dia perdido não empurra o ciclo */
  for(let d=0;d<7;d++){const dt=add3(ini,d),k=7*w+d;totCap+=o.cap[d];
   const r=planR({ini,from:dt,cap:o.cap,usado:{},ev:{},ciclo:c,pos,parcial,hAtual:hFz==null?c[pos].h:hFz,rev:x=>Math.round(o.revFrac*(o.cap[dif3(x,ini)]||0)),revAtras:()=>false},P,id);const L=r.itens[dt]||[];totPlan+=L.reduce((s,x)=>s+x.min,0);
   const fal=o.falta&&o.falta(k);
   if(!fal)L.forEach(x=>{totFeito+=x.min;if(x.t!=='bl')return;porM[x.m]+=x.min;ult[x.m]=dt;sesN++;
    if(x.bi===pos){if(hFz==null)hFz=c[pos].h;parcial+=x.min;if(x.ult||parcial>=Math.round(hFz*60)-1){pos=(pos+1)%c.length;parcial=0;hFz=null;if(pos===0){voltas++;voltaSnap.push({dia:dt,porM:{...porM}})}}}});
   ms.forEach(m=>{const g=ult[m]?dif3(dt,ult[m]):k+1;if(g>maxGap[m])maxGap[m]=g})}
  if(o.falta){/* replanejamento semanal parte do estado real (pos/parcial já refletem só o que foi feito) */}}
 const tot=Object.values(porM).reduce((s,x)=>s+x,0);const alvo={};C0.forEach(x=>alvo[x.m]=(alvo[x.m]||0)+x.h/20);
 const dv=sn=>{const t=Object.values(sn.porM).reduce((a,b)=>a+b,0);return Math.max(...ms.map(m=>Math.abs(sn.porM[m]/t*100-alvo[m]*100)))};
 return{nome,porM,voltas,voltaSnap:voltaSnap.map(x=>({dia:x.dia,desvio:+dv(x).toFixed(1),min:x.porM})),aj,cicloTot,totPlan,totCap,totFeito,maxGap,dist:Object.fromEntries(ms.map(m=>[m,{ciclo:+(alvo[m]*100).toFixed(1),real:+(porM[m]/tot*100).toFixed(1)}]))}}
const cenarios=[
 ['A estável (2 h nos dias úteis, 4 h no sábado, 15% de revisão)',{cap:[120,120,120,120,120,240,0],revFrac:0.15}],
 ['B dificuldade persistente em Constitucional a partir da 3ª semana',{cap:[120,120,120,120,120,240,0],revFrac:0.15,dif:(m,w)=>m==='Direito Constitucional'&&w>=2?3:0}],
 ['C dias curtos (30 min) e 10% de faltas',{cap:[30,30,30,30,30,60,0],revFrac:0.2,falta:k=>k%10===3}]];
const OUT=[];for(const [n,o] of cenarios){const r=simG(n,o);OUT.push(r);console.log('\n=== '+n+' ===');
 console.log('distribuição acumulada (% ciclo → % realizado):',Object.entries(r.dist).map(([m,x])=>m.replace('Direito ','D.')+' '+x.ciclo+'→'+x.real).join(' · '));
 console.log('voltas completas:',r.voltas,'· maior intervalo sem contato (dias):',Object.entries(r.maxGap).map(([m,g])=>m.replace('Direito ','D.')+' '+g).join(' · '));
 console.log('total do ciclo por semana (min):',[...new Set(r.cicloTot)].join(','),'· planejado',r.totPlan,'/ disponível',r.totCap);
 console.log('fator de Constitucional por semana:',r.aj.map(a=>a['Direito Constitucional']).join(' '));
 const desv=Object.values(r.dist).map(x=>Math.abs(x.real-x.ciclo));
 ok(n+': o total do ciclo é preservado em todas as semanas (1.200 min)',r.cicloTot.every(x=>x===1200),[...new Set(r.cicloTot)].join(','));
 ok(n+': o plano nunca passa da disponibilidade',r.totPlan<=r.totCap,r.totPlan+' ≤ '+r.totCap);
 ok(n+': todas as matérias do ciclo recebem tempo (nenhuma negligenciada)',Object.values(r.porM).every(x=>x>0),JSON.stringify(r.porM));
 console.log('desvio máximo da distribuição ao fim de cada volta completa (pontos):',r.voltaSnap.map(x=>x.dia+' '+x.desvio).join(' · ')||'nenhuma volta');
 if(!o.dif){const uv=r.voltaSnap[r.voltaSnap.length-1];ok(n+': sem dificuldade, ao fim da última volta completa a distribuição acumulada fica próxima do ciclo (desvio máximo ≤ 5 pontos)',uv&&uv.desvio<=5,'ao fim da volta '+r.voltas+' ('+(uv&&uv.dia)+'): '+(uv&&uv.desvio)+' · no dia 90, com a volta seguinte incompleta: '+Math.max(...desv).toFixed(1));}
 else ok(n+': com dificuldade persistente, Constitucional ganha mais tempo, no máximo +15%, e o total não muda',r.aj.slice(3).every(a=>a['Direito Constitucional']>1&&a['Direito Constitucional']<=1.15)&&r.dist['Direito Constitucional'].real>r.dist['Direito Constitucional'].ciclo,'fatores '+r.aj.map(a=>a['Direito Constitucional']).join(' ')+' | '+JSON.stringify(r.dist['Direito Constitucional']));
 const lapDias=o.cap.reduce((s,x)=>s+x,0)?Math.ceil(1200/(o.cap.reduce((s,x)=>s+x,0)*(1-o.revFrac))*7):0;
 ok(n+': o maior intervalo sem contato de cada matéria não passa de uma volta do ciclo (+3 dias)',Object.values(r.maxGap).every(g=>g<=lapDias+3),'volta ≈ '+lapDias+' dias; maior '+Math.max(...Object.values(r.maxGap)))}
fs.writeFileSync('/tmp/e21/sim90.json',JSON.stringify(OUT,null,1));const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);process.exitCode=f?1:0;
