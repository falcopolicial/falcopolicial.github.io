function aulaOpts(m,sel){const L=[...S.assuntos.values()].filter(a=>a.m===m).sort((x,y)=>((x.o??1e4)-(y.o??1e4))||x.nome.localeCompare(y.nome));
 return`<option value="">— sem aula específica —</option>${L.map(a=>{const e=EA(a);return`<option value="${esc(a.id)}" ${a.id===sel?'selected':''}>${esc(a.nome)}${oficial(a)?'':' (manual)'} · ${e.leg?'legado':STN[e.st].toLowerCase()}${e.efT?' · '+e.pp+'%':''}</option>`}).join('')}<option value="__novo">+ Outro assunto (digitar)</option>`}
function regForm(it,s){const b=it?{m:it.m}:blocoAtual(),m0=s?s.m:b?.m;
 const pa=s?(s.aid&&S.assuntos.get(s.aid))||(s.assunto?findAssunto(s.m,s.assunto):null):it?((AUL[it.id]&&AUL[it.id].gran&&[...S.assuntos.values()].find(a=>a.gran===AUL[it.id].gran))||proxAula(it.m)):b&&proxAula(b.m);
 const d0=s?s.data:(it&&it.d&&it.d<today()?it.d:today()),e=pa?EA(pa):null;
 const mt0=s?(s.mt||''):(pa&&oficial(pa)?'pdf':'');
 const pi0=s?(s.pg?s.pg[0]:''):(e&&e.cont&&mt0==='pdf'?e.cont:''),pf0=s?(s.pg?s.pg[1]:''):'';
 const sel=(id,arr,v,dis)=>`<select id="${id}" ${dis?'disabled':''}>${arr.map(([k,t])=>`<option value="${k}" ${k===v?'selected':''}>${t}</option>`).join('')}</select>`;
 return`<h2>${s?'Editar sessão':'Registrar sessão'}</h2><p class="sm mut">${s?'Para trocar a matéria ou a aula, apague a sessão e registre de novo.':'Os minutos vêm do cronômetro. A aula e a página de continuidade já vêm da missão do dia.'}</p>
 <div class="f"><label>Tipo${sel('r-t',[['estudo','Estudo do bloco'],['revisao','Revisão'],['reforco','Reforço'],['questoes','Só questões'],['lei','Lei seca']],s?s.tipo:'estudo',!!s)}</label>
 <label>Data<input id="r-d" type="date" value="${d0}" max="${today()}" min="${add(today(),-30)}"></label>
 <label>Matéria<select id="r-m" ${s?'disabled':''}>${opts(MAT,m0)}</select></label>
 <label class="w">Aula / assunto<select id="r-aid" ${s?'disabled':''}>${aulaOpts(m0,pa?.id)}</select></label>
 <label class="w" id="r-al" hidden>Nome do assunto (fora do catálogo do Gran)<input id="r-a" value="${esc(s&&!pa?s.assunto||'':'')}" placeholder="Ex.: Lei 7.289/84, arts. 1 a 20"></label>
 <div class="w" id="r-info"></div>
 <label>Material da teoria${sel('r-mt',[['','Sem teoria nesta sessão'],['pdf','PDF principal (Gran)'],['sint','PDF sintético'],['out','Outro material']],mt0)}</label>
 <label class="r-pg">Página inicial<input id="r-pi" type="number" min="1" inputmode="numeric" value="${pi0}"></label>
 <label class="r-pg">Última página estudada<input id="r-pf" type="number" min="1" inputmode="numeric" value="${pf0}"></label>
 <label class="w" id="r-pl">Material / observação<input id="r-p" value="${esc(s?s.material||'':'')}" placeholder="Ex.: Lei seca, arts. 5º a 17"></label>
 <label class="chk w r-teo"><input id="r-ra" type="checkbox" ${s&&s.ra?'checked':''}> Fiz a recuperação ativa no fim (escrevi de memória, sem consultar)</label>
 <label class="chk w r-teo"><input id="r-tc" type="checkbox" ${s&&s.tc?'checked':''}> Concluí a teoria desta aula</label>
 <label class="chk w" id="r-tc2l" hidden><input id="r-tc2" type="checkbox" ${s&&s.tc?'checked':''}> <span></span></label>
 <label>Minutos<input id="r-min" type="number" min="0" inputmode="numeric" value="${s?s.min||'':Math.round(tm.acc/60)||''}"></label>
 <label>Questões<input id="r-q" type="number" min="0" inputmode="numeric" value="${s?s.q||'':''}"></label>
 <label>Acertos<input id="r-ac" type="number" min="0" inputmode="numeric" value="${s?s.ac||'':''}"></label>
 <label id="r-finl">Finalidade das questões${sel('r-fin',[...(s&&!s.fin?[['','Não informada (registro antigo)']]:[]),['fix','Fixação do que estudei'],['diag','Diagnóstico (antes da teoria)'],['rev','Revisão'],['ref','Reforço de dificuldade'],['prova','Treino de prova']],s?(s.fin||''):'')}</label>
 <label class="w" id="r-escl" hidden>Os números deste caderno valem para${sel('r-esc',[['aula','esta aula (sei que as questões são dela)'],['cad','o caderno inteiro (não sei separar por aula)']],s&&s.esc==='cad'?'cad':'aula')}</label>
 <label class="chk w" id="r-fxl" hidden><input id="r-fxc" type="checkbox" ${s&&s.fxc?'checked':''}> Concluí a fixação desta aula</label>
 ${s?'':`<label class="chk w"><input id="r-fim" type="checkbox" ${it&&it.ult===false?'':'checked'}> Concluí o bloco: avançar o ciclo (a aula continua de onde parei)</label>
 <label class="chk w" id="r-rvl" hidden><input id="r-rv" type="checkbox" checked> <span></span></label>`}
 <p class="xs w" id="r-hint" style="margin:0"></p></div>`}
