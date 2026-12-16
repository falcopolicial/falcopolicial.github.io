// Etapa 5 · correções: VALIDAÇÃO PELA INTERFACE (aluno e dados fictícios, emulador). Toda ação por botões e formulários
// reais; depois de cada ação confere estado gravado, minutos, saldo do bloco, posição do ciclo, revisões e plano.
const LEG='Legislação da PMDF',MATm='Matemática e Raciocínio Lógico';
const CIC=[{m:LP,h:2.5},{m:DC,h:3},{m:LEG,h:2},{m:DA,h:2.5}];
const mkCfg=async(dt,o={})=>{const c0=await getDoc('/users/aluno');const c={...c0,diasH:[3,3,3,3,3,3,3],ciclo:CIC,pos:0,voltas:0,posTs:Date.parse(dt+'T07:00:00'),...o};delete c.plano;delete c.planoMarks;await setDoc('/users/aluno',c)};
const pl=(p,d)=>F(p,d=>(window.__F.plano().itens[d]||[]).filter(x=>!x.mov).map(x=>({t:x.t,m:x.m||'',min:x.min,ok:!!x.ok,and:!!x.and,bi:x.bi})),d);
const totM=async(p,m,ds)=>{let s=0;for(const d of ds)for(const x of await pl(p,d))if(x.t==='bl'&&x.m===m)s+=x.min;return s};
async function reg(p,m,pi,pf,min,fim,conf,data){await H.go(p,'painel');await sleep(900);await p.click('[data-a="reg-open"] >> nth=0');await sleep(400);
 if(data)await p.fill('#r-d',data);await p.selectOption('#r-t','estudo');await sleep(100);await p.selectOption('#r-m',m);await sleep(200);
 const aid=await F(p,m=>window.__F.prox(m),m);await p.selectOption('#r-aid',aid);await sleep(200);
 await p.selectOption('#r-mt','pdf');await p.fill('#r-pi',String(pi));await p.fill('#r-pf',String(pf));await p.fill('#r-min',String(min));await p.dispatchEvent('#r-min','change');await sleep(150);
 const vis=await p.evaluate(()=>!document.querySelector('#r-fiml').hidden);let v2=null;if(fim&&vis){await p.check('#r-fim');await sleep(150);v2=await p.isVisible('#r-fim2');if(conf&&v2)await p.check('#r-fim2')}
 await submit(p);await sleep(1500);await fechaDlg(p);return{vis,v2}}
