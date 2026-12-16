import sys
# Etapa 4: motor de revisões adaptativas. Aplicado sobre a saída do patch3b.py (versão publicada da etapa 3).
s=open(sys.argv[1]).read()
CORE=open('/tmp/e21/p/rev4-puro.js').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:120])
    s=s.replace(old,new)
def blk(ini,fim,new):
    global s
    assert s.count(ini)==1,('ini',ini[:80],s.count(ini))
    i=s.index(ini);j=s.index(fim,i)
    s=s[:i]+new+s[j:]

# 1. núcleo puro + adaptador das unidades (trechos, partes e dispositivos de lei)
blk("function rvDone(a,se,n){","/* revisões do dia agrupadas por aula",CORE+r"""
/* ===== etapa 4: adaptador do núcleo de revisões =====
   Evidência: sessões (questões, acertos, autoavaliação). Registro do contato: assunto.rvd {s, ses, n, done, sid, pg, v:4}.
   Estado de retenção, próximo intervalo, prioridade e estimativa vêm do núcleo REV4. Nada é gravado ao abrir. */
const P4=()=>REV4.PAR4;
const base4=s=>String(s||'').split('~')[0];
const leiRot4=k=>`${(NORMAS[k.split(':')[0]]||{}).c||''} · ${LEIU[k]||k.split(':')[1]}`;
/* dispositivos de lei: só correspondência confirmada e já lidos; cada dispositivo é uma unidade única (mesmo que esteja
   em mais de uma aula), ligada à aula da primeira leitura. Provisória, pendente e não aplicável não geram revisão. */
function leiUn4(){return c3('lei4',()=>{const o=new Map();const conf=[...S.assuntos.values()].filter(a=>leiConf(a)).sort((x,y)=>(x.o??1e4)-(y.o??1e4)||String(x.id).localeCompare(String(y.id)));
 [...S.sessoes.values()].filter(s=>okSes(s)&&Array.isArray(s.ld)).sort((x,y)=>x.data.localeCompare(y.data)||(x.ts||0)-(y.ts||0)).forEach(s=>s.ld.forEach(k=>{if(o.has(k))return;
  /* leitura feita numa aula de correspondência provisória/pendente não cria obrigação (nem com o mesmo artigo confirmado em outra aula) */
  const a=s.aid&&S.assuntos.get(s.aid);const casa=a?(leiConf(a)&&(leiDe(a).k||[]).includes(k)?a:null):conf.find(x=>(leiDe(x).k||[]).includes(k));if(casa)o.set(k,{k,ini:s.data,aid:casa.id,sid:s.id})}));return o})}
function rvdTodos4(){return c3('rvd4',()=>{const L=[];S.assuntos.forEach(a=>(a.rvd||[]).forEach(r=>L.push(r)));return L})}
function ctt4(r){const s=r.sid?S.sessoes.get(r.sid):null;const v=r.v===4,ok=s&&okSes(s);
 return{s:r.s,n:r.n,d:r.done,v4:v,k:'rev',sid:r.sid||('rvd:'+r.s+':'+r.n+':'+r.done),pg:v&&r.pg?pgR(r.pg):null,ev:v&&ok?{q:+s.q||0,ac:s.sa||!(+s.q)?null:(+s.ac||0),av:s.av||null}:{}}}
function series(a,e){const P=P4(),out=trechos(a,e),rv=(a.rvd||[]).filter(r=>!String(r.s||'').startsWith('L:')),res=[];
 /* fixação ou reforço com amostra objetiva, em dia posterior e perto do vencimento, vale como contato (relação pela sessão) */
 const fix=CONC3.abrangente(a)?[]:e.ss.filter(s=>s.tipo!=='revisao'&&+s.q>0&&!s.sa&&s.esc!=='cad'&&(s.tipo==='reforco'||s.fin==='fix'||s.fin==='ref'||(!s.fin&&s.x===3&&s.tipo==='questoes'))).map(s=>({s:'*',d:s.data,v4:true,k:'fix',sid:s.id,ev:{q:+s.q,ac:+s.ac||0}}));
 out.forEach(se=>{const mine=rv.filter(r=>base4(r.s)===se.id||(r.ses||[]).some(x=>se.sids.includes(x))).map(r=>{const c=ctt4(r),i=String(r.s||'').indexOf('~');c.s=se.id+(i>=0?String(r.s).slice(i):'');return c});
  REV4.unidade({id:se.id,ini:se.ini,pg:se.pg},[...mine,...fix],P).forEach(p=>res.push({...p,sids:se.sids,mat:se.mat,pend:se.pend,tr:se.id}))});
 const T=rvdTodos4();leiUn4().forEach(u=>{if(u.aid!==a.id)return;const id='L:'+u.k;
  REV4.unidade({id,ini:u.ini,pg:[]},T.filter(r=>r.s===id).map(ctt4),P).forEach(p=>res.push({...p,sids:[u.sid],mat:['lei'],lei:u.k,tr:id,pend:stOf('sessoes',u.sid)==='pend'}))});
 return res}
const tolRv4=r=>REV4.tolR(r.I||(r.n<=1?1:r.n===2?7:r.n===3?30:45),P4());
const errSt4=e=>REV4.erroSt(e,P4());
function errDue4(dt){return[...S.erros.values()].filter(e=>!e.arq||e.rec).map(e=>({e,st:errSt4(e)})).filter(x=>!x.st.arq&&x.st.due&&x.st.due<=dt).sort((x,y)=>x.st.due.localeCompare(y.st.due)||String(x.e.id).localeCompare(String(y.e.id)))}
""")

