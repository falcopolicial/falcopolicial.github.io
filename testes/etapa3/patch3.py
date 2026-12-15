import sys,re
s=open(sys.argv[1]).read()
P='/tmp/e21/p/'
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:120])
    s=s.replace(old,new)
def func(name,new,end_marker):
    """troca o corpo inteiro de uma função (do 'function name(' até end_marker, exclusive)"""
    global s
    i=s.index('function '+name+'(');j=s.index(end_marker,i)
    s=s[:i]+new+s[j:]
# 1. núcleo + adaptador do motor, antes da missão
anc='/* ---------- etapa 2.1: missão guiada ----------'
rep(anc,open(P+'motor3-puro.js').read()+'\n'+open(P+'motor3.js').read()+'\n'+anc)
# 2. gerador da semana: mesma assinatura, agora com o núcleo planR
func('gerar',"""/* etapa 3: o gerador passa a ser o núcleo planR (orçamento real do dia, revisão só quando vence, eventos só se
   couberem). A assinatura é a mesma de antes, para as telas e o replanejamento. */
function gerar(ini,from,st,usado={},comRev={}){const R=revNecessidade3();
 return planR({ini,from,cap:capDias3(),usado,ev:eventos(ini),semEventos:st.semEventos,ciclo:ciclo(),pos:st.pos||0,parcial:st.parcial||0,
  rev:dt=>comRev[dt]?0:R.rev(dt),revAtras:R.revAtras,pend:st.pend||[]},P3(),uid)}
""",'/* Plano da semana.')
# 3. plano guarda a assinatura da disponibilidade e o déficit; replanejamento automático
rep("t=S._tmpPlano={ini,itens:g.itens,ger:today(),srv:SY.srv}","t=S._tmpPlano={ini,itens:g.itens,ger:today(),srv:SY.srv,cap:capSig3(),def:g.def||[]}")
rep("S.cfg={...S.cfg,plano:{ini:t.ini,itens:t.itens,ger:t.ger}}","S.cfg={...S.cfg,plano:{ini:t.ini,itens:t.itens,ger:t.ger,cap:t.cap,def:t.def}}")
rep("const np={ini:t.ini,itens:t.itens,ger:t.ger};","const np={ini:t.ini,itens:t.itens,ger:t.ger,cap:t.cap,def:t.def};")
rep(" return merged(p)}\n"," const r=merged(p);autoRep3(r);return r}\n")
rep("return{...p,itens:it,tmp:!cfg()?.plano||cfg().plano.ini!==p.ini}}","return{...p,itens:it,tmp:!cfg()?.plano||cfg().plano.ini!==p.ini,def:p.def||[]}}")
func('replanejar',"""/* replanejamento (etapa 3): automático quando um dia passa sem o que estava previsto ou quando a disponibilidade
   muda; também pelo botão. Não acumula o que ficou para trás no dia seguinte: o ciclo continua da posição real e do
   tempo já feito do bloco, dentro da capacidade de cada dia. Mantém o que foi feito, o que está em andamento e o
   bloco da missão iniciada. Simulado e redação que não couberem ficam no déficit da semana (nada some em silêncio). */
let AR3=0;
function autoRep3(p){if(AR3||!p||p.tmp||!S.cfg||!S.cfg.plano||S.cfg.plano.ini!==p.ini)return;const t=today();
 const perdeu=Object.entries(p.itens).some(([d,L])=>d<t&&L.some(x=>(x.t==='bl'||x.t==='rev')&&!x.ok&&!x.and&&!x.mov));
 const capMud=!!S.cfg.plano.cap&&S.cfg.plano.cap!==capSig3();if(!perdeu&&!capMud)return;
 AR3=1;setTimeout(()=>{try{replanejar(1)}finally{setTimeout(()=>{AR3=0},50)}},0)}
function replanejar(auto){const p=plano(),t=today(),it={},usado={},comRev={},pend=[],M=missao();
 const keep=x=>x.ok||x.and||(M&&M.d===t&&M.it===x.id);const ev=x=>({t:x.t,min:x.min,...(x.tema?{tema:x.tema}:{})});
 const c=ciclo(),pos=c.length?(cfg().pos||0)%c.length:0;let par=parcBloco();
 Object.keys(p.itens).sort().forEach(d=>{const L=p.itens[d];
  if(d<t){it[d]=L.map(x=>{if(keep(x)||x.mov)return x;if(x.t==='sim'||x.t==='red')pend.push(ev(x));return{...x,mov:1}})}
  else{const k=L.filter(keep);it[d]=k;usado[d]=k.reduce((a,x)=>a+x.min,0);if(k.some(x=>x.t==='rev'))comRev[d]=1;
   if(d===t){usado[d]=Math.max(usado[d],minHoje3());L.filter(x=>!keep(x)&&(x.t==='sim'||x.t==='red')).forEach(x=>pend.push(ev(x)));
    k.forEach(x=>{if(x.t==='bl'&&!x.ok&&x.bi===pos)par+=Math.max(0,x.min-minItem(x.id))})}}});
 const g=gerar(p.ini,t,{pos:cfg().pos||0,parcial:par,semEventos:true,pend},usado,comRev);
 Object.entries(g.itens).forEach(([d,L])=>{it[d]=[...(it[d]||[]),...L]});
 const limpo={};Object.entries(it).forEach(([d,L])=>limpo[d]=L.map(({st,ref,and,...x})=>x));
 patchCfg({plano:{ini:p.ini,itens:limpo,ger:p.ger||t,rep:t,cap:capSig3(),def:g.def||[]}});
 if(!auto)toast('Semana replanejada a partir de hoje.')}
""",'function marcarPlano(')
# 4. projeção do conteúdo dos blocos (corrige "todos os blocos mostram a mesma aula")
func('aulasPlano',"""function aulasPlano(itens){PROJ=projecao3(itens);const out={};Object.values(itens).flat().forEach(x=>{if(x.t==='bl'&&!x.mov&&!x.ok){const q=PROJ[x.id],id=q&&q[0]&&q[0].aid;out[x.id]=(id&&S.assuntos.get(id))||proxAula(x.m)||null}});return out}
""",'let AUL={};')
rep("+(!x.ok&&au.id&&EA(au).cont&&EA(au).efT?' · p. '+EA(au).cont:''):(x.ok?'Feito':'Próxima aula da matéria'))",
    "+(!x.ok&&au.id&&EA(au).cont&&EA(au).efT?' · p. '+EA(au).cont:'')+(!x.ok?projTxt3(x,d,t):''):(x.ok?'Feito':'Próxima aula da matéria'))")
