// Etapa 5: testes do núcleo estratégico puro (EST5), da base de referência (REF5) e do ajuste do ciclo com o fator
// de outro concurso. Sem navegador, sem Firebase. Dados fictícios, exceto REF5 (base documental com fontes).
// Cada teste: condição inicial, ação, resultado esperado (escrito antes da implementação), observado.
// Sai com código 1 se qualquer verificação falhar. FALCO_FORCAR_FALHA=1 acrescenta uma falha proposital.
const fs=require('fs');
const E=new Function(fs.readFileSync(process.env.EST5||'/tmp/e21/p/estr5-puro.js','utf8')+';return EST5')();
let msrc=fs.readFileSync(process.env.MOTOR3||'/tmp/e21/p/motor3-puro.js','utf8');for(const[a,b]of JSON.parse(fs.readFileSync(process.env.SUBST5||'/tmp/e21/e5/subst5.json','utf8'))){if(msrc.split(a).length!==2)throw new Error('substituição ausente');msrc=msrc.replace(a,b)}
const M=new Function(msrc+';return{PAR3,ajusteCicloR,cicloAjR,domR}')();
const REF=JSON.parse(fs.readFileSync(process.env.REF5||'/tmp/e21/e5/ref5.json','utf8'));
const P3={...M.PAR3,outroFator:E.PAR5.outroFator};
const R=[];const ok=(n,c,det='')=>{R.push({n,ok:!!c,det:String(det).slice(0,400)});console.log((c?'OK   ':'FALHA')+' | '+n+(det?' | '+String(det).slice(0,240):''))};
const only=process.argv[2];const run=(id,fn)=>{if(only&&!only.split(',').includes(id))return;try{fn()}catch(e){ok(id+' (erro no teste)',false,e.stack.split('\n').slice(0,3).join(' '))}};
const J=JSON.stringify;const LP='Língua Portuguesa';
const HIST={dias:30,ses:20};
const st=(m,x={})=>({m,h:1,cob:0.5,naoEst:0.2,dif:0,pend:0,dias:2,peso:0,...x});
const fatores=L=>{const a=M.ajusteCicloR(L,P3,HIST);return Object.fromEntries(Object.entries(a).map(([k,v])=>[k,v.f]))};

/* ============ A. referências ============ */
run('A1',()=>{const ref={oficial:{areas:[{id:'g',q:50,mats:{X:10,Y:null}}]}};const p=E.pesoR(ref,'X'),c=E.critFaseR(2,{oficial:true});
 ok('A1 Edital oficial: peso da matéria vem do documento (10 questões) e a fase 4 passa a ser recomendável',p.q===10&&p.sit==='materia'&&c.ok&&c.para===4,J([p,c]))});
run('A2',()=>{const p=E.pesoR(REF,LP),h=E.pesoR({oficial:REF.historico},LP);
 ok('A2 Sem edital novo: o alvo não tem peso (desconhecido); o edital de 2018 só dá referência histórica (8 questões de LP)',REF.alvo.oficial===false&&p.q===null&&p.sit==='desconhecido'&&h.q===8&&h.sit==='materia',J([REF.alvo.situacao,p,h]))});
run('A3',()=>{const d=E.docsVigentesR([{id:'e1'},{id:'r1',substitui:'e1'},{id:'x'}]).map(x=>x.id);
 ok('A3 Retificação substitui o documento anterior; o restante segue vigente',J(d)===J(['r1','x']),J(d))});
run('A4',()=>{const p=E.pesoR({oficial:REF.historico},'Direito Penal');
 ok('A4 Peso individual desconhecido: matéria listada sem quantidade fica null, com a área informada',p.q===null&&p.sit==='area'&&p.area==='especificos',J(p))});
run('A5',()=>{const ms=Object.keys(REF.historico.areas[1].mats),ps=ms.map(m=>E.pesoR({oficial:REF.historico},m));
 ok('A5 Área com total (30) não é dividida entre as 6 matérias (nenhum peso individual inventado)',ps.every(p=>p.q===null&&p.areaQ===30)&&ms.length===6,J(ps.map(p=>p.q)))});
