const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,go,submit}=H;
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,200):''))};
const ss=()=>list('/users/aluno/sessoes');const ass=()=>list('/users/aluno/assuntos');const cfg=()=>getDoc('/users/aluno');
const T=new Date();const pad=n=>String(n).padStart(2,'0');const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=ds(T);const addD=(n)=>{const d=new Date(T);d.setDate(d.getDate()+n);return ds(d)};
async function abreReg(p){await go(p,'painel');await p.click('.mission [data-a=reg-open]');await sleep(300)}
async function fresh(b){await H.seedBase();const p=await H.device(b);await H.onboard(p);await H.ready(p);return p}
const syncTxt=p=>p.$eval('#sync',e=>e.textContent);
(async()=>{const srv=await H.serve();const b=await H.browser();const only=process.argv[2];
const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,e.message)}};

await run('S1',async()=>{const p=await fresh(b);
 await abreReg(p);await p.fill('#r-min','30');await p.fill('#r-q','10');await p.fill('#r-ac','7');await p.check('#r-fim');/* ajuste 2.1: conclusão do bloco não vem marcada */
 await p.evaluate(()=>{const b=document.querySelector('#dlg button[type=submit]');b.click();b.click();b.click()});await sleep(3000);
 const s=await ss();ok('S1 Dois/três cliques em Salvar geram 1 sessão',s.length===1,s.length+' sessão(ões)');
 const a=(await ass()).find(x=>x.q>0);ok('S1 Questões do assunto contadas uma vez',a&&a.q===10&&a.ac===7,a&&`q=${a.q} ac=${a.ac}`);
 ok('S1 Ciclo avançou uma vez só',(await cfg()).pos===1,'pos='+(await cfg()).pos);await p.ctx.close()});

await run('S2',async()=>{const p=await fresh(b);
 // reenvio: grava sem rede, depois "tenta de novo" duas vezes a mesma operação
 await p.ctx.setOffline(true);await abreReg(p);await p.fill('#r-min','40');await p.fill('#r-q','5');await p.fill('#r-ac','5');await p.uncheck('#r-fim');await submit(p);await sleep(2500);
 const pend=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('falco_out_')))||'{}')));
 ok('S2 Sem internet: sessão fica "aguardando internet"',/aguardando internet/.test(await syncTxt(p)),await syncTxt(p));
 const k=pend.find(x=>x.startsWith('sessoes/'));await p.ctx.setOffline(false);
 await p.evaluate(k=>{const b=document.createElement('button');b.dataset.a='out-re';b.dataset.k=k;document.body.appendChild(b);b.click();b.click()},k);
 await waitFor(async()=>(await ss()).length>=1,20000);await sleep(3000);
 const s=await ss();ok('S2 Reenvio da mesma operação não duplica',s.length===1,s.length+' sessão(ões)');
 const a=(await ass()).find(x=>x.q);ok('S2 Assunto com 5 questões (não 10)',a&&a.q===5,a&&'q='+a.q);
 ok('S2 Fila limpa depois de confirmar',await waitFor(async()=>/Tudo salvo/.test(await syncTxt(p)),20000),await syncTxt(p));await p.ctx.close()});

await run('S3',async()=>{const p=await fresh(b);
 // queda de internet durante a gravação + fechar o app antes de voltar
 await p.ctx.setOffline(true);await abreReg(p);await p.fill('#r-min','25');await p.uncheck('#r-fim');await submit(p);await sleep(1500);
 ok('S3 Modal fecha mesmo sem internet',await p.$eval('#dlg',d=>!d.open));
 const t1=await syncTxt(p);await p.close();
 const p2=await p.ctx.newPage();p2.errs=[];await p.ctx.setOffline(false);await p2.goto('http://127.0.0.1:5055/index.html');
 const got=await waitFor(async()=>(await ss()).length===1,30000);
 ok('S3 Sessão feita sem internet chega ao servidor ao reabrir',!!got,t1);
 ok('S3 Indicador volta a "Tudo salvo"',await waitFor(async()=>/Tudo salvo/.test(await syncTxt(p2)),40000),await syncTxt(p2));await p.ctx.close()});

