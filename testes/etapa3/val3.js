// Etapa 3 (correções finais): VALIDAÇÃO INTEGRADA COMPLEMENTAR, 21 dias, app real (build de teste + emulador, aluno fictício).
// O que esta validação acrescenta à simulação de 30 dias: estudo extra, correção e exclusão feitos PELA TELA (botões
// "Lançar sessão", "Corrigir", "Apagar") e confirmados no banco; revisões rastreadas por identificador desde a geração;
// saldo do dia conferido depois de cada atividade; mudança retroativa (registro com data de ontem) e mudança de
// disponibilidade; redação, simulado e TAF pelo plano. O aluno simulado não corrige o motor: se o app não oferece uma
// etapa, o aluno não a inventa, e isso é registrado.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,submit}=H;const fs=require('fs');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const D0='2027-01-04';const pad=n=>String(n).padStart(2,'0');
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const LP='Língua Portuguesa',DC='Direito Constitucional',DP='Direito Penal';

const DPM='Direito Administrativo';
const pf={qmin:()=>3,acc:(m,i)=>m===DC?0.35:0.75,pace:()=>0.5};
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


const saldoHoje=(p,dt)=>F(p,dt=>{const F=window.__F,L=(F.plano().itens[dt]||[]).filter(x=>!x.mov&&!x.ok&&!(x.t==='taf'&&x.sep));return L.reduce((s,x)=>s+Math.max(0,(+x.min||0)-(x.t==='bl'?(F.feito(x.id)||0):0)),0)},dt);
const realHoje=async(dt,semExtra)=>(await list('/users/aluno/sessoes')).filter(s=>s.data===dt&&!(semExtra&&s.extra)).reduce((s,x)=>s+(+x.min||0),0);
const revSnap=p=>F(p,()=>{const F=window.__F,o={};for(const id of F.all())F.revs(id).forEach(r=>{o[id+'|'+r.s+'|'+r.n]={due:r.due,done:r.done,susp:r.susp}});return o});
async function abrePagina(p,sel){for(const pg of ['painel','estudo-semana','desempenho-semana']){await H.go(p,pg);await sleep(500);if(await p.$(sel))return true}return false}
(async()=>{await H.seedBase();const srv=await H.serve();const b=await chromium.launch();const D0='2027-01-04';const ERR=[],OK=[],LOG=[],DIA=[];
 const chk=(n,c,det='')=>{(c?OK:ERR).push(n+(det?' | '+det:''));console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,260):''))};
 const visto={};let extraSid=null,apagada=null;const tempo={planejado:0,missao:0,revisao:0,extra:0,eventos:0,taf:0};
 for(let i=0;i<21;i++){const dt=addD(D0,i);const p=await abreDia(b,dt,i===0);const dia={dt};
  try{
  if(i===0){const c=await getDoc('/users/aluno');
   /* condição inicial fictícia: o ciclo começa em Penal Militar (aula com 28 dispositivos de lei confirmados) e há histórico
      anterior em Constitucional: aula atual com 30 de 59 p. lidas e 40 questões do trecho com 38% em 2 dias (dificuldade) */
   const A=(await list('/users/aluno/assuntos')).filter(a=>a.m===DC).sort((a,b)=>(a.o??1e4)-(b.o??1e4))[0];
   const base={v:2,x:3,material:'',fx:{},item:null};
   await setDoc('/users/aluno/sessoes/h1',{...base,id:'h1',data:'2026-12-28',ts:Date.parse('2026-12-28T08:00'),tipo:'estudo',m:DC,assunto:A.nome,aid:A.id,mt:'pdf',pg:[1,30],min:60,q:0,ac:0});
   await setDoc('/users/aluno/sessoes/h2',{...base,id:'h2',data:'2026-12-28',ts:Date.parse('2026-12-28T10:00'),tipo:'questoes',m:DC,assunto:A.nome,aid:A.id,fin:'fix',q:20,ac:7,min:60});
   await setDoc('/users/aluno/sessoes/h3',{...base,id:'h3',data:'2026-12-29',ts:Date.parse('2026-12-29T10:00'),tipo:'questoes',m:DC,assunto:A.nome,aid:A.id,fin:'fix',q:20,ac:8,min:60});
   await setDoc('/users/aluno/assuntos/'+A.id,{...A,q:40,ac:15,qBase:0,acBase:0});
   await setDoc('/users/aluno',{...c,diasH:[2,2,2,2,2,5,2],fase:3,taf:{min:60,comp:false},pos:6});await sleep(3000);
   const dt0=await F(p,id=>window.__F.dtxt(id),A.id);const rc=await F(p,m=>window.__F.rc(m,120).map(x=>x.why.slice(0,40)),DC);
   chk('V00 Histórico de Constitucional com 38% em 40 questões na aula ATUAL (teoria em andamento): dificuldade reconhecida e reforço da aula atual oferecido',rc.some(x=>/Dificuldade confirmada|reforce|reforço/i.test(x)),(dt0||'').replace(/<[^>]+>/g,' ').slice(0,160)+' | missão: '+rc.join(' / '))}
  if(i===10){const c=await getDoc('/users/aluno');await setDoc('/users/aluno',{...c,diasH:[1,1,1,1,1,5,2]});await sleep(2500);
   const capd=await F(p,()=>window.__F.capd());chk('V10 Mudança de disponibilidade no meio da semana: o plano passa a usar 1 h nos dias úteis',capd.slice(0,5).every(x=>x===60),capd.join(','))}
  const capd=await F(p,()=>window.__F.capd());const cap=capd[wd(dt)];
  /* revisões por identificador: nenhuma some sem conclusão */
  const rs=await revSnap(p);for(const k of Object.keys(visto))if(!rs[k]&&!(apagada&&k.startsWith(apagada)))ERR.push(`${dt}: revisão ${k} desapareceu sem conclusão nem justificativa`);
  Object.entries(rs).forEach(([k,v])=>{visto[k]=v});
  const pl=await F(p,()=>window.__F.plano());const hoje=(pl.itens[dt]||[]).filter(x=>!x.mov);dia.itens=hoje.map(x=>x.t+(x.m?':'+x.m.split(' ').pop():'')+':'+x.min+(x.prot?'p':'')+(x.sep?'s':''));
  const planEst=hoje.filter(x=>!(x.t==='taf'&&x.sep)).reduce((s,x)=>s+(+x.min||0),0);tempo.planejado+=planEst;
  if(planEst>cap)ERR.push(`${dt}: plano ${planEst} > disponível ${cap}`);
  let budget=cap;const after=async(o)=>{const sal=await saldoHoje(p,dt),re=await realHoje(dt,true);const lim=Math.max(0,cap-re);if(sal>lim+5)ERR.push(`${dt} depois de ${o}: saldo do dia ${sal} > disponível restante ${lim}`);(dia.saldo=dia.saldo||[]).push(o+':'+sal+'/'+lim)};
  /* 1) revisões */
  const revMin=hoje.filter(x=>x.t==='rev').reduce((s,x)=>s+(+x.min||0),0);let revLeft=Math.min(revMin,budget);
  for(let k=0;k<12&&revLeft>=5;k++){const g=await F(p,()=>{const g=revGrupos()[0];return g&&{id:g.a.id,m:g.a.m,est:revMin3(g)}});if(!g)break;
   const m=Math.min(g.est,revLeft);await F(p,id=>{const g=revGrupos().find(g=>g.a.id===id);revModal(g.a,g.rs,null)},g.id);await sleep(250);
   const r=await preenche(p,{m:g.m,aid:g.id},m,pf,i);await submit(p);await sleep(900);await fechaDlg(p);if(r){budget-=r.min;revLeft-=m;tempo.revisao+=r.min;await after('revisão')}}
  /* 2) eventos do plano: redação, simulado, TAF (pelo cartão do plano) */
  await p.reload();await H.ready(p);await sleep(800);
  const hoje2=((await F(p,()=>window.__F.plano())).itens[dt]||[]).filter(x=>!x.mov);
  for(const x of hoje2.filter(x=>['red','sim','simp','taf'].includes(x.t)&&!x.ok)){if(!(x.t==='taf'&&x.sep)&&budget<x.min)continue;
   const sel=`[data-a=pi][data-id="${x.id}"]`;if(!await abrePagina(p,sel)){ERR.push(`${dt}: cartão do plano ${x.t} não encontrado`);continue}
   const s0=await saldoHoje(p,dt);await p.click(sel);await sleep(400);
   if(x.t==='red'){await p.fill('#d-n','14');if(await p.$('#d-e'))await p.fill('#d-e','3');if(await p.$('#d-l'))await p.fill('#d-l','28');await submit(p)}
   else if(x.t==='sim'){await p.fill('#s-a','52');await submit(p)}
   await sleep(1200);await fechaDlg(p);const ok=await F(p,([d,id])=>(window.__F.plano().itens[d]||[]).some(y=>y.id===id&&y.ok),[dt,x.id]);
   const s1=await saldoHoje(p,dt);chk(`V-${x.t} ${dt} ${x.t==='red'?'Redação':x.t==='sim'?'Simulado':x.t==='taf'?'TAF':'Treino'} pelo cartão do plano: item concluído`,ok);
   if(x.t==='taf'){tempo.taf+=x.min;chk(`V-taf ${dt} TAF independente registrado: o saldo de estudo do dia não muda`,s1===s0,s0+' → '+s1)}else{tempo.eventos+=x.min;budget-=x.min;await after(x.t)}}
  /* 3) missão */
  for(let bl=0;bl<4&&budget>=5;bl++){await H.go(p,'painel');await sleep(500);
   const temBl=await F(p,d=>(window.__F.plano().itens[d]||[]).some(x=>x.t==='bl'&&!x.ok&&!x.mov),dt);if(!temBl)break;
   const ini=await p.$('[data-a=ms-ini]');if(!ini)break;await ini.click();await sleep(500);
   let M=await F(p,()=>window.__F.ms());if(!M)break;const itMin=await F(p,id=>{for(const L of Object.values(window.__F.plano().itens)){const x=L.find(x=>x.id===id);if(x)return x.min}return 0},M.it);
   let left=Math.min(budget,Math.max(0,itMin-(await F(p,id=>window.__F.feito(id),M.it)||0)));
   for(let g=0;g<10&&left>=5;g++){M=await F(p,()=>window.__F.ms());const k=M.et.findIndex(x=>x.st==='pend'&&x.papel!=='opcional'&&x.cabe!==false);if(k<0)break;const x=M.et[k];
    const min=Math.max(5,Math.min(left,x.est||left));const ultima=x.t==='pdf'&&!M.et.some((y,j)=>j>k&&y.st==='pend'&&y.papel!=='opcional'&&y.cabe!==false);await p.click(`[data-a=ms-go][data-i="${k}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${k}"]`);await sleep(300);
    const r=await preenche(p,{...x,m:M.m,todo:ultima?left:null},min,pf,i);if(!r){await fechaDlg(p);const sk=await p.$(`[data-a=ms-skip][data-i="${k}"]`);if(sk){await sk.click();await sleep(200)}continue}
    await submit(p);await sleep(1100);if(await dlg(p)){ERR.push(`${dt}: etapa ${x.t} recusada`);await fechaDlg(p);break}
    const wk=/Fixação do trecho/.test(x.why||'')?'fix-trecho':/Lei confirmada desta aula: leia os dispositivos ligados/.test(x.why||'')?'lei-trecho':/Dificuldade confirmada|reforce|reforço/i.test(x.why||'')?'ref':/^Aula concluída/.test(x.why||'')?'pos-aula':/vencida/.test(x.why||'')?'rev':/Pendente desde|Pendência/.test(x.why||'')?'pend':x.t;(dia.et=dia.et||[]).push(wk+':'+x.t+':'+r.min);LOG.push({dt,why:wk,t:x.t,min:r.min});left-=r.min;budget-=r.min;tempo.missao+=r.min;await after('etapa '+(x.why||x.t))}
   await p.click('[data-a=ms-end]');await sleep(300);const av=await p.$('#ms-av');const feitoIt=await F(p,id=>window.__F.feito(id),M.it);
   const itX=await F(p,id=>{for(const L of Object.values(window.__F.plano().itens)){const x=L.find(x=>x.id===id);if(x)return x}return null},M.it);
   if(av&&itX&&itX.ult&&feitoIt>=itMin-5)await p.check('#ms-av');await submit(p);await sleep(1200);await fechaDlg(p);if(!(feitoIt>=itMin-5)){if(dia.parou)break;dia.parou=1;(dia.et=dia.et||[]).push('sem etapa executável no resto do item ('+(itMin-feitoIt)+' min)')}}
  /* 4) operações pela tela */
  if(i===4){/* estudo extra pelo botão "Lançar sessão" */
   if(!await abrePagina(p,'[data-a=ss-new]'))ERR.push('botão Lançar sessão não encontrado');else{await p.click('[data-a=ss-new]');await sleep(500);
    await p.selectOption('#r-t','estudo');await p.selectOption('#r-m',DPM);await sleep(300);const aid=await p.$eval('#r-aid',e=>e.options[1]?e.options[1].value:e.value);await p.selectOption('#r-aid',aid);await sleep(300);
    if(await p.$('#r-mt'))await p.selectOption('#r-mt','pdf');await sleep(200);await p.fill('#r-pi','1');await p.fill('#r-pf','16');await p.fill('#r-min','40');const n0=(await list('/users/aluno/sessoes')).length;
    const s0=await saldoHoje(p,dt);await submit(p);await sleep(2500);await fechaDlg(p);const S=await list('/users/aluno/sessoes');const x=S.find(s=>s.m===DPM&&s.data===dt&&+s.min===40);extraSid=x&&x.id;
    chk('V04 Estudo extra lançado pela tela (Administrativo, 16 p., 40 min): gravado no banco',!!x&&S.length===n0+1,x?JSON.stringify({id:x.id,pg:x.pg,min:x.min,item:x.item}):'não encontrado');
    tempo.extra+=40;const s1=await saldoHoje(p,dt),re=await realHoje(dt);chk('V04 Depois do extra, o saldo do dia é recalculado e não passa do que resta do dia',s1<=Math.max(0,cap-re)+5,`saldo ${s0} → ${s1}; disponível ${cap}, realizado com extra ${re}`)}}
  if(i===5&&extraSid){/* correção pelo botão "Corrigir" (data de ontem: dentro dos 30 dias) */
   if(!await abrePagina(p,`[data-a=ss-ed][data-id="${extraSid}"]`)){await H.go(p,'estudo-semana');await sleep(400)}
   const bt=await p.$(`[data-a=ss-ed][data-id="${extraSid}"]`);if(!bt)ERR.push('botão Corrigir não encontrado');else{await bt.click();await sleep(500);await p.fill('#r-min','55');await submit(p);await sleep(2500);await fechaDlg(p);
    const x=await getDoc('/users/aluno/sessoes/'+extraSid);chk('V05 Correção pela tela (40 → 55 min): o banco mostra 55 min e a marca de edição',x&&+x.min===55&&!!x.ed,JSON.stringify({min:x&&x.min,ed:!!(x&&x.ed)}));tempo.extra+=15}}
  if(i===9){/* exclusão pelo botão "Apagar": uma sessão de questões de ontem */
   const S=(await list('/users/aluno/sessoes')).filter(s=>s.data<dt&&s.data>=addD(dt,-2)&&+s.q>0&&!s.rs);const s=S[0];
   if(!s)chk('V07 Havia uma sessão com questões de ontem para apagar',false);else{if(!await abrePagina(p,`[data-a=ss-del][data-id="${s.id}"]`)){}
    const bt=await p.$(`[data-a=ss-del][data-id="${s.id}"]`);if(!bt)ERR.push('botão Apagar não encontrado');else{const txt0=await F(p,id=>window.__F.dtxt(id),s.aid);await bt.click();await sleep(500);const efe=await p.$eval('#dlg',e=>e.textContent.replace(/\s+/g,' ').slice(0,300));await submit(p);await sleep(2500);await fechaDlg(p);
     const x=await getDoc('/users/aluno/sessoes/'+s.id);chk('V07 Exclusão pela tela: a sessão sai do banco',!x,s.id+' · janela mostrou: '+efe);
     const txt1=await F(p,id=>window.__F.dtxt(id),s.aid);chk('V07 Depois da exclusão, o desempenho da aula é recalculado sem a sessão',txt0!==txt1||!s.q,(txt0||'').replace(/<[^>]+>/g,'').slice(0,90)+' → '+(txt1||'').replace(/<[^>]+>/g,'').slice(0,90));LOG.push({dt,op:'exclusao',id:s.id,min:s.min})}}}
  if(i===12){/* registro retroativo (data de ontem) pela tela */
   if(await abrePagina(p,'[data-a=ss-new]')){await p.click('[data-a=ss-new]');await sleep(500);await p.selectOption('#r-t','questoes');await p.fill('#r-d',addD(dt,-1));await sleep(200);await p.fill('#r-q','12');await p.fill('#r-ac','');await p.fill('#r-min','30');await submit(p);await sleep(2500);await fechaDlg(p);
    const x=(await list('/users/aluno/sessoes')).find(s=>s.data===addD(dt,-1)&&+s.q===12&&+s.min===30);chk('V12 Registro retroativo (ontem, 12 questões sem acertos informados): gravado com a data de ontem e marcado “acertos não informados”',x&&x.sa===1,x?JSON.stringify({data:x.data,q:x.q,ac:x.ac,sa:x.sa}):'não encontrado');
    const sal=await saldoHoje(p,dt),re=await realHoje(dt,true);chk('V12 Depois do registro retroativo o saldo de hoje continua dentro do disponível',sal<=Math.max(0,cap-re)+5,sal+' ≤ '+Math.max(0,cap-re))}}
  if(p.errs.length)ERR.push(`${dt}: erro de JavaScript: ${p.errs.join(' ; ')}`);
  }catch(e){ERR.push(`${dt}: erro na validação: ${e.message.split('\n')[0]}`)}
  DIA.push(dia);await p.ctx.close()}
 /* fechamento: situação de cada revisão vista desde a geração */
 const fim=addD(D0,21);const p=await abreDia(b,fim,false);const rs=await revSnap(p);const st={concluida:0,futura:0,vencida:0,suspensa:0,cancelada:0,sumiu:0};
 for(const k of Object.keys(visto)){const r=rs[k];if(!r){if(apagada&&k.startsWith(apagada))st.cancelada++;else st.sumiu++;continue}if(r.done)st.concluida++;else if(r.susp)st.suspensa++;else if(r.due<fim)st.vencida++;else st.futura++}
 chk('V-rev Revisões rastreadas por identificador desde a geração: todas continuam localizáveis (concluída, futura, vencida ou suspensa)',st.sumiu===0,JSON.stringify(st));
 const tipos=[...new Set(LOG.filter(x=>x.why).map(x=>x.why+':'+x.t))];chk('V-et A missão exercitou fixação intermediária do trecho',LOG.some(x=>x.why==='fix-trecho'),tipos.join(','));
 chk('V-et A missão exercitou lei (no trecho ou depois da aula)',LOG.some(x=>x.t==='lei'||x.why==='lei-trecho'),tipos.join(','));
 chk('V-et Houve reforço oferecido e executado para matéria com dificuldade',LOG.some(x=>x.why==='ref'),tipos.join(','));
 const SS=await list('/users/aluno/sessoes');const porTipo={};SS.forEach(s=>{const k=s.tipo+(s.fin?':'+s.fin:'');porTipo[k]=(porTipo[k]||0)+(+s.min||0)});
 await p.ctx.close();await b.close();srv.close();
 const out={tempo,porTipo,revisoes:st,etapas:tipos,dias:DIA,ok:OK,falhas:ERR};fs.writeFileSync('/tmp/e21/val3.json',JSON.stringify(out,null,1));
 console.log('tempo (min):',JSON.stringify(tempo));console.log('sessões por tipo (min):',JSON.stringify(porTipo));console.log('revisões:',JSON.stringify(st));
 DIA.forEach(d=>console.log(' ',d.dt,(d.itens||[]).join(' '),'|',(d.et||[]).join(' '),'| saldo',(d.saldo||[]).join(' ')));
 console.log('FALHAS:',ERR.length?'\n  '+ERR.join('\n  '):'nenhuma');console.log(`\nTOTAL ${OK.length+ERR.length} verificações · ${OK.length} OK · ${ERR.length} falhas`);process.exit(ERR.length?1:0)})();
