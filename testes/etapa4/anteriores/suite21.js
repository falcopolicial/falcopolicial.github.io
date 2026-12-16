// Etapa 2.1: estudo guiado, registro livre, lei seca e revisões por trecho. Contas e dados fictícios, emulador.
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,go,submit}=H;const fs=require('fs');
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,220):''))};
const ss=()=>list('/users/aluno/sessoes');const ass=()=>list('/users/aluno/assuntos');const cfg=()=>getDoc('/users/aluno');
const T=new Date();const pad=n=>String(n).padStart(2,'0');const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=ds(T);const addD=n=>{const d=new Date(T);d.setDate(d.getDate()+n);return ds(d)};
const LP1='Compreensão e Interpretação de Textos',DC='Direitos e Deveres Individuais e Coletivos',DC2='Teoria Geral dos Direitos e Garantias Fundamentais';
async function fresh(b,o){await H.seedBase();const p=await H.device(b,undefined,o);await H.onboard(p);await H.ready(p);return p}
const idDe=async nome=>(await ass()).find(a=>a.nome===nome).id;
const EA=(p,id)=>p.evaluate(id=>window.__F.EA(id),id);const RV=(p,id)=>p.evaluate(id=>window.__F.revs(id),id);
const dlgOpen=p=>p.evaluate(()=>document.querySelector('#dlg').open);
async function irBloco(p,m){const c=await cfg();const i=c.ciclo.findIndex(x=>x.m===m);await setDoc('/users/aluno',{...c,pos:i,posTs:Date.now()});await waitFor(()=>p.evaluate(m=>window.__F.cfg().ciclo[window.__F.cfg().pos].m===m,m));await go(p,'painel');await sleep(300)}
async function etapa(p,t){return p.evaluate(t=>{const M=window.__F.ms();return M?M.et.findIndex(x=>x.t===t&&x.st==='pend'):-1},t)}
async function regLei(p,aid,m,todos=true,min=15){await go(p,'desempenho-semana');await p.click('[data-a=ss-new]');await sleep(300);await p.selectOption('#r-t','lei');await sleep(100);await p.selectOption('#r-m',m);await sleep(150);await p.selectOption('#r-aid',aid);await sleep(200);
 if(todos)await p.click('[data-a=lei-todos]');await p.fill('#r-min',String(min));const n0=(await ss()).length;await submit(p);await sleep(2000);if(await dlgOpen(p))await p.keyboard.press('Escape');return(await ss()).length>n0}
(async()=>{const srv=await H.serve();const b=await H.browser();const only=process.argv[2];
const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,(e.message||'').split('\n')[0]+' @ '+((e.stack||'').split('\n').find(l=>l.includes('suite21.js'))||''))}};

