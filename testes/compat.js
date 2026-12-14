const H=require('/tmp/e1/h.js');const {sleep,go,submit,list}=H;
(async()=>{const srv=await H.serve();const b=await H.browser();await H.seedBase();
 const p=await H.device(b);await H.onboard(p);await H.ready(p);
 await go(p,'painel');await p.click('.mission [data-a=reg-open]');await sleep(300);await p.fill('#r-min','30');await p.fill('#r-q','10');await p.fill('#r-ac','6');await submit(p);await sleep(2500);await p.ctx.close();
 const o=await H.device(b,H.ALUNO,{page:'orig.html'});await sleep(9000);await go(o,'estudo-edital');
 const row=await o.$$eval('.stack tbody tr',r=>r.map(x=>x.textContent).find(t=>/Compreensão/.test(t)));
 await go(o,'desempenho-semana');const st=await o.$eval('.stats',e=>e.textContent);
 console.log(JSON.stringify({edital:row&&row.slice(0,90),semana:st.slice(0,90),errs:o.errs}));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
