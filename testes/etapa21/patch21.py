import re,sys
P='/tmp/e21/p/'
s=open(sys.argv[1]).read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old);assert n==cnt,(n,old[:140]);s=s.replace(old,new)
# módulos novos depois do módulo de progresso
L=s.split('\n');i=[k for k,l in enumerate(L) if l.startswith('function pgBar(e){')];assert len(i)==1
L.insert(i[0]+1,open('/tmp/e21/lei-map.js').read()+open(P+'lei21.js').read()+open(P+'rev21.js').read()+open(P+'missao21.js').read());s='\n'.join(L)
rep("let EAC=new Map();","let EAC=new Map();{const _c=EAC.clear.bind(EAC);EAC.clear=()=>{LDC=null;_c()}}")
rep("function recalc(){EAC.clear();","function recalc(){EAC.clear();LDC=null;")
# painel: missão guiada
i=s.index("  ${b?`<div class=\"lab\">${esc(FASES[cfg().fase??1])}");j=s.index(":'<p>Monte seu ciclo em Ajustes.</p>'}",i)+len(":'<p>Monte seu ciclo em Ajustes.</p>'}")
s=s[:i]+"  ${missaoCard(b)}"+s[j:]
rep("rv.slice(0,4).map(revItem).join('')","revGrupos().slice(0,4).map(grpItem).join('')")
rep("${rv.length>4?`<p class=\"sm\" style=\"margin-top:10px\"><a href=\"#revisao-hoje\">Ver as ${rv.length} revisões</a></p>`:''}","${revGrupos().length>4?`<p class=\"sm\" style=\"margin-top:10px\"><a href=\"#revisao-hoje\">Ver todas as revisões</a></p>`:''}")
# revisões de hoje: uma atividade por aula
rep("${rv.length?`<ul class=\"list\">${rv.map(revItem).join('')}</ul>`:'<div class=\"empty\">Nenhuma revisão vencendo hoje.</div>'}","${rv.length?`<ul class=\"list\">${revGrupos().map(grpItem).join('')}</ul><p class=\"xs mut\">Cada aula aparece uma vez: as revisões que vencem perto umas das outras são feitas juntas, cada uma com o seu trecho.</p>`:'<div class=\"empty\">Nenhuma revisão vencendo hoje.</div>'}")
rep("<li><b>R1</b> (1 dia): escreva de memória e confira. 10 min por hora estudada.</li>","<li>Cada trecho estudado tem as suas revisões, contadas da data em que foi estudado.</li><li><b>R1</b> (1 dia): escreva de memória e confira. 10 min por hora estudada.</li>")
# fecha o leitor largo
rep("$('#dlg').addEventListener('close',()=>render());","$('#dlg').addEventListener('close',()=>{$('#dlg').classList.remove('wide');render()});")
# plano: só reserva revisão quando há o que revisar (não para quem ainda não estudou nada)
rep("function gerar(ini,from,st,usado={},comRev={}){const c=ciclo(),cap=diasMin(),ev=eventos(ini),itens={};","function gerar(ini,from,st,usado={},comRev={}){const c=ciclo(),cap=diasMin(),ev=eventos(ini),itens={};const rvDue=precisaRev();")
rep("  if(cap[d]>0&&!comRev[dt]){L.push({id:uid(),t:'rev',min:30});left-=30}","  if(cap[d]>0&&!comRev[dt]&&rvDue(dt)){L.push({id:uid(),t:'rev',min:30});left-=30}")
rep("function plano(){","/* proteção mínima (a carga de revisões é da etapa 4): reserva 30 min no dia só se houver revisão vencendo até\n   aquele dia ou teoria estudada nos últimos 30 dias (que vai gerar revisões na semana) */\nfunction precisaRev(){let min=null,rec=false;const lim=add(today(),-30);S.assuntos.forEach(a=>{const e=EA(a);revsDe(a).forEach(r=>{if(!r.done&&!r.susp&&(!min||r.due<min))min=r.due});if(e.teo.some(s=>s.data>=lim))rec=true});return dt=>rec||(min&&min<=dt)}\nfunction plano(){")
rep("const sub=x.t==='rev'?'Revisões do dia e caderno de erros':","const sub=x.t==='rev'?(d===t&&!x.ok&&!revGrupos(d).length?'Nenhuma revisão vencida: use o tempo no bloco do ciclo':'Revisões do dia e caderno de erros'):")
# item do plano de hoje, da matéria do bloco atual: abre a missão
rep("PI={...x,d};return A['reg-open']()}","if(d===today()&&blocoAtual()&&x.m===blocoAtual().m){if(!missao())msNova();location.hash='painel';render();return}PI={...x,d};return A['reg-open']()}")
# pdfBox: lei seca
rep("${tlink(a.gran,'Questões no TEC')}</div>${tnota(a.gran)}","${tlink(a.gran,'Questões no TEC')}${leiUsavel(a)?`<a href=\"#\" data-a=\"lei-ler\" data-id=\"${esc(a.id)}\">Lei seca</a>`:''}</div>${tnota(a.gran)}")
# edital: lei e estados
rep("${TEC[a.gran]&&TEC[a.gran][1]==='S'?' · <span class=\"mut\">sem caderno</span>':''}","${TEC[a.gran]&&TEC[a.gran][1]==='S'?' · <span class=\"mut\">sem caderno</span>':''}${leiUsavel(a)?` · <a href=\"#\" data-a=\"lei-ler\" data-id=\"${esc(a.id)}\">lei${leiConf(a)?'':' (consulta)'}</a>${leiConf(a)&&e.lei.lidas?` <span class=\"mut\">${e.lei.lidas}/${e.lei.tot}</span>`:''}`:''}")
# avanço: lei seca em coluna própria
rep("<th class=\"n\">Revisões feitas</th>","<th class=\"n\">Lei seca</th><th class=\"n\">Revisões feitas</th>")
rep("<td class=\"n\">${o.rv}</td>","<td class=\"n\">${o.lT?o.lL+'/'+o.lT:'<span class=\"mut\">—</span>'}</td><td class=\"n\">${o.rv}</td>")
rep("o.rv+=revsDe(a).filter(r=>r.done).length});","o.rv+=revsDe(a).filter(r=>r.done).length;const L=leiDe(a);if(L&&leiConf(a))L.k.forEach(k=>{(o.lk=o.lk||new Set()).add(k)})});\n Object.values(by).forEach(o=>{const k=[...(o.lk||[])];o.lT=k.length;o.lL=k.filter(x=>leiLidas().has(x)).length});")
rep("Retenção: acerto nas questões feitas em revisões.","Lei seca: dispositivos lidos das aulas da matéria (cada um conta uma vez, mesmo se servir a várias aulas). Retenção: acerto nas questões feitas em revisões.")
# detalhes da aula: lei seca e revisões suspensas
rep(" <h3 style=\"margin-top:14px\">Sessões desta aula <span class=\"n\">${ss.length}</span></h3>"," ${leiDe(a)?`<h3 style=\"margin-top:14px\">Lei seca</h3><p class=\"sm\">${esc(LEIS[leiSit(a)])}${leiSit(a)==='prov'?' (consulta complementar: abrangência ainda não conferida no PDF)':''}${leiUsavel(a)?` · ${esc(leiResumo(a))}${leiConf(a)?` · lidos: ${e.lei.lidas} de ${e.lei.tot}`:''} · <a href=\"#\" data-a=\"lei-ler\" data-id=\"${esc(a.id)}\">abrir a lei seca</a>`:''}</p><p class=\"xs mut\">${esc(leiDe(a).o)}</p>`:''}\n <h3 style=\"margin-top:14px\">Sessões desta aula <span class=\"n\">${ss.length}</span></h3>")
rep("${r.done?'feita em '+br(r.done):'prevista para '+br(r.due)}","${r.done?'feita em '+br(r.done):r.susp?'suspensa até você confirmar o progresso antigo':'prevista para '+br(r.due)}")
rep("${s.pg?' · '+pgTxt([s.pg]):''}${s.tc?' · <b>concluiu a teoria</b>':''}","${s.pg?' · '+pgTxt([s.pg]):''}${s.ld?' · '+s.ld.length+' dispositivo(s) de lei':''}${s.ms?' · missão':''}${s.tc?' · <b>concluiu a teoria</b>':''}")
# registro livre: lei seca por dispositivo; lei não é teoria; o ciclo só avança pelo bloco atual
rep("function regForm(it,s){const b=it?{m:it.m}:blocoAtual(),m0=s?s.m:b?.m;","function regForm(it,s,pre){const b=it?{m:it.m}:pre?{m:pre.m}:blocoAtual(),m0=s?s.m:b?.m;")
rep(":it?((AUL[it.id]&&AUL[it.id].gran&&[...S.assuntos.values()].find(a=>a.gran===AUL[it.id].gran))||proxAula(it.m)):b&&proxAula(b.m);",":it?((AUL[it.id]&&AUL[it.id].gran&&[...S.assuntos.values()].find(a=>a.gran===AUL[it.id].gran))||proxAula(it.m)):pre&&pre.aid?S.assuntos.get(pre.aid):b&&proxAula(b.m);")
rep("return`<h2>${s?'Editar sessão':'Registrar sessão'}</h2><p class=\"sm mut\">${s?'Para trocar a matéria ou a aula, apague a sessão e registre de novo.':'Os minutos vêm do cronômetro. A aula e a página de continuidade já vêm da missão do dia.'}</p>",
    "return`<h2>${s?'Editar sessão':'Registrar outra atividade'}</h2><p class=\"sm mut\">${s?'Para trocar a matéria ou a aula, apague a sessão e registre de novo.':'Para atividades fora da missão do dia. Ela entra no seu histórico. Só conta para o bloco planejado se for a mesma aula da missão; o ciclo só avança se você marcar que concluiu o bloco.'}</p>")