run('A6',()=>{const i=E.incidR(REF.questoes,q=>q.m===LP,q=>q.m===LP);
 ok('A6 Amostra pequena: LP na prova de 2018 = numerador, denominador, 1 prova, período 2018, qualidade exploratória, sem efeito na decisão',i.num===i.den&&i.den>0&&i.provas===1&&J(i.periodo)===J([2018,2018])&&i.qual==='exploratoria'&&!E.usaIncidR(i),J(i))});
run('A7',()=>{const Q=REF.questoes.filter(q=>q.m===LP),D=[...Q,...Q.map(q=>({...q,caderno:'B'}))];const a=E.incidR(Q,()=>true,q=>q.n<=4),b=E.incidR(D,()=>true,q=>q.n<=4);
 ok('A7 Duplicidade: o mesmo caderno em outra versão (tipo B) não dobra numerador nem denominador',J(a)===J(b),J([a.num,a.den,b.num,b.den]))});
run('A8',()=>{const all=E.incidR(REF.questoes,()=>true,()=>true),an=REF.questoes.filter(q=>q.sit==='anulada').map(q=>q.n);
 ok('A8 Anuladas (17, 21, 34) ficam fora do denominador e aparecem em estatística separada',J(an)===J([17,21,34])&&all.den===57&&all.anuladas===3,J([all.den,all.anuladas,an]))});
run('A9',()=>{const Q=[{p:'x',n:1,sit:'valida',frac:[{gid:'a',w:0.5},{gid:'b',w:0.5}]},{p:'x',n:2,sit:'valida',gid:'a'}];const a=E.incidR(Q,()=>true,q=>q.gid==='a'),b=E.incidR(Q,()=>true,q=>q.gid==='b');
 ok('A9 Questão de vários assuntos: fração documentada (0,5 + 0,5), sem contar a questão duas vezes',a.num===1.5&&b.num===0.5&&a.den===2,J([a,b]))});
run('A10',()=>{const c=E.cicloRefR(['A','Realidade de Goiás','B'],['A','B','C'],REF.outros);const f=fatores([st('A'),st('B'),st('Realidade de Goiás',{outro:true})]);const aj=M.ajusteCicloR([st('A'),st('B'),st('Realidade de Goiás',{outro:true})],P3,HIST);
 ok('A10 Conteúdo de outro concurso: identificado, continua no ciclo, com menos tempo (dentro do limite de 15%) e motivo explícito',J(c.outros)===J(['Realidade de Goiás'])&&J(c.ausentes)===J(['C'])&&f['Realidade de Goiás']<1&&f['Realidade de Goiás']>=0.85-1e-9&&aj['Realidade de Goiás'].raz.includes('conteúdo de outro concurso'),J([c,f]))});
run('A11',()=>{const v=E.viabR5({ritmo:0.5,pg:100,prova:'2027-03-01',hoje:'2027-01-01',capSemana:600,revFrac:0.4,itens:[{id:'a',pg:100}],semExt:REF.semMaterial.length});
 ok('A11 Conteúdo previsto sem material: listado (10 itens) e informado na viabilidade, sem entrar como horas inventadas',REF.semMaterial.length===10&&v.semMaterial===10&&v.need.lo===150&&v.need.hi===250,J([v.need,v.semMaterial]))});
run('A12',()=>{const p=E.pesoR(null,'X'),i=E.incidR([],()=>true,()=>true),o=E.ordemR([{id:'b',o:2},{id:'a',o:1}]);
 ok('A12 Sem fontes externas: peso desconhecido, incidência desconhecida (0 de 0, sem percentual), aulas na ordem do catálogo',p.sit==='desconhecido'&&i.qual==='desconhecida'&&i.den===0&&J(o.map(x=>x.id))===J(['a','b']),J([p,i]))});
