// Etapa 3 (encerramento): TESTES INTEGRADOS DIRECIONADOS às duas verificações pendentes, pela interface do app de teste
// (emulador, aluno e dados fictícios). A: fixação intermediária do trecho. B: lei seca confirmada. C: lei provisória não imposta.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,submit}=H;const fs=require('fs');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const D0='2027-01-04';const pad=n=>String(n).padStart(2,'0');
const addD=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const wd=s=>(new Date(s+'T12:00:00Z').getUTCDay()+6)%7;
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const LP='Língua Portuguesa',DC='Direito Constitucional',DP='Direito Penal';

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


const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,400)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,330):''))};
const DIA='2027-02-02',ONTEM='2027-02-01';
const saldoHoje=(p,dt)=>F(p,dt=>{const F=window.__F,L=(F.plano().itens[dt]||[]).filter(x=>!x.mov&&!x.ok&&!(x.t==='taf'&&x.sep));return L.reduce((s,x)=>s+Math.max(0,(+x.min||0)-(x.t==='bl'?(F.feito(x.id)||0):0)),0)},dt);
const sesHoje=async()=>(await list('/users/aluno/sessoes')).filter(s=>s.data===DIA);
const txt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
async function prepara(b,m,ordem,pg,pos){await H.seedBase();let p=await abreDia(b,ONTEM,true);
 const A=(await list('/users/aluno/assuntos')).filter(a=>a.m===m).sort((a,b)=>(a.o??1e4)-(b.o??1e4))[ordem];
 const c=await getDoc('/users/aluno');await setDoc('/users/aluno',{...c,diasH:[2,2,2,2,2,0,0],pos});
 await setDoc('/users/aluno/assuntos/'+A.id,{...A,qBase:0,acBase:0});
 /* condição inicial fictícia: ontem o aluno leu as páginas 1 a pg desta aula (registro de estudo, sem questões) */
 await setDoc('/users/aluno/sessoes/ini1',{id:'ini1',v:2,x:3,data:ONTEM,ts:Date.parse(ONTEM+'T09:00:00'),tipo:'estudo',m,assunto:A.nome,aid:A.id,material:'',mt:'pdf',pg:[1,pg],min:Math.round(pg*2),q:0,ac:0,item:null,fx:{}});
 await p.ctx.close();p=await abreDia(b,DIA,false);await sleep(1500);return{p,A}}
