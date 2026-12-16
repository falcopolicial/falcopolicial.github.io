const LEG='Legislação da PMDF';const CIC=[{m:LP,h:2.5},{m:DC,h:3},{m:LEG,h:2},{m:DA,h:2.5}];const OUTD='/tmp/e21/e6/ui/';require('fs').mkdirSync(OUTD,{recursive:true});
const mkCfg=async(dt,o={})=>{const c0=await getDoc('/users/aluno');const c={...c0,diasH:[3,3,3,3,3,3,3],ciclo:CIC,pos:0,voltas:0,posTs:Date.parse(dt+'T07:00:00'),...o};delete c.plano;delete c.planoMarks;await setDoc('/users/aluno',c)};
async function reg(p,m,pi,pf,min,fim,conf,shot){await H.go(p,'painel');await sleep(900);await p.click('[data-a="reg-open"] >> nth=0');await sleep(400);await p.selectOption('#r-t','estudo');await sleep(100);await p.selectOption('#r-m',m);await sleep(200);
 const aid=await F(p,m=>window.__F.prox(m),m);await p.selectOption('#r-aid',aid);await sleep(200);await p.selectOption('#r-mt','pdf');await p.fill('#r-pi',String(pi));await p.fill('#r-pf',String(pf));await p.fill('#r-min',String(min));await p.dispatchEvent('#r-min','change');await sleep(150);
 if(fim){await p.check('#r-fim');await sleep(200);if(shot)await p.screenshot({path:OUTD+shot});if(conf&&await p.isVisible('#r-fim2'))await p.check('#r-fim2')}await submit(p);await sleep(1500);await fechaDlg(p)}
(async()=>{const srv=await H.serve();const b=await chromium.launch();const D='2026-12-16';
 await H.seedBase();let p=await abreDia(b,D,true);await p.ctx.close();await mkCfg(D);p=await abreDia(b,D);
 await reg(p,LP,1,13,3,true,false,'01-confirmacao-encerramento-antecipado.png');await reg(p,DC,1,1,3);
 await H.go(p,'estudo-semana');await sleep(1200);await p.screenshot({path:OUTD+'02-semana-revisao-automatica-e-realizado.png',fullPage:true});
 await reg(p,LP,14,20,3,true,true);await H.go(p,'estudo-semana');await sleep(1200);await p.screenshot({path:OUTD+'03-bloco-encerrado-antes.png',fullPage:true});await p.ctx.close();
 await H.seedBase();p=await abreDia(b,D,true);await p.ctx.close();await mkCfg(D,{ciclo:[[LP,2],[DC,3],[DP,3],[LP,2],[DA,3],['Direito Processual Penal',3],['Direito Penal Militar',2],['Direito Processual Penal Militar',2]].map(([m,h])=>({m,h}))});p=await abreDia(b,D);
 await painel(p);await p.evaluate(()=>document.querySelectorAll('#estr5 details').forEach(d=>d.open=true));await (await p.$('#estr5')).screenshot({path:OUTD+'04-estrategia-decide-introducao.png'});
 await clicaEstr(p,'[data-a=c6-ok]');await sleep(500);await p.screenshot({path:OUTD+'05-previa-ajuste-do-ciclo.png'});await submit(p);await sleep(1500);
 await painel(p);await clicaEstr(p,'[data-a=ed5-reg]');await confirma(p);await painel(p);await clicaEstr(p,'[data-a=fase-ok]');await sleep(500);await p.screenshot({path:OUTD+'06-previa-fase-4.png'});
 await p.ctx.close();await b.close();srv.close();console.log('fotos ok');process.exit(0)})().catch(e=>{console.log('ERRO',e);process.exit(1)});
