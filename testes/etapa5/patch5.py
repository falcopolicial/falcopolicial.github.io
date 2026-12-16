# Etapa 5: adaptador da camada estratégica sobre a versão homologada da etapa 4.
# Uso: python3 patch5.py entrada.html saida.html
# Cada substituição exige ocorrência única (falha alto se o código-base mudou).
import sys, json
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
EST5 = open('/tmp/e21/p/estr5-puro.js', encoding='utf8').read()
REF5 = json.load(open('/tmp/e21/e5/ref5.json', encoding='utf8'))
SUB = json.load(open('/tmp/e21/e5/subst5.json', encoding='utf8'))

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:120])
    s = s.replace(a, b)

# ---------- motor: fator de outro concurso e sinal de simulado no ajuste existente (mesmo limite) ----------
for a, b in SUB:
    rep(a, b)

# ---------- modelos de ciclo: tira o conteúdo da PMGO do modelo "Fase 3" (ciclos salvos não mudam) ----------
rep("['Inglês',1],['Realidade de Goiás',1],['Redação',2]]", "['Inglês',1],['Legislação da PMDF',1],['Redação',2]]")

# ---------- ordem das aulas dentro da matéria ----------
rep("function proxAula(m){const L=ordAulas(m).filter(a=>!EA(a).tc);return L.find(a=>EA(a).st==='ta')||L[0]}",
    "function proxAula(m){return ord5(ordAulas(m).filter(a=>!EA(a).tc))[0]}")
rep("let ord=[...ta,...L.filter(a=>EA(a).st!=='ta')];", "let ord=ord5(L);")

# ---------- statsMat3: outro concurso e sinal de simulado por matéria ----------
rep("dias:last?dif3(dia,last):null,peso:CONC3.peso(m)}}",
    "dias:last?dif3(dia,last):null,peso:CONC3.peso(m),outro:CONC3.outro(m),simCrit:simCrit5(m,dia)}}")

# ---------- configuração: troca manual de fase registra a data ----------
rep("if(Object.keys(mud).length)patchCfg(mud);toast('Ajustes salvos.')",
    "if('fase' in mud){mud.faseDesde=today()}if(Object.keys(mud).length)patchCfg(mud);toast('Ajustes salvos.')")

