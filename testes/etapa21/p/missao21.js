/* ---------- etapa 2.1: missão guiada ----------
   A missão nasce do bloco atual do ciclo e guarda, do início ao fim, a matéria, a aula, o PDF, o caderno, a lei
   e o plano. Cada etapa concluída vira uma sessão salva na hora (interromper não perde nada). O estado da
   missão fica neste aparelho (sobrevive a atualizar a página e a ir ao Gran ou ao TEC).
   Abrir um material não registra nada: só conta o que você confirmar ao concluir a etapa. */
const MSK=()=>'falco_ms_'+(SY.uid||'local');
let MS=null;
function missao(){if(MS)return MS;try{MS=JSON.parse(localStorage.getItem(MSK())||'null')}catch(e){MS=null}return MS}
function msSalva(){try{MS?localStorage.setItem(MSK(),JSON.stringify(MS)):localStorage.removeItem(MSK())}catch(e){}}
const ETN={rev:'Revisão',pdf:'Estudo do PDF',lei:'Leitura da lei seca',q:'Questões',fixp:'Fixação pendente',ref:'Reforço'};
/* etapas aplicáveis ao bloco (possibilidades, não obrigação) */
function msEtapas(m){const a=proxAula(m),E=[];
 revGrupos().filter(g=>g.a.m===m).slice(0,3).forEach(g=>E.push({t:'rev',aid:g.a.id}));
 if(a){const e=EA(a);
  if(!e.tc)E.push({t:'pdf',aid:a.id});
  if(leiConf(a))E.push({t:'lei',aid:a.id});
  if(TEC[a.gran]&&TEC[a.gran][0])E.push({t:'q',aid:a.id})}
 const fp=ordAulas(m).filter(x=>x!==a&&EA(x).fixPend)[0];if(fp)E.push({t:'fixp',aid:fp.id,fin:'fix'});
 const rf=fila().filter(x=>x.m===m&&(!a||x.id!==a.id))[0];if(rf)E.push({t:'ref',aid:rf.id,fin:'ref'});
 return E.map((x,i)=>({...x,i,st:'pend',seg:0}))}
function msNova(){const b=blocoAtual();if(!b)return null;const it=itemHoje(b.m),a=proxAula(b.m);
 MS={id:'ms'+uid(),ini:Date.now(),d:today(),m:b.m,bi:b.i,len:ciclo().length,h:b.h,aid:a?.id||null,gran:a?.gran||null,it:it?.id||null,et:msEtapas(b.m),at:null,on:false,last:0,sids:[]};msSalva();return MS}
function itemHoje(m){const p=plano();const L=(p?.itens||{})[today()]||[];return L.find(x=>x.t==='bl'&&!x.ok&&!x.mov&&x.m===m)||null}
/* relógio (ajuste 2.1): conta pelo relógio do aparelho enquanto a etapa estiver em andamento, mesmo com a FALCO em
   segundo plano (você pode estar no PDF baixado, no Gran ou no TEC). Não há pausa automática por inatividade.
   Proteções: só uma etapa conta por vez; a pausa é manual; o tempo é conferido e pode ser corrigido ao concluir. */
function msTick(){const M=missao();if(!M||!M.on||M.at==null)return;const now=Date.now(),dt=(now-M.last)/1000;M.last=now;
 if(dt>0)M.et[M.at].seg+=dt;
 msSalva();const el=$('#ms-clk');if(el)el.textContent=mmss(M.et[M.at].seg);const tt=$('#ms-tot');if(tt)tt.textContent=hfmt(Math.round(msTotal()/60))}
