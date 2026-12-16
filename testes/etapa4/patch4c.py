# Etapa 4 · correções finais: orçamento adaptativo de revisão (40/50/60), limite global também dentro dos blocos e da
# missão, escopo da evidência, alvo inequívoco da fixação e tempo das recuperações feitas direto no caderno de erros.

# 1. escopo da evidência: revisão agrupada (mais de uma unidade na mesma sessão) mede o conjunto, não cada unidade;
#    dispositivo de lei não recebe as questões da sessão (só a autoavaliação)
rep("""function ctt4(r){const s=r.sid?S.sessoes.get(r.sid):null;const v=r.v===4,ok=s&&okSes(s);
 return{s:r.s,n:r.n,d:r.done,v4:v,k:'rev',sid:r.sid||('rvd:'+r.s+':'+r.n+':'+r.done),pg:v&&r.pg?pgR(r.pg):null,ev:v&&ok?{q:+s.q||0,ac:s.sa||!(+s.q)?null:(+s.ac||0),av:s.av||null}:{}}}""",
"""function ctt4(r){const s=r.sid?S.sessoes.get(r.sid):null;const v=r.v===4,ok=s&&okSes(s);const lei=String(r.s||'').startsWith('L:');
 const nU=ok&&Array.isArray(s.rl)?s.rl.length:1;
 return{s:r.s,n:r.n,d:r.done,v4:v,k:'rev',sid:r.sid||('rvd:'+r.s+':'+r.n+':'+r.done),pg:v&&r.pg?pgR(r.pg):null,
  ev:v&&ok?{q:s.q,ac:s.sa?null:s.ac,av:s.av||null,...(nU>1?{esc:'grupo'}:{}),...(lei?{lei:1}:{})}:{}}}""")
# fixação/reforço: só vale como contato quando o escopo é inequívoco (a aula tinha um único trecho estudado antes);
# o resultado das questões é evidência geral (TEC sem escopo por página), nunca objetiva do trecho
rep(""".map(s=>({s:'*',d:s.data,v4:true,k:'fix',sid:s.id,ev:{q:+s.q,ac:+s.ac||0}}));""",
""".map(s=>{const c=out.filter(se=>se.ini<s.data);return c.length===1?{s:c[0].id,d:s.data,v4:true,k:'fix',sid:s.id,ev:{q:s.q,ac:s.ac,esc:'geral'}}:null}).filter(Boolean);""")

# 2. orçamento adaptativo: o nível do dia é avaliado uma vez por dia (mesma conta nos dois aparelhos) e gravado
let_orc = r"""
/* ===== etapa 4 · orçamento adaptativo de revisão =====
   Normal 40% do dia; acúmulo moderado 50%; elevado e persistente 60%. Gatilhos (REV4.alvoOrcR): moderado com atraso
   acumulado > 2 dias de capacidade normal de revisão ou pendência com mais de 7 dias de atraso; elevado com > 3 dias
   ou mais de 14 dias de atraso. Capacidade normal = média dos próximos dias com tempo (dias sem tempo não contam) x 40%.
   Sobe um nível por dia avaliado e desce um nível a cada 2 avaliações seguidas abaixo (sem oscilar). Sem revisão
   vencida não há reserva (o planejador só reserva o que é necessário). Nada é configurado pelo aluno. */
let ORC4=0,ORS4='';
function orcAtras4(t){return revGrupos(t).filter(g=>g.due<t).map(g=>({atraso:REV4.difR(t,g.due),min:revMin3(g)}))}
function orc4(){if(ORC4)return(S.cfg&&S.cfg.revOrc)||{n:0,d:null,baixo:0};
 return c3('orc4',()=>{ORC4=1;try{const t=today(),prev=(S.cfg&&S.cfg.revOrc)||{n:0,d:null,baixo:0},salvo=prev.d===t;
  /* autoauditoria: mesmo com o nível do dia já gravado, a capacidade e a sobrecarga estrutural são recalculadas (o aviso usa as duas) */
  const capN=REV4.capNR(capDias3(),P4()),L=orcAtras4(t),al=REV4.alvoOrcR(L,capN,P4()),st=salvo?prev:REV4.orcR(prev,al.n,t,P4());
  return{...st,...(salvo?{salvo:1}:{}),alvo:al.n,capN,min:al.min,at:al.at,estr:REV4.estruturalR(st.n,L,capN,P4())}}finally{ORC4=0}})}
const orcN4=()=>{const o=orc4();return Math.max(0,Math.min(2,o.n|0))};
/* grava a avaliação do dia (transação: se o outro aparelho já gravou hoje, vale a dele) */
function orcSalva4(){const t=today();if(ORS4===t||!S.ready||!cfg())return;const o=orc4();if(o.salvo){ORS4=t;return}ORS4=t;
 const st={n:o.n,d:o.d,baixo:o.baixo||0};setTimeout(()=>mutCfg(cur=>{const c=cur&&cur.revOrc;if(c&&c.d===t)return null;return{revOrc:st}}),0)}
"""
rep("const P3=()=>({...PAR3,...((S.cfg&&S.cfg.par)||{})});",
"const P3=()=>({...PAR3,revFrac:REV4.PAR4.orc[orcN4()],...((S.cfg&&S.cfg.par)||{})});"+let_orc)
# a assinatura da capacidade inclui o nível do orçamento (fora do normal): mudar de nível replaneja a semana
rep("const capSig3=()=>capDias3().join(',');","const capSig3=()=>capDias3().join(',')+(orcN4()?'|o'+orcN4():'');")
rep(" const key=area+(sub?'-'+sub:'');el.innerHTML=(views[key]||views.painel)();\n}",
" const key=area+(sub?'-'+sub:'');el.innerHTML=(views[key]||views.painel)();\n if(mode!=='db'||SY.srv)orcSalva4()}")

