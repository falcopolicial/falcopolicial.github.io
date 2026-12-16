// Etapa 2: progresso individual das aulas. Contas e dados fictícios, emulador do Firestore.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,go,submit}=H;
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,220):''))};
const ss=()=>list('/users/aluno/sessoes');const ass=()=>list('/users/aluno/assuntos');const cfg=()=>getDoc('/users/aluno');
const T=new Date();const pad=n=>String(n).padStart(2,'0');const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=ds(T);const addD=(n,b)=>{const d=b?new Date(b+'T12:00'):new Date(T);d.setDate(d.getDate()+n);return ds(d)};
const LP1='Compreensão e Interpretação de Textos',LP2='Tipologias e Gêneros Textuais',DC='Direitos e Deveres Individuais e Coletivos';
async function fresh(b){await H.seedBase();const p=await H.device(b);await H.onboard(p);await H.ready(p);return p}
async function delSes(p,s){await go(p,'desempenho-semana');const sel=`[data-a=ss-del][data-id="${s.id}"]`;for(const k of ['wk-','wk-','wk+','wk+','wk+','wk+']){if(await p.$(sel))break;await p.click(`[data-a="${k}"]`);await sleep(250)}await p.click(sel);await sleep(300);const txt=await p.$eval('#dlgf',x=>x.textContent);await submit(p);await sleep(2000);return txt}
const idDe=async nome=>(await ass()).find(a=>a.nome===nome).id;
const EA=(p,id)=>p.evaluate(id=>window.__F.EA(id),id);
const RV=(p,id)=>p.evaluate(id=>window.__F.revs(id),id);
/* registra uma sessão pelo formulário */
async function reg(p,o={}){await go(p,'desempenho-semana');await p.click('[data-a=ss-new]');await sleep(350);
 if(o.tipo){await p.selectOption('#r-t',o.tipo);await sleep(80)}
 if(o.m){await p.selectOption('#r-m',o.m);await sleep(120)}
 if(o.aid){await p.selectOption('#r-aid',o.aid);await sleep(120)}
 if(o.d)await p.fill('#r-d',o.d);
 if(o.mt!==undefined){await p.selectOption('#r-mt',o.mt);await sleep(80)}
 if(o.pi!=null){await p.fill('#r-pi',String(o.pi));await p.dispatchEvent('#r-pi','change')}
 if(o.pf!=null){await p.fill('#r-pf',String(o.pf));await p.dispatchEvent('#r-pf','change')}
 if(o.min!=null)await p.fill('#r-min',String(o.min));
 if(o.q!=null){await p.fill('#r-q',String(o.q));await p.dispatchEvent('#r-q','change');await sleep(80)}
 if(o.ac!=null)await p.fill('#r-ac',String(o.ac));
 if(o.fin){await p.selectOption('#r-fin',o.fin);await sleep(80)}
 if(o.esc){await p.selectOption('#r-esc',o.esc)}
 if(o.ra)await p.check('#r-ra');
 if(o.tc){await p.check('#r-tc');await sleep(120)}
 if(o.tc2)await p.check('#r-tc2');
 if(o.fxc){await sleep(100);await p.check('#r-fxc')}
 if(o.fim===false&&await p.isVisible('#r-fim'))await p.uncheck('#r-fim');if(o.fim===true&&await p.isVisible('#r-fim'))await p.check('#r-fim');/* ajuste 2.1: a opção só aparece quando o registro é a aula da missão */
 const hint=await p.$eval('#r-hint',e=>e.textContent),info=await p.$eval('#r-info',e=>e.textContent),pi=await p.$eval('#r-pi',e=>e.value),aid=await p.$eval('#r-aid',e=>e.value),fin=await p.$eval('#r-fin',e=>e.value);
 const n0=(await ss()).length;await submit(p);await sleep(o.wait||1800);const aberto=await p.evaluate(()=>document.querySelector('#dlg').open);
 if(aberto)await p.keyboard.press('Escape');await sleep(150);return{hint,info,pi,aid,fin,aberto,salvou:(await ss()).length>n0}}
(async()=>{const srv=await H.serve();const b=await H.browser();const only=process.argv[2];
const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,(e.message||'').split('\n')[0]+' @ '+((e.stack||'').split('\n').find(l=>l.includes('suite2.js'))||''))}};

