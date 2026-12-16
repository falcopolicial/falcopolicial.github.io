# Etapa 5 · correções: calendário (revisões automáticas, encerramento antecipado, previsto/realizado/restante,
# continuidade no replanejamento). Aplica-se sobre a saída do patch5.
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()
def R(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)

# 1) revisões novas (registro, edição ou exclusão de sessão) entram no plano sem o aluno replanejar
R("let AR3=0,AR3S='';", "let AR3=0,AR3S='',AR3R='',AR3P=null;")
R(" if(!perdeu&&!capMud&&!exc)return;\n AR3=1;",
  """ /* revisões confirmadas: o plano acompanha a necessidade real a partir de hoje (uma tentativa por situação) */
 const RN=revNecessidade3(),rm=[];Object.keys(p.itens).sort().forEach(d=>{if(d<t)return;const need=RN.rev(d),L=p.itens[d].filter(x=>x.t==='rev'&&!x.mov);
  if(L.some(x=>x.ok||x.and))return;const pm=L.reduce((a,x)=>a+x.min,0);if((need>0&&!pm)||(!need&&pm&&d>t)||need>pm||(d>t&&need<pm-5))rm.push(d+':'+need+':'+pm)});
 const rsig=t+'|'+rm.join(','),revMud=rm.length>0&&AR3R!==rsig;if(revMud)AR3R=rsig;
 /* o ciclo avançou (aqui ou em outro aparelho): o que vem depois é refeito a partir da nova posição */
 const ps=(S.cfg.pos||0)+'|'+(S.cfg.voltas||0),posMud=AR3P!=null&&AR3P!==ps;AR3P=ps;
 if(!perdeu&&!capMud&&!exc&&!revMud&&!posMud)return;
 AR3=1;""")

# 2) replanejar: parte já começada de um bloco que não é o atual fica só com o tempo realizado; o restante desse
#    bloco volta pelo gerador sem contar duas vezes
R("function replanejar(auto){const p=plano(),t=today(),it={},usado={},comRev={},pend=[],M=missao();",
  "function replanejar(auto){const p=plano(),t=today(),it={},usado={},comRev={},pend=[],M=missao(),sub={};")
R("const f=feitoItem3(x),sal=Math.max(0,x.min-f),u=Math.min(sal,livre);livre-=u;",
  "if(x.t==='bl'&&x.bi!==pos&&x.and&&!(M&&M.it===x.id)){const f=feitoItem3(x);if(f>0){k.push({...x,min:Math.round(f),min0:x.min0||x.min,tr6:1});if(x.bi>pos)sub[x.bi]=(sub[x.bi]||0)+f}return}\n    const f=feitoItem3(x),sal=Math.max(0,x.min-f),u=Math.min(sal,livre);livre-=u;")
R("const limpo={};Object.entries(it).forEach(([d,L])=>limpo[d]=L.map(({st,ref,and,...x})=>x));","const limpo={};Object.entries(it).forEach(([d,L])=>limpo[d]=L.map(({st,ref,and,tr6,...x})=>x));")
R(" Object.entries(g.itens).forEach(([d,L])=>{it[d]=[...(it[d]||[]),...L]});",
  " Object.keys(g.itens).sort().forEach(d=>{g.itens[d]=g.itens[d].filter(x=>{if(x.t!=='bl'||!sub[x.bi])return true;const r=Math.min(sub[x.bi],x.min);sub[x.bi]-=r;x.min=Math.round(x.min-r);return x.min>=5})});\n /* no mesmo dia, o restante gerado do bloco começado se junta ao cartão em andamento (um cartão por bloco) */\n (g.itens[t]||[]).slice().forEach(x=>{const k=x.t==='bl'&&(it[t]||[]).find(y=>y.tr6&&y.bi===x.bi&&y.m===x.m);if(k){k.min+=x.min;g.itens[t]=g.itens[t].filter(y=>y!==x)}});\n Object.entries(g.itens).forEach(([d,L])=>{it[d]=[...(it[d]||[]),...L]});")