rep("<div class=\"ps\">${x.ok?'✓ ':x.and?","<div class=\"ps\">${!x.ok&&!x.and&&!x.mov&&d===t&&x.t==='bl'?'Para hoje · ':''}${x.ok?'✓ ':x.and?")
# 5. semana: texto do replanejamento e déficit
rep("<span class=\"sm mut\">Não deu para estudar algum dia? Toque em Replanejar: o que ficou para trás vem para hoje, na ordem do ciclo, e o resto da semana se ajusta. O que você já fez continua marcado.</span>",
    "<span class=\"sm mut\">A FALCO replaneja sozinha quando um dia passa sem o previsto ou quando você muda as horas: o ciclo continua de onde parou, sem empilhar tudo no dia seguinte. O que você já fez continua marcado.</span>${(p.def||[]).length?`<p class=\"sm\" style=\"margin:8px 0 0\"><b>Não coube nesta semana:</b> ${p.def.map(x=>x.t==='rev'?`revisões (~${hfmt(x.min)}), continuam pendentes`:x.t==='sim'?'simulado ('+hfmt(x.min)+')':x.t==='red'?'redação ('+hfmt(x.min)+')':esc(x.t)).join(' · ')}.</p>`:''}")
rep("<li>Faltou um dia: Replanejar. O ciclo continua de onde você parou.</li>","<li>Faltou um dia: a semana se ajusta sozinha. O ciclo continua de onde você parou.</li><li>Blocos futuros mostram uma estimativa do conteúdo, que muda conforme o que você registra.</li>")
# 6. missão alimentada pelo motor
func('msEtapas',"""/* etapas aplicáveis ao bloco: vêm do motor (recom3), na ordem de prioridade documentada */
function msEtapas(m){return recom3(m).map((x,i)=>({...x,i,st:'pend',seg:0}))}
""",'function msNova(')
rep("const ETN={rev:'Revisão',pdf:'Estudo do PDF',","const ETN={lac:'Lacuna do PDF',rev:'Revisão',pdf:'Estudo do PDF',")
rep(" if(x.t==='pdf')return e.efT?"," if(x.t==='lac')return`Páginas ${x.de}–${x.ate}, antes da página atual`;\n if(x.t==='pdf')return e.efT?")
rep(" if(['pdf','rev'].includes(x.t)&&a.gran)"," if(['pdf','rev','lac'].includes(x.t)&&a.gran)")
rep("if(x.t==='q')return msFin(x)==='diag'?'Diagnóstico: questões antes da teoria (não marca a aula como estudada)':'Fixação do que você estudou'+(cadOutras(a).length?' · caderno compartilhado':'');",
    "if(x.t==='q')return msFin(x)==='diag'?'Diagnóstico: questões antes da teoria (não marca a aula como estudada)':'Fixação do que você estudou'+(cadOutras(a).length?' · caderno compartilhado':'')+(!e.tc&&TEC[a.gran]&&TEC[a.gran][1]!=='A'?' · o caderno pode ter questões de páginas que você ainda não estudou':'');")
