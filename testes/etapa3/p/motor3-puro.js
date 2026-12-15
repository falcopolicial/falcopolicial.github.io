/* ===================== ETAPA 3: MOTOR METODOLÓGICO CENTRAL (núcleo puro) =====================
   Camadas da FALCO a partir desta etapa:
     1. Evidências de aprendizagem: EA(aula) — inalterada, continua sendo a única leitura do histórico.
     2. Este núcleo: funções puras. Recebem números e listas, devolvem decisões. Não leem o Firebase, o catálogo,
        nomes de matérias, de aulas ou do concurso. Com as mesmas entradas e a mesma data, a saída é a mesma.
     3. Adaptador FALCO (motor3.js): monta as entradas a partir do catálogo, do histórico e dos ajustes.
     4. Telas: painel, missão, semana e registro só exibem o que o motor decidiu.
   Parâmetros: PAR3. São hipóteses iniciais documentadas (aprovadas provisoriamente na homologação), não dados
   oficiais do concurso; podem ser trocados em cfg().par sem mexer no código.
   Ajustes da auditoria externa (v2): orçamento real, dias curtos, decisão executável única (seqBloco), pendências
   por antiguidade, ritmos de questões e de lei nas estimativas, domínio por escopo avaliado e percentuais exatos,
   proteção contra estagnação, ajuste moderado do ciclo, eventos incompatíveis e TAF. */
const PAR3={
 /* desempenho e domínio (referências operacionais) */
 crit:60,bom:80,          // abaixo de 60% crítico; de 60 a 79,99% em desenvolvimento; a partir de 80% bom (percentual exato)
 amQ:30,amDias:2,         // amostra mínima para classificar: 30 questões pertinentes em 2 dias distintos
 retQ:10,retDias:7,       // retenção: 10+ questões de revisão/reforço feitas 7+ dias depois da 1ª fixação
 consCob:0.9,             // (mantido por compatibilidade, não decide mais escopo: escopo integral = questões feitas com a teoria concluída)
 quedaPts:20,             // queda recente: últimas retQ+ questões abaixo de 80% e 20+ pontos abaixo do acumulado
 prevQ:30,prevDias:2,prevPct:80, // conhecimento prévio: diagnóstico ANTERIOR à teoria, 30+ questões, 2+ dias, 80%+
 refQ:10,refPct:70,       // sinal preliminar de dificuldade (regra 2.1): 10+ questões e menos de 70%
 /* ritmo individual */
 ritSes:3,ritMin:60,ritPag:30,ritCorte:3,ritLento:6, // 3 sessões, 60+ min, 30+ páginas; mais de 3x a mediana é inconsistente;
                          // lenta só sai abaixo de 1/6 da mediana (entre 1/6 e 1/3 é leitura lenta legítima e fica)
 novaFrac:0.8,            // sessão de leitura só entra no ritmo se 80%+ das páginas forem novas (releitura não conta)
 maxMin:600,              // sessão com mais de 10 h é tratada como registro inconsistente
 qMin:3,                  // estimativa inicial: 3 min por questão (com correção) até haver ritmo próprio
 fixQ:20,                 // referência de tamanho de uma fixação enquanto não há histórico de fixações (não garante fixação)
 leiWpm:100,leiDispMin:0.5, // lei: 100 palavras/min (conservador) e no mínimo 0,5 min por dispositivo até haver ritmo próprio
 leiUn:3,                 // só quando o tamanho do dispositivo é desconhecido: 3 min por dispositivo
 /* orçamento de tempo */
 revFrac:0.4,             // revisões ocupam no máximo 40% do dia quando dividem o dia com o ciclo
 revPag:0.5,revMinG:10,revMaxG:45, // estimativa de revisão: 0,5 min por página do trecho, de 10 a 45 min por aula
 avancoFrac:0.3,estagDias:1, // depois de 1 dia só de revisão, o dia seguinte guarda 30% (mín. 10 min) para avançar no edital
 minBloco:25,             // preferência: bloco com 25+ min; abaixo disso vira continuidade breve, não impedimento
 minCurto:10,             // menor atividade útil planejada (10 min); menos que isso não é planejado
 minResto:5,
 refFrac:0.25,            // reforço de dificuldade CONFIRMADA: até 25% de um bloco de 25+ min, antes de seguir a leitura (não fica adiado)             // sobra do mesmo bloco depois de terminar a leitura da aula: 5+ min já viram fixação (não se perde o fim do bloco)
 minUtil:20,              // tempo mínimo para iniciar conteúdo NOVO dentro do bloco (aula nova)
 fixFrac:0.25,fixMin:20,  // fixação sem ritmo de questões: 25% do tempo de leitura da aula, no mínimo 20 min
 trechoPg:40,fixParcFrac:0.3,leiParcFrac:0.15, // fixação intermediária: com 40+ p. estudadas sem fixação numa aula que não termina no bloco,
                          // até 30% do bloco vira questões do trecho estudado e até 15% lei confirmada (só em blocos de 25+ min)
 pendDias:7,pendFrac:0.5, // pendência (fixação/lei) com 7+ dias vira atividade principal, usando até 50% do bloco
 /* ciclo */
 ajMax:0.15,ajMinDias:14,ajMinSes:10, // ajuste moderado: cada matéria varia no máximo ±15%, só com 14+ dias e 10+ sessões
 semContato:21,           // matéria do ciclo sem contato (ou nunca estudada) há 21+ dias é sinalizada
 simParcMin:60            // simulado que não cabe em nenhum dia: treino parcial de questões de até metade do dia (mín. 60 min)
};
const med3=a=>{if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
const add3=(s,n)=>{const[y,m,d]=s.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d+n));return t.toISOString().slice(0,10)};
const dif3=(a,b)=>Math.round((Date.UTC(...a.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(...b.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);
const dataOk3=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const[y,m,d]=s.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d));return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d};
const r5=x=>Math.max(0,Math.round(x/5)*5);

