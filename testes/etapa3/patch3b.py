import sys
# Etapa 3, ajustes da auditoria externa: aplicado sobre a saída do patch3.py. Só troca o que a auditoria pediu.
s=open(sys.argv[1]).read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:120])
    s=s.replace(old,new)
def func(name,new,end_marker):
    global s
    i=s.index('function '+name+'(');j=s.index(end_marker,i)
    s=s[:i]+new+s[j:]

# 1. bloco atual com a duração ajustada e congelada no início do bloco (ajuste moderado do ciclo)
rep("function blocoAtual(){const c=ciclo();","function blocoAtual(){const b=blocoAtual0();if(!b)return b;const h=hAtual3();return h!=null&&h!==b.h?{...b,h0:b.h,h}:b}\nfunction blocoAtual0(){const c=ciclo();")

# 2. gerador: ciclo ajustado, bloco atual congelado, saldo semanal, antiestagnação e TAF
func('gerar',"""/* etapa 3: o gerador é o núcleo planR. Orçamento real: capacidade do dia, saldo da semana (descontado o que já foi
   feito), revisão só quando vence, eventos só se couberem, ciclo ajustado com limites e bloco atual congelado. */
function gerar(ini,from,st,usado={},comRev={}){const R=revNecessidade3(),prev=st.usadas!==undefined,t=today();
 const semRest=st.semRest!=null?st.semRest:semRest3(ini,from)-Object.entries(usado).filter(([d])=>d>=from).reduce((s,[,v])=>s+v,0);
 const hA=st.hAtual!==undefined?st.hAtual:(!prev&&(st.pos||0)===((cfg()||{}).pos||0)?hAtual3():null);
 return planR({ini,from,cap:capDias3(),usado,semRest,ev:eventos(ini),semEventos:st.semEventos,ciclo:cicloAj3(),pos:st.pos||0,parcial:st.parcial||0,hAtual:hA,
  rev:dt=>comRev[dt]?0:R.rev(dt),revAtras:R.revAtras,pend:st.pend||[],semAvanco:from===t?semAvanco3():0,taf:taf3()},P3(),uid)}
""",'/* Plano da semana.')
rep("const g=gerar(ini,today(),{pos:c.pos||0,parcial:parcBloco()});","const g=gerar(ini,today(),{pos:c.pos||0,parcial:parcBloco()},{[today()]:minHoje3()});")

# 3. replanejamento: orçamento real de hoje = realizado + saldo executável das atividades mantidas (sem contar duas vezes)
func('replanejar',"""function replanejar(auto){const p=plano(),t=today(),it={},usado={},comRev={},pend=[],M=missao();
 const keep=x=>x.ok||x.and||(M&&M.d===t&&M.it===x.id);const ev=x=>({t:x.t,min:x.min,...(x.tema?{tema:x.tema}:{})});
 const c=ciclo(),pos=c.length?(cfg().pos||0)%c.length:0;let par=parcBloco();
 const capT=capDias3()[(pd(t).getDay()+6)%7],real=minHoje3();
 Object.keys(p.itens).sort().forEach(d=>{const L=p.itens[d];
  if(d<t){it[d]=L.map(x=>{if(keep(x)||x.mov)return x;if(x.t==='sim'||x.t==='red')pend.push(ev(x));return{...x,mov:1}})}
  else if(d>t){const k=L.filter(keep);it[d]=k;usado[d]=k.reduce((a,x)=>a+x.min,0);if(k.some(x=>x.t==='rev'))comRev[d]=1}
  else{/* hoje: o tempo já realizado conta uma vez (sessões do dia, de qualquer atividade); cada atividade mantida
       entra só com o saldo que ainda cabe no dia. A missão continua a mesma; só o saldo executável diminui. */
   let livre=Math.max(0,capT-real);const k=[];
   L.filter(keep).forEach(x=>{if(x.t==='rev')comRev[d]=1;if(x.ok){k.push(x);return}const f=feitoItem3(x),sal=Math.max(0,x.min-f),u=Math.min(sal,livre);livre-=u;
    k.push(u<sal?{...x,min:Math.round(f+u),min0:x.min0||x.min}:x);if(x.t==='bl'&&x.bi===pos)par+=u});
   it[d]=k;usado[d]=Math.max(real,capT-livre);
   L.filter(x=>!keep(x)&&(x.t==='sim'||x.t==='red')).forEach(x=>pend.push(ev(x)))}});
 if(usado[t]==null)usado[t]=real;
 const semRest=semRest3(p.ini,t)-Object.values(usado).reduce((a,v)=>a+v,0);
 const g=gerar(p.ini,t,{pos:cfg().pos||0,parcial:par,semEventos:true,pend,semRest,hAtual:hAtual3()},usado,comRev);
 Object.entries(g.itens).forEach(([d,L])=>{it[d]=[...(it[d]||[]),...L]});
 const limpo={};Object.entries(it).forEach(([d,L])=>limpo[d]=L.map(({st,ref,and,...x})=>x));
 patchCfg({plano:{ini:p.ini,itens:limpo,ger:p.ger||t,rep:t,cap:capSig3(),def:g.def||[]}});
 if(!auto)toast('Semana replanejada a partir de hoje.')}
""",'function marcarPlano(')

