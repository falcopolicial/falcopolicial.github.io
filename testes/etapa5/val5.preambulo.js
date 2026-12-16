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