rep(" if(x.t==='pdf')return`<h2>Estudo do PDF · ${esc(a.nome)}</h2>"," if(x.t==='pdf'||x.t==='lac')return`<h2>${x.t==='lac'?'Lacuna do PDF':'Estudo do PDF'} · ${esc(a.nome)}</h2>")
rep("<input id=\"g-pi\" type=\"number\" min=\"1\" inputmode=\"numeric\" value=\"${e.cont||1}\">","<input id=\"g-pi\" type=\"number\" min=\"1\" inputmode=\"numeric\" value=\"${x.de||e.cont||1}\">")
rep(" if(x.t==='pdf'){const mt=val('g-mt')||'pdf';const pf=num('g-pf'),pi=num('g-pi')||e.cont||1;"," if(x.t==='pdf'||x.t==='lac'){const mt=val('g-mt')||'pdf';const pf=num('g-pf'),pi=num('g-pi')||x.de||e.cont||1;")
# cartão antes de iniciar: motivo curto e seção secundária
rep("""<div class="row" style="gap:12px"><button class="pri" data-a="ms-ini">Iniciar missão</button>""","""${E[0]?`<p class="sm" style="margin:8px 0 0">${esc(E[0].why)}</p>`:''}${decide3(b,pa,E)}
  <div class="row" style="gap:12px"><button class="pri" data-a="ms-ini">Iniciar missão</button>""")
# transição dentro do bloco quando a aula termina
rep("modal(msForm(x),async()=>{const s=await msGrava(x,M);if(!s)return false;x.st='ok';M.at=null;M.on=false;msSalva();EAC.clear();",
    "modal(msForm(x),async()=>{const s=await msGrava(x,M);if(!s)return false;x.st='ok';M.at=null;M.on=false;msSalva();EAC.clear();msTransicao3(x,M);")