# ---------- núcleo + base + adaptador ----------
CORE = r'''
/* ===================== ETAPA 5: ESTRATÉGIA (núcleo EST5 + base REF5 + adaptador) ===================== */
''' + EST5 + '''
const REF5=''' + json.dumps(REF5, ensure_ascii=False) + r''';
const PREV5=(()=>{const s=new Set();(REF5.historico.areas||[]).forEach(a=>Object.keys(a.mats||{}).forEach(m=>s.add(m)));return s})();
const ed5=()=>(S.cfg&&S.cfg.edital5)||null,oficial5=()=>!!(ed5()&&ed5().oficial);
/* correspondência da aula com o edital de referência (classes da base; aula manual conta como prevista) */
CONC3.corr=a=>REF5.outros.includes(a.m)?'outro':((a.gran&&REF5.corresp[a.gran])||'parc');
CONC3.outro=m=>REF5.outros.includes(m);
CONC3.prevista=m=>PREV5.has(m);
function ord5(L){const by=new Map(L.map(a=>[a.id,a]));return EST5.ordemR(L.map(a=>({id:a.id,o:a.o,ta:EA(a).st==='ta',corr:CONC3.corr(a)}))).map(x=>by.get(x.id))}
/* simulados por matéria (resultado informado pelo aluno, nunca o global dividido): 30+ questões em 2+ datas nos últimos 60 dias */
function simCrit5(m,dia){return c3('sc5|'+m+'|'+dia,()=>{const P=P3(),ini=add(dia,-60);let q=0,ac=0;const D=new Set();
 S.simulados.forEach(s=>{if(!s||!s.data||s.data>dia||s.data<ini||!Array.isArray(s.mat))return;s.mat.forEach(x=>{if(x&&x.m===m&&+x.q>0&&+x.ac>=0&&+x.ac<=+x.q){q+=+x.q;ac+=+x.ac;D.add(s.data)}})});
 return q>=P.amQ&&D.size>=P.amDias&&ac/q*100<P.crit?`${pc1(ac/q*100)}% em ${q} questões`:null})}
/* diagnóstico por matéria (reaproveita dom3: mesmos limites, amostra e queda) */
function diag5(m){return c3('dg5|'+m,()=>EST5.diagMatR(CONC3.aulas(m).map(a=>{const e=EA(a),d=dom3(a);const cls=d&&['crit','dev','bom'].includes(d.cls)?d.cls:null;
 return{id:a.id,cls,queda:!!(d&&d.queda&&cls),pg:e.efT||0,lidas:e.tc?(e.efT||0):(e.lidas||0),prev:!!(prev3(a)&&prev3(a).st==='valid'),ret:d&&d.ret?d.ret.st:null}})))}
/* matérias previstas no ciclo (sem ciclo: todas as previstas do catálogo) */
function prevCiclo5(){const cm=[...new Set(ciclo().map(x=>x.m))];const p=cm.filter(m=>PREV5.has(m));return p.length?p:MAT.filter(m=>PREV5.has(m))}
/* retrato de um dia para os critérios de fase, só com registros até aquela data */
function snap5(dia){return c3('sn5|'+dia,()=>{const c=S.cfg||{},M=prevCiclo5(),f=c.fase??1;const ses=[...S.sessoes.values()].filter(s=>okSes(s)&&s.data<=dia);
 const dE=new Set(ses.filter(s=>(+s.min||0)>0).map(s=>s.data)).size,cont=new Set(ses.map(s=>s.m));
 let tot=0,lid=0,aval=0,dif=0;const comEv=new Set();
 M.forEach(m=>CONC3.aulas(m).forEach(a=>{const e=EA(a),k=CONC3.corr(a);const pos=(evid3(a).pos||[]).filter(x=>x.data<=dia);if(pos.some(x=>+x.q>0))comEv.add(m);
  if(k!=='comp'&&k!=='outro'&&e.efT){tot+=e.efT;if(e.tc&&e.tc.d&&e.tc.d<=dia)lid+=e.efT;else{const cov=uni(e.teo.filter(s=>s.pg&&s.data<=dia).map(s=>[+s.pg[0],+s.pg[1]]));lid+=Math.min(e.efT,plen(clip(cov,e.efT)))}}
  if(f===2&&pos.length){const d=domR(pos,P3(),{});if(['crit','dev','bom'].includes(d.cls)){aval++;if(d.cls==='crit'||d.queda)dif++}}}));
 const d0=c.faseDesde||c.inicio||null;
 return{oficial:oficial5(),diasEstudo:dE,matsAval:M.filter(m=>comEv.has(m)).length,matsPrev:M.length,cob:tot?lid/tot:0,matsCont:M.filter(m=>cont.has(m)).length,
  diasFase:d0?Math.max(0,dif3(dia,d0)):0,dif,avaliadas:aval,sims:[...S.simulados.values()].filter(s=>s&&s.data&&s.data<=dia).length}})}
function fase5(){return c3('f5',()=>{const c=S.cfg||{},f=c.fase??1,t=today();if(f>=4)return{f,rec:null,R:[]};
 const serie=[];for(let i=EST5.PAR5.faseEstavel-1;i>=0;i--)serie.push(snap5(add(t,-i)));return{f,...EST5.faseR(f,serie,t,c.faseAdia||null)}})}
/* viabilidade: teoria (faixa), lei e fixação pendentes; disponível = capacidade − atividades da fase − TAF dentro do estudo − revisão (nível atual) */
function viab5(){return c3('v5',()=>{const P=P3(),c=S.cfg||{},t=today(),pr=CONC3.prova(),r=ritmo3('pdf'),rl=ritmo3('lei');const cm=[...new Set(ciclo().map(x=>x.m))];if(!cm.length)return null;
 const it=[];let pg=0,semExt=0,leiMin=0,fixN=0;const L=leiLidas();
 cm.forEach((m,mi)=>{ord5(CONC3.aulas(m).filter(a=>!EA(a).tc)).forEach((a,k)=>{const e=EA(a);if(!e.efT){semExt++;return}const p=Math.max(0,e.efT-e.lidas);if(p>0){pg+=p;it.push({id:a.id,pg:p,tier:EST5.TIER[CONC3.corr(a)]??0,k,mi})}});
  CONC3.aulas(m).forEach(a=>{const e=EA(a);CONC3.leiPend(a).forEach(k=>{const w=CONC3.palavras(k);leiMin+=w?w/(rl?rl.v:P.leiWpm):P.leiDispMin});if(e.tc&&e.fixPend)fixN++})});
 it.sort((x,y)=>x.tier-y.tier||x.k-y.k||x.mi-y.mi);
 const fixMin=fixN*(fixQ3()||P.fixQ)*(minQ3()||P.qMin);
 const ev=[0,7].map(o=>Object.values(eventos(add(monday(t),o))).flat().reduce((s,x)=>s+(x.min||0),0)),evS=(ev[0]+ev[1])/2;
 const tafS=c.taf&&c.taf.comp?(+c.taf.min||0):0,cap=capDias3().reduce((s,x)=>s+x,0);
 const v=EST5.viabR5({ritmo:r?r.v:null,pg,leiMin:Math.round(leiMin),fixMin:Math.round(fixMin),prova:pr&&pr>t?pr:(pr?t:null),hoje:t,capSemana:Math.max(0,cap-evS-tafS),revFrac:P.revFrac,eventosMin:0,itens:it,semExt:REF5.semMaterial.length});
 return{...v,pg,semExtAulas:semExt,lei:Math.round(leiMin),fix:Math.round(fixMin),evS:Math.round(evS),tafS,revPct:Math.round(P.revFrac*100)}})}
function viab5Txt(v){if(!v)return'';const fm=x=>hfmt(Math.max(0,Math.round(x)));
 const base=`faltam ~${v.pg} p. de teoria nas matérias do ciclo${v.lei||v.fix?`, mais ~${fm(v.lei+v.fix)} de lei e fixações pendentes`:''}`;
 const ext=v.semExtAulas?` ${v.semExtAulas} aula(s) sem total de páginas não entram na conta.`:'';
 if(v.sem)return`Viabilidade: ${base}. Ainda sem ritmo de leitura observado (3 sessões de páginas novas): sem estimativa de tempo.${ext}`;
 if(v.dias==null)return`Sem data de prova: ${base}. No ritmo atual e com a disponibilidade de hoje (depois das revisões, nível ${v.revPct}%, e das atividades da fase), isso leva entre ${v.semanas?v.semanas.lo:'—'} e ${v.semanas?v.semanas.hi:'—'} semanas.${ext}`;
 const st=v.status==='cabe'?'Tende a caber.':v.status==='nao'?'Tende a não caber.':'Incerto.';
 const fl=v.falta.length?` Pela ordem de prioridade, ${v.falta.length} aula(s) tendem a ficar de fora (complementares e de outro concurso são as últimas da fila). As primeiras que já não cabem: ${v.falta.slice(0,3).map(id=>{const a=S.assuntos.get(id);return a?esc(a.m+' · '+a.nome):''}).join('; ')}${v.falta.length>3?' e outras':''}. Elas continuam no edital, sem conclusão automática.`:'';
 return`Prova em ${v.dias} dias: ${base}, entre ${fm(v.need.lo)} e ${fm(v.need.hi)}. Tempo para estudo novo até a prova, depois das revisões (nível ${v.revPct}%) e das atividades da fase: ~${fm(v.disp)}. ${st}${fl}${ext}`}
const WHY5={prevista:'Próxima aula desta matéria no conteúdo previsto pelo edital de referência (2018).',comp:'Conteúdo complementar (fora do edital de referência): vem depois do conteúdo previsto desta matéria.',outro:'Conteúdo de outro concurso: fica depois do conteúdo do edital de referência.'};
function why5(a){const k=CONC3.corr(a);return k==='comp'?WHY5.comp:k==='outro'?WHY5.outro:WHY5.prevista}
function badge5(a){const k=CONC3.corr(a);return k==='comp'?' <span class="pill">complementar</span>':k==='outro'?' <span class="pill">outro concurso</span>':k==='semc'?' <span class="pill">sem correspondência comprovada</span>':''}
const FN5=['Fase 0 – Diagnóstico','Fase 1 – Base','Fase 2 – Consolidação','Fase 3 – Pré-edital','Fase 4 – Pós-edital'];
function estr5(){if(!ciclo().length)return'';const c=S.cfg||{},f=c.fase??1,F=fase5(),v=viab5(),M=[...new Set(ciclo().map(x=>x.m))],L=[];
 const ofi=oficial5();
 L.push(ofi?`Edital oficial registrado por você em ${br(ed5().desde)}. A estratégia passa a seguir o edital: revise o ciclo, a data da prova e os pesos. <button class="sm ghost" data-a="ed5-desf">Desfazer registro</button>`
  :`Concurso-alvo: PMDF Soldado, sem edital publicado. Banca anunciada: Cebraspe (nota informativa); formato, pesos e data: desconhecidos. Referência: edital de 2018 (IADES), apenas histórica. <button class="sm ghost" data-a="ed5-reg">Registrar edital publicado</button>`);
 const sn=snap5(today());L.push(`Cobertura das matérias previstas no ciclo: ${Math.round(sn.cob*100)}% das páginas do conteúdo previsto.`);
 const D=M.map(m=>({m,d:diag5(m)})),g=k=>D.filter(x=>x.d.est===k).map(x=>esc(x.m));
 const gr=[['dificuldade','Com dificuldade confirmada'],['desenvolvimento','Em desenvolvimento'],['bom','Bom'],['nao_avaliado','Ainda não avaliado']].filter(([k])=>g(k).length).map(([k,t])=>`${t}: ${g(k).join(', ')}`);
 if(gr.length)L.push('Desempenho por matéria (60% e 80%, com 30 questões em 2 dias): '+gr.join('. ')+'.');
 const rb=D.reduce((s,x)=>s+CONC3.aulas(x.m).filter(a=>{const d=dom3(a);return d&&d.ret&&d.ret.st==='baixa'}).length,0),rv=revsHoje().length;
 if(rb||rv)L.push(`Retenção: ${rb?rb+' aula(s) com retenção baixa no último contato':'nenhuma aula com retenção baixa'}${rv?`; ${rv} revisão(ões) vencida(s) hoje`:''}.`);
 const cr=EST5.cicloRefR(M,MAT.filter(m=>PREV5.has(m)),REF5.outros);
 if(cr.ausentes.length)L.push(`Previstas no edital de referência e fora do ciclo: ${cr.ausentes.map(esc).join(', ')}.${f<=1?' Na Fase 1 as matérias entram aos poucos; inclua quando fizer sentido.':' Considere incluir no ciclo (Configurações).'}`);
 if(cr.outros.length)L.push(`No ciclo, conteúdo de outro concurso: ${cr.outros.map(esc).join(', ')}. Continua no ciclo, com menos tempo; você pode retirar em Configurações.`);
 L.push(`Incidência histórica: 1 prova mapeada (PMDF 2018, ${REF5.questoes.filter(q=>q.sit==='valida').length} questões válidas e ${REF5.questoes.filter(q=>q.sit==='anulada').length} anuladas). Amostra exploratória: aparece como informação e não muda a prioridade.`);
 L.push(`${REF5.semMaterial.length} conteúdo(s) do edital de referência sem material na plataforma (lista no Edital verticalizado).`);
 const vt=viab5Txt(v);
 const rec=F.rec!=null?`<div class="alert" style="margin:10px 0;padding:10px;border-radius:8px"><b>Recomendação: passar para a ${esc(FN5[F.rec])}.</b> <span class="sm">${F.R.map(esc).join('; ')}. É uma referência de método, não garantia; o ciclo e os registros não mudam.</span><div class="row" style="margin-top:8px"><button class="sm pri" data-a="fase-ok" data-f="${F.rec}">Mudar para a ${esc(FN5[F.rec])}</button><button class="sm ghost" data-a="fase-adia">Agora não</button></div></div>`:'';
 return`<div class="card c12" id="estr5"><h3>Estratégia <span class="n">${esc(FN5[f]||'Fase '+f)}</span></h3>${rec}<p class="sm" style="margin:6px 0">${vt||'Viabilidade: sem ciclo.'}</p><details><summary class="sm">Diagnóstico e prioridades</summary><ul class="steps sm" style="margin-top:8px">${L.map(x=>`<li>${x}</li>`).join('')}</ul></details></div>`}
'''
anchor = "prova:()=>(S.cfg&&S.cfg.prova)||null};"
rep(anchor, anchor + CORE)