run('A13',()=>{const Q=REF.questoes,ks=new Set(Q.map(q=>q.p+'#'+q.n)),gids=Object.keys(REF.corresp),cls=new Set(Object.values(REF.corresp));const semGid=Q.filter(q=>q.gid&&!(q.gid in REF.corresp));
 ok('A13 Integridade da base: 60 questões únicas da prova mapeada; 111 aulas classificadas nas classes previstas; toda questão ligada aponta para aula existente; sem texto de questão',Q.length===60&&ks.size===60&&gids.length===111&&[...cls].every(c=>['conf','parc','comp','outro','semc','prev'].includes(c))&&!semGid.length&&Q.every(q=>!('enunciado' in q)&&!('texto' in q)),J([Q.length,gids.length,[...cls],semGid.length]))});
run('A14',()=>{const sit=REF.docs.map(d=>d.sit),pv=REF.provas.filter(p=>!p.mapeada);
 ok('A14 Cada documento tem concurso, cargo, ano, banca, fonte, data da consulta e situação; provas não acessadas ficam declaradas como não mapeadas',REF.docs.every(d=>d.concurso&&d.cargo&&d.ano&&d.banca&&d.fonte&&d.consulta&&d.sit)&&sit.every(s=>s==='OFC-ANT')&&pv.length===2&&pv.every(p=>p.motivo),J(sit))});

/* ============ B. diagnóstico ============ */
const Ql=(data,q,ac,x={})=>({data,q,ac,fin:'fix',...x});
run('B1',()=>{const d=M.domR([Ql('2027-01-01',15,8),Ql('2027-01-02',15,9)],M.PAR3);
 ok('B1 Dificuldade com amostra suficiente (17/30 em 2 dias = 56,7%) é crítica',d.cls==='crit'&&d.am,J([d.cls,d.q,d.ac,d.dias]))});
run('B2',()=>{const a=E.clsR(119,200,60,80),b=E.clsR(159,200,60,80),c=E.clsR(160,200,60,80);
 ok('B2 Limites exatos: 59,5% é crítico, 79,5% em desenvolvimento, 80% bom (sem arredondar para cima)',a==='crit'&&b==='dev'&&c==='bom',J([a,b,c]))});
run('B2b',()=>{const a=E.clsR(120,200,60,80),b=E.clsR(18,30,60,80);
 ok('B2b Exatamente 60% (120/200 e 18/30) não é crítico: em desenvolvimento',a==='dev'&&b==='dev',J([a,b]))});
run('B3',()=>{const d=M.domR([Ql('2027-01-01',1,0)],M.PAR3);const g=E.diagMatR([{cls:d.cls==='crit'?'crit':null,pg:10}]);
 ok('B3 Uma questão errada não vira dificuldade: amostra insuficiente e matéria "ainda não avaliada"',d.cls==='insuf'&&g.est==='nao_avaliado',J([d.cls,g.est]))});
run('B4',()=>{const g=E.diagMatR([{prev:true,pg:40,lidas:0,cls:null},{pg:20,lidas:20,cls:'bom'}]);
 ok('B4 Conhecimento prévio comprovado não conclui páginas: cobertura conta só as lidas (20 de 60)',g.prev===1&&Math.abs(g.cob-1/3)<1e-9,J(g))});
run('B5',()=>{const g=E.diagMatR([{pg:30,lidas:0,cls:null,cadComp:true},{pg:30,lidas:0,cls:null}]);
 ok('B5 Diagnóstico de escopo desconhecido (caderno compartilhado) não dá evidência individual',g.avaliadas===0&&g.semEv===2&&g.est==='nao_avaliado',J(g))});
run('B6',()=>{const g=E.diagMatR([{cls:'bom',queda:true,pg:10},{cls:'bom',pg:10}]);
 ok('B6 Histórico favorável com queda recente: a queda prevalece (matéria com dificuldade)',g.est==='dificuldade'&&g.queda===1,J(g))});
run('B7',()=>{const g=E.diagMatR([{cls:'bom',queda:false,pg:10}]);
 ok('B7 Recuperação depois do reforço: aula volta a "bom" sem queda',g.est==='bom',J(g))});
run('B8',()=>{const a=E.clsR(0,30,60,80),b=E.clsR(null,30,60,80),c=E.clsR(0,0,60,80);
 ok('B8 Sem acertos (0/30) é crítico; acerto ausente ou zero questões não é 0%',a==='crit'&&b===null&&c===null,J([a,b,c]))});