await run('S4',async()=>{const p=await fresh(b);
 await setDoc('/acesso/aluno@teste.com',{ok:false,nome:'',desde:'x'});
 await abreReg(p);await p.fill('#r-min','20');await p.fill('#r-q','4');await p.uncheck('#r-fim');await submit(p);await sleep(4000);
 const aberto=await p.$eval('#dlg',d=>d.open);const tt=await p.$eval('#toast',e=>e.textContent);
 ok('S4 Sessão recusada pelo Firebase: formulário continua aberto com aviso, nada some',aberto&&/recusou/.test(tt),tt);
 ok('S4 Nada gravado no servidor',(await ss()).length===0);
 await p.click('#dlg [data-close]');await sleep(300);
 await go(p,'revisao-erros');await p.click('[data-a=err-open]');await sleep(200);await p.fill('#e-r','Regra recusada');await submit(p);
 const f=await waitFor(async()=>/recusou|não foi salvo/.test(await syncTxt(p)),20000);
 ok('S4 Gravação recusada aparece no topo (não parece salva)',!!f,await syncTxt(p));
 await setDoc('/acesso/aluno@teste.com',{ok:true,nome:'',desde:'x'});await p.reload();await H.ready(p);await sleep(1000);
 await go(p,'ajustes');const card=await p.$eval('#view',e=>e.textContent);
 ok('S4 Registro recusado fica guardado no aparelho com "não salvo"',/não salvo/.test(card),'');
 await p.click('[data-a=out-re]');await waitFor(async()=>(await list('/users/aluno/erros')).length===1,20000);
 ok('S4 "Tentar de novo" salva depois de liberado',(await list('/users/aluno/erros')).length===1);
 ok('S4 Aviso some',await waitFor(async()=>/Tudo salvo/.test(await syncTxt(p)),20000),await syncTxt(p));await p.ctx.close()});

await run('S5',async()=>{await H.seedBase();const p0=await H.device(b);await H.onboard(p0);await H.ready(p0);await p0.ctx.close();
 const antes=JSON.stringify(await cfg());
 const p=await H.device(b,H.ALUNO,{blockEmu:true});await sleep(11000);
 const v=await p.$eval('#view',e=>e.textContent);const login=await p.$eval('#login',e=>!e.hidden);const lp=await p.$eval('#lpend',e=>e.textContent);
 ok('S5 Aparelho novo sem conexão não mostra onboarding',!/Monte seu plano/.test(v),(login?'tela de login: ':'')+(login?lp:v).slice(0,140));
 ok('S5 Configuração na nuvem intacta',JSON.stringify(await cfg())===antes);await p.ctx.close()});

await run('S6',async()=>{const A=await fresh(b);const B=await H.device(b);await H.ready(B);await sleep(1500);
 // ajustes diferentes ao mesmo tempo
 await go(A,'ajustes');await go(B,'ajustes');await A.selectOption('#c-f','2');await B.fill('#c-h','27');
 await Promise.all([A.click('[data-a=save-c]'),B.click('[data-a=save-c]')]);await sleep(3000);
 let c=await cfg();ok('S6 Dois aparelhos salvando ajustes: nenhum se perde',c.fase===2&&c.horasSemana===27,`fase=${c.fase} horas=${c.horasSemana}`);
 // ajuste 2.1: registro livre só marca o bloco planejado quando é a aula da missão; dois aparelhos registrando
 // essa aula ao mesmo tempo deixam o bloco em andamento, com as duas sessões ligadas a ele e sem concluí-lo
 for(const [P,m] of [[A,'30'],[B,'35']]){await abreReg(P);await P.fill('#r-min',m)}
 await Promise.all([A.click('#dlg button[type=submit]'),B.click('#dlg button[type=submit]')]);await sleep(4000);
 c=await cfg();const S2=(await ss()).filter(x=>x.item);const it0=S2[0]&&S2[0].item;const mk=(c.planoMarks||{})[it0]||{};
 ok('S6 (ajuste) Dois aparelhos registrando a aula da missão: bloco em andamento, as duas sessões ligadas a ele',S2.length===2&&S2.every(x=>x.item===it0)&&mk.and===1&&!mk.ok,JSON.stringify(mk));
 // mesma sessão de bloco nos dois aparelhos com "concluí": o ciclo avança uma vez
 const pos0=(c.pos||0);for(const P of [A,B]){await abreReg(P);await P.fill('#r-min','10');await P.check('#r-fim')}
 await Promise.all([A.click('#dlg button[type=submit]'),B.click('#dlg button[type=submit]')]);await sleep(5000);
 c=await cfg();ok('S6 Concluir o mesmo bloco em 2 aparelhos avança o ciclo 1 vez',c.pos===pos0+1,`antes ${pos0}, depois ${c.pos}`);
 const plA=JSON.stringify((await A.evaluate(()=>1)));await A.ctx.close();await B.ctx.close()});