rep("function msEncerra(){","""/* aula concluída dentro do bloco: com tempo útil restante, sugere fixação, lei e a próxima aula (opcionais);
   com pouco tempo, não sugere conteúdo novo. Não avança o ciclo e não conclui nada sozinho. */
function msTransicao3(x,M){if(!['pdf','lac'].includes(x.t))return;const a=S.assuntos.get(x.aid),e=EA(a);if(!e||!e.tc)return;const P=P3(),rest=Math.max(0,M.h*60-parcBloco());
 if(rest<P.minUtil){M.pouco=1;msSalva();return}
 const tem=(t,aid)=>M.et.some(y=>y.t===t&&y.aid===aid&&y.st==='pend');const ad=y=>M.et.push({...y,i:M.et.length,st:'pend',seg:0});
 if(CONC3.caderno(a)&&!tem('q',a.id))ad({t:'q',aid:a.id,why:'Aula concluída: fixe com questões.'});
 if(leiConf(a)&&e.lei.lidas<e.lei.tot&&!tem('lei',a.id))ad({t:'lei',aid:a.id,why:'Aula concluída: leia os dispositivos confirmados.'});
 const nx=proxAula(M.m);if(nx&&nx.id!==a.id&&!tem('pdf',nx.id))ad({t:'pdf',aid:nx.id,why:'Sobrou tempo no bloco: pode iniciar a próxima aula.'});
 msSalva()}
/* seção secundária "Como a FALCO decidiu": critérios internos, sem ocupar a tela principal */
function decide3(b,pa,E){const P=P3(),r=b&&ritmo3('pdf',b.m),e=pa&&EA(pa);
 const est=r&&e&&e.efT&&!e.tc?`Estimativa para este bloco: cerca de ${Math.max(1,Math.round(Math.min(Math.max(0,e.efT-e.lidas),r.v*Math.max(0,b.h*60-parcBloco()))))} páginas (ritmo de ${Math.round(r.v*60)} p/h ${r.por==='materia'?'nesta matéria':'no geral'}, ${r.n} sessões).`:'Ritmo de leitura ainda sem dados suficientes: o bloco vale pelo tempo, não por um número de páginas.';
 return`<details class="xs mut" style="margin:6px 0 10px"><summary>Como a FALCO decidiu</summary><ul class="steps" style="margin:6px 0 0">${E.map(x=>`<li><b>${ETN[x.t]}</b>${S.assuntos.get(x.aid)&&x.aid!==pa?.id?' · '+esc(S.assuntos.get(x.aid).nome):''}: ${esc(x.why||'')}</li>`).join('')}<li>${esc(est)}</li>${pa?`<li>Desempenho da aula: ${esc(domTxt(pa))}</li>`:''}${parcBloco()?`<li>Já feito neste bloco: ${hfmt(parcBloco())} de ${String(b.h).replace('.',',')} h.</li>`:''}</ul></details>`}
function msEncerra(){""")
rep("<p class=\"xs mut\">Tempo registrado neste bloco:","${M.pouco?'<p class=\"xs mut\">A aula foi concluída e sobrou pouco tempo: não vale começar conteúdo novo agora.</p>':''}<p class=\"xs mut\">Tempo registrado neste bloco:")
# 7. desempenho na aula (independente da cobertura e da fixação)
rep(" <h3 style=\"margin-top:14px\">Sessões desta aula"," <h3 style=\"margin-top:14px\">Desempenho</h3><p class=\"sm\">${esc(domTxt(a))}</p>${(()=>{const pv=prev3(a);return pv?`<p class=\"xs mut\">Diagnóstico: ${pv.p}% em ${pv.q} questões (${pv.dias} dia(s)) · ${pv.st==='valid'?'conhecimento prévio validado em '+br(pv.em)+': a FALCO recomenda leitura objetiva e recuperação ativa; não conta como página lida nem gera revisão':'insuficiente para validar conhecimento prévio'}.</p>`:''})()}\n <h3 style=\"margin-top:14px\">Sessões desta aula")
# 8. uma régua só de desempenho (antes 60/70/85 aqui e 60/80 pedido)
func('decisao',"""function decisao(p){if(p==null)return'—';const P=P3();if(p<P.crit)return'Desempenho crítico nesta sessão: voltar à teoria e refazer as erradas';if(p<P.bom)return'Em desenvolvimento: mais questões e revisar o caderno de erros';return'Bom resultado nesta sessão: seguir em frente'}
""",'function semana(')
# 9. painel: seção secundária com sinais do motor
rep(" ${avancoCard(av)}\n </div>`};"," ${painel3()}\n ${avancoCard(av)}\n </div>`};")
rep("function msEncerra(){","""function painel3(){if(!ciclo().length)return'';const sc=semContato3(),v=viab3(),r=ritmo3('pdf'),rq=ritmo3('q'),d=(plano().def||[]);const L=[];
 L.push(r?`Ritmo de leitura: ~${Math.round(r.v*60)} páginas/h (${r.n} sessões válidas${r.desc?`, ${r.desc} atípica(s) desconsiderada(s)`:''}). É estimativa, não meta.`:'Ritmo de leitura: ainda sem dados suficientes (precisa de 3 sessões de páginas novas).');
 if(rq)L.push(`Ritmo de questões: ~${(1/rq.v).toFixed(1).replace('.',',')} min por questão, com correção.`);
 if(d.length)L.push('Não coube nesta semana: '+d.map(x=>x.t==='rev'?'revisões (~'+hfmt(x.min)+')':x.t==='sim'?'simulado':'redação').join(', ')+'.');
 if(sc.longe.length)L.push('Sem contato há mais de '+P3().semContato+' dias: '+sc.longe.map(x=>esc(x.m)).join(', ')+'.');
 if(sc.fora.length)L.push('Fora do ciclo atual: '+sc.fora.map(esc).join(', ')+'.');
 if(v)L.push(v.sem?`Prova em ${v.dias} dias: ainda sem ritmo suficiente para estimar a viabilidade.`:`Prova em ${v.dias} dias: a teoria restante do ciclo (~${v.pg} p.) precisa de ~${hfmt(v.need)} de leitura; a disponibilidade no período é de ~${hfmt(v.cap)}${v.ok?'.':'. Atenção: pode não caber junto com questões e revisões.'}`);
 return`<details class="card c12"><summary class="sm"><b>Como a FALCO está decidindo</b> <span class="mut">(critérios internos)</span></summary><ul class="steps sm" style="margin-top:8px">${L.map(x=>`<li>${x}</li>`).join('')}</ul></details>`}
function msEncerra(){""")
open(sys.argv[2],'w').write(s);print('ok',len(s))
