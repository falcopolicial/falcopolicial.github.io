// Etapa 3 (v2): SIMULAÇÃO INTEGRADA de 30 dias com o app real (build de teste + emulador, aluno fictício).
// Diferença da simulação básica (T37): aqui quem planeja, monta a missão, decide o bloco, gera e agenda revisões
// é o próprio app. O "aluno simulado" só faz o que um aluno faria na tela: abre o app no dia, segue a missão
// (Iniciar → Começar etapa → Concluir etapa → preenche páginas/questões/minutos/dispositivos → Salvar),
// faz as revisões pela janela de revisão, encerra o bloco e, em dias marcados, registra estudo extra, corrige
// ou exclui um registro. As sessões gravadas são as do próprio app (mesmo formato de produção).
// Uso: node sim3int.js [cenario...]   cenários: det (determinístico), s1, s2 (com semente). Sai com 1 se houver falha.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,submit}=H;const fs=require('fs');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const D0='2027-01-04';const pad=n=>String(n).padStart(2,'0');
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const LP='Língua Portuguesa',DC='Direito Constitucional',DP='Direito Penal';

/* ---------- roteiro dos 30 dias (igual nos 3 cenários; os cenários com semente variam ritmo, acertos e faltas) ---------- */
const AGENDA={
 0:{diasH:[3,3,3,3,3,4,0],nota:'início do zero, 3 h nos dias úteis'},
 9:{diasH:[2,2,2,2,2,3,1],horasSemana:12,nota:'mudança no meio da semana (quarta): 2 h/dia e limite semanal de 12 h'},
 14:{diasH:[1/6,0.25,1/3,1/6,0.25,1,0],horasSemana:null,nota:'semana de dias curtos: 10, 15 e 20 min'},
 21:{diasH:[2,2,2,2,2,3,0],nota:'volta a 2 h/dia'}};
const FALTA_DET=new Set([3,4,23]),PARCIAL_DET=new Set([8,25]);
const EXTRA_DIA=10,CORRIGE_DIA=12,EXCLUI_DIA=26;

function perfil(nome){const det=nome==='det';const R=mul(nome==='s1'?11:nome==='s2'?97:1);
 const falta=det?FALTA_DET:new Set([...Array(30).keys()].filter(i=>i>0&&R()<0.1));
 const parcial=det?PARCIAL_DET:new Set([...Array(30).keys()].filter(i=>!falta.has(i)&&R()<0.15));
 const noise=()=>det?1:0.8+0.4*R();
 /* acerto por matéria ao longo do tempo: Constitucional com dificuldade persistente, Português melhora, Penal piora */
 const acc=(m,i)=>{const b=m===DC?0.45:m===LP?0.55+0.30*i/29:m===DP?0.82-0.30*i/29:0.72;return Math.max(0.05,Math.min(0.98,b+(det?0:(R()-0.5)*0.16)))};
 const pace=(m,i)=>(0.40+0.2*i/29)*(m===DC?0.8:1)*noise(); // páginas/min: ritmo progressivo
 return{nome,falta,parcial,acc,pace,qmin:()=>det?3:2.5+R(),R}}

const sesIds=new Set();
async function abreDia(b,dt,primeiro){const ctx=await b.newContext({viewport:{width:1300,height:950}});
 const T=Date.parse(dt+'T08:00:00');
 await ctx.addInitScript(([u,T])=>{window.__U=u;try{sessionStorage.setItem('falco_intro','1')}catch(e){}
  const R0=Date.now(),off=T-R0,D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}
  FD.UTC=D.UTC;FD.parse=D.parse;window.Date=FD},[H.ALUNO,T]);
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.dismiss());
 p.on('console',m=>{if(m.type()==='error'&&!/firestore|Firestore|net::|WebChannel|Failed to load/.test(m.text()))p.errs.push('console: '+m.text().slice(0,200))});
 await p.goto('http://127.0.0.1:5055/index.html');p.ctx=ctx;
 if(primeiro)await H.onboard(p);
 await H.ready(p);await sleep(800);return p}
const F=(p,fn,a)=>p.evaluate(fn,a);
const dlg=p=>p.evaluate(()=>{const d=document.querySelector('#dlg');return !!(d&&d.open)});
async function fechaDlg(p){if(await dlg(p)){const c=await p.$('#dlg [data-close]');if(c)await c.click();await sleep(200)}}