/* aula escolhida no formulário (ou null); cria=true devolve {novo:nome} para assunto digitado */
function regAula(){const id=val('r-aid');if(id&&id!=='__novo')return S.assuntos.get(id)||null;if(id==='__novo'){const n=val('r-a');return n?(findAssunto(val('r-m'),n)||{novo:n}):null}return null}
/* revisão pendente da aula, para ligar a sessão de revisão à revisão certa */
function revPend(a,d){if(!a||a.novo)return null;const r=revsDe(a).filter(r=>!r.done&&r.due<=d).sort((x,y)=>x.n-y.n||x.due.localeCompare(y.due))[0];return r?{a,r}:null}
function regSync(){if(!$('#r-hint'))return;const t=val('r-t'),m=val('r-m'),d=val('r-d')||today(),b=blocoAtual(),fim=$('#r-fim')?.checked,edit=!$('#r-fim');
 const sa=$('#r-aid');if(!edit&&sa.dataset.m&&sa.dataset.m!==m){const p=proxAula(m);sa.innerHTML=aulaOpts(m,p?.id)}sa.dataset.m=m;
 $('#r-al').hidden=val('r-aid')!=='__novo';const a=regAula(),e=a&&!a.novo?EA(a):null,T=a&&!a.novo?totPag(a):null;
 /* valores sugeridos enquanto a pessoa não mexeu no campo */
 const smt=$('#r-mt');if(!edit&&!smt.dataset.t)smt.value=t==='estudo'?(a&&oficial(a)?'pdf':(a?'out':'')):t==='lei'?'out':'';
 const spi=$('#r-pi');if(!edit&&!spi.dataset.t)spi.value=smt.value==='pdf'&&e&&e.cont?e.cont:'';
 const sfi=$('#r-fin');if(!edit&&!sfi.dataset.t)sfi.value=t==='revisao'?'rev':t==='reforco'?'ref':(e&&(e.teo.length||e.leg||e.tc)||smt.value)?'fix':'diag';
 const mt=val('r-mt'),q=+val('r-q')||0,fin=val('r-fin');
 document.querySelectorAll('.r-pg').forEach(x=>x.hidden=mt!=='pdf');document.querySelectorAll('.r-teo').forEach(x=>x.hidden=!mt);
 $('#r-pl').hidden=mt==='pdf'&&!!T&&!val('r-p');
 $('#r-finl').hidden=!q;
 const outras=a&&!a.novo?cadOutras(a):[];$('#r-escl').hidden=!(q&&outras.length);
 const pi=+val('r-pi')||0,pf=+val('r-pf')||0;let cobDep=e?e.lidas:0;
 if(e&&e.efT&&mt==='pdf'&&pi&&pf&&pf>=pi)cobDep=plen(menos(clip(uni([...e.cob,[pi,pf]]),T),e.exc));
 const tcOn=$('#r-tc').checked&&!!mt,falt=e&&e.efT?e.efT-cobDep:null;
 $('#r-tc2l').hidden=!(tcOn&&(falt==null||falt>0));
 if(!$('#r-tc2l').hidden)$('#r-tc2l span').textContent=falt==null?'Confirmo que concluí a teoria (a FALCO não tem como medir as páginas deste material).':mt==='sint'?`Confirmo que concluí a teoria pelo sintético. O PDF principal continua com ${cobDep} de ${e.efT} páginas registradas.`:`Confirmo que concluí a teoria mesmo com ${falt} página(s) sem registro de leitura (ex.: exercícios, índice ou partes que não precisam ser lidas).`;
 $('#r-fxl').hidden=!(q&&fin==='fix'&&(e&&e.tc||tcOn));
 const rp=!edit&&t==='revisao'?revPend(a,d):null;if($('#r-rvl')){$('#r-rvl').hidden=!rp;if(rp)$('#r-rvl span').textContent=`Esta sessão conclui a R${rp.r.n} desta aula${rp.r.leg?' (revisão antiga)':''}${escopoRev(rp.a,rp.r)?' · '+escopoRev(rp.a,rp.r):''}`}
 let info='';if(e){const ou=outras.length?`<div class="xs tnota">Caderno do TEC compartilhado com: ${esc(outras.join('; '))}. Não lance os mesmos números duas vezes.</div>`:'';
  info=`<div class="xs mut">${stPill(e)} ${oficial(a)?'':'<span class="pill">assunto manual</span> '}${T?`${e.lidas} de ${e.efT} páginas lidas${e.cont?` · continuar na <b>p. ${e.cont}</b>`:' · todas as páginas registradas'}${e.lac.length?` · lacunas: ${pgTxt(e.lac)}`:''}`:'sem total de páginas'}${e.sint?` · ${e.sint} sessão(ões) no sintético`:''}</div>${a.gran?`<div class="xs" style="margin-top:4px">${glink(a.gran,'Abrir PDF')}${(a.res||[]).map(r=>' · '+glink(r,'sintético')).join('')}${TEC[a.gran]&&TEC[a.gran][0]?' · '+tlink(a.gran,'Caderno no TEC'):''}</div>${tnota(a.gran)}`:''}${ou}${e.leg?'<div class="xs tnota">Progresso antigo sem páginas: confirme em Estudo › Edital › Detalhes.</div>':''}`}
 $('#r-info').innerHTML=info;$('#r-tot')&&($('#r-tot').textContent=T?'de '+T:'');
 const h=[];if(t==='estudo'&&fim&&b&&b.m!==m)h.push(`O ciclo não vai avançar: o bloco atual é ${b.m}. Para pular o bloco, use Estudo › Ciclo.`);
 if(mt&&!a)h.push('Escolha a aula: teoria sem aula não entra no progresso.');
 if(mt==='pdf'&&T&&(pi>T||pf>T))h.push(`Esta aula tem ${T} páginas.`);
 if(mt==='pdf'&&T&&pi&&pf&&e&&cobDep===e.lidas&&pf>=pi)h.push('Essas páginas já estavam registradas: contam como releitura, não como avanço.');
 if(q&&fin==='fix'&&e&&!e.teo.length&&!e.leg&&!e.tc&&!mt)h.push('Fixação é para conteúdo já estudado. Sem teoria registrada desta aula, use “Diagnóstico”.');
 if(q&&fin==='diag')h.push('Diagnóstico não marca a aula como estudada e não gera revisão.');
 if(q&&e&&TEC[a.gran]&&TEC[a.gran][1]==='A')h.push('Caderno por abrangência: pode ter questões de conteúdo que você ainda não estudou.');
 if(mt==='sint')h.push('O sintético não conta páginas do PDF principal.');
 $('#r-hint').textContent=h.join(' ')}
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#dlgf')&&['r-a','r-d','r-pi','r-pf','r-q'].includes(e.target.id)){if(e.target.id==='r-pi')e.target.dataset.t=1;regSync()}});
document.addEventListener('change',e=>{const id=e.target.id;if(['r-mt','r-fin','r-pi'].includes(id))e.target.dataset.t=1;if(id==='r-aid'&&$('#r-pi'))delete $('#r-pi').dataset.t;if(['r-t','r-m','r-fim','r-d','r-aid','r-mt','r-fin','r-tc','r-q','r-pi','r-pf'].includes(id))regSync()});
/* lê e valida os campos novos; devolve {erro} ou os campos */
function regCampos(a,s0){const mt=val('r-mt')||null,q=num('r-q')||0,T=a&&!a.novo?totPag(a):null;let pg=null;
 if(mt&&!a)return{erro:'Escolha a aula estudada (teoria sem aula não entra no progresso).'};
 if(mt==='pdf'){let pi=num('r-pi');const pf=num('r-pf');if(pf==null&&!$('#r-pi').dataset.t)pi=null;if(pi!=null||pf!=null){if(pi==null||pf==null)return{erro:'Informe a página inicial e a última página.'};
  if(!Number.isInteger(pi)||!Number.isInteger(pf)||pi<1||pf<pi)return{erro:'Confira as páginas: a última precisa ser igual ou maior que a inicial.'};if(T&&pf>T)return{erro:`Esta aula tem ${T} páginas.`};pg=[pi,pf]}}
 const tc=!!mt&&$('#r-tc').checked;if(tc&&!$('#r-tc2l').hidden&&!$('#r-tc2').checked)return{erro:'Para concluir a teoria sem todas as páginas registradas, marque a confirmação.'};
 const fin=q?(val('r-fin')||null):null;const e=a&&!a.novo?EA(a):null;
 if(q&&fin==='fix'&&!mt&&(!a||(e&&!e.teo.filter(x=>!s0||x.id!==s0.id).length&&!e.leg&&!e.tc)))return{erro:'Fixação é para conteúdo já estudado. Sem teoria registrada desta aula, escolha “Diagnóstico”.'};
 const esc2=q&&a&&!a.novo&&cadOutras(a).length&&val('r-esc')==='cad'?'cad':null;
 return{mt,pg,tc,ra:!!mt&&$('#r-ra').checked,fin,fxc:!!q&&fin==='fix'&&!$('#r-fxl').hidden&&$('#r-fxc').checked,esc:esc2,cad:esc2?cadDe(a.gran):null}}
