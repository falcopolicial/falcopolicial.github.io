/* lei seca: vínculo aula -> dispositivos (LEI[gid].k), leitura registrada por dispositivo (sessões com ld).
   Um mesmo dispositivo usado por várias aulas conta uma vez só; reler não aumenta a cobertura. */
const LEIBASE=window.FALCO_LEIBASE||'lei/';
const LEIC={'D':'Correspondência legal direta','P':'Correspondência legal parcial','N':'Não aplicável','V':'Pendente de validação'};
/* situação da correspondência: confirmada, provisória (consulta complementar), pendente ou não aplicável */
function leiSit(a){const L=leiDe(a);if(!L)return null;if(L.c==='N')return'na';if(L.c==='V'||!L.d.length)return'pend';return L.p?'prov':'conf'}
const LEIS={conf:'Correspondência confirmada',prov:'Correspondência provisória',pend:'Correspondência pendente',na:'Não aplicável'};
function leiDe(a){return a&&a.gran&&LEI[a.gran]||null}
function leiUsavel(a){const L=leiDe(a);return!!(L&&(L.c==='D'||L.c==='P')&&L.d.length)}
/* só a confirmada vira etapa da missão e cobertura da aula; a provisória fica como consulta */
function leiConf(a){return leiSit(a)==='conf'}
let LDC=null;
function leiLidas(){if(LDC)return LDC;const m=new Map();[...S.sessoes.values()].filter(s=>okSes(s)&&Array.isArray(s.ld)).sort((x,y)=>x.data.localeCompare(y.data)).forEach(s=>s.ld.forEach(k=>{if(!m.has(k))m.set(k,s.data)}));LDC=m;return m}
function leiNormas(a){const L=leiDe(a);if(!L)return[];return[...new Set(L.d.map(x=>x[0]))]}
function leiResumo(a){const L=leiDe(a);if(!L)return'';const nn=leiNormas(a).map(n=>NORMAS[n]?NORMAS[n].c:n);return nn.join(' + ')+(L.k.length?' · '+L.k.length+' dispositivo'+(L.k.length>1?'s':''):'')}
const LEITX={};
async function leiTexto(n){if(LEITX[n])return LEITX[n];const r=await fetch(LEIBASE+n+'.json',{cache:'force-cache'});if(!r.ok)throw new Error('http '+r.status);const j=await r.json();LEITX[n]=j;return j}
function leiAviso(L){return L.p?'<p class="xs mut">Consulta complementar: a abrangência desta aula ainda não foi conferida no PDF. A leitura fica no seu histórico, sem contar como cobertura da aula.</p>':'<p class="xs mut">'+esc(L.o)+'</p>'}
/* leitor: só os dispositivos da aula, com a numeração e a estrutura originais */
async function leiLer(a){const L=leiDe(a);if(!L)return;const lid=leiLidas();
 modal(`<h2>Lei seca · ${esc(a.nome)}</h2><div id="lei-r"><p class="sm mut">Carregando o texto…</p></div>`,()=>{},'Fechar');$('#dlg').classList.add('wide');
 let h=leiAviso(L);
 for(const n of leiNormas(a)){const N=NORMAS[n],ks=L.k.filter(k=>k.startsWith(n+':'));
  h+=`<div class="lei-n"><div class="lei-h"><b>${esc(N.n)}</b><div class="xs mut">Fonte: ${esc(N.f)} · conferido em ${br(N.conf)} · <a href="${esc(N.u)}" target="_blank" rel="noopener">abrir na fonte oficial</a></div></div>`;
  if(N.sem){h+=`<p class="sm">O texto desta norma não fica guardado na FALCO (não há compilação oficial atualizada). Leia na fonte oficial: ${esc(L.d.filter(x=>x[0]===n).map(x=>x[1]==='*'?'texto integral':'arts. '+x[1].replace(/-(?=\d)/,' a ')).join('; '))}.</p></div>`;continue}
  let J;try{J=await leiTexto(n)}catch(e){h+=`<p class="sm">Não consegui carregar o texto agora (sem internet?). Abra na fonte oficial: ${esc(L.d.filter(x=>x[0]===n).map(x=>'arts. '+x[1]).join('; '))}.</p></div>`;continue}
  let ctx='';
  for(const k of ks){const u=J.u[k];if(!u)continue;const hh=(u.h||[]).join(' · ');if(hh&&hh!==ctx){ctx=hh;h+=`<div class="lei-ctx">${(u.h||[]).map(esc).join('<br>')}</div>`}
   h+=`<div class="lei-a${u.rev?' rev':''}" id="lei-${esc(k.replace(/[^a-z0-9]/gi,'_'))}">${lid.has(k)?`<span class="pill g xs" style="float:right">lido em ${br(lid.get(k))}</span>`:''}${u.alt?`<p><b>${esc(u.a)}</b>: este artigo foi alterado depois da publicação original. Leia o texto vigente na <a href="${esc(N.u)}" target="_blank" rel="noopener">fonte oficial</a>.</p>`:u.t.map((x,i)=>`<p class="${/^\[Nota/.test(x)?'nota':i?'':'cap'}">${esc(x)}</p>`).join('')}</div>`}
  h+='</div>'}
 const ms=missao();h+=`<div class="row" style="margin-top:12px"><button class="sm pri" data-a="lei-reg" data-id="${esc(a.id)}">Registrar o que li</button><span class="xs mut">Abrir a lei não registra leitura: só conta o que você confirmar.</span></div>`;
 const el=$('#lei-r');if(el)el.innerHTML=h}
/* formulário de leitura: escolhe os dispositivos realmente lidos */
function leiCampos(a,pre){const L=leiDe(a);if(!L||!L.k.length)return'<p class="sm mut">Esta aula não tem dispositivos de lei associados.</p>';const lid=leiLidas();
 return`<div class="w lei-sel"><div class="row sp"><b class="sm">Dispositivos que você leu</b><span class="row"><button type="button" class="sm ghost" data-a="lei-todos">Marcar todos</button></span></div><div class="lei-lst">${L.k.map(k=>`<label class="chk"><input type="checkbox" name="ld" value="${esc(k)}" ${pre&&pre.includes(k)?'checked':''}> ${esc((NORMAS[k.split(':')[0]]||{}).c||'')} · ${esc(LEIU[k]||k.split(':')[1])}${lid.has(k)?' <span class="xs mut">(já lido em '+br(lid.get(k))+': releitura não conta de novo)</span>':''}</label>`).join('')}</div></div>`}
const ldSel=()=>[...document.querySelectorAll('input[name=ld]:checked')].map(x=>x.value);