/* preenche o formulário que o app abriu para a etapa (estudo, questões, lei ou revisão) */
async function preenche(p,x,min,pf,i){const has=s=>p.$('#dlg '+s);let q=0;
 if(await has('#v-q')){q=Math.max(4,Math.round(min/pf.qmin()));await p.fill('#v-q',String(q));await p.fill('#v-a',String(Math.round(q*pf.acc(x.m,i))));await p.fill('#v-m',String(min));await p.check('#v-ra');return{tipo:'rev',min,q}}
 if(await has('#g-pf')){/* leitura: o aluno lê durante o tempo que tem; se a aula acabar antes, para no fim da aula */
  const e=await F(p,id=>window.__F.EA(id),x.aid);const de=e.cont||1;const v=pf.pace(x.m,i);const resta=e.efT?Math.max(1,e.efT-de+1):1e9;const tempo=x.todo||min;
  let pg=Math.max(1,Math.floor(tempo*v)),mm=tempo;if(pg>=resta){pg=resta;mm=Math.max(5,Math.ceil(resta/v))}const ate=de+pg-1;
  await p.fill('#g-pf',String(ate));await p.fill('#g-min',String(mm));return{tipo:'pdf',min:mm,pg}}
 if(await has('#g-q')){q=Math.max(1,Math.round(min/pf.qmin()));await p.fill('#g-q',String(q));await p.fill('#g-ac',String(Math.round(q*pf.acc(x.m,i))));await p.fill('#g-min',String(min));return{tipo:'q',min,q}}
 if(await has('input[name=ld]')){const L=await p.$$('#dlg input[name=ld]:not(:checked)');const n=Math.max(1,Math.min(L.length,Math.round(min/0.6)));for(const c of L.slice(0,n))await c.check();if(await has('#g-min'))await p.fill('#g-min',String(min));return{tipo:'lei',min,n}}
 return null}