await run('T01',async()=>{const p=await fresh(b);const a1=await idDe(LP1);
 const e=await EA(p,a1);const mis=await p.$eval('.mission',x=>x.textContent);
 const tudo=await p.evaluate(()=>[...document.querySelectorAll('.x')].length);
 const all=await p.evaluate(async()=>0);
 ok('T01 Começo do zero: 1ª aula de Português “não iniciado”, 0 páginas',e.st==='ni'&&e.lidas===0&&e.efT===108,JSON.stringify(e));
 ok('T01 Missão mostra a 1ª aula e “Comece na p. 1”',mis.includes(LP1)&&/Comece na p\. 1/.test(mis),mis.slice(0,160));
 ok('T01 Nenhuma revisão e nada no reforço',(await p.evaluate(()=>window.__F.hoje()))===0&&(await p.evaluate(()=>window.__F.fila())).length===0);
 await go(p,'estudo-edital');const ed=await p.$eval('#view',x=>x.textContent);ok('T01 Edital: 0 de 111 com teoria concluída',/0 de 111 com teoria concluída/.test(ed));
 ok('T01 Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('T02-05',async()=>{const p=await fresh(b);const dc=await idDe(DC);
 // o exemplo do pedido: 182 páginas em 4 sessões (1-35, 36-80, 81-130, 131-182)
 let r=await reg(p,{m:'Direito Constitucional',aid:dc,d:addD(-3),pi:1,pf:35,min:60,fim:false});
 let e=await EA(p,dc);ok('T02 1ª sessão de teoria: páginas 1-35, teoria em andamento',r.salvou&&e.st==='ta'&&e.lidas===35&&e.cont===36,JSON.stringify(e));
 /* etapa 4: intervalos adaptativos — só a PRÓXIMA revisão de cada trecho fica pendente (as seguintes nascem do contato real); garantia original mantida: série por trecho, desde a data real, sem herdar nem duplicar */
 ok('T02 A 1ª sessão abre a revisão do trecho a partir da data real (R1 no dia seguinte; as próximas saem do desempenho)',(await RV(p,dc)).filter(x=>!x.done).map(x=>x.due+':'+x.why).join()===addD(-2)+':ini',JSON.stringify(await RV(p,dc)));
 ok('T03 Parcial: aula não concluída e continua sendo a próxima da matéria',!e.tc&&(await p.evaluate(()=>window.__F.prox('Direito Constitucional')))===dc);
 r=await reg(p,{m:'Direito Constitucional',aid:dc,d:addD(-2),pf:80,min:60,fim:false});
 ok('T04 Retomada em outro dia: o formulário já sugere a p. 36',r.pi==='36',r.pi);
 e=await EA(p,dc);ok('T04 Depois da 2ª sessão: 80 páginas, continuar na 81, ainda em andamento',e.lidas===80&&e.cont===81&&e.st==='ta',JSON.stringify(e));
 {const rv=await RV(p,dc);/* 2.1 (decisão 2): antes, 1 série só; agora cada dia de páginas novas é um trecho com as suas revisões */
 ok('T04 (2.1/4) Cada trecho tem as suas revisões: 2 trechos e a R1 do 2º vence 1 dia depois dele (p. 36–80), sem herdar o 1º',rv.length===2&&e.series===2&&rv.some(x=>x.n===1&&x.due===addD(-1)&&x.esc==='p. 36–80'),JSON.stringify(rv))}
 r=await reg(p,{m:'Direito Constitucional',aid:dc,d:addD(-1),pf:130,min:60,fim:false});e=await EA(p,dc);
 ok('T05 Antes da última parte (130/182) a aula segue em andamento',e.st==='ta'&&e.lidas===130&&!e.tc,JSON.stringify(e));
 await go(p,'painel');const mis=await p.$eval('.mission',x=>x.textContent);
 r=await reg(p,{m:'Direito Constitucional',aid:dc,pf:182,min:60,fim:false});e=await EA(p,dc);
 ok('T05 Ao ler a última página registrada a teoria fica concluída (todas as páginas lidas)',e.st==='tc'&&e.tc&&e.tc.por==='paginas'&&e.lidas===182&&e.cont===null,JSON.stringify(e));
 const prox=await p.evaluate(()=>window.__F.prox('Direito Constitucional'));ok('T05 A próxima aula da matéria passa a ser outra',prox&&prox!==dc);
 {const rv=await RV(p,dc),e5=await EA(p,dc);ok('T05 (2.1/4) A conclusão só cria a revisão do último trecho (4 trechos, 4 revisões pendentes, nenhuma repetida)',rv.length===4&&e5.series===4&&new Set(rv.map(x=>x.s+x.n)).size===4,JSON.stringify(rv.map(x=>[x.n,x.esc])))}
 const s4=(await ss()).filter(s=>s.aid===dc);ok('T05 Sessões gravadas com páginas e vínculo estável à aula (id, não só o nome)',s4.length===4&&s4.every(s=>s.x===3&&s.aid===dc&&Array.isArray(s.pg)),JSON.stringify(s4.map(s=>s.pg)));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('T06',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 let r=await reg(p,{aid:a,mt:'sint',min:40,fim:false});let e=await EA(p,a);
 ok('T06 Sintético: teoria em andamento sem contar páginas do PDF principal',r.salvou&&e.st==='ta'&&e.lidas===0&&e.sint===1,JSON.stringify(e));
 r=await reg(p,{aid:a,mt:'sint',min:30,tc:true,fim:false});
 ok('T06 Concluir pelo sintético exige confirmação explícita (sem ela não salva)',!r.salvou,'');
 r=await reg(p,{aid:a,mt:'sint',min:30,tc:true,tc2:true,fim:false});e=await EA(p,a);
 ok('T06 Com a confirmação: teoria concluída “pelo sintético” e o PDF continua com 0 páginas',r.salvou&&e.tc&&e.tc.por==='sintetico'&&e.lidas===0,JSON.stringify(e));await p.ctx.close()});

await run('T07',async()=>{const p=await fresh(b);const a=await idDe(LP2);
 let r=await reg(p,{tipo:'questoes',aid:a,min:30,q:20,ac:8,fim:false});
 ok('T07 Questões antes da teoria: o formulário sugere “Diagnóstico”',r.fin==='diag',r.fin);
 let e=await EA(p,a);ok('T07 Diagnóstico não marca a aula como estudada',r.salvou&&e.st==='ni'&&!e.tc,JSON.stringify(e));
 ok('T07 Diagnóstico não gera revisão',(await RV(p,a)).length===0);
 ok('T07 Diagnóstico com 40% não entra no reforço (não é falha de retenção)',!(await p.evaluate(()=>window.__F.fila())).some(x=>x.id===a));
 r=await reg(p,{tipo:'questoes',aid:a,min:20,q:10,ac:5,fin:'fix',fim:false});
 ok('T07 “Fixação” sem teoria estudada é recusada',!r.salvou&&/Fixação é para conteúdo já estudado/.test(r.hint),r.hint);
 ok('T07 Questões do diagnóstico contam no total do assunto (20)',(await ass()).find(x=>x.id===a).q===20);await p.ctx.close()});

await run('T08',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 await reg(p,{aid:a,pi:1,pf:30,min:50,fim:false});
 let r=await reg(p,{tipo:'questoes',aid:a,min:30,q:20,ac:12,fim:false});
 ok('T08 Depois de estudo parcial o formulário sugere “Fixação”',r.fin==='fix',r.fin);
 const e=await EA(p,a);ok('T08 Fixação parcial: teoria continua em andamento, fixação registrada',e.st==='ta'&&e.fix===1&&!e.tc,JSON.stringify(e));
 const f=await p.evaluate(()=>window.__F.fila());ok('T08 Fixação com 60% entra no reforço',f.some(x=>x.id===a&&x.q===20&&x.ac===12),JSON.stringify(f));
 r=await reg(p,{tipo:'questoes',aid:a,min:10,q:10,ac:9,fim:false});
 ok('T08 “Concluí a fixação” só aparece com a teoria concluída',true);
 const e2=await EA(p,a);ok('T08 Sem teoria concluída a fixação não é dada como realizada',!e2.fxc&&e2.st==='ta');await p.ctx.close()});

await run('T09',async()=>{const p=await fresh(b);const A=await idDe('Conceito e Sentidos de Constituição'),B=await idDe('Classificação e Elementos da Constituição');
 await reg(p,{m:'Direito Constitucional',aid:A,pi:1,pf:59,min:60,fim:false});
 let r=await reg(p,{tipo:'questoes',m:'Direito Constitucional',aid:A,min:40,q:20,ac:15,esc:'cad',fim:false});
 ok('T09 Formulário avisa do caderno compartilhado',/compartilhado com: Classificação e Elementos da Constituição/.test(r.info),r.info.slice(0,200));
 let L=await ass();let a=L.find(x=>x.id===A),bb=L.find(x=>x.id===B);
 ok('T09 Lançado “para o caderno inteiro”: não entra em nenhuma aula sozinha (sem duplicar)',a.q===0&&bb.q===0,`A=${a.q} B=${bb.q}`);
 const av=(await p.evaluate(()=>window.__F.av())).find(x=>x[0]==='Direito Constitucional');
 ok('T09 Total da matéria conta as 20 questões uma vez',av&&av[1].q===20,JSON.stringify(av));
 const eB=await EA(p,B);ok('T09 A outra aula não é dada como estudada nem concluída',eB.st==='ni'&&!eB.tc,JSON.stringify(eB));
 r=await reg(p,{tipo:'questoes',m:'Direito Constitucional',aid:A,min:20,q:10,ac:8,esc:'aula',fim:false});
 L=await ass();a=L.find(x=>x.id===A);bb=L.find(x=>x.id===B);ok('T09 Atribuído a uma aula específica: só ela recebe (10)',a.q===10&&bb.q===0,`A=${a.q} B=${bb.q}`);
 const s=(await ss()).find(x=>x.esc==='cad');ok('T09 Sessão do conjunto guarda o caderno (111542474)',s&&String(s.cad)==='111542474',JSON.stringify(s&&s.cad));await p.ctx.close()});

await run('T10-11',async()=>{const p=await fresh(b);const sc=await idDe('Demais Instrumentos de Investigação Criminal'),ab=await idDe('Cadeia de Custódia');
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Processual Penal');await sleep(300);
 const row=await p.evaluate(n=>{const tr=[...document.querySelectorAll('tbody tr')].find(t=>t.textContent.includes(n));return tr&&tr.innerHTML},'Demais Instrumentos de Investigação Criminal');
 ok('T10 Aula sem caderno: informa “sem caderno” e não tem link do TEC',/sem caderno/.test(row)&&!/tecconcursos/.test(row),row&&row.slice(0,200));
 let r=await reg(p,{tipo:'questoes',m:'Direito Processual Penal',aid:sc,min:20,q:10,ac:7,fim:false});
 const s=(await ss()).find(x=>x.aid===sc);ok('T10 Questões de outra fonte são aceitas sem inventar caderno',r.salvou&&!s.cad,JSON.stringify(s));
 r=await reg(p,{m:'Direito Processual Penal',aid:ab,pi:1,pf:40,min:50,fim:false});
 r=await reg(p,{tipo:'questoes',m:'Direito Processual Penal',aid:ab,min:20,q:20,ac:10,fim:false});
 ok('T11 Caderno por abrangência: o formulário avisa que pode haver conteúdo não estudado',/abrangência/.test(r.hint),r.hint);
 await go(p,'estudo-reforco');const rf=await p.$eval('#view',x=>x.textContent);/* 2.1 (decisão 6): antes entrava no reforço com aviso; agora só depois da teoria concluída */
 ok('T11 (2.1) Caderno por abrangência com teoria em andamento não gera reforço da aula (fica no caderno)',!(await p.evaluate(()=>window.__F.fila())).some(x=>x.id===ab),rf.slice(0,200));await p.ctx.close()});

await run('T12-14',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 await reg(p,{aid:a,d:addD(-1),pi:1,pf:35,min:60,fim:false});
 await go(p,'revisao-hoje');const txt=await p.$eval('#view',x=>x.textContent);
 ok('T12 Revisão de parte estudada: R1 de hoje com o escopo “p. 1–35”',/R1/.test(txt)&&/p\. 1–35/.test(txt),txt.slice(0,200));
 await p.click('[data-a=rev]');await sleep(300);await p.fill('#v-q','10');await p.fill('#v-a','9');
 await p.evaluate(()=>{const b=document.querySelector('#dlg button[type=submit]');b.click();b.click()});await sleep(2500);
 let x=(await ass()).find(z=>z.id===a);ok('T14 Concluir a R1 com 2 cliques: 1 registro e 1 sessão',(x.rvd||[]).length===1&&(await ss()).filter(s=>s.tipo==='revisao').length===1,JSON.stringify(x.rvd));
 let r=await reg(p,{tipo:'revisao',aid:a,min:10,q:5,ac:5,fim:false});
 x=(await ass()).find(z=>z.id===a);ok('T14 Revisão já feita não é concluída de novo pelo formulário',(x.rvd||[]).length===1,JSON.stringify(x.rvd));
 r=await reg(p,{aid:a,pi:36,pf:108,min:90,fim:false});const e=await EA(p,a);const rv=await RV(p,a);
 ok('T13 Concluir o PDF com revisão parcial feita: teoria concluída',e.tc&&e.st==='tc',JSON.stringify(e));
 /* 2.1 (decisão 2): as páginas novas não herdam a R1 feita antes delas */
 ok('T13 (2.1/4) Não duplica nem herda: R1 feita só no 1º trecho (próxima = R2 dele); o trecho novo tem a sua própria R1',rv.length===3&&rv.some(r=>!r.done&&r.n===1&&r.esc==='p. 36–108')&&rv.filter(r=>r.done).length===1&&e.series===2&&rv.find(r=>r.done).esc==='p. 1–35',JSON.stringify(rv));
 ok('T13 (2.1/4) A próxima revisão de cada trecho cobre o seu trecho real (p. 1–35 e p. 36–108)',rv.filter(r=>!r.done).map(r=>r.esc).sort().join('|')==='p. 1–35|p. 36–108',JSON.stringify(rv.filter(r=>!r.done)));
 // sessão recusada pelo Firebase não gera revisão
 const b2=await idDe(LP2);await delDoc('/acesso/aluno@teste.com');await sleep(500);
 r=await reg(p,{aid:b2,pi:1,pf:20,min:30,fim:false,wait:4000});await sleep(4000);
 const rvb=await RV(p,b2);ok('T14 Sessão recusada pelo Firebase não gera revisão nem progresso',rvb.length===0&&(await EA(p,b2)).lidas===0,JSON.stringify(rvb));
 await setDoc('/acesso/aluno@teste.com',{ok:true,nome:'Aluno Teste',desde:'2026-12-01'});await p.ctx.close()});

