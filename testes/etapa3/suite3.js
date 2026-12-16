// Etapa 3: motor de planejamento no app (emulador, contas e dados fictícios).
const H=require('/tmp/e21/h21.js');const {sleep,waitFor,list,getDoc,setDoc,delDoc,go,submit}=H;const fs=require('fs');
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,220):''))};
const ss=()=>list('/users/aluno/sessoes');const ass=()=>list('/users/aluno/assuntos');const cfg=()=>getDoc('/users/aluno');
const T=new Date();const pad=n=>String(n).padStart(2,'0');const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=ds(T);const addD=n=>{const d=new Date(T);d.setDate(d.getDate()+n);return ds(d)};
const wdHoje=(T.getDay()+6)%7;
const LP='Língua Portuguesa',LP1='Compreensão e Interpretação de Textos',LP2='Tipologias e Gêneros Textuais',DC='Direito Constitucional';
async function fresh(b,o){await H.seedBase();const p=await H.device(b,undefined,o);await H.onboard(p);await H.ready(p);return p}
const F=(p,fn,arg)=>p.evaluate(fn,arg);
const idDe=async nome=>(await ass()).find(a=>a.nome===nome).id;
const aulasDe=async m=>(await ass()).filter(a=>a.m===m).sort((x,y)=>(x.o??1e4)-(y.o??1e4));
const EA=(p,id)=>F(p,id=>window.__F.EA(id),id);
let sq=0;const ses=(o)=>{const id='t3s'+(++sq);return setDoc('/users/aluno/sessoes/'+id,{id,v:2,x:3,ts:Date.parse(o.data+'T08:00')||1,material:'',q:0,ac:0,fx:{},...o}).then(()=>id)};
const teo=(m,a,nome,data,pg,min,x={})=>ses({tipo:'estudo',m,assunto:nome,aid:a,data,mt:'pdf',pg,min,...x});
const qst=(m,a,nome,data,q,ac,fin='fix',x={})=>ses({tipo:'questoes',m,assunto:nome,aid:a,data,q,ac,fin,min:Math.max(5,q*3),...x});
const espera=(p,fn,arg,ms=12000)=>waitFor(()=>p.evaluate(fn,arg),ms);
const somaDia=L=>(L||[]).filter(x=>!x.mov).reduce((s,x)=>s+(+x.min||0),0);
(async()=>{const srv=await H.serve();const b=await H.browser();const only=process.argv[2];
const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,(e.message||'').split('\n')[0]+' @ '+((e.stack||'').split('\n').find(l=>l.includes('suite3.js'))||''))}};

