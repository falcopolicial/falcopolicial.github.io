/* ===================== ETAPA 5: NÚCLEO ESTRATÉGICO (puro, determinístico, sem nomes de matérias) =====================
   Recebe dados e identificadores; não lê a tela nem o banco. Separação:
   (1) referência do concurso e incidência, (2) interpretação das evidências, (3) priorização, (4) fases, (5) viabilidade.
   Nada aqui inventa peso, incidência, data ou nota: o que não tem fonte volta como null / "desconhecido". */
const EST5=(()=>{
const PAR5={
 /* qualidade da amostra histórica (referência operacional, não prova estatística) */
 amProvasLim:3,amQInfo:30,
 /* fases (referências metodológicas, não garantia de aprovação) */
 f01Dias:14,f01Frac:0.5,f12Cob:0.35,f12Dias:28,f23Cob:0.70,f23Dif:0.25,f23Sim:1,f23Dias:28,faseEstavel:7,faseAdia:14,
 /* viabilidade */
 faixa:0.25,semRitmo:'sem ritmo observado suficiente',
 /* ajuste: o fator de outro concurso usa o piso do clamp existente (ajMax da etapa 3) */
 outroFator:0.5};
const dif=(a,b)=>Math.round((Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/864e5);
const add=(s,n)=>new Date(Date.parse(s+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);

/* ---------- (1) referência e incidência ---------- */
/* documentos: a entrada mais nova que "substitui" outra vence (retificação); a antiga fica no histórico */
function docsVigentesR(docs){const sub=new Set((docs||[]).filter(d=>d.substitui).map(d=>d.substitui));return(docs||[]).filter(d=>!sub.has(d.id))}
/* questões únicas: (prova, número); versões de caderno e reaplicações apontam para a mesma prova */
function questoesUnicasR(Q){const v=new Map();for(const q of Q||[]){const k=q.p+'#'+q.n;if(!v.has(k))v.set(k,q)}return[...v.values()]}
function qualR(nProvas,den,P){P=P||PAR5;if(!nProvas||!den)return'desconhecida';if(nProvas<P.amProvasLim)return'exploratoria';return den>=P.amQInfo?'informativa':'limitada'}
/* incidência de um filtro (ex.: q=>q.m===x ou q=>q.gid===g) dentro de um universo (ex.: a matéria):
   conta questões válidas; fração documentada (frac) quando a questão tem vários assuntos; anuladas à parte */
function incidR(Q,dentro,filtro,P){const U=questoesUnicasR(Q).filter(dentro);const val=U.filter(q=>q.sit==='valida'),anu=U.filter(q=>q.sit==='anulada');
 const peso=q=>{if(!q.frac)return filtro(q)?1:0;return q.frac.filter(f=>filtro({...q,...f})).reduce((s,f)=>s+f.w,0)};
 const num=Math.round(val.reduce((s,q)=>s+peso(q),0)*100)/100,den=val.length,provas=[...new Set(val.map(q=>q.p))].sort(),anos=val.map(q=>q.ano).filter(Boolean);
 return{num,den,provas:provas.length,ids:provas,periodo:anos.length?[Math.min(...anos),Math.max(...anos)]:null,anuladas:anu.filter(q=>peso(q)>0).length,qual:qualR(provas.length,den,P)}}
/* peso oficial: só quando o documento dá a quantidade da matéria; área sem divisão → peso individual null */
/* incidência só pesa na decisão com amostra 'informativa' (3+ provas e 30+ questões da disciplina) */
const usaIncidR=inc=>!!inc&&inc.qual==='informativa';
function pesoR(ref,m){const H=ref&&ref.oficial;if(!H)return{q:null,sit:'desconhecido'};
 for(const a of H.areas||[]){if(a.mats&&m in a.mats)return a.mats[m]!=null?{q:a.mats[m],area:a.id,areaQ:a.q,sit:'materia'}:{q:null,area:a.id,areaQ:a.q,sit:'area'}}
 return{q:null,sit:'fora'}}

/* ---------- (2) interpretação das evidências ---------- */
/* classe de desempenho com percentual exato (mesmos limites homologados) */
const clsR=(ac,q,crit,bom)=>!(q>0)||ac==null?null:(ac/q*100<crit?'crit':ac/q*100<bom?'dev':'bom');
/* diagnóstico da matéria a partir dos estados por aula (dom3 / REV4 / caderno), sem zero para o desconhecido */
function diagMatR(A){const aval=A.filter(a=>a.cls),crit=A.filter(a=>a.cls==='crit'),queda=A.filter(a=>a.queda);
 const tot=A.reduce((s,a)=>s+(a.pg||0),0),lid=A.reduce((s,a)=>s+Math.min(a.pg||0,a.lidas||0),0);
 return{aulas:A.length,avaliadas:aval.length,crit:crit.length,queda:queda.length,erros:A.reduce((s,a)=>s+(a.err||0),0),
  cob:tot?lid/tot:null,est:aval.length?(crit.length||queda.length?'dificuldade':aval.every(a=>a.cls==='bom')?'bom':'desenvolvimento'):'nao_avaliado',
  prev:A.filter(a=>a.prev).length,semEv:A.length-aval.length}}

/* ---------- (3) priorização dentro da matéria ---------- */
/* ordem das aulas não concluídas: (a) em andamento; (b) previstas/parciais/sem correspondência comprovada antes de
   complementar e outro concurso; (c) ordem do catálogo (pré-requisito); (d) id. Retorna a lista com o motivo. */
const TIER={conf:0,parc:0,semc:0,comp:1,outro:2};
function ordemR(L){return L.slice().sort((x,y)=>(y.ta?1:0)-(x.ta?1:0)||(TIER[x.corr]??0)-(TIER[y.corr]??0)||(x.o??1e4)-(y.o??1e4)||String(x.id).localeCompare(String(y.id)))
 .map(a=>({...a,why:a.ta?'continua':(TIER[a.corr]??0)>0?(a.corr==='outro'?'outro':'comp'):'prevista'}))}
/* matérias do ciclo frente à referência: previstas ausentes e de outro concurso (só recomendação) */
function cicloRefR(cicloMats,previstas,outros){const C=new Set(cicloMats);return{ausentes:previstas.filter(m=>!C.has(m)),outros:cicloMats.filter(m=>outros.includes(m))}}

/* ---------- (4) fases ---------- */
/* critério de avanço avaliado num dia (snapshot); recomendação só quando vale nos últimos faseEstavel dias */
function critFaseR(f,s,P){P=P||PAR5;const R=[];let ok=false;
 if(s.oficial&&f<4)return{ok:true,para:4,R:['edital oficial do concurso-alvo registrado']};
 if(f===0){ok=s.diasEstudo>=P.f01Dias||(s.matsPrev>0&&s.matsAval/s.matsPrev>=P.f01Frac);R.push(`${s.diasEstudo} dias com estudo`,`${s.matsAval} de ${s.matsPrev} matérias previstas com evidência`)}
 else if(f===1){ok=s.cob>=P.f12Cob&&s.matsCont>=s.matsPrev&&s.diasFase>=P.f12Dias;R.push(`cobertura ${Math.round(s.cob*100)}% das páginas previstas (referência ${P.f12Cob*100}%)`,`${s.matsCont} de ${s.matsPrev} matérias previstas com contato`,`${s.diasFase} dias na fase`)}
 else if(f===2){const fd=s.avaliadas?s.dif/s.avaliadas:null;ok=s.cob>=P.f23Cob&&fd!=null&&fd<=P.f23Dif&&s.sims>=P.f23Sim&&s.diasFase>=P.f23Dias;R.push(`cobertura ${Math.round(s.cob*100)}% (referência ${P.f23Cob*100}%)`,fd==null?'nenhuma aula avaliada ainda':`${s.dif} de ${s.avaliadas} aulas avaliadas com dificuldade`,`${s.sims} simulado(s)`,`${s.diasFase} dias na fase`)}
 return{ok,para:ok?f+1:null,R}}
function faseR(f,serie,hoje,adiado,P){P=P||PAR5;if(f>=4)return{rec:null,R:[]};const H=serie.slice(-P.faseEstavel);
 const C=H.map(s=>critFaseR(f,s,P));const last=C[C.length-1]||{ok:false,R:[]};
 if(last.ok&&last.para===4){if(adiado&&dif(hoje,adiado)<P.faseAdia)return{rec:null,R:last.R,adiada:true};return{rec:4,R:last.R,adiada:false}}/* edital oficial: imediato (o adiamento do aluno vale) */
 const est=H.length>=P.faseEstavel&&C.every(c=>c.ok);
 let k=0;for(let i=C.length-1;i>=0&&C[i].ok;i--)k++;
 if(!est)return{rec:null,R:last.R,seguidos:k,falta:k?`critério atendido há ${k} dia(s); precisa de ${P.faseEstavel} seguidos`:null};
 if(adiado&&dif(hoje,adiado)<P.faseAdia)return{rec:null,R:last.R,adiada:true};
 return{rec:f+1,R:last.R}}

/* ---------- simulados ---------- */
/* aproveitamento sempre; nota pela regra só quando ela é conhecida e os dados por área existem; penalização só
   com regra confirmada; nada de distribuir o global entre matérias */
function simR(s,regra){const q=+s.total,ac=+s.ac;const out={aprov:q>0&&ac>=0&&ac<=q?ac/q:null,porMat:Array.isArray(s.mat)?s.mat.filter(x=>+x.q>0&&+x.ac>=0&&+x.ac<=+x.q).map(x=>({m:x.m,q:+x.q,ac:+x.ac,cls:clsR(+x.ac,+x.q,60,80)})):[]};
 if(!regra||out.aprov==null)return out;
 if(regra.pen){if(s.erros==null||s.brancos==null)return{...out,nota:null,motivo:'faltam erros e brancos para aplicar a penalização'};out.nota=ac*regra.valor-(+s.erros)*regra.pen;return out}
 if(q!==regra.total)return{...out,nota:null,motivo:`o simulado não tem a estrutura da prova de referência (${regra.total} questões)`};
 out.nota=ac*regra.valor;if(regra.areas&&s.areas){out.areas=regra.areas.map(a=>{const r=s.areas[a.id];return{id:a.id,ac:r==null?null:+r,min:a.min,ok:r==null?null:+r>=a.min}})}return out}

/* ---------- (5) viabilidade ---------- */
/* need: teoria (páginas/ritmo em faixa), lei e fixação pendentes; disp: capacidade até a prova menos revisão
   (nível atual), eventos e TAF. Itens em ordem de prioridade para dizer o que não cabe. */
function viabR5(x,P){P=P||PAR5;const sem=!x.ritmo;
 const fx=P.faixa,lei=x.leiMin||0,fix=x.fixMin||0;
 const teo=sem?null:x.pg/x.ritmo;
 const need=sem?null:{lo:Math.round(teo*(1-fx)+lei+fix),hi:Math.round(teo*(1+fx)+lei+fix)};
 const dias=x.prova?Math.max(0,dif(x.prova,x.hoje)):null;
 const semana=x.capSemana||0,dispTot=dias==null?null:semana/7*dias;
 const disp=dispTot==null?null:Math.max(0,Math.round(dispTot*(1-x.revFrac)-(x.eventosMin||0)));
 let status=null;if(need&&disp!=null)status=need.hi<=disp?'cabe':need.lo>disp?'nao':'incerto';
 /* sem data: em quanto tempo cobre na disponibilidade atual (faixa) */
 const semanas=need&&semana>0?{lo:Math.ceil(need.lo/(semana*(1-x.revFrac))),hi:Math.ceil(need.hi/(semana*(1-x.revFrac)))}:null;
 /* o que não cabe: percorre os itens na ordem de prioridade com o ritmo médio */
 const falta=[];if(status&&status!=='cabe'&&x.itens){let acc=lei+fix;for(const it of x.itens){acc+=it.pg/x.ritmo;if(acc>disp)falta.push(it.id)}}
 return{sem,need,disp,dias,status,semanas,falta,semMaterial:x.semExt||0}}

return{PAR5,usaIncidR,docsVigentesR,questoesUnicasR,qualR,incidR,pesoR,clsR,diagMatR,ordemR,TIER,cicloRefR,critFaseR,faseR,simR,viabR5,add,dif}})();