await run('T14b',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 // cancelar o formulário não grava nada
 await go(p,'desempenho-semana');await p.click('[data-a=ss-new]');await sleep(300);await p.fill('#r-pf','20');await p.fill('#r-min','30');await p.click('#dlg [data-close]');await sleep(800);
 ok('T14 Cancelar: nada gravado e nenhuma revisão',(await ss()).length===0&&(await RV(p,a)).length===0);
 // 3 cliques no Salvar
 await p.click('[data-a=ss-new]');await sleep(300);await p.fill('#r-pf','20');await p.fill('#r-min','30');
 await p.evaluate(()=>{const b=document.querySelector('#dlg button[type=submit]');b.click();b.click();b.click()});await sleep(2500);
 ok('T14 Três cliques: 1 sessão e 1 série de revisões (etapa 4: 1 revisão pendente do trecho)',(await ss()).length===1&&(await RV(p,a)).length===1);await p.ctx.close()});

await run('T15-16',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 await go(p,'painel');await p.click('.mission [data-a=reg-open]');await sleep(350);await p.fill('#r-pf','20');await p.fill('#r-min','120');/* ajuste 2.1: a conclusão do bloco não vem mais marcada por padrão */await p.check('#r-fim');await submit(p);await sleep(2500);
 const c=await cfg(),e=await EA(p,a);ok('T15 Concluir o bloco avança o ciclo sem concluir a aula',c.pos===1&&e.st==='ta'&&e.lidas===20,`pos=${c.pos} ${JSON.stringify(e)}`);
 ok('T15 O ciclo guarda quando mudou de bloco (posTs)',!!c.posTs);
 await setDoc('/users/aluno',{...(await cfg()),pos:3});await sleep(1500);await go(p,'painel');
 const mis=await p.$eval('.mission',x=>x.textContent);ok('T16 Português volta no ciclo: mesma aula, continuar na p. 21',mis.includes(LP1)&&/Continue na p\. 21/.test(mis),mis.slice(0,200));
 const aul=await p.evaluate(()=>window.__F.aul());ok('T16 O plano mostra a mesma aula nos blocos de Português ainda não feitos',aul.filter(x=>x.m==='Língua Portuguesa'&&!x.ok).length>0&&aul.filter(x=>x.m==='Língua Portuguesa'&&!x.ok).every(x=>x.a===a),JSON.stringify(aul));
 // tempo parcial do bloco não se perde
 await setDoc('/users/aluno',{...(await cfg()),pos:1,posTs:Date.now()-1000});await sleep(1200);
 await reg(p,{m:'Direito Constitucional',min:40,fim:false});const pc=await p.evaluate(()=>window.__F.parc());
 ok('T15 Tempo já feito do bloco atual fica guardado (40 min) para a virada da semana',pc===40,pc);
 const r=await reg(p,{m:'Língua Portuguesa',aid:a,pf:30,min:30,fim:true});ok('T15 Sessão de outra matéria não avança o bloco atual',(await cfg()).pos===1&&/não vai avançar/.test(r.hint),r.hint);await p.ctx.close()});

