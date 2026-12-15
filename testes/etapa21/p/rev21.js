/* ---------- etapa 2.1: revisão como atividade única por aula ----------
   Conclui de uma vez as revisões agrupadas da aula. Cada uma guarda o seu escopo real (o trecho daquela data).
   Exige evidência: questões resolvidas ou recuperação ativa (escrever/explicar de memória). */
function revLinha(a,r){const sc=escopoRev(a,r);return`<li><div><span class="pill ${r.due<today()?'r':''}">R${r.n}</span> ${sc?esc(sc):r.leg?'revisão antiga (aula inteira)':'aula'}<div class="xs mut">${r.due<today()?'venceu em '+br(r.due):r.due>today()?'antecipada (vence em '+br(r.due)+')':'vence hoje'}</div></div></li>`}
function revModal(a,rs,ms,cb){const t=today(),sid='rv'+uid();
 const ld=a&&EA(a).lei&&EA(a).lei.lidas?`<p class="xs mut">Lei seca já lida desta aula: ${EA(a).lei.lidas} de ${EA(a).lei.tot} dispositivos. Pode revisar por ela também.</p>`:'';
 modal(`<h2>Revisão · ${esc(a.nome)}</h2><p class="sm mut">${esc(a.m)} ${a.gran?'· '+glink(a.gran,'Abrir PDF'):''}${TEC[a.gran]&&TEC[a.gran][0]?' · '+tlink(a.gran,'Caderno no TEC'):''}${leiUsavel(a)?' · <a href="#" data-a="lei-ler" data-id="'+esc(a.id)+'">Lei seca</a>':''}</p>
 <ul class="list">${rs.map(r=>revLinha(a,r)).join('')}</ul>${ld}
 <p class="xs mut">Revise sem reler tudo: tente lembrar primeiro e depois confira. Para concluir, informe as questões ou marque a recuperação ativa.</p>
 <div class="f"><label>Questões<input id="v-q" type="number" min="0" inputmode="numeric"></label><label>Acertos<input id="v-a" type="number" min="0" inputmode="numeric"></label><label>Minutos<input id="v-m" type="number" min="0" inputmode="numeric" value="${ms&&ms.min?ms.min:''}"></label>
 <label class="chk w"><input id="v-ra" type="checkbox"> Fiz a recuperação ativa (escrevi ou expliquei de memória antes de conferir)</label>
 <label class="w">Dificuldades (opcional)<input id="v-df" placeholder="Ex.: prazos do inquérito, competência por prerrogativa"></label></div>`,async()=>{
  const q=num('v-q')||0,ac=num('v-a')||0,min=num('v-m')||0,ra=$('#v-ra').checked,df=val('v-df');
  if(ac>q){toast('Acertos não podem passar das questões.');return false}
  if(!q&&!ra){toast('Para concluir a revisão, informe as questões resolvidas ou marque a recuperação ativa.');return false}
  const nv=rs.filter(r=>!r.leg),lg=rs.filter(r=>r.leg);
  const ses={id:sid,v:2,x:3,data:t,ts:Date.now(),tipo:'revisao',m:a.m,assunto:a.nome,aid:a.id,material:'',min,q,ac,...(q?{fin:'rev'}:{}),...(ra?{ra:true}:{}),...(df?{dif:df.slice(0,300)}:{}),fx:{rev:rs[0].n},
   ...(nv.length?{rs:{s:nv[0].s,n:nv[0].n},rl:nv.map(r=>({s:r.s,n:r.n}))}:{}),...(ms?{ms:ms.id}:{})};
  S.sessoes.set(sid,ses);EAC.clear();let feitas=0;
  const res=await mutDoc('assuntos',a.id,cur=>{if(!cur)return null;let y={...cur,...baseQ(cur)};
   for(const r of lg){const x=(y.revs||[]).find(x=>x.n===r.n&&!x.done);if(x){y=fechaRev(y,r.n,t,sid);feitas++}}
   for(const r of nv){const z=fechaRv(y,r,t,sid);if(z){y=z;feitas++}}
   if(!feitas)return null;const g=aggQ(y);return{...y,q:g.q,ac:g.ac}});
  if(!res){S.sessoes.delete(sid);EAC.clear();if(!feitas){toast('Estas revisões já estavam concluídas (em outro aparelho ou antes).');return}return false}
  put('sessoes',ses);EAC.clear();if(cb)cb(ses);
  const p=pct(ac,q);toast(p!=null&&p<70?`Revisão com ${p}%: a aula vai para o reforço.`:`Revisão concluída (${feitas} ${feitas>1?'itens':'item'}).`)},'Concluir revisão')}
function grpItem(g){const{a,rs}=g,t=today();return`<li><div><div>${rs.map(r=>`<span class="pill ${r.due<t?'r':''}">R${r.n}</span>`).join(' ')} ${esc(a.nome)}</div><div class="xs mut">${esc(a.m)} · ${esc(rs.map(r=>escopoRev(a,r)||(r.leg?'aula inteira':'')).filter(Boolean).join(' · '))}${g.due<t?' · atrasada desde '+br(g.due):''}${rs.some(r=>r.pend)?' · aguardando internet':''}</div></div><button class="sm" data-a="rev" data-id="${esc(a.id)}">Revisar</button></li>`}