/* ---------- G1: aluno do zero, coerência, catálogo, responsividade ---------- */
await run('G1',async()=>{const p=await fresh(b);const a1=await idDe(LP1);
 await go(p,'painel');const card=await p.$eval('.mission',x=>x.textContent);const rit=await F(p,()=>window.__F.ritmo('pdf'));const p3=await F(p,()=>window.__F.p3());
 ok('T01 Aluno do zero: missão da 1ª aula da 1ª matéria do ciclo, página 1, com o motivo curto',card.includes(LP1)&&/Comece na p\. 1/.test(card)&&/Próxima aula desta matéria no conteúdo previsto pelo edital de referência/.test(card),card.slice(0,240));
 ok('T01 Sem histórico, o ritmo é “sem dados suficientes” (nada inventado)',rit===null&&/ainda sem dados suficientes/.test(p3),p3.replace(/<[^>]+>/g,' ').slice(0,200));
 const pl=await F(p,()=>window.__F.plano());const itens=Object.values(pl.itens).flat();
 ok('T01 Sem revisão vencida, o plano não reserva tempo de revisão',!itens.some(x=>x.t==='rev'),itens.map(x=>x.t).join(','));
 const capd=await F(p,()=>window.__F.capd());const exc=Object.entries(pl.itens).filter(([d,L])=>{const w=(new Date(d+'T12:00').getDay()+6)%7;return somaDia(L)>capd[w]});
 ok('T01/T03 Nenhum dia da semana passa da disponibilidade informada',!exc.length,JSON.stringify(exc).slice(0,200));
 /* T32: ver plano e projeção não registra progresso */
 const snap0=await F(p,()=>window.__F.snap());const db0=JSON.stringify([await ss(),await ass()]);
 await go(p,'estudo-semana');await sleep(600);await F(p,()=>window.__F.proj());await F(p,()=>{window.__F.rc('Língua Portuguesa',120);window.__F.est('Língua Portuguesa')});await go(p,'painel');await sleep(300);
 const snap1=await F(p,()=>window.__F.snap());const db1=JSON.stringify([await ss(),await ass()]);
 ok('T32 (v2) Estado completo antes e depois de ver a semana, a projeção e a recomendação: idêntico no app e no banco',snap0===snap1&&db0===db1,snap0.length+'/'+snap1.length+' '+db0.length+'/'+db1.length);
 const e1=await EA(p,a1);const nS=(await ss()).length;
 ok('T32 Ver a semana e a projeção não cria sessão nem página lida',nS===0&&e1.lidas===0&&e1.st!=='tc',JSON.stringify({nS,lidas:e1.lidas,st:e1.st}));
 /* T34 catálogo */
 const A=await ass();const tot=await F(p,()=>window.__F.all().reduce((s,id)=>s+(window.__F.info(id).T||0),0));
 const lei=await F(p,()=>{const o={};window.__F.all().forEach(id=>{const s=window.__F.info(id).lei||'sem';o[s]=(o[s]||0)+1});return o});
 ok('T34 Catálogo preservado no app: 111 aulas e 9.649 páginas',A.length===111&&tot===9649,A.length+' aulas, '+tot+' p.');
 ok('T34 Mapa legislativo preservado (situações por aula)',(()=>{const g=f=>{const t=fs.readFileSync(f,'utf8');const i=t.indexOf('const LEI=');return t.slice(i,t.indexOf('\n',i))};return g('/tmp/e21/new.html')===g('/tmp/e21/new21.html')})(),JSON.stringify(lei));
 /* T30 coerência missão / ciclo / plano */
 await p.click('[data-a=ms-ini]');await sleep(400);const M=await F(p,()=>window.__F.ms());const c=await cfg();const prox=await F(p,m=>window.__F.prox(m),M.m);
 const pl2=await F(p,()=>window.__F.plano());const hojeBl=(pl2.itens[ (()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})() ]||[]).filter(x=>x.t==='bl');
 const aul=await F(p,()=>{const A=window.__F.proj();return A});const pj=aul[M.it]||[];
 ok('T30 Missão, ciclo e plano apontam para o mesmo bloco e a mesma aula',M.m===c.ciclo[c.pos].m&&M.aid===prox&&hojeBl[0]&&M.it===hojeBl[0].id&&(!pj[0]||pj[0].aid===M.aid),JSON.stringify({m:M.m,ciclo:c.ciclo[c.pos].m,aid:M.aid,prox,it:M.it,hoje:hojeBl[0]&&hojeBl[0].id,pj:pj[0]}));
 /* T35 responsividade */
 const ctx=await b.newContext({viewport:{width:375,height:812},isMobile:true});await ctx.addInitScript(u=>{window.__U=u;try{sessionStorage.setItem('falco_intro','1')}catch(e){}},H.ALUNO);
 const m=await ctx.newPage();const errs=[];m.on('pageerror',e=>errs.push(e.message));await m.goto('http://127.0.0.1:5055/index.html');await H.ready(m);await sleep(800);const larg=[];
 for(const h of['painel','estudo-semana','estudo-edital','desempenho-semana']){await go(m,h);await sleep(500);larg.push(h+':'+(await m.evaluate(()=>document.documentElement.scrollWidth)))}
 await go(m,'painel');const det=await m.evaluate(()=>{const d=[...document.querySelectorAll('details')].find(x=>/Como a FALCO/.test(x.textContent));if(d){d.open=true;return d.getBoundingClientRect().right}return 0});
 ok('T35 Celular (375 px): painel, semana e edital sem rolagem lateral; seções “Como a FALCO decidiu/está decidindo” cabem na tela',larg.every(x=>+x.split(':')[1]<=376)&&det<=376&&!errs.length,larg.join(' ')+' det '+det+' '+errs.join(';'));
 await m.screenshot({path:'/tmp/e21/s3-m-painel.png',fullPage:true});await go(m,'estudo-semana');await sleep(400);await m.screenshot({path:'/tmp/e21/s3-m-semana.png',fullPage:true});await ctx.close();
 ok('G1 Sem erros de JavaScript',!p.errs.length,p.errs.join(' ; '));await p.ctx.close()});