# 2. agrupamento, lista de revisões, escopo (estrutura, não texto)
blk("/* revisões do dia agrupadas por aula","/* próxima aula de uma matéria",r"""/* revisões do dia agrupadas por aula: tudo o que venceu + o que vence dentro da tolerância do intervalo atual de cada
   unidade (1 d: 0; 3: 1; 7: 2; 14: 3; 30: 7; mais: 10), mais os erros do caderno da aula que venceram.
   Ordem: prioridade do núcleo (dificuldade recente, queda, atraso com proteção contra abandono), com desempate fixo. */
function revGrupos(dt){const t=dt||today(),G=[],P=P4(),ED=errDue4(t);
 S.assuntos.forEach(a=>{const L=revsDe(a).filter(r=>!r.done&&!r.susp),er=ED.filter(x=>x.e.aid===a.id);if(!L.some(r=>r.due<=t)&&!er.length)return;
  const rs=L.filter(r=>r.due<=REV4.addR(t,tolRv4(r))).sort((x,y)=>x.due.localeCompare(y.due)||x.n-y.n||String(x.s).localeCompare(String(y.s)));
  const ds=[...rs.map(r=>r.due),...er.map(x=>x.st.due)].sort();const due=ds[0]||t;
  const w=rs.find(r=>r.queda)||rs.find(r=>['D','P','d','X'].includes(r.cls))||rs.find(r=>['M','m'].includes(r.cls))||rs[0]||{};
  const pr=REV4.prioR({due,cls:w.cls||null,queda:!!w.queda,err:er.length,I:rs.length?Math.min(...rs.map(r=>r.I||1)):1,prim:rs.some(r=>r.prim)},t,P);
  G.push({a,rs,err:er.map(x=>x.e),due,prio:pr.s,why:pr.why})});
 return G.sort((x,y)=>y.prio-x.prio||x.due.localeCompare(y.due)||((x.a.o??1e4)-(y.a.o??1e4))||String(x.a.id).localeCompare(String(y.a.id)))}
/* revisões de uma aula: contatos feitos (histórico, sem repetir o mesmo contato em partes divididas) + a próxima de cada parte */
function revsDe(a){const e=EA(a),L=[],vis=new Set();
 e.series.forEach((p,i)=>{p.hist.forEach((h,j)=>{const k=p.tr+'|'+h.sid;if(vis.has(k))return;vis.add(k);
   L.push({n:j+1,due:h.d,done:h.d,sid:h.sid,s:p.id,k:h.k,cls:h.cls||null,ret:h.ret||null,I:h.I||null,why:h.why||(h.leg?'leg':null),leg:0,pg:h.pg||p.pg,lei:p.lei||null,...(h.leg?{ant:1}:{})})});
  L.push({n:p.n,due:p.due,s:p.id,si:i,ses:p.sids,spg:p.pg,mat:p.mat,pend:p.pend,I:p.I,why:p.why,ret:p.ret,cls:p.cls,queda:p.queda,prim:!p.hist.length,lei:p.lei||null,tr:p.tr})});
 /* revisões feitas cuja origem deixou de existir (sessão de estudo apagada) continuam no histórico, sem gerar pendência */
 const LU=leiUn4();(a.rvd||[]).forEach(r=>{const lei=String(r.s||'').startsWith('L:');const ok=lei?LU.has(String(r.s).slice(2)):e.series.some(p=>p.tr===base4(r.s)||(r.ses||[]).some(x=>(p.sids||[]).includes(x)));
  if(!ok)L.push({n:r.n,due:r.done,done:r.done,sid:r.sid,s:r.s,hist:1,orf:1,pg:pgR(r.pg)})});
 (a.revs||[]).forEach(r=>{if(r.done)L.push({...r,leg:1,s:'L'});else if(!e.teo.length&&!a.ln)L.push({...r,leg:1,s:'L',...(e.leg?{susp:1}:{})})});return L}
function revsHoje(){const t=today(),out=[];S.assuntos.forEach(a=>revsDe(a).forEach(r=>{if(!r.done&&!r.susp&&r.due<=t)out.push({a,r})}));return out.sort((x,y)=>x.r.due.localeCompare(y.r.due))}
function revsProx(dias){const t=today(),f=add(t,dias),out=[];S.assuntos.forEach(a=>revsDe(a).forEach(r=>{if(!r.done&&!r.susp&&r.due>t&&r.due<=f)out.push({a,r})}));return out.sort((x,y)=>x.r.due.localeCompare(y.r.due))}
/* escopo de uma revisão: páginas da parte, materiais sem páginas ou o dispositivo de lei */
function escopoRev(a,r){if(r.leg)return'';if(r.lei)return'Lei: '+leiRot4(r.lei);if(r.pg&&r.pg.length&&r.done)return pgTxt(r.pg);const e=EA(a),se=e.series.find(x=>x.id===r.s);if(!se)return r.pg?pgTxt(r.pg):'';
 return[pgTxt(se.pg),(se.mat||[]).includes('sint')?'sintético':'',(se.mat||[]).includes('out')?'outro material':'',(se.mat||[]).some(x=>x==='pdf'||x==='pdf-np')&&!se.pg.length?'PDF (sem páginas registradas)':''].filter(Boolean).join(' + ')}
""")

