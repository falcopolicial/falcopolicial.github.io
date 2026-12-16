// Etapa 4: VALIDAÇÃO DIRIGIDA PELA INTERFACE (15 fluxos), app de teste + emulador, aluno e dados fictícios.
// Estado inicial semeado no emulador; toda AÇÃO é feita por botões e formulários reais. Depois de cada fluxo confere:
// dado gravado, escopo, id da revisão, próxima data, tempo, saldo do dia e da semana, histórico, evidência de retenção e missão.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,submit}=H;const fs=require('fs');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const LP='Língua Portuguesa',DC='Direito Constitucional',DPM='Direito Penal Militar',DP='Direito Penal',DA='Direito Administrativo';
const D0='2027-01-31',D1='2027-02-01',D2='2027-02-02',D3='2027-02-03';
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
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,600)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,330):''))};
const revs=(p,id)=>F(p,id=>window.__F.revs(id),id);const pend=async(p,id)=>(await revs(p,id)).filter(r=>!r.done&&!r.susp);
const grupos=p=>F(p,()=>window.__F.grupos());const hojeMin=p=>F(p,()=>window.__F.hoje3());
const sesL=async()=>list('/users/aluno/sessoes');const asD=id=>getDoc('/users/aluno/assuntos/'+id);
async function abreRev(p,aid){await H.go(p,'revisao-hoje');await sleep(500);const b=await p.$(`[data-a=rev][data-id="${aid}"]`);if(!b)return false;await b.click();await sleep(500);return dlg(p)}
async function preenche(p,o){if(o.q!=null)await p.fill('#v-q',String(o.q));if(o.ac!=null)await p.fill('#v-a',String(o.ac));if(o.min!=null)await p.fill('#v-m',String(o.min));
 if(o.ra)await p.check('#v-ra');if(o.av)await p.check(`input[name=v-av][value=${o.av}]`);if(o.pp)for(const[i,v]of Object.entries(o.pp))await p.fill(`input[name=v-pp][data-i="${i}"]`,String(v));
 if(o.unc)for(const i of o.unc)await p.uncheck(`input[name=v-u][value="${i}"]`);if(o.er)await p.check('#v-er')}
async function abrePagina(p,sel){for(const pg of ['painel','estudo-semana','desempenho-semana']){await H.go(p,pg);await sleep(500);if(await p.$(sel))return true}return false}
const sessao=(id,o)=>setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,ts:Date.parse(o.data+'T09:00:00'),material:'',q:0,ac:0,item:null,fx:{},...o});

