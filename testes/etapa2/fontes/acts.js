 'au-det'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;if($('#dlg').open)$('#dlg').close();modal(auDet(a),()=>{},'Fechar')},
 async 'lg-pag'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const T=totPag(a),p=num('lg-p');if(!p||!Number.isInteger(p)||p<1||(T&&p>T))return toast(T?`Informe uma página entre 1 e ${T}.`:'Informe a página.');
  const r=await mutDoc('assuntos',a.id,n=>n?{...n,lp:{ate:p,d:today(),por:'legado'}}:null);if(r){EAC.clear();toast(`Registrado: páginas 1 a ${p} lidas (informado por você).`);A['au-det'](b)}},
 'lg-tc'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;$('#dlg').close();confirmar(`Confirmar que você concluiu a teoria de “${a.nome}”? A FALCO não tem o registro das páginas lidas: a conclusão fica marcada como informada por você.`,async()=>{const r=await mutDoc('assuntos',a.id,n=>n?{...n,tc:{d:today(),por:'legado'}}:null);if(r){EAC.clear();toast('Teoria marcada como concluída.')}else return false})},
 'lg-no'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;$('#dlg').close();confirmar(`Marcar “${a.nome}” como não estudada? As sessões e as revisões antigas continuam guardadas no histórico; a aula volta para “não iniciado”.`,async()=>{const r=await mutDoc('assuntos',a.id,n=>n?{...n,ln:{d:today()}}:null);if(r){EAC.clear();toast('Aula marcada como não iniciada.')}else return false})},
 'tc-man'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const e=EA(a);$('#dlg').close();confirmar(`Marcar a teoria de “${a.nome}” como concluída?${e.efT?` Há ${e.lidas} de ${e.efT} páginas registradas; as outras não serão dadas como lidas.`:''}`,async()=>{const r=await mutDoc('assuntos',a.id,n=>n?{...n,tc:{d:today(),por:'manual'}}:null);if(r){EAC.clear();toast('Teoria concluída.')}else return false})},
 async 'tc-des'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const r=await mutDoc('assuntos',a.id,n=>{if(!n)return null;const x={...n};delete x.tc;return x});if(r){EAC.clear();toast('Conclusão manual desfeita.');A['au-det'](b)}},
 async 'px-add'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const T=totPag(a),de=num('px-de'),ate=num('px-ate');
  if(!de||!ate||!Number.isInteger(de)||!Number.isInteger(ate)||de<1||ate<de||(T&&ate>T))return toast(`Confira o intervalo (1 a ${T}).`);
  const r=await mutDoc('assuntos',a.id,n=>n?{...n,px:[...(n.px||[]),{de,ate,mot:val('px-m')}]}:null);if(r){EAC.clear();toast('Intervalo retirado do total de páginas.');A['au-det'](b)}},
 async 'px-del'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const i=+b.dataset.i,alvo=(a.px||[])[i];if(!alvo)return;
  const r=await mutDoc('assuntos',a.id,n=>n?{...n,px:(n.px||[]).filter(x=>!(x.de===alvo.de&&x.ate===alvo.ate&&x.mot===alvo.mot))}:null);if(r){EAC.clear();A['au-det'](b)}},
 rev(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const n=+b.dataset.n,sk=b.dataset.s||'L';const r=revsDe(a).find(x=>x.n===n&&x.s===sk&&!x.done);if(!r)return toast('Esta revisão já estava concluída.');
  const sid='rv'+(sk==='L'?a.id:sk)+'n'+n,sc=escopoRev(a,r);
  modal(`<h2>R${n} · ${esc(a.nome)}</h2><p class="sm mut">${esc(a.m)}${sc?' · revisar: '+esc(sc):''} ${a.gran?'· '+glink(a.gran,'Abrir PDF'):''}${TEC[a.gran]&&TEC[a.gran][0]?' · '+tlink(a.gran,'Caderno no TEC'):''}</p>${TEC[a.gran]&&TEC[a.gran][0]?'<p class="xs mut">Resolva no TEC e lance aqui os números que o caderno mostrar (resolvidas e acertos).</p>':''}<div class="f"><label>Questões<input id="v-q" type="number" min="0" inputmode="numeric"></label><label>Acertos<input id="v-a" type="number" min="0" inputmode="numeric"></label><label>Minutos<input id="v-m" type="number" min="0" inputmode="numeric"></label></div>`,async()=>{
   const q=num('v-q')||0,ac=num('v-a')||0,min=num('v-m')||0,t=today();if(ac>q){toast('Acertos não podem passar das questões.');return false}
   const ses=(q||min)?{id:sid,v:2,x:3,data:t,ts:Date.now(),tipo:'revisao',m:a.m,assunto:a.nome,aid:a.id,material:'',min,q,ac,...(q?{fin:'rev'}:{}),fx:{rev:n},...(r.leg?{}:{rs:{s:r.s,n}})}:null;
   const ja=S.sessoes.get(sid);if(ses){S.sessoes.set(sid,ses);EAC.clear()}
   let feita=false;const res=await mutDoc('assuntos',a.id,cur=>{if(!cur)return null;let y={...cur,...baseQ(cur)};
    if(r.leg){const x=(cur.revs||[]).find(x=>x.n===n);if(!x||x.done){feita=true;return null}y=fechaRev(y,n,t,ses?sid:null)}
    else{const z=fechaRv(y,r,t,ses?sid:null);if(!z){feita=true;return null}y=z}
    const g=aggQ(y);return{...y,q:g.q,ac:g.ac}});
   if(!res){if(ses&&!ja){S.sessoes.delete(sid);EAC.clear()}if(feita){toast('Esta revisão já estava concluída (em outro aparelho ou antes).');return}return false}
   if(ses)put('sessoes',ses);EAC.clear();
   const p=pct(ac,q);toast(p!=null&&p<70?`R${n} com ${p}%: vai para o reforço.`:'Revisão concluída.')},'Concluir revisão')},