# 4. semana: treino parcial, TAF e incompatibilidades
rep("const tit=x.t==='rev'?'Revisão':x.t==='sim'?'Simulado':x.t==='red'?'Redação':x.m;","const tit=x.t==='rev'?'Revisão':x.t==='sim'?'Simulado':x.t==='red'?'Redação':x.t==='simp'?'Treino parcial de questões':x.t==='taf'?'TAF':x.m;")
rep("const sub=x.t==='rev'?","const sub=x.orig!=null&&(x.t==='sim'||x.t==='red')?'Remanejado de '+['segunda','terça','quarta','quinta','sexta','sábado','domingo'][x.orig]+', que não tinha tempo livre suficiente':x.t==='simp'?'O simulado integral não cabe em nenhum dia desta semana: treino parcial (não conta como simulado)':x.t==='taf'?(x.sep?'Treino físico, fora das horas de estudo':'Treino físico, dentro das horas de estudo'):x.t==='rev'?")
rep("if(x.t==='red'){REDT=x.tema||temaLivre()[0];A['red-open'](null,{item:x.id})}else if(x.t==='sim'){A['sim-open'](null,{item:x.id})}else{setOk(x.id,1);toast('Revisão marcada como feita.')}},",
    "if(x.t==='red'){REDT=x.tema||temaLivre()[0];A['red-open'](null,{item:x.id})}else if(x.t==='sim'){A['sim-open'](null,{item:x.id})}else{setOk(x.id,1);toast(x.t==='taf'?'TAF marcado como feito.':x.t==='simp'?'Treino parcial marcado como feito (não conta como simulado).':'Revisão marcada como feita.')}},")
rep("${p.def.map(x=>x.t==='rev'?`revisões (~${hfmt(x.min)}), continuam pendentes`:x.t==='sim'?'simulado ('+hfmt(x.min)+')':x.t==='red'?'redação ('+hfmt(x.min)+')':esc(x.t)).join(' · ')}.</p>`:''}",
    "${p.def.map(x=>x.t==='rev'?`revisões (~${hfmt(x.min)}), continuam pendentes`:x.t==='sim'?'simulado ('+hfmt(x.min)+')':x.t==='red'?'redação ('+hfmt(x.min)+')':esc(x.t)).join(' · ')}.</p>${p.def.some(x=>x.inc)?`<p class=\"xs mut\" style=\"margin:4px 0 0\">${p.def.filter(x=>x.inc).map(x=>`${x.t==='sim'?'O simulado':'A redação'} (${hfmt(x.min)}) não cabe em nenhum dia com a disponibilidade atual. Para fazer inteiro, aumente um dia para pelo menos ${hfmt(x.min)} em Ajustes${x.t==='sim'?'; enquanto isso, a FALCO sugere um treino parcial de questões, que não conta como simulado':''}.`).join(' ')}</p>`:''}`:''}")