# 3. registro do contato: uma entrada por parte e por dia (sem promover vários níveis de uma vez)
blk("function fechaRv(n,r,d,sid){","const baseQ=",r"""function fechaRv(n,r,d,sid,pg){const L=n.rvd||[];if(L.some(x=>x.s===r.s&&(x.done===d||(sid&&x.sid===sid))))return null;const p=pg||r.spg;
 return{...n,rvd:[...L,{s:r.s,ses:r.ses||[],n:r.n,done:d,sid:sid||null,v:4,...(p&&p.length?{pg:p.map(([de,ate])=>({de,ate}))}:{})}]}}
""")

# 4. estimativa estruturada e necessidade de revisão para o planejador da etapa 3
blk("const pgsEsc3=","/* ---- orçamento ---- */",r"""const revK3=(a,r)=>a.id+'|'+(r.s||'')+'|'+r.n;
function pace4(){return c3('pace4',()=>REV4.ritmoRevR([...S.sessoes.values()].filter(s=>okSes(s)&&s.tipo==='revisao'&&s.pgr>0).map(s=>({min:+s.min||0,pg:+s.pgr})),P4()))}
/* tempo de uma revisão agrupada: um único tempo real, pela união das páginas + materiais sem páginas + lei + erros */
function revMinRs3(a,rs,er){const P=P4();rs=rs||[];const pg=REV4.plenR(rs.filter(r=>!r.lei&&!r.leg).flatMap(r=>r.spg||[]));const sint=rs.filter(r=>!r.lei&&(r.leg||!(r.spg||[]).length)).length;
 const ks=rs.filter(r=>r.lei).map(r=>r.lei);const w=ks.length&&ks.every(k=>CONC3.palavras(k))?ks.reduce((s,k)=>s+CONC3.palavras(k),0):0;const rl=ritmo3('lei',a.m);
 return REV4.estR({pg,sint,lei:{n:ks.length,w},rL:rl?rl.v:null,err:(er||[]).length,pace:pace4()},P).min}
function revMin3(g){return revMinRs3(g.a,g.rs,g.err)}
/* erros do caderno sem aula ligada (entradas antigas): entram no orçamento com teto diário, sem inundar o plano */
const errSolto4=dt=>errDue4(dt).filter(x=>!(x.e.aid&&S.assuntos.has(x.e.aid)));
function revNecessidade3(){const seen=new Set(),t=today(),P=P4();
 return{rev:dt=>{const d=dt<t?t:dt;let m=0;revGrupos(d).forEach(g=>{const nov=g.rs.filter(r=>!seen.has(revK3(g.a,r))),ne=(g.err||[]).filter(e=>!seen.has('e|'+e.id));if(!nov.length&&!ne.length)return;
   nov.forEach(r=>seen.add(revK3(g.a,r)));ne.forEach(e=>seen.add('e|'+e.id));m+=revMinRs3(g.a,nov,ne)});
  const so=errSolto4(d).filter(x=>!seen.has('e|'+x.e.id)).slice(0,Math.floor(P.errDiaMax/P.errMin));so.forEach(x=>seen.add('e|'+x.e.id));if(so.length)m+=Math.max(5,so.length*P.errMin);return m},
  revAtras:dt=>revGrupos(dt).some(g=>g.rs.some(r=>r.due<dt)),seen}}
""")
rep("errGaps:[1,7,30],errTol:[0,2,10],errArq:3,errMin:2,","errGaps:[1,7,30],errTol:[0,2,10],errArq:3,errMin:2,errDiaMax:10,")