/* ---------- G2: ritmo individual, projeção, aula parcial, transição e avanço ---------- */
await run('G2',async()=>{const p=await fresh(b);const dc=await aulasDe(DC);const a1=await idDe(LP1),a2=await idDe(LP2);
 const r0=await F(p,()=>window.__F.ritmo('pdf'));
 await teo(DC,dc[0].id,dc[0].nome,addD(-12),[1,20],40);await teo(DC,dc[0].id,dc[0].nome,addD(-11),[21,40],40);await sleep(2000);
 const r2=await F(p,()=>window.__F.ritmo('pdf'));
 const s3=await teo(DC,dc[0].id,dc[0].nome,addD(-10),[41,59],40);await sleep(2000);const r3=await F(p,m=>window.__F.ritmo('pdf',m),DC);
 ok('T10 Ritmo só aparece com 3 sessões válidas (0 → null, 2 → null, 3 → calculado)',r0===null&&r2===null&&r3&&Math.abs(r3.v-59/120)<1e-6,JSON.stringify({r0,r2,r3}));
 const at=await teo(DC,dc[1].id,dc[1].nome,addD(-9),[1,50],5);await sleep(2000);const r4=await F(p,m=>window.__F.ritmo('pdf',m),DC);
 ok('T12 Sessão atípica (50 p. em 5 min) é desconsiderada e o ritmo não muda',r4&&r4.desc===1&&Math.abs(r4.v-59/120)<1e-6,JSON.stringify(r4));
 const rel=await teo(DC,dc[0].id,dc[0].nome,addD(-8),[1,30],60);await sleep(2000);const r5=await F(p,m=>window.__F.ritmo('pdf',m),DC);
 ok('T12 Releitura (páginas já lidas) não entra no ritmo de páginas novas',r5&&r5.n===3&&Math.abs(r5.v-59/120)<1e-6,JSON.stringify(r5));
 await delDoc('/users/aluno/sessoes/'+s3);await delDoc('/users/aluno/sessoes/'+at);await sleep(2500);const r6=await F(p,m=>window.__F.ritmo('pdf',m),DC);
 ok('T29 Excluir uma sessão recalcula o ritmo na hora (volta a “sem dados suficientes”)',r6===null,JSON.stringify(r6));
 await teo(DC,dc[0].id,dc[0].nome,addD(-10),[41,59],40);
 await teo(LP,a1,LP1,addD(-7),[1,30],30);await teo(LP,a1,LP1,addD(-6),[31,60],30);await teo(LP,a1,LP1,addD(-5),[61,90],30);await sleep(2500);
 const rLP=await F(p,()=>window.__F.ritmo('pdf','Língua Portuguesa')),rDC=await F(p,()=>window.__F.ritmo('pdf','Direito Constitucional'));
 ok('T11 Ritmos diferentes por disciplina: Português 60 p/h e Constitucional ~30 p/h, cada um com os próprios dados',rLP&&rLP.por==='materia'&&Math.abs(rLP.v-1)<1e-6&&rDC&&rDC.por==='materia'&&Math.abs(rDC.v-59/120)<1e-6,JSON.stringify({rLP,rDC}));
 const e=await EA(p,a1);ok('T05 Aula parcial: 90 de 108 páginas, em andamento, continua na p. 91',e.st==='ta'&&e.lidas===90&&e.cont===91,JSON.stringify({st:e.st,lidas:e.lidas,cont:e.cont}));
 await go(p,'painel');await sleep(500);const pj=await F(p,()=>window.__F.proj());const pl=await F(p,()=>window.__F.plano());
 const bls=Object.keys(pl.itens).sort().filter(d=>d>=today).flatMap(d=>pl.itens[d].filter(x=>x.t==='bl'&&x.m===LP&&!x.ok).map(x=>({...x,d})));
 const q0=pj[bls[0].id]||[];
 const tq=q0.find(x=>x.t==='teo'&&x.aid===a1),usado=q0.reduce((s,x)=>s+(+x.min||0),0),antesA2=q0.filter(x=>!(x.t==='teo'&&x.aid===a2)).reduce((s,x)=>s+(+x.min||0),0);
 ok('T09 (v2) Projeção do bloco de hoje: termina a aula (18 p.) e põe a fixação logo depois',tq&&tq.pg===18&&tq.fim&&q0.findIndex(x=>x.t==='fix')>q0.indexOf(tq),JSON.stringify(q0));
 ok('T09 (v2) A projeção cabe no bloco e só começa a próxima aula se sobrarem 20 min ou mais',usado<=bls[0].min&&(q0.some(x=>x.t==='teo'&&x.aid===a2)===(bls[0].min-antesA2>=20)),`usado ${usado} de ${bls[0].min}; antes da próxima aula ${antesA2}`);
 const ids=bls.map(x=>(pj[x.id]||[])[0]&&pj[x.id][0].aid);
 ok('T09 Blocos de Português na semana mostram aulas diferentes (não a mesma em todos)',bls.length<2||new Set(ids).size>1||ids[1]!==a1,JSON.stringify(bls.map(x=>x.d+':'+x.min)+' '+JSON.stringify(ids)));
 await go(p,'estudo-semana');await sleep(500);const sem=await p.$eval('main',x=>x.textContent);
 ok('T09 A semana mostra a estimativa do conteúdo (“~18 p. · pode concluir a aula”) e marca o futuro como estimativa',/~18 p\. · pode concluir a aula/.test(sem)&&(/estimativa/.test(sem)||bls.length<2),(sem.match(/.{0,80}~\d+ p\..{0,80}/g)||[sem.slice(0,300)]).slice(0,3).join(' | '));
 /* T08/T09 missão: conclui a aula cedo e o bloco continua */
 await go(p,'painel');const pos0=(await cfg()).pos;await p.click('[data-a=ms-ini]');await sleep(300);let M=await F(p,()=>window.__F.ms());
 const i=M.et.findIndex(x=>x.t==='pdf');await p.click(`[data-a=ms-go][data-i="${i}"]`);await sleep(300);await p.click(`[data-a=ms-fim][data-i="${i}"]`);await sleep(300);
 await p.fill('#g-pf','108');await p.fill('#g-min','20');await submit(p);await sleep(2500);
 M=await F(p,()=>window.__F.ms());const e2=await EA(p,a1);const c1=await cfg();
 ok('T08 Conclusão antecipada da aula: a teoria fica concluída e a fixação pendente',e2.st==='tc'||!!e2.tc,JSON.stringify({st:e2.st,tc:e2.tc,fixPend:e2.fixPend}));
 ok('T09 Sobrando tempo no bloco, a missão acrescenta questões e a próxima aula (opcionais)',M&&M.et.some(x=>x.t==='q'&&x.aid===a1&&x.st==='pend')&&M.et.some(x=>x.t==='pdf'&&x.aid===a2&&x.st==='pend'),JSON.stringify(M&&M.et.map(x=>x.t+':'+(x.aid===a1?'A1':x.aid===a2?'A2':'?')+':'+x.st)));
 ok('T33 Concluir a aula não avança o ciclo',c1.pos===pos0,c1.pos+' / '+pos0);
 await p.click('[data-a=ms-end]');await sleep(300);await p.check('#ms-av');await submit(p);await sleep(2500);const c2=await cfg();
 await p.reload();await H.ready(p);await sleep(1500);const c3=await cfg();
 ok('T33 Encerrar o bloco avança o ciclo uma única vez (inclusive depois de recarregar)',c2.pos===(pos0+1)%c2.ciclo.length&&c3.pos===c2.pos,`${pos0} → ${c2.pos} → ${c3.pos}`);
 ok('G2 Sem erros de JavaScript',!p.errs.length,p.errs.join(' ; '));await p.ctx.close()});