const v3=(s,c)=>{const o={...s,x:3,mt:c.mt,pg:c.pg,tc:c.tc,ra:c.ra,fin:c.fin,fxc:c.fxc,esc:c.esc,cad:c.cad};for(const k of['mt','pg','fin','esc','cad'])if(o[k]==null)delete o[k];for(const k of['tc','ra','fxc'])if(!o[k])delete o[k];return o};
let PI=null,REDT='';
function setOk(id,v,ex){const p=plano();if(!p||p.tmp)return;patchCfg({['planoMarks.'+id]:{...(ex||{}),ok:v?1:0,ts:Date.now()}})}
/* conclui a revisão antiga n de um registro de assunto (sem duplicar se já estiver feita) */
function fechaRev(n,r,d,sid){const revs=(n.revs||[]).map(x=>x.n===r&&!x.done?{...x,done:d,...(sid?{sid}:{})}:x);if(r>=3&&!revs.some(x=>x.n===r+1))revs.push({n:r+1,due:add(d,45),de:sid||null});return{...n,revs}}
/* conclui a revisão n de uma série da etapa 2 (registro em rvd; sem duplicar) */
function fechaRv(n,r,d,sid){const L=n.rvd||[];if(L.some(x=>x.n===r.n&&(x.s===r.s||(x.ses||[]).some(y=>(r.ses||[]).includes(y)))))return null;return{...n,rvd:[...L,{s:r.s,ses:r.ses||[],n:r.n,done:d,sid:sid||null,...(r.spg&&r.spg.length?{pg:r.spg.map(([de,ate])=>({de,ate}))}:{})}]}}
const baseQ=a=>a.qBase==null?{qBase:+a.q||0,acBase:+a.ac||0}:{};
/* grava uma sessão nova (ou reenvio da mesma operação, com o mesmo id) */
async function salvaSessao(sid,it){const m=val('r-m'),min=num('r-min')||0,q=num('r-q')||0,ac=num('r-ac')||0,tipo=val('r-t'),mat=val('r-p'),fim=$('#r-fim').checked,d=val('r-d')||today();
 if(!min&&!q){toast('Informe os minutos ou as questões.');return false}if(ac>q){toast('Acertos não podem passar das questões.');return false}
 if(d>today()||d<add(today(),-30)){toast('A data precisa estar entre os últimos 30 dias e hoje.');return false}
 let a=regAula();const c=regCampos(a,null);if(c.erro){toast(c.erro);return false}
 const prev=S.sessoes.get(sid)||SY.out['sessoes/'+sid]?.obj;const fx=prev?.fx?{...prev.fx}:{};
 const rv=tipo==='revisao'&&$('#r-rv')&&!$('#r-rvl').hidden&&$('#r-rv').checked?revPend(a,d):null;
 if(a&&a.novo){a={id:uid(),m,nome:a.novo,material:'',q:0,ac:0,qBase:0,acBase:0,revs:[]};put('assuntos',a)}
 const s=v3({id:sid,v:2,data:d,ts:prev?.ts||Date.now(),tipo,m,assunto:a?.nome||'',aid:a?.id||null,material:mat,min,q,ac,item:it?.id||null,fx},c);
 if(rv)s.rs={s:rv.r.s,n:rv.r.n};
 S.sessoes.set(sid,s);EAC.clear();
 if(a){const r=await mutDoc('assuntos',a.id,cur=>{let n={...(cur||a)};Object.assign(n,baseQ(n));
   if(!prev&&rv){if(rv.r.leg){const x=(n.revs||[]).find(x=>x.n===rv.r.n&&!x.done);if(x){n=fechaRev(n,rv.r.n,d,sid);fx.rev=rv.r.n}}else{const y=fechaRv(n,rv.r,d,sid);if(y){n=y;fx.rev=rv.r.n}}}
   const g=aggQ({...n});return{...n,q:g.q,ac:g.ac}});
  if(r===null){S.sessoes.delete(sid);EAC.clear();return false}}
 if(!fx.rev)delete s.rs;
 /* plano: a sessão marca o item clicado, ou o 1º bloco da mesma matéria naquele dia; a marca fica ligada à sessão */
 const ex={aula:a?.nome||'',gid:a?.gran||null,ref:'sessoes/'+sid};
 if(!prev){if(it&&it.id&&it.d){setOk(it.id,1,ex);s.item=it.id}else if(tipo==='estudo'||tipo==='questoes')s.item=marcarPlano(m,d,ex)}
 /* ciclo: só avança se a sessão for da matéria do bloco atual, e uma vez por sessão */
 const b=blocoAtual();
 if(!prev&&tipo==='estudo'&&fim&&b){if(b.m===m){const de=b.i,len=ciclo().length;const p=await mutCfg(cur=>{const L=(cur?.ciclo||[]).length;if(!L||L!==len||((cur.pos||0)%L)!==de)return null;const np=(de+1)%L;return{pos:np,voltas:(cur.voltas||0)+(np===0?1:0),posTs:Date.now()}});if(p)fx.av={de,len};else toast('O ciclo já tinha mudado (outro aparelho ou ajuste). Ele não foi avançado de novo.')}
  else toast(`Sessão salva. O ciclo não avançou: o bloco atual é ${b.m}.`)}
 s.fx=fx;put('sessoes',s);
 tm.on=false;tm.acc=0;tm.left=tm.foco*60;tm.fase='foco';render();
 const p=pct(ac,q),e=a?EA(a):null;
 if(!(tipo==='estudo'&&fim&&b&&b.m!==m))toast((p==null?'Sessão salva.':`Sessão salva: ${p}%.${c.fin==='diag'?' Diagnóstico registrado.':' '+decisao(p)+'.'}`)+(e&&c.mt==='pdf'&&e.efT?` ${e.lidas}/${e.efT} páginas${e.tc?' · teoria concluída':e.cont?' · próxima: p. '+e.cont:''}.`:''))}