setInterval(msTick,1000);
const mmss=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h?h+':'+pad(m):m)+':'+pad(s%60)};
const msTotal=()=>(missao()?.et||[]).reduce((s,x)=>s+x.seg,0);
const msMin=x=>Math.max(1,Math.round(x.seg/60));
/* objetivo de cada etapa, em uma linha */
/* finalidade das questões decidida na hora: depois da teoria desta missão já é fixação */
const msFin=x=>{if(x.fin)return x.fin;const e=EA(S.assuntos.get(x.aid));return e&&(e.teo.length||e.tc||e.leg)?'fix':'diag'};
function msObj(x){const a=S.assuntos.get(x.aid);if(!a)return'';const e=EA(a);
 if(x.t==='pdf')return e.efT?(e.st==='ni'?`Comece na p. ${e.cont||1} · ${e.efT} páginas`:`Continue na p. ${e.cont} · ${e.lidas} de ${e.efT} lidas`):'Estudar a teoria';
 if(x.t==='lei')return`${leiResumo(a)}${e.lei&&e.lei.lidas?` · ${e.lei.lidas} já lidos`:''}`;
 if(x.t==='q')return msFin(x)==='diag'?'Diagnóstico: questões antes da teoria (não marca a aula como estudada)':'Fixação do que você estudou'+(cadOutras(a).length?' · caderno compartilhado':'');
 if(x.t==='rev'){const g=revGrupos().find(g=>g.a.id===a.id);return g?g.rs.map(r=>'R'+r.n+(escopoRev(a,r)?' '+escopoRev(a,r):'')).join(' · '):'Concluída'}
 if(x.t==='fixp')return'Teoria concluída sem fixação registrada';
 if(x.t==='ref'){const f=fila().find(f=>f.id===a.id);return f?`${pct(f.ac,f.q)}% de acerto · +${metaRef(pct(f.ac,f.q))} questões`:''}return''}
function msLinks(x){const a=S.assuntos.get(x.aid);if(!a)return'';const L=[];
 if(['pdf','rev'].includes(x.t)&&a.gran)L.push(glink(a.gran,'Abrir PDF'));
 if(['lei','rev','pdf'].includes(x.t)&&leiUsavel(a))L.push(`<a href="#" data-a="lei-ler" data-id="${esc(a.id)}">Lei seca</a>`);
 if(['q','fixp','ref','rev'].includes(x.t)&&TEC[a.gran]&&TEC[a.gran][0])L.push(tlink(a.gran,'Questões no TEC'));
 return L.join(' · ')}
/* cartão da missão no painel */
function missaoCard(b){const M=missao();const ativa=M&&M.d===today()?M:(M?M:null);
 if(!b)return'<p>Monte seu ciclo em Ajustes.</p>';
 const pa=proxAula(b.m);
 const cab=`<div class="lab">${esc(FASES[cfg().fase??1])} · bloco ${b.i+1} de ${ciclo().length} · volta ${(cfg().voltas||0)+1}</div><div class="mat">${esc(b.m)}</div>`;
 if(!ativa||ativa.m!==b.m&&ativa.bi!==b.i){const E=msEtapas(b.m),L=pa?leiDe(pa):null;
  return cab+`<div class="meta"><span>${String(b.h).replace('.',',')} h previstas</span><span>${E.length?E.map(x=>ETN[x.t]).join(' · '):'Sem atividade sugerida'}</span></div>
  ${pa?pdfBox(pa):'<p class="mut">Sem PDF cadastrado para esta matéria. Importe as aulas em Estudo › Edital.</p>'}
  ${pa&&L&&!leiUsavel(pa)&&L.c!=='N'?`<p class="xs mut">Lei seca: ${esc(LEIC[L.c].toLowerCase())}. ${esc(L.o)}</p>`:''}
  ${pa&&!(TEC[pa.gran]&&TEC[pa.gran][0])&&pa.gran?'<p class="xs mut">Esta aula não tem caderno no TEC: as questões ficam para o reforço ou o simulado.</p>':''}
  <div class="row" style="gap:12px"><button class="pri" data-a="ms-ini">Iniciar missão</button><a href="#" class="sm" data-a="reg-open">Registrar outra atividade</a></div>`}
 const M2=ativa,a=S.assuntos.get(M2.aid),feitas=M2.et.filter(x=>x.st==='ok').length;
 return cab+`<div class="meta"><span>Missão em andamento · <span id="ms-tot">${hfmt(Math.round(msTotal()/60))}</span> agora${parcBloco()?` · ${hfmt(parcBloco())} já registradas neste bloco`:''} · bloco de ${String(M2.h).replace('.',',')} h</span><span>${feitas} de ${M2.et.length} etapas</span></div>
 ${a?pdfBox(a):''}
 <ol class="ms-et">${M2.et.map((x,i)=>{const au=S.assuntos.get(x.aid),on=M2.at===i;return`<li class="${x.st} ${on?'on':''}"><div class="ms-l"><div><b>${ETN[x.t]}</b>${au&&au.id!==M2.aid?' · '+esc(au.nome):''}${x.st==='ok'?' <span class="pill g">feito</span>':x.st==='skip'?' <span class="pill">pulado</span>':''}</div><div class="xs mut">${esc(msObj(x))}</div><div class="xs">${msLinks(x)}</div></div>
  <div class="ms-b">${x.st==='pend'?(on?`<span class="clk" id="ms-clk">${mmss(x.seg)}</span><button class="sm" data-a="ms-pause">${M2.on?'Pausar':'Continuar'}</button><button class="sm pri" data-a="ms-fim" data-i="${i}">Concluir etapa</button><button class="sm ghost" data-a="ms-skip" data-i="${i}">Pular</button>`:`<button class="sm" data-a="ms-go" data-i="${i}">Começar</button><button class="sm ghost" data-a="ms-skip" data-i="${i}">Pular</button>`):x.seg?`<span class="xs mut">${hfmt(msMin(x))}</span>`:''}</div></li>`}).join('')}</ol>
 <div class="row" style="gap:12px;margin-top:12px"><button class="pri" data-a="ms-end">Encerrar missão</button><a href="#" class="sm" data-a="reg-open">Registrar outra atividade</a></div>
 <p class="xs mut" style="margin-top:8px">Pode sair para o Gran, o TEC ou o PDF baixado e voltar: o tempo da etapa em andamento continua contando até você pausar ou concluir.</p>`}