# 5. ajustes: horas em qualquer fração (10, 15, 20 min) e TAF opcional com orçamento próprio
rep("""<label>${n}<input id="c-d${i}" type="number" min="0" max="16" step="0.5" value="${diasMin()[i]/60}"></label>`).join('')}</div>""",
    """<label>${n}<input id="c-d${i}" type="number" min="0" max="16" step="any" value="${Math.round(diasMin()[i]/60*100)/100}"></label>`).join('')}</div>
 <details style="margin:8px 0 0"><summary class="sm">TAF (opcional)</summary><div class="f" style="margin-top:8px"><label>Minutos de TAF por semana<input id="c-taf" type="number" min="0" step="5" value="${esc((c.taf&&c.taf.min)||'')}"></label><label class="chk"><input id="c-tafc" type="checkbox" ${c.taf&&c.taf.comp?'checked':''}> Conta dentro das horas de estudo</label></div><p class="xs mut">Sem preencher, nada muda. Preenchido, o TAF entra na semana (segunda, quarta e sexta) com orçamento próprio.</p></details>""")
rep("const dh=DIAS.map((_,i)=>Math.max(0,num('c-d'+i)??0));","const dh=DIAS.map((_,i)=>Math.max(0,Math.round((num('c-d'+i)??0)*1000)/1000));const tm=Math.max(0,num('c-taf')||0),tf=tm?{min:tm,comp:!!$('#c-tafc')?.checked}:null;")
rep("prova:val('c-p')||null,ciclo:cic,pos:Math.min(c.pos||0,Math.max(0,cic.length-1))};","prova:val('c-p')||null,ciclo:cic,pos:Math.min(c.pos||0,Math.max(0,cic.length-1)),...((tf||c.taf)?{taf:tf}:{})};")
rep("prova:c.prova||null,pos:c.pos||0};","prova:c.prova||null,pos:c.pos||0,taf:c.taf||null};")

# 6. missão: tempo estimado e papel de cada etapa; o que não cabe aparece como "se sobrar tempo"
rep("<div><b>${ETN[x.t]}</b>${au&&au.id!==M2.aid?' · '+esc(au.nome):''}","<div><b>${ETN[x.t]}</b>${au&&au.id!==M2.aid?' · '+esc(au.nome):''}${x.est&&x.st==='pend'?` <span class=\"xs mut\">~${x.est>=60?hfmt(x.est):x.est+' min'}</span>`:''}${x.papel==='opcional'&&x.st==='pend'?' <span class=\"pill\">se sobrar tempo</span>':''}")
rep("<span>${E.length?E.map(x=>ETN[x.t]).join(' · '):'Sem atividade sugerida'}</span>","<span>${E.length?E.filter(x=>x.papel!=='opcional').map(x=>ETN[x.t]).join(' · ')||ETN[E[0].t]:'Sem atividade sugerida'}</span>")
func('msTransicao3',"""function msTransicao3(x,M){if(!['pdf','lac'].includes(x.t))return;const a=S.assuntos.get(x.aid),e=EA(a);if(!e||!e.tc)return;const P=P3();
 const it=M.it&&itemPlano(M.it);const rest=it?Math.max(0,it.x.min-feitoItem3(it.x)):Math.max(0,M.h*60-parcBloco());
 if(rest<P.minUtil){M.pouco=1;msSalva();return}
 const tem=(t,aid)=>M.et.some(y=>y.t===t&&y.aid===aid&&y.st==='pend');const ad=y=>M.et.push({...y,i:M.et.length,st:'pend',seg:0});
 recom3(M.m,rest).forEach(y=>{if(y.t==='rev'||tem(y.t,y.aid))return;if(y.t==='pdf'&&y.aid===a.id)return;if(['q','lei','pdf','fixp'].includes(y.t))ad(y)});
 msSalva()}
""",'/* seção secundária')
rep("""const est=r&&e&&e.efT&&!e.tc?`Estimativa para este bloco: cerca de ${Math.max(1,Math.round(Math.min(Math.max(0,e.efT-e.lidas),r.v*Math.max(0,b.h*60-parcBloco()))))} páginas""",
    """const dsp=E[0]&&E[0].disp!=null?E[0].disp:Math.max(0,b.h*60-parcBloco());const est=r&&e&&e.efT&&!e.tc?`Tempo disponível agora: ${hfmt(dsp)}. Estimativa: cerca de ${Math.max(1,Math.round(Math.min(Math.max(0,e.efT-e.lidas),r.v*dsp)))} páginas""")