/* RITMO. am = [{u: unidades (páginas novas, questões ou palavras de lei), min}].
   Fórmula: r = Σu / Σmin das sessões válidas. Saem: fora de 5 min a 10 h; ritmo acima de ritCorte × mediana
   (inconsistente: unidades demais para o tempo); abaixo de mediana / ritLento (inconsistente: cronômetro esquecido).
   Entre mediana/ritLento e mediana/ritCorte a sessão fica (leitura lenta legítima) e é contada em "lentas".
   Sem ritSes sessões válidas, ritMin minutos e o mínimo de unidades: null (estimativa indisponível). */
function ritmoR(am,P,minU){const ok0=am.filter(x=>+x.min>=5&&+x.min<=P.maxMin&&+x.u>0);if(ok0.length<P.ritSes)return null;
 const m0=med3(ok0.map(x=>x.u/x.min));const ok=ok0.filter(x=>x.u/x.min<=m0*P.ritCorte&&x.u/x.min>=m0/P.ritLento);
 const U=ok.reduce((s,x)=>s+x.u,0),M=ok.reduce((s,x)=>s+x.min,0);if(ok.length<P.ritSes||M<P.ritMin||U<(minU||1))return null;
 return{v:U/M,n:ok.length,desc:am.length-ok.length,lentas:ok.filter(x=>x.u/x.min<m0/P.ritCorte).length,U,M}}

/* entradas de questões validadas: q inteiro > 0, 0 <= ac <= q, data AAAA-MM-DD. O resto é descartado e contado. */
function qsValidas3(qs){const ok=[];let inv=0;(qs||[]).forEach(x=>{const q=+x.q,sa=!!x.sa||x.ac==null||x.ac==='',ac=sa?null:+x.ac;
 if(Number.isInteger(q)&&q>0&&(sa||(Number.isInteger(ac)&&ac>=0&&ac<=q))&&dataOk3(x.data))ok.push({...x,q,ac,sa});else inv++});return{ok,inv}}

/* DESEMPENHO, ESCOPO E RETENÇÃO. qs = questões pertinentes à aula [{q, ac, data, fin, ts?, cob?, tcAt?, sa?, min?}]
   (o adaptador já tirou caderno inteiro, abrangência, diagnóstico, treino de prova, registros sem finalidade e
   questões anteriores à teoria). cob = fração da teoria estudada QUANDO as questões foram feitas; tcAt = a teoria
   já estava concluída naquele momento. ctx = {cob atual, tc atual} só para exibir.
   Separações (auditoria final):
   - cobertura teórica (páginas lidas) não é domínio; concluir o PDF não prova nada sobre questões;
   - escopo avaliado: integral só para questões feitas com a teoria concluída; questões de um trecho continuam
     valendo só para aquele trecho, mesmo depois que a leitura avança (não consolidam a aula inteira);
   - desempenho acumulado (todo o histórico) x recente (últimas retQ+ questões) x condição atual de retenção (o
     contato de revisão/reforço mais recente com amostra de retQ+ questões, acumulando para trás se o último for
     pequeno: uma questão errada não derruba um histórico consistente);
   - queda recente: recente abaixo de 80% e quedaPts+ pontos abaixo do acumulado, com amostra: gera alerta,
     tira a consolidação e pede reavaliação (reforço);
   - qualidade: registros idênticos no mesmo dia contam uma vez (possível repetição; o TEC não identifica
     questões); sem acertos informados não vira erro (fica fora do percentual e é sinalizado);
   - percentuais exatos (79,5% é "em desenvolvimento"); arredondar só para exibir.
   Consolidado = amostra integral com bom desempenho + retenção confirmada + sem queda recente. */