await run('S6b',async()=>{await H.seedBase();const A=await H.device(b);await H.onboard(A);await H.ready(A);
 await setDoc('/users/aluno',{...(await cfg()),plano:null});await sleep(500);
 const B=await H.device(b);await H.ready(B);await sleep(3000);const c=await cfg();
 const pa=await A.evaluate(()=>JSON.stringify(Object.values(document.querySelectorAll('.hj .pc')).map(x=>x.dataset.id)));
 const pb=await B.evaluate(()=>JSON.stringify(Object.values(document.querySelectorAll('.hj .pc')).map(x=>x.dataset.id)));
 ok('S6b Plano da semana gerado uma vez só para os dois aparelhos',c.plano&&pa===pb,`A=${pa.slice(0,60)} B=${pb.slice(0,60)}`);await A.ctx.close();await B.ctx.close()});

await run('S7',async()=>{const p=await fresh(b);
 await abreReg(p);await p.fill('#r-min','50');await p.fill('#r-q','10');await p.fill('#r-ac','7');await p.check('#r-fim');/* ajuste 2.1 */await submit(p);await sleep(2500);
 let s=(await ss())[0];let a=(await ass()).find(x=>x.id===s.aid);let c=await cfg();
 const eA=await p.evaluate(id=>window.__F.EA(id),a.id),rA=await p.evaluate(id=>window.__F.revs(id),a.id);/* etapa 4: só a próxima revisão do trecho fica pendente (antes R1, R2 e R3 de uma vez) */ok('S7 Registro: aula em andamento, revisão do trecho criada (etapa 4: 1 pendente, R1 no dia seguinte), plano marcado, ciclo avançou',eA.st==='ta'&&rA.length===1&&rA[0].n===1&&c.pos===1&&(c.planoMarks||{})[s.item]?.ok===1,`q=${a.q} pos=${c.pos}`);
 await go(p,'desempenho-semana');await p.click(`[data-a=ss-ed][data-id="${s.id}"]`);await sleep(300);await p.fill('#r-q','20');await p.fill('#r-ac','15');await p.fill('#r-min','70');await submit(p);await sleep(2500);
 a=(await ass()).find(x=>x.id===s.aid);s=(await ss())[0];
 ok('S7 Edição recalcula assunto (20 questões, 15 acertos) sem duplicar',a.q===20&&a.ac===15&&s.min===70,`q=${a.q} ac=${a.ac} min=${s.min}`);
 const sem=await p.$eval('.stats',e=>e.textContent);ok('S7 Desempenho da semana mostra 1h10 e 20 questões',/1h10/.test(sem)&&/20/.test(sem),sem.slice(0,80));
 await p.click(`[data-a=ss-del][data-id="${s.id}"]`);await sleep(300);const txt=await p.$eval('#dlgf',e=>e.textContent);await submit(p);await sleep(3000);
 a=(await ass()).find(x=>x.id===s.aid);c=await cfg();
 ok('S7 Apagar mostra as consequências antes',/Estado de/.test(txt)&&/ciclo volta/.test(txt)&&/plano/.test(txt),txt.slice(0,160));
 ok('S7 Apagar: sessão some',(await ss()).length===0);
 const eD=await p.evaluate(id=>window.__F.EA(id),a.id),rD=await p.evaluate(id=>window.__F.revs(id),a.id);ok('S7 Apagar: assunto volta a 0 questões e "não iniciado", sem revisões',a.q===0&&a.ac===0&&eD.st==='ni'&&rD.length===0,JSON.stringify({q:a.q,e:eD.st,r:rD}));
 ok('S7 Apagar: ciclo volta ao bloco 1',c.pos===0,'pos='+c.pos);
 await go(p,'painel');const card=await p.$eval('.hj',e=>e.innerHTML);ok('S7 Apagar: bloco do plano volta a pendente',!/✓/.test(card));
 const av=await p.$eval('.card.c12:last-child',e=>e.textContent);ok('S7 Avanço no edital volta a 0/12 em Português',/0\/12/.test(av),av.slice(0,80));await p.ctx.close()});