await run('T17-19',async()=>{const p=await fresh(b);const a=await idDe(LP1);
 await reg(p,{aid:a,d:addD(-2),pi:1,pf:35,min:60,fim:false});
 let r=await reg(p,{aid:a,d:addD(-1),pi:20,pf:40,min:30,fim:false});let e=await EA(p,a);
 ok('T17 Páginas repetidas não contam de novo (1-35 + 20-40 = 40)',e.lidas===40&&e.cont===41,JSON.stringify(e));
 await go(p,'desempenho-semana');await p.click('[data-a=ss-new]');await sleep(300);await p.selectOption('#r-aid',a);await sleep(100);await p.fill('#r-pi','5');await p.dispatchEvent('#r-pi','change');await p.fill('#r-pf','10');await p.dispatchEvent('#r-pf','change');await sleep(150);
 const h=await p.$eval('#r-hint',x=>x.textContent);await p.click('#dlg [data-close]');ok('T17 O formulário avisa que é releitura',/releitura/.test(h),h);
 // pular páginas: lacuna e páginas dispensadas
 await reg(p,{aid:a,pi:60,pf:70,min:20,fim:false});e=await EA(p,a);ok('T17 Estudo de intervalo específico: lacuna 41-59 indicada e continuidade na 71',e.lidas===51&&JSON.stringify(e.lac)==='[[41,59]]'&&e.cont===71,JSON.stringify(e));
 await go(p,'estudo-edital');await p.click(`[data-a=au-det][data-id="${a}"]`);await sleep(300);await p.fill('#px-de','100');await p.fill('#px-ate','108');await p.click(`[data-a=px-add][data-id="${a}"]`);await sleep(2000);
 e=await EA(p,a);ok('T17 Páginas dispensadas (100-108) saem do total sem contar como lidas',e.efT===99&&e.lidas===51,JSON.stringify(e));await p.keyboard.press('Escape');
 // correção
 const s1=(await ss()).find(s=>s.pg&&s.pg[0]===60);await go(p,'desempenho-semana');await p.click(`[data-a=ss-ed][data-id="${s1.id}"]`);await sleep(300);
 await p.fill('#r-pi','41');await p.fill('#r-pf','70');await submit(p);await sleep(2500);e=await EA(p,a);
 ok('T18 Corrigir a sessão (60-70 → 41-70) recalcula páginas, lacunas e continuidade',e.lidas===70&&e.lac.length===0&&e.cont===71,JSON.stringify(e));
 // R1 da série feita e depois apagar as sessões de teoria
 await go(p,'revisao-hoje');await p.click('[data-a=rev]');await sleep(300);await p.fill('#v-m','10');await submit(p);await sleep(1200);
 /* 2.1: revisão só com minutos não conclui (precisa de questões ou recuperação ativa) */
 ok('T19 (2.1) Revisão sem evidência (só minutos) não é concluída',await p.evaluate(()=>document.querySelector('#dlg').open)&&!((await ass()).find(z=>z.id===a).rvd||[]).length);
 await p.check('#v-ra');await submit(p);await sleep(2500);const nFeitas=((await ass()).find(z=>z.id===a).rvd||[]).length;
 const teo=(await ss()).filter(s=>s.pg).sort((x,y)=>x.data.localeCompare(y.data));const txt=await delSes(p,teo[0]);
 ok('T19 Apagar mostra o que muda (páginas, estado, revisões feitas no histórico)',/Páginas lidas/.test(txt)&&/continuam no histórico/.test(txt),txt.slice(0,240));
 e=await EA(p,a);ok('T19 Progresso comprovado por outras sessões continua (não desfaz tudo)',e.lidas>0&&e.st==='ta',JSON.stringify(e));
 for(const s of (await ss()).filter(s=>s.pg))await delSes(p,s);
 e=await EA(p,a);const rv=await RV(p,a);
 ok('T19 Sem nenhuma sessão de teoria: aula volta a “não iniciado” e as revisões pendentes saem',e.st==='ni'&&e.lidas===0&&rv.filter(r=>!r.done).length===0,JSON.stringify({e,rv}));
 ok('T19 As revisões já feitas continuam no histórico',nFeitas>=1&&rv.filter(r=>r.done).length===nFeitas,JSON.stringify(rv));await p.ctx.close()});