/* consequências de apagar ou trocar uma sessão: compara o estado da aula com e sem ela */
function difAula(a,s,novo){if(!a)return[];const ant=EA(a);const old=S.sessoes.get(s.id);if(novo)S.sessoes.set(s.id,novo);else S.sessoes.delete(s.id);EAC.clear();const dep=EA(a);
 const pa=revsDe(a).filter(r=>!r.done&&!r.leg).length;if(old)S.sessoes.set(s.id,old);else S.sessoes.delete(s.id);EAC.clear();const pb=revsDe(a).filter(r=>!r.done&&!r.leg).length;
 const out=[];if(ant.efT&&ant.lidas!==dep.lidas)out.push(`Páginas lidas de “${a.nome}”: ${ant.lidas} → ${dep.lidas} de ${dep.efT}.`);
 if(ant.st!==dep.st||ant.leg!==dep.leg)out.push(`Estado de “${a.nome}”: ${ant.leg?'legado':STN[ant.st]} → ${dep.leg?'legado':STN[dep.st]}.`);
 if(pa!==pb)out.push(`Revisões pendentes desta aula: ${pb} → ${pa}.`);
 if((a.rvd||[]).length)out.push('Revisões já feitas continuam no histórico.');
 if(ant.cont!==dep.cont&&dep.cont)out.push(`Página de continuidade: p. ${dep.cont}.`);return out}