# ---------- painel: cartão único de estratégia; a viabilidade antiga sai do "Como a FALCO está decidindo" ----------
rep(" ${painel3()}\n", " ${estr5()}\n ${painel3()}\n")
a = "if(v)L.push(v.sem?`Prova em ${v.dias} dias: ainda sem ritmo suficiente"
i = s.index(a); j = s.index("\n", i)
assert s.count(a) == 1
s = s[:i] + "/* etapa 5: viabilidade completa no cartão Estratégia */" + s[j:]

# ---------- missão: justificativa curta da próxima aula ----------
rep("let why=WHY3[x.why]||'';", "let why=WHY3[x.why]||'';if(x.why==='nova'&&a)why=why5(a);")

# ---------- edital: classe da aula e conteúdos sem material ----------
rep("${esc(a.nome)}${oficial(a)?'':' <span class=\"pill\">manual</span>'}", "${esc(a.nome)}${oficial(a)?badge5(a):' <span class=\"pill\">manual</span>'}")
rep("'<div class=\"empty\">Nenhum assunto ainda.</div>'}</div>`};",
    "'<div class=\"empty\">Nenhum assunto ainda.</div>'}</div><div class=\"card\" style=\"margin-top:16px\"><h3>Previsto no edital de referência (2018) sem material na plataforma</h3><p class=\"sm mut\">Fica registrado como pendência: não entra no ciclo, não vira horas e não é marcado como estudado.</p><ul class=\"steps sm\">${REF5.semMaterial.map(x=>`<li>${esc(x.m?x.m+': '+x.t:x.t||x)}</li>`).join('')}</ul></div>`};")