# 3) encerrar o bloco antes do previsto exige confirmação explícita e registra o tempo realizado
R("""<label class="chk w" id="r-rvl" hidden>""",
  """<label class="chk w" id="r-fim2l" hidden><input id="r-fim2" type="checkbox"> <span></span></label>
 <label class="chk w" id="r-rvl" hidden>""")
R("if($('#r-fiml')){const v=t==='estudo'&&b&&b.m===m&&a&&!a.novo&&a.id===aulaPlanejada(m);$('#r-fiml').hidden=!v;if(!v)$('#r-fim').checked=false}",
  "if($('#r-fiml')){const v=t==='estudo'&&b&&b.m===m&&a&&!a.novo&&a.id===aulaPlanejada(m);$('#r-fiml').hidden=!v;if(!v)$('#r-fim').checked=false;const pl=v?Math.round((b.h||0)*60):0,re=v?Math.round(parcBloco()+(num('r-min')||0)):0,rest=pl-re,e2=$('#r-fim2l');if(e2){const w=v&&$('#r-fim').checked&&rest>=30;e2.hidden=!w;if(!w)$('#r-fim2').checked=false;else e2.querySelector('span').textContent=`Confirmo o encerramento antecipado: registrei ${hfmt(re)} de ${hfmt(pl)} deste bloco. As ${hfmt(rest)} restantes não voltam ao plano e o ciclo segue para ${(ciclo()[(b.i+1)%ciclo().length]||{}).m||'o próximo bloco'}.`}}")
R("fim=$('#r-fim').checked", "fim=$('#r-fim').checked&&($('#r-fim2l')?.hidden!==false||$('#r-fim2').checked),fimNeg=$('#r-fim').checked&&!fim")
R("if(b.m===m){const de=b.i,", "if(b.m===m){const fm0=Math.round(parcBloco()+(S.sessoes.has(sid)?0:min)),de=b.i,")
R("if(p){fx.av={de,len};if(s.item)setOk(s.item,1,ex)}", "if(p){fx.av={de,len};if(s.item)setOk(s.item,1,{...ex,fm:fm0})}")
R("else toast(`Sessão salva. O ciclo não avançou: o bloco atual é ${b.m}.`)}",
  "else toast(`Sessão salva. O ciclo não avançou: o bloco atual é ${b.m}.`)}\n if(fimNeg)toast('Sessão salva. O bloco continua em andamento: para encerrá-lo antes do previsto, confirme o encerramento antecipado.');")
R("""<label class="chk"><input id="ms-av" type="checkbox"> Concluí o bloco de ${esc(M.m)}: avançar o ciclo (a aula continua de onde parei)</label>""",
  """<label class="chk"><input id="ms-av" type="checkbox"> Concluí o bloco de ${esc(M.m)}: avançar o ciclo (a aula continua de onde parei)</label>${Math.round(M.h*60)-parcBloco()>=30?`<label class="chk"><input id="ms-av2" type="checkbox"> Confirmo o encerramento antecipado: as ${hfmt(Math.round(M.h*60-parcBloco()))} restantes deste bloco não voltam ao plano.</label>`:''}""")
R("if(pode&&tem&&$('#ms-av')?.checked){const de=M.bi,",
  "if(pode&&tem&&$('#ms-av')?.checked&&$('#ms-av2')&&!$('#ms-av2').checked)toast('O bloco continua em andamento: para encerrá-lo antes do previsto, confirme o encerramento antecipado.');\n  else if(pode&&tem&&$('#ms-av')?.checked){const fm0=Math.round(parcBloco()),de=M.bi,")
R("ref:'sessoes/'+last.id})}}else toast(", "ref:'sessoes/'+last.id,fm:fm0})}}else toast(")

# 4) previsto / realizado / restante no cartão do plano
R("if(m.aula!=null){y.aula=m.aula;y.gid=m.gid||null}", "if(m.aula!=null){y.aula=m.aula;y.gid=m.gid||null}if(m.fm!=null)y.fm=m.fm;")
R("x.ok?'✓ ':x.and?`Em andamento · ${hfmt(minItem(x.id))} de ${hfmt(x.min)} · `:''",
  "x.ok?(x.t==='bl'&&realBl6(x)!=null&&realBl6(x)<x.min-4?`✓ Encerrado antes · realizado ${hfmt(realBl6(x))} de ${hfmt(x.min)} previstas · `:'✓ '):x.and?(minItem(x.id)<x.min?`Em andamento · realizado ${hfmt(minItem(x.id))} de ${hfmt(x.min)} · faltam ${hfmt(x.min-minItem(x.id))} · `:`Em andamento · realizado ${hfmt(minItem(x.id))} (previsto ${hfmt(x.min)}) · `):''")