async function etapa(p,re){const M=await F(p,()=>window.__F.ms());const k=M.et.findIndex(x=>x.st==='pend'&&re.test(x.why||'')||x.st==='pend'&&re.test(x.t));return{M,k,x:M.et[k]}}
(async()=>{const srv=await H.serve();const b=await chromium.launch();
/* ===================== A. FIXAÇÃO INTERMEDIÁRIA ===================== */
{const LP='Língua Portuguesa';const {p,A}=await prepara(b,LP,0,50,0);
 const e0=await F(p,id=>window.__F.EA(id),A.id);const info=await F(p,id=>window.__F.info(id),A.id);
 ok('A0 Condição inicial: aula longa ('+e0.efT+' p.) com caderno no TEC, 50 p. estudadas ontem, teoria não concluída',e0.efT>=100&&e0.lidas===50&&!e0.tc&&!!(info.tec&&info.tec[0]),JSON.stringify({aula:A.nome,efT:e0.efT,lidas:e0.lidas,cont:e0.cont,tec:info.tec}));
 await H.go(p,'painel');await sleep(500);await p.click('[data-a=ms-ini]');await sleep(700);let M=await F(p,()=>window.__F.ms());
 const roteiro=M.et.map(x=>x.t+':'+(x.why||'').slice(0,28)+':'+x.est+':'+x.papel);
 const kP=M.et.findIndex(x=>x.t==='pdf'),kF=M.et.findIndex(x=>/Fixação do trecho/.test(x.why||''));
 ok('A1 Missão aberta: continuidade da leitura (a partir da p. 51) e recomendação de fixação do trecho já estudado',kP>=0&&kF>kP&&M.et[kF].papel!=='opcional',roteiro.join(' | '));
 const li=await p.$$eval('.ms-et li',(L,k)=>L[k]?{t:L[k].textContent.replace(/\s+/g,' '),hrefs:[...L[k].querySelectorAll('a')].map(a=>a.href)}:null,kF);
 ok('A2 A etapa de fixação mostra o caderno correspondente da aula no TEC',li&&li.hrefs.some(h=>h.includes('tecconcursos.com.br/questoes/cadernos/'+info.tec[0])),JSON.stringify(li).slice(0,300));
 const s0=await saldoHoje(p,DIA);
 /* leitura: começar, concluir, registrar até a p. 80 em 60 min */
 await p.click(`[data-a=ms-go][data-i="${kP}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${kP}"]`);await sleep(400);
 await p.fill('#g-pf','80');await p.fill('#g-min','60');await submit(p);await sleep(1500);await fechaDlg(p);
 const e1=await F(p,id=>window.__F.EA(id),A.id);const s1=await saldoHoje(p,DIA);
 ok('A3 Leitura registrada (p. 51 a 80, 60 min): 80 p. lidas, teoria em andamento, saldo do dia baixa 60 min',e1.lidas===80&&!e1.tc&&s0-s1===60,JSON.stringify({lidas:e1.lidas,tc:e1.tc,saldo:s0+' → '+s1}));
 /* fixação: abre o caderno (link) e registra questões, acertos e tempo */
 await p.ctx.route(/tecconcursos\.com\.br/,r=>r.fulfill({status:200,contentType:'text/html',body:'<title>TEC (simulado no teste)</title>'}));
 const pop=p.ctx.waitForEvent('page',{timeout:4000}).catch(()=>null);const a=await p.$(`.ms-et li:nth-child(${kF+1}) a[href*="tecconcursos"]`);if(a)await a.click({modifiers:[]}).catch(()=>{});const pg=await pop;
 ok('A4 O link do caderno abre a página do caderno no TEC em nova aba (no teste, a resposta do site externo é simulada)',!!pg&&/tecconcursos\.com\.br\/questoes\/cadernos\//.test(pg.url()),pg?pg.url():'sem nova aba');if(pg)await pg.close();
 M=await F(p,()=>window.__F.ms());const kF2=M.et.findIndex(x=>/Fixação do trecho/.test(x.why||'')&&x.st==='pend');
 await p.click(`[data-a=ms-go][data-i="${kF2}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${kF2}"]`);await sleep(400);
 const form=await p.$eval('#dlg',x=>x.textContent.replace(/\s+/g,' ').slice(0,200));
 await p.fill('#g-q','15');await p.fill('#g-ac','12');await p.fill('#g-min','40');await submit(p);await sleep(1800);await fechaDlg(p);
 const S=await sesHoje();const q=S.find(s=>s.aid===A.id&&+s.q===15);
 ok('A5 Registro no banco: sessão de questões da aula, 15 questões, 12 acertos, 40 min, finalidade fixação',q&&+q.ac===12&&+q.min===40&&q.fin==='fix',q?JSON.stringify({id:q.id,tipo:q.tipo,fin:q.fin,q:q.q,ac:q.ac,min:q.min,data:q.data,item:q.item}):'não encontrada; formulário: '+form);
 const e2=await F(p,id=>window.__F.EA(id),A.id),d2=await F(p,id=>window.__F.dom(id),A.id),t2=txt(await F(p,id=>window.__F.dtxt(id),A.id)),s2=await saldoHoje(p,DIA);
 ok('A6 A fixação NÃO conclui a teoria (80 de '+e2.efT+' p., teoria em andamento)',!e2.tc&&e2.lidas===80,JSON.stringify({lidas:e2.lidas,tc:e2.tc,st:e2.st}));
 ok('A7 A fixação NÃO consolida a aula inteira: escopo parcial, “estimativa de domínio”, não consolidado',d2.esc!=='integral'&&!d2.consol&&/Estimativa de domínio/.test(t2),JSON.stringify({esc:d2.esc,cobAval:d2.cobAval,cls:d2.cls,consol:d2.consol,conf:d2.conf})+' | '+t2);
 ok('A8 Desempenho atualizado com as 15 questões (80%) e saldo do dia baixa mais 40 min',d2.q===15&&d2.ac===12&&s1-s2===40,JSON.stringify({q:d2.q,ac:d2.ac,saldo:s1+' → '+s2}));
 await p.click('[data-a=ms-end]').catch(()=>{});await sleep(400);await submit(p).catch(()=>{});await sleep(1200);await fechaDlg(p);
 const rc=await F(p,m=>window.__F.rc(m,120).map(x=>({t:x.t,aid:x.aid,de:x.de,why:(x.why||'').slice(0,40)})),LP);const e3=await F(p,id=>window.__F.EA(id),A.id);
 ok('A9 Continuidade posterior: a próxima recomendação da matéria segue a leitura desta aula a partir da p. 81',e3.cont===81&&rc.some(x=>x.t==='pdf'&&x.aid===A.id),JSON.stringify({cont:e3.cont,rc}));
 const semFix=await F(p,m=>{const E=window.__F.est(m);return E.aulas[0]&&E.aulas[0].semFix},LP);
 ok('A10 Depois da fixação, as páginas sem fixação voltam a zero (a próxima fixação do trecho só depois de novo trecho estudado)',semFix===0,'páginas sem fixação: '+semFix);
 if(p.errs.length)ok('A Sem erros de JavaScript',false,p.errs.join(' ; '));else ok('A Sem erros de JavaScript',true);await p.ctx.close()}
/* ===================== B. LEI SECA CONFIRMADA ===================== */
{const DPM='Direito Penal Militar';const {p,A}=await prepara(b,DPM,0,45,6);
 const info=await F(p,id=>window.__F.info(id),A.id);const e0=await F(p,id=>window.__F.EA(id),A.id);
 const pend0=await F(p,id=>{const a=window.__F.info(id);return a.leiU},A.id);
 ok('B0 Condição inicial: aula com lei confirmada ('+pend0+' dispositivos), 45 de '+e0.efT+' p. estudadas ontem',info.lei==='conf'&&pend0>0&&e0.lidas===45,JSON.stringify({aula:A.nome,lei:info.lei,dispositivos:pend0,lidas:e0.lidas}));
 await H.go(p,'painel');await sleep(500);await p.click('[data-a=ms-ini]');await sleep(700);let M=await F(p,()=>window.__F.ms());
 const kL=M.et.findIndex(x=>x.t==='lei');
 ok('B1 A missão recomenda a etapa de lei seca da aula (dispositivos ligados ao que já foi estudado)',kL>=0&&M.et[kL].papel!=='opcional'&&M.et[kL].aid===A.id,M.et.map(x=>x.t+':'+(x.why||'').slice(0,30)+':'+x.est+':'+x.papel).join(' | '));
 const s0=await saldoHoje(p,DIA);
 /* abertura dos dispositivos pelo link “Lei seca” da etapa */
 const lk=await p.$(`.ms-et li:nth-child(${kL+1}) [data-a=lei-ler]`);if(lk){await lk.click();await sleep(800)}
 const view=await p.evaluate(()=>{const d=document.querySelector('#dlg');return (d&&d.open?d.textContent:document.querySelector('#view').textContent).replace(/\s+/g,' ')});
 ok('B2 O link “Lei seca” da etapa abre os dispositivos da aula (texto oficial do CPM, a partir do Art. 1º)',!!lk&&/Art\. 1/.test(view)&&/Código Penal Militar/.test(view),view.slice(0,120)+' … '+(view.match(/Art\. 1.{0,80}/)||[''])[0]);await fechaDlg(p);await H.go(p,'painel');await sleep(500);
 M=await F(p,()=>window.__F.ms());const k2=M.et.findIndex(x=>x.t==='lei'&&x.st==='pend');
 await p.click(`[data-a=ms-go][data-i="${k2}"]`);await sleep(250);await p.click(`[data-a=ms-fim][data-i="${k2}"]`);await sleep(500);
 const L=await p.$$('#dlg input[name=ld]:not(:checked)');const nTot=L.length;const marcados=[];for(const c of L.slice(0,5)){await c.check();marcados.push(await c.evaluate(e=>e.value))}
 if(await p.$('#dlg #g-min'))await p.fill('#g-min','15');await submit(p);await sleep(1800);await fechaDlg(p);
 ok('B3 O formulário da etapa lista os dispositivos da aula para marcar; 5 marcados como lidos',nTot>=5&&marcados.length===5,nTot+' dispositivos listados; marcados: '+marcados.join(', '));
 const S=await sesHoje();const sl=S.find(s=>s.tipo==='lei'&&s.aid===A.id);
 ok('B4 Registro no banco: sessão de lei seca da aula com exatamente os 5 dispositivos marcados e 15 min',sl&&Array.isArray(sl.ld)&&sl.ld.length===5&&marcados.every(k=>sl.ld.includes(k))&&+sl.min===15,sl?JSON.stringify({id:sl.id,tipo:sl.tipo,ld:sl.ld,min:sl.min,data:sl.data}):'não encontrada');
 const lidas=await F(p,()=>window.__F.leiLidas());const pend1=await F(p,m=>{const E=window.__F.est(m);const a=E.aulas.find(x=>x.leiN!=null);return E.aulas.map(x=>x.id+':'+x.leiN)},DPM);
 const pendA=(await F(p,([m,id])=>{const E=window.__F.est(m);const a=E.aulas.find(x=>x.id===id);return a?a.leiN:null},[DPM,A.id]));
 ok('B5 Progresso: os 5 dispositivos entram como lidos e os demais continuam pendentes',marcados.every(k=>lidas.includes(k))&&pendA===pend0-5,`lidos ${marcados.filter(k=>lidas.includes(k)).length}/5 · pendentes ${pend0} → ${pendA}`);
 const s1=await saldoHoje(p,DIA);ok('B6 Saldo do dia baixa os 15 min da lei',s0-s1===15,s0+' → '+s1);
 M=await F(p,()=>window.__F.ms());ok('B7 A etapa de lei fica concluída na missão e a teoria não é marcada como concluída',M.et.some(x=>x.t==='lei'&&x.st==='ok')&&!(await F(p,id=>window.__F.EA(id),A.id)).tc,M.et.map(x=>x.t+':'+x.st).join(' '));
 if(p.errs.length)ok('B Sem erros de JavaScript',false,p.errs.join(' ; '));else ok('B Sem erros de JavaScript',true);await p.ctx.close()}
/* ===================== C. LEI PROVISÓRIA NÃO IMPOSTA ===================== */
{const DP='Direito Penal';const {p,A}=await prepara(b,DP,0,60,2);const info=await F(p,id=>window.__F.info(id),A.id);
 await H.go(p,'painel');await sleep(500);await p.click('[data-a=ms-ini]');await sleep(700);const M=await F(p,()=>window.__F.ms());
 const leiObr=M.et.filter(x=>x.t==='lei'&&x.aid===A.id&&x.papel!=='opcional');const est=await F(p,([m,id])=>{const a=window.__F.est(m).aulas.find(x=>x.id===id);return a&&a.leiN},[DP,A.id]);
 const card=await p.$eval('.mission',x=>x.textContent.replace(/\s+/g,' '));
 ok('C1 Aula com legislação PROVISÓRIA (não confirmada): a missão não impõe leitura de lei (nenhuma etapa de lei obrigatória ou complementar)',info.lei==='prov'&&!leiObr.length&&est===0,JSON.stringify({lei:info.lei,etapas:M.et.map(x=>x.t+':'+x.papel),leiN:est}));
 if(p.errs.length)ok('C Sem erros de JavaScript',false,p.errs.join(' ; '));else ok('C Sem erros de JavaScript',true);await p.ctx.close()}
await b.close();srv.close();const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);
fs.writeFileSync('/tmp/e21/encerramento3.json',JSON.stringify(R,null,1));process.exit(f?1:0)})();