# 5. tela de conclusão da revisão: unidades marcáveis, parcial por página, autoavaliação, erros do caderno
blk("function revLinha(a,r){","function grpItem(g){",r"""function revLinha(a,r,i){const sc=escopoRev(a,r)||(r.leg?'revisão antiga (aula inteira)':'aula'),pg=r.spg||[],t=today();
 return`<li><div style="flex:1"><label class="chk"><input type="checkbox" name="v-u" value="${i}" checked> <span class="pill ${r.due<t?'r':''}">R${r.n}</span> ${esc(sc)}</label>
 <div class="xs mut">${r.due<t?'venceu em '+br(r.due):r.due>t?'antecipada (vence em '+br(r.due)+')':'vence hoje'}${r.why&&P4().porque[r.why]?' · '+esc(P4().porque[r.why]):''}</div>
 ${pg.length&&!r.leg?`<label class="xs mut">Se parou antes do fim, última página revisada <input name="v-pp" data-i="${i}" type="number" min="${pg[0][0]}" max="${pg[pg.length-1][1]}" inputmode="numeric" style="width:90px"></label>`:''}</div></li>`}
function errLinha4(e){return`<li><div style="flex:1"><details><summary class="sm">${esc(e.assunto||e.m||'Erro')} · ${esc(e.cod)} · ${esc(COD[e.cod]||'')}</summary><p class="sm" style="margin:6px 0 0">${esc(e.regra)}</p>${e.peg?`<p class="xs mut" style="margin:2px 0 0">Pegadinha: ${esc(e.peg)}</p>`:''}</details><div class="xs mut">Tente dizer a regra antes de abrir.</div></div>
 <select name="v-e" data-id="${esc(e.id)}"><option value="">Não fiz</option><option value="1">Recordei</option><option value="0">Errei de novo</option></select></li>`}
function revModal(a,rs,ms,cb,er){const t=today(),sid='rv'+uid();er=er||[];
 const ld=a&&EA(a).lei&&EA(a).lei.lidas?`<p class="xs mut">Lei seca já lida desta aula: ${EA(a).lei.lidas} de ${EA(a).lei.tot} dispositivos.</p>`:'';
 modal(`<h2>Revisão · ${esc(a.nome)}</h2><p class="sm mut">${esc(a.m)} ${a.gran?'· '+glink(a.gran,'Abrir PDF'):''}${TEC[a.gran]&&TEC[a.gran][0]?' · '+tlink(a.gran,'Caderno no TEC'):''}${leiUsavel(a)?' · <a href="#" data-a="lei-ler" data-id="'+esc(a.id)+'">Lei seca</a>':''}</p>
 ${rs.length?`<ul class="list">${rs.map((r,i)=>revLinha(a,r,i)).join('')}</ul>`:''}${ld}
 ${er.length?`<h3 class="sm" style="margin-top:12px">Erros do caderno para recuperar</h3><ul class="list">${er.map(errLinha4).join('')}</ul>`:''}
 <p class="xs mut">Primeiro tente lembrar sem olhar (escreva ou explique); depois confira no material e corrija. Reler sem tentar lembrar não conta como revisão. Desmarque o que não revisou: fica pendente.</p>
 <div class="f"><label>Questões<input id="v-q" type="number" min="0" inputmode="numeric"></label><label>Acertos<input id="v-a" type="number" min="0" inputmode="numeric"></label><label>Minutos<input id="v-m" type="number" min="0" inputmode="numeric" value="${ms&&ms.min?ms.min:''}"></label>
 <label class="chk w"><input id="v-ra" type="checkbox"> Fiz a recuperação ativa (escrevi ou expliquei de memória antes de conferir)</label>
 <div class="w"><span class="sm">Como foi lembrar sem olhar?</span><div class="row"><label class="chk"><input type="radio" name="v-av" value="dif"> Tive dificuldade</label><label class="chk"><input type="radio" name="v-av" value="parc"> Recordei parcialmente</label><label class="chk"><input type="radio" name="v-av" value="bem"> Recordei bem</label></div><span class="xs mut">É a sua percepção, não vira nota. Com 10 questões ou mais, o resultado delas mede a retenção. Sem nenhum dos dois, o intervalo não aumenta.</span></div>
 <label class="w">Dificuldades (opcional)<input id="v-df" placeholder="Ex.: prazos do inquérito, competência por prerrogativa"></label>
 <label class="chk w"><input id="v-er" type="checkbox"> Registrar um erro desta revisão no caderno depois de salvar</label></div>`,async()=>{
  const q=num('v-q')||0,acR=num('v-a'),ac=acR||0,min=num('v-m')||0,df=val('v-df'),av=(document.querySelector('input[name=v-av]:checked')||{}).value||null,ra=$('#v-ra').checked||!!av;
  if(ac>q){toast('Acertos não podem passar das questões.');return false}
  const sel=[...document.querySelectorAll('input[name=v-u]:checked')].map(x=>+x.value).filter(i=>rs[i]);
  const eMk=[...document.querySelectorAll('select[name=v-e]')].filter(x=>x.value!=='').map(x=>({id:x.dataset.id,ok:x.value==='1'}));
  if(!sel.length&&!eMk.length){toast('Marque o que você revisou.');return false}
  if(sel.length&&!q&&!ra){toast('Para concluir a revisão, informe as questões resolvidas, marque a recuperação ativa ou diga como foi lembrar.');return false}
  const pp={};let bad=null;document.querySelectorAll('input[name=v-pp]').forEach(x=>{if(x.value==='')return;const i=+x.dataset.i,v=+x.value,r=rs[i];if(!r||!sel.includes(i))return;const a0=r.spg[0][0],a1=r.spg[r.spg.length-1][1];if(!(v>=a0&&v<=a1))bad=`A página precisa estar entre ${a0} e ${a1}.`;else if(v<a1)pp[i]=REV4.interR(r.spg,[[a0,v]])});
  if(bad){toast(bad);return false}
  const U=sel.map(i=>({r:rs[i],pg:pp[i]||null})),nv=U.filter(x=>!x.r.leg),lg=U.filter(x=>x.r.leg);
  const pgr=REV4.plenR(nv.filter(x=>!x.r.lei).flatMap(x=>x.pg||x.r.spg||[]));
  const ses={id:sid,v:2,x:3,data:t,ts:Date.now(),tipo:'revisao',m:a.m,assunto:a.nome,aid:a.id,material:'',min,q,ac,...(q&&acR==null?{sa:1}:{}),...(q?{fin:'rev'}:{}),...(ra?{ra:true}:{}),...(av?{av}:{}),...(df?{dif:df.slice(0,300)}:{}),fx:U.length?{rev:U[0].r.n}:{},
   ...(nv.length?{rs:{s:nv[0].r.s,n:nv[0].r.n},rl:nv.map(x=>({s:x.r.s,n:x.r.n,...(x.pg?{pg:x.pg.map(([de,ate])=>({de,ate}))}:{})}))}:{}),...(pgr?{pgr}:{}),...(eMk.length?{er:eMk.map(x=>x.id)}:{}),...(ms?{ms:ms.id}:{})};
  S.sessoes.set(sid,ses);EAC.clear();let feitas=0;
  if(U.length){const res=await mutDoc('assuntos',a.id,cur=>{if(!cur)return null;feitas=0;let y={...cur,...baseQ(cur)};
    for(const{r}of lg){const x=(y.revs||[]).find(x=>x.n===r.n&&!x.done);if(x){y=fechaRev(y,r.n,t,sid);feitas++}}
    for(const{r,pg}of nv){const z=fechaRv(y,r,t,sid,pg);if(z){y=z;feitas++}}
    if(!feitas)return null;const g=aggQ(y);return{...y,q:g.q,ac:g.ac}});
   if(!res&&!eMk.length){S.sessoes.delete(sid);EAC.clear();if(!feitas){toast('Estas revisões já estavam concluídas (em outro aparelho ou antes).');return}return false}}
  eMk.forEach(x=>{const e=S.erros.get(x.id);if(e)put('erros',{...e,...REV4.erroMarca(e,x.ok,t,P4(),sid)})});
  put('sessoes',ses);EAC.clear();if(cb)cb(ses);
  const nx=revsDe(a).filter(r=>!r.done&&!r.susp&&U.some(u=>base4(u.r.s)===base4(r.s))).sort((x,y)=>x.due.localeCompare(y.due));const ok1=nx.find(r=>r.due>t);
  const ev=REV4.avalia({q,ac:acR==null?null:ac,av},P4());const resto=Object.keys(pp).length?' O restante do trecho continua pendente.':'';
  toast(`Revisão registrada.${ok1?' Próxima: '+br(ok1.due)+' ('+(P4().porque[ok1.why]||'')+').':''}${resto}${ev.cls==='D'?' Desempenho baixo com amostra suficiente: reforço recomendado.':''}`);
  if($('#v-er')&&$('#v-er').checked)setTimeout(()=>erroForm({aid:a.id,sid,fonte:'Revisão de '+br(t)}),60)},'Concluir revisão')}
""")
rep("""function grpItem(g){const{a,rs}=g,t=today();return`<li><div><div>${rs.map(r=>`<span class="pill ${r.due<t?'r':''}">R${r.n}</span>`).join(' ')} ${esc(a.nome)}</div><div class="xs mut">${esc(a.m)} · ${esc(rs.map(r=>escopoRev(a,r)||(r.leg?'aula inteira':'')).filter(Boolean).join(' · '))}""",
"""function grpItem(g){const{a,rs}=g,t=today();return`<li><div><div>${rs.map(r=>`<span class="pill ${r.due<t?'r':''}">R${r.n}</span>`).join(' ')} ${esc(a.nome)}</div><div class="xs mut">${esc(a.m)} · ${esc(rs.map(r=>escopoRev(a,r)||(r.leg?'aula inteira':'')).filter(Boolean).join(' · '))}${(g.err||[]).length?' · '+g.err.length+' erro'+(g.err.length>1?'s':'')+' do caderno':''} · ${revMin3(g)} min · Motivo: ${esc(g.why||'')}""")