await run('S8',async()=>{const p=await fresh(b);const d=addD(-3);
 await abreReg(p);await p.fill('#r-d',d);await p.fill('#r-min','45');await p.uncheck('#r-fim');await submit(p);await sleep(2500);
 const s=(await ss())[0];const a=(await ass()).find(x=>x.id===s.aid);
 const add=(s0,n)=>{const[y,m,dd]=s0.split('-').map(Number);const x=new Date(y,m-1,dd);x.setDate(x.getDate()+n);return ds(x)};
 ok('S8 Sessão retroativa fica na data escolhida',s.data===d,s.data);
 const r8=await p.evaluate(id=>window.__F.revs(id),a.id);ok('S8 Estudo e revisões contam da data real (R1 = data + 1)',r8[0].due===add(d,1),JSON.stringify(r8[0]));
 await abreReg(p);await p.fill('#r-d',addD(1));await p.fill('#r-min','10');await submit(p);await sleep(800);
 ok('S8 Data futura é recusada',(await ss()).length===1);await p.keyboard.press('Escape');
 await abreReg(p);await p.fill('#r-d',addD(-40));await p.fill('#r-min','10');await submit(p);await sleep(800);
 ok('S8 Mais de 30 dias atrás é recusado',(await ss()).length===1);await p.ctx.close()});

await run('S9',async()=>{const p=await fresh(b);
 await abreReg(p);await p.selectOption('#r-m','Inglês');await sleep(150);await p.selectOption('#r-aid','__novo');await sleep(100);await p.fill('#r-a','Inglês livre');await p.fill('#r-min','30');
 const hint=await p.$eval('#r-hint',e=>e.textContent);await submit(p);await sleep(2500);
 ok('S9 Aviso no formulário: o ciclo não vai avançar',/não vai avançar/.test(hint),hint);
 ok('S9 Matéria diferente do bloco não avança o ciclo',((await cfg()).pos||0)===0,'pos='+(await cfg()).pos);
 ok('S9 Sessão foi salva',(await ss()).length===1);await p.ctx.close()});