run('B9',()=>{const g=E.diagMatR([{pg:10},{pg:10}]);
 ok('B9 Sem evidência individual: "ainda não avaliado", sem nota zero',g.est==='nao_avaliado'&&g.avaliadas===0&&g.crit===0,J(g))});
run('B10',()=>{const g=E.diagMatR([{cls:'crit',pg:10},{cls:'bom',pg:10},{cls:'dev',pg:10}]);
 ok('B10 Indicadores separados: 3 avaliadas, 1 crítica, estado "dificuldade"',g.avaliadas===3&&g.crit===1&&g.est==='dificuldade',J(g))});

/* ============ C. priorização ============ */
run('C1',()=>{const f=fatores([st('A',{dif:2}),st('B')]);
 ok('C1 Relevante com desempenho baixo recebe mais tempo que outra igual sem dificuldade',f.A>1&&f.B<1,J(f))});
run('C2',()=>{const f=fatores([st('A',{cob:0.9,naoEst:0}),st('B'),st('C')]);
 ok('C2 Relevante com boa cobertura e sem dificuldade não ganha tempo (cede para as outras)',f.A<1,J(f))});
run('C3',()=>{const inc=E.incidR(REF.questoes,q=>q.m==='Criminologia',q=>q.m==='Criminologia');const f=fatores([st('Criminologia',{dif:2}),st('B',{dif:2})]);
 ok('C3 Menos frequente na prova histórica (amostra exploratória) com desempenho baixo: a incidência não reduz o reforço',!E.usaIncidR(inc)&&Math.abs(f.Criminologia-f.B)<1e-9,J([inc.num,inc.den,inc.qual,f]))});
run('C4',()=>{const o=E.ordemR([{id:'x',o:1,corr:'outro'},{id:'y',o:2,corr:'comp'},{id:'z',o:3,corr:'parc'}]);
 ok('C4 Relevante ainda não estudada vem antes de complementar e de outro concurso',J(o.map(a=>a.id))===J(['z','y','x'])&&o[0].why==='prevista'&&o[2].why==='outro',J(o.map(a=>[a.id,a.why])))});
run('C5',()=>{const o=E.ordemR([{id:'b',o:5,corr:'parc'},{id:'a',o:2,corr:'conf'},{id:'c',o:9,corr:'semc'}]);
 ok('C5 Pré-requisito: dentro da mesma classe, a ordem do catálogo é mantida',J(o.map(a=>a.id))===J(['a','b','c']),J(o.map(a=>a.id)))});
run('C5b',()=>{const o=E.ordemR([{id:'x',o:1,corr:'parc'},{id:'y',o:8,corr:'outro',ta:true}]);
 ok('C5b Aula em andamento continua primeiro, mesmo sendo complementar ou de outro concurso (sem interromper o PDF)',o[0].id==='y'&&o[0].why==='continua',J(o.map(a=>[a.id,a.why])))});
run('C6',()=>{const inc={num:2,den:3,provas:1,qual:'exploratoria'};
 ok('C6 Evidência histórica fraca não decide prioridade',!E.usaIncidR(inc)&&E.usaIncidR({qual:'informativa'}),'')});
run('C7',()=>{const f=fatores([st('A',{dif:9,pend:9,cob:0,naoEst:1,dias:null}),st('B',{cob:1,naoEst:0,dias:0})]);
 ok('C7 Dificuldade persistente extrema fica dentro do limite (+15% / −15%)',f.A<=1.15+1e-9&&f.B>=0.85-1e-9,J(f))});
run('C8',()=>{const L=[st('A',{dif:1}),st('B'),st('C',{cob:0.1})];const f=fatores(L);
 ok('C8 Sem incidência e sem peso: o ajuste funciona só com os critérios homologados',Object.values(f).every(x=>x>=0.85&&x<=1.15)&&f.A!==f.B,J(f))});