function efeitosApagar(s){const out=[],acts=[];const a=s.aid?S.assuntos.get(s.aid):(s.assunto?findAssunto(s.m,s.assunto):null);
 out.push(`Saem ${hfmt(+s.min||0)} e ${s.q||0} questões (${s.ac||0} acertos) das horas, do acerto e da sequência.`);
 if(a){const outras=[...S.sessoes.values()].filter(x=>x.id!==s.id&&(x.aid===a.id||(!x.aid&&x.m===a.m&&(x.assunto||'').trim().toLowerCase()===a.nome.trim().toLowerCase()))&&(x.tipo==='estudo'||x.tipo==='questoes'));
  const criou=s.fx?.estudado||(!s.v&&a.estudado&&a.estudado===s.data&&(s.tipo==='estudo'||s.tipo==='questoes'));
  if(criou&&a.estudado){const feitas=(a.revs||[]).filter(r=>r.done&&r.n<=3);
   if(outras.length)out.push(`“${a.nome}” mantém a marcação antiga (há outra sessão dele).`);
   else if(feitas.length)out.push(`“${a.nome}” mantém a marcação antiga: ${feitas.map(r=>'R'+r.n).join(', ')} já foi feita.`);
   else{out.push(`A marcação antiga de “${a.nome}” é retirada, com as revisões antigas pendentes.`);acts.push(n=>{const x={...n};delete x.estudado;x.revs=(x.revs||[]).filter(r=>r.done);return x})}}
  if(s.fx?.rev&&!s.rs){const r=(a.revs||[]).find(r=>r.n===s.fx.rev);if(r&&r.sid===s.id){out.push(`A R${s.fx.rev} de “${a.nome}” volta a ficar pendente.`);acts.push(n=>({...n,revs:(n.revs||[]).filter(x=>!(x.n===s.fx.rev+1&&!x.done&&x.de===s.id)).map(x=>x.n===s.fx.rev&&x.sid===s.id?(({done,sid,...y})=>y)(x):x)}))}}
  if(s.rs&&(a.rvd||[]).some(x=>x.sid===s.id)){out.push(`A R${s.rs.n} de “${a.nome}” volta a ficar pendente (esta sessão era a revisão).`);acts.push(n=>({...n,rvd:(n.rvd||[]).filter(x=>x.sid!==s.id)}))}
  if(!s.v)acts.push(n=>{const b=baseQ(n);const qb=(b.qBase??n.qBase)-(+s.q||0),ab=(b.acBase??n.acBase)-(+s.ac||0);return{...n,qBase:qb,acBase:ab}});
  out.push(...difAula(a,s,null))}
 const mk=s.item&&(cfg()?.planoMarks||{})[s.item];if(mk&&mk.ref==='sessoes/'+s.id)out.push('O bloco do plano ligado a ela volta a ficar pendente.');
 let ciclo2=null;if(s.fx?.av){const L=ciclo().length,cur=(cfg().pos||0)%Math.max(1,L);if(L===s.fx.av.len&&cur===(s.fx.av.de+1)%L){out.push(`O ciclo volta para o bloco ${s.fx.av.de+1}.`);ciclo2=s.fx.av}else out.push('O ciclo já andou depois desta sessão e não é mexido. Ajuste em Estudo › Ciclo se precisar.')}
 return{out,run:async()=>{del('sessoes',s.id);EAC.clear();
  if(a)await mutDoc('assuntos',a.id,n=>{if(!n)return null;let x={...n,...baseQ(n)};x.qBase=x.qBase??0;acts.forEach(f=>x=f(x));S.sessoes.delete(s.id);const g=aggQ(x);return{...x,q:g.q,ac:g.ac}});
  if(ciclo2)await mutCfg(cur=>{const L=(cur?.ciclo||[]).length;if(L!==ciclo2.len||((cur.pos||0)%L)!==(ciclo2.de+1)%L)return null;return{pos:ciclo2.de,voltas:Math.max(0,(cur.voltas||0)-((ciclo2.de+1)%L===0?1:0)),posTs:Date.now()}});
  toast('Sessão apagada.')}}}