# 6. chamadas da tela: conclusão pela missão e pelo botão Revisar levam os erros da aula
rep("""  return revModal(a,rs,{id:M.id,min:msMin(x)},ses=>{x.st='ok';M.at=null;M.on=false;M.sids.push(ses.id);msSalva()})}""",
"""  return revModal(a,rs,{id:M.id,min:msMin(x)},ses=>{x.st='ok';M.at=null;M.on=false;M.sids.push(ses.id);msSalva()},g.err)}""")
rep("""  else{const g=revGrupos(t).find(x=>x.a.id===a.id);if(!g)return toast('Nenhuma revisão desta aula vence hoje.');rs=g.rs}
  revModal(a,rs,null)},""","""  let er=[];if(!b.dataset.n){const g=revGrupos(t).find(x=>x.a.id===a.id);if(!g)return toast('Nenhuma revisão desta aula vence hoje.');rs=g.rs;er=g.err||[]}
  revModal(a,rs,null,null,er)},""")
# missão: escopo, motivo e erros
rep("""if(x.t==='rev'){const g=revGrupos().find(g=>g.a.id===a.id);return g?g.rs.map(r=>'R'+r.n+(escopoRev(a,r)?' '+escopoRev(a,r):'')).join(' · '):'Concluída'}""",
"""if(x.t==='rev'){const g=revGrupos().find(g=>g.a.id===a.id);return g?'Escopo: '+(g.rs.map(r=>'R'+r.n+(escopoRev(a,r)?' '+escopoRev(a,r):'')).join(' · ')||'—')+((g.err||[]).length?' · '+g.err.length+' erro(s) do caderno':'')+' · Motivo: '+g.why:'Concluída'}""")
rep("""if(['q','fixp','ref','rev'].includes(x.t)&&TEC[a.gran]&&TEC[a.gran][0])L.push(tlink(a.gran,'Questões no TEC'));""",
"""if(['q','fixp','ref','rev'].includes(x.t)&&TEC[a.gran]&&TEC[a.gran][0])L.push(tlink(a.gran,'Questões no TEC'));
 if(['q','fixp','ref','rev','lei'].includes(x.t))L.push(`<a href="#" data-a="err-open" data-aid="${esc(a.id)}" data-ms="1">Registrar erro</a>`);""")