/* ---------- G3: desempenho, fixação, conhecimento prévio, cadernos, lei ---------- */
await run('G3',async()=>{const p=await fresh(b);const a1=await idDe(LP1);const dc=await aulasDe(DC);const lp=await aulasDe(LP);{const A=(await ass()).find(x=>x.id===a1);await setDoc('/users/aluno/assuntos/'+a1,{...A,qBase:0,acBase:0})}
 await qst(LP,a1,LP1,addD(-3),15,6);await qst(LP,a1,LP1,addD(-2),15,7);await sleep(2500);
 let d=await F(p,id=>window.__F.dom(id),a1);let tx=await F(p,id=>window.__F.dtxt(id),a1);
 ok('T15 (v2) Questões feitas antes da teoria não viram desempenho da aula (são mostradas como anteriores ao estudo)',d.cls==='sem'&&d.pre===30&&/antes da teoria/.test(tx),tx);
 const fl=await F(p,()=>window.__F.fila());ok('T15 Antes de estudar a teoria, questões erradas não viram reforço (regra 2.1 mantida)',!fl.some(x=>x.id===a1));
 const e1=await EA(p,a1);ok('T15/T32 Questões sem teoria não marcam páginas nem concluem a aula',e1.lidas===0&&e1.st!=='tc',JSON.stringify({lidas:e1.lidas,st:e1.st}));
 await teo(LP,a1,LP1,addD(-4),[1,20],30);await sleep(2500);d=await F(p,id=>window.__F.dom(id),a1);tx=await F(p,id=>window.__F.dtxt(id),a1);
 ok('T15 Com a teoria estudada antes: 30 questões em 2 dias com 43% = “Desempenho crítico”, com amostra',d.cls==='crit'&&d.am&&/Desempenho crítico · 43(,3)?% em 30 questões, 2 dias/.test(tx),tx);
 const fl1=await F(p,()=>window.__F.fila());ok('T15 Com a teoria iniciada e desempenho crítico, a aula entra na fila de reforço',fl1.some(x=>x.id===a1));
 const a3=lp[2];await teo(LP,a3.id,a3.nome,addD(-3),[1,10],15);await qst(LP,a3.id,a3.nome,addD(-1),1,1);await sleep(2000);d=await F(p,id=>window.__F.dom(id),a3.id);tx=await F(p,id=>window.__F.dtxt(id),a3.id);
 ok('T16 1 questão certa: “Amostra insuficiente”, nunca “bom desempenho”',d.cls==='insuf'&&/Amostra insuficiente/.test(tx)&&!/Bom desempenho/.test(tx),tx);
 /* T14 fixação pendente */
 await teo(DC,dc[0].id,dc[0].nome,addD(-5),[1,dc[0].pg||59],60,{tc:true});await sleep(2500);const e0=await EA(p,dc[0].id);const rc=await F(p,m=>window.__F.recom(m),DC);
 /* (correções finais) a fixação da aula concluída agora vem antes da aula nova e aparece como etapa de questões (t 'q', “Aula concluída: fixe com questões”) ou como pendência (t 'fixp'): mesma intenção */
 ok('T14 Aula concluída sem questões: fixação pendente, sugerida no bloco da matéria',e0.fixPend&&rc.some(x=>(x.t==='fixp'||x.t==='q')&&x.aid===dc[0].id),JSON.stringify({fixPend:e0.fixPend,rc:rc.map(x=>x.t)}));
 /* T18 conhecimento prévio validado */
 await qst(DC,dc[1].id,dc[1].nome,addD(-3),20,17,'diag');await qst(DC,dc[1].id,dc[1].nome,addD(-2),15,13,'diag');await sleep(2500);
 const pv=await F(p,id=>window.__F.prev(id),dc[1].id);const rc2=await F(p,m=>window.__F.recom(m),DC);const ed=await EA(p,dc[1].id);const rv=await F(p,id=>window.__F.revs(id),dc[1].id);const dd=await F(p,id=>window.__F.dom(id),dc[1].id);
 const pdf=rc2.find(x=>x.t==='pdf');
 ok('T18 Diagnóstico de 35 questões, 2 dias, 86%: conhecimento prévio validado',pv&&pv.st==='valid'&&pv.p===86,JSON.stringify(pv));
 ok('T18 A teoria continua obrigatória: a missão mantém o PDF e sugere leitura objetiva e recuperação ativa',pdf&&pdf.aid===dc[1].id&&/leitura objetiva/.test(pdf.why),JSON.stringify(rc2));
 ok('T18 O diagnóstico não conclui a teoria, não conta página, não cria revisão e não entra no desempenho',ed.lidas===0&&ed.st!=='tc'&&rv.length===0&&dd.cls==='sem',JSON.stringify({lidas:ed.lidas,st:ed.st,revs:rv.length,dom:dd.cls}));
 /* T19 diagnóstico insuficiente */
 const dpm=await aulasDe('Direito Penal Militar');await qst('Direito Penal Militar',dpm[0].id,dpm[0].nome,addD(-1),10,10,'diag');await sleep(2000);
 const pv2=await F(p,id=>window.__F.prev(id),dpm[0].id);const rc3=await F(p,m=>window.__F.recom(m),'Direito Penal Militar');
 ok('T19 Diagnóstico de 10 questões (100%): insuficiente; a missão não fala em conhecimento prévio',pv2&&pv2.st==='insuf'&&!/conhecimento prévio/.test((rc3.find(x=>x.t==='pdf')||{}).why||''),JSON.stringify(pv2));
 /* T20 caderno compartilhado */
 const sh=await F(p,()=>window.__F.all().map(id=>({id,...window.__F.info(id)})).filter(x=>x.outras.length));const x0=sh[0],par=sh.find(x=>x.id!==x0.id&&x.tec[0]===x0.tec[0]);
 const nx0=(await ass()).find(a=>a.id===x0.id);await teo(nx0.m,x0.id,nx0.nome,addD(-4),[1,10],15);await qst(nx0.m,x0.id,nx0.nome,addD(-2),20,10);await qst(nx0.m,x0.id,nx0.nome,addD(-1),20,10);await sleep(2500);
 const dx=await F(p,id=>window.__F.dom(id),x0.id),dp=await F(p,id=>window.__F.dom(id),par.id);
 ok('T20 Caderno compartilhado: o resultado fica na aula onde foi registrado e não é atribuído à aula parceira',dx.q===40&&dp.cls==='sem',JSON.stringify({x:dx.q,par:dp.cls}));
 /* T21 caderno por abrangência */
 const ab=await F(p,()=>window.__F.all().map(id=>({id,...window.__F.info(id)})).find(x=>x.tec&&x.tec[1]==='A'&&x.m!=='Atualidades'));const na=(await ass()).find(a=>a.id===ab.id);
 await qst(na.m,ab.id,na.nome,addD(-3),20,5);await qst(na.m,ab.id,na.nome,addD(-2),20,5);await sleep(2500);
 const da=await F(p,id=>window.__F.dom(id),ab.id),ta=await F(p,id=>window.__F.dtxt(id),ab.id),fl2=await F(p,()=>window.__F.fila());
 ok('T21 Caderno por abrangência: 25% não vira desempenho da aula nem reforço',da.abr&&da.cls==='sem'&&/abrangência/.test(ta)&&!fl2.some(x=>x.id===ab.id),JSON.stringify({abr:da.abr,cls:da.cls,ta}));
 /* T22-T24 lei */
 const inf=await F(p,()=>window.__F.all().map(id=>({id,...window.__F.info(id)})));const pri=m=>inf.filter(x=>x.m===m).sort((a,b)=>a.o-b.o)[0];
 const rDPM=await F(p,m=>window.__F.recom(m),'Direito Penal Militar');const iDPM=pri('Direito Penal Militar');
 ok('T22 Lei confirmada: a missão inclui a lei seca da aula e a lei tem unidades a ler',iDPM.lei==='conf'&&iDPM.leiU>0&&rDPM.some(x=>x.t==='lei'&&x.aid===iDPM.id),JSON.stringify({lei:iDPM.lei,u:iDPM.leiU,rc:rDPM.map(x=>x.t)}));
 const rDP=await F(p,m=>window.__F.recom(m),'Direito Penal');const iDP=pri('Direito Penal');
 ok('T23 Lei provisória: só consulta, sem etapa de lei e sem tempo de lei no plano',iDP.lei==='prov'&&iDP.leiU===0&&!rDP.some(x=>x.t==='lei'),JSON.stringify({lei:iDP.lei,u:iDP.leiU,rc:rDP.map(x=>x.t)}));
 const rLPc=await F(p,m=>window.__F.recom(m),LP);const iLP=pri(LP);
 ok('T24 Aula sem lei: nenhuma etapa nem tempo de lei',iLP.lei==='na'&&iLP.leiU===0&&!rLPc.some(x=>x.t==='lei'),JSON.stringify({lei:iLP.lei,rc:rLPc.map(x=>x.t)}));
 ok('T22 Base para as futuras revisões da lei existe e começa vazia (sem leitura registrada)',Array.isArray(await F(p,()=>window.__F.leiBase()))&&(await F(p,()=>window.__F.leiBase())).length===0);
 ok('G3 Sem erros de JavaScript',!p.errs.length,p.errs.join(' ; '));await p.ctx.close()});