# 3. limite global de revisão também dentro dos blocos (missão): o que já foi revisado hoje (em qualquer tela,
#    inclusive o caderno) sai do orçamento do dia; revisão além dele fica opcional, com a data original
rep(""" let rvU=0;const rvLim=Math.max(P.revMinG,min*P.revFrac);
 pend.filter(x=>x.t==='rev').forEach((x,i)=>{if(x.fora){add({...x,why:'rev-dia'},'complementar',true);return}
  const u=Math.min(x.est,left);if(!E.prot&&(i===0||rvU+x.est<=rvLim)&&u>=Math.min(x.est,P.minCurto)){add({...x,est:u,parc:u<x.est?1:0,why:'rev'},'principal',true);rvU+=u;left-=u}""",
""" let rvU=0;const rG=E.revResto==null?Infinity:Math.max(0,E.revResto);const rvLim=Math.min(rG,Math.max(P.revMinG,min*P.revFrac));
 pend.filter(x=>x.t==='rev').forEach((x,i)=>{if(x.fora){if(rG>=P.minCurto)add({...x,why:'rev-dia'},'complementar',true);else add({...x,why:'rev-lim'},'opcional',false);return}
  const u=Math.min(x.est,left,(i===0?rG:rvLim)-rvU);if(!E.prot&&(i===0||rvU+x.est<=rvLim)&&u>=Math.min(x.est,P.minCurto)){add({...x,est:u,parc:u<x.est?1:0,why:'rev'},'principal',true);rvU+=u;left-=u}
  else if(!E.prot&&rG<Infinity&&rvU+Math.min(x.est,P.minCurto)>rG)add({...x,why:'rev-lim'},'opcional',false)""")
rep(""" if(o.revs){const temRv=(plano().itens[t]||[]).some(x=>x.t==='rev'&&!x.ok&&!x.mov);""",
""" if(o.revs){const rvIt=(plano().itens[t]||[]).find(x=>x.t==='rev'&&!x.mov);const temRv=!!rvIt&&!rvIt.ok;E.revResto=revResto4(rvIt);""")
rep("const WHY3={","""/* orçamento de revisão que ainda resta hoje: o item Revisão do plano (ou, sem ele, a fração do dia) menos os minutos
   de revisão já feitos hoje (sessões de revisão, inclusive as do caderno de erros) */
function revResto4(rvIt){const t=today(),P=P3(),d=(pd(t).getDay()+6)%7,cap=capDias3()[d]||0;
 const orc=rvIt?(rvIt.min0||rvIt.min):(cap>=P.minBloco+P.revMinG?Math.max(P.revMinG,Math.floor(cap*P.revFrac/5)*5):cap);
 const feito=[...S.sessoes.values()].filter(s=>okSes(s)&&s.data===t&&s.tipo==='revisao').reduce((a,s)=>a+(+s.min||0),0);return Math.max(0,orc-feito)}
const WHY3={'rev-lim':'O tempo de revisão de hoje já foi usado: esta revisão fica para o próximo dia, com a data original e a prioridade preservadas.',""")