run('C9',()=>{const c=[{m:'A',h:1.5},{m:'B',h:0.5},{m:'C',h:1},{m:'A',h:1}];const aj=M.ajusteCicloR([st('A',{dif:3,h:2.5}),st('B',{h:0.5}),st('C',{outro:true,h:1})],P3,HIST);const n=M.cicloAjR(c,aj);
 const t0=c.reduce((s,x)=>s+Math.round(x.h*60),0),t1=n.reduce((s,x)=>s+Math.round(x.h*60),0);
 ok('C9 Total de minutos do ciclo preservado (com outro concurso e dificuldade)',t0===t1,J([t0,t1]))});
run('C10',()=>{const f=fatores([st('A',{outro:true,peso:1}),st('B',{peso:10,dif:3}),st('C',{peso:5})]);
 ok('C10 Sem ajustes cumulativos: peso, dificuldade e outro concurso somados continuam no limite combinado de ±15%',Object.values(f).every(x=>x>=0.85-1e-9&&x<=1.15+1e-9),J(f))});
run('C11',()=>{const c=[{m:'A',h:3},{m:'Pequena',h:0.5}];const aj=M.ajusteCicloR([st('A',{dif:3,cob:0,h:3}),st('Pequena',{cob:1,naoEst:0,dias:0,h:0.5})],P3,HIST);const n=M.cicloAjR(c,aj);const p=n.find(x=>x.m==='Pequena');
 ok('C11 Matéria pequena protegida: nunca perde mais de 15% e não some do ciclo',p.h*60>=30*0.85-1&&p.h>0,J(n.map(x=>[x.m,Math.round(x.h*60)])))});
run('C12',()=>{const L=[st('A',{dif:1}),st('B'),st('C',{outro:true})];const a=fatores(L),b=fatores(L.slice().reverse());
 ok('C12 Determinístico: mesma entrada em outra ordem dá os mesmos fatores',J(Object.entries(a).sort())===J(Object.entries(b).sort()),J([a,b]))});
run('C13',()=>{const a=M.ajusteCicloR([st('A',{outro:true}),st('B')],P3,{dias:3,ses:2});
 ok('C13 Histórico curto: nenhum ajuste, nem para outro concurso (o ciclo do aluno fica intacto)',a.A.f===1&&a.B.f===1,J(a))});

run('C14',()=>{const a=M.ajusteCicloR([st('A',{simCrit:'50% em 40 questões'}),st('B')],P3,HIST);const b=M.ajusteCicloR([st('A'),st('B')],P3,HIST);
 ok('C14 Dificuldade confirmada em simulados (resultado por matéria informado) reforça a matéria, com motivo e no mesmo limite',a.A.f>b.A.f&&a.A.f<=1.15+1e-9&&a.A.raz.some(r=>/simulados/.test(r)),J([a.A,b.A]))});

/* ============ D. fases e simulados ============ */
const S0={oficial:false,diasEstudo:0,matsAval:0,matsPrev:11,cob:0,matsCont:0,diasFase:0,dif:0,avaliadas:0,sims:0};
const serie=(n,x)=>Array.from({length:n},()=>({...S0,...x}));
run('D1',()=>{const r=E.faseR(0,serie(7,{}),'2027-01-10',null);
 ok('D1 Aluno novo: nenhuma recomendação de fase',r.rec===null,J(r))});
run('D2',()=>{const r=E.faseR(0,serie(7,{diasEstudo:14}),'2027-01-10',null);
 ok('D2 Histórico existente (14 dias de estudo por 7 dias seguidos): recomenda a fase 1, com o motivo',r.rec===1&&r.R.some(x=>/14 dias/.test(x)),J(r))});
run('D3',()=>{const r=E.faseR(0,serie(7,{diasEstudo:20,matsAval:2}),'2027-01-10',null);
 ok('D3 Diagnóstico incompleto não é barreira: 2 de 11 matérias avaliadas e 20 dias de estudo → fase 1',r.rec===1,J(r))});
run('D4',()=>{const c=E.critFaseR(1,{...S0,cob:0.4,matsCont:11,diasFase:30,horasSemana:5});
 ok('D4 Disponibilidade abaixo do ciclo base: horas não são requisito de fase (critério cumprido com 5 h/semana)',c.ok&&c.para===2,J(c))});