async function cenario(nome){await H.seedBase();const pf=perfil(nome);const b=await chromium.launch();
 const LOG=[],DIA=[],ERR=[];let p=null;let extraId=null,corrId=null;
 const ND=+process.env.SIMDIAS||30;for(let i=0;i<ND;i++){const dt=addD(D0,i);p=await abreDia(b,dt,i===0);const dia={i,dt};
  try{
  /* disponibilidade do roteiro (pela tela de Ajustes seria igual: grava diasH/horasSemana no perfil) */
  if(AGENDA[i]){const c=await getDoc('/users/aluno');const n={...c,diasH:AGENDA[i].diasH};if('horasSemana'in AGENDA[i]){if(AGENDA[i].horasSemana)n.horasSemana=AGENDA[i].horasSemana;else delete n.horasSemana}
   await setDoc('/users/aluno',n);await waitFor(()=>F(p,s=>{const P=window.__F.cfg().plano;return P&&P.cap===s},AGENDA[i].diasH.map(h=>Math.round(h*60)).join(',')),8000);await sleep(800)}
  const capd=await F(p,()=>window.__F.capd());const cap=capd[wd(dt)];
  const pl0=await F(p,()=>window.__F.plano());const hoje=(pl0.itens[dt]||[]).filter(x=>!x.mov);const plan=hoje.reduce((s,x)=>s+(+x.min||0),0);
  const futuroAcima=Object.entries(pl0.itens).filter(([d,L])=>d>=dt&&L.filter(x=>!x.mov&&!x.ok).reduce((s,x)=>s+(+x.min||0),0)>capd[wd(d)]).map(([d])=>d);
  if(plan>cap)ERR.push(`${dt}: plano de hoje ${plan} > disponível ${cap}`);if(futuroAcima.length)ERR.push(`${dt}: dias planejados acima da disponibilidade ${futuroAcima.join(',')}`);
  const revG=await F(p,()=>window.__F.grupos().length);
  Object.assign(dia,{cap,plan,itens:hoje.map(x=>x.t+(x.m?':'+x.m.split(' ').pop():'')+':'+x.min+(x.curto?'c':'')),usado:0,por:{},falta:pf.falta.has(i),parcial:pf.parcial.has(i),gruposRev:revG,def:(pl0.def||[]).map(x=>x.t+':'+x.min+(x.inc?':inc':''))});
  if(pf.falta.has(i)){DIA.push(dia);await p.ctx.close();continue}
  let budget=pf.parcial.has(i)?Math.floor(cap/2):cap;
  const usa=(r)=>{if(!r)return;dia.usado+=r.min;dia.por[r.tipo]=(dia.por[r.tipo]||0)+r.min;budget-=r.min;LOG.push({dt,...r})};
  /* 1) revisões planejadas para hoje (lista de revisões do app) */
  const revMin=hoje.filter(x=>x.t==='rev').reduce((s,x)=>s+(+x.min||0),0);let revLeft=Math.min(revMin,budget);
  for(let k=0;k<12&&revLeft>=5;k++){const g=await F(p,()=>{const g=revGrupos()[0];return g&&{id:g.a.id,m:g.a.m,est:revMin3(g)}});if(!g)break;
   const m=Math.min(g.est,revLeft);await F(p,id=>{const g=revGrupos().find(g=>g.a.id===id);revModal(g.a,g.rs,null)},g.id);await sleep(250);
   const r=await preenche(p,{m:g.m,aid:g.id},m,pf,i);await submit(p);await sleep(900);await fechaDlg(p);usa(r);revLeft-=m}
  /* 2) missão: segue as etapas que cabem no tempo que resta hoje */
  for(let bl=0;bl<4&&budget>=5;bl++){await H.go(p,'painel');await sleep(500);
   const temBl=await F(p,d=>(window.__F.plano().itens[d]||[]).some(x=>x.t==='bl'&&!x.ok&&!x.mov),dt);if(!temBl)break;
   const ini=await p.$('[data-a=ms-ini]');if(!ini)break;await ini.click();await sleep(500);
   let M=await F(p,()=>window.__F.ms());if(!M)break;const itMin=await F(p,id=>{const f=window.__F.plano();for(const L of Object.values(f.itens)){const x=L.find(x=>x.id===id);if(x)return x.min}return 0},M.it);
   let left=Math.min(budget,Math.max(0,itMin-(await F(p,id=>window.__F.feito(id),M.it)||0)));
   for(let g=0;g<10&&left>=5;g++){M=await F(p,()=>window.__F.ms());const k=M.et.findIndex(x=>x.st==='pend'&&x.papel!=='opcional'&&x.cabe!==false);if(k<0)break;const x=M.et[k];
    const min=Math.max(5,Math.min(left,x.est||left));const ultimaPrincipal=x.t==='pdf'&&!M.et.some((y,j)=>j>k&&y.st==='pend'&&y.papel!=='opcional'&&y.cabe!==false);await p.click(`[data-a=ms-go][data-i="${k}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${k}"]`);await sleep(300);
    const r=await preenche(p,{...x,m:M.m,todo:ultimaPrincipal?left:null},min,pf,i);if(!r){await fechaDlg(p);const sk=await p.$(`[data-a=ms-skip][data-i="${k}"]`);if(sk){await sk.click();await sleep(200)}continue}
    await submit(p);await sleep(1100);if(await dlg(p)){ERR.push(`${dt}: etapa ${x.t} não foi aceita pelo formulário`);await fechaDlg(p);break}usa(r);left-=r.min}
   await p.click('[data-a=ms-end]');await sleep(300);const av=await p.$('#ms-av');const feitoIt=await F(p,id=>window.__F.feito(id),M.it);
   const itX=await F(p,id=>{for(const L of Object.values(window.__F.plano().itens)){const x=L.find(x=>x.id===id);if(x)return x}return null},M.it);
   const fimBloco=!!(itX&&itX.ult)&&feitoIt>=itMin-5;if(av&&fimBloco)await p.check('#ms-av');
   (dia.ms=dia.ms||[]).push(`${M.m.split(' ').pop()} item ${itMin} min${itX&&itX.ult?' (fim do bloco)':''} · feito ${feitoIt} · ${fimBloco?'bloco encerrado':'bloco continua'}`);
   await submit(p);await sleep(1200);await fechaDlg(p);
   if(!(feitoIt>=itMin-5)){(dia.ms=dia.ms||[]).push('parou: tempo do item não foi usado (sem etapa executável)');break}}
  /* 3) eventos do roteiro: estudo extra, correção e exclusão de registro */
  if(i===EXTRA_DIA){const A=(await list('/users/aluno/assuntos')).filter(a=>a.m==='Direito Penal Militar').sort((a,b)=>(a.o??1e4)-(b.o??1e4))[0];
   extraId='extra'+i;await setDoc('/users/aluno/sessoes/'+extraId,{id:extraId,v:2,x:3,data:dt,ts:Date.parse(dt+'T20:00:00'),tipo:'estudo',m:A.m,assunto:A.nome,aid:A.id,material:'',min:40,q:0,ac:0,item:null,fx:{},mt:'pdf',pg:[1,16]});
   dia.usado+=40;dia.por.extra=40;dia.extra=40;LOG.push({dt,tipo:'extra',min:40,pg:16})}
  if(i===CORRIGE_DIA){const S=(await list('/users/aluno/sessoes')).filter(s=>s.tipo==='estudo'&&s.pg&&s.data<dt).sort((a,b)=>a.ts-b.ts);const s=S[S.length-1];
   if(s){corrId=s.id;await setDoc('/users/aluno/sessoes/'+s.id,{...s,min:s.min+10});dia.correcao=`${s.data} ${s.m}: minutos ${s.min} → ${s.min+10}`}}
  if(i===EXCLUI_DIA){const S=(await list('/users/aluno/sessoes')).filter(s=>s.data===addD(dt,-1)&&s.tipo==='questoes');const s=S[0];
   if(s){await delDoc('/users/aluno/sessoes/'+s.id);dia.exclusao=`${s.data} ${s.m}: ${s.q} questões (registro excluído)`;LOG.push({dt,tipo:'exclusao',id:s.id,min:-s.min})}}
  if(dia.usado-(dia.extra||0)>cap)ERR.push(`${dt}: estudo pela missão/revisões ${dia.usado} > disponível ${cap}`);
  if(p.errs.length)ERR.push(`${dt}: erro de JavaScript: ${p.errs.join(' ; ')}`);
  }catch(e){ERR.push(`${dt}: erro na simulação: ${e.message.split('\n')[0]}`)}
  DIA.push(dia);await p.ctx.close()}
 /* ---------- fechamento: lê o estado final do app no dia 30 ---------- */
 const fim=addD(D0,30);p=await abreDia(b,fim,false);
 const R=await F(p,fim=>{const F=window.__F,out={rev:{geradas:0,feitas:0,feitasAtraso:0,vencidas:0,futuras:0,suspensas:0,vencPorMotivo:{}},aulas:{},fixPend:[],mat:{}};
  for(const id of F.all()){const e=F.EA(id),inf=F.info(id),rv=F.revs(id);const m=inf.m;
   if(e&&(e.lidas||rv.length)){out.aulas[id]={m,lidas:e.lidas,efT:e.efT,st:e.st,tc:!!e.tc,fixPend:!!e.fixPend}}
   if(e&&e.fixPend)out.fixPend.push(id);
   rv.forEach(r=>{out.rev.geradas++;if(r.done){out.rev.feitas++;if(r.done>r.due)out.rev.feitasAtraso++}else if(r.susp)out.rev.suspensas++;else if(r.due<fim)out.rev.vencidas++;else out.rev.futuras++})}
  return out},fim);
 const SS=await list('/users/aluno/sessoes');const cfg=await getDoc('/users/aluno');
 const tipoDe=s=>s.tipo==='revisao'?'revisão':s.tipo==='lei'?'lei':s.tipo==='reforco'?'reforço':s.tipo==='questoes'?'questões':'teoria';
 const tempo={disponivel:0,usado:0};DIA.forEach(d=>{tempo.disponivel+=d.cap||0});SS.forEach(s=>{tempo.usado+=+s.min||0;const k=tipoDe(s);tempo[k]=(tempo[k]||0)+(+s.min||0)});
 const porMat={},porMatBl={};SS.forEach(s=>{porMat[s.m]=(porMat[s.m]||0)+(+s.min||0);if(s.tipo!=='revisao'&&!String(s.id).startsWith('extra'))porMatBl[s.m]=(porMatBl[s.m]||0)+(+s.min||0)});const totBl=Object.values(porMatBl).reduce((a,b)=>a+b,0);
 const ciclo=cfg.ciclo||[];const hC=ciclo.reduce((s,x)=>s+x.h,0);const cm=[...new Set(ciclo.map(c=>c.m))];const part=cm.map(m=>({m,ciclo:+(ciclo.filter(c=>c.m===m).reduce((s,c)=>s+c.h,0)/hC*100).toFixed(1),blocos:+((porMatBl[m]||0)/Math.max(1,totBl)*100).toFixed(1),comRevisao:+((porMat[m]||0)/Math.max(1,tempo.usado)*100).toFixed(1)}));
 /* progresso comprovado: só páginas com sessão de estudo registrada */
 const pgSes={};SS.filter(s=>s.tipo==='estudo'&&Array.isArray(s.pg)).forEach(s=>{(pgSes[s.aid]=pgSes[s.aid]||[]).push(s.pg)});
 const uni=L=>{const s=new Set();L.forEach(([a,b])=>{for(let k=a;k<=b;k++)s.add(k)});return s.size};
 const semEvid=Object.entries(R.aulas).filter(([id,a])=>a.lidas>uni(pgSes[id]||[])).map(([id])=>id);
 if(semEvid.length)ERR.push('aulas com páginas lidas sem sessão que comprove: '+semEvid.join(','));
 /* estagnação: 2+ dias seguidos com tempo disponível em que a missão não tinha nenhuma etapa possível */
 let seq=0;DIA.forEach(d=>{const trav=!d.falta&&(d.cap||0)>=10&&(d.ms||[]).some(x=>/parou/.test(x))&&!(d.por&&(d.por.pdf||d.por.q||d.por.lei));seq=trav?seq+1:0;if(seq===2)ERR.push(`${d.dt}: estagnação, 2 dias seguidos sem etapa possível na missão`)});
 const rv=R.rev;if(rv.geradas!==rv.feitas+rv.vencidas+rv.futuras+rv.suspensas)ERR.push('reconciliação das revisões não fecha');
 const pDia=p.errs.slice();await p.ctx.close();await b.close();
 return{cenario:nome,perfil:{faltas:[...pf.falta].sort((a,b)=>a-b),parciais:[...pf.parcial].sort((a,b)=>a-b)},tempo,porMateria:porMat,partCiclo:part,
  progresso:{aulasComEstudo:Object.keys(R.aulas).length,concluidas:Object.values(R.aulas).filter(a=>a.tc).length,paginas:Object.values(R.aulas).reduce((s,a)=>s+a.lidas,0),fixPendentes:R.fixPend.length},
  revisoes:rv,sessoes:SS.length,dias:DIA,erros:[...ERR,...pDia],log:LOG.length}}

