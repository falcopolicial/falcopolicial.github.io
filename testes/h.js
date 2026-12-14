// harness: servidor estático + emulador + utilidades
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const ROOT='/tmp/e1/www';
function serve(port=5055){return new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(res)});s.listen(port,()=>r(s))})}
const EMU='http://127.0.0.1:8080';const PROJ='demo-falco';
async function emu(method,p,body){const r=await fetch(EMU+'/v1/projects/'+PROJ+'/databases/(default)/documents'+p,{method,headers:{'Authorization':'Bearer owner','content-type':'application/json'},body:body?JSON.stringify(body):undefined});const t=await r.text();try{return JSON.parse(t)}catch(e){return t}}
const enc=v=>v===null?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,enc(x)]))}};
const dec=v=>'nullValue'in v?null:'booleanValue'in v?v.booleanValue:'integerValue'in v?+v.integerValue:'doubleValue'in v?v.doubleValue:'stringValue'in v?v.stringValue:'arrayValue'in v?(v.arrayValue.values||[]).map(dec):'mapValue'in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,dec(x)])):v;
async function setDoc(p,o){return emu('PATCH',p,{fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,enc(v)]))})}
async function getDoc(p){const r=await emu('GET',p);if(!r||!r.fields)return null;return dec({mapValue:{fields:r.fields}})}
async function delDoc(p){return emu('DELETE',p)}
async function list(p){const r=await emu('GET',p+'?pageSize=1000');return (r.documents||[]).map(d=>({id:d.name.split('/').pop(),...dec({mapValue:{fields:d.fields||{}}})}))}
async function wipe(){await fetch(EMU+'/emulator/v1/projects/'+PROJ+'/databases/(default)/documents',{method:'DELETE'})}
async function seedBase(){await wipe();await setDoc('/admin/dono',{uid:'dono',email:'dono@teste.com'});await setDoc('/acesso/aluno@teste.com',{ok:true,nome:'Aluno Teste',desde:'2026-12-01'})}
const ALUNO={uid:'aluno',email:'aluno@teste.com',displayName:'Aluno Teste'};
async function browser(){return chromium.launch()}
async function device(b,user=ALUNO,{page='index.html',time,blockEmu=false}={}){const ctx=await b.newContext({viewport:{width:1300,height:950}});
 const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/firestore|Firestore|net::|WebChannel|Failed to load/.test(m.text()))p.errs.push('console: '+m.text().slice(0,200))});
 p.on('dialog',d=>d.dismiss());p.on('download',async d=>{p.dl=p.dl||[];try{p.dl.push({name:d.suggestedFilename(),text:fs.readFileSync(await d.path(),'utf8')})}catch(e){}});
 await ctx.addInitScript(([u])=>{window.__U=u;try{sessionStorage.setItem('falco_intro','1')}catch(e){}},[user]);
 if(blockEmu)await ctx.route('http://127.0.0.1:8080/**',r=>r.abort());
 await p.goto('http://127.0.0.1:5055/'+page);p.ctx=ctx;return p}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms=15000,step=200){const t=Date.now();while(Date.now()-t<ms){try{const v=await fn();if(v)return v}catch(e){}await sleep(step)}return null}
async function ready(p){return waitFor(()=>p.evaluate(()=>/Tudo salvo|Sincronizado/.test(document.querySelector('#sync')?.textContent||'')),20000)}
const go=async(p,h)=>{await p.evaluate(h=>location.hash=h,h);await sleep(250)};
async function submit(p){await p.click('#dlg button[type=submit]');await sleep(400)}
async function onboard(p){await p.waitForSelector('[data-a=ob]',{timeout:20000});await p.click('[data-a=ob]');await waitFor(()=>getDoc('/users/aluno'));await go(p,'estudo-edital');await p.click('[data-a=imp-g]');await sleep(200);await submit(p);await waitFor(async()=>(await list('/users/aluno/assuntos')).length===111,30000);await go(p,'painel');await sleep(500)}
module.exports={serve,emu,setDoc,getDoc,delDoc,list,wipe,seedBase,ALUNO,browser,device,sleep,waitFor,ready,go,submit,onboard};