/* edição: data, minutos, questões, acertos, páginas, material e marcações. Matéria/aula: apagar e registrar de novo. */
async function salvaEdicao(s0){const d=val('r-d')||s0.data,min=num('r-min')||0,q=num('r-q')||0,ac=num('r-ac')||0,mat=val('r-p');
 if(!min&&!q){toast('Informe os minutos ou as questões.');return false}if(ac>q){toast('Acertos não podem passar das questões.');return false}
 if(d>today()||d<add(today(),-30)&&d!==s0.data){toast('A data precisa estar entre os últimos 30 dias e hoje.');return false}
 const a=s0.aid?S.assuntos.get(s0.aid):(s0.assunto?findAssunto(s0.m,s0.assunto):null);
 const c=regCampos(a,s0);if(c.erro){toast(c.erro);return false}
 let s={...s0,v:2,aid:a?.id||s0.aid||null,data:d,min,q,ac,material:mat,ed:Date.now()};
 if(s0.x===3||c.mt||c.fin){s=v3(s,c);if(s0.rs)s.rs=s0.rs}
 if(a){const old=s0;const r=await mutDoc('assuntos',a.id,n=>{if(!n)return null;let x={...n,...baseQ(n)};
   if(!old.v){x.qBase-=(+old.q||0);x.acBase-=(+old.ac||0)}
   if(s.fx?.estudado&&d!==old.data&&x.estudado===old.data){x.estudado=d;const dt={1:1,2:7,3:30};x.revs=(x.revs||[]).map(r=>!r.done&&(s.fx.revs||[]).includes(r.n)?{...r,due:add(d,dt[r.n])}:r);s.fx={...s.fx,estudado:d}}
   if(s.rs&&d!==old.data)x.rvd=(x.rvd||[]).map(y=>y.sid===s.id?{...y,done:d}:y);
   S.sessoes.set(s.id,s);EAC.clear();const g=aggQ(x);return{...x,q:g.q,ac:g.ac}});if(r===null){S.sessoes.set(s0.id,s0);EAC.clear();return false}}
 put('sessoes',s);toast('Sessão corrigida. Páginas, estado da aula, revisões, horas e acerto recalculados.')}