(async()=>{const srv=await H.serve();const cen=process.argv.slice(2).length?process.argv.slice(2):['det','s1','s2'];const out=[];
 for(const c of cen){const t=Date.now();const r=await cenario(c);r.seg=Math.round((Date.now()-t)/1000);out.push(r);
  console.log(`\n=== cenário ${c} (${r.seg}s) ===`);console.log('tempo (min):',JSON.stringify(r.tempo));console.log('progresso:',JSON.stringify(r.progresso));
  console.log('revisões:',JSON.stringify(r.revisoes));console.log('parte do ciclo (%: ciclo / blocos realizados / com revisões):',r.partCiclo.map(x=>x.m+' '+x.ciclo+'/'+x.blocos+'/'+x.comRevisao).join(' · '));
  console.log('dias:');r.dias.forEach(d=>console.log(' ',d.dt,'cap',d.cap,'plano',d.plan,'usado',d.usado,d.falta?'FALTA':'',d.parcial?'parcial':'',JSON.stringify(d.por||{}),(d.itens||[]).join(' '),d.def&&d.def.length?'déficit '+d.def.join(','):'',d.correcao||'',d.exclusao||'',(d.ms||[]).join(' | ')));
  console.log('FALHAS:',r.erros.length?r.erros.join('\n  '):'nenhuma')}
 fs.writeFileSync('/tmp/e21/sim3int.json',JSON.stringify(out,null,1));srv.close();
 const f=out.reduce((s,r)=>s+r.erros.length,0);console.log(`\nTOTAL ${out.length} cenários · ${f} falhas`);process.exit(f?1:0)})();
