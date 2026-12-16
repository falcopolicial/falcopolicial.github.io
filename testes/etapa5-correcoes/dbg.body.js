const LEG='Legislação da PMDF';const CIC=[{m:LP,h:2.5},{m:DC,h:3},{m:LEG,h:2},{m:DA,h:2.5}];
const mkCfg=async(dt,o={})=>{const c0=await getDoc('/users/aluno');const c={...c0,diasH:[3,3,3,3,3,3,3],ciclo:CIC,pos:0,voltas:0,posTs:Date.parse(dt+'T07:00:00'),...o};delete c.plano;delete c.planoMarks;await setDoc('/users/aluno',c)};
const W=['2026-12-16','2026-12-17','2026-12-18','2026-12-19'];
const sem=async p=>J(await F(p,W=>W.map(d=>(window.__F.plano().itens[d]||[]).map(x=>`${x.t[0]}${x.m?x.m.slice(0,6):''}:${x.min}${x.ok?'K':''}${x.and?'A':''}${x.mov?'M':''}`).join(' ')),W));
async function reg(p,m,pi,pf,min){await H.go(p,'painel');await sleep(900);await p.click('[data-a="reg-open"] >> nth=0');await sleep(400);await p.selectOption('#r-t','estudo');await sleep(100);await p.selectOption('#r-m',m);await sleep(200);
 const aid=await F(p,m=>window.__F.prox(m),m);await p.selectOption('#r-aid',aid);await sleep(200);await p.selectOption('#r-mt','pdf');await p.fill('#r-pi',String(pi));await p.fill('#r-pf',String(pf));await p.fill('#r-min',String(min));await submit(p);await sleep(1500);await fechaDlg(p)}
async function replan(p){await H.go(p,'estudo-semana');await sleep(600);await p.click('[data-a=replan]');await sleep(300);await submit(p);await sleep(1500)}
(async()=>{const srv=await H.serve();const b=await chromium.launch();await H.seedBase();let p=await abreDia(b,'2026-12-16',true);await p.ctx.close();await mkCfg('2026-12-16');p=await abreDia(b,'2026-12-16');
 console.log('0',await sem(p));await reg(p,LP,1,13,3);console.log('LP',await sem(p));await reg(p,DC,1,1,3);console.log('DC',await sem(p));
 
 const sd=(await list('/users/aluno/sessoes')).find(s=>s.m===DC);await H.go(p,'desempenho-semana');await sleep(800);const e=await p.$(`[data-a=ss-del][data-id="${sd.id}"]`);console.log('btn del',!!e);
 if(e){await e.click();await sleep(400);console.log(await p.evaluate(()=>document.querySelector('#dlg').innerText.slice(0,300)));await submit(p);await sleep(2000)}
 await H.go(p,'estudo-semana');await sleep(1500);console.log('grupos17',J(await F(p,()=>window.__F.grupos('2026-12-17').map(g=>[g.id,g.min]))));console.log('sessões',(await list('/users/aluno/sessoes')).length,'del',await sem(p));console.log(J(p.errs));await b.close();srv.close();process.exit(0)})();
