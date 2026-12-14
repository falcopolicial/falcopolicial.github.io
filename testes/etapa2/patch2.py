import re,sys
P='/tmp/e2/p/'
s=open('/tmp/e2/base.html').read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt,(n,old[:120])
    s=s.replace(old,new)
def rline(prefix,new):
    """substitui a linha inteira que começa com prefix (única)"""
    global s
    L=s.split('\n');idx=[i for i,l in enumerate(L) if l.startswith(prefix)]
    assert len(idx)==1,(len(idx),prefix)
    L[idx[0]]=new;s='\n'.join(L)
def rblock(start,end_prefix,new,incl_end=False):
    """substitui do começo da linha 'start' até antes da linha 'end_prefix'"""
    global s
    L=s.split('\n');i=[k for k,l in enumerate(L) if l.startswith(start)];assert len(i)==1,(start,len(i));i=i[0]
    j=[k for k,l in enumerate(L) if k>i and l.startswith(end_prefix)][0]
    if incl_end:j+=1
    L[i:j]=[new];s='\n'.join(L)

# antigas: revsHoje, proxAula, fila, avanco, pdfBox, revItem (redefinidas no módulo novo)
for p in ["function revsHoje(){","function proxAula(m){","function fila(){","function avanco(){","function pdfBox(a){","function revItem({a,r}){"]:
    rline(p,'')
# CSS
rep('.tnota{color:#A9B4C4;margin-top:6px;line-height:1.4}','.tnota{color:#A9B4C4;margin-top:6px;line-height:1.4}\n.f [hidden],#dlgf [hidden]{display:none!important}.pgb{display:flex;gap:8px;align-items:center;min-width:150px}.pgb .bar{min-width:70px}.pgb span{white-space:nowrap}')
# q/ac do assunto: o que foi lançado para o caderno inteiro não entra numa aula só
rep("S.sessoes.forEach(s=>{if(s.v===2&&s.aid===a.id){q+=+s.q||0;ac+=+s.ac||0}});return{q,ac}}","S.sessoes.forEach(s=>{if(s.v===2&&s.aid===a.id&&s.esc!=='cad'){q+=+s.q||0;ac+=+s.ac||0}});return{q,ac}}")
rline("function recalc(){","function recalc(){EAC.clear();S.assuntos.forEach(a=>{if(a.qBase!=null){const g=aggQ(a);a.q=g.q;a.ac=g.ac}})}\n"+open(P+'progresso.js').read())
# posição do ciclo: toda mudança de pos guarda quando mudou (tempo parcial do bloco)
rep("function patchCfg(f){f={...f,_v:Date.now()};","function patchCfg(f){f={...f,_v:Date.now()};if('pos' in f&&!('posTs' in f))f.posTs=Date.now();")
rep("p=fn(d.exists?d.data():null);if(p){p={...p,_v:Date.n","p=fn(d.exists?d.data():null);if(p&&'pos' in p&&!('posTs' in p))p.posTs=Date.now();if(p){p={...p,_v:Date.n")
rep("const p=fn(S.cfg);if(p)patchCfg(p);return p}","const p=fn(S.cfg);if(p)patchCfg(p);return p}")
rep("b.update(root,{pos:0,voltas:0,inicio:today(),","b.update(root,{pos:0,voltas:0,posTs:Date.now(),inicio:today(),")
rline("function render(){","function render(){EAC.clear();")
# painel
rep("""<div class="card c12"><h3>Avanço no edital</h3>${av.length?`<div class="grid">${av.map(([m,o])=>{const p=pct(o.ac,o.q);return`<div class="prog c6"><div class="nm"><span>${esc(m)}</span><span class="mut">${o.e}/${o.t} aulas${p!=null?` · <span class="${p<70?'red':'okc'}">${p}%</span>`:''}</span></div><div class="bar" style="grid-column:1/-1"><i class="${o.e/o.t>=1?'g':'r'}" style="width:${Math.max(o.e/o.t*100,o.e?2:0)}%"></i></div></div>`}).join('')}</div>`:'<div class="empty">Importe as aulas do Gran em Estudo › Edital para acompanhar o avanço.</div>'}</div>""","${avancoCard(av)}")
# gerador: sem "concluir o bloco = concluir a aula" (a aula continua até a teoria ser concluída)
rep("const filas={},fila=m=>filas[m]||(filas[m]=[...S.assuntos.values()].filter(a=>a.m===m&&!a.estudado&&a.o!=null&&!(st.usadas||new Set()).has(a.gran)).sort((x,y)=>x.o-y.o));","const fila=m=>{const a=proxAula(m);return a?[a]:[]};")
rep("if(rest<=0){if(cur)fila(m).shift();pos=(pos+1)%c.length;","if(rest<=0){pos=(pos+1)%c.length;")
rline("function aulasPlano(itens,base){","/* aula de cada bloco do plano: blocos feitos mostram a aula registrada; os outros, a próxima aula pelo estado real (continuidade) */\nfunction aulasPlano(itens){const out={};Object.values(itens).flat().forEach(x=>{if(x.t==='bl'&&!x.mov&&!x.ok)out[x.id]=proxAula(x.m)||null});return out}")
L=s.split('\n');i=[k for k,l in enumerate(L) if l.startswith("function aulasPlano(itens){")][0]
# remove as linhas de continuação da versão antiga
while not L[i+1].startswith('let AUL'):
    del L[i+1]