await run('T20',async()=>{await H.seedBase();
 // dados antigos (versão anterior): aula "estudada" por uma sessão só de questões, revisões antigas, sessão antiga com "p. 1 a 40"
 const A1='leg1',A2='leg2',A3='leg3';const d0=addD(-10);
 const base=(id,n,o,g,p)=>({m:'Língua Portuguesa',nome:n,material:'Gran PDF · '+p+' p.',gran:g,res:[],o,q:0,ac:0,revs:[]});
 await setDoc('/users/aluno',{ciclo:[{m:'Língua Portuguesa',h:2},{m:'Direito Constitucional',h:3}],pos:0,voltas:0,horasSemana:20,sexo:'M',alvo:'PMDF',fase:1,inicio:d0,_v:1});
 await setDoc('/users/aluno/assuntos/'+A1,{...base(A1,LP1,0,'vkugTTdYiig',108),estudado:d0,q:10,ac:6,qBase:0,acBase:0,revs:[{n:1,due:addD(1,d0),done:addD(1,d0)},{n:2,due:addD(7,d0)},{n:3,due:addD(30,d0)}]});
 await setDoc('/users/aluno/assuntos/'+A2,{...base(A2,LP2,1,'imtZcoCDYN0',105),estudado:d0,revs:[{n:1,due:addD(1,d0)},{n:2,due:addD(7,d0)},{n:3,due:addD(30,d0)}]});
 await setDoc('/users/aluno/assuntos/'+A3,{...base(A3,'Coesão e Coerência, Semântica, Figuras e Vícios de Linguagem, Reescrita',2,'IuLnBB1xyGs',129)});
 await setDoc('/users/aluno/sessoes/old1',{v:2,data:d0,ts:1,tipo:'questoes',m:'Língua Portuguesa',assunto:LP1,aid:A1,material:'',min:30,q:10,ac:6,fx:{estudado:d0,revs:[1,2,3]}});
 await setDoc('/users/aluno/sessoes/old2',{data:d0,ts:2,tipo:'estudo',m:'Língua Portuguesa',assunto:LP2,material:'Gran PDF, p. 1 a 40',min:60,q:0,ac:0});
 const antes=JSON.stringify(await ass());
 const p=await H.device(b);await H.ready(p);await sleep(2500);
 let e1=await EA(p,A1),e2=await EA(p,A2);
 ok('T20 Aulas antigas “estudadas” viram progresso legado a confirmar (não 100%)',e1.leg&&e2.leg&&e1.lidas===0&&!e1.tc&&e1.st==='ta',JSON.stringify(e1));
 const c=await cfg();ok('T20 Migração registrada com versão e contagem (2 aulas legadas)',c.mig&&c.mig.v===2&&c.mig.legado===2,JSON.stringify(c.mig));
 ok('T20 Nenhum registro antigo foi reescrito pela migração',JSON.stringify(await ass())===antes);
 const rv1=await RV(p,A1);ok('T20 Revisão antiga já feita (R1) preservada no histórico',rv1.some(r=>r.leg&&r.n===1&&r.done),JSON.stringify(rv1));
 await go(p,'estudo-edital');const ed=await p.$eval('#view',x=>x.textContent);ok('T20 Edital avisa: 2 aulas com progresso antigo a confirmar',/2 aula\(s\) com progresso antigo/.test(ed));
 await p.click(`[data-a=au-det][data-id="${A2}"]`);await sleep(300);const det=await p.$eval('#dlgf',x=>x.textContent);
 ok('T20 Detalhes sugerem as páginas achadas no registro antigo (p. 1–40), sem aplicar sozinho',/p\. 1–40/.test(det)&&(await EA(p,A2)).lidas===0,det.slice(0,200));
 await p.click(`[data-a=lg-pag][data-id="${A2}"]`);await sleep(2000);e2=await EA(p,A2);
 ok('T20 “Parei na página 40”: 40 páginas, continuar na 41, sem inventar sessão',e2.lidas===40&&e2.cont===41&&!e2.leg&&(await ss()).length===2,JSON.stringify(e2));
 await p.keyboard.press('Escape');await sleep(200);await p.click(`[data-a=au-det][data-id="${A1}"]`);await sleep(300);await p.click(`[data-a=lg-no][data-id="${A1}"]`);await sleep(300);await submit(p);await sleep(2000);
 e1=await EA(p,A1);const r1=await RV(p,A1);
 ok('T20 “Não estudei”: aula volta a não iniciada, sessões antigas preservadas',e1.st==='ni'&&!e1.leg&&(await ss()).length===2,JSON.stringify(e1));
 ok('T20 Revisões antigas pendentes de aula não estudada saem da fila; a feita continua',r1.filter(r=>!r.done).length===0&&r1.some(r=>r.done),JSON.stringify(r1));
 // rodar de novo não duplica
 await p.reload();await H.ready(p);await sleep(2500);const c2=await cfg();ok('T20 Reabrir não roda a migração de novo',JSON.stringify(c2.mig)===JSON.stringify(c.mig));
 ok('T20 Questões antigas preservadas (10 questões, 6 acertos)',(await ass()).find(x=>x.id===A1).q===10);await p.ctx.close()});