run('D5',()=>{const r=E.faseR(1,serie(7,{cob:0.36,matsCont:11,diasFase:28}),'2027-01-10',null);
 ok('D5 Recomendação justificada: cobertura, contato e tempo na fase aparecem nos motivos',r.rec===2&&r.R.length===3&&/36%/.test(r.R[0]),J(r))});
run('D6',()=>{const s=serie(7,{diasEstudo:14});const a=E.faseR(0,s,'2027-01-10','2027-01-05'),b=E.faseR(0,s,'2027-01-20','2027-01-05');
 ok('D6 "Agora não": recomendação some por 14 dias e volta depois, sem mudar nada no ciclo',a.rec===null&&a.adiada===true&&b.rec===1,J([a,b]))});
run('D7',()=>{const s=[...serie(6,{diasEstudo:14}),{...S0,diasEstudo:10}],t=[...serie(3,{diasEstudo:14}),{...S0},...serie(3,{diasEstudo:14})];const a=E.faseR(0,s,'x',null),b=E.faseR(0,t,'x',null);
 ok('D7 Sem oscilação: critério que falha em qualquer dos últimos 7 dias não gera recomendação',a.rec===null&&b.rec===null&&b.seguidos===3,J([a.rec,b]))});
run('D8',()=>{const r=E.faseR(1,[{...S0,oficial:true,cob:0.1}],'x',null);
 ok('D8 Edital oficial com base incompleta (10%): recomenda a fase 4 imediatamente',r.rec===4,J(r))});
run('D8b',()=>{const r=E.faseR(4,serie(7,{oficial:true}),'x',null);
 ok('D8b Já na fase 4: nenhuma nova recomendação',r.rec===null,J(r))});
run('D8c',()=>{const r=E.faseR(2,serie(7,{cob:0.8,dif:0,avaliadas:0,sims:2,diasFase:40}),'x',null);
 ok('D8c Fase 2→3 exige aulas avaliadas: sem avaliação não avança, mesmo com cobertura alta',r.rec===null,J(r))});
run('D8d',()=>{const a=E.faseR(1,[{...S0,oficial:true}],'2027-01-10','2027-01-05'),b=E.faseR(1,[{...S0,oficial:true}],'2027-01-20','2027-01-05');
 ok('D8d Edital oficial: "Agora não" também vale para a fase 4 (some por 14 dias e volta)',a.rec===null&&a.adiada===true&&b.rec===4,J([a,b]))});
run('D9',()=>{const r=E.simR({total:60,ac:42},null);
 ok('D9 Simulado global: aproveitamento 70%, sem divisão por matéria e sem nota',Math.abs(r.aprov-0.7)<1e-9&&r.porMat.length===0&&!('nota' in r),J(r))});
run('D10',()=>{const r=E.simR({total:20,ac:12,mat:[{m:'A',q:10,ac:5},{m:'B',q:10,ac:7},{m:'C',q:5,ac:9}]},null);
 ok('D10 Simulado por matéria: classes por matéria (50% crítico, 70% em desenvolvimento); entrada inválida descartada',r.porMat.length===2&&r.porMat[0].cls==='crit'&&r.porMat[1].cls==='dev',J(r.porMat))});
run('D11',()=>{const rg={total:120,valor:1,pen:1};const a=E.simR({total:120,ac:80,erros:30,brancos:10},rg),b=E.simR({total:120,ac:80},rg);
 ok('D11 Penalização confirmada: nota = certos − erros (80 − 30 = 50); sem erros e brancos, nota não é calculada',a.nota===50&&b.nota===null&&/erros e brancos/.test(b.motivo),J([a,b]))});
run('D12',()=>{const r=E.simR({total:50,ac:40,erros:10,brancos:0},null);
 ok('D12 Regra de pontuação desconhecida: só aproveitamento, sem penalização presumida',r.aprov===0.8&&!('nota' in r),J(r))});
run('D13',()=>{const rg=REF.historico;const a=E.simR({total:60,ac:40,areas:{basicos:22,especificos:18}},rg),b=E.simR({total:40,ac:30},rg);
 ok('D13 Regra histórica de 2018 (sem penalização): 60 questões → nota 40 e mínimos por área; 40 questões → nota não calculada',a.nota===40&&a.areas.every(x=>x.ok)&&b.nota===null,J([a,b]))});