await run('S10',async()=>{await H.seedBase();const p=await H.device(b);await H.onboard(p);await H.ready(p);
 await go(p,'ajustes');await p.selectOption('#c-f','3');/* etapa 3: a disponibilidade é teto rígido; o simulado de 4h30 só entra num sábado com 5 h */await p.fill('#c-d5','5');await p.click('[data-a=save-c]');await sleep(800);
 await go(p,'estudo-semana');await p.click('[data-a=replan]');await sleep(300);await submit(p);await sleep(2000);
 let sim=await p.$('.pc.t-sim');let red=await p.$('.pc.t-red');
 if(!sim||!red){ok('S10 (sem simulado/redação no plano desta semana)',false);return}
 const sid=await sim.getAttribute('data-id'),rid=await red.getAttribute('data-id');
 await sim.click();await sleep(300);await p.click('#dlg [data-close]');await sleep(800);
 let c=await cfg();ok('S10 Cancelar simulado: continua pendente',!(c.planoMarks||{})[sid]?.ok);
 await p.click(`[data-id="${rid}"]`);await sleep(300);await p.click('#dlg [data-close]');await sleep(800);c=await cfg();
 ok('S10 Cancelar redação: continua pendente',!(c.planoMarks||{})[rid]?.ok);
 await p.click(`[data-id="${sid}"]`);await sleep(300);await p.fill('#s-a','60');await submit(p);await sleep(2500);
 c=await cfg();const sims=await list('/users/aluno/simulados');
 ok('S10 Salvar simulado: marca feito ligado ao resultado',c.planoMarks?.[sid]?.ok===1&&sims.length===1&&c.planoMarks[sid].ref==='simulados/'+sims[0].id);
 await go(p,'desempenho-simulados');await p.click('[data-a=del-s]');await sleep(300);await submit(p);await sleep(2000);await go(p,'estudo-semana');
 const st=await p.$eval(`[data-id="${sid}"]`,e=>e.className);ok('S10 Apagar o resultado devolve o simulado a pendente',!/\bok\b/.test(st),st);await p.ctx.close()});

await run('S11',async()=>{const p=await fresh(b);
 await abreReg(p);await p.fill('#r-min','50');await p.fill('#r-q','12');await p.fill('#r-ac','9');await submit(p);await sleep(1500);
 await go(p,'revisao-erros');await p.click('[data-a=err-open]');await sleep(200);await p.fill('#e-r','Regra de teste');await submit(p);await sleep(1500);
 const antes={s:(await ss()).length,a:JSON.stringify((await ass()).map(x=>[x.id,x.q,x.ac,x.estudado||null]).sort()),e:(await list('/users/aluno/erros')).length,pos:(await cfg()).pos};
 await go(p,'ajustes');p.dl=[];await p.click('[data-a=bk]');await sleep(1500);const arq=p.dl[0];
 ok('S11 Cópia de segurança baixa um arquivo válido',arq&&JSON.parse(arq.text).app==='FALCO',arq&&arq.name);
 await p.click('[data-a=rz-tudo]');await sleep(300);await submit(p);await waitFor(async()=>(await ss()).length===0&&!(await cfg()).op,30000);await sleep(1500);
 const z=await ass();ok('S11 Zerar: tudo zerado e catálogo mantido (111 aulas com vínculo)',(await ss()).length===0&&z.length===111&&z.every(x=>!x.q&&!x.estudado)&&z.filter(x=>x.gran).length===111);
 ok('S11 Zerar baixou cópia automática antes',p.dl.some(x=>/antes-de-zerar/.test(x.name)));
 await go(p,'ajustes');await p.fill('#bk-in',arq.text);await p.click('[data-a=bk-in]');await sleep(300);await submit(p);await waitFor(async()=>(await ss()).length===antes.s&&!(await cfg()).op,30000);await sleep(2000);
 const dep={s:(await ss()).length,a:JSON.stringify((await ass()).map(x=>[x.id,x.q,x.ac,x.estudado||null]).sort()),e:(await list('/users/aluno/erros')).length,pos:(await cfg()).pos};
 ok('S11 Restauração devolve exatamente o estado da cópia',JSON.stringify(antes)===JSON.stringify(dep),JSON.stringify({antes:{...antes,a:antes.a.length},dep:{...dep,a:dep.a.length}}));
 await p.fill('#bk-in','{"x":1');await p.click('[data-a=bk-in]');await sleep(300);ok('S11 Cópia inválida é recusada antes de gravar',!(await p.$eval('#dlg',d=>d.open)));
 await p.fill('#bk-in','{"sessoes":[{"q":1}]}');await p.click('[data-a=bk-in]');await sleep(300);ok('S11 Cópia com registro sem código é recusada',!(await p.$eval('#dlg',d=>d.open)));await p.ctx.close()});