# 4. aviso: nível do orçamento e sobrecarga estrutural (mesmo com 60% o acúmulo não cabe)
blk("/* sobrecarga estrutural: só sinaliza","views['revisao-hoje']=()=>{",r"""/* nível do orçamento e sobrecarga: o que está acumulado, o nível em uso e se, mesmo com 60%, o acúmulo não cabe */
function sobre4(){const t=today(),o=orc4(),n=orcN4(),P=P3(),capRev=Math.max(P.revMinG,Math.round(o.capN/P4().orc[0]*P.revFrac)||0);
 const s=REV4.sobrecargaR(orcAtras4(t),capRev,P4());return{...s,n,pc:Math.round(P.revFrac*100),estr:!!o.estr}}
""")
rep("""${sb.flag?`<div class="card c12 alert"><p class="sm" style="margin:0"><b class="red">Revisões acumuladas:</b> cerca de ${hfmt(sb.min)} atrasados (a mais antiga há ${sb.atrasoMax} dias). O tempo de revisão continua limitado a 40% do dia para o edital não parar; no ritmo atual, leva cerca de ${sb.dias||'?'} dias para pôr em dia. As mais importantes vêm primeiro e nada é apagado. Se puder, aumente as horas em Ajustes.</p></div>`:''}""",
"""${sb.n||sb.flag?`<div class="card c12 ${sb.estr||sb.flag?'alert':''}"><p class="sm" style="margin:0" id="orc4"><b class="${sb.estr?'red':''}">Tempo de revisão hoje: até ${sb.pc}% do dia</b>${sb.n===0?' (normal)':sb.n===1?' (acúmulo moderado)':' (acúmulo elevado)'}.${sb.min?` Atrasado: cerca de ${hfmt(sb.min)}, a mais antiga há ${sb.atrasoMax} dias; no ritmo atual, cerca de ${sb.dias||'?'} dias para pôr em dia.`:''} O restante do dia continua no edital, e o nível volta ao normal aos poucos quando o acúmulo baixar. As mais importantes vêm primeiro e nada é apagado.${sb.estr?' <b class="red">Sobrecarga estrutural:</b> mesmo com 60% do dia o acúmulo não cabe no tempo disponível. O ritmo de aulas novas já está reduzido; se puder, aumente as horas em Ajustes.':''}</p></div>`:''}""")

# 5. caderno de erros: recuperação feita direto no caderno entra como tempo de revisão do dia (uma sessão por dia,
#    unida entre aparelhos; o mesmo erro no mesmo dia não soma minutos duas vezes) e a marca usa transação
rep(""" 'e-ok'(b){const e=S.erros.get(b.dataset.id);if(!e)return;const x=REV4.erroMarca(e,true,today(),P4());const st=errSt4({...e,...x});put('erros',{...e,...x});""",
""" async 'e-ok'(b){const e0=S.erros.get(b.dataset.id);if(!e0)return;const t=today(),sid=await cadSes4(e0);const e1=await mutDoc('erros',e0.id,cur=>cur?{...cur,...REV4.erroMarca(cur,true,t,P4(),sid)}:null);if(!e1)return;const e=e1;const st=errSt4(e);""")
rep(""" 'e-no'(b){const e=S.erros.get(b.dataset.id);if(!e)return;const x=REV4.erroMarca(e,false,today(),P4());put('erros',{...e,...x});""",
""" async 'e-no'(b){const e=S.erros.get(b.dataset.id);if(!e)return;const t=today(),sid=await cadSes4(e);await mutDoc('erros',e.id,cur=>cur?{...cur,...REV4.erroMarca(cur,false,t,P4(),sid)}:null);""")
rep("function erroForm(ctx){",r"""/* sessão do caderno no dia: id fixo por data (os dois aparelhos escrevem na mesma), tempo estimado de errMin por
   entrada recuperada (editável em Sessões); se a entrada já foi recuperada hoje numa revisão, não soma de novo.
   Ligada ao item Revisão do plano de hoje, quando há, para descontar do saldo desse item. */
async function cadSes4(e){const t=today(),id='ce'+t.replace(/-/g,''),P=P4();
 const ja=[...S.sessoes.values()].some(s=>okSes(s)&&s.data===t&&s.id!==id&&(s.er||[]).includes(e.id));
 const rvIt=((plano()||{}).itens||{})[t]?.find(x=>x.t==='rev'&&!x.mov&&!x.ok);
 await mutDoc('sessoes',id,cur=>{const er=(cur&&cur.er)||[];if(er.includes(e.id))return null;
  const base=cur||{id,v:2,x:3,data:t,ts:Date.now(),tipo:'revisao',m:e.m,assunto:'Caderno de erros',material:'',min:0,q:0,ac:0,cad:1,esc:'cad',...(rvIt?{item:rvIt.id}:{})};
  return{...base,er:[...er,e.id],min:(+base.min||0)+(ja?0:P.errMin)}});return id}
function erroForm(ctx){""")
rep("Caderno vazio. Todo erro, chute e dúvida entra aqui.","Caderno vazio. Registre aqui só os erros que valem a pena: os relevantes, os que se repetem e os que mostram uma lacuna importante. Não é preciso copiar todas as questões erradas.")
rep("""${st.leg&&!e.rec?' · registrada antes da etapa 4':''}""","""${st.contLeg?` · ${st.contLeg} confirmação(ões) antiga(s) sem data: contam para arquivar, mas não como recuperação espaçada comprovada`:''}""")
rep("""<p class="xs mut" style="margin-top:12px">Cada entrada volta em dias diferentes""","""<p class="xs mut" style="margin-top:12px">Registre só o que vale a pena: erros relevantes, recorrentes ou de uma lacuna importante (não precisa copiar toda questão errada). Cada entrada volta em dias diferentes""")
