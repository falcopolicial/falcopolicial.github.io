// Etapa 5 · correções: testes puros do motor de composição do ciclo (EST6) e dos critérios de fase (EST5 alterado).
const E=require(process.env.EST6||'/tmp/e21/e6/estr6-puro.js');const R=[];const ok=(n,c,d='')=>{R.push({n,ok:!!c,d:String(d).slice(0,300)});console.log((c?'OK   ':'FALHA')+' | '+n+(c?'':' | '+String(d).slice(0,300)))};
const W={'Língua Portuguesa':[10,1,12],'Inglês':[4,0,3],'Matemática e Raciocínio Lógico':[9,0,5],'Atualidades':[7,0,1],'Legislação da PMDF':[10,1,11],
'Direito Constitucional':[6,0,18],'Direito Administrativo':[6,0,10],'Direito Penal':[6,0,19],'Direito Processual Penal':[6,0,14],'Direito Penal Militar':[6,0,10],'Direito Processual Penal Militar':[6,0,5],'Criminologia':[4,0,3]};
const mk=(o={})=>{const m={};for(const[k,[p,e,a]]of Object.entries(W))m[k]={peso:p,elim:!!e,aulas:a,areaFrac:0.5,semMat:false,fund:false,cob:0,dif:0,fora:0,...(o[k]||{})};return m};
const BASE=[['Língua Portuguesa',2],['Direito Constitucional',3],['Direito Penal',3],['Língua Portuguesa',2],['Direito Administrativo',3],['Direito Processual Penal',3],['Direito Penal Militar',2],['Direito Processual Penal Militar',2]].map(([m,h])=>({m,h}));
const soma=c=>Math.round(c.reduce((a,b)=>a+b.h,0)*10)/10,mats=c=>new Set(c.map(b=>b.m)),hm=(c,m)=>c.filter(b=>b.m===m).reduce((a,b)=>a+b.h,0);
const ctx=(o={})=>({f:1,hSem:20,ciclo:BASE,pos:1,parc:0,mats:mk(),reg:1,rev:0.2,diasProva:null,...o});
const fundEss=()=>mk(Object.fromEntries(['Língua Portuguesa','Legislação da PMDF','Direito Constitucional','Direito Administrativo','Direito Penal','Direito Processual Penal','Direito Penal Militar'].map(m=>[m,{fund:true}])));
// P1 disponibilidade preservada em todas as fases e cargas
for(const f of [0,1,2,3,4])for(const h of [10,15,20,30,35]){const r=E.compR(ctx({f,hSem:h,mats:fundEss()}));ok(`P1 F${f} ${h} h: soma da volta = ${h} h`,soma(r.ciclo)===h,soma(r.ciclo))}
// P2 nenhuma matéria sai do ciclo
for(const f of [1,2,3,4]){const r=E.compR(ctx({f,mats:fundEss()}));ok(`P2 F${f}: todas as matérias do ciclo continuam`,[...mats(BASE)].every(m=>mats(r.ciclo).has(m)))}
// P3 F1 sem fundamentos: eliminatória entra (é base); não essenciais esperam com motivo
{const r=E.compR(ctx());ok('P3a F1 sem fundamentos: Legislação da PMDF (eliminatória) entra',r.entra.map(e=>e.m).join()==='Legislação da PMDF',J(r.entra));
 const w=r.espera.find(e=>e.m==='Matemática e Raciocínio Lógico');ok('P3b Matemática espera pelos fundamentos',w&&/fundamentos/.test(w.why),w&&w.why)}