function domR(qs0,P,ctx){ctx=ctx||{};const V=qsValidas3(qs0);const semAc=V.ok.filter(x=>x.sa).reduce((s,x)=>s+x.q,0);
 const k=new Set();let dup=0;const rel=V.ok.filter(x=>!x.sa).filter(x=>{const c=x.data+'|'+x.q+'|'+x.ac+'|'+(x.min||'')+'|'+(x.fin||'');if(k.has(c)){dup++;return false}k.add(c);return true})
  .sort((a,b)=>a.data.localeCompare(b.data)||((a.ts||0)-(b.ts||0)));
 const tot=L=>{const q=L.reduce((s,x)=>s+x.q,0),ac=L.reduce((s,x)=>s+x.ac,0),dias=new Set(L.map(x=>x.data)).size;return{q,ac,dias,pe:q?ac/q*100:null}};
 const clsDe=t=>!t.q?'sem':!(t.q>=P.amQ&&t.dias>=P.amDias)?'insuf':t.pe<P.crit?'crit':t.pe<P.bom?'dev':'bom';
 const A=tot(rel),am=A.q>=P.amQ&&A.dias>=P.amDias,cls=clsDe(A);
 /* escopo avaliado */
 const I=tot(rel.filter(x=>x.tcAt)),clsI=clsDe(I);const temCob=rel.some(x=>x.cob!=null)||ctx.cob!=null;
 const esc=I.q?'integral':rel.length&&(temCob||I.q)?'parcial':'desconhecido';
 const cobAval=rel.length?Math.max(...rel.map(x=>x.tcAt?1:(x.cob||0))):null;
 /* recente: as últimas questões, acumulando para trás até retQ */
 const ult=L=>{const o=[];let q=0;for(let i=L.length-1;i>=0&&q<P.retQ;i--){o.unshift(L[i]);q+=L[i].q}return o};
 const Rc=tot(ult(rel));
 /* retenção: questões de revisão/reforço feitas retDias+ depois da 1ª fixação; condição atual = contato mais recente */
 const fx=rel.filter(x=>x.fin==='fix').map(x=>x.data).sort()[0]||null;const RL=fx?rel.filter(x=>x.fin!=='fix'&&dif3(x.data,fx)>=P.retDias):[];
 const Ra=tot(RL),Ru=tot(ult(RL));const ret=!Ra.q?'nao':Ra.q<P.retQ?'insuf':Ru.pe>=P.bom?'ok':'baixa';
 const queda=Rc.q>=P.retQ&&A.pe!=null&&Rc.pe<P.bom&&A.pe-Rc.pe>=P.quedaPts&&rel.length>ult(rel).length;
 const consol=clsI==='bom'&&ret==='ok'&&!queda;
 const conf=!A.q?null:!am?'baixa':(I.dias>=3&&esc==='integral'&&ret==='ok'&&!dup&&!queda)?'alta':'media';
 const r1=x=>x==null?null:Math.round(x);
 return{q:A.q,ac:A.ac,p:r1(A.pe),pe:A.pe,dias:A.dias,cls,conf,am,esc,cobAval,dup,semAc,inv:V.inv,
  int:{q:I.q,ac:I.ac,pe:I.pe,dias:I.dias,cls:clsI},rec:{q:Rc.q,ac:Rc.ac,pe:Rc.pe},queda,
  ret:{q:Ra.q,ac:Ra.ac,p:r1(Ra.pe),st:ret,atual:{q:Ru.q,ac:Ru.ac,pe:Ru.pe}},
  bomTrecho:cls==='bom'&&esc!=='integral',consol}}

/* CONHECIMENTO PRÉVIO. Só diagnóstico da aula registrado ANTES do primeiro estudo da teoria (teoTs; sem teoria,
   todos contam). Validado exige 30+ questões, 2+ dias e 80%+ (exato). Nunca conclui teoria, nunca vira página lida,
   nunca gera revisão: só muda a recomendação (leitura objetiva). Diagnóstico depois da teoria é ignorado e contado. */
function prevR(qs,P,teoTs,teoData){const V=qsValidas3((qs||[]).filter(x=>x.fin==='diag'&&!x.sa));
 /* ordem: pelo horário; sem horário, pela data (dia anterior ao 1º estudo = antes); mesmo dia ou sem data da teoria
    = ordem incerta, que não vale como conhecimento prévio comprovado */
 const ord=x=>teoTs==null&&!teoData?'antes':x.ts!=null&&teoTs!=null?(x.ts<teoTs?'antes':'depois'):teoData?(x.data<teoData?'antes':x.data>teoData?'depois':'incerto'):'incerto';
 const d=V.ok.filter(x=>ord(x)==='antes'),incerto=V.ok.filter(x=>ord(x)==='incerto').length,depois=V.ok.length-d.length-incerto;const q=d.reduce((s,x)=>s+x.q,0),ac=d.reduce((s,x)=>s+x.ac,0);
 if(!q)return depois||incerto?{q:0,ac:0,p:null,dias:0,st:incerto?'incerto':'depois',depois,incerto}:null;const dias=new Set(d.map(x=>x.data)).size,pe=ac/q*100;
 return{q,ac,p:Math.round(pe),pe,dias,depois,incerto,st:q>=P.prevQ&&dias>=P.prevDias&&pe>=P.prevPct?'valid':'insuf',em:d.map(x=>x.data).sort().pop()}}

/* CAPACIDADE: a disponibilidade diária vale como limite de cada dia e a semanal como limite da soma. Se a soma dos
   dias passar do limite semanal, todos os dias são reduzidos na mesma proporção (múltiplos de 5 min). */
function capR(dias,limSem){const t=dias.reduce((s,x)=>s+x,0);if(!limSem||t<=limSem)return dias.slice();const f=limSem/t;return dias.map(x=>Math.floor(x*f/5)*5)}

/* AJUSTE MODERADO DO CICLO. st = [{m, h (horas do bloco no ciclo original), cob (0..1 da teoria da matéria), naoEst
   (fração das aulas nunca estudadas), dif (aulas com dificuldade CONFIRMADA por amostra), pend (pendências com 7+ dias),
   dias (dias sem contato; null = nunca estudada), peso (oficial ou null)}], hist = {dias, ses} de histórico.
   Pontuação = 1 + 0,4·(teoria por estudar) + 0,2·(aulas nunca estudadas) + 0,1·dificuldades (até 3) + 0,05·pendências
   (até 3) + 0,2·(dias sem contato / semContato, até 1); multiplicada pelo peso relativo só quando há peso oficial.
   Fator = pontuação / média, limitado a ±ajMax, renormalizado para o TOTAL do ciclo não mudar. Nenhum percentual
   isolado decide (dificuldade soma no máximo 0,3). Sem histórico mínimo não há ajuste. O ciclo original continua
   como referência e cada fator traz as suas razões. */