# 7. telas: revisões (motivo, sem protocolo fixo) e caderno de erros (recuperação espaçada, contexto, arquivadas)
blk("views['revisao-hoje']=()=>{","let fE='',fC='';",r"""/* sobrecarga estrutural: só sinaliza (o limite de revisão do dia continua o da etapa 3) */
function sobre4(){const t=today(),cd=capDias3().filter(x=>x>0),med=cd.length?cd.reduce((a,b)=>a+b,0)/cd.length:0,P=P3();
 const capRev=med>=P.minBloco+P.revMinG?Math.max(P.revMinG,Math.floor(med*P.revFrac/5)*5):Math.round(med);
 return REV4.sobrecargaR(revGrupos(t).filter(g=>g.due<t).map(g=>({atraso:REV4.difR(t,g.due),min:revMin3(g)})),capRev,P4())}
views['revisao-hoje']=()=>{const G=revGrupos(),t=today(),prox=revsProx(7),so=errSolto4(t),sb=sobre4();
 return header('Revisão','Revisões espaçadas',segs())+`<div class="grid">${sb.flag?`<div class="card c12 alert"><p class="sm" style="margin:0"><b class="red">Revisões acumuladas:</b> cerca de ${hfmt(sb.min)} atrasados (a mais antiga há ${sb.atrasoMax} dias). O tempo de revisão continua limitado a 40% do dia para o edital não parar; no ritmo atual, leva cerca de ${sb.dias||'?'} dias para pôr em dia. As mais importantes vêm primeiro e nada é apagado. Se puder, aumente as horas em Ajustes.</p></div>`:''}<div class="card c8"><h3>Para hoje <span class="n ${G.length?'r':''}">${G.length}</span></h3>${G.length?`<ul class="list">${G.map(grpItem).join('')}</ul><p class="xs mut">Cada aula aparece uma vez: o que vence perto é feito junto, num único tempo, e cada trecho guarda o próprio histórico.</p>`:'<div class="empty">Nenhuma revisão vencendo hoje.</div>'}
 ${so.length?`<p class="sm" style="margin-top:10px"><a href="#revisao-erros">${so.length} erro${so.length>1?'s':''} do caderno para recuperar hoje</a></p>`:''}
 <h3 style="margin-top:24px">Próximos 7 dias <span class="n">${prox.length}</span></h3>${prox.length?`<ul class="list">${prox.slice(0,12).map(({a,r})=>`<li><div><span class="pill">R${r.n}</span> ${esc(a.nome)}<div class="xs mut">${esc(a.m)}${escopoRev(a,r)?' · '+esc(escopoRev(a,r)):''}${r.why&&P4().porque[r.why]?' · '+esc(P4().porque[r.why]):''}</div></div><span class="sm mut">${br(r.due)}</span></li>`).join('')}</ul>`:'<p class="mut sm">Nada agendado.</p>'}</div>
 <div class="card c4"><h3>Como revisar</h3><ol class="steps"><li>A FALCO marca a revisão de cada trecho estudado, de cada dispositivo de lei lido e de cada erro do caderno. Você não escolhe datas.</li><li>Primeiro tente lembrar sem olhar (escreva ou explique). Depois confira no material e corrija.</li><li>Se puder, resolva questões do trecho: com 10 ou mais, o acerto mede a retenção; com menos, é só um sinal.</li><li>Sem questões, diga como foi: tive dificuldade, recordei parcialmente ou recordei bem.</li><li>A próxima data sai sozinha: bom desempenho espaça aos poucos (7, 14, 30, 45, 60 dias); dificuldade antecipa.</li><li>Reler sem tentar lembrar não conta como revisão.</li></ol></div></div>`};

""")
blk("let fE='',fC='';","views['revisao-",r"""let fE='',fC='',fArq=false;
""")
blk("views['revisao-erros']=()=>{","let wk=null;",r"""views['revisao-erros']=()=>{const t=today(),ST=new Map([...S.erros.values()].map(e=>[e.id,errSt4(e)]));const arq=e=>ST.get(e.id).arq;
 const all=[...S.erros.values()].filter(e=>(fArq?arq(e):!arq(e))&&(!fE||e.m===fE)&&(!fC||e.cod===fC)).sort((a,b)=>{const x=ST.get(a.id).due||'9',y=ST.get(b.id).due||'9';return fArq?b.data.localeCompare(a.data):x.localeCompare(y)||b.data.localeCompare(a.data)});
 const cnt={};[...S.erros.values()].filter(e=>!arq(e)).forEach(e=>cnt[e.cod]=(cnt[e.cod]||0)+1);const tot=Object.values(cnt).reduce((a,b)=>a+b,0);const nArq=[...S.erros.values()].filter(arq).length;
 const card=e=>{const st=ST.get(e.id),au=e.aid&&S.assuntos.get(e.aid);const quando=st.arq?'arquivada':st.due<=t?'recuperar hoje':'próxima: '+br(st.due);
  return`<div class="err c${esc(e.cod)}"><div class="row sp"><span class="xs mut"><strong style="color:var(--ink)">${esc(e.m)}</strong> · ${esc(au?au.nome:e.assunto)} · ${br(e.data)}</span><span class="pill ${e.cod==='C'?'r':''}">${esc(e.cod)} · ${esc(COD[e.cod]||'')}</span></div><p style="margin:8px 0 4px;font-weight:600">${esc(e.regra)}</p>${e.peg?`<p class="sm" style="margin:0 0 4px">Pegadinha: ${esc(e.peg)}</p>`:''}${e.fonte?`<p class="xs mut" style="margin:0">Fonte: ${esc(e.fonte)}</p>`:''}
  <p class="xs mut" style="margin:6px 0 0">${st.cont}/3 recuperações válidas · <b class="${!st.arq&&st.due<=t?'red':''}">${quando}</b>${st.hist.length?' · histórico: '+st.hist.map(h=>br(h.d)+(h.ok?(h.conta?' ✓':' (antes da hora)'):' ✗')).join(', '):''}${st.leg&&!e.rec?' · registrada antes da etapa 4':''}</p>
  <div class="row" style="margin-top:10px">${st.arq?`<button class="sm ghost" data-a="e-no" data-id="${esc(e.id)}">Errei de novo (reativar)</button>`:`<button class="sm" data-a="e-ok" data-id="${esc(e.id)}">Recordei (${st.cont}/3)</button><button class="sm ghost" data-a="e-no" data-id="${esc(e.id)}">Errei de novo</button>`}<button class="sm ghost" data-a="e-del" data-id="${esc(e.id)}">Apagar</button></div></div>`};
 return header('Revisão','Caderno de erros',segs()+`<button class="pri" data-a="err-open">Novo erro</button>`)+`<div class="grid"><div class="c8"><div class="row" style="margin-bottom:14px"><label style="flex:1">Matéria<select id="fE"><option value="">Todas</option>${opts(MAT,fE)}</select></label><label style="flex:1">Causa<select id="fC"><option value="">Todas</option>${Object.entries(COD).map(([k,v])=>`<option value="${k}" ${k===fC?'selected':''}>${k} · ${v}</option>`).join('')}</select></label></div>
 <p class="sm"><a href="#" data-a="e-arq">${fArq?'Voltar às entradas ativas':'Ver arquivadas ('+nArq+')'}</a></p>
 ${all.length?all.map(card).join(''):`<div class="empty">${fArq?'Nenhuma entrada arquivada.':'Caderno vazio. Todo erro, chute e dúvida entra aqui.'}</div>`}</div>
 <div class="card c4"><h3>Causas dos erros</h3>${tot?Object.entries(COD).map(([k,v])=>`<div class="prog"><div class="nm"><span>${k} · ${v}</span><span class="mut">${cnt[k]||0}</span></div><div class="bar"><i class="${k==='C'?'r':''}" style="width:${(cnt[k]||0)/tot*100}%"></i></div><span class="pc">${Math.round((cnt[k]||0)/tot*100)}%</span></div>`).join('')+(((cnt.I||0)+(cnt.A||0))/tot>1/3?'<p class="red sm"><b>Mais de 1/3 dos erros é interpretação ou atenção: treine com simulados, não com mais teoria.</b></p>':''):'<p class="mut sm">Sem erros registrados.</p>'}<p class="xs mut" style="margin-top:12px">Cada entrada volta em dias diferentes, com intervalos crescentes (1, 7 e 30 dias). Três recuperações válidas arquivam; "Recordei" antes da hora fica no histórico e não conta. Errou de novo: volta no dia seguinte, mesmo se já estava arquivada.</p></div></div>`};
""")

