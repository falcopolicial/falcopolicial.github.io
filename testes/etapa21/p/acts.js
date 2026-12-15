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
 rev(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const t=today();let rs;
  if(b.dataset.n){const r=revsDe(a).find(x=>x.n===+b.dataset.n&&x.s===(b.dataset.s||'L')&&!x.done);if(!r)return toast('Esta revisão já estava concluída.');rs=[r]}
  else{const g=revGrupos(t).find(x=>x.a.id===a.id);if(!g)return toast('Nenhuma revisão desta aula vence hoje.');rs=g.rs}
  revModal(a,rs,null)},


 'ms-ini'(){if(!missao())msNova();render()},
 'ms-go'(b){const M=missao();if(!M)return;const i=+b.dataset.i;if(M.at!=null&&M.at!==i&&M.et[M.at].st==='pend'&&M.et[M.at].seg>=60)toast('A etapa anterior ficou com o tempo guardado. Conclua-a quando terminar.');M.at=i;M.on=true;M.last=Date.now();msSalva();render()},
 'ms-pause'(){const M=missao();if(!M)return;M.on=!M.on;M.last=Date.now();msSalva();render()},
 'ms-skip'(b){const M=missao();if(!M)return;const x=M.et[+b.dataset.i];if(x){x.st='skip';if(M.at===x.i){M.at=null;M.on=false}}msSalva();render()},
 'ms-fim'(b){msConclui(+b.dataset.i)},
 'ms-end'(){msEncerra()},
 'lei-ler'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;if($('#dlg').open)$('#dlg').close();leiLer(a)},
 'lei-reg'(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;$('#dlg').close();const M=missao(),x=M&&M.et.find(x=>x.t==='lei'&&x.aid===a.id&&x.st==='pend');
  if(x){msConclui(x.i);return}const sid=uid();PI=null;modal(regForm(null,null,{tipo:'lei',aid:a.id,m:a.m}),()=>salvaSessao(sid,null));regSync()},
 'lei-todos'(){document.querySelectorAll('input[name=ld]').forEach(x=>x.checked=true)},