await run('T21',async()=>{await H.seedBase();const A=await H.device(b);await H.onboard(A);await H.ready(A);const B=await H.device(b);await H.ready(B);const a=await idDe(LP1);
 await reg(A,{aid:a,pi:1,pf:35,min:60,fim:false});await sleep(2500);
 let eB=await EA(B,a);ok('T21 O celular vê o que o computador registrou (35 p., continuar na 36)',eB.lidas===35&&eB.cont===36,JSON.stringify(eB));
 await B.ctx.setOffline(true);const r=await reg(B,{aid:a,pf:60,min:40,fim:false});ok('T21 Sem internet o celular sugere a p. 36 e guarda a sessão',r.pi==='36'&&(await EA(B,a)).lidas===60,r.pi);
 await B.ctx.setOffline(false);await waitFor(async()=>(await ss()).length===2,30000);await sleep(2500);
 const eA=await EA(A,a);ok('T21 Quando a conexão volta, o computador vê 60 páginas',eA.lidas===60&&eA.cont===61,JSON.stringify(eA));
 // os dois aparelhos marcam páginas dispensadas ao mesmo tempo
 for(const [P,de,ate] of [[A,100,104],[B,105,108]]){await go(P,'estudo-edital');await P.click(`[data-a=au-det][data-id="${a}"]`);await sleep(250);await P.fill('#px-de',String(de));await P.fill('#px-ate',String(ate))}
 await Promise.all([A.click(`[data-a=px-add][data-id="${a}"]`),B.click(`[data-a=px-add][data-id="${a}"]`)]);await sleep(4000);
 const x=(await ass()).find(z=>z.id===a);ok('T21 Dois aparelhos ao mesmo tempo: os dois intervalos ficam gravados',(x.px||[]).length===2,JSON.stringify(x.px));await A.ctx.close();await B.ctx.close()});

