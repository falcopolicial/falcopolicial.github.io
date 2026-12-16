// Etapa 4 · correções finais: VALIDAÇÃO DIRIGIDA PELA INTERFACE dos 9 estados pedidos, app de teste + emulador,
// aluno e dados fictícios. O estado inicial é semeado; toda AÇÃO é feita por botões e formulários reais. Depois de cada
// ação confere: dado gravado, escopo, próxima data, evidência, saldo/tempo do dia e a missão seguinte.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,submit}=H;const fs=require('fs');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const LP='Língua Portuguesa',DC='Direito Constitucional',DPM='Direito Penal Militar',DP='Direito Penal',DA='Direito Administrativo';
async function abreDia(b,dt,primeiro){const ctx=await b.newContext({viewport:{width:1300,height:950}});const T=Date.parse(dt+'T08:00:00');
 await ctx.addInitScript(([u,T])=>{window.__U=u;try{sessionStorage.setItem('falco_intro','1')}catch(e){}
  const R0=Date.now(),off=T-R0,D=Date;class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}
  FD.UTC=D.UTC;FD.parse=D.parse;window.Date=FD},[H.ALUNO,T]);
 await ctx.route(/tecconcursos\.com\.br|gran/,r=>r.fulfill({status:200,contentType:'text/html',body:'<title>externo</title>'}));
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.dismiss());
 p.on('console',m=>{if(m.type()==='error'&&!/firestore|Firestore|net::|WebChannel|Failed to load/.test(m.text()))p.errs.push('console: '+m.text().slice(0,200))});
 await p.goto('http://127.0.0.1:5055/index.html');p.ctx=ctx;if(primeiro)await H.onboard(p);await H.ready(p);await sleep(900);return p}
const F=(p,fn,a)=>p.evaluate(fn,a);const J=JSON.stringify;
const dlg=p=>p.evaluate(()=>{const d=document.querySelector('#dlg');return !!(d&&d.open)});
async function fechaDlg(p){if(await dlg(p)){const c=await p.$('#dlg [data-close]');if(c)await c.click();await sleep(200)}}
const toastTxt=p=>p.evaluate(()=>[...document.querySelectorAll('.toast,#toast')].map(x=>x.textContent).join(' | '));
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,900)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,420):''))};
const revs=(p,id)=>F(p,id=>window.__F.revs(id),id);const pend=async(p,id)=>(await revs(p,id)).filter(r=>!r.done&&!r.susp);const feitas=async(p,id)=>(await revs(p,id)).filter(r=>r.done);
const grupos=p=>F(p,()=>window.__F.grupos());const hojeMin=p=>F(p,()=>window.__F.hoje3());
const sesL=async()=>list('/users/aluno/sessoes');const asD=id=>getDoc('/users/aluno/assuntos/'+id);
async function abreRev(p,aid){await H.go(p,'revisao-hoje');await sleep(500);const b=await p.$(`[data-a=rev][data-id="${aid}"]`);if(!b)return false;await b.click();await sleep(500);return dlg(p)}
async function preenche(p,o){if(o.q!=null)await p.fill('#v-q',String(o.q));if(o.ac!=null)await p.fill('#v-a',String(o.ac));if(o.min!=null)await p.fill('#v-m',String(o.min));
 if(o.ra)await p.check('#v-ra');if(o.av)await p.check(`input[name=v-av][value=${o.av}]`);if(o.pp)for(const[i,v]of Object.entries(o.pp))await p.fill(`input[name=v-pp][data-i="${i}"]`,String(v));
 if(o.unc)for(const i of o.unc)await p.uncheck(`input[name=v-u][value="${i}"]`);if(o.e)for(const[id,v]of Object.entries(o.e))await p.selectOption(`select[name=v-e][data-id="${id}"]`,v)}