/* ---------- conclusão de cada etapa: pede só o que a FALCO não sabe ---------- */
function msForm(x){const a=S.assuntos.get(x.aid),e=EA(a),min=msMin(x),T=e.T;
 const tmin=`<label>Minutos<input id="g-min" type="number" min="0" inputmode="numeric" value="${min}"></label>${min>180?`<p class="xs tnota w">O cronômetro ficou ligado ${hfmt(min)}. Se parou no meio, corrija os minutos para o tempo que você estudou de fato.</p>`:''}`;
 if(x.t==='pdf')return`<h2>Estudo do PDF · ${esc(a.nome)}</h2><p class="sm mut">${e.efT?`Você começou na p. ${e.cont||1}. ${e.lidas} de ${e.efT} páginas já registradas.`:'Esta aula não tem total de páginas.'}</p>
  <div class="f"><label>Até que página você estudou?${T?` (de ${T})`:''}<input id="g-pf" type="number" min="1" ${T?'max="'+T+'"':''} inputmode="numeric" autofocus></label>${tmin}
  <label class="chk w"><input id="g-ra" type="checkbox"> Fiz a recuperação ativa no fim (escrevi de memória, sem consultar)</label>
  <details class="w"><summary class="sm">Mais opções</summary><div class="f" style="margin-top:8px">
   <label>Página inicial<input id="g-pi" type="number" min="1" inputmode="numeric" value="${e.cont||1}"></label>
   <label>Material<select id="g-mt"><option value="pdf">PDF principal (Gran)</option><option value="sint">PDF sintético</option><option value="out">Outro material</option></select></label>
   <label class="chk w"><input id="g-tc" type="checkbox"> Concluí a teoria desta aula mesmo sem registrar todas as páginas</label>
   <label class="w">Observação<input id="g-ob" placeholder="Ex.: pulei as questões comentadas"></label></div></details></div>`;
 if(x.t==='lei')return`<h2>Lei seca · ${esc(a.nome)}</h2><p class="sm mut">Marque só o que você leu de verdade. A leitura da lei não mexe nas páginas do PDF.</p><div class="f">${leiCampos(a,[])}${tmin}</div>`;
 const fin=msFin(x),ou=cadOutras(a);
 return`<h2>${ETN[x.t]} · ${esc(a.nome)}</h2><p class="sm mut">${esc({fix:'Fixação do conteúdo estudado',diag:'Diagnóstico: não marca a aula como estudada e não gera revisão',ref:'Reforço de dificuldade'}[fin]||'')}. Lance os números que o caderno do TEC mostrar.</p>
 <div class="f"><label>Questões resolvidas<input id="g-q" type="number" min="1" inputmode="numeric" autofocus></label><label>Acertos<input id="g-ac" type="number" min="0" inputmode="numeric"></label>${tmin}
 ${fin==='fix'&&(e.tc||x.t==='fixp')?`<label class="chk w"><input id="g-fxc" type="checkbox" checked> Terminei a fixação desta aula</label>`:''}
 ${ou.length?`<label class="w">Os números valem para<select id="g-esc"><option value="aula">esta aula (sei que as questões são dela)</option><option value="cad">o caderno inteiro (compartilhado com: ${esc(ou.join('; '))})</option></select></label>`:''}
 ${TEC[a.gran]&&TEC[a.gran][1]==='A'?'<p class="xs tnota w">Caderno por abrangência: pode trazer conteúdo que você ainda não estudou. Os números ficam guardados no caderno; o reforço desta aula só usa depois da teoria concluída.</p>':''}</div>`}