// P4 introdução progressiva dentro da fase
{const c1=E.compR(ctx({mats:fundEss()}));ok('P4a F1 com fundamentos: a essencial ausente entra e só 1 não essencial (a de maior peso, Matemática); as demais esperam "uma por vez"',c1.entra.map(e=>e.m).join()==='Legislação da PMDF,Matemática e Raciocínio Lógico'&&c1.espera.some(e=>/uma inclusão por vez/.test(e.why)),J(c1.entra));
 const c2=E.compR(ctx({ciclo:c1.ciclo,pos:c1.pos,mats:fundEss()}));ok('P4b reavaliação seguinte: entra a próxima por peso (Atualidades, 7 questões)',c2.entra.length===1&&c2.entra[0].m==='Atualidades',J(c2.entra));
 const c3=E.compR(ctx({f:2,ciclo:c1.ciclo,pos:c1.pos,mats:fundEss()}));ok('P4c F2: até 2 não essenciais por avaliação',c3.entra.length===2,J(c3.entra));
 {const M=fundEss();['Inglês','Criminologia','Atualidades','Matemática e Raciocínio Lógico'].forEach(m=>M[m].fora=40);const r=E.compR(ctx({f:2,ciclo:c1.ciclo,pos:c1.pos,mats:M}));ok('P4e várias fora do limite: a cota da fase vale (2), sem pôr todas de uma vez',r.entra.length===2&&r.espera.filter(e=>/por vez/.test(e.why)).length===1,J(r.entra))}
 const c4=E.compR(ctx({ciclo:c2.ciclo,pos:c2.pos,mats:fundEss()}));ok('P4d volta continua com 20 h depois de duas inclusões',soma(c4.ciclo)===20&&soma(c2.ciclo)===20)}
// P5 portões: sobrecarga de revisões, irregularidade, espera máxima
{const a=E.compR(ctx({mats:fundEss(),ciclo:BASE.concat([{m:'Legislação da PMDF',h:2}]),rev:2}));ok('P5a revisões acumuladas seguram matéria nova',!a.entra.length&&a.espera.some(e=>/revisões/.test(e.why)),J(a.entra));
 const b=E.compR(ctx({mats:fundEss(),ciclo:BASE.concat([{m:'Legislação da PMDF',h:2}]),reg:0.3}));ok('P5b estudo irregular segura matéria nova',!b.entra.length&&b.espera.some(e=>/irregular/.test(e.why)));
 const M=fundEss();M['Matemática e Raciocínio Lógico'].fora=25;const c=E.compR(ctx({mats:M,ciclo:BASE.concat([{m:'Legislação da PMDF',h:2}]),reg:0.3,rev:2}));
 ok('P5c matéria relevante fora há 25 dias (limite F1: 21) entra mesmo com os portões fechados',c.entra.some(e=>e.m==='Matemática e Raciocínio Lógico'&&/fora do ciclo há 25 dias/.test(e.why)),J(c.entra));
 const M2=mk();M2['Inglês'].fora=25;const d=E.compR(ctx({mats:M2,ciclo:BASE.concat([{m:'Legislação da PMDF',h:2}])}));ok('P5d sem fundamentos, a espera máxima também vale',d.entra.some(e=>e.m==='Inglês'),J(d.entra))}
// P6 F4: todas as pertinentes com material; sem material espera com motivo
{const M=mk({'Atualidades':{semMat:true}});const r=E.compR(ctx({f:4,mats:M,reg:0.1,rev:5}));ok('P6a F4 inclui todas as pertinentes com material, mesmo com portões fechados',['Legislação da PMDF','Matemática e Raciocínio Lógico','Inglês','Criminologia'].every(m=>mats(r.ciclo).has(m)),J(r.entra));
 ok('P6b sem material não entra e explica',!mats(r.ciclo).has('Atualidades')&&r.espera.some(e=>e.m==='Atualidades'&&/sem material/.test(e.why)));ok('P6c F4 mantém 20 h',soma(r.ciclo)===20)}