async function abrePagina(p,sel){for(const pg of ['painel','estudo-semana','desempenho-semana']){await H.go(p,pg);await sleep(500);if(await p.$(sel))return true}return false}
const sessao=(id,o)=>setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,ts:Date.parse(o.data+'T09:00:00'),material:'',q:0,ac:0,item:null,fx:{},...o});
const erro=(id,o)=>setDoc('/users/aluno/erros/'+id,{id,v:4,cod:'C',regra:'Regra fictícia '+id,peg:'',fonte:'teste',acertos:0,...o});
const plHoje=(p,d)=>F(p,d=>(window.__F.plano().itens[d]||[]).filter(x=>!x.mov).map(x=>({t:x.t,min:x.min,m:x.m||null,ok:!!x.ok})),d);
const caderno=async(p,id,acao)=>{await H.go(p,'revisao-erros');await sleep(600);const b=await p.$(`[data-a=${acao}][data-id="${id}"]`);if(!b)return false;await b.click();await sleep(1800);return true};

// Etapa 5: VALIDAÇÃO PELA INTERFACE (14 fluxos), app de teste + emulador, aluno e dados fictícios.
// Estado inicial semeado; as AÇÕES são feitas por botões e formulários reais. Depois de cada ação confere: dado gravado,
// cálculo, estratégia (cartão Estratégia), saldo do dia e a missão seguinte. "Oferecido e não executado" não conta.
const DPn='Direito Penal',DCn='Direito Constitucional',LPn='Língua Portuguesa';
let sq=0;const ses=o=>{const id='v5s'+(++sq);return setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,ts:Date.parse(o.data+'T08:00'),material:'',q:0,ac:0,fx:{},...o}).then(()=>id)};
const teo=(a,data,pg,min,x={})=>ses({tipo:'estudo',m:a.m,assunto:a.nome,aid:a.id,data,mt:'pdf',pg,min,...x});
const qst=(a,data,q,ac,fin='fix',x={})=>ses({tipo:'questoes',m:a.m,assunto:a.nome,aid:a.id,data,q,ac,fin,min:Math.max(5,q*3),...x});
const f5=p=>F(p,()=>window.__F.f5());const estrTxt=p=>p.evaluate(()=>{const e=document.querySelector('#estr5');if(!e)return'';e.querySelectorAll('details').forEach(d=>d.open=true);return e.innerText});
const cfgDoc=()=>getDoc('/users/aluno');
async function confirma(p){await sleep(250);if(await dlg(p))await submit(p);await sleep(900)}
async function clicaEstr(p,sel){await p.evaluate(()=>document.querySelectorAll('#estr5 details').forEach(d=>d.open=true));await p.click(sel)}
async function painel(p){await H.go(p,'painel');await sleep(900)}
/* histórico mínimo para o ajuste do ciclo (14+ dias e 10+ sessões), sem concluir aulas */
async function historico(AS,D1,ms){let k=0;for(let d=20;d>=6;d--){const m=ms[k%ms.length];const a=AS.filter(x=>x.m===m).sort((x,y)=>(x.o??1e4)-(y.o??1e4))[1];const n=Math.floor(k/ms.length);await teo(a,addD(D1,-d),[1+n*5,5+n*5],20);k++}}
async function novoSim(p,o){await H.go(p,'desempenho-simulados');await sleep(500);await p.click('[data-a=sim-open]');await sleep(300);
 await p.fill('#s-d',o.d);await p.fill('#s-n',o.nome||'Simulado');await p.fill('#s-t',String(o.t));await p.fill('#s-a',String(o.a));
 if(o.det){await p.click('#dlg details summary');await sleep(150);if(o.tp)await p.selectOption('#s-tp',o.tp);if(o.e!=null)await p.fill('#s-e',String(o.e));if(o.b!=null)await p.fill('#s-b',String(o.b));
  if(o.ab!=null)await p.fill('#s-ab',String(o.ab));if(o.ae!=null)await p.fill('#s-ae',String(o.ae));
  for(const[m,q,ac]of o.mat||[]){const i=await F(p,m=>{const L=[...document.querySelectorAll('#dlg label.xs')];const k=L.findIndex(l=>l.firstChild&&l.firstChild.textContent.trim()===m);return k},m);await p.fill('#s-mq'+i,String(q));await p.fill('#s-ma'+i,String(ac))}}
 await submit(p);await sleep(1200)}