/* grava a etapa como sessão (mesmas regras do registro livre) */
async function msGrava(x,M){const a=S.assuntos.get(x.aid);if(!a)return false;const e=EA(a),min=num('g-min')||0,d=today();
 let c={mt:null,pg:null,tc:false,ra:false,fin:null,fxc:false,esc:null,cad:null},tipo='estudo',q=0,ac=0,ld=null,mat='';
 if(x.t==='pdf'){const mt=val('g-mt')||'pdf';const pf=num('g-pf'),pi=num('g-pi')||e.cont||1;const tcm=$('#g-tc')?.checked;
  if(mt==='pdf'&&e.T){if(!pf&&!tcm){toast('Informe até que página você estudou.');return false}
   if(pf&&(!Number.isInteger(pf)||pf<pi||pf>e.T)){toast(`Confira as páginas: de ${pi} até no máximo ${e.T}.`);return false}}
  c={...c,mt,pg:mt==='pdf'&&pf?[pi,pf]:null,ra:$('#g-ra').checked};mat=val('g-ob')||'';
  const dep=c.pg?plen(menos(clip(uni([...e.cob,c.pg]),e.T),e.exc)):e.lidas;
  if(tcm)c.tc=true;
  if(!min&&!c.pg){toast('Informe as páginas ou os minutos.');return false}}
 else if(x.t==='lei'){tipo='lei';ld=ldSel();if(!ld.length){toast('Marque os dispositivos que você leu (abrir a lei não conta como leitura).');return false}}
 else{tipo=x.t==='ref'?'reforco':'questoes';q=num('g-q')||0;ac=num('g-ac')||0;if(!q){toast('Informe quantas questões você resolveu.');return false}if(ac>q){toast('Acertos não podem passar das questões.');return false}
  const esc2=$('#g-esc')&&val('g-esc')==='cad'?'cad':null;c={...c,fin:msFin(x),fxc:!!$('#g-fxc')?.checked&&msFin(x)==='fix',esc:esc2,cad:esc2?cadDe(a.gran):null}}
 const sid='s'+M.id.slice(2)+'e'+x.i+(x.n?('_'+x.n):'');
 const s0={id:sid,v:2,data:d,ts:Date.now(),tipo,m:a.m,assunto:a.nome,aid:a.id,material:mat,min,q,ac,item:null,fx:{},ms:M.id,...(ld?{ld}:{})};
 const s=v3(s0,c);S.sessoes.set(sid,s);EAC.clear();
 const r=await mutDoc('assuntos',a.id,cur=>{let n={...(cur||a)};Object.assign(n,baseQ(n));const g=aggQ({...n});return{...n,q:g.q,ac:g.ac}});
 if(r===null){S.sessoes.delete(sid);EAC.clear();return false}
 /* plano (ajuste 2.1): a atividade da missão deixa o bloco de hoje EM ANDAMENTO; ele só fica concluído no
    encerramento da missão com a conclusão do bloco confirmada */
 if(a.m===M.m){const ex={aula:a.nome,gid:a.gran||null,ref:'sessoes/'+sid};if(!M.it||!itemPlano(M.it)){const it=itemHoje(M.m);M.it=it?it.id:null}if(M.it){if(!M.sids.length)setAnd(M.it,ex);s.item=M.it}}
 put('sessoes',s);M.sids.push(sid);x.n=(x.n||0)+1;return s}