/* ---------- G4: replanejamento, disponibilidade, extra, lacunas, missão preservada, sincronização ---------- */
await run('G4',async()=>{const p=await fresh(b);const a1=await idDe(LP1);
 /* T13 lacuna */
 await teo(LP,a1,LP1,addD(-4),[1,20],30);await teo(LP,a1,LP1,addD(-3),[41,60],30);await sleep(2500);
 const e=await EA(p,a1);const rc=await F(p,m=>window.__F.recom(m),LP);const lac=rc.find(x=>x.t==='lac');
 ok('T13 Lacuna (p. 21–40) é identificada e sugerida depois do trecho atual, sem contar como pendência de páginas excluídas',JSON.stringify(e.lac)==='[[21,40]]'&&lac&&lac.de===21&&rc.findIndex(x=>x.t==='pdf')<rc.findIndex(x=>x.t==='lac'),JSON.stringify({lac:e.lac,rc:rc.map(x=>x.t+(x.de||''))}));
 /* T25 dia perdido */
 const c=await cfg();const ini=await F(p,()=>window.__F.plano().ini);const ontem=addD(-1);const capd=await F(p,()=>window.__F.capd());const sig=capd.join(',');
 const pl={ini,ger:ontem,cap:sig,def:[],itens:{[ontem]:[{id:'zz1',t:'bl',m:LP,min:120,bi:0,ult:true}],[today]:[{id:'zz2',t:'bl',m:DC,min:180,bi:1,ult:true}]}};
 await setDoc('/users/aluno',{...c,plano:pl});await p.reload();await H.ready(p);await go(p,'estudo-semana');
 const pr=await espera(p,t=>{const P=window.__F.cfg().plano;return P&&P.rep===t&&P},today);
 ok('T25 Dia perdido: a semana é replanejada sozinha e o bloco de ontem fica marcado como não feito (não apagado)',pr&&pr.itens[ontem]&&pr.itens[ontem].some(x=>x.id==='zz1'&&x.mov),JSON.stringify(pr&&pr.itens[ontem]));
 const hj=pr&&somaDia(pr.itens[today]);ok('T25 Hoje não recebe a carga de ontem: continua dentro da disponibilidade de hoje',pr&&hj<=capd[wdHoje]&&hj>0,hj+' min de '+capd[wdHoje]);
 ok('T25 O ciclo continua da posição real (Português ainda não foi encerrado)',pr&&(pr.itens[today]||[]).filter(x=>x.t==='bl')[0].m===LP,JSON.stringify((pr&&pr.itens[today]||[]).map(x=>x.t+':'+x.m+':'+x.min)));
 /* T31 + T26 missão preservada quando a disponibilidade muda */
 await go(p,'painel');await sleep(400);await p.click('[data-a=ms-ini]');await sleep(400);const M=await F(p,()=>window.__F.ms());
 const c2=await cfg();await setDoc('/users/aluno',{...c2,diasH:[1,1,1,1,1,1,1]});
 const pr2=await espera(p,()=>{const P=window.__F.cfg().plano;return P&&P.cap==='60,60,60,60,60,60,60'&&P},null,15000);
 ok('T26 Mudar as horas por dia replaneja sozinho e todos os dias futuros cabem em 1 h',pr2&&Object.entries(pr2.itens).filter(([d])=>d>today).every(([d,L])=>somaDia(L)<=60),pr2&&Object.entries(pr2.itens).map(([d,L])=>d.slice(5)+':'+somaDia(L)).join(' '));
 ok('T31 O bloco da missão iniciada é preservado no replanejamento',pr2&&(pr2.itens[today]||[]).some(x=>x.id===M.it)&&(await F(p,()=>window.__F.ms())).id===M.id,JSON.stringify({it:M.it,hoje:pr2&&(pr2.itens[today]||[]).map(x=>x.id)}));
 /* T27 atividade extraordinária */
 const c3=await cfg();await setDoc('/users/aluno',{...c3,diasH:[3,3,3,3,3,3,3]});await espera(p,()=>(window.__F.cfg().plano||{}).cap==='180,180,180,180,180,180,180',null,15000);
 const pos0=(await cfg()).pos;const dp=(await aulasDe('Direito Penal'))[0];await ses({tipo:'estudo',m:'Direito Penal',assunto:dp.nome,aid:dp.id,data:today,ts:Date.now(),mt:'pdf',pg:[1,30],min:90});await sleep(2500);
 await F(p,()=>window.__F.rep());await sleep(2500);const c4=await cfg();const L=(c4.plano.itens[today]||[]);const hoje3=await F(p,()=>window.__F.hoje3());
 const novo=L.filter(x=>x.id!==M.it&&!x.ok&&!x.and).reduce((s,x)=>s+x.min,0),kept=L.filter(x=>x.id===M.it||x.ok||x.and).reduce((s,x)=>s+x.min,0);
 const SS=await ss();const realHoje=SS.filter(s=>s.data===today).reduce((s,x)=>s+(+x.min||0),0);const fz=x=>SS.filter(s=>s.item===x.id||(x.id===M.it&&s.ms===M.id)).reduce((s,y)=>s+(+y.min||0),0);
 const saldo=L.filter(x=>!x.ok&&!x.mov&&x.t!=='taf').reduce((s,x)=>s+Math.max(0,(+x.min||0)-fz(x)),0);
 ok('T27 (v2, conferência independente) Estudo já feito hoje (lido do banco) + saldo do que falta no plano de hoje ≤ 3 h',realHoje+saldo<=180,`feito ${realHoje} + saldo ${saldo} ≤ 180`);
 ok('T27 (v2) O estudo extra de hoje não é contado duas vezes: o app soma o mesmo tempo real que o banco',hoje3===realHoje,hoje3+' / '+realHoje);
 ok('T27 Atividade extra não avança o ciclo',c4.pos===pos0);
 /* T36 sincronização / outro aparelho / versão anterior */
 const p2=await H.device(b);await H.ready(p2);await sleep(1500);const pa=await F(p,()=>JSON.stringify(window.__F.cfg().plano.itens)),pb=await F(p2,()=>JSON.stringify(window.__F.cfg().plano.itens));
 ok('T36 Outro aparelho recebe o mesmo plano replanejado (mesmos itens e ids)',pa===pb,pa.length+' / '+pb.length);
 const nS=(await ss()).length;const po=await H.device(b,undefined,{page:'old21.html'});await H.ready(po);await sleep(2000);await go(po,'estudo-semana');await sleep(800);await go(po,'painel');await sleep(500);
 const nS2=(await ss()).length;const cf=await cfg();
 ok('T36 A versão 2.1 abre os dados gravados pela etapa 3 sem erro e sem perder sessões',!po.errs.length&&nS2===nS&&cf.plano&&cf.plano.itens,po.errs.join(';')+' '+nS+'/'+nS2);
 ok('G4 Sem erros de JavaScript',!p.errs.length&&!p2.errs.length,[...p.errs,...p2.errs].join(' ; '));await p.ctx.close();await p2.ctx.close();await po.ctx.close()});