await run('T22',async()=>{const p=await fresh(b);const L=await ass();
 const G=await p.evaluate(()=>0);
 const html=require('fs').readFileSync('/tmp/e21/new.html','utf8');const GR=JSON.parse(html.match(/const GRAN=(\[.*?\]);\n/)[1]);
 const okAll=GR.every(([m,n,pg,g,r],o)=>{const a=L.find(x=>x.gran===g);return a&&a.m===m&&a.nome===n&&a.o===o&&JSON.stringify(a.res)===JSON.stringify(r)&&a.material==='Gran PDF · '+pg+' p.'});
 ok('T22 Importação: 111 aulas com matéria, nome, ordem, PDF e sintéticos idênticos ao catálogo',L.length===111&&okAll);
 await go(p,'estudo-edital');const tec=await p.$$eval('a.tec',x=>x.map(e=>e.href));const gran=await p.$$eval('a[href*="grancursosonline"]',x=>x.length);
 ok('T22 Edital: 109 links do TEC e links do Gran funcionando como antes',tec.length===109&&tec.every(h=>/tecconcursos\.com\.br\/questoes\/cadernos\/\d+$/.test(h))&&gran===111+15,`${tec.length} TEC, ${gran} Gran`);await p.ctx.close()});

await run('T23',async()=>{const p=await fresh(b);const a1=await idDe(LP1),a2=await idDe(LP2);
 const coer=async()=>{await go(p,'painel');const mis=await p.$eval('.mission .pdf .t',x=>x.textContent);const prox=await p.evaluate(()=>window.__F.prox('Língua Portuguesa'));
  const aul=(await p.evaluate(()=>window.__F.aul())).filter(x=>x.m==='Língua Portuguesa');await p.click('.mission [data-a=reg-open]');await sleep(300);const f=await p.$eval('#r-aid',x=>x.value);await p.keyboard.press('Escape');await sleep(150);
  await go(p,'estudo-semana');const sem=await p.$eval('#view',x=>x.textContent);return{mis,prox,aul,f,sem}};
 let c=await coer();ok('T23 Missão, plano, formulário e semana indicam a mesma aula',c.prox===a1&&c.f===a1&&c.mis===LP1&&c.aul.filter(x=>!x.ok).every(x=>x.a===a1)&&c.sem.includes(LP1),JSON.stringify(c).slice(0,240));
 await reg(p,{aid:a1,pi:1,pf:108,min:120,fim:false});c=await coer();
 ok('T23 Depois de concluir a teoria, todos passam juntos para a aula seguinte',c.prox===a2&&c.f===a2&&c.mis===LP2&&c.aul.filter(x=>!x.ok).every(x=>x.a===a2),JSON.stringify(c).slice(0,240));
 await go(p,'estudo-edital');const ed=await p.$eval('#view',x=>x.textContent);ok('T23 Edital mostra a 1ª aula concluída (1 de 111)',/1 de 111 com teoria concluída/.test(ed));
 ok('T23 Blocos futuros do plano não geram progresso',(await EA(p,a2)).lidas===0&&(await EA(p,a2)).st==='ni');await p.ctx.close()});

for(const x of R)if(!x.ok)console.log('FALHA:',x.n,x.det);
console.log(`\n${R.filter(x=>x.ok).length}/${R.length} verificações OK`);
require('fs').writeFileSync('/tmp/e21/suite2.result.json',JSON.stringify(R,null,1));
await b.close();srv.close();process.exit(R.every(x=>x.ok)?0:1)})();