rep("${E.map(x=>`<li><b>${ETN[x.t]}</b>${S.assuntos.get(x.aid)&&x.aid!==pa?.id?' · '+esc(S.assuntos.get(x.aid).nome):''}: ${esc(x.why||'')}</li>`).join('')}",
    "${E.map(x=>`<li><b>${ETN[x.t]}</b>${S.assuntos.get(x.aid)&&x.aid!==pa?.id?' · '+esc(S.assuntos.get(x.aid).nome):''} (${x.papel||'principal'}${x.est?', ~'+x.est+' min':''}${x.cabe===false?', não cabe no tempo de hoje':''}): ${esc(x.why||'')}</li>`).join('')}")

# 7. painel: seção secundária com o ajuste do ciclo, matérias nunca estudadas, dificuldades e viabilidade parcial
func('painel3',"""function painel3(){if(!ciclo().length)return'';const P=P3(),sc=semContato3(),v=viab3(),r=ritmo3('pdf'),rq=ritmo3('q'),rl=ritmo3('lei'),d=(plano().def||[]);const L=[];
 L.push(r?`Ritmo de leitura: ~${Math.round(r.v*60)} páginas/h (${r.n} sessões válidas${r.desc?`, ${r.desc} inconsistente(s) desconsiderada(s)`:''}${r.lentas?`, ${r.lentas} lenta(s) mantida(s)`:''}). É estimativa para o plano, não avaliação.`:'Ritmo de leitura: ainda sem dados suficientes (precisa de 3 sessões de páginas novas).');
 L.push(rq?`Ritmo de questões: ~${(1/rq.v).toFixed(1).replace('.',',')} min por questão, com correção (${rq.por==='materia'?'por matéria quando há dados':'geral'}).`:`Ritmo de questões: estimativa inicial de ${P.qMin} min por questão.`);
 L.push(rl?`Ritmo de lei seca: ~${Math.round(rl.v)} palavras/min.`:`Lei seca: estimativa conservadora de ${P.leiWpm} palavras/min, pelo tamanho de cada dispositivo.`);
 const aj=ajCiclo3(null),cm=[...new Set(ciclo().map(x=>x.m))],mud=cm.filter(m=>aj[m]&&aj[m].f!==1);
 L.push(mud.length?'Ajuste do ciclo (até ±'+Math.round(P.ajMax*100)+'%, mesmo total de horas): '+mud.map(m=>`${esc(m)} ${aj[m].f>1?'+':''}${Math.round((aj[m].f-1)*100)}%${aj[m].raz.length?' ('+esc(aj[m].raz.join(', '))+')':''}`).join('; ')+'. O ciclo original continua como referência.':'Ciclo sem ajuste: '+esc(((aj[cm[0]]||{}).raz||['distribuição equilibrada'])[0]||'distribuição equilibrada')+'.');
 const F=fila();const conf=F.filter(x=>difNivel3(S.assuntos.get(x.id))==='conf').length;if(F.length)L.push(`Reforço: ${conf} aula(s) com dificuldade confirmada por amostra e ${F.length-conf} com sinal preliminar (menos de ${P.refPct}% em poucas questões).`);
 if(d.length)L.push('Não coube nesta semana: '+d.map(x=>x.t==='rev'?'revisões (~'+hfmt(x.min)+')':(x.t==='sim'?'simulado':'redação')+(x.inc?' (não cabe em nenhum dia)':'')).join(', ')+'.');
 if(sc.longe.length)L.push('Sem contato há mais de '+P.semContato+' dias: '+sc.longe.map(x=>esc(x.m)).join(', ')+'.');
 if(sc.nunca.length)L.push('No ciclo e nunca estudada: '+sc.nunca.map(esc).join(', ')+'.');
 if(sc.fora.length)L.push('Fora do ciclo desta fase (escolha do ciclo, não esquecimento): '+sc.fora.map(esc).join(', ')+'.');
 if(v)L.push(v.sem?`Prova em ${v.dias} dias: ainda sem ritmo suficiente para estimar a cobertura da teoria.`:`Prova em ${v.dias} dias · estimativa parcial, só da teoria: faltam ~${v.pg} p., entre ${hfmt(v.lo)} e ${hfmt(v.hi)} de leitura, para ~${hfmt(v.disp)} que costumam ir para a teoria. ${v.cabe==='sim'?'Tende a caber.':v.cabe==='nao'?'Tende a não caber.':'Incerto.'} Não inclui questões, revisões, lei, simulados, redação e TAF.`);
 return`<details class="card c12"><summary class="sm"><b>Como a FALCO está decidindo</b> <span class="mut">(critérios internos)</span></summary><ul class="steps sm" style="margin-top:8px">${L.map(x=>`<li>${x}</li>`).join('')}</ul></details>`}
""",'function msEncerra(')