run('D14',()=>{const r=E.simR({total:10,ac:12},null);
 ok('D14 Acertos acima do total: aproveitamento não é calculado',r.aprov===null,J(r))});

/* ============ E. viabilidade ============ */
const VX=(x={})=>({ritmo:0.5,pg:2000,prova:null,hoje:'2027-01-01',capSemana:700,revFrac:0.4,eventosMin:0,itens:[{id:'a',pg:800},{id:'b',pg:600},{id:'c',pg:600}],...x});
run('E1',()=>{const v=E.viabR5(VX());
 ok('E1 Data desconhecida: sem prazo e sem veredito; mostra em quantas semanas cobriria (faixa)',v.dias===null&&v.status===null&&v.semanas.lo<v.semanas.hi,J(v))});
run('E2',()=>{const st=[30,60,90].map(d=>E.viabR5(VX({prova:E.add('2027-01-01',d)})).status);
 ok('E2 30/60/90 dias: o veredito melhora com o prazo (não cabe → incerto → cabe)',J(st)===J(['nao','incerto','cabe']),J(st))});
run('E3',()=>{const v=E.viabR5(VX({ritmo:null,prova:'2027-03-01'}));
 ok('E3 Ritmo desconhecido: declara a limitação, sem estimativa nem veredito',v.sem&&v.need===null&&v.status===null,J(v))});
run('E4',()=>{const a=E.viabR5(VX({prova:'2027-03-02'})),b=E.viabR5(VX({prova:'2027-03-02',capSemana:450}));
 ok('E4 Disponibilidade reduzida: menos tempo disponível e veredito pior',b.disp<a.disp&&a.status==='incerto'&&b.status==='nao',J([a.disp,a.status,b.disp,b.status]))});
run('E5',()=>{const a=E.viabR5(VX({prova:'2027-03-02',revFrac:0.4})),b=E.viabR5(VX({prova:'2027-03-02',revFrac:0.6}));
 ok('E5 Sobrecarga estrutural de revisão (nível 60%): o tempo da teoria cai e isso aparece na viabilidade',b.disp<a.disp&&Math.round(b.disp/a.disp*100)===67,J([a.disp,b.disp]))});
run('E6',()=>{const v=E.viabR5(VX({prova:'2027-01-31'}));
 ok('E6 Tempo insuficiente: lista o que não deve caber, começando pelo fim da prioridade (nada é marcado como feito)',v.status==='nao'&&J(v.falta)===J(['b','c']),J(v))});
run('E7',()=>{const v=E.viabR5(VX({prova:'2027-03-01',capSemana:0}));
 ok('E7 Saldo zero: disponível 0, não cabe, sem semanas estimadas',v.disp===0&&v.status==='nao'&&v.semanas===null,J(v))});
run('E8',()=>{const v=E.viabR5(VX({pg:100,leiMin:60,fixMin:40}));
 ok('E8 Faixa: teoria ±25% (150–250 min) mais lei e fixação pendentes (100 min)',v.need.lo===250&&v.need.hi===350,J(v.need))});
run('E9',()=>{const a=E.viabR5(VX({prova:'2027-03-02'})),b=E.viabR5(VX({prova:'2027-03-02',eventosMin:600}));
 ok('E9 Simulados, redações e outras atividades programadas descontam do disponível',a.disp-b.disp===600,J([a.disp,b.disp]))});
run('E10',()=>{const v=E.viabR5(VX({prova:'2026-12-01'}));
 ok('E10 Data no passado: zero dias, sem tempo disponível, sem números negativos',v.dias===0&&v.disp===0,J(v))});

if(process.env.FALCO_FORCAR_FALHA)ok('Falha proposital',false);
const f=R.filter(x=>!x.ok);console.log(`\n${R.length-f.length}/${R.length} aprovados`);
fs.writeFileSync(process.env.OUT||'/tmp/e21/e5/resultado-suite5p.json',J(R,null,1));process.exit(f.length?1:0);