await run('S12',async()=>{const p=await fresh(b);
 for(let i=0;i<3;i++){await abreReg(p);await p.fill('#r-min','20');await p.uncheck('#r-fim');await submit(p);await sleep(700)}
 await sleep(2500);const L0=await ss();const n0=L0.length;
 // cópia automática do aparelho (o que o app guarda antes de zerar)
 await go(p,'ajustes');p.dl=[];await p.click('[data-a=bk]');await sleep(1500);await p.evaluate(t=>localStorage.setItem('falco_auto_aluno',t),p.dl[0].text);
 // estado de um "zerar" interrompido: marca gravada e só parte apagada
 const interrompe=async()=>{const c=await cfg();await setDoc('/users/aluno',{...c,op:{t:'zerar',em:Date.now(),dev:'outro'}});const L=await ss();await delDoc('/users/aluno/sessoes/'+L[0].id)};
 await interrompe();await p.reload();await H.ready(p);await go(p,'painel');await sleep(1200);
 const aviso=await p.$eval('#view',e=>e.textContent);ok('S12 Operação interrompida: aviso aparece ao abrir',/não terminou/.test(aviso),aviso.slice(0,90));
 ok('S12 Estado pela metade confirmado antes de recuperar',(await ss()).length===n0-1);
 await p.click('[data-a=op-undo]');await sleep(300);await submit(p);await waitFor(async()=>!(await cfg()).op,30000);await sleep(1500);
 ok('S12 "Desfazer" volta exatamente à cópia (as 3 sessões)',(await ss()).length===n0&&!(await cfg()).op,(await ss()).length+' sessões');
 await interrompe();await p.reload();await H.ready(p);await go(p,'painel');await sleep(1200);
 await p.click('[data-a=op-fim]');await waitFor(async()=>!(await cfg()).op,30000);await sleep(1500);
 ok('S12 "Concluir" termina o zerar por completo',(await ss()).length===0&&!(await cfg()).op&&(await ass()).every(x=>!x.q&&!x.estudado));
 ok('S12 Catálogo intacto depois de zerar',(await ass()).filter(x=>x.gran).length===111);await p.ctx.close()});

await run('S13',async()=>{await H.seedBase();
 const est={uid:'estranho',email:'estranho@teste.com',displayName:'Estranho'};
 let p=await H.device(b,est);await sleep(5000);let lp=await p.$eval('#lpend',e=>e.hidden?'':e.textContent);
 ok('S13 Não aprovado fica em "Acesso pendente"',/pendente/.test(lp),lp.slice(0,60));
 ok('S13 Pedido de acesso criado',!!(await getDoc('/pedidos/estranho')));
 ok('S13 Não aprovado não tem dados gravados',!(await getDoc('/users/estranho')));await p.ctx.close();
 await delDoc('/admin/dono');p=await H.device(b,est);await sleep(5000);lp=await p.$eval('#lpend',e=>e.hidden?'':e.textContent);
 ok('S13 Sem dono configurado: ninguém se torna dono pelo app',/não foi configurada/.test(lp)&&!(await getDoc('/admin/dono')),lp.slice(0,80));await p.ctx.close();
 await H.seedBase();p=await H.device(b,{uid:'dono',email:'dono@teste.com',displayName:'Dono'});await sleep(5000);
 await p.waitForSelector('[data-a=ob]',{timeout:15000});await p.click('[data-a=ob]');await sleep(1500);await go(p,'ajustes');
 const pedido=await setDoc('/pedidos/estranho',{uid:'estranho',email:'estranho@teste.com',nome:'Estranho',data:'x'});await sleep(1500);
 await p.click('[data-a=ac-ok]');await sleep(2000);
 ok('S13 Dono aprova: acesso criado e pedido removido juntos',(await getDoc('/acesso/estranho@teste.com'))?.ok===true&&!(await getDoc('/pedidos/estranho')));
 // permission-denied não libera: aluno com acesso ok:false e cache de aprovação antigo
 await setDoc('/acesso/aluno@teste.com',{ok:false,nome:'',desde:'x'});const q=await H.device(b);await q.evaluate(()=>localStorage.setItem('mpm_ok_aluno','1'));await q.reload();await sleep(5000);
 lp=await q.$eval('#lpend',e=>e.hidden?'':e.textContent);ok('S13 Aprovação antiga guardada no aparelho não vale quando o servidor responde "não"',/pendente/.test(lp),lp.slice(0,60));
 await p.ctx.close();await q.ctx.close()});