function msConclui(i){const M=missao();if(!M)return;const x=M.et[i];if(!x)return;
 if(x.t==='rev'){const a=S.assuntos.get(x.aid),g=revGrupos().find(g=>g.a.id===x.aid);if(!g){x.st='ok';msSalva();render();return toast('As revisões desta aula já estavam concluídas.')}
  return revModal(a,g.rs,{id:M.id,min:msMin(x)},ses=>{x.st='ok';M.at=null;M.on=false;M.sids.push(ses.id);msSalva()})}
 modal(msForm(x),async()=>{const s=await msGrava(x,M);if(!s)return false;x.st='ok';M.at=null;M.on=false;msSalva();EAC.clear();
  const a=S.assuntos.get(x.aid),e=EA(a);
  toast(x.t==='pdf'&&e.efT?`Salvo. ${e.lidas}/${e.efT} páginas${e.tc?' · teoria concluída':e.cont?' · próxima vez: p. '+e.cont:''}.`:x.t==='lei'?`Leitura registrada: ${e.lei?e.lei.lidas+' de '+e.lei.tot:''} dispositivos desta aula.`:`Salvo${s.q?': '+pct(s.ac,s.q)+'%':''}.`)},'Salvar etapa')}
function msEncerra(){const M=missao();if(!M)return;const b=blocoAtual(),pode=b&&b.m===M.m&&b.i===M.bi&&ciclo().length===M.len,tem=M.sids.length>0;
 const pend=M.et.filter(x=>x.st==='pend'&&x.seg>=60);
 modal(`<h2>Encerrar a missão</h2><p class="sm">${tem?`${M.sids.length} registro(s) salvo(s) nesta missão.`:'Nenhuma etapa foi registrada.'}${pend.length?` Há tempo em etapa não concluída (${pend.map(x=>ETN[x.t]).join(', ')}): conclua a etapa para não perder esse registro.`:''}</p>
 ${pode&&tem?`<p class="xs mut">Tempo registrado neste bloco: ${hfmt(parcBloco())} de ${String(M.h).replace('.',',')} h.</p><label class="chk"><input id="ms-av" type="checkbox"> Concluí o bloco de ${esc(M.m)}: avançar o ciclo (a aula continua de onde parei)</label><p class="xs mut">Sem marcar, o bloco fica em andamento e a próxima missão continua dele.</p>`:pode?'<p class="xs mut">Sem registro, o bloco não é dado como concluído.</p>':'<p class="xs mut">O ciclo já mudou desde o início da missão: ele não será avançado.</p>'}
 <p class="xs mut">Se só precisa parar agora, feche esta janela: a missão fica guardada e você continua depois.</p>`,async()=>{
  if(pode&&tem&&$('#ms-av')?.checked){const de=M.bi,len=M.len;const p=await mutCfg(cur=>{const L=(cur?.ciclo||[]).length;if(!L||L!==len||((cur.pos||0)%L)!==de)return null;const np=(de+1)%L;return{pos:np,voltas:(cur.voltas||0)+(np===0?1:0),posTs:Date.now()}});
   if(p){const last=S.sessoes.get(M.sids[M.sids.length-1]);if(last){put('sessoes',{...last,fx:{...(last.fx||{}),av:{de,len}}});const it=M.it&&itemPlano(M.it)?M.it:null;if(it)setOk(it,1,{aula:last.assunto||'',gid:S.assuntos.get(last.aid)?.gran||null,ref:'sessoes/'+last.id})}}else toast('O ciclo já tinha mudado (outro aparelho ou ajuste). Ele não foi avançado de novo.')}
  MS=null;msSalva();toast('Missão encerrada.')},'Encerrar')}