async function salvaAjustes(p,f){await H.go(p,'ajustes');await sleep(600);await f();await p.click('[data-a=save-c]');await sleep(1500)}
/* executa a primeira etapa da missão (ms-ini → ms-go → ms-fim → formulário real) */
async function missao1(p,want){await painel(p);const ini=await p.$('[data-a=ms-ini]');if(!ini)return{erro:'sem botão de iniciar'};await ini.click();await sleep(600);
 const M=await F(p,()=>window.__F.ms());const k=M&&M.et?M.et.findIndex(y=>!want||y.t===want):-1;const x=k>=0?M.et[k]:null;if(!x)return{erro:'missão sem a etapa pedida',et:M&&M.et&&M.et.map(y=>y.t)};await p.click(`[data-a=ms-go][data-i="${k}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${k}"]`);await sleep(400);
 const has=s=>p.$('#dlg '+s);let tipo=null;
 if(await has('#v-q')){await p.fill('#v-q','10');await p.fill('#v-a','8');await p.fill('#v-m','20');tipo='rev'}
 else if(await has('#g-pf')){const e=await F(p,id=>window.__F.EA(id),x.aid);const de=e.cont||1;await p.fill('#g-pf',String(Math.min(e.efT||de+9,de+9)));await p.fill('#g-min','25');tipo='pdf'}
 else if(await has('#g-q')){await p.fill('#g-q','10');await p.fill('#g-ac','5');await p.fill('#g-min','30');tipo='q'}
 else return{erro:'formulário não reconhecido',x};
 await submit(p);await sleep(1500);await fechaDlg(p);return{x,tipo,m:M.m}}