# 8. correções finais da auditoria
# 8a. reforço (fila) com a interpretação única das evidências
func('qRef',"function qRef(a){return qRef3(a)}\n",'function fila(')
# 8b. questões sem acertos informados: guarda o registro, marca sa:1 (não vira erro)
rep("q=num('g-q')||0;ac=num('g-ac')||0;if(!q){","q=num('g-q')||0;ac=num('g-ac')||0;var saM=num('g-ac')==null;if(!q){")
rep("const s0={id:sid,v:2,data:d,ts:Date.now(),tipo,m:a.m,assunto:a.nome,aid:a.id,material:mat,min,q,ac,item:null,fx:{},ms:M.id,...(ld?{ld}:{})};",
    "const s0={id:sid,v:2,data:d,ts:Date.now(),tipo,m:a.m,assunto:a.nome,aid:a.id,material:mat,min,q,ac,item:null,fx:{},ms:M.id,...(ld?{ld}:{}),...(q&&typeof saM!=='undefined'&&saM?{sa:1}:{})};")
rep("const ld=tipo==='lei'?ldSel():[];const s=v3({id:sid,v:2,data:d,ts:prev?.ts||Date.now(),tipo,m,assunto:a?.nome||'',aid:a?.id||null,material:mat,min,q,ac,item:it?.id||null,fx,...(ld.length?{ld}:{})},c);",
    "const ld=tipo==='lei'?ldSel():[];const s=v3({id:sid,v:2,data:d,ts:prev?.ts||Date.now(),tipo,m,assunto:a?.nome||'',aid:a?.id||null,material:mat,min,q,ac,item:it?.id||null,fx,...(ld.length?{ld}:{}),...(q&&num('r-ac')==null?{sa:1}:{})},c);")
rep("let s={...s0,v:2,aid:a?.id||s0.aid||null,data:d,min,q,ac,material:mat,ed:Date.now()};",
    "let s={...s0,v:2,aid:a?.id||s0.aid||null,data:d,min,q,ac,material:mat,ed:Date.now()};if(q&&num('r-ac')==null)s.sa=1;else delete s.sa;")
# 8c. revisão parcial na missão: conclui só as revisões que cabem no tempo da etapa; as outras continuam pendentes
rep("return revModal(a,g.rs,{id:M.id,min:msMin(x)},","let rs=g.rs;if(x.parc){const o=[];for(const r of g.rs){if(o.length&&revMinRs3(a,[...o,r])>x.est)break;o.push(r)}rs=o}\n  return revModal(a,rs,{id:M.id,min:msMin(x)},")
# 8d. TAF dentro das horas de estudo, marcado como feito: consome o tempo de hoje uma vez
rep("L.filter(keep).forEach(x=>{if(x.t==='rev')comRev[d]=1;if(x.ok){k.push(x);return}",
    "L.filter(keep).forEach(x=>{if(x.t==='rev')comRev[d]=1;if(x.ok){if(x.t==='taf'&&!x.sep)livre=Math.max(0,livre-x.min);k.push(x);return}")