function ajusteCicloR(st,P,hist){const out={};const ms=[...new Set(st.map(x=>x.m))];const sem=!hist||hist.dias<P.ajMinDias||hist.ses<P.ajMinSes;
 if(sem||ms.length<2){ms.forEach(m=>out[m]={f:1,raz:sem?['histórico ainda curto para ajustar']:[]});return out}
 const ws=st.filter(x=>x.peso>0).map(x=>x.peso),wm=ws.length?ws.reduce((s,x)=>s+x,0)/ws.length:null;
 const sc={},raz={};ms.forEach(m=>{const x=st.find(y=>y.m===m);const R=[];let s=1;
  const fc=Math.max(0,1-(x.cob||0));s+=0.4*fc;if(fc>0.5)R.push(`${Math.round(fc*100)}% da teoria ainda por estudar`);
  s+=0.2*(x.naoEst||0);if((x.naoEst||0)>=0.5)R.push('muitas aulas nunca estudadas');
  const df=Math.min(3,x.dif||0);s+=0.1*df;if(df)R.push(`${x.dif} aula(s) com dificuldade confirmada`);
  const pd=Math.min(3,x.pend||0);s+=0.05*pd;if(pd)R.push(`${x.pend} pendência(s) antiga(s)`);
  const dc=x.dias==null?1:Math.min(1,x.dias/P.semContato);s+=0.2*dc;if(dc>=1)R.push(x.dias==null?'nunca estudada':`${x.dias} dias sem contato`);
  if(wm&&x.peso>0){s*=x.peso/wm;R.push('peso oficial '+x.peso)}sc[m]=s;raz[m]=R});
 const mean=ms.reduce((s,m)=>s+sc[m],0)/ms.length;const cl=v=>Math.min(1+P.ajMax,Math.max(1-P.ajMax,v));const f={};ms.forEach(m=>f[m]=cl(sc[m]/mean));
 const H=m=>st.filter(x=>x.m===m).reduce((s,x)=>s+x.h,0),T=ms.reduce((s,m)=>s+H(m),0);
 for(let k=0;k<8;k++){const g=T/ms.reduce((s,m)=>s+H(m)*f[m],0);ms.forEach(m=>f[m]=cl(f[m]*g))}
 ms.forEach(m=>out[m]={f:Math.round(f[m]*1000)/1000,raz:raz[m]});return out}

/* CICLO AJUSTADO EM MINUTOS: aplica os fatores e reconcilia o arredondamento pelo maior resto, para que a soma
   dos blocos seja EXATAMENTE a do ciclo original (sem minuto ganho nem perdido), em minutos inteiros. */