# ---------- simulados: campos opcionais e leitura sem inventar nota ----------
old_sim = s[s.index("'sim-open'(b,ctx){"):s.index(" 'del-s'(b){")]
new_sim = r"""'sim-open'(b,ctx){const id=uid();const MS=MAT.filter(m=>m!=='Redação');modal(`<h2>Novo simulado</h2><div class="f"><label>Data<input id="s-d" type="date" value="${today()}"></label><label class="w">Nome<input id="s-n" placeholder="Ex.: PMDF 2018 (prova anterior)"></label><label>Questões<input id="s-t" type="number" min="1" value="80"></label><label>Acertos<input id="s-a" type="number" min="0"></label></div><details style="margin-top:10px"><summary class="sm">Detalhar (opcional)</summary><div class="f"><label>Tipo<select id="s-tp"><option value="">Não informado</option><option value="prova">Prova anterior</option><option value="simulado">Simulado</option><option value="parcial">Treino parcial</option><option value="diag">Diagnóstico</option></select></label><label>Erros<input id="s-e" type="number" min="0"></label><label>Em branco<input id="s-b" type="number" min="0"></label><label>Acertos em conhecimentos básicos<input id="s-ab" type="number" min="0"></label><label>Acertos em conhecimentos específicos<input id="s-ae" type="number" min="0"></label></div><p class="xs mut">Por matéria (só o que a correção mostrou; o resultado global nunca é dividido entre matérias):</p><div class="f">${MS.map((m,i)=>`<label class="xs">${esc(m)}<span class="row"><input id="s-mq${i}" type="number" min="0" placeholder="questões" style="width:48%"><input id="s-ma${i}" type="number" min="0" placeholder="acertos" style="width:48%"></span></label>`).join('')}</div></details>`,()=>{const t=num('s-t'),a=num('s-a');if(!t||a==null||a>t){toast('Confira questões e acertos.');return false}
  const er=num('s-e'),bl=num('s-b');if((er!=null&&er<0)||(bl!=null&&bl<0)||(a+(er||0)+(bl||0)>t)){toast('Acertos, erros e brancos passam do total.');return false}
  const mat=[];let sq=0;for(let i=0;i<MS.length;i++){const q=num('s-mq'+i),c=num('s-ma'+i);if(q==null&&c==null)continue;if(!q||c==null||c<0||c>q){toast('Confira questões e acertos de '+MS[i]+'.');return false}sq+=q;mat.push({m:MS[i],q,ac:c})}
  if(sq>t){toast('A soma das questões por matéria passa do total.');return false}
  const ab=num('s-ab'),ae=num('s-ae');if((ab!=null||ae!=null)&&((ab||0)+(ae||0)>a)){toast('Os acertos por área passam do total de acertos.');return false}
  const o={id,data:val('s-d')||today(),nome:val('s-n')||'Simulado',total:t,ac:a};const tp=val('s-tp');if(tp)o.tipo=tp;if(er!=null)o.erros=er;if(bl!=null)o.brancos=bl;if(mat.length)o.mat=mat;if(ab!=null&&ae!=null)o.areas={basicos:ab,especificos:ae};
  put('simulados',o);if(ctx&&ctx.item)setOk(ctx.item,1,{ref:'simulados/'+id})})},
"""
rep(old_sim, new_sim)
TP5 = "const TP5={prova:'prova anterior',simulado:'simulado',parcial:'treino parcial',diag:'diagnóstico'};\nfunction simDet5(x){const r=EST5.simR(x,REF5.historico),o=[];if(x.tipo)o.push(TP5[x.tipo]||esc(x.tipo));if(x.erros!=null||x.brancos!=null)o.push(`${x.erros??'—'} erros, ${x.brancos??'—'} em branco`);if(r.porMat.length)o.push(r.porMat.map(p=>`${esc(p.m)} ${p.ac}/${p.q} (${pc1(p.ac/p.q*100)}%)`).join(', '));if(x.areas&&r.nota!=null)o.push(`pelo critério do edital de 2018 (referência histórica, sem penalização): ${r.nota} pontos; mínimos por área ${r.areas.map(a=>`${a.id==='basicos'?'básicos':'específicos'} ${a.ac}/${a.min} ${a.ok?'atingido':'não atingido'}`).join(', ')}`);return o.length?`<div class=\"xs mut\">${o.join(' · ')}</div>`:''}\n"
rep("views['desempenho-simulados']=()=>{", TP5 + "views['desempenho-simulados']=()=>{")
rep("<td>${esc(x.nome)}</td><td class=\"n\">${x.ac}/${x.total}</td>", "<td>${esc(x.nome)}${simDet5(x)}</td><td class=\"n\">${x.ac}/${x.total}</td>")

# ---------- ações ----------
rep(" 'del-s'(b){", """ 'fase-ok'(b){const n=+b.dataset.f;confirmar(`Mudar para a ${FN5[n]}? O ciclo, as revisões e os registros continuam como estão.`,()=>patchCfg({fase:n,faseDesde:today(),faseAdia:null}))},
 'fase-adia'(){patchCfg({faseAdia:today()});toast('Tudo bem. A recomendação volta em 14 dias, se os critérios continuarem atendidos.')},
 'ed5-reg'(){confirmar('Registrar que o edital oficial do concurso-alvo foi publicado? A FALCO vai recomendar a Fase 4 e você deve revisar ciclo, data e pesos. Dá para desfazer.',()=>patchCfg({edital5:{oficial:true,desde:today()},faseAdia:null}))},
 'ed5-desf'(){confirmar('Desfazer o registro do edital oficial?',()=>patchCfg({edital5:{oficial:false,desde:null}}))},
 'del-s'(b){""")

open(dst, 'w', encoding='utf8').write(s)
print('patch5 ok')