R("function cardPlano(x,d,t){",
  "/* tempo realizado de um bloco dado como concluído: o gravado no encerramento ou o das sessões ligadas ao item */\nfunction realBl6(x){if(x.fm!=null)return x.fm;return x.ref?minItem(x.id):null}\nfunction cardPlano(x,d,t){")
R("'Revisões do dia e caderno de erros'", "(d>t?'Revisões já geradas pelo que você estudou':'Revisões do dia e caderno de erros')")

R("<span class=\"pm\">${x.min>=60?hfmt(x.min):x.min+' min'}</span>",
  "<span class=\"pm\">${x.ok&&x.t==='bl'&&realBl6(x)!=null&&realBl6(x)<x.min-4?hfmt(realBl6(x))+' feitas':x.min>=60?hfmt(x.min):x.min+' min'}</span>")

# 5) fases que mudam o ciclo + introdução progressiva (motor EST6 + cola)
EST6 = open('/tmp/e21/e6/estr6-puro.js', encoding='utf8').read().replace("if(typeof module!=='undefined')module.exports=EST6;\n",'')
GLUE6 = open('/tmp/e21/e6/glue6.js', encoding='utf8').read()
R("return{PAR5,usaIncidR,docsVigentesR,questoesUnicasR,qualR,incidR,pesoR,clsR,diagMatR,ordemR,TIER,cicloRefR,critFaseR,faseR,simR,viabR5,add,dif}})();",
  "return{PAR5,usaIncidR,docsVigentesR,questoesUnicasR,qualR,incidR,pesoR,clsR,diagMatR,ordemR,TIER,cicloRefR,critFaseR,faseR,simR,viabR5,add,dif}})();\n"+EST6)
R("/* ---- cache das evidências do motor (limpo junto com EA) ---- */", GLUE6+"\n/* ---- cache das evidências do motor (limpo junto com EA) ---- */")
R("const P3=()=>({...PAR3,revFrac:REV4.PAR4.orc[orcN4()],...((S.cfg&&S.cfg.par)||{})});",
  "const P3=()=>({...PAR3,revFrac:REV4.PAR4.orc[orcN4()],...(EST6.PAR6.ativ[(S.cfg&&S.cfg.fase)??1]||{}),...((S.cfg&&S.cfg.par)||{})});")
R("'fase-ok'(b){const n=+b.dataset.f;confirmar(`Mudar para a ${FN5[n]}? O ciclo, as revisões e os registros continuam como estão.`,()=>patchCfg({fase:n,faseDesde:today(),faseAdia:null}))},",
  "'fase-ok'(b){const n=+b.dataset.f,f0=cfg().fase??1,F=fase5(),r=comp6(n);modal(`<h2>Mudar para a ${esc(FN5[n])}</h2>${previa6(r,f0,n,(F.R||[]).map(esc).join('; '))}`,()=>{aplica6(r,{fase:n,faseDesde:today(),faseAdia:null})},'Confirmar e aplicar')},\n 'c6-ok'(){const f=cfg().fase??1,r=comp6(f);if(!r.entra.length)return;modal(`<h2>Ajuste do ciclo</h2>${previa6(r,f,f,'')}`,()=>{aplica6(r)},'Confirmar e aplicar')},")