/* ---------- G5 (v2): novas verificações da auditoria que dependem do app ---------- */
await run('G5',async()=>{let p=await fresh(b);const a1=await idDe(LP1);const capd=await F(p,()=>window.__F.capd());
 /* N08/N09 matéria nunca estudada x fora do ciclo */
 {const c=await cfg();await setDoc('/users/aluno',{...c,inicio:addD(-30)});await sleep(2500);const sc=await F(p,()=>window.__F.sc());const cm=[...new Set(c.ciclo.map(x=>x.m))];
  ok('N08 Matéria do ciclo nunca estudada (30 dias desde o início): sinalizada como “nunca estudada”',sc.nunca.length===cm.length&&sc.nunca.includes(LP),JSON.stringify(sc.nunca));
  const pl=await F(p,()=>window.__F.plano());const noPlano=new Set(Object.values(pl.itens).flat().filter(x=>x.t==='bl').map(x=>x.m));
  ok('N09 Matéria fora do ciclo por escolha: aparece separada (“fora do ciclo”), não como esquecida, e não ganha bloco',sc.fora.length>0&&sc.fora.every(m=>!sc.nunca.includes(m)&&!noPlano.has(m)),JSON.stringify({fora:sc.fora,nunca:sc.nunca.length}));}
 /* N12 missão e projeção coerentes */
 {const pl=await F(p,()=>window.__F.plano());const it=(pl.itens[today]||[]).find(x=>x.t==='bl');if(it){const pj=await F(p,()=>window.__F.proj());
  const rc=await F(p,([m,d])=>window.__F.rc(m,d).filter(x=>x.cabe).map(x=>x.aid+':'+x.t),[it.m,it.min]);const pr=(pj[it.id]||[]).map(x=>x.aid+':'+({teo:'pdf',fix:'q',fixp:'fixp',lei:'lei',rev:'rev'}[x.t]||x.t));
  ok('N12 A missão de hoje e a projeção do mesmo bloco mostram a mesma sequência executável',JSON.stringify(rc)===JSON.stringify(pr),JSON.stringify({rc,pr}))}else ok('N12 (sem bloco hoje: dia sem disponibilidade)',capd[wdHoje]===0)}
 /* N03 atividade extra independente da missão pendente */
 await go(p,'painel');await sleep(400);await p.click('[data-a=ms-ini]');await sleep(400);let M=await F(p,()=>window.__F.ms());const f0=await F(p,id=>window.__F.feito(id),M.it);
 const dp=(await aulasDe('Direito Penal'))[0];await ses({tipo:'estudo',m:'Direito Penal',assunto:dp.nome,aid:dp.id,data:today,ts:Date.now(),mt:'pdf',pg:[1,20],min:40});await sleep(2500);
 const M1=await F(p,()=>window.__F.ms());const f1=await F(p,id=>window.__F.feito(id),M.it);
 ok('N03 Estudo extra (40 min de Penal) fora da missão: a missão pendente continua a mesma e o seu tempo feito não muda',M1&&M1.id===M.id&&f1===f0&&f0===0,JSON.stringify({id:M1&&M1.id===M.id,f0,f1}));
 /* N04 redução da disponibilidade durante a missão ativa */
 await ses({tipo:'estudo',m:M.m,assunto:'',aid:M.aid||a1,data:today,ts:Date.now(),mt:'pdf',pg:[1,25],min:30,ms:M.id,item:M.it});await sleep(2500);
 const c=await cfg();const d1=[...(c.diasH||[3,3,3,3,3,3,3])];d1[wdHoje]=1.5;await setDoc('/users/aluno',{...c,diasH:d1});
 const pr=await espera(p,v=>{const P=window.__F.cfg().plano;return P&&P.cap.split(',')[v]==='90'&&P},wdHoje,15000);
 const M2=await F(p,()=>window.__F.ms());const L=(pr&&pr.itens[today])||[];const itM=L.find(x=>x.id===M.it);const SS=await ss();
 const real=SS.filter(s=>s.data===today).reduce((s,x)=>s+(+x.min||0),0),fM=await F(p,id=>window.__F.feito(id),M.it);
 const saldo=L.filter(x=>!x.ok&&!x.mov&&x.t!=='taf').reduce((s,x)=>s+Math.max(0,(+x.min||0)-(x.id===M.it?fM:0)),0);
 ok('N04 Redução para 1h30 com a missão em andamento: mesma missão e mesmo bloco, histórico preservado (30 min feitos)',M2&&M2.id===M.id&&itM&&fM===30&&SS.some(s=>s.ms===M.id),JSON.stringify({ms:M2&&M2.id===M.id,item:!!itM,fM}));
 ok('N04 O saldo executável de hoje encolhe: feito (70 min) + o que falta ≤ 90 min',pr&&real+saldo<=90,`feito ${real} + saldo ${saldo}`);
 await p.ctx.close();
 /* N05 semana com mudança no meio: saldo semanal */
 p=await fresh(b);{const c0=await cfg();await setDoc('/users/aluno',{...c0,diasH:[2,2,2,2,2,2,2],horasSemana:10});
  const pl=await espera(p,()=>{const P=window.__F.cfg().plano;return P&&P.cap&&P.cap.split(',').reduce((s,x)=>s+ +x,0)<=600&&P},null,15000);const capW=await F(p,()=>window.__F.capd());const semr=await F(p,()=>window.__F.semr());
  const futuro=Object.entries(pl.itens).filter(([d])=>d>=today).reduce((s,[,L])=>s+L.filter(x=>!x.mov&&!x.ok&&x.t!=='taf').reduce((t,x)=>t+(+x.min||0),0),0);
  ok('N05 Limite semanal de 10 h com 2 h/dia: o que resta planejado da semana não passa do saldo semanal',futuro<=semr&&semr<=600&&capW.reduce((s,x)=>s+x,0)<=600,`planejado ${futuro} ≤ saldo ${semr}`);}
 /* N17 questões sem finalidade (registros antigos) */
 {const lp=await aulasDe(LP);const a=lp[3];await teo(LP,a.id,a.nome,addD(-5),[1,10],15);const old=d=>ses({tipo:'questoes',m:LP,assunto:a.nome,aid:a.id,data:d,q:20,ac:8,min:60,x:2});await old(addD(-3));await old(addD(-2));await sleep(2500);
  const d=await F(p,id=>window.__F.dom(id),a.id);const fl=await F(p,()=>window.__F.fila());
  ok('N17 Questões antigas sem finalidade não viram fixação nem reforço (contadas à parte)',d.q===0&&d.ind===2&&!fl.some(x=>x.id===a.id),JSON.stringify({q:d.q,ind:d.ind}))}
 /* N20 mudança de composição do grupo de revisão */
 {const dc=await aulasDe(DC);const a=dc[2];await teo(DC,a.id,a.nome,addD(-2),[1,40],60);await sleep(2500);const r1=await F(p,()=>window.__F.revn());const sA=r1.reduce((s,x)=>s+x,0);
  await teo(DC,a.id,a.nome,addD(-1),[41,80],60);await sleep(2500);const r2=await F(p,()=>window.__F.revn());const sB=r2.reduce((s,x)=>s+x,0);
  const rv=await F(p,id=>window.__F.revs(id),a.id);const due7=rv.filter(r=>!r.done&&!r.susp&&r.due<=addD(6));const ks=(await F(p,()=>window.__F.revk())).filter(k=>k.startsWith(a.id+'|'));
  ok('N20 Grupo de revisão muda de composição (2º trecho entra): cada revisão individual é contada uma única vez na semana',ks.length===new Set(ks).size&&ks.length===due7.length,`chaves ${ks.length} (únicas ${new Set(ks).size}) · revisões pendentes na semana ${due7.length}`);
  ok('N20 O 2º trecho acrescenta no máximo o tempo de um trecho (o 1º não é contado de novo)',sA>0&&sB-sA<=sA,`1 trecho: ${sA} min (${r1.join(',')}) · 2 trechos: ${sB} min (${r2.join(',')})`);}
 ok('G5 Sem erros de JavaScript',!p.errs.length,p.errs.join(' ; '));await p.ctx.close()});
const f=R.filter(x=>!x.ok).length;console.log(`\nTOTAL ${R.length} verificações · ${R.length-f} OK · ${f} falhas`);fs.writeFileSync('/tmp/e21/suite3.result.json',JSON.stringify(R,null,1));
await b.close();srv.close();process.exit(f?1:0)})();
