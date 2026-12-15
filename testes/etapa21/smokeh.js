const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R='/tmp/e21/homolog';const srv=http.createServer((q,r)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.json')?'application/json':'text/html; charset=utf-8'});r.end(d)})}).listen(8791);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [nm,vp] of [['d',{width:1280,height:860}],['m',{width:390,height:800}]]){const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(nm+':'+e.message));
await p.goto('http://127.0.0.1:8791/');await p.waitForTimeout(2500);await p.click('text=Entrar com Google').catch(()=>{});await p.waitForTimeout(3500);
await p.screenshot({path:`/tmp/e21/h-${nm}-painel.png`});
const ini=await p.$('[data-a=ms-ini]');console.log(nm,'ms-ini',!!ini);if(ini){await ini.click();await p.waitForTimeout(800);await p.screenshot({path:`/tmp/e21/h-${nm}-missao.png`,fullPage:false})}
console.log(nm,'etapas',await p.$$eval('.ms-et li,.ms-et > *',e=>e.length));
const lk=await p.$('[data-a=lei-ler]');console.log(nm,'lei link',!!lk);
if(!lk){await p.evaluate(()=>{location.hash='estudo-edital'});await p.waitForTimeout(800);await p.selectOption('#fM','Direito Constitucional').catch(()=>{});await p.waitForTimeout(500)}
const l2=await p.$('[data-a=lei-ler]');if(l2){await l2.click();await p.waitForTimeout(2500);console.log(nm,'leitor',(await p.textContent('#dlg')).slice(0,300).replace(/\s+/g,' '));await p.screenshot({path:`/tmp/e21/h-${nm}-lei.png`})}
await p.close()}
console.log('erros',errs);await b.close();srv.close()})();
