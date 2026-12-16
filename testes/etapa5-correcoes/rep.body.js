// Reprodução (itens 5–7): sessões rápidas em 16/12, com e sem "concluí o bloco", depois replanejar.
const LEG='Legislação da PMDF';
const mkCfg=async(dt)=>{const c0=await getDoc('/users/aluno');const c={...c0,diasH:[3,3,3,3,3,3,3],ciclo:[{m:LP,h:2.5},{m:DC,h:3},{m:LEG,h:2},{m:DA,h:2.5}],pos:0,voltas:0,posTs:Date.parse(dt+'T07:00:00')};delete c.plano;delete c.planoMarks;await setDoc('/users/aluno',c)};
const semana=async(p,ds)=>{const o={};for(const d of ds)o[d]=await F(p,d=>(window.__F.plano().itens[d]||[]).map(x=>`${x.t}:${x.m||''}:${x.min}${x.ok?':OK':''}${x.and?':AND':''}${x.mov?':MOV':''}`),d);return o};
async function reg(p,m,pi,pf,min,fim,conf){await p.evaluate(()=>{location.hash='painel'});await sleep(400);
 await p.evaluate(()=>window.__A?0:0);
 await sleep(900);await p.click('[data-a="reg-open"] >> nth=0');await sleep(400);
 await p.selectOption('#r-t','estudo');await sleep(100);await p.selectOption('#r-m',m);await sleep(200);
 const aid=await F(p,m=>window.__F.prox(m),m);await p.selectOption('#r-aid',aid);await sleep(200);
 await p.selectOption('#r-mt','pdf');await p.fill('#r-pi',String(pi));await p.fill('#r-pf',String(pf));await p.fill('#r-min',String(min));await p.dispatchEvent('#r-min','change');await sleep(150);
 const vis=await p.evaluate(()=>!document.querySelector('#r-fiml').hidden);if(fim&&vis){await p.check('#r-fim');await sleep(150);if(conf&&await p.isVisible('#r-fim2'))await p.check('#r-fim2')}
 await submit(p);await sleep(1500);await fechaDlg(p);return vis}
const cards=async(p,d)=>{await H.go(p,'estudo-semana');await sleep(700);return p.evaluate(()=>[...document.querySelectorAll('.pc')].slice(0,8).map(e=>e.className.replace('pc ','')+' | '+e.innerText.replace(/\n/g,' / ')))};
(async()=>{const srv=await H.serve();const b=await chromium.launch();const D='2026-12-16',D2='2026-12-17',W=[D,D2,'2026-12-18'];
 for(const [fim,conf,m1,m2,pf1] of [[true,false,3,3,13],[false,false,3,3,13],[true,true,3,3,13],[true,false,150,30,60]]){await H.seedBase();let p=await abreDia(b,D,true);await p.ctx.close();await mkCfg(D);p=await abreDia(b,D);
  console.log('\n===== cenário: concluí =',fim,'confirmado =',conf,'minutos',m1,m2);console.log('plano inicial',J(await semana(p,W)));
  const v1=await reg(p,LP,1,pf1,m1,fim,conf);console.log('LP registrada; checkbox visível:',v1,'pos=',(await cfgDoc()).pos);
  const v2=await reg(p,DC,1,1+(m2>10?4:0),m2,fim,conf);console.log('saldo/hoje',J(await hojeMin(p)));console.log('DC registrada; checkbox visível:',v2,'pos=',(await cfgDoc()).pos);
  console.log('revisões 17/12:',J(await F(p,d=>window.__F.grupos(d).map(g=>[g.id,g.min]),D2)));
  console.log('plano após sessões (sem replanejar)',J(await semana(p,W)));console.log('cards',J(await cards(p)));
  await p.click('[data-a=replan]');await sleep(300);await submit(p);await sleep(1500);
  console.log('plano após replanejar',J(await semana(p,W)),'pos=',(await cfgDoc()).pos,'parc=',await F(p,()=>window.__F.parc()));console.log('cards',J(await cards(p)));
  await p.click('[data-a=replan]');await sleep(300);await submit(p);await sleep(1500);
  console.log('após 2º replanejar',J(await semana(p,W)),'pos=',(await cfgDoc()).pos);
  console.log('erros',J(p.errs));await p.ctx.close()}
 await b.close();srv.close();process.exit(0)})().catch(e=>{console.log('ERRO',e);process.exit(1)});