# 8e. recálculo automático do saldo de hoje quando o que falta no plano passa do que ainda cabe no dia
#     (estudo extra, edição, exclusão, revisão a mais). Uma vez por situação (assinatura), sem laço.
rep("const capMud=!!S.cfg.plano.cap&&S.cfg.plano.cap!==capSig3();if(!perdeu&&!capMud)return;",
    """const capMud=!!S.cfg.plano.cap&&S.cfg.plano.cap!==capSig3();
 const capT=capDias3()[(pd(t).getDay()+6)%7],real=minHoje3(),Lh=(p.itens[t]||[]).filter(x=>!x.ok&&!x.mov&&!x.sep);
 const sal=Lh.reduce((s,x)=>s+Math.max(0,x.min-feitoItem3(x)),0),sig=t+'|'+real+'|'+sal+'|'+capT;
 const exc=sal>Math.max(0,capT-real)+4&&AR3S!==sig;if(exc)AR3S=sig;
 if(!perdeu&&!capMud&&!exc)return;""")
rep("let AR3=0;","let AR3=0,AR3S='';")
# 8f. missão: quantidade estimada de questões e avanço real no conteúdo ao encerrar
rep("${x.papel==='opcional'&&x.st==='pend'?","${x.nq&&x.st==='pend'?` <span class=\\\"xs mut\\\">~${x.nq} questões${x.nqRef?' (referência inicial)':''}</span>`:''}${x.papel==='opcional'&&x.st==='pend'?")
rep("<p class=\"xs mut\">Tempo registrado neste bloco: ${hfmt(parcBloco())} de ${String(M.h).replace('.',',')} h.</p>",
    "<p class=\"xs mut\">Tempo registrado neste bloco: ${hfmt(parcBloco())} de ${String(M.h).replace('.',',')} h. Avanço real no conteúdo nesta missão: ${msAvanco3(M)}.</p>")
# 8g. instruções antigas com tempos fixos e ferramentas fora da metodologia: substituídas pela orientação da missão
rep("""<div class="card"><h3>Regras do ciclo</h3><ol class="steps"><li>Siga a ordem, sem dia fixo. Faltou um dia? Continue de onde parou.</li><li>Blocos de 1 a 2 horas, nunca dois seguidos da mesma área.</li><li>Antes do bloco: revisões do dia e flashcards.</li><li>Só aumente a carga após 3 semanas cumprindo 90% da meta.</li></ol></div>
 <div class="card"><h3>Protocolo do bloco</h3><ol class="steps"><li>2 min: escreva o que já sabe.</li><li>45–60 min: PDF, grifo mínimo, explique em voz alta.</li><li>10 min: lei seca dos artigos citados.</li><li>40 min: 15–30 questões da banca.</li><li>10 min: caderno de erros.</li><li>8 min: flashcards.</li></ol></div></div></div>`};""",
"""<div class="card"><h3>Como usar o ciclo</h3><ol class="steps"><li>A missão do dia é a sua orientação: ela já divide o tempo entre teoria, questões, lei e revisões conforme a sua disponibilidade.</li><li>Siga a ordem do ciclo, sem dia fixo. Faltou um dia? A FALCO continua de onde parou.</li><li>Na missão: abra o PDF, as questões ou a lei pelo link da etapa, estude e registre o que fez de verdade (páginas, questões e acertos, dispositivos lidos).</li><li>Não precisa controlar o tempo de cada etapa: a FALCO ajusta as próximas pelo que você registrou.</li></ol></div></div></div>`};""")
# 8h. a aula do bloco no plano é a da teoria do bloco (a fixação da aula concluída que vem antes não muda a aula indicada)
rep("const q=PROJ[x.id],id=q&&q[0]&&q[0].aid;","const q=PROJ[x.id],q0=q&&(q.find(s=>s.t==='teo')||q[0]),id=q0&&q0.aid;")
# 8i. ao concluir a aula no meio da missão, o reforço confirmado também pode entrar nas etapas seguintes
rep("if(['q','lei','pdf','fixp'].includes(y.t))ad(y)})","if(['q','lei','pdf','fixp','ref'].includes(y.t))ad(y)})")
open(sys.argv[2],'w').write(s);print('ok',len(s))