# 8. registro de erro com contexto (aula, sessão e fonte preenchidas quando conhecidas) e recuperação espaçada
blk(" 'err-open'(){"," 'e-del'(b){",r""" 'err-open'(b){erroForm(b&&b.dataset&&b.dataset.aid?{aid:b.dataset.aid,ms:b.dataset.ms?1:0}:{})},
 'e-ok'(b){const e=S.erros.get(b.dataset.id);if(!e)return;const x=REV4.erroMarca(e,true,today(),P4());const st=errSt4({...e,...x});put('erros',{...e,...x});
  const h=st.hist[st.hist.length-1];toast(st.arq?'Terceira recuperação válida: entrada arquivada (o histórico fica).':h&&!h.conta?`Registrado, mas ainda não conta: a próxima recuperação válida é a partir de ${br(REV4.addR(st.due,-P4().errTol[Math.min(st.cont,2)]))}.`:`Recuperação ${st.cont}/3. Próxima: ${br(st.due)}.`)},
 'e-no'(b){const e=S.erros.get(b.dataset.id);if(!e)return;const x=REV4.erroMarca(e,false,today(),P4());put('erros',{...e,...x});toast(e.arq?'Entrada reativada: volta amanhã.':'Registrado: esta entrada volta amanhã.')},
 'e-arq'(){fArq=!fArq;render()},
""")
rep("""async function salvaSessao(sid,it){""",r"""/* novo erro: com aula conhecida (sessão, missão ou revisão), matéria, aula, data, sessão e fonte já vêm preenchidas.
   A regra e a pegadinha são do aluno; a causa não é deduzida. */
function erroForm(ctx){ctx=ctx||{};const M=ctx.ms?missao():null;const a=ctx.aid&&S.assuntos.get(ctx.aid);const sid=ctx.sid||(M&&M.sids&&M.sids.length?M.sids[M.sids.length-1]:null);const ss=sid&&S.sessoes.get(sid);
 const fonte=ctx.fonte||(ss?({revisao:'Revisão',questoes:'Questões',reforco:'Reforço',lei:'Lei seca',estudo:'Estudo'}[ss.tipo]||'Sessão')+' de '+br(ss.data):'');
 modal(`<h2>Novo erro</h2><p class="sm mut">No máximo 3 linhas. A regra certa, não a cópia da aula.${a?' Aula: <b>'+esc(a.nome)+'</b>.':''}</p><div class="f"><label>Matéria<select id="e-m">${opts(MAT,a?a.m:blocoAtual()?.m)}</select></label><label>Causa<select id="e-c">${Object.entries(COD).map(([k,v])=>`<option value="${k}">${k} · ${v}</option>`).join('')}</select></label><label class="w">Assunto<input id="e-a" list="dl-a2" value="${a?esc(a.nome):''}"></label><label class="w">A regra certa, em uma frase<textarea id="e-r"></textarea></label><label class="w">A pegadinha que te pegou<input id="e-p"></label><label class="w">Fonte (artigo, súmula, questão)<input id="e-f" value="${esc(fonte)}"></label></div><datalist id="dl-a2">${[...S.assuntos.values()].map(a=>`<option value="${esc(a.nome)}">`).join('')}</datalist>`,()=>{const r=val('e-r');if(!r){toast('Escreva a regra certa.');return false}
  const nome=val('e-a'),liga=a&&nome.trim().toLowerCase()===a.nome.trim().toLowerCase()&&val('e-m')===a.m;
  put('erros',{id:uid(),v:4,data:today(),m:val('e-m'),cod:val('e-c'),assunto:nome,regra:r,peg:val('e-p'),fonte:val('e-f'),acertos:0,...(liga?{aid:a.id}:{}),...(liga&&sid?{sid}:{}),...(ctx.ms&&M?{ms:M.id}:{})});toast('Salvo no caderno. Primeira recuperação: amanhã.')})}
async function salvaSessao(sid,it){""")

exec(open('/tmp/e21/e4/patch4b.py').read())
exec(open('/tmp/e21/e4/patch4c.py').read())
open(sys.argv[2],'w').write(s);print('ok',len(s))