R("const cr=EST5.cicloRefR(M,MAT.filter(m=>PREV5.has(m)),REF5.outros);\n if(cr.ausentes.length)L.push(`Previstas no edital de referência e fora do ciclo: ${cr.ausentes.map(esc).join(', ')}.${f<=1?' Na Fase 1 as matérias entram aos poucos; inclua quando fizer sentido.':' Considere incluir no ciclo (Configurações).'}`);",
  "const cr=EST5.cicloRefR(M,MAT.filter(m=>PREV5.has(m)),REF5.outros),r6=comp6(f);\n if(r6.espera.length)L.push(`Fora do ciclo por enquanto (decisão da FALCO, reavaliada todo dia): ${r6.espera.map(e=>`${esc(e.m)}: ${esc(e.why)}`).join('; ')}.`);\n Object.entries(REF6.dentro).forEach(([m,t])=>{if(M.includes(m))L.push(`${esc(m)}: ${esc(t)}.`)});")
R("return`<div class=\"card c12\" id=\"estr5\"><h3>Estratégia <span class=\"n\">${esc(FN5[f]||'Fase '+f)}</span></h3>${rec}",
  "const aj=F.rec==null&&r6.entra.length?`<div class=\"alert\" style=\"margin:10px 0;padding:10px;border-radius:8px\"><b>Ajuste do ciclo: ${r6.entra.map(e=>esc(e.m)).join(', ')} ${r6.entra.length>1?'entram':'entra'} agora.</b> <span class=\"sm\">${r6.entra.map(e=>esc(e.why)).join('; ')}. As horas da semana não mudam.</span><div class=\"row\" style=\"margin-top:8px\"><button class=\"sm pri\" data-a=\"c6-ok\">Ver e aplicar</button></div></div>`:'';\n return`<div class=\"card c12\" id=\"estr5\"><h3>Estratégia <span class=\"n\">${esc(FN5[f]||'Fase '+f)}</span></h3>${rec}${aj}")
R("É uma referência de método, não garantia; o ciclo e os registros não mudam.","É uma referência de método, não garantia. Ao abrir, você vê o que muda no ciclo antes de confirmar.")
R("const ps=(S.cfg.pos||0)+'|'+(S.cfg.voltas||0),posMud","const ps=(S.cfg.pos||0)+'|'+(S.cfg.voltas||0)+'|'+JSON.stringify(S.cfg.ciclo||[]),posMud")

# 6) critérios de avanço de fase: percentual de cobertura deixa de ser condição absoluta
R("ok=s.cob>=P.f12Cob&&s.matsCont>=s.matsPrev&&s.diasFase>=P.f12Dias;",
  "const fu=s.fund!=null&&s.fund>=1,pp=s.diasProva!=null&&s.diasProva<=(P.provaF||120);ok=((s.cob>=P.f12Cob||fu)&&s.matsCont>=s.matsPrev&&s.diasFase>=P.f12Dias)||pp;if(s.fund!=null)R.push(`fundamentos: ${Math.round(s.fund*100)}% das essenciais do ciclo com a 1ª aula concluída (cobertura ${P.f12Cob*100}% OU fundamentos completos)`);if(pp)R.push(`prova em ${s.diasProva} dias`);")
R("ok=s.cob>=P.f23Cob&&fd!=null&&fd<=P.f23Dif&&s.sims>=P.f23Sim&&s.diasFase>=P.f23Dias;",
  "const amp=!!s.todas&&s.fund!=null&&s.fund>=1&&s.diasFase>=2*P.f23Dias,pp=s.diasProva!=null&&s.diasProva<=(P.provaF||120);ok=((s.cob>=P.f23Cob||amp)&&fd!=null&&fd<=P.f23Dif&&s.sims>=P.f23Sim&&s.diasFase>=P.f23Dias)||pp;if(s.todas!=null)R.push(s.todas?'todas as matérias pertinentes com material já estão no ciclo':'ainda há matéria pertinente fora do ciclo');if(pp)R.push(`prova em ${s.diasProva} dias`);")
R(" return{oficial:oficial5(),diasEstudo:dE,",
  " const X6=c3('x6',()=>ctx6(f)),E6=EST6.essR(X6.mats),cm6=new Set(ciclo().map(b=>b.m)),es6=[...cm6].filter(m=>E6[m]);\n const fund=es6.length?es6.filter(m=>{const a0=aulasPrev6(m).slice().sort((x,y)=>(x.o??1e4)-(y.o??1e4))[0],e0=a0&&EA(a0);return!!(e0&&e0.tc&&(!e0.tc.d||e0.tc.d<=dia))}).length/es6.length:null;\n const todas=Object.entries(X6.mats).filter(([m,x])=>x.peso>0&&!x.semMat).every(([m])=>cm6.has(m));\n return{fund,todas,diasProva:c.prova?dif3(c.prova,dia):null,oficial:oficial5(),diasEstudo:dE,")

