# Autoauditoria adversarial: cada mutação introduz um defeito da lista do §18; a suíte pura deve FALHAR em todas.
import subprocess, json, os
base=open('/tmp/e21/p/estr5-puro.js').read(); sub=json.load(open('/tmp/e21/e5/subst5.json'))
M=[
 ('peso inventado (área dividida entre as matérias)',"a.mats[m]!=null?{q:a.mats[m],","a.mats[m]!=null||true?{q:a.mats[m]??a.q/Object.keys(a.mats).length,",None),
 ('incidência sem fonte decidindo prioridade',"const usaIncidR=inc=>!!inc&&inc.qual==='informativa';","const usaIncidR=inc=>!!inc;",None),
 ('amostra duplicada',"const k=q.p+'#'+q.n;","const k=q.p+'#'+q.n+(q.caderno||'');",None),
 ('domínio falso (conhecimento prévio vira página lida)',"lid=A.reduce((s,a)=>s+Math.min(a.pg||0,a.lidas||0),0)","lid=A.reduce((s,a)=>s+Math.min(a.pg||0,a.prev?a.pg:(a.lidas||0)),0)",None),
 ('dificuldade exagerada (60% exato vira crítico)',"ac/q*100<crit?'crit'","ac/q*100<=crit?'crit'",None),
 ('conteúdo de outro concurso na frente',"(TIER[x.corr]??0)-(TIER[y.corr]??0)||","",None),
 ('oscilação de fase (sem estabilidade)',"const est=H.length>=P.faseEstavel&&C.every(c=>c.ok);","const est=last.ok;",None),
 ('mudança de fase sem evidência',"return{ok,para:ok?f+1:null,R}}","return{ok:true,para:f+1,R}}",None),
 ('nota errada (penalização ignorada)',"out.nota=ac*regra.valor-(+s.erros)*regra.pen;","out.nota=ac*regra.valor;",None),
 ('projeção irreal (ignora revisões)',"semana/7*dias;","semana/7*dias/(1-x.revFrac);",None),
 ('sobrecarga escondida (não lista o que não cabe)',"if(acc>disp)falta.push(it.id)","if(acc>disp*99)falta.push(it.id)",None),
 ('global dividido entre matérias',"porMat:Array.isArray(s.mat)?","porMat:!Array.isArray(s.mat)&&q>0?[{m:'todas',q,ac,cls:clsR(ac,q,60,80)}]:Array.isArray(s.mat)?",None),
 ('adiamento de fase ignorado',"if(adiado&&dif(hoje,adiado)<P.faseAdia)return{rec:null,R:last.R,adiada:true};\n return{rec:f+1,R:last.R}}","return{rec:f+1,R:last.R}}",None),
 ('outro concurso sem redução no ciclo',None,"if(x.outro){s*=(P.outroFator||0.5);R.push('conteúdo de outro concurso')}","if(x.outro){R.push('conteúdo de outro concurso')}"),
 ('ajuste cumulativo (fatores somados fora do limite)','MOTOR',"const cl=v=>Math.min(1+P.ajMax,Math.max(1-P.ajMax,v));","const cl=v=>v;"),
]
res=[]
for nome,a,b,c in M:
    est=base; sb=[list(x) for x in sub]; env=dict(os.environ,OUT='/tmp/mut/r.json',EST5='/tmp/mut/est.js',SUBST5='/tmp/mut/sub.json')
    env.pop('MOTOR3',None)
    if a=='MOTOR':
        mo=open('/tmp/e21/p/motor3-puro.js').read();assert mo.count(b)==1;open('/tmp/mut/motor.js','w').write(mo.replace(b,c));env['MOTOR3']='/tmp/mut/motor.js'
    elif a is not None:
        assert est.count(a)>=1,(nome,a[:50]); est=est.replace(a,b,1)
    else:
        assert sb[0][1].count(b)==1,(nome,b[:50]); sb[0][1]=sb[0][1].replace(b,c)
    open('/tmp/mut/est.js','w').write(est); json.dump(sb,open('/tmp/mut/sub.json','w'),ensure_ascii=False)
    r=subprocess.run(['node','/tmp/e21/e5/suite5p.js'],env=env,capture_output=True,text=True)
    falhas=[l.split('|')[1].strip()[:60] for l in r.stdout.splitlines() if l.startswith('FALHA')]
    res.append({'mutacao':nome,'detectada':r.returncode!=0,'testes_que_falharam':falhas})
    print(('DETECTADA ' if r.returncode else 'NÃO DETECTADA ')+'| '+nome+' | '+'; '.join(f[:40] for f in falhas[:3]))
json.dump(res,open('/tmp/e21/e5/autoauditoria-mutacoes.json','w'),ensure_ascii=False,indent=1)
print(sum(x['detectada'] for x in res),'/',len(res),'mutações detectadas')
