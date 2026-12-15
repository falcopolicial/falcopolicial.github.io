const {chromium}=require('/opt/node22/lib/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R='/home/user/h3';const srv=http.createServer((q,r)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.json')?'application/json':'text/html; charset=utf-8'});r.end(d)})}).listen(8792);
(async()=>{const b=await chromium.launch();const errs=[];const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});
await p.goto('http://127.0.0.1:8792/');await p.waitForTimeout(2500);await p.click('text=Entrar com Google').catch(()=>{});await p.waitForTimeout(3500);
await p.screenshot({path:'/tmp/e21/h3-painel.png',fullPage:true});
console.log((await p.$eval('.mission',x=>x.textContent)).slice(0,500));
await p.evaluate(()=>{location.hash='estudo-semana'});await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/e21/h3-semana.png',fullPage:true});
console.log((await p.$eval('#view',x=>x.textContent)).slice(0,900));
console.log('erros',errs);await b.close();srv.close()})();