# 7) referência histórica 2023 (Instituto AOCP) ao lado da de 2018
R("const PREV5=(()=>{", """/* 2023: edital nº 04/2023 confirma no conteúdo previsto aulas que em 2018 não tinham correspondência */
['Ro24oPlRkEA','YViwL9M6Hrw','jvHprQjlXag','IQh3odvYKdY'].forEach(k=>{REF5.corresp[k]='conf'});
REF5.docs.push({id:'pmdf-sd-2023-edital',concurso:'PMDF',cargo:'Soldado QPPMC',ano:2023,banca:'Instituto AOCP',doc:'Edital nº 04/2023-DGP/PMDF, de 23/01/2023 (DODF nº 10-A, 24/01/2023)',fonte:'SINJ-DF (www.sinj.df.gov.br) e arquivo do Instituto AOCP',consulta:'2026-12-16',sit:'OFC-ANT'},
 {id:'pmdf-sd-2023-prova',concurso:'PMDF',cargo:'Soldado QPPMC',ano:2023,banca:'Instituto AOCP',doc:'Caderno da prova objetiva, tipo 03 (80 questões e redação)',fonte:'cópia em irmaospolicia.com.br, conferida com o edital (estrutura, número de questões e duração)',consulta:'2026-12-16',sit:'COPIA'},
 {id:'pmdf-sd-2023-gab',concurso:'PMDF',cargo:'Soldado QPPMC',ano:2023,banca:'Instituto AOCP',doc:'Gabarito EXTRAOFICIAL (feito por cursinho em 24/05/2023); o definitivo não foi obtido',fonte:'irmaospolicia.com.br',consulta:'2026-12-16',sit:'NAO-OFICIAL'});
const PREV5=(()=>{""")
R("Referência: edital de 2018 (IADES), apenas histórica.","Referências históricas: 2023 (Instituto AOCP, edital nº 04/2023 e prova) e 2018 (IADES). Não são regras do próximo concurso.")
R("L.push(`Incidência histórica: 1 prova mapeada (PMDF 2018, ","L.push(`Pesos usados para decidir o ciclo: edital e prova de 2023 (80 questões; Gerais por matéria pelo edital, Específicos pela distribuição da prova). Incidência por assunto: 1 prova mapeada (PMDF 2018, ")
R("prevista:'Próxima aula desta matéria no conteúdo previsto pelo edital de referência (2018).'","prevista:'Próxima aula desta matéria no conteúdo previsto pelo edital de referência (2023 e 2018).'")

# 8) mudança de fase traz os eventos da nova fase no replanejamento seguinte
R("const g=gerar(p.ini,t,{pos:cfg().pos||0,parcial:par,semEventos:true,","const ev6=REV6;REV6=0;const g=gerar(p.ini,t,{pos:cfg().pos||0,parcial:par,semEventos:!ev6,")

# 9) progresso da semana: conta o realizado (bloco encerrado antes conta o feito; bloco em andamento conta o já feito)
R("feito=all.filter(x=>x.ok).reduce((a,x)=>a+x.min,0);",
  "feito=all.reduce((a,x)=>{if(x.mov)return a;if(x.ok){const r=x.t==='bl'?realBl6(x):null;return a+(r!=null&&r<x.min-4?r:x.min)}if(x.and)return a+Math.min(x.min,minItem(x.id));return a},0);")
# 10) no mesmo dia, o restante gerado do bloco atual também se junta ao cartão em andamento
R("const k=x.t==='bl'&&(it[t]||[]).find(y=>y.tr6&&y.bi===x.bi&&y.m===x.m);","const k=x.t==='bl'&&(it[t]||[]).find(y=>(y.tr6||(y.and&&!y.ok))&&y.bi===x.bi&&y.m===x.m);")

open(dst, 'w', encoding='utf8').write(s)
print('patch6 ok')