(async()=>{const srv=await H.serve();const b=await chromium.launch();const only=process.argv[2];
 const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,(e.message||'').split('\n')[0]+' @ '+((e.stack||'').split('\n').find(l=>l.includes('val5'))||''))}};
 const D1='2027-04-05';let AS,au;
 async function base(dt){await H.seedBase();const p=await abreDia(b,dt||D1,true);AS=await list('/users/aluno/assuntos');au=(m,o)=>AS.filter(a=>a.m===m).sort((a,b)=>(a.o??1e4)-(b.o??1e4))[o];
  const c0=await cfgDoc();await setDoc('/users/aluno',{...c0,diasH:[3,3,3,3,3,3,3]});await p.ctx.close();}

 /* ===== F1: diagnóstico guiando a missão ===== */
 await run('F1',async()=>{await base();const A=au(DPn,0);
  await teo(A,addD(D1,-12),[1,A.pg||40],60,{tc:true});await qst(A,addD(D1,-10),15,7);await qst(A,addD(D1,-9),15,8,'fix',{fxc:true});
  await setDoc('/users/aluno/assuntos/'+A.id,{...(await getDoc('/users/aluno/assuntos/'+A.id)),q:30,ac:15});/* como a tela grava ao lançar questões */
  const c=await cfgDoc();await setDoc('/users/aluno',{...c,pos:c.ciclo.findIndex(x=>x.m===DPn)});
  const p=await abreDia(b,D1);await painel(p);const tx=await estrTxt(p),dg=await F(p,m=>window.__F.diag5(m),DPn);
  const rc=await F(p,m=>window.__F.recom(m),DPn);const ref=rc.find(x=>x.t==='ref');
  ok('F1a Diagnóstico: Direito Penal com dificuldade confirmada (15/30 = 50% em 2 dias) aparece no cartão Estratégia, separado das matérias não avaliadas',dg.est==='dificuldade'&&/Com dificuldade confirmada: [^.]*Direito Penal/.test(tx)&&/Ainda não avaliado/.test(tx),J(dg)+' | '+tx.slice(0,300));
  ok('F1b A recomendação da matéria traz o reforço com o motivo',!!ref&&/Dificuldade confirmada/.test(ref.why),J(rc.map(x=>[x.t,x.why.slice(0,50)])));
  const sAntes=(await list('/users/aluno/sessoes')).length;const r=await missao1(p,'ref');const sDep=await list('/users/aluno/sessoes');
  ok('F1c Missão executada pela interface: a etapa registrada é da matéria do bloco (Direito Penal) e grava uma sessão nova',!r.erro&&r.m===DPn&&sDep.length===sAntes+1,J(r));
  ok('F1d Sem erros na página',!p.errs.length,J(p.errs));await p.ctx.close()});

 /* ===== F4: reforço de dificuldade confirmada no ciclo (duas matérias semeadas do mesmo jeito) ===== */
 await run('F4',async()=>{await base();await historico(AS,D1,[LPn,'Direito Administrativo','Direito Processual Penal']);const A=au(DPn,0),C=au(DCn,0);
  for(const[x,ac]of[[A,[7,8]],[C,[14,13]]]){await teo(x,addD(D1,-12),[1,x.pg||40],60,{tc:true});await qst(x,addD(D1,-10),15,ac[0]);await qst(x,addD(D1,-9),15,ac[1])}
  const p=await abreDia(b,D1);await painel(p);const aj=await F(p,()=>window.__F.aj());const p3=await F(p,()=>window.__F.p3());
  const tot=await F(p,()=>{const c=window.__F.cicl(),o=window.__F.cfg().ciclo;return[Math.round(c.reduce((s,x)=>s+x.h*60,0)),Math.round(o.reduce((s,x)=>s+x.h*60,0))]});
  ok('F4 Reforço no ciclo: Direito Penal (50%) recebe mais tempo que Direito Constitucional (90%) semeado igual, com o motivo; limite de ±15% e total do ciclo iguais',aj[DPn].f>aj[DCn].f&&aj[DPn].raz.some(x=>/dificuldade confirmada/.test(x))&&!aj[DCn].raz.some(x=>/dificuldade/.test(x))&&aj[DPn].f<=1.15+1e-9&&tot[0]===tot[1],J({DP:aj[DPn],DC:aj[DCn],tot}));
  await p.ctx.close()});

 /* ===== F2: conhecimento prévio sem conclusão fictícia ===== */
 await run('F2',async()=>{await base();const A=au(DCn,0);await qst(A,addD(D1,-3),15,14,'diag');await qst(A,addD(D1,-2),15,13,'diag');
  const c=await cfgDoc();await setDoc('/users/aluno',{...c,pos:c.ciclo.findIndex(x=>x.m===DCn)});
  const p=await abreDia(b,D1);await painel(p);const pv=await F(p,id=>window.__F.prev(id),A.id),e=await F(p,id=>window.__F.EA(id),A.id),rc=await F(p,m=>window.__F.recom(m),DCn),sn=(await f5(p)).snap;
  ok('F2a Conhecimento prévio comprovado (27/30, 2 dias) muda só a recomendação: leitura objetiva; teoria não concluída, 0 páginas, cobertura 0%',pv&&pv.st==='valid'&&!e.tc&&!e.lidas&&rc.some(x=>x.t==='pdf'&&/leitura objetiva/.test(x.why))&&sn.cob===0,J({pv,lidas:e.lidas,tc:e.tc,cob:sn.cob}));
  const r=await missao1(p);const e2=await F(p,id=>window.__F.EA(id),A.id);const rv=await F(p,id=>window.__F.revs(id),A.id);
  ok('F2b Leitura objetiva executada pela missão: só as páginas registradas contam (10) e a revisão nasce delas, nada dispensado',r.tipo==='pdf'&&e2.lidas===10&&!e2.tc&&rv.length>=1,J({r,lidas:e2.lidas,rv:rv.length}));
  await p.ctx.close()});

 /* ===== F3: prioridade do conteúdo previsto; complementar só depois; previstas fora do ciclo recomendadas ===== */
 await run('F3',async()=>{await base();const L=AS.filter(a=>a.m===LPn).sort((a,b)=>a.o-b.o);
  const p0=await abreDia(b,D1);await painel(p0);const o0=await F(p0,m=>window.__F.ord5(m),LPn);const crL=[];for(const a of L)crL.push(await F(p0,id=>window.__F.corr(id),a.id));await p0.ctx.close();
  ok('F3a Ordem das aulas de LP: as previstas antes da complementar (técnica legislativa), que fica por último',crL[11]==='comp'&&o0[o0.length-1]===L[11].id&&o0[0]===L[0].id,J({ultima:o0[o0.length-1],comp:L[11].id}));
  for(let i=0;i<11;i++)await teo(L[i],addD(D1,-30+i),[1,L[i].pg||30],60,{tc:true});const c=await cfgDoc();await setDoc('/users/aluno',{...c,pos:0});
  const p=await abreDia(b,D1);await painel(p);const prox=await F(p,()=>window.__F.prox('Língua Portuguesa'));const rc=await F(p,m=>window.__F.recom(m),LPn);const r0=rc.find(x=>x.t==='pdf');const tx=await estrTxt(p);
  ok('F3b Só depois das previstas a complementar vira a próxima aula, com a justificativa curta; e o cartão recomenda as matérias previstas fora do ciclo',prox===L[11].id&&r0&&/Conteúdo complementar/.test(r0.why)&&/Previstas no edital de referência e fora do ciclo: [^.]*Legislação da PMDF/.test(tx),J({why:r0&&r0.why}));
  await H.go(p,'estudo-edital');await sleep(800);const badge=await p.evaluate(n=>{const tr=[...document.querySelectorAll('tr')].find(t=>t.innerText.includes(n));return tr?tr.innerText:''},L[11].nome);
  const semMat=await p.evaluate(()=>/Previsto no edital de refer[eê]ncia \(2018\) sem material/i.test(document.body.innerText));
  ok('F3c Edital verticalizado: a aula aparece como "complementar" (nada apagado) e a lista de conteúdos sem material é mostrada',/complementar/.test(badge)&&semMat&&AS.length===(await list('/users/aluno/assuntos')).length,badge.slice(0,120));
  const r=await missao1(p,'pdf');const e11=await F(p,id=>window.__F.EA(id),L[11].id);
  ok('F3d Missão executada: as páginas entram na aula complementar só agora, sem concluir nada automaticamente',r.tipo==='pdf'&&e11.lidas===10&&!e11.tc,J({r:r.x&&r.x.aid,l:e11.lidas}));await p.ctx.close()});

 /* ===== F5: preservação de conteúdo com boa retenção ===== */
 await run('F5',async()=>{await base();const A=au(DCn,0);await historico(AS,D1,[LPn,DCn,DPn,'Direito Administrativo']);await teo(A,addD(D1,-12),[1,A.pg||40],60,{tc:true});await qst(A,addD(D1,-10),15,14);await qst(A,addD(D1,-9),15,13);
  const p=await abreDia(b,D1);await painel(p);const dg=await F(p,m=>window.__F.diag5(m),DCn),rc=await F(p,m=>window.__F.recom(m),DCn),fila=await F(p,()=>window.__F.fila()),aj=await F(p,()=>window.__F.aj());
  ok('F5 Boa retenção (27/30): sem reforço, fora da fila, sem ganho de tempo por dificuldade; a aula continua com as revisões do calendário',!rc.some(x=>x.t==='ref')&&!fila.some(x=>x.id===A.id)&&!aj[DCn].raz.some(x=>/dificuldade/.test(x))&&dg.crit===0,J({dg,raz:aj[DCn].raz}));await p.ctx.close()});

 /* ===== F6 + F7 + F12: simulados (por matéria influencia; global não; apagar recalcula) ===== */
 await run('F6',async()=>{await base();await historico(AS,D1,[LPn,DCn,DPn,'Direito Administrativo']);const p=await abreDia(b,D1);
  await novoSim(p,{d:addD(D1,-8),nome:'Simulado A',t:60,a:36,det:true,tp:'simulado',e:20,b:4,mat:[[DPn,20,9]]});await novoSim(p,{d:addD(D1,-1),nome:'Simulado B',t:60,a:35,det:true,tp:'simulado',mat:[[DPn,20,8]]});
  const S=await list('/users/aluno/simulados');const sA=S.find(x=>x.nome==='Simulado A');
  ok('F6a Simulado detalhado gravado com tipo, erros, brancos e resultado por matéria (sem dividir o global)',sA&&sA.tipo==='simulado'&&sA.erros===20&&sA.brancos===4&&J(sA.mat)===J([{m:DPn,q:20,ac:9}])&&!S.some(x=>(x.mat||[]).some(y=>y.m!==DPn)),J(sA));
  await painel(p);const sc=await F(p,m=>window.__F.simc(m),DPn),aj=await F(p,()=>window.__F.aj());
  ok('F6b Dois simulados com 40 questões de Direito Penal (42,5%) em 2 datas: sinal "dificuldade em simulados" no ajuste, dentro de +15%',sc==='42,5% em 40 questões'&&aj[DPn].raz.some(x=>/simulados: 42,5% em 40/.test(x))&&aj[DPn].f<=1.15+1e-9,J({sc,aj:aj[DPn]}));
  await novoSim(p,{d:D1,nome:'Global',t:60,a:42});const G=(await list('/users/aluno/simulados')).find(x=>x.nome==='Global');const sc2=await F(p,ms=>ms.map(m=>window.__F.simc(m)).filter(Boolean).length,[LPn,DCn,DPn,'Direito Administrativo','Direito Processual Penal','Direito Penal Militar','Direito Processual Penal Militar','Legislação da PMDF','Inglês','Atualidades','Criminologia','Matemática e Raciocínio Lógico','Legislação Extravagante','Realidade de Goiás']);
  await H.go(p,'desempenho-simulados');await sleep(500);const tx=await p.evaluate(()=>document.body.innerText);
  ok('F7a Resultado global (42/60): gravado sem matérias, aproveitamento 70%, nenhuma matéria ganha sinal por ele',G&&!G.mat&&!G.areas&&sc2===1&&/70%/.test(tx),J(G));
  await novoSim(p,{d:D1,nome:'PMDF 2018',t:60,a:40,det:true,tp:'prova',ab:22,ae:18});await H.go(p,'desempenho-simulados');await sleep(500);const tx2=await p.evaluate(()=>document.body.innerText);
  ok('F7b Prova anterior com acertos por área: pontuação pela regra de 2018 rotulada como referência histórica, sem penalização; sem área, nenhuma nota',/critério do edital de 2018 \(referência histórica, sem penalização\): 40 pontos/.test(tx2)&&(tx2.match(/critério do edital de 2018/g)||[]).length===1,tx2.match(/prova anterior[^\n]*/)?.[0]);
  /* F12: apagar o simulado B recalcula (sobram 20 questões: sem sinal) */
  await H.go(p,'desempenho-simulados');await sleep(500);const idB=(await list('/users/aluno/simulados')).find(x=>x.nome==='Simulado B').id;await p.click(`[data-a=del-s][data-id="${idB}"]`);await confirma(p);
  await painel(p);const sc3=await F(p,m=>window.__F.simc(m),DPn),aj3=await F(p,()=>window.__F.aj());
  ok('F12a Exclusão pela interface: simulado apagado, sinal de simulado some e o ajuste volta a não citar simulados',!(await list('/users/aluno/simulados')).some(x=>x.id===idB)&&sc3===null&&!aj3[DPn].raz.some(x=>/simulados/.test(x)),J({sc3,raz:aj3[DPn].raz}));
  ok('F6c Sem erros na página',!p.errs.length,J(p.errs));await p.ctx.close()});

 /* ===== F8: recomendação de fase, "Agora não", confirmação ===== */
 await run('F8',async()=>{await base();const c=await cfgDoc();await setDoc('/users/aluno',{...c,fase:0,inicio:addD(D1,-25)});const ms=[LPn,DCn,DPn];let k=0;
  for(let d=24;d>=1;d--){if(d%5===0)continue;const m=ms[k%3];const a=au(m,0);const n=Math.floor(k/3);await teo(a,addD(D1,-d),[1+n*3,3+n*3],20);k++}
  let p=await abreDia(b,D1);await painel(p);let f=await f5(p);let tx=await estrTxt(p);
  ok('F8a Fase 0 com 19 dias de estudo nos últimos 7 dias de critério: recomendação de Fase 1 com motivos e botões',f.fase.rec===1&&/Recomendação: passar para a Fase 1/.test(tx)&&await p.$('[data-a=fase-ok]')&&await p.$('[data-a=fase-adia]'),J(f.fase));
  const cic0=J((await cfgDoc()).ciclo),pos0=(await cfgDoc()).pos;
  await p.click('[data-a=fase-adia]');await sleep(1500);const c1=await cfgDoc();await painel(p);tx=await estrTxt(p);
  ok('F8b "Agora não": grava o adiamento, some a recomendação, fase e ciclo intactos',c1.faseAdia===D1&&c1.fase===0&&J(c1.ciclo)===cic0&&!/Recomendação: passar/.test(tx),J({faseAdia:c1.faseAdia,fase:c1.fase}));
  await p.ctx.close();const D2=addD(D1,15);for(let d=14;d>=1;d--)await teo(au(LPn,1),addD(D2,-d),[1+(14-d)*2,2+(14-d)*2],15);
  p=await abreDia(b,D2);await painel(p);f=await f5(p);
  ok('F8c Depois de 15 dias, com o critério mantido, a recomendação volta',f.fase.rec===1,J(f.fase));
  await p.click('[data-a=fase-ok]');await confirma(p);const c2=await cfgDoc();await painel(p);tx=await estrTxt(p);
  ok('F8d Confirmação: fase 1 gravada com a data, sem mudar ciclo, posição ou registros; cartão mostra a nova fase e nenhuma recomendação nova',c2.fase===1&&c2.faseDesde===D2&&J(c2.ciclo)===cic0&&c2.pos===pos0&&/Fase 1 – Base/.test(tx)&&!/Recomendação: passar/.test(tx),J({fase:c2.fase,faseDesde:c2.faseDesde}));
  await p.ctx.close()});

 /* ===== F9 + F10 + F12b: data da prova muda a estratégia; tempo insuficiente; edição recalcula ===== */
 await run('F9',async()=>{await base();for(const[i,m]of[[0,LPn],[1,DCn],[2,DPn]].entries()){const a=au(m[1],0);await teo(a,addD(D1,-3+i),[1,20],40)}
  let p=await abreDia(b,D1);await painel(p);let v=(await f5(p)).viab;let tx=await estrTxt(p);
  ok('F9a Sem data: o cartão diz quantas semanas a teoria leva no ritmo atual (faixa), sem veredito',v.dias===null&&v.status===null&&v.semanas&&/Sem data de prova/.test(tx),J({sem:v.semanas,st:v.status}));
  await salvaAjustes(p,async()=>{await p.fill('#c-p',addD(D1,700))});await painel(p);v=(await f5(p)).viab;tx=await estrTxt(p);
  ok('F9b Prova em 700 dias (gravada pela tela de ajustes): estimativa com prazo, faixa, revisões e atividades da fase',(await cfgDoc()).prova===addD(D1,700)&&v.dias===700&&v.status&&/Prova em 700 dias/.test(tx)&&/revisões \(nível 40%\)/.test(tx),J({st:v.status,need:v.need,disp:v.disp}));
  await salvaAjustes(p,async()=>{await p.fill('#c-p',addD(D1,45))});await painel(p);v=(await f5(p)).viab;tx=await estrTxt(p);
  const comp=await F(p,()=>window.__F.all().filter(id=>window.__F.corr(id)==='comp'));const ciclo=(await cfgDoc()).ciclo.map(x=>x.m);
  const compCiclo=[];for(const id of comp){const i=await F(p,id=>window.__F.info(id),id);if(ciclo.includes(i.m))compCiclo.push(id)}
  ok('F10 Prova em 45 dias: "Tende a não caber", lista o que fica de fora pela prioridade (complementares entre os últimos), nada concluído',v.status==='nao'&&/Tende a não caber/.test(tx)&&v.falta.length>0&&compCiclo.every(id=>v.falta.includes(id))&&(await F(p,()=>window.__F.all().filter(id=>window.__F.EA(id).tc).length))===0,J({falta:v.falta.length,compCiclo}));
  ok('F12b Edição da data recalcula na hora (700 → 45 dias): veredito e tempo disponível mudam',v.dias===45,J(v.dias));await p.ctx.close()});

 /* ===== F11: sobrecarga de revisão com continuidade do edital ===== */
 await run('F11',async()=>{await base();const ms=[LPn,DCn,DPn,'Direito Administrativo','Direito Processual Penal'];
  for(let d=25;d>=3;d--)for(const m of ms){const a=au(m,(d%3));await teo(a,addD(D1,-d),[1+(25-d)*2,2+(25-d)*2],15)}
  let p,dd=D1,o;for(let k=0;k<4;k++){dd=addD(D1,k);p=await abreDia(b,dd);await painel(p);o=await F(p,()=>window.__F.orc());if(o.nv>0)break;await p.ctx.close()}const pl=await plHoje(p,dd);const v=(await f5(p)).viab,tx=await estrTxt(p),hj=await F(p,()=>window.__F.hoje());
  ok('F11 Acúmulo de revisões: orçamento sobe (nível acima de 40%), o dia ainda tem bloco do edital e o cartão mostra o nível usado na viabilidade',o.nv>0&&pl.some(x=>x.t==='bl'&&x.min>0)&&v.revPct===Math.round(o.fr*100)&&new RegExp('nível '+v.revPct+'%').test(tx)&&hj>0,J({orc:o,plano:pl,revPct:v.revPct,hoje:hj}));await p.ctx.close()});

 /* ===== F13 + F14: reabertura e dois navegadores (edital oficial → fase 4) ===== */
 await run('F13',async()=>{await base();await historico(AS,D1,[LPn,DCn]);const p1=await abreDia(b,D1),p2=await abreDia(b,D1);await painel(p1);await painel(p2);
  await clicaEstr(p1,'[data-a=ed5-reg]');await confirma(p1);await sleep(2500);await painel(p2);let t2=await estrTxt(p2);
  ok('F14a Dois navegadores: o registro do edital feito no primeiro aparece no segundo, com a recomendação da Fase 4',/Edital oficial registrado por você/.test(t2)&&/Recomendação: passar para a Fase 4/.test(t2),t2.slice(0,300));
  await p2.click('[data-a=fase-ok]');await confirma(p2);await sleep(2500);await painel(p1);const t1=await estrTxt(p1);const c=await cfgDoc();
  ok('F14b Confirmação no segundo navegador: fase 4 gravada e vista no primeiro; ciclo intacto',c.fase===4&&c.faseDesde===D1&&/Fase 4 – Pós-edital/.test(t1)&&!/Recomendação: passar/.test(t1)&&c.edital5&&c.edital5.oficial===true,J({fase:c.fase,ed:c.edital5}));
  const ses0=(await list('/users/aluno/sessoes')).length,cic=J(c.ciclo);await p1.ctx.close();await p2.ctx.close();
  const p3=await abreDia(b,addD(D1,1));await painel(p3);const c3=await cfgDoc();const t3=await estrTxt(p3);
  ok('F13 Reabertura no dia seguinte: fase, data da fase, edital, ciclo e registros preservados; nenhuma recomendação repetida',c3.fase===4&&c3.faseDesde===D1&&J(c3.ciclo)===cic&&(await list('/users/aluno/sessoes')).length===ses0&&/Fase 4/.test(t3)&&!/Recomendação: passar/.test(t3),J({fase:c3.fase}));
  await clicaEstr(p3,'[data-a=ed5-desf]');await confirma(p3);const c4=await cfgDoc();
  ok('F13b Desfazer o registro do edital volta a referência histórica sem mexer na fase escolhida',c4.edital5.oficial===false&&c4.fase===4,J(c4.edital5));
  ok('F13c Sem erros nas páginas',!p3.errs.length,J(p3.errs));await p3.ctx.close()});

 const fl=R.filter(x=>!x.ok);console.log(`\n${R.length-fl.length}/${R.length} aprovados`);fs.writeFileSync(process.env.OUT||'/tmp/e21/e5/val5.json',J(R,null,1));
 await b.close();srv.close();process.exit(fl.length?1:0)})().catch(e=>{console.log(e);process.exit(1)});