s='\n'.join(L)
rep("AUL=prev?aulasPlano(itens,new Set(Object.values(aulasPlano(p.itens)).filter(Boolean).map(a=>a.gran))):aulasPlano(itens);","AUL=aulasPlano(itens);")
rep("const g=gerar(ini,today(),{pos:c.pos||0,parcial:0});","const g=gerar(ini,today(),{pos:c.pos||0,parcial:parcBloco()});")
rep("(au?(x.ult?'':'Parte · ')+au.nome:","(au?(x.ult?'':'Parte · ')+au.nome+(!x.ok&&au.id&&EA(au).cont&&EA(au).efT?' · p. '+EA(au).cont:''):")
# reforço e revisões
rep("""${f.map(a=>{const p=pct(a.ac,a.q);return`<li><div><div><strong>${esc(a.nome)}</strong></div><div class="xs mut">${esc(a.m)} · ${decisao(p)}</div>""","""${f.map(a=>{const p=pct(a.ac,a.q);return`<li><div><div><strong>${esc(a.nome)}</strong></div><div class="xs mut">${esc(a.m)} · ${decisao(p)}${a.abr?' · caderno por abrangência: pode incluir conteúdo ainda não estudado':''}</div>""")
rep("<li>Entra todo assunto com 10+ questões e acerto abaixo de 70%, no máximo 15.</li>","<li>Entra todo assunto com 10+ questões e acerto abaixo de 70%, no máximo 15. Contam só questões de fixação, revisão e reforço de aulas já estudadas: diagnóstico e treino de prova não entram.</li>")
rep("views['revisao-hoje']=()=>{const rv=revsHoje(),t=today(),prox=[];S.assuntos.forEach(a=>(a.revs||[]).forEach(r=>{if(!r.done&&r.due>t&&r.due<=add(t,7))prox.push({a,r})}));prox.sort((x,y)=>x.r.due.localeCompare(y.r.due));","views['revisao-hoje']=()=>{const rv=revsHoje(),t=today(),prox=revsProx(7);")
rep("""${prox.slice(0,12).map(({a,r})=>`<li><div><span class="pill">R${r.n}</span> ${esc(a.nome)}<div class="xs mut">${esc(a.m)}</div></div>""","""${prox.slice(0,12).map(({a,r})=>`<li><div><span class="pill">R${r.n}</span> ${esc(a.nome)}<div class="xs mut">${esc(a.m)}${escopoRev(a,r)?' · '+esc(escopoRev(a,r)):''}</div></div>""")
# edital: substitui a view antiga pelas novas (pdfBox, avanço, edital, detalhes)
rblock("views['estudo-edital']=()=>{","views['estudo-reforco']",open(P+'views2.js').read()+'\n')
# registro, edição e exclusão
rblock("function regForm(it,s){","/* ---------- cópia, restauração",open(P+'reg2.js').read()+'\n')
# ações
rblock(" rev(b){const a=S.assuntos.get(b.dataset.id);if(!a)return;const n=+b.dataset.n;const sid='rv'+a.id+'n'+n;"," 'add-a-open'()",open(P+'acts.js').read().rstrip('\n'))
rep("'ss-ed'(b){const s=S.sessoes.get(b.dataset.id);if(!s)return;modal(regForm(null,s),()=>salvaEdicao(s))},","'ss-ed'(b){const s=S.sessoes.get(b.dataset.id);if(!s)return;modal(regForm(null,s),()=>salvaEdicao(s));regSync()},")
# sessões da semana: mostra páginas, material e finalidade
rep("""<td><strong>${esc(s.m)}</strong>${s.assunto?'<div class="xs mut">'+esc(s.assunto)+'</div>':''}</td>""","""<td><strong>${esc(s.m)}</strong>${s.assunto?'<div class="xs mut">'+esc(s.assunto)+(s.pg?' · '+pgTxt([s.pg]):'')+(s.mt&&s.mt!=='pdf'?' · '+MTN[s.mt]:'')+(s.tc?' · teoria concluída':'')+(+s.q&&s.fin?' · '+FIN[s.fin]:'')+'</div>':''}</td>""")
# versão da interpretação dos dados (migração sem reescrever registros antigos)
rep("function afterSync(){render();replay()}","function afterSync(){render();replay();migra()}\n/* migração da etapa 2: interpretativa. Nenhum registro antigo é reescrito; o que era “estudado” sem páginas\n   passa a ser lido como progresso legado a confirmar. Fica registrada a versão (pode rodar de novo sem duplicar). */\nfunction migra(){const c=cfg();if(mode!=='db'||!c||(c.mig&&c.mig.v>=2))return;const n=[...S.assuntos.values()].filter(a=>EA(a).leg).length;mutCfg(cur=>cur&&!(cur.mig&&cur.mig.v>=2)?{mig:{v:2,em:today(),legado:n}}:null)}")
# textos
rep("<li>O Painel mostra a missão do dia: a matéria do ciclo e o próximo PDF.</li>","<li>O Painel mostra a missão do dia: a matéria do ciclo, a aula e a página onde continuar.</li>")
# zerar: também limpa o progresso da etapa 2 (revisões feitas, conclusões e páginas informadas); intervalos dispensados ficam
rep("{q:0,ac:0,qBase:0,acBase:0,revs:[],estudado:firebase.firestore.FieldValue.delete(),_v:Date.now()}","{q:0,ac:0,qBase:0,acBase:0,revs:[],rvd:[],estudado:firebase.firestore.FieldValue.delete(),tc:firebase.firestore.FieldValue.delete(),lp:firebase.firestore.FieldValue.delete(),ln:firebase.firestore.FieldValue.delete(),_v:Date.now()}")
open(sys.argv[1],'w').write(s)
print('ok',len(s))