function cicloAjR(c,aj){const m0=c.map(x=>Math.round(x.h*60)),T=m0.reduce((s,x)=>s+x,0);
 const raw=c.map((x,i)=>m0[i]*((aj[x.m]&&aj[x.m].f)||1));const fl=raw.map(Math.floor);let falta=T-fl.reduce((s,x)=>s+x,0);
 const ord=raw.map((x,i)=>[x-fl[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);const out=fl.slice();
 for(let k=0;falta!==0&&k<ord.length*4;k++){const i=ord[k%ord.length][1];if(falta>0){out[i]++;falta--}else if(out[i]>0){out[i]--;falta++}}
 return c.map((x,i)=>({...x,h0:x.h,h:out[i]/60}))}

/* PLANO DA SEMANA. Entradas: ini (segunda), from (primeiro dia a planejar), cap[7] (minutos por dia),
   usado{data: minutos já comprometidos no dia = realizado + saldo das atividades mantidas}, semRest (minutos que
   ainda cabem na semana, já descontado o realizado), ev{dia:[eventos]}, semEventos, ciclo[{m,h}], pos, parcial,
   hAtual (duração congelada do bloco atual), rev(data)->min de revisões novas na data, revAtras(data), pend
   (eventos que não couberam antes), semAvanco (dias seguidos sem avanço no edital antes de from), taf{min,dias,comp}.
   Regras, nesta ordem:
   1. nada passa da capacidade do dia nem do saldo da semana;
   2. eventos da fase entram só se couberem inteiros; senão tentam o dia seguinte e, no fim, ficam no déficit; se não
      cabem em NENHUM dia da semana (incompatibilidade estrutural), ficam marcados como incompatíveis e, para o
      simulado, entra no dia previsto um treino parcial de questões (t:'simp'), que não é simulado integral;
   3. revisões vencidas usam até revFrac do dia; num dia curto só ocupam o dia inteiro se atrasadas, e depois de
      estagDias dia(s) só de revisão o dia seguinte guarda avancoFrac (mín. minCurto) para avançar no edital;
      o que não couber passa adiante e vai para o déficit (nunca é apagado);
   4. o resto do dia segue o ciclo, a partir do bloco atual e do tempo já feito dele; com menos de minBloco livres,
      entra uma continuidade breve (curto:1) se houver ao menos minCurto;
   5. sem revisão vencida não há reserva de revisão; TAF com orçamento próprio não consome o tempo de estudo. */
function planR(I,P,nid){const c=I.ciclo||[],it={},def=[],sc=c.length>0;/* ciclo vazio: ainda planeja revisões, eventos e TAF */
 let first=true;const p0=sc?(I.pos||0)%c.length:0;const Hb=i=>first&&i===p0&&I.hAtual!=null?I.hAtual:c[i].h;
 let pos=p0,rest=sc?Hb(pos)*60-(I.parcial||0):0;if(sc&&rest<=0){first=false;pos=(pos+1)%c.length;rest=c[pos].h*60}
 let pend=[...(I.pend||[])],carry=0,semRest=I.semRest==null?Infinity:Math.max(0,I.semRest),semAv=I.semAvanco||0;
 const livre=d=>Math.max(0,(I.cap[d]||0)-((I.usado||{})[add3(I.ini,d)]||0));
 const capMax=Math.max(0,...[0,1,2,3,4,5,6].filter(d=>add3(I.ini,d)>=I.from).map(livre));
 /* eventos (simulado, redação): ficam no dia marcado se couberem; se não, vão para o dia mais próximo da mesma
    semana com tempo livre suficiente (primeiro os seguintes, depois os anteriores). Nunca acima do disponível. */
 const evDia={},res={};let resT=0;const sem0=I.semRest==null?Infinity:Math.max(0,I.semRest);const okDia=d=>add3(I.ini,d)>=I.from&&!(I.semEventos&&add3(I.ini,d)===I.from);
 for(let d=0;d<7;d++)for(const e of ((I.ev||{})[d]||[])){if(I.semEventos&&add3(I.ini,d)===I.from)continue;if(add3(I.ini,d)<I.from)continue;
  const cand=[d,...[1,2,3,4,5,6].map(k=>d+k).filter(x=>x<7),...[1,2,3,4,5,6].map(k=>d-k).filter(x=>x>=0)].filter(okDia);
  const alvo=resT+e.min<=sem0?cand.find(x=>livre(x)-(res[x]||0)>=e.min):undefined;const dd=alvo==null?d:alvo;res[dd]=(res[dd]||0)+(alvo==null?0:e.min);if(alvo!=null)resT+=e.min;
  (evDia[dd]=evDia[dd]||[]).push(alvo!=null&&alvo!==d?{...e,orig:d}:e)}
 for(let d=0;d<7;d++){const dt=add3(I.ini,d);if(dt<I.from)continue;let left=Math.min(livre(d),semRest);const L=[],l0=left;
  if(I.taf&&I.taf.min>0&&(I.taf.dias||[]).includes(d)){const tm=Math.round(I.taf.min/I.taf.dias.length);if(!I.taf.comp)L.push({id:nid(),t:'taf',min:tm,sep:1});else if(tm<=left){L.push({id:nid(),t:'taf',min:tm});left-=tm}}
  const evs=evDia[d]||[];const nx=[];
  for(const e of [...pend,...evs]){if(e.min<=left){L.push({id:nid(),...e});left-=e.min;continue}
   if(e.min>capMax&&!e.inc){def.push({...e,nao:1,inc:1});if(e.t==='sim'){const pm=Math.min(e.min,Math.max(P.simParcMin,r5(left/2)));if(pm<=left)L.push({id:nid(),t:'simp',min:pm,de:'sim'}),left-=pm}}
   else nx.push(e)}
  pend=nx;
  const need=(I.rev?I.rev(dt):0)+carry;let rv=0;
  if(need>0&&left>=P.minCurto){if(left>=P.minBloco+P.revMinG)rv=Math.min(need,Math.max(P.revMinG,Math.floor(left*P.revFrac/5)*5));
   else if(I.revAtras&&I.revAtras(dt)){rv=Math.min(need,left);if(semAv>=P.estagDias)rv=Math.min(rv,Math.max(0,left-Math.max(P.minCurto,r5(left*P.avancoFrac))))}
   if(rv>0){rv=Math.round(rv);L.push({id:nid(),t:'rev',min:rv});left-=rv}}
  carry=Math.max(0,need-rv);
  let g=0,av=false;while(sc&&left>=P.minCurto&&g++<60){/* sobra de bloco menor que o mínimo útil vira um item de minCurto: senão ficaria sem atividade possível e travaria o ciclo */const ch=Math.min(Math.max(rest,P.minCurto),left),ult=ch>=rest;
   /* prot: o tempo do bloco é de aquisição (as revisões do dia têm item próprio ou ficam pendentes) */
   L.push({id:nid(),t:'bl',m:c[pos].m,min:Math.round(ch),bi:pos,ult,...(ch<P.minBloco&&!ult?{curto:1}:{}),...(need>0||ch<P.minBloco?{prot:1}:{})});left-=ch;rest-=ch;av=true;
   if(rest<=0){first=false;pos=(pos+1)%c.length;rest=c[pos].h*60}}
  semAv=av?0:(l0>=P.minCurto?semAv+1:semAv);semRest-=(l0-left);
  it[dt]=L}
 if(carry>0)def.push({t:'rev',min:Math.round(carry)});pend.forEach(e=>def.push({...e,nao:1}));
 return{itens:it,end:{pos:sc?pos:0,parcial:sc?Hb(pos)*60-rest:0},def}}

/* DECISÃO EXECUTÁVEL DE UM BLOCO: fonte única da missão e da projeção.
   E = estado da matéria: {rP páginas/min|null, rQ min/questão, fixQ questões de uma fixação típica, rL palavras/min|null,
   aulas:[{id,rest,tot,cad,leiW,leiN}] (aulas sem teoria concluída, em ordem: a em andamento primeiro),
   pend:[{t:'rev'|'fixp'|'leip'|'lac'|'ref'|'diag', aid, desde, est, nivel?, fora?, de?, ate?}]}.
   min = tempo efetivamente disponível. hoje = data de referência. Devolve as atividades em ordem de execução:
   {t, aid, fin, est, prio, papel: principal|complementar|opcional, cabe, why}. Regras:
   1 revisões vencidas (as que já estão no item "Revisão" do dia não consomem o tempo do bloco: fora=1);
   2 pendências antigas (pendDias+), da mais antiga para a mais nova, até pendFrac do bloco: principais;
   3 teoria: continua a aula em andamento (sempre cabe uma continuidade breve); se a aula termina e há tempo,
     fixação e lei da aula (complementares); sem tempo, elas continuam pendentes nos blocos seguintes;
     aula nova só com minUtil+ livres;
   4 com o que sobra: pendências recentes, lacuna, dificuldade confirmada (complementares);
   5 o que não cabe, o sinal preliminar de dificuldade e o diagnóstico ficam opcionais ("se sobrar tempo").
   Sem ritmo de leitura, a teoria ocupa o resto do bloco (páginas em aberto). Muta E para a projeção dos blocos
   seguintes; nunca grava nada nem marca nada como feito. */
/* ESTIMATIVA DE FIXAÇÃO: (1) ritmo de questões observado e tamanho de fixação observado do aluno; (2) sem eles, 25% do
   tempo de leitura da aula pelo ritmo de leitura observado; (3) sem nada observado, a referência inicial (fixQ
   questões × qMin min), que é referência e não dado do aluno. */
function fixEst3(a,E,P){if(E.rQ&&E.fixQ)return Math.max(P.minCurto,Math.round(E.fixQ*E.rQ));if(E.rP&&a.tot)return Math.round(Math.max(P.fixMin,a.tot/E.rP*P.fixFrac));return Math.round(P.fixQ*P.qMin)}
function leiEst3(a,E,P){if(!(a.leiN>0))return 0;if(a.leiW>0)return Math.max(P.minCurto,Math.round(Math.max(a.leiW/(E.rL||P.leiWpm),a.leiN*P.leiDispMin)));return Math.max(P.minCurto,a.leiN*P.leiUn)}
function seqBloco(E,min,P,hoje){const S=[];let left=Math.max(0,min),pr=0;const add=(x,papel,cabe)=>S.push({...x,prio:++pr,papel,cabe});
 const pend=E.pend||(E.pend=[]);const idade=x=>x.desde?dif3(hoje,x.desde):0;
 /* número estimado de questões: ritmo próprio; sem ele, a referência inicial (marcada como referência) */
 const nq=est=>Math.max(1,Math.round(est/(E.rQ||P.qMin)));
 /* 1 revisões. Bloco protegido (prot): o tempo é de aquisição; revisões fora do item "Revisão" ficam pendentes */
 let rvU=0;const rvLim=Math.max(P.revMinG,min*P.revFrac);
 pend.filter(x=>x.t==='rev').forEach((x,i)=>{if(x.fora){add({...x,why:'rev-dia'},'complementar',true);return}
  const u=Math.min(x.est,left);if(!E.prot&&(i===0||rvU+x.est<=rvLim)&&u>=Math.min(x.est,P.minCurto)){add({...x,est:u,parc:u<x.est?1:0,why:'rev'},'principal',true);rvU+=u;left-=u}
  else add({...x,why:E.prot?'rev-prot':'rev'},'opcional',false)});
 /* 2 pendências antigas: até pendFrac do bloco para proteger a teoria; sem teoria restante, sem esse limite */
 const velhas=pend.filter(x=>['fixp','leip'].includes(x.t)&&idade(x)>=P.pendDias).sort((a,b)=>(a.desde||'').localeCompare(b.desde||'')||String(a.aid).localeCompare(String(b.aid)));
 let pdU=0;const pdLim=E.aulas&&E.aulas.length?min*P.pendFrac:min;
 velhas.forEach(x=>{const u=Math.min(x.est,left,Math.max(0,pdLim-pdU));if(u>=P.minCurto){add({...x,t:x.t==='fixp'?'fixp':'lei',est:u,parc:u<x.est?1:0,...(x.t==='fixp'?{nq:nq(u)}:{}),why:'pend-antiga'},'principal',true);pdU+=u;left-=u;if(u>=x.est)x.feito=1;else x.est-=u;x.usado=1}
  else add({...x,t:x.t==='fixp'?'fixp':'lei',why:'pend-antiga'},'opcional',false)});
 /* 2b reforço de dificuldade confirmada (inclusive da aula em andamento): uma parte garantida do bloco, para não ficar
    adiado enquanto a leitura de uma aula longa ocupa todo o tempo; sinal preliminar continua opcional */
 if(min>=P.minBloco){const rf=pend.filter(x=>x.t==='ref'&&x.nivel==='conf'&&!x.feito)[0];if(rf){const u=Math.min(rf.est||P.minUtil,left,Math.round(min*P.refFrac));
  if(u>=P.minCurto){add({...rf,t:'ref',est:u,nq:nq(u),parc:u<(rf.est||P.minUtil)?1:0,why:'ref'},'principal',true);left-=u;if(u>=(rf.est||P.minUtil))rf.feito=1;else rf.est=Math.round((rf.est||P.minUtil)-u);rf.usado=1}}}
 /* 3 teoria */
 let g=0;while(left>=P.minCurto&&g++<20){const a=E.aulas[0];if(!a)break;const nova=a.rest!=null&&a.tot!=null&&a.rest>=a.tot;
  /* aula concluída antes deste bloco com fixação/lei ainda pendentes (recentes): resolve antes de COMEÇAR aula nova, como
     acontece quando a aula termina dentro do bloco (a fixação não fica adiada até virar pendência antiga) */
  if(nova&&!E._posFeito){E._posFeito=1;let psU=0;const psLim=Math.max(0,Math.min(min*P.pendFrac-pdU,left*P.pendFrac));/* metade do que resta: a aula nova sempre começa *//* até pendFrac do bloco: a aula nova ainda começa neste bloco */pend.filter(x=>['fixp','leip'].includes(x.t)&&!x.feito&&!x.usado&&x.desde&&idade(x)<P.pendDias).sort((a,b)=>(a.desde||'').localeCompare(b.desde||'')||(a.t==='fixp'?-1:1)).forEach(x=>{const u=Math.min(x.est,left,Math.max(0,psLim-psU));if(u<P.minCurto)return;
    add({...x,t:x.t==='fixp'?'q':'lei',est:Math.round(u),...(x.t==='fixp'?{nq:nq(u)}:{}),parc:u<x.est?1:0,why:'pos-aula'},'principal',true);left-=u;psU+=u;if(u>=x.est)x.feito=1;else x.est=Math.round(x.est-u);x.usado=1});
   if(left<P.minCurto)break}
  if(nova&&left<P.minUtil&&S.some(x=>x.t==='pdf'))break;
  if(a.rest==null||!E.rP){/* sem ritmo de leitura observado, as páginas deste bloco não são estimadas (nada inventado). A fixação
     intermediária só usa o que está REGISTRADO: com trechoPg+ páginas lidas sem fixação, parte do bloco vira questões do
     trecho já lido e, havendo lei confirmada, leitura dos dispositivos proporcionais ao que foi lido */
   let fxT=0,lzT=0;const sf=a.rest!=null&&a.tot?(a.semFix!=null?a.semFix:Math.max(0,a.tot-a.rest)):0;
   if(min>=P.minBloco&&sf>=P.trechoPg){if(a.cad){fxT=Math.min(Math.round(left*P.fixParcFrac),Math.round(fixEst3(a,E,P)*Math.min(1,sf/a.tot)));if(fxT<P.minCurto)fxT=0}
    if(a.leiN>0){const alvo=leiEst3(a,E,P)*Math.min(1,(a.tot-a.rest)/a.tot)-(a.leiFeito||0);lzT=Math.min(Math.round(left*P.leiParcFrac),Math.round(alvo));if(lzT<P.minCurto)lzT=0}}
   add({t:'pdf',aid:a.id,pg:null,est:Math.round(left-fxT-lzT),why:nova?'nova':'continua'},'principal',true);
   if(fxT){add({t:'q',aid:a.id,fin:'fix',est:fxT,nq:nq(fxT),trecho:1,why:'fix-trecho'},'principal',true);a.semFix=0}
   if(lzT){add({t:'lei',aid:a.id,est:lzT,trecho:1,why:'lei-trecho'},'complementar',true);a.leiFeito=(a.leiFeito||0)+lzT}
   left=0;break}
  const need=a.rest/E.rP;
  if(need>left){/* a aula não termina neste bloco. Fixação intermediária: com trechoPg+ páginas estudadas sem fixação
     (somando as deste bloco), num bloco de minBloco+, parte do bloco vira questões do trecho estudado e, havendo lei
     confirmada, leitura dos dispositivos. A leitura continua (fica com 55%+ do bloco). */
   const sf=a.semFix!=null?a.semFix:Math.max(0,(a.tot||0)-(a.rest||0)),pgPrev=Math.floor(left*E.rP);let fxT=0,lzT=0;
   if(min>=P.minBloco&&sf+pgPrev>=P.trechoPg&&a.tot){const full=fixEst3(a,E,P);
    if(a.cad){fxT=Math.min(Math.round(left*P.fixParcFrac),Math.round(full*Math.min(1,(sf+pgPrev)/a.tot)));if(fxT<P.minCurto)fxT=0}
    if(a.leiN>0){const cobDep=Math.min(1,(a.tot-a.rest+pgPrev)/a.tot),alvo=leiEst3(a,E,P)*cobDep-(a.leiFeito||0);lzT=Math.min(Math.round(left*P.leiParcFrac),Math.round(alvo));if(lzT<P.minCurto)lzT=0}}
   const rd=left-fxT-lzT,pg=Math.max(0,Math.floor(rd*E.rP));add({t:'pdf',aid:a.id,pg,est:Math.round(rd),why:nova?'nova':'continua'},'principal',true);a.rest-=pg;a.semFix=sf+pg;
   if(fxT){add({t:'q',aid:a.id,fin:'fix',est:fxT,nq:nq(fxT),trecho:1,why:'fix-trecho'},'principal',true);a.semFix=0}
   if(lzT){add({t:'lei',aid:a.id,est:lzT,trecho:1,why:'lei-trecho'},'complementar',true);a.leiFeito=(a.leiFeito||0)+lzT}
   left=0;break}
  add({t:'pdf',aid:a.id,pg:a.rest,fim:1,est:Math.round(need),why:nova?'nova':'continua'},'principal',true);left-=need;
  const naoFix=a.tot?Math.min(1,((a.semFix!=null?a.semFix:a.tot-a.rest)+a.rest)/a.tot):1;a.rest=0;E.aulas.shift();
  for(let i=pend.length-1;i>=0;i--)if(pend[i].aid===a.id&&['leip','diag','lac'].includes(pend[i].t)&&!pend[i].desde)pend.splice(i,1);
  /* fixação da aula inteira (escopo integral) depois da conclusão: menor quando trechos já foram fixados, nunca
     menos da metade (a fixação integral é a evidência que permite consolidar a aula) */
  const fx=a.cad?{t:'fixp',aid:a.id,fin:'fix',est:Math.round(fixEst3(a,E,P)*Math.max(0.5,naoFix)),desde:hoje}:null;
  const le=a.leiN>0?{t:'leip',aid:a.id,est:Math.max(0,Math.round(leiEst3(a,E,P)-(a.leiFeito||0))),desde:hoje}:null;
  for(const x of [fx,le]){if(!x||x.est<=0)continue;if(left>=Math.max(P.minCurto,Math.min(x.est,P.minUtil))||(left>=P.minResto&&x===fx)){const u=Math.min(x.est,left);add({...x,t:x.t==='fixp'?'q':'lei',est:Math.round(u),...(x.t==='fixp'?{nq:nq(u)}:{}),parc:u<x.est?1:0,why:'pos-aula'},'complementar',true);left-=u;if(u<x.est)pend.push({...x,est:Math.round(x.est-u)})}
   else pend.push(x)}
  if(left<P.minUtil)break}
 /* 4 complementares e 5 opcionais */
 const o={fixp:0,leip:1,lac:2,ref:3,diag:4};
 const resto=pend.filter(x=>!x.feito&&!x.usado&&x.t!=='rev'&&!S.some(y=>y.aid===x.aid&&(y.t===x.t||(x.t==='leip'&&y.t==='lei'&&!y.trecho)))).sort((a,b)=>(o[a.t]-o[b.t])||(a.desde||'').localeCompare(b.desde||'')||String(a.aid).localeCompare(String(b.aid)));
 resto.forEach(x=>{const prel=x.t==='ref'&&x.nivel==='prelim',dg=x.t==='diag';const est=x.est||P.minUtil;const tt=x.t==='leip'?'lei':x.t;const qq=['fixp','ref','diag'].includes(x.t);
  if(!prel&&!dg&&left>=P.minCurto){const u=Math.min(est,left);add({...x,t:tt,est:Math.round(u),...(qq?{nq:nq(u)}:{}),parc:u<est?1:0,why:x.t},'complementar',true);left-=u;if(u>=est)x.feito=1;else x.est=Math.round(est-u)}
  else add({...x,t:tt,est,...(qq?{nq:nq(est)}:{}),why:prel?'ref-prelim':x.t},'opcional',false)});
 delete E._posFeito;E.pend=pend.filter(x=>!x.feito&&x.t!=='rev').map(x=>{const{usado,...y}=x;return y});
 return{seq:S,sobra:Math.round(left)}}

/* PROJEÇÃO do conteúdo dos blocos futuros: a mesma decisão (seqBloco) aplicada bloco a bloco sobre um estado
   projetado. Só entram as atividades que cabem; fixação e lei que não couberem continuam pendentes nos blocos
   seguintes. A projeção nunca grava nada: é recalculada a cada novo registro. */
function projR(blocos,est,P,hoje){const out={};for(const b of blocos){const E=est[b.m];if(!E){out[b.id]=[];continue}
 E.prot=!!b.prot;out[b.id]=seqBloco(E,b.min,P,b.d||hoje||'2000-01-01').seq.filter(x=>x.cabe&&!x.fora).map(x=>{const o={t:x.t==='pdf'?'teo':x.t==='q'?'fix':x.t,aid:x.aid,min:Math.round(x.est)};if(x.t==='pdf'){o.pg=x.pg;if(x.fim)o.fim=1}if(x.trecho)o.trecho=1;if(x.nq)o.nq=x.nq;return o})}
 return out}

/* VIABILIDADE (estimativa parcial): só a teoria restante do ciclo, comparada com a parte da disponibilidade que de
   fato vai para a teoria (fracTeo observada; 0,6 sem dados). Não é viabilidade integral da preparação: não mede
   questões, revisões, lei, simulados, redação nem TAF. Mostra uma faixa (±25%) e nada sem ritmo. */
function viabR(pg,rP,capTot,fracTeo){if(!rP)return{sem:1};const need=pg/rP,disp=capTot*(fracTeo||0.6);
 return{need:Math.round(need),lo:Math.round(need*0.75),hi:Math.round(need*1.25),disp:Math.round(disp),cabe:need*1.25<=disp?'sim':need*0.75>disp?'nao':'incerto'}}