await run('N01-07',async()=>{const p=await fresh(b);const a=await idDe(LP1);const c0=await cfg();const bm=c0.ciclo[c0.pos].m;
 await go(p,'painel');const card=await p.$eval('.mission',x=>x.textContent);
 ok('N01 Painel mostra o que estudar, onde retomar e o botão “Iniciar missão”',/Iniciar missão/.test(card)&&card.includes(LP1)&&/Comece na p\. 1/.test(card)&&/h previstas/.test(card),card.slice(0,220));
 await p.click('[data-a=ms-ini]');await sleep(300);const M=await p.evaluate(()=>window.__F.ms());
 ok('N01 Missão iniciada sem escolher matéria, aula ou tipo: já vem com o bloco, a aula e as etapas',M&&M.m===bm&&M.aid===a&&M.et.some(x=>x.t==='pdf')&&M.it,JSON.stringify(M&&{m:M.m,aid:M.aid,et:M.et.map(x=>x.t),it:M.it}));
 let i=await etapa(p,'pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(2500);
 // N02/N23: atualizar a página no meio da etapa
 await p.reload();await H.ready(p);await sleep(1500);const M2=await p.evaluate(()=>window.__F.ms());
 ok('N02/N23 Atualizar a página no meio da etapa: missão, etapa ativa e tempo continuam',M2&&M2.id===M.id&&M2.at===i&&M2.et[i].seg>=2,JSON.stringify(M2&&{at:M2.at,seg:M2.et[i].seg}));
 await p.click('[data-a=ms-pause]');await sleep(1500);const s1=await p.evaluate(()=>window.__F.ms().et.find(x=>x.t==='pdf').seg);await sleep(1500);const s2=await p.evaluate(()=>window.__F.ms().et.find(x=>x.t==='pdf').seg);
 ok('N02 Pausar interrompe a contagem do tempo',Math.abs(s2-s1)<0.5,s1+' → '+s2);await p.click('[data-a=ms-pause]');await sleep(500);
 await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(400);const form=await p.$eval('#dlgf',x=>x.innerHTML);
 ok('N03 Concluir o estudo do PDF pede só a última página e o tempo (sem matéria, aula, tipo ou questões)',/g-pf/.test(form)&&!/r-m"|r-aid|r-t"|g-q/.test(form),form.slice(0,160));
 await p.fill('#g-pf','20');await p.fill('#g-min','45');await submit(p);await sleep(2500);
 let S=(await ss());let s=S.find(x=>x.ms===M.id&&x.tipo==='estudo');
 ok('N03 Sessão de teoria salva com a aula, as páginas 1–20, o tempo e o vínculo à missão',s&&s.aid===a&&s.pg[0]===1&&s.pg[1]===20&&s.min===45&&!s.q&&s.x===3,JSON.stringify(s));
 const c1=await cfg();/* ajuste 2.1: antes a 1ª etapa marcava o bloco como feito (ok); agora fica em andamento */
 ok('N03 (ajuste) A 1ª etapa deixa o bloco de hoje EM ANDAMENTO no plano (não concluído)',c1.planoMarks&&c1.planoMarks[M.it]&&c1.planoMarks[M.it].and===1&&!c1.planoMarks[M.it].ok,JSON.stringify(c1.planoMarks||{}));
 // N04 só questões
 i=await etapa(p,'q');ok('N04 A etapa de questões existe para a aula com caderno no TEC',i>=0);
 await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(300);await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(300);const fq=await p.$eval('#dlgf',x=>x.innerHTML);
 ok('N04 Questões pedem só quantidade, acertos e tempo (não pergunta página)',/g-q/.test(fq)&&/g-ac/.test(fq)&&!/g-pf/.test(fq));
 await p.fill('#g-q','10');await p.fill('#g-ac','8');await submit(p);await sleep(2500);
 s=(await ss()).find(x=>x.ms===M.id&&x.tipo==='questoes');let e=await EA(p,a);
 ok('N04 Questões salvas como fixação (a teoria já começou) sem mexer nas páginas',s&&s.q===10&&s.ac===8&&s.fin==='fix'&&e.lidas===20,JSON.stringify(s));
 // N05 atividade extraordinária
 const dp=await idDe('Lei Penal no Tempo e no Espaço');const pos0=(await cfg()).pos;
 await go(p,'painel');await p.click('.mission [data-a=reg-open]');await sleep(300);await p.selectOption('#r-m','Direito Penal');await sleep(150);await p.selectOption('#r-aid',dp);await sleep(150);
 const fimVis=await p.isVisible('#r-fim');await p.fill('#r-pi','1');await p.fill('#r-pf','10');await p.fill('#r-min','30');await submit(p);await sleep(2500);
 const c2=await cfg();s=(await ss()).find(x=>x.aid===dp);
 ok('N05 Atividade extraordinária entra no histórico (Direito Penal, p. 1–10)',s&&s.pg&&s.pg[1]===10);
 ok('N05 Ela não avança o ciclo nem marca outro bloco do plano',c2.pos===pos0&&!fimVis&&!s.item,JSON.stringify({pos:c2.pos,fimVis,item:s&&s.item}));
 // N06 concluir o bloco sem concluir a aula
 await go(p,'painel');await p.click('[data-a=ms-end]');await sleep(300);const fe=await p.$eval('#dlgf',x=>x.textContent);await p.check('#ms-av');await submit(p);await sleep(2500);
 const c3=await cfg();ok('N06 (ajuste) Com a conclusão confirmada, o bloco do plano fica concluído',c3.planoMarks[M.it]&&c3.planoMarks[M.it].ok===1,JSON.stringify(c3.planoMarks[M.it]));e=await EA(p,a);
 ok('N06 Encerrar a missão com “concluí o bloco” avança o ciclo uma vez',c3.pos===(pos0+1)%c3.ciclo.length&&/avançar o ciclo/.test(fe),c3.pos);
 ok('N06 A aula continua em andamento (o bloco acabou, a aula não)',e.st==='ta'&&!e.tc&&(await p.evaluate(()=>window.__F.ms()))===null,JSON.stringify(e));
 const last=(await ss()).filter(x=>x.ms===M.id).find(x=>x.fx&&x.fx.av);ok('N06 O avanço fica ligado a uma sessão da missão (apagar desfaz)',!!last);
 // N07 a matéria volta
 await irBloco(p,bm);const card2=await p.$eval('.mission',x=>x.textContent);
 ok('N07 No próximo contato com a matéria: mesma aula, continuar na p. 21',card2.includes(LP1)&&/Continue na p\. 21/.test(card2),card2.slice(0,200));
 await p.click('[data-a=ms-ini]');await sleep(300);const M3=await p.evaluate(()=>window.__F.ms());ok('N07 A nova missão é da mesma aula',M3.aid===a);
 // N14 abrir e fechar materiais não registra
 const n0=(await ss()).length;i=await etapa(p,'pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(300);await p.click(`[data-a=ms-skip][data-i="${i}"]`);await sleep(300);
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Constitucional');await sleep(300);const dc=await idDe(DC);await p.click(`[data-a=lei-ler][data-id="${dc}"]`);await sleep(1500);await p.keyboard.press('Escape');await sleep(300);
 ok('N14 Começar e pular uma etapa, abrir a lei e fechar: nenhum registro de estudo',(await ss()).length===n0&&(await EA(p,dc)).lei.lidas===0);
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N08-13',async()=>{const p=await fresh(b);const dc=await idDe(DC),dc2=await idDe(DC2);const A=await ass();const gid=n=>A.find(a=>a.nome===n).gran;
 const L=await p.evaluate(g=>window.__F.lei(g),gid(DC));
 ok('N08 Aula com lei: correspondência direta com o art. 5º da CF',L.c==='D'&&L.d[0][0]==='cf'&&L.k.every(k=>k.startsWith('cf:5')),JSON.stringify(L).slice(0,200));
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Constitucional');await sleep(300);await p.click(`[data-a=lei-ler][data-id="${dc}"]`);await waitFor(()=>p.$eval('#lei-r',x=>/Todos são iguais perante a lei/.test(x.textContent)),10000);
 const rd=await p.$eval('#lei-r',x=>x.innerHTML);
 ok('N08 O leitor mostra o texto oficial com a numeração original, a estrutura e a fonte',/Art\. 5º Todos são iguais perante a lei/.test(rd)&&/LXXVIII/.test(rd)&&/Dos Direitos e Deveres Individuais e Coletivos/.test(rd)&&/normas\.leg\.br/.test(rd)&&/conferido em/.test(rd));
 ok('N08 Só os dispositivos da aula (não traz o art. 6º)',!/Art\. 6º/.test(rd));await p.keyboard.press('Escape');await sleep(200);
 const lp=await idDe(LP1),L2=await p.evaluate(g=>window.__F.lei(g),gid(LP1));
 await go(p,'estudo-edital');await p.selectOption('#fM','Língua Portuguesa');await sleep(300);const rowLP=await p.evaluate(n=>[...document.querySelectorAll('tbody tr')].find(t=>t.textContent.includes(n)).innerHTML,LP1);
 ok('N09 Aula sem lei aplicável: “não aplicável” e sem botão de lei seca',L2.c==='N'&&!/lei-ler/.test(rowLP));
 const tc=await idDe('Teoria do Crime - Introdução'),L3=await p.evaluate(g=>window.__F.lei(g),gid('Teoria do Crime - Introdução'));
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Penal');await sleep(300);await p.click(`[data-a=au-det][data-id="${tc}"]`);await sleep(400);const det=await p.$eval('#dlgf',x=>x.textContent);await p.keyboard.press('Escape');
 ok('N10 Aula pendente de validação: sem botão de lei e com a pendência explicada',L3.c==='V'&&/Correspondência pendente/.test(det)&&!/abrir a lei seca/.test(det),det.slice(0,160));
 const da=await idDe('Conceito, Origem e Princípios do Direito Administrativo');await go(p,'estudo-edital');await p.selectOption('#fM','Direito Administrativo');await sleep(300);
 await p.click(`[data-a=lei-ler][data-id="${da}"]`);await waitFor(()=>p.$eval('#lei-r',x=>/9\.784/.test(x.textContent)),10000);const rd2=await p.$eval('#lei-r',x=>x.textContent);await p.keyboard.press('Escape');
 ok('N11 Aula ligada a várias normas: CF (art. 37) e Lei 9.784/99 (art. 2º) no mesmo leitor',/Constituição da República/.test(rd2)&&/Art\. 37/.test(rd2)&&/Lei nº 9\.784/.test(rd2)&&/Art\. 2º/.test(rd2));
 // N12/N13 leitura da lei
 const ok1=await regLei(p,dc,'Direito Constitucional',true,25);const e1=await EA(p,dc),e2=await EA(p,dc2);
 ok('N13 Leitura da lei registrada por dispositivo',ok1&&e1.lei.lidas===e1.lei.tot&&e1.lei.tot>1,JSON.stringify(e1.lei));
 /* etapa 4 (§9): a leitura de dispositivos confirmados passa a gerar a revisão DE CADA DISPOSITIVO lido (e só deles);
   a garantia original continua: não mexe no PDF, não inicia a teoria e não cria revisão de trecho de PDF. */
 {const rv=await RV(p,dc);ok('N13 Ler a lei não mexe no PDF, não inicia a teoria e não cria revisão de trecho; gera só a revisão de cada dispositivo lido (etapa 4)',e1.lidas===0&&e1.st==='ni'&&rv.length===e1.lei.lidas&&rv.every(r=>r.lei&&/^L:/.test(r.s)),JSON.stringify({lidas:e1.lidas,st:e1.st,rv:rv.map(r=>r.s)}))}
 /* ajuste 2.1: a outra aula do art. 5º (Teoria Geral) é provisória: a leitura não vira cobertura dela */
 ok('N12 (ajuste) Dispositivo compartilhado com aula provisória: não vira cobertura dela',e2.lei.sit==='prov'&&e2.lei.tot===0&&e2.lei.lidas===0,JSON.stringify(e2.lei));
 const av=await p.evaluate(()=>window.__F.av().find(x=>x[0]==='Direito Constitucional')[1]);
 ok('N12 Na matéria, cada dispositivo conta uma vez (sem somar duas vezes o art. 5º)',av.lL===e1.lei.tot&&av.lT>=av.lL,JSON.stringify({lL:av.lL,lT:av.lT}));
 await regLei(p,dc,'Direito Constitucional',true,10);const e3=await EA(p,dc);const av2=await p.evaluate(()=>window.__F.av().find(x=>x[0]==='Direito Constitucional')[1]);
 ok('N12 Reler os mesmos artigos não aumenta a cobertura',e3.lei.lidas===e1.lei.tot&&av2.lL===av.lL);
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N15-16',async()=>{const p=await fresh(b);const a=await idDe(LP1);const s=(id,data,pg)=>setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,data,ts:Date.parse(data+'T10:00'),tipo:'estudo',m:'Língua Portuguesa',assunto:LP1,aid:a,material:'',min:60,q:0,ac:0,mt:'pdf',pg,fx:{}});
 await s('t1',addD(-20),[1,35]);const A=(await ass()).find(x=>x.id===a);await setDoc('/users/aluno/assuntos/'+a,{...A,rvd:[{s:'t1',ses:['t1'],n:1,done:addD(-19),sid:'rvx'}]});
 await s('t2',addD(-1),[36,80]);await sleep(2500);const rv=await RV(p,a);
 ok('N15 Páginas novas estudadas 19 dias depois não herdam a R1 feita antes (têm R1 própria)',rv.some(r=>r.n===1&&r.esc==='p. 36–80'&&!r.done&&r.due===today)&&rv.some(r=>r.n===1&&r.esc==='p. 1–35'&&r.done),JSON.stringify(rv));
 ok('N15 O 1º trecho segue o seu calendário (R2 em 7 dias a partir dele, já vencida)',rv.some(r=>r.n===2&&r.esc==='p. 1–35'&&r.due===addD(-13)&&!r.done));
 const G=await p.evaluate(()=>window.__F.grupos());const g=G.find(x=>x.id===a);
 ok('N16 As duas revisões que vencem viram uma atividade só, cada uma com o seu trecho',G.length===1&&g&&g.rs.length===2&&g.rs.map(r=>r[2]).sort().join('|')==='p. 1–35|p. 36–80',JSON.stringify(G));
 await go(p,'revisao-hoje');await p.click('[data-a=rev]');await sleep(300);await p.fill('#v-q','10');await p.fill('#v-a','8');await submit(p);await sleep(2500);
 const x=(await ass()).find(z=>z.id===a);const novos=(x.rvd||[]).filter(r=>r.done===today);
 ok('N16 Concluir a atividade registra as duas revisões, cada uma com o escopo real',novos.length===2&&novos.some(r=>r.n===2&&r.pg[0].de===1&&r.pg[0].ate===35)&&novos.some(r=>r.n===1&&r.pg[0].de===36&&r.pg[0].ate===80),JSON.stringify(novos));
 ok('N16 Uma sessão de revisão só, ligada às duas',(await ss()).filter(s=>s.tipo==='revisao').length===1);
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N17',async()=>{const p=await fresh(b);const a=await idDe('Tipologias e Gêneros Textuais');const A=(await ass()).find(x=>x.id===a);const d0=addD(-12);
 await setDoc('/users/aluno/assuntos/'+a,{...A,estudado:d0,q:10,ac:6,revs:[{n:1,due:addD(-11),done:addD(-11)},{n:2,due:addD(-5)},{n:3,due:addD(18)}]});
 await setDoc('/users/aluno/sessoes/old1',{id:'old1',data:d0,ts:1,tipo:'estudo',m:'Língua Portuguesa',assunto:A.nome,material:'Gran PDF, p. 1 a 40',min:60,q:10,ac:6});await sleep(2500);
 let rv=await RV(p,a),e=await EA(p,a);
 ok('N17 Aula legada não confirmada: revisões antigas pendentes ficam suspensas (fora de “hoje”)',e.leg&&rv.filter(r=>!r.done).every(r=>r.susp)&&(await p.evaluate(()=>window.__F.hoje()))===0,JSON.stringify(rv));
 ok('N17 Nem viram reforço (60% em 10 questões antigas)',!(await p.evaluate(()=>window.__F.fila())).some(x=>x.id===a));
 ok('N17 O histórico continua (R1 feita)',rv.some(r=>r.done&&r.n===1));
 await go(p,'estudo-edital');await p.click(`[data-a=au-det][data-id="${a}"]`);await sleep(300);await p.fill('#lg-p','40');await p.click(`[data-a=lg-pag][data-id="${a}"]`);await sleep(2000);await p.keyboard.press('Escape');
 rv=await RV(p,a);ok('N17 Depois de confirmar onde parou, as revisões antigas voltam a valer',rv.filter(r=>!r.done).every(r=>!r.susp)&&(await p.evaluate(()=>window.__F.hoje()))===1,JSON.stringify(rv));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N18',async()=>{const p=await fresh(b);const a=await idDe('Cadeia de Custódia');const S0=(id,x)=>setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,ts:Date.now(),m:'Direito Processual Penal',assunto:'Cadeia de Custódia',aid:a,material:'',fx:{},...x});
 await S0('a1',{data:addD(-2),tipo:'estudo',mt:'pdf',pg:[1,40],min:60,q:0,ac:0});await S0('a2',{data:addD(-1),tipo:'questoes',min:30,q:20,ac:8,fin:'fix'});
 const A=(await ass()).find(x=>x.id===a);await setDoc('/users/aluno/assuntos/'+a,{...A,qBase:0,acBase:0,q:20,ac:8});await sleep(2500);
 ok('N18 Caderno por abrangência com teoria em andamento: 40% não gera reforço da aula',!(await p.evaluate(()=>window.__F.fila())).some(x=>x.id===a));
 const x=(await ass()).find(z=>z.id===a);ok('N18 Os resultados continuam guardados (20 questões, 8 acertos)',x.q===20&&x.ac===8);
 await S0('a3',{data:today,tipo:'estudo',mt:'pdf',pg:[41,100],min:60,q:0,ac:0});await sleep(2500);
 /* ajuste 2.1 (item 4): nem com a teoria concluída o caderno por abrangência gera reforço da aula */
 const xa=(await ass()).find(z=>z.id===a);ok('V05 Caderno abrangente após a teoria concluída: sem reforço da aula, números guardados no caderno',(await EA(p,a)).tc&&!(await p.evaluate(()=>window.__F.fila())).some(x=>x.id===a)&&xa.q===20&&xa.ac===8);
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N19',async()=>{const p=await fresh(b);const dc=await idDe(DC);await regLei(p,dc,'Direito Constitucional',true,20);let e=await EA(p,dc);const tot=e.lei.lidas;
 const s=(await ss()).find(x=>x.tipo==='lei');await go(p,'desempenho-semana');await p.click(`[data-a=ss-del][data-id="${s.id}"]`);await sleep(300);await submit(p);await sleep(2500);
 e=await EA(p,dc);ok('N19 Apagar a leitura da lei tira os dispositivos lidos (de '+tot+' para 0)',tot>0&&e.lei.lidas===0,JSON.stringify(e.lei));
 // missão: teoria + fim do bloco; apagar a sessão desfaz o avanço do ciclo e o progresso
 const lp=await idDe(LP1);const pos0=(await cfg()).pos;await go(p,'painel');await p.click('[data-a=ms-ini]');await sleep(300);const i=await etapa(p,'pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(300);await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(300);await p.fill('#g-pf','30');await submit(p);await sleep(2500);
 await p.click('[data-a=ms-end]');await sleep(300);await p.check('#ms-av');await submit(p);await sleep(2500);const pos1=(await cfg()).pos;
 const sm=(await ss()).find(x=>x.ms&&x.aid===lp);await go(p,'desempenho-semana');await p.click(`[data-a=ss-del][data-id="${sm.id}"]`);await sleep(300);const txt=await p.$eval('#dlgf',x=>x.textContent);await submit(p);await sleep(2500);
 e=await EA(p,lp);const pos2=(await cfg()).pos;
 ok('N19 Apagar a sessão da missão: páginas e estado recalculados, ciclo volta ao bloco',pos1!==pos0&&pos2===pos0&&e.lidas===0&&e.st==='ni'&&/ciclo volta/.test(txt),JSON.stringify({pos0,pos1,pos2,lidas:e.lidas}));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N20',async()=>{const p=await fresh(b);const g=await p.evaluate(()=>window.__F.gerar());const pl=await p.evaluate(()=>window.__F.plano());
 const revs=Object.values(g).flat().filter(x=>x.t==='rev'),revP=Object.values(pl.itens).flat().filter(x=>x.t==='rev');
 ok('N20 Iniciante sem histórico: nenhuma revisão reservada no plano da semana',revs.length===0&&revP.length===0,revs.length+'/'+revP.length);
 ok('N20 Nenhuma revisão para hoje e reforço vazio',(await p.evaluate(()=>window.__F.hoje()))===0&&(await p.evaluate(()=>window.__F.fila())).length===0);
 await go(p,'painel');const card=await p.$eval('.mission',x=>x.textContent);ok('N20 A missão não sugere revisão para quem ainda não estudou',!/Revisão/.test(card.split('Iniciar missão')[0]),card.slice(0,200));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N21',async()=>{const cp=require('child_process');const a=cp.execSync('python3 /tmp/e1/catalog.py /tmp/e1/new.html').toString(),d=cp.execSync('python3 /tmp/e1/catalog.py /tmp/e21/new.html').toString();
 ok('N21 Catálogo idêntico ao original (aulas, páginas, sintéticos, TEC, cadernos, tipos, anoMin, notas, ordem, ids)',a===d,d.slice(0,200));
 const s=fs.readFileSync('/tmp/e21/new.html','utf8'),o=fs.readFileSync('/tmp/e1/new.html','utf8');
 const line=(t,k)=>t.split('\n').find(l=>l.startsWith(k));ok('N21 Constantes GRAN e TEC intactas (byte a byte)',line(s,'const GRAN=')===line(o,'const GRAN=')&&line(s,'const TEC=')===line(o,'const TEC='));
 const L=JSON.parse(s.match(/^const LEI=(\{.*?\});$/m)[1]),G=JSON.parse(line(s,'const GRAN=').slice(11,-1));
 ok('N21 A associação LEI é separada e cobre as 111 aulas pelos ids originais',Object.keys(L).length===111&&G.every(g=>L[g[3]]),Object.keys(L).length)});

await run('N22',async()=>{const p=await fresh(b);await p.setViewportSize({width:390,height:844});const dc=await idDe(DC);const ovf=()=>p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
 await go(p,'painel');await p.click('[data-a=ms-ini]');await sleep(400);const o1=await ovf();await p.screenshot({path:'/tmp/e21/m-missao.png'});
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Constitucional');await sleep(300);await p.click(`[data-a=lei-ler][data-id="${dc}"]`);await sleep(1800);const o2=await ovf();await p.screenshot({path:'/tmp/e21/m-lei.png'});
 const w=await p.$eval('#dlg',x=>x.getBoundingClientRect().width);
 ok('N22 Celular (390 px): missão e leitor sem rolagem lateral',o1<=1&&o2<=1&&w<=390,JSON.stringify({o1,o2,w}));
 await p.setViewportSize({width:820,height:1180});await sleep(300);ok('N22 Tablet (820 px): leitor sem rolagem lateral',(await ovf())<=1);await p.screenshot({path:'/tmp/e21/t-lei.png'});
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('N24',async()=>{const p=await fresh(b);const dc=await idDe(DC);await regLei(p,dc,'Direito Constitucional',true,20);
 const q=await H.device(b);await H.ready(q);await sleep(1500);const e=await EA(q,dc);ok('N24 Outro aparelho vê a leitura da lei registrada no primeiro',e&&e.lei.lidas>0,JSON.stringify(e&&e.lei));
 await q.ctx.setOffline(true);await regLei(q,await idDe('Poder Executivo'),'Direito Constitucional',true,10);ok('N24 Sem internet: leitura fica guardada no aparelho',/aguardando internet/.test(await q.$eval('#sync',x=>x.textContent)));
 await q.ctx.setOffline(false);await waitFor(async()=>(await ss()).filter(s=>s.tipo==='lei').length===2,20000);ok('N24 Volta a internet: sincroniza sem duplicar',(await ss()).filter(s=>s.tipo==='lei').length===2);
 // versão anterior (etapa 2) abrindo os mesmos dados e gravando: os campos novos continuam lá
 const old=await H.device(b,undefined,{page:'old.html'});await H.ready(old);await sleep(1500);
 await go(old,'estudo-edital');await old.click(`[data-a=au-det][data-id="${dc}"]`);await sleep(300);await old.fill('#px-de','50');await old.fill('#px-ate','52');await old.click(`[data-a=px-add][data-id="${dc}"]`);await sleep(2500);
 const sx=(await ss()).filter(s=>s.tipo==='lei'),ax=(await ass()).find(a=>a.id===dc);
 ok('N24 Voltar à versão anterior preserva os dados novos (dispositivos lidos e vínculos ficam gravados)',sx.every(s=>Array.isArray(s.ld)&&s.ld.length)&&ax.px&&ax.px.length===1,JSON.stringify(ax.px));
 ok('Sem erros no console',!p.errs.length&&!q.errs.length,[...p.errs,...q.errs].join(' | '));await p.ctx.close();await q.ctx.close();await old.ctx.close()});

const LP2='Tipologias e Gêneros Textuais';
async function regLivre(p,m,aid,pf,min,fim){await go(p,'painel');await p.click('.mission [data-a=reg-open]');await sleep(300);await p.selectOption('#r-m',m);await sleep(150);await p.selectOption('#r-aid',aid);await sleep(200);
 const vis=await p.isVisible('#r-fim'),chk=vis&&await p.isChecked('#r-fim');if(pf){await p.fill('#r-pi',String(pf[0]));await p.fill('#r-pf',String(pf[1]))}await p.fill('#r-min',String(min));if(fim&&vis)await p.check('#r-fim');const n0=(await ss()).length;await submit(p);await sleep(2500);
 const S=await ss();return{vis,chk,s:S.find(x=>!x.ms&&x.aid===aid&&x.min===min&&x.tipo==='estudo')}}
async function msPdf(p,pf,min){await go(p,'painel');if(!(await p.evaluate(()=>window.__F.ms())))await p.click('[data-a=ms-ini]');await sleep(300);const i=await etapa(p,'pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(300);await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(300);await p.fill('#g-pf',String(pf));await p.fill('#g-min',String(min));await submit(p);await sleep(2500)}

await run('V01-04',async()=>{const p=await fresh(b);const a=await idDe(LP1),a2=await idDe(LP2);const c0=await cfg();const pos0=c0.pos;
 // V01 estudo fora da FALCO por mais de 15 minutos
 await go(p,'painel');await p.click('[data-a=ms-ini]');await sleep(300);const i=await etapa(p,'pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(500);
 await p.evaluate(()=>{const M=window.__F.ms();M.last-=20*60*1000});await sleep(1500);const M1=await p.evaluate(()=>window.__F.ms());
 ok('V01 Estudo externo por 20 min: o cronômetro não pausa e conta o tempo',M1.on===true&&M1.et[i].seg>=1200,JSON.stringify({on:M1.on,seg:M1.et[i].seg}));
 await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(300);const mv=await p.inputValue('#g-min');
 ok('V01 O tempo vem preenchido e pode ser corrigido ao concluir',+mv>=20,mv);await p.fill('#g-pf','12');await p.fill('#g-min','10');await submit(p);await sleep(2500);
 // V02 estudo parcial não conclui o bloco
 let c=await cfg();const M=await p.evaluate(()=>window.__F.ms());const mk=c.planoMarks[M.it];
 ok('V02 Estudo parcial (10 min de um bloco de horas): bloco em andamento, não concluído, ciclo parado',mk&&mk.and===1&&!mk.ok&&c.pos===pos0,JSON.stringify(mk));
 await p.click('[data-a=ms-end]');await sleep(300);const chk=await p.isChecked('#ms-av');await submit(p);await sleep(2500);c=await cfg();
 ok('V02 Encerrar sem confirmar: a conclusão do bloco não vem marcada e o ciclo não avança',!chk&&c.pos===pos0&&!c.planoMarks[M.it].ok);
 await go(p,'painel');const card=await p.$eval('.mission',x=>x.textContent);await go(p,'estudo-semana');const pc=await p.$eval(`[data-id="${M.it}"]`,x=>x.textContent);
 ok('V02 O tempo executado fica no plano e a missão continua da mesma aula',/Em andamento/.test(pc)&&/0h10/.test(pc)&&/Continue na p\. 13/.test(card),pc.slice(0,120));
 // V03 registro livre: mesma matéria, aula diferente
 const r3=await regLivre(p,'Língua Portuguesa',a2,[1,8],25,false);c=await cfg();
 ok('V03 Mesma matéria, outra aula: entra no histórico como extra, sem marcar o bloco nem oferecer avanço',r3.s&&!r3.s.item&&!r3.vis&&c.pos===pos0,JSON.stringify({item:r3.s&&r3.s.item,vis:r3.vis}));
 // V04 registro livre correspondente à missão
 const r4=await regLivre(p,'Língua Portuguesa',a,[13,20],30,false);c=await cfg();
 ok('V04 Mesma aula da missão: conta para o bloco planejado (em andamento), conclusão desmarcada por padrão',r4.s&&r4.s.item===M.it&&r4.vis&&!r4.chk&&c.pos===pos0,JSON.stringify({item:r4.s&&r4.s.item,vis:r4.vis,chk:r4.chk}));
 const r5=await regLivre(p,'Língua Portuguesa',a,[21,25],15,true);c=await cfg();
 ok('V04 Marcando a conclusão: bloco concluído e ciclo avança uma vez',c.pos===(pos0+1)%c.ciclo.length&&c.planoMarks[M.it].ok===1&&r5.s&&r5.s.fx&&r5.s.fx.av,JSON.stringify({pos:c.pos}));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('V06-07',async()=>{const p=await fresh(b);const A=await ass();const id=n=>A.find(a=>a.nome===n).id;
 for(const [k,n] of [['c1','Conceito e Sentidos de Constituição'],['c2','Classificação e Elementos da Constituição'],['c3','Aplicabilidade das Normas Constitucionais']])await setDoc('/users/aluno/sessoes/'+k,{id:k,v:2,x:3,data:addD(-3),ts:Date.now(),tipo:'estudo',m:'Direito Constitucional',assunto:n,aid:id(n),material:'',min:30,q:0,ac:0,mt:'pdf',tc:true,fx:{}});
 await sleep(1500);await irBloco(p,'Direito Constitucional');const pc=id('Poder Constituinte');const e=await EA(p,pc);const card=await p.$eval('.mission',x=>x.innerHTML);
 await p.click('[data-a=ms-ini]');await sleep(300);const M=await p.evaluate(()=>window.__F.ms());
 ok('V06 Aula com lei provisória: a missão não cria etapa de lei nem meta de cobertura',M.aid===pc&&e.lei.sit==='prov'&&e.lei.tot===0&&!M.et.some(x=>x.t==='lei'),JSON.stringify({aid:M.aid,et:M.et.map(x=>x.t),lei:e.lei}));
 await p.click(`[data-a=lei-ler][data-id="${pc}"]`);await waitFor(()=>p.$eval('#lei-r',x=>/Art\. 60/.test(x.textContent)),10000);const rd=await p.$eval('#lei-r',x=>x.textContent);await p.keyboard.press('Escape');await sleep(200);
 ok('V06 Ela fica disponível como consulta, com aviso discreto de abrangência não conferida',/data-a="lei-ler"/.test(card)&&/Consulta complementar/.test(rd)&&/Art\. 60/.test(rd));
 const dc2=id(DC2),dc=id(DC);const r=await regLei(p,dc2,'Direito Constitucional',true,15);const s=(await ss()).find(x=>x.tipo==='lei'&&x.aid===dc2);const e2=await EA(p,dc2),e1=await EA(p,dc);

 ok('V07 Leitura numa aula provisória fica no histórico legislativo (sessão e dispositivos lidos)',r&&s&&s.ld.length>0,JSON.stringify(s&&s.ld.slice(0,3)));
 ok('V07 Sem atribuir cobertura à aula provisória, nem revisões ou páginas',e2.lei.lidas===0&&e2.lidas===0&&(await RV(p,dc2)).length===0,JSON.stringify(e2.lei));
 await go(p,'estudo-edital');await p.selectOption('#fM','Direito Constitucional');await sleep(300);await p.click(`[data-a=lei-ler][data-id="${dc2}"]`);await waitFor(()=>p.$eval('#lei-r',x=>/Art\. 5º/.test(x.textContent)),10000);const rd2=await p.$eval('#lei-r',x=>x.textContent);await p.keyboard.press('Escape');
 ok('V07 O leitor mostra o que já foi lido (“lido em”)',/lido em/.test(rd2));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('V08',async()=>{const p=await fresh(b);const s=fs.readFileSync('/tmp/e21/new.html','utf8');const line=k=>s.split('\n').find(l=>l.startsWith(k));
 const G=JSON.parse(line('const GRAN=').slice(11,-1));const A=await ass();const TECk=await p.evaluate(()=>Object.keys(window.__F.tec?window.__F.tec():{}));
 const byG=new Map(A.map(a=>[a.gran,a]));const okG=G.every(g=>{const a=byG.get(g[3]);return a&&a.m===g[0]&&a.nome===g[1]});
 const ed=await p.evaluate(()=>{location.hash='estudo-edital';return true});await sleep(500);await p.selectOption('#fM','');await sleep(300);
 const rows=await p.$$eval('[data-a=au-det]',x=>x.length);
 ok('V08 Gran × TEC × Edital: as 111 aulas do edital apontam para o mesmo PDF, matéria e nome do catálogo',A.filter(a=>a.gran).length===111&&okG&&rows>=111,JSON.stringify({aulas:A.length,rows}));
 ok('Sem erros no console',!p.errs.length,p.errs.join(' | '));await p.ctx.close()});

await run('V09',async()=>{const p=await fresh(b);const a=await idDe(LP1);await p.ctx.close();
 await setDoc('/users/aluno/sessoes/h1',{id:'h1',v:2,x:3,data:addD(-20),ts:Date.parse(addD(-20)+'T10:00'),tipo:'estudo',m:'Língua Portuguesa',assunto:LP1,aid:a,material:'',min:60,q:0,ac:0,mt:'pdf',pg:[1,35],fx:{}});
 await setDoc('/users/aluno/sessoes/h2',{id:'h2',v:2,x:3,data:addD(-19),ts:Date.parse(addD(-19)+'T10:00'),tipo:'questoes',m:'Língua Portuguesa',assunto:LP1,aid:a,material:'',min:30,q:20,ac:15,fin:'fix',fx:{}});
 const A=(await ass()).find(x=>x.id===a);await setDoc('/users/aluno/assuntos/'+a,{...A,rvd:[{s:'h1',ses:['h1'],n:1,done:addD(-19),sid:'rvx',pg:[{de:1,ate:35}]}]});
 const S0=JSON.stringify((await ss()).sort((x,y)=>x.id.localeCompare(y.id))),A0=JSON.stringify((await ass()).find(x=>x.id===a).rvd);
 const q=await H.device(b);await H.ready(q);await sleep(2500);await go(q,'painel');await go(q,'estudo-edital');await go(q,'revisao-hoje');await sleep(1500);
 const e=await EA(q,a),rv=await RV(q,a);const S1=JSON.stringify((await ss()).sort((x,y)=>x.id.localeCompare(y.id))),A1=JSON.stringify((await ass()).find(x=>x.id===a).rvd);
 ok('V09 Sessões, revisões e progresso existentes preservados ao abrir a nova versão',S0===S1&&A0===A1&&e.lidas===35&&rv.some(r=>r.n===1&&r.done)&&e.fixSt==='fa',JSON.stringify({lidas:e.lidas,fix:e.fixSt}));
 ok('Sem erros no console',!q.errs.length,q.errs.join(' | '));await q.ctx.close()});

await run('V10',async()=>{const A=await fresh(b);const a=await idDe(LP1);const pos0=(await cfg()).pos;const B=await H.device(b);await H.ready(B);await sleep(1500);
 await msPdf(A,10,20);await msPdf(B,15,20);await A.click('[data-a=ms-end]');await B.click('[data-a=ms-end]');await sleep(300);await A.check('#ms-av');await B.check('#ms-av');
 await Promise.all([A.click('#dlg button[type=submit]'),B.click('#dlg button[type=submit]')]);await sleep(5000);let c=await cfg();
 ok('V10 Dois aparelhos concluindo o mesmo bloco ao mesmo tempo: o ciclo avança uma vez só',c.pos===(pos0+1)%c.ciclo.length,`antes ${pos0}, depois ${c.pos}`);
 await regLivre(A,'Língua Portuguesa',a,[16,18],10,true);
 c=await cfg();ok('V10 Um registro livre depois disso não avança de novo o ciclo do bloco já concluído',c.pos===(pos0+1)%c.ciclo.length);
 const av=(await ss()).filter(s=>s.fx&&s.fx.av).length;ok('V10 Só uma sessão carrega o avanço do ciclo',av===1,av);
 ok('Sem erros no console',!A.errs.length&&!B.errs.length,[...A.errs,...B.errs].join(' | '));await A.ctx.close();await B.ctx.close()});

console.log('\n'+R.filter(r=>r.ok).length+'/'+R.length+' verificações OK');fs.writeFileSync('/tmp/e21/suite21.result.json',JSON.stringify(R,null,1));await b.close();srv.close();process.exit(R.every(x=>x.ok)?0:1)})();