// P7 bloco em andamento preserva o que falta e a posição aponta para a mesma matéria
{const r=E.compR(ctx({f:4,pos:1,parc:150}));ok('P7a posição continua na mesma matéria (Constitucional)',r.ciclo[r.pos].m==='Direito Constitucional',r.ciclo[r.pos]&&r.ciclo[r.pos].m);ok('P7b bloco em andamento com 2h30 feitas fica com 3h+',r.ciclo[r.pos].h>=3,r.ciclo[r.pos].h);ok('P7c soma preservada',soma(r.ciclo)===20,soma(r.ciclo))}
// P8 capacidade: 10 h por semana não comportam tudo
{const r=E.compR(ctx({f:4,hSem:10}));ok('P8 10 h: o que não cabe espera com motivo e a volta tem 10 h',soma(r.ciclo)===10&&r.espera.some(e=>/não cabe/.test(e.why)),J(r.espera.map(e=>e.m)))}
// P9 dificuldade e consolidação
{const a=E.compR(ctx({f:3,hSem:30,mats:fundEss()})),M=fundEss();M['Direito Constitucional'].dif=3;const b=E.compR(ctx({f:3,hSem:30,mats:M}));ok('P9a cobertura baixa com dificuldade persistente: Constitucional ganha tempo',hm(b.ciclo,'Direito Constitucional')>hm(a.ciclo,'Direito Constitucional'),hm(a.ciclo,'Direito Constitucional')+' → '+hm(b.ciclo,'Direito Constitucional'));
 const M1=fundEss();M1['Direito Penal'].cob=0.5;const a2=E.compR(ctx({f:3,hSem:30,mats:M1}));const M2=fundEss();M2['Direito Penal'].cob=0.95;const c=E.compR(ctx({f:3,hSem:30,mats:M2}));ok('P9b F3: matéria consolidada (95%, sem dificuldade) recebe menos que a mesma matéria a 50%',hm(c.ciclo,'Direito Penal')<hm(a2.ciclo,'Direito Penal'),hm(a2.ciclo,'Direito Penal')+' → '+hm(c.ciclo,'Direito Penal'))}
// P10 determinismo e prova próxima
{const x=J(E.compR(ctx({f:2,mats:fundEss()}))),y=J(E.compR(ctx({f:2,mats:fundEss()})));ok('P10a determinístico',x===y);const r=E.compR(ctx({f:1,diasProva:90}));ok('P10b prova em 90 dias: entram todas as que cabem',['Matemática e Raciocínio Lógico','Inglês','Criminologia'].every(m=>mats(r.ciclo).has(m)),J(r.entra))}
// P11 essenciais
{const e=E.essR(mk());ok('P11 essenciais: eliminatórias + núcleo da área (10+ aulas)',e['Língua Portuguesa']&&e['Legislação da PMDF']&&e['Direito Penal Militar']&&!e['Matemática e Raciocínio Lógico']&&!e['Direito Processual Penal Militar'],J(e))}
ok('P11b eliminatória com pouco material também é essencial',E.essR({X:{peso:10,elim:true,aulas:3,areaFrac:0.5}}).X===true);
// P12 critérios de fase do EST5 (texto injetado no app): cópia do critério alterado
const vm=require('vm'),fs=require('fs');const html=fs.readFileSync(process.env.HTML||'/tmp/e21/new.html','utf8');const a0=html.indexOf('const EST5=(()=>{'),a1=html.indexOf('})();',a0)+5;const ctxv={};vm.createContext(ctxv);vm.runInContext(html.slice(a0,a1)+';this.EST5=EST5',ctxv);const E5=ctxv.EST5;
const sn=(o)=>({oficial:false,diasEstudo:30,matsAval:7,matsPrev:7,cob:0.1,matsCont:7,diasFase:30,dif:0,avaliadas:5,sims:1,fund:0,todas:false,diasProva:null,...o});
ok('P12a F1→F2: cobertura 10% sem fundamentos não avança',!E5.critFaseR(1,sn()).ok);
ok('P12b F1→F2: cobertura 10% com fundamentos completos avança (35% deixa de ser absoluto)',E5.critFaseR(1,sn({fund:1})).ok);
ok('P12c F1→F2: cobertura 35% sem fundamentos continua avançando (caminho antigo)',E5.critFaseR(1,sn({cob:0.36})).ok);
ok('P12d F2→F3: cobertura 40% com todas as matérias no ciclo, fundamentos e 56+ dias avança',E5.critFaseR(2,sn({cob:0.4,todas:true,fund:1,diasFase:60})).ok);
ok('P12e F2→F3: cobertura 40% sem todas as matérias não avança',!E5.critFaseR(2,sn({cob:0.4,todas:false,fund:1,diasFase:60})).ok);
ok('P12f prova em 100 dias antecipa a fase',E5.critFaseR(2,sn({diasProva:100})).ok&&E5.critFaseR(1,sn({diasProva:100})).ok);
ok('P12g edital oficial leva à Fase 4 de qualquer fase',[0,1,2,3].every(f=>E5.critFaseR(f,sn({oficial:true})).para===4));
const nf=R.filter(x=>!x.ok).length;console.log(`\n${R.length-nf}/${R.length} ok`);if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(R,null,1));process.exit(nf?1:0);
function J(x){return JSON.stringify(x)}