rep("s?s.tipo:'estudo',!!s)}</label>","s?s.tipo:(pre&&pre.tipo)||'estudo',!!s)}</label>")
rep(" <label>Material da teoria"," <div class=\"w\" id=\"r-lei\" hidden></div>\n <label>Material da teoria")
rep("<label class=\"chk w\"><input id=\"r-fim\" type=\"checkbox\" ${it&&it.ult===false?'':'checked'}> Concluí o bloco: avançar o ciclo (a aula continua de onde parei)</label>","<label class=\"chk w\" id=\"r-fiml\"><input id=\"r-fim\" type=\"checkbox\"> Esta atividade é a missão do bloco atual e concluí o bloco: avançar o ciclo (a aula continua de onde parei)</label>")
rep("smt.value=t==='estudo'?(a&&oficial(a)?'pdf':(a?'out':'')):t==='lei'?'out':'';","smt.value=t==='estudo'?(a&&oficial(a)?'pdf':(a?'out':'')):'';")
rep(" $('#r-info').innerHTML=info;"," $('#r-info').innerHTML=info;\n {const rl=$('#r-lei');const show=t==='lei'&&a&&!a.novo&&leiUsavel(a);const k=show?a.id:'';if(rl.dataset.k!==k){rl.innerHTML=show?leiCampos(a,[]):'';rl.dataset.k=k}rl.hidden=!show;if($('#r-fiml')){const v=t==='estudo'&&b&&b.m===m&&a&&!a.novo&&a.id===aulaPlanejada(m);$('#r-fiml').hidden=!v;if(!v)$('#r-fim').checked=false}}")
rep("const s=v3({id:sid,v:2,data:d,ts:prev?.ts||Date.now(),tipo,m,assunto:a?.nome||'',aid:a?.id||null,material:mat,min,q,ac,item:it?.id||null,fx},c);","const ld=tipo==='lei'?ldSel():[];const s=v3({id:sid,v:2,data:d,ts:prev?.ts||Date.now(),tipo,m,assunto:a?.nome||'',aid:a?.id||null,material:mat,min,q,ac,item:it?.id||null,fx,...(ld.length?{ld}:{})},c);")
rep("if(!prev&&tipo==='estudo'&&fim&&b){","if(!prev&&tipo==='estudo'&&fim&&b&&!$('#r-fiml').hidden&&a&&a.id===PA){")
# CSS
rep(".pgb{display:flex;gap:8px;align-items:center;min-width:150px}",""".pgb{display:flex;gap:8px;align-items:center;min-width:150px}
#dlg.wide{width:min(920px,97vw)}.lei-n{margin:14px 0}.lei-h{border-bottom:1px solid var(--line);padding-bottom:6px;margin-bottom:8px}.lei-ctx{font:600 12px var(--bd);letter-spacing:.04em;color:var(--gold);margin:14px 0 6px;text-transform:uppercase}
.lei-a{background:var(--field);border:1px solid var(--line2);border-radius:10px;padding:10px 14px;margin:8px 0;line-height:1.6;font-size:15.5px}.lei-a p{margin:4px 0}.lei-a p.cap{font-weight:500}.lei-a p.nota{font-size:13px;color:#A9B4C4;font-style:italic}.lei-a.rev{opacity:.6}
.lei-lst{display:grid;gap:4px;max-height:42vh;overflow:auto;padding:6px 0}.lei-sel .chk{font-size:14px}
.ms-et{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:8px}.ms-et li{display:flex;justify-content:space-between;gap:12px;align-items:center;background:var(--field);border:1px solid var(--line2);border-radius:12px;padding:10px 12px;flex-wrap:wrap}
.ms-et li.on{border-color:var(--gold-b);box-shadow:0 0 0 1px var(--gold-b) inset}.ms-et li.ok,.ms-et li.skip{opacity:.7}.ms-l{flex:1;min-width:210px}.ms-b{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.clk{font:700 18px var(--bd);color:var(--gold);min-width:64px;text-align:right}""")
# ---------- ajustes pós-relatório 2.1 ----------
# plano: estados "em andamento" (atividade realizada) e "concluído" (conclusão válida do bloco)
rep("function setOk(id,v,ex){","/* bloco em andamento: marca só se ainda não há marca; nunca rebaixa um bloco concluído */\nfunction setAnd(id,ex){const p=plano();if(!p||p.tmp)return;const mk=(cfg()?.planoMarks||{})[id];if(mk&&(mk.ok||mk.and))return;patchCfg({['planoMarks.'+id]:{...(ex||{}),ok:0,and:1,ts:Date.now()}})}\n/* aula planejada para a matéria: a da missão em andamento, ou a próxima aula do edital */\nfunction aulaPlanejada(m){const M=missao();if(M&&M.m===m&&M.aid)return M.aid;return proxAula(m)?.id||null}\n/* conciliação do registro livre: só corresponde ao bloco planejado se for do mesmo dia, da mesma matéria,\n   da MESMA aula da missão e de uma finalidade do bloco (teoria, questões ou lei). O resto é atividade extra. */\nfunction corresp(it,m,d,aid,tipo,PA){if(!['estudo','questoes','lei'].includes(tipo)||!aid||aid!==PA)return null;\n if(it&&it.id&&it.d){const x=itemPlano(it.id);return x&&x.x.t==='bl'&&x.x.m===m&&x.d===d?it.id:null}\n const L=plano()?.itens?.[d]||[];const x=L.find(i=>i.t==='bl'&&!i.ok&&!i.mov&&i.m===m);return x?x.id:null}\nconst minItem=id=>[...S.sessoes.values()].filter(s=>s.item===id&&okSes(s)).reduce((a,s)=>a+(+s.min||0),0);\nfunction setOk(id,v,ex){")
rep("const y={...x,ok:ok?1:0};","const y={...x,ok:ok?1:0};if(!ok&&m.and){const[c2,i2]=(m.ref||'/').split('/');if(!m.ref||S[c2]?.has(i2)||stOf(c2,i2)==='pend')y.and=1}")
rep("const st=x.ok?'ok':x.mov?'mov':(d<t?'atr':'');","const st=x.ok?'ok':x.and?'and':x.mov?'mov':(d<t?'atr':'');")
rep("<div class=\"ps\">${x.ok?'✓ ':''}","<div class=\"ps\">${x.ok?'✓ ':x.and?`Em andamento · ${hfmt(minItem(x.id))} de ${hfmt(x.min)} · `:''}")
rep(".pc.mov{opacity:.45;cursor:default}",".pc.and{border-color:var(--gold-b)}.pc.and .ps{color:var(--gold)}\n.pc.mov{opacity:.45;cursor:default}")
rep("async function salvaSessao(sid,it){const m=val('r-m'),","async function salvaSessao(sid,it){const PA=aulaPlanejada(val('r-m'));const m=val('r-m'),")
rep("if(!prev){if(it&&it.id&&it.d){setOk(it.id,1,ex);s.item=it.id}else if(tipo==='estudo'||tipo==='questoes')s.item=marcarPlano(m,d,ex)}",
    "let XTRA=false;if(!prev){const ci=corresp(it,m,d,a?.id,tipo,PA);if(ci){s.item=ci;setAnd(ci,ex)}else XTRA=true}")
rep("if(p)fx.av={de,len};else","if(p){fx.av={de,len};if(s.item)setOk(s.item,1,ex)}else")
rep("toast((p==null?'Sessão salva.'","toast((XTRA&&!prev?'Atividade extra salva no histórico (não conta para o bloco planejado). ':'')+(p==null?'Sessão salva.'")
rep("if(t==='estudo'&&fim&&b&&b.m!==m)h.push(`O ciclo não vai avançar: o bloco atual é ${b.m}. Para pular o bloco, use Estudo › Ciclo.`);",
    "if(['estudo','questoes','lei'].includes(t)&&b&&!(b.m===m&&a&&!a.novo&&a.id===aulaPlanejada(m)))h.push(`Atividade extra: entra no histórico, mas não conta para o bloco planejado e o ciclo não vai avançar (o bloco atual é ${b.m}${b.m===m&&S.assuntos.get(aulaPlanejada(m))?', aula '+S.assuntos.get(aulaPlanejada(m)).nome:''}).`);")

open(sys.argv[2],'w').write(s);print('ok',len(s))