(async()=>{const srv=await H.serve();const b=await chromium.launch();await H.seedBase();
 /* ---------- estado inicial (fictício) ---------- */
 let p=await abreDia(b,D1,true);const AS=await list('/users/aluno/assuntos');const au=(m,o)=>AS.filter(a=>a.m===m).sort((a,b)=>(a.o??1e4)-(b.o??1e4))[o];
 const A=au(LP,0),B=au(DC,0),C=au(DA,0),E=au(LP,1),G=au(DC,1),L=au(DPM,0),P=au(DP,0);
 const c0=await getDoc('/users/aluno');const posLP=(c0.ciclo||[]).findIndex(x=>x.m===LP);await setDoc('/users/aluno',{...c0,diasH:[2,2,2,2,2,2,2],pos:Math.max(0,posLP)});
 const est=(id,a,data,pg,min)=>sessao(id,{data,tipo:'estudo',m:a.m,assunto:a.nome,aid:a.id,mt:'pdf',pg,min});
 await est('b1',B,D1,[1,30],60);await est('c1',C,D1,[1,20],40);await est('e1',E,D1,[1,24],50);await est('g1',G,D0,[1,20],40);await est('g2',G,D1,[21,35],30);
 const infoL=await F(p,id=>window.__F.info(id),L.id),infoP=await F(p,id=>window.__F.info(id),P.id);
 const kL=(await F(p,g=>window.__F.lei(g),L.gran)).k.slice(0,5),kP=((await F(p,g=>window.__F.lei(g),P.gran))||{k:[]}).k.slice(0,3);
 await sessao('l1',{data:D1,tipo:'lei',m:L.m,assunto:L.nome,aid:L.id,ld:kL,min:15});if(kP.length)await sessao('p1',{data:D1,tipo:'lei',m:P.m,assunto:P.nome,aid:P.id,ld:kP,min:10});
 await sleep(2500);
 ok('F0 Condição inicial semeada: 6 aulas com estudo/leitura fictícios; lei confirmada em '+L.m+' e provisória em '+P.m,infoL.lei==='conf'&&infoP.lei==='prov'&&kL.length===5,J({L:infoL.lei,P:infoP.lei,kL,kP}));

 /* migração (matriz E): histórico antigo — revisões feitas no modelo anterior (sem v4) e revisões antigas da etapa 1 */
 {const X=au(LP,2),Y=au(LP,3);await est('x1',X,'2027-01-10',[1,30],50);
  await setDoc('/users/aluno/assuntos/'+X.id,{...X,rvd:[{s:'x1',ses:['x1'],n:1,done:'2027-01-11',sid:null},{s:'x1',ses:['x1'],n:2,done:'2027-01-17',sid:null}]});
  await setDoc('/users/aluno/assuntos/'+Y.id,{...Y,estudado:'2027-01-05',revs:[{n:1,due:'2027-01-06',done:'2027-01-06'},{n:2,due:'2027-01-12'},{n:3,due:'2027-02-04'}]});await sleep(2000);
  const d0=J([await asD(X.id),await asD(Y.id)]);const rx=await revs(p,X.id),ry=await revs(p,Y.id);await p.ctx.close();p=await abreDia(b,D1);const rx2=await revs(p,X.id);const d1=J([await asD(X.id),await asD(Y.id)]);
  ok('E1 Migração: revisões antigas continuam no histórico, o próximo vencimento antigo é mantido (R3 = estudo + 30 dias), revisões antigas da etapa 1 continuam (atrasada e futura); abrir de novo não grava nada nem muda datas',
   rx.filter(r=>r.done).length===2&&rx.filter(r=>!r.done).length===1&&rx.find(r=>!r.done).due==='2027-02-09'&&rx.find(r=>!r.done).why==='leg'&&ry.filter(r=>!r.done).map(r=>r.due).join()==='2027-01-12,2027-02-04'&&ry.some(r=>r.done)&&d0===d1&&J(rx)===J(rx2),J({x:rx.map(r=>[r.n,r.due,!!r.done,r.why]),y:ry.map(r=>[r.n,r.due,!!r.done]),iguais:d0===d1}))}
 /* 1. aquisição pelo formulário "Lançar sessão" gera revisão do trecho */
 {const m0=await hojeMin(p);await abrePagina(p,'[data-a=ss-new]');await p.click('[data-a=ss-new]');await sleep(500);await p.selectOption('#r-t','estudo');await p.selectOption('#r-m',LP);await sleep(300);
  await p.selectOption('#r-aid',A.id);await sleep(300);if(await p.$('#r-mt'))await p.selectOption('#r-mt','pdf');await sleep(200);await p.fill('#r-pi','1');await p.fill('#r-pf','40');await p.fill('#r-min','60');await submit(p);await sleep(2500);await fechaDlg(p);
  const s=(await sesL()).find(x=>x.aid===A.id&&x.tipo==='estudo');const pr=await pend(p,A.id);const m1=await hojeMin(p);
  ok('F1 Aquisição (p. 1–40, 60 min) gravada; gera a 1ª revisão do trecho para amanhã, com escopo p. 1–40 e id do trecho = sessão',!!s&&pr.length===1&&pr[0].due===D2&&J(pr[0].spg)===J([[1,40]])&&pr[0].s===s.id&&pr[0].why==='ini'&&m1-m0===60,J({ses:s&&{id:s.id,pg:s.pg,min:s.min},pend:pr,min:[m0,m1]}))}
 await p.ctx.close();

 /* ---------- dia 2 ---------- */
 p=await abreDia(b,D2);
 /* 2. no vencimento, a revisão aparece no plano do dia e na missão, com escopo, tempo e motivo */
 {const pl=await F(p,d=>(window.__F.plano().itens[d]||[]).map(x=>({t:x.t,min:x.min})),D2);const G0=await grupos(p);
  await H.go(p,'painel');await sleep(500);if(await p.$('[data-a=ms-ini]')){await p.click('[data-a=ms-ini]');await sleep(800)}const M=await F(p,()=>window.__F.ms());
  const card=await p.evaluate(()=>(document.querySelector('.mission')||{}).textContent||'');
  const temA=G0.find(g=>g.id===A.id);const etA=M&&M.et.find(x=>x.t==='rev'&&x.aid===A.id);
  ok('F2 Dia do vencimento: plano reserva tempo de revisão, a revisão de p. 1–40 aparece agrupada (com motivo) e a missão de Português a oferece com escopo e motivo',pl.some(x=>x.t==='rev'&&x.min>0)&&!!temA&&/p\. 1/.test(temA.rs[0][2])&&!!temA.why&&!!etA&&/Escopo: R1 p\. 1.{0,8}40.*Motivo:/.test(card.replace(/\s+/g,' ')),J({plano:pl,grupoA:temA,etapa:etA,card:card.replace(/\s+/g,' ').slice(0,400)}))}
 /* 3. revisão com questões e bom desempenho (Constitucional, 12 questões, 11 acertos) */
 {const m0=await hojeMin(p);const okm=await abreRev(p,B.id);await preenche(p,{q:12,ac:11,min:15,ra:1});await submit(p);await sleep(2000);await fechaDlg(p);
  const d=await asD(B.id);const rv=(d.rvd||[]).filter(r=>r.v===4);const pr=await pend(p,B.id);const h=(await revs(p,B.id)).filter(r=>r.done);const s=(await sesL()).find(x=>x.tipo==='revisao'&&x.aid===B.id);const m1=await hojeMin(p);
  ok('F3 Revisão com 12 questões (92%): contato gravado (rvd v4 com escopo p. 1–30 e id da sessão), próxima em 7 dias (ampliada), histórico com retenção objetiva, tempo do dia +15',okm&&rv.length===1&&rv[0].s==='b1'&&rv[0].sid===s.id&&J(rv[0].pg)===J([{de:1,ate:30}])&&pr.length===1&&pr[0].due===addD(D2,7)&&pr[0].I===7&&pr[0].why==='cresce'&&h.length===1&&h[0].ret&&h[0].ret.tipo==='obj'&&h[0].ret.p===92&&m1-m0===15,J({rvd:rv,pend:pr,hist:h,ses:s&&{q:s.q,ac:s.ac,min:s.min},min:[m0,m1]}))}
 /* 4 + 10. revisão com dificuldade (sem questões) e registro contextual de erro a partir dela */
 let erroId=null;{await abreRev(p,C.id);await preenche(p,{av:'dif',min:12,er:1});await submit(p);await sleep(1500);
  const abriu=await dlg(p);const vals=abriu?await p.evaluate(()=>({m:document.querySelector('#e-m').value,a:document.querySelector('#e-a').value,f:document.querySelector('#e-f').value})):null;
  if(abriu){await p.fill('#e-r','Prazo do recurso administrativo: 10 dias, salvo lei específica');await p.selectOption('#e-c','C');await submit(p);await sleep(1800)}await fechaDlg(p);
  const pr=await pend(p,C.id);const s=(await sesL()).find(x=>x.tipo==='revisao'&&x.aid===C.id);
  ok('F4 Revisão com "Tive dificuldade": percepção gravada (sem nota), próxima antecipada para amanhã com motivo de dificuldade',!!s&&s.av==='dif'&&!s.fin&&pr.length===1&&pr[0].due===D3&&pr[0].I===1&&pr[0].why==='reduz'&&pr[0].ret.tipo==='perc'&&pr[0].ret.p==null,J({ses:s&&{av:s.av,q:s.q,min:s.min},pend:pr}));
  const er=(await list('/users/aluno/erros'));const e=er.find(x=>x.aid===C.id);erroId=e&&e.id;
  ok('F10 Erro registrado a partir da revisão: matéria, aula, data, sessão de origem e fonte preenchidas; causa e regra escritas pelo aluno',abriu&&vals.m===C.m&&vals.a===C.nome&&/Revisão de/.test(vals.f)&&!!e&&e.sid===s.id&&e.v===4&&e.data===D2&&e.cod==='C'&&e.acertos===0,J({form:vals,erro:e}))}
 /* 5. revisão parcial: Português p. 1–40, parou na p. 25 */
 {await abreRev(p,A.id);await preenche(p,{q:10,ac:9,min:14,ra:1,pp:{0:25}});await submit(p);await sleep(2000);await fechaDlg(p);
  const pr=(await pend(p,A.id)).sort((x,y)=>x.due.localeCompare(y.due));const d=await asD(A.id);const rv=(d.rvd||[]).filter(r=>r.v===4);const G1=await grupos(p);
  ok('F5 Revisão parcial (parou na p. 25): só p. 1–25 marcadas como revisadas; p. 26–40 continuam pendentes com o vencimento original (hoje), com id próprio',rv.length===1&&J(rv[0].pg)===J([{de:1,ate:25}])&&pr.length===2&&J(pr[0].spg)===J([[26,40]])&&pr[0].due===D2&&/~/.test(pr[0].s)&&J(pr[1].spg)===J([[1,25]])&&pr[1].due===addD(D2,7)&&G1.some(g=>g.id===A.id&&/26/.test(g.rs[0][2])),J({rvd:rv,pend:pr.map(r=>[r.s,r.spg,r.due])}))}
 /* 6. recuperação ativa sem questões, "Recordei bem" */
 {await abreRev(p,E.id);await preenche(p,{ra:1,av:'bem',min:10});await submit(p);await sleep(2000);await fechaDlg(p);const pr=await pend(p,E.id);const h=(await revs(p,E.id)).filter(r=>r.done);
  ok('F6 Recuperação ativa sem questões ("Recordei bem"): retenção registrada como percepção, crescimento moderado (3 dias), sem nota inventada',pr.length===1&&pr[0].I===3&&pr[0].due===addD(D2,3)&&h[0].ret.tipo==='perc'&&h[0].ret.p==null,J({pend:pr,hist:h}))}
 /* 7. revisão agrupada: Constitucional aula 2, dois trechos (31/01 e 01/02) feitos numa só atividade */
 {const g0=(await grupos(p)).find(g=>g.id===G.id);const m0=await hojeMin(p);await abreRev(p,G.id);const n=await p.$$eval('#dlg input[name=v-u]',L=>L.length);await preenche(p,{q:10,ac:7,min:20});await submit(p);await sleep(2000);await fechaDlg(p);
  const d=await asD(G.id);const rv=(d.rvd||[]).filter(r=>r.v===4);const S=(await sesL()).filter(x=>x.tipo==='revisao'&&x.aid===G.id);const pr=await pend(p,G.id);const m1=await hojeMin(p);
  ok('F7 Revisão agrupada: os dois trechos aparecem juntos com um único tempo estimado; uma sessão de 20 min registra dois contatos (ids preservados), sem duplicar tempo',!!g0&&g0.rs.length===2&&n===2&&S.length===1&&rv.length===2&&rv.every(r=>r.sid===S[0].id)&&J(rv.map(r=>r.s).sort())===J(['g1','g2'])&&m1-m0===20&&pr.every(r=>r.I===3),J({grupo:g0,rvd:rv,ses:S.map(s=>({id:s.id,min:s.min})),pend:pr.map(r=>[r.s,r.due,r.I]),min:[m0,m1]}))}
 /* 8. lei seca: 5 dispositivos confirmados lidos ontem; revisa 4 e deixa 1 pendente */
 {const g0=(await grupos(p)).find(g=>g.id===L.id);await abreRev(p,L.id);const n=await p.$$eval('#dlg input[name=v-u]',L=>L.length);await preenche(p,{ra:1,av:'parc',min:8,unc:[4]});await submit(p);await sleep(2000);await fechaDlg(p);
  const d=await asD(L.id);const rv=(d.rvd||[]).filter(r=>r.v===4);const pr=await pend(p,L.id);
  ok('F8 Lei confirmada: revisão por dispositivo (5 unidades "L:"), 4 revisados com registro rastreável e 1 continua pendente; a lei inteira não é imposta',!!g0&&g0.rs.length===5&&n===5&&rv.length===4&&rv.every(r=>r.s.startsWith('L:'))&&pr.filter(r=>r.lei).length===5&&pr.filter(r=>r.lei&&r.due===D2).length===1&&pr.filter(r=>r.lei&&r.I===3).length===4,J({grupo:g0&&g0.rs.map(x=>x[2]),rvd:rv.map(r=>r.s),pend:pr.map(r=>[r.lei,r.due,r.I])}))}
 /* 9. lei provisória: leitura registrada não gera obrigação */
 {const lu=await F(p,()=>window.__F.lu());const G1=await grupos(p);const pr=await pend(p,P.id);
  ok('F9 Lei provisória lida não gera revisão automática (nenhuma unidade, nenhum grupo)',!lu.some(u=>kP.includes(u.k))&&!G1.some(g=>g.id===P.id)&&!pr.some(r=>r.lei),J({lu:lu.map(u=>u.k),kP}))}
 /* 11a. "Recordei" no mesmo dia do registro não conta */
 {await H.go(p,'revisao-erros');await sleep(500);await p.click(`[data-a=e-ok][data-id="${erroId}"]`);await sleep(1500);const e=await getDoc('/users/aluno/erros/'+erroId);
  ok('F11a Caderno: "Recordei" no mesmo dia do registro fica no histórico e não conta',e&&e.acertos===0&&!e.arq&&(e.rec||[]).length===1,J(e))}
 /* 2b. missão atualizada depois das revisões */
 {const M=await F(p,()=>window.__F.ms());const G1=await grupos(p);ok('F2b Depois das revisões, a lista do dia mostra só o que falta (resto da p. 26–40 e o dispositivo pendente)',G1.every(g=>[A.id,L.id].includes(g.id)),J(G1.map(g=>[g.id,g.rs.map(r=>r[2])])))}
 if(p.errs.length)ok('Dia 2 sem erros de JavaScript',false,p.errs.join(' ; '));else ok('Dia 2 sem erros de JavaScript',true);await p.ctx.close();

 /* ---------- dia 3 ---------- */
 p=await abreDia(b,D3);
 /* 11b. recuperação válida em dia distinto */
 {await H.go(p,'revisao-erros');await sleep(500);await p.click(`[data-a=e-ok][data-id="${erroId}"]`);await sleep(1500);const e=await getDoc('/users/aluno/erros/'+erroId);const st=(await F(p,()=>window.__F.errs())).find(x=>x.id===erroId).st;
  ok('F11b Recuperação no dia seguinte conta (1/3) e a próxima vai para 7 dias',e.acertos===1&&st.due===addD(D3,7),J({e,st}))}
 /* 12. registro extra: fixação de Português (20 questões, 18 acertos) pelo "Lançar sessão", fora do plano */
 {const m0=await hojeMin(p);await abrePagina(p,'[data-a=ss-new]');await p.click('[data-a=ss-new]');await sleep(500);await p.selectOption('#r-t','questoes');await p.selectOption('#r-m',LP);await sleep(300);await p.selectOption('#r-aid',A.id);await sleep(300);
  await p.fill('#r-q','20');await p.fill('#r-ac','18');await p.fill('#r-min','30');await submit(p);await sleep(2500);await fechaDlg(p);
  const s=(await sesL()).find(x=>x.aid===A.id&&x.tipo==='questoes'&&x.data===D3);const h=(await revs(p,A.id)).filter(r=>r.done);const pr=await pend(p,A.id);const m1=await hojeMin(p);
  const fx=h.find(r=>r.k==='fix');
  ok('F12 Extra (fixação com 20 questões, um dia depois do vencimento do resto p. 26–40): conta como contato desse trecho (relação pela sessão), sem criar revisão nova; tempo do dia +30',!!s&&!!fx&&fx.sid===s.id&&fx.esc==='p. 26–40'&&pr.every(r=>r.due>D3)&&m1-m0===30,J({ses:s&&{id:s.id,fin:s.fin},fix:fx,pend:pr.map(r=>[r.s,r.due,r.I])}))}
 /* 13. correção e exclusão pelo histórico */
 {const sG=(await sesL()).find(x=>x.tipo==='revisao'&&x.aid===G.id);if(!await abrePagina(p,`[data-a=ss-ed][data-id="${sG.id}"]`)){}
  const pr0=await pend(p,G.id);const bt=await p.$(`[data-a=ss-ed][data-id="${sG.id}"]`);if(bt){await bt.click();await sleep(500);await p.fill('#r-ac','9');await submit(p);await sleep(2500);await fechaDlg(p)}
  const pr=await pend(p,G.id);/* correções finais: revisão agrupada (2 trechos) mede o conjunto, não cada trecho: 9/10 vira sinal favorável (b), sem o salto objetivo 3 → 7 */
  ok('F13a Corrigir a revisão agrupada (7 → 9 acertos de 10) recalcula a evidência dos dois trechos (intermediário → favorável do conjunto); como é evidência de grupo, o intervalo fica em 3 dias, contado do contato real (alterado nas correções finais: antes ia a 7)',!!bt&&pr.length===2&&pr0.every(r=>r.cls==='m')&&pr.every(r=>r.cls==='b'&&r.I===3&&r.due===addD(D2,3)),J({antes:pr0.map(r=>[r.s,r.due,r.I,r.cls]),depois:pr.map(r=>[r.s,r.due,r.I,r.cls])}));
  const sB=(await sesL()).find(x=>x.tipo==='revisao'&&x.aid===B.id);await abrePagina(p,`[data-a=ss-del][data-id="${sB.id}"]`);const bd=await p.$(`[data-a=ss-del][data-id="${sB.id}"]`);let efe='';
  if(bd){await bd.click();await sleep(500);efe=await p.$eval('#dlg',e=>e.textContent.replace(/\s+/g,' '));await submit(p);await sleep(2500);await fechaDlg(p)}
  const dB=await asD(B.id);const prB=await pend(p,B.id);
  ok('F13b Apagar a sessão de revisão: o aviso explica, o contato sai e a revisão volta a ficar pendente com o vencimento original (sem conclusão falsa)',!!bd&&/volta a ficar pendente/.test(efe)&&!(dB.rvd||[]).some(r=>r.sid===sB.id)&&prB.length===1&&prB[0].due===D2,J({efe:efe.slice(0,200),pend:prB}));
  const bdE=await abrePagina(p,`[data-a=ss-del][data-id="e1"]`)?await p.$(`[data-a=ss-del][data-id="e1"]`):null;if(bdE){await bdE.click();await sleep(500);await submit(p);await sleep(2500);await fechaDlg(p)}
  const rE=await revs(p,E.id);ok('F13c Apagar a sessão de estudo de origem: a revisão feita continua no histórico (origem apagada), sem pendência nova',!!bdE&&rE.filter(r=>!r.done).length===0&&rE.some(r=>r.done&&r.orf),J(rE))}
 /* 14. mudança de disponibilidade pela tela de Ajustes */
 {const G0=await grupos(p);await H.go(p,'ajustes');await sleep(600);for(let i=0;i<7;i++)await p.fill('#c-d'+i,'1');await p.click('[data-a=save-c]');await sleep(1500);await fechaDlg(p);await H.go(p,'painel');await sleep(2500);
  const capd=await F(p,()=>window.__F.capd());const pl=await F(p,d=>(window.__F.plano().itens[d]||[]).filter(x=>!x.mov&&!(x.t==='taf'&&x.sep)).map(x=>({t:x.t,min:x.min,ok:!!x.ok,feito:x.t==='bl'?(window.__F.feito(x.id)||0):0})),D3);const G1=await grupos(p);const re=await hojeMin(p);
  const sal=pl.filter(x=>!x.ok).reduce((s,x)=>s+Math.max(0,x.min-x.feito),0);const am=await F(p,d=>(window.__F.plano().itens[d]||[]).map(x=>({t:x.t,min:x.min})),addD(D3,1));
  ok('F14 Disponibilidade reduzida a 1 h/dia pela tela: saldo de hoje dentro do que resta (bloco em andamento preservado), revisões pendentes preservadas e planejadas no dia seguinte',capd.every(x=>x===60)&&sal<=Math.max(0,60-re)+5&&J(G0.map(g=>g.id).sort())===J(G1.map(g=>g.id).sort())&&am.some(x=>x.t==='rev'&&x.min>0)&&am.reduce((s,x)=>s+x.min,0)<=60,J({capd,hoje:pl,saldo:sal,realizado:re,amanha:am,grupos:G1.map(g=>g.id)}))}
 /* 15. reabrir e sincronizar: dois aparelhos; clique duplo */
 {const q=await abreDia(b,D3);const g0=(await grupos(q)).find(g=>g.id===C.id);await abreRev(p,C.id);await preenche(p,{q:10,ac:8,min:10,ra:1});
  await Promise.all([p.click('#dlg button[type=submit]').catch(()=>{}),p.click('#dlg button[type=submit]').catch(()=>{})]);await sleep(2500);await fechaDlg(p);
  const ok2=await waitFor(async()=>!(await grupos(q)).some(g=>g.id===C.id),15000);const prQ=await pend(q,C.id),prP=await pend(p,C.id);
  const S=(await sesL()).filter(x=>x.tipo==='revisao'&&x.aid===C.id&&x.data===D3);const d=await asD(C.id);
  await q.ctx.close();const r=await abreDia(b,D3);const prR=await pend(r,C.id);
  ok('F15 Dois aparelhos: revisão feita no 1º some do 2º sem recarregar, a próxima data é a mesma nos dois e ao reabrir; clique duplo não duplica sessão nem contato',!!g0&&!!ok2&&S.length===1&&(d.rvd||[]).filter(x=>x.done===D3).length===1&&J(prQ)===J(prP)&&J(prR)===J(prP)&&prP[0].due===addD(D3,7),J({sess:S.length,rvd:(d.rvd||[]).map(x=>[x.done,x.sid]),p:prP,q:prQ,r:prR}));
  if(r.errs.length)ok('Aparelho 2 sem erros de JavaScript',false,r.errs.join(' ; '));await r.ctx.close()}
 if(p.errs.length)ok('Dia 3 sem erros de JavaScript',false,p.errs.join(' ; '));else ok('Dia 3 sem erros de JavaScript',true);await p.ctx.close();

 /* 11c. recuperações seguintes em dias distintos com intervalos crescentes, arquivamento e reativação */
 {const clk=async(dt,sel)=>{const q=await abreDia(b,dt);await H.go(q,'revisao-erros');await sleep(500);if(sel==='e-no-arq'){await q.click('[data-a=e-arq]');await sleep(400);sel='e-no'}const bt=await q.$(`[data-a=${sel}][data-id="${erroId}"]`);if(bt){await bt.click();await sleep(1500)}const e=await getDoc('/users/aluno/erros/'+erroId);await q.ctx.close();return{e,bt:!!bt}};
  const d10=addD(D3,7),d40=addD(d10,30);const r1=await clk(d10,'e-ok');const r2=await clk(d40,'e-ok');const r3=await clk(addD(d40,1),'e-no-arq');
  ok('F11c Recuperações válidas em 03/02, 10/02 e 12/03 (1, 7 e 30 dias): 3/3 arquiva com histórico; "Errei de novo" na arquivada reativa',r1.e.acertos===2&&r2.e.acertos===3&&r2.e.arq===true&&r3.bt&&r3.e.arq===false&&r3.e.acertos===0&&(r3.e.rec||[]).length===5,J({r1:r1.e.acertos,r2:[r2.e.acertos,r2.e.arq],r3:r3.e}))}
 await b.close();srv.close();const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);
 fs.writeFileSync('/tmp/e21/e4/val4.json',JSON.stringify(R,null,1));process.exit(f?1:0)})().catch(e=>{console.error(e);process.exit(2)});