await run('S14',async()=>{const p=await fresh(b);const A=await ass();const H2=require('child_process').execSync('python3 /tmp/e1/catalog.py /tmp/e1/new.html').toString();
 const G=JSON.parse(require('child_process').execSync(`python3 -c "import re,json;s=open('/tmp/e1/new.html').read();print(re.search(r'const GRAN=(\\[.*?\\]);',s,re.S).group(1))"`).toString());
 const okImp=G.every((g,o)=>{const a=A.find(x=>x.gran===g[3]);return a&&a.m===g[0]&&a.nome===g[1]&&a.o===o&&JSON.stringify(a.res)===JSON.stringify(g[4])&&a.material==='Gran PDF · '+g[2]+' p.'});
 ok('S14 Importação: 111 assuntos com o mesmo vínculo Gran, ordem, sintéticos e páginas',A.length===111&&okImp);
 await go(p,'estudo-edital');const tec=await p.$$eval('a.tec',e=>e.map(x=>x.href));
 ok('S14 Edital mostra 109 links TEC (111 menos 2 sem caderno)',tec.length===109,tec.length);await p.ctx.close()});

await run('S15',async()=>{const p=await fresh(b);
 // revisão: concluir pela lista e pelo formulário, sem duplicar
 await abreReg(p);await p.fill('#r-min','50');await p.fill('#r-d',addD(-1));await submit(p);await sleep(2000);
 const a0=(await ass()).find(x=>(x.q||0)===0&&x.qBase!=null);
 await abreReg(p);await p.selectOption('#r-t','revisao');await p.selectOption('#r-m',a0.m);await sleep(150);await p.selectOption('#r-aid',a0.id);await sleep(200);
 const lab=await p.$eval('#r-rvl',e=>e.hidden?'':e.textContent);await p.fill('#r-min','15');await p.fill('#r-q','10');await p.fill('#r-ac','8');await submit(p);await sleep(2500);
 let a=(await ass()).find(x=>x.id===a0.id);
 ok('S15 Sessão de revisão pelo formulário conclui a R1 ligada a ela',/conclui a R1/.test(lab)&&(a.rvd||[]).some(r=>r.n===1&&r.sid),lab);
 const sR=(await ss()).find(s=>s.tipo==='revisao');
 await go(p,'desempenho-semana');await p.click(`[data-a=ss-del][data-id="${sR.id}"]`);await sleep(300);await submit(p);await sleep(2500);
 a=(await ass()).find(x=>x.id===a0.id);ok('S15 Apagar essa sessão reabre a R1 e tira as 10 questões',!(a.rvd||[]).length&&a.q===0,`q=${a.q}`);
 await go(p,'revisao-hoje');await p.click('[data-a=rev]');await sleep(300);await p.fill('#v-q','5');await p.fill('#v-a','5');
 await p.evaluate(()=>{const b=document.querySelector('#dlg button[type=submit]');b.click();b.click()});await sleep(3000);
 a=(await ass()).find(x=>x.id===a0.id);const n=(await ss()).filter(s=>s.tipo==='revisao').length;
 ok('S15 Concluir R1 pela lista com 2 cliques: 1 sessão, 5 questões',n===1&&a.q===5,`sessões=${n} q=${a.q}`);await p.ctx.close()});

for(const x of R)if(!x.ok)console.log('FALHA:',x.n,x.det);
console.log(`\n${R.filter(x=>x.ok).length}/${R.length} verificações OK`);
require('fs').writeFileSync('/tmp/e21/suite1b.result.json',JSON.stringify(R,null,1));
await b.close();srv.close();process.exit(R.every(x=>x.ok)?0:1)})().catch(e=>{console.error(e);process.exit(1)});