async function replan(p){await H.go(p,'estudo-semana');await sleep(600);await p.click('[data-a=replan]');await sleep(300);await submit(p);await sleep(1500)}
const cards=async p=>{await H.go(p,'estudo-semana');await sleep(700);return p.evaluate(()=>[...document.querySelectorAll('.pc')].map(e=>e.className.replace('pc ','')+' | '+e.innerText.replace(/\n/g,' / ')))};
const sesL2=async()=>(await list('/users/aluno/sessoes'));
async function acha(p,sel){for(const pg of ['desempenho-semana','estudo-semana','painel','estudo-ciclo']){await H.go(p,pg);await sleep(600);if(await p.$(sel))return true}return false}
(async()=>{const srv=await H.serve();const b=await chromium.launch();const only=process.argv[2];const D='2026-12-16',D2='2026-12-17',D3='2026-12-18',W=[D,D2,D3,'2026-12-19','2026-12-20'];
 const run=async(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{await fn()}catch(e){ok(id+' (erro no teste)',false,(e.message||'').split('\n')[0])}};
 async function novo(dt,o){await H.seedBase();let p=await abreDia(b,dt||D,true);await p.ctx.close();await mkCfg(dt||D,o);return abreDia(b,dt||D)}

 await run('V1',async()=>{const p=await novo();const d0=await pl(p,D2);
  await reg(p,LP,1,13,3);await reg(p,DC,1,1,3);const r2=await pl(p,D2),c=await cfgDoc();
  ok('V1a registro rápido gera revisão em 17/12 e ela entra no plano sem replanejar',!d0.some(x=>x.t==='rev')&&r2.some(x=>x.t==='rev'&&x.min>=20),J(r2));
  ok('V1b revisão marcada como confirmada (gerada pelo que foi estudado), não estimativa',(await cards(p)).some(t=>/t-rev/.test(t)&&/Revisões já geradas pelo que você estudou/.test(t)));
  ok('V1c posição do ciclo não avança com sessão de 3 min',c.pos===0,c.pos);
  const ss=await sesL2();ok('V1d minutos gravados = 3 + 3',ss.reduce((a,s)=>a+(+s.min||0),0)===6,ss.map(s=>s.min));
  /* V2: replanejar com bloco parcialmente feito: DC continua com 3 h no total, sem duplicar nem sumir */
  await replan(p);const dc=await totM(p,DC,[D,D2,D3]);ok('V2a replanejar com bloco começado: o bloco de Constitucional (qua a sex) soma 3 h, sem duplicar nem sumir',dc===180,dc);
  const h=await pl(p,D);ok('V2b Língua Portuguesa segue em andamento, não verde',h.some(x=>x.m===LP&&x.and&&!x.ok),J(h));
  const cs=await cards(p);ok('V2c cartão mostra realizado, previsto e o que falta',cs.some(t=>/Língua Portuguesa \/ Em andamento · realizado 0h03 de 2h30 · faltam 2h27/.test(t)),cs.slice(0,4).join(' || '));
  /* V3: replanejamentos seguidos não avançam o ciclo */
  const snap=async()=>{const o=[];for(const d of W)o.push(await pl(p,d));return J(o)};const s1=await snap();await replan(p);await replan(p);const s3=await snap();const c3=await cfgDoc();
  ok('V3 três replanejamentos seguidos: plano idêntico, posição 0 e saldo do bloco preservado',s1===s3&&c3.pos===0&&await F(p,()=>window.__F.parc())===3,c3.pos);
  /* V4: edição e exclusão de sessão atualizam revisões e plano sozinhos */
  const sd=(await sesL2()).find(s=>s.m===DC);const achou=await acha(p,`[data-a=ss-del][data-id="${sd.id}"]`);
  if(achou){await p.click(`[data-a=ss-del][data-id="${sd.id}"]`);await sleep(400);await submit(p);await sleep(1800)}await H.go(p,'estudo-semana');await sleep(1500);
  const r4=await pl(p,D2);ok('V4a apagar a sessão de Constitucional: revisão de 17/12 diminui sozinha (20 → 10 min)',achou&&r4.some(x=>x.t==='rev'&&x.min===10),J(r4.filter(x=>x.t==='rev')));
  const sl=(await sesL2()).find(s=>s.m===LP);const a2=await acha(p,`[data-a=ss-ed][data-id="${sl.id}"]`);if(a2){await p.click(`[data-a=ss-ed][data-id="${sl.id}"]`);await sleep(400);await p.fill('#r-min','40');await submit(p);await sleep(1800);await fechaDlg(p)}
  const cs4=await cards(p);ok('V4b editar minutos (3 → 40): cartão mostra 0h40 realizados de 2h30',a2&&cs4.some(t=>/Língua Portuguesa \/ Em andamento · realizado 0h40 de 2h30/.test(t)),cs4.slice(0,3).join(' || '));
  ok('V4c sem erros na página',!p.errs.length,J(p.errs));await p.ctx.close()});

 await run('V5',async()=>{const p=await novo();const r=await reg(p,LP,1,13,3,true,false);const c=await cfgDoc();const h=await pl(p,D);
  ok('V5a "concluí o bloco" com 3 min de 2h30 pede confirmação do encerramento antecipado',r.v2===true,J(r));
  ok('V5b sem confirmar: ciclo não avança e o bloco não fica verde',c.pos===0&&h.some(x=>x.m===LP&&!x.ok),J(h));
  const r2=await reg(p,LP,14,20,3,true,true);const c2=await cfgDoc();const cs=await cards(p);
  ok('V5c confirmado: ciclo avança uma posição',c2.pos===1,c2.pos);
  ok('V5d cartão verde diz "encerrado antes" com o tempo realizado, sem horas não registradas',cs.some(t=>/t-bl ok \| Língua Portuguesa \/ ✓ Encerrado antes · realizado 0h06 de 2h30 previstas.*0h06 feitas/.test(t)),cs.slice(0,3).join(' || '));
  const prog=await p.evaluate(()=>{const e=[...document.querySelectorAll('.card b')].find(x=>/ de /.test(x.textContent));return e&&e.textContent});ok('V5g progresso da semana conta o realizado (0h06), não as 2h30 previstas',prog&&/^0h06 de/.test(prog),prog);
  const mk=(await cfgDoc()).planoMarks||{};ok('V5e marcação grava o realizado (fm = 6 min)',Object.values(mk).some(x=>x.ok&&x.fm===6),J(mk));
  await replan(p);const c3=await cfgDoc();ok('V5f replanejar depois não avança de novo',c3.pos===1,c3.pos);await p.ctx.close()});

 await run('V6',async()=>{const p=await novo();await reg(p,LP,1,60,150,true,false);await reg(p,DC,1,5,30);
  ok('V6a 3 h estudadas: minutos do dia = 180 (saldo do dia 0)',(await hojeMin(p))===180,await hojeMin(p));
  const c=await cfgDoc(),h=await pl(p,D);ok('V6b bloco de 2h30 concluído sem pedir confirmação; ciclo em Constitucional',c.pos===1&&h.some(x=>x.m===LP&&x.ok),J(h));
  await replan(p);const h2=await pl(p,D);const novos=h2.filter(x=>x.t==='bl'&&!x.ok&&!x.and);ok('V6c replanejar com o dia cheio não cria atividade nova hoje',!novos.length,J(h2));
  const dc=await totM(p,DC,W);ok('V6d Constitucional mantém 3 h no total (30 min feitos + restante)',Math.abs(dc-180)<=5,dc);await p.ctx.close()});

 await run('V7',async()=>{let p=await novo();await reg(p,LP,1,13,30);await p.ctx.close();
  p=await abreDia(b,'2026-12-21');const c=await cfgDoc();const seg=await pl(p,'2026-12-21');
  ok('V7a nova semana: começa do bloco atual (Língua Portuguesa) com o restante (2 h)',c.pos===0&&seg[0]&&seg.find(x=>x.t==='bl').m===LP&&seg.find(x=>x.t==='bl').min===120,J(seg));
  ok('V7b histórico preservado (sessão de 16/12 continua)',(await sesL2()).some(s=>s.data===D&&s.min===30));
  /* V8: dois aparelhos: o registro de um aparece no outro, com a mesma posição e o mesmo plano */
  const q=await abreDia(b,'2026-12-21');await reg(p,LP,14,30,60);await sleep(2500);
  const pa=J(await pl(p,'2026-12-21')),pb=J(await pl(q,'2026-12-21'));const fa=await F(p,()=>window.__F.parc()),fb=await F(q,()=>window.__F.parc());
  ok('V8 sincronização entre dois aparelhos: mesmo plano e mesmo saldo do bloco',pa===pb&&fa===fb,pa+' | '+pb);await q.ctx.close();await p.ctx.close()});

 await run('V9',async()=>{/* introdução progressiva dentro da Fase 1, pela interface */
  const p=await novo(D,{ciclo:[[LP,2],[DC,3],[DP,3],[LP,2],[DA,3],['Direito Processual Penal',3],['Direito Penal Militar',2],['Direito Processual Penal Militar',2]].map(([m,h])=>({m,h})),diasH:[2,3,3,3,3,3,3],pos:1});
  await reg(p,DC,1,4,20);const parc0=await F(p,()=>window.__F.parc()),c0=await cfgDoc();
  await painel(p);ok('V9a cartão Estratégia decide: Legislação da PMDF entra (eliminatória), sem "inclua quando fizer sentido"',/Ajuste do ciclo: Legislação da PMDF entra agora/.test(await estrTxt(p))&&!/fizer sentido/.test(await estrTxt(p)));
  await clicaEstr(p,'[data-a=c6-ok]');await sleep(400);const pv=await p.evaluate(()=>document.querySelector('#dlg').innerText);
  ok('V9b prévia mostra motivo, entrada, distribuição e impacto',/Entram no ciclo/.test(pv)&&/Distribuição por semana/.test(pv)&&/horas da semana continuam 20 h/.test(pv),pv.slice(0,300));
  await submit(p);await sleep(1800);const c1=await cfgDoc();
  ok('V9c Legislação da PMDF no ciclo e volta com 20 h (disponibilidade preservada)',c1.ciclo.some(x=>x.m===LEG)&&c1.ciclo.reduce((a,x)=>a+x.h,0)===20,J(c1.ciclo));
  ok('V9d diasH, horasSemana e histórico intactos',J(c1.diasH)===J(c0.diasH)&&c1.horasSemana===c0.horasSemana&&(await sesL2()).length===1);
  ok('V9e posição continua em Constitucional e o tempo feito do bloco continua contado',c1.ciclo[c1.pos].m===DC&&(await F(p,()=>window.__F.parc()))===parc0,c1.pos+' '+c1.ciclo[c1.pos].m+' parc antes '+parc0+' depois '+(await F(p,()=>window.__F.parc())));
  const it=await F(p,()=>Object.values(window.__F.plano().itens).flat().filter(x=>x.t==='bl').map(x=>x.m));ok('V9f plano da semana já inclui a matéria nova sem replanejar à mão',it.includes(LEG),J(it));
  const r=await F(p,()=>window.__F.c6());ok('V9g sem fundamentos, a próxima (Matemática) espera com motivo objetivo',r.espera.some(e=>e.m===MATm&&/fundamentos/.test(e.why))&&!r.entra.length,J(r.espera));await p.ctx.close()});

 await run('V10',async()=>{/* matéria relevante fora do ciclo tempo demais: entra mesmo sem fundamentos */
  const p=await novo(D,{faseDesde:addD(D,-30),ciclo:[...CIC]});const r=await F(p,()=>window.__F.c6());
  ok('V10 fora há 30 dias (limite da Fase 1: 21): Matemática entra',r.entra.some(e=>e.m===MATm&&/fora do ciclo há 30 dias/.test(e.why)),J(r.entra));await p.ctx.close()});

 await run('V11',async()=>{/* edital publicado durante a Fase 1: Fase 4 sem depender das fases anteriores */
  const p=await novo(D,{ciclo:[...CIC],pos:1});await reg(p,DC,1,4,20);const parc0=await F(p,()=>window.__F.parc());
  await painel(p);await clicaEstr(p,'[data-a=ed5-reg]');await confirma(p);await painel(p);
  const t=await estrTxt(p);ok('V11a edital registrado na Fase 1: recomenda Fase 4 na hora',/passar para a Fase 4/.test(t),t.slice(0,200));
  await clicaEstr(p,'[data-a=fase-ok]');await sleep(400);const pv=await p.evaluate(()=>document.querySelector('#dlg').innerText);
  ok('V11b prévia da Fase 4 mostra atividades (simulado e redação) e impacto',/Atividades: simulado não há.*→ simulado 2 por semana/.test(pv.replace(/\n/g,' '))&&/Impacto/.test(pv),pv.slice(0,600));
  await submit(p);await sleep(1800);const c=await cfgDoc();
  ok('V11c fase 4 aplicada com todas as pertinentes com material no ciclo',c.fase===4&&[LEG,MATm,'Inglês','Criminologia',DP,'Direito Processual Penal'].every(m=>c.ciclo.some(x=>x.m===m)),J(c.ciclo.map(x=>x.m)));
  ok('V11d horas da semana iguais (meta de 20 h) e bloco em andamento preservado',c.ciclo.reduce((a,x)=>a+x.h,0)===20&&c.horasSemana===20&&c.ciclo[c.pos].m===DC&&(await F(p,()=>window.__F.parc()))===parc0,c.ciclo.reduce((a,x)=>a+x.h,0)+' '+c.ciclo[c.pos].m);
  const ev=await F(p,()=>{const P=window.__F.plano();return{it:Object.values(P.itens).flat().filter(x=>x.t==='sim'||x.t==='simp'||x.t==='red').map(x=>x.t),def:(P.def||[]).map(x=>x.t||x)}});ok('V11e plano reorganizado com as atividades da Fase 4 (simulado/treino parcial/redação no plano ou no déficit declarado)',ev.it.some(t=>t==='sim'||t==='simp')||(ev.def.length&&ev.it.includes('red')),J(ev));
  ok('V11f parâmetros de atividade da Fase 4 em uso (reforço até 35%)',(await F(p,()=>window.__F.par3().refFrac))===0.35);await p.ctx.close()});

 await run('V12',async()=>{/* Fase 1 → Fase 2 com evolução real do ciclo: fundamentos concluídos nas essenciais */
  const p0=await novo(D,{faseDesde:addD(D,-40),inicio:addD(D,-40),ciclo:[[LP,2],[DC,2.5],[DP,2.5],[LEG,3],[DA,2.5],['Direito Processual Penal',2.5],['Direito Penal Militar',2.5],['Direito Processual Penal Militar',2.5]].map(([m,h])=>({m,h}))});await p0.ctx.close();
  const AS=await list('/users/aluno/assuntos');let k=0;
  for(const m of [LP,DC,DP,LEG,DA,'Direito Processual Penal','Direito Penal Militar','Direito Processual Penal Militar']){const a=AS.filter(x=>x.m===m).sort((x,y)=>(x.o??1e4)-(y.o??1e4))[0];
   for(let d=35;d>=9;d-=2){k++;await setDoc('/users/aluno/sessoes/z'+k,{id:'z'+k,v:2,x:3,ts:Date.parse(addD(D,-d)+'T08:00'),tipo:'estudo',m,assunto:a.nome,aid:a.id,data:addD(D,-d),mt:'pdf',pg:[1,2],min:15,q:0,ac:0,fx:{},material:''})}
   k++;await setDoc('/users/aluno/sessoes/z'+k,{id:'z'+k,v:2,x:3,ts:Date.parse(addD(D,-20)+'T09:00'),tipo:'estudo',m,assunto:a.nome,aid:a.id,data:addD(D,-20),mt:'pdf',pg:[3,a.pg||30],min:60,tc:true,q:0,ac:0,fx:{},material:''})}
  const p=await abreDia(b,D);await painel(p);const t=await estrTxt(p);
  ok('V12a fundamentos completos (cobertura baixa): recomenda a Fase 2 com o motivo',/passar para a Fase 2/.test(t)&&/fundamentos: 100%/.test(t),t.slice(0,500));
  const c0=await cfgDoc();await clicaEstr(p,'[data-a=fase-ok]');await sleep(400);const pv=await p.evaluate(()=>document.querySelector('#dlg').innerText);
  ok('V12b prévia: entra Matemática (maior peso) e mais uma; frequência muda (simulado a cada 15 dias)',/Matemática e Raciocínio Lógico/.test(pv)&&/a cada 15 dias/.test(pv),pv.slice(0,700));
  await submit(p);await sleep(1800);const c=await cfgDoc();
  ok('V12c Fase 2 aplicada: ciclo ganhou 2 matérias (cota da fase) e a volta continua com as 20 h da semana',c.fase===2&&new Set(c.ciclo.map(x=>x.m)).size===new Set(c0.ciclo.map(x=>x.m)).size+2&&c.ciclo.reduce((a,x)=>a+x.h,0)===20,J(c.ciclo));
  ok('V12d histórico intacto',(await sesL2()).length===k);await p.ctx.close()});

 await run('V13',async()=>{/* sobra curta (2h30 + 20 min): usa fixação pendente quando existe; sem pendência, continuidade breve */
  const p0=await novo();await p0.ctx.close();const AS=await list('/users/aluno/assuntos');const a=AS.filter(x=>x.m===DC).sort((x,y)=>(x.o??1e4)-(y.o??1e4))[0];
  await setDoc('/users/aluno/sessoes/f1',{id:'f1',v:2,x:3,ts:Date.parse(addD(D,-9)+'T08:00'),tipo:'estudo',m:DC,assunto:a.nome,aid:a.id,data:addD(D,-9),mt:'pdf',pg:[1,a.pg||40],min:90,tc:true,q:0,ac:0,fx:{},material:''});
  const p=await abreDia(b,D);const it=await F(p,()=>{const P=window.__F.proj();return Object.entries(window.__F.plano().itens).flatMap(([d,L])=>L.filter(x=>x.t==='bl').map(x=>({d,m:x.m,min:x.min,q:(P[x.id]||[]).map(s=>s.t)})))});
  const dc=it.filter(x=>x.m===DC),curto=it.filter(x=>x.min<=30);ok('V13a fixação pendente da aula concluída abre o bloco de Constitucional',dc[0]&&dc[0].q[0]==='fixp',J(dc));ok('V13b sobras curtas só com atividade elegível (continuação, fixação ou lei); nenhuma inventada',curto.length>0&&curto.every(x=>x.q.length&&x.q.every(t=>['teo','fix','fixp','lei','leip'].includes(t))),J(curto));await p.ctx.close()});

 const nf=R.filter(x=>!x.ok).length;console.log(`\n${R.length-nf}/${R.length} ok`);if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(R,null,1));
 await b.close();srv.close();process.exit(nf?1:0)})().catch(e=>{console.log('ERRO',e);process.exit(1)});
