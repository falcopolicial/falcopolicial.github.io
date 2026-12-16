# Autoauditoria: cada mutação introduz no motor EST6 um defeito pedido nas correções; a suíte pura deve FALHAR em todas.
import subprocess, json, os
base=open('/tmp/e21/e6/estr6-puro.js').read()
M=[
 ('disponibilidade inflada (soma sem ajuste às horas da semana)',"let passos=Math.round((livre-S.reduce((a,m)=>a+H[m],0))/st);","let passos=4;"),
 ('matéria do ciclo descartada',"let out=blocos.map(b=>({m:b.m,h:b.h,i:b.i}));","let out=blocos.slice(1).map(b=>({m:b.m,h:b.h,i:b.i}));"),
 ('todas as matérias de uma vez',"let n=0;const lim=tudo?99:P.novas[f];","let n=0;const lim=99;"),
 ('sobrecarga de revisões ignorada',"if(sobre){espera.push","if(false){espera.push"),
 ('matéria relevante esquecida para sempre',"forc:(x.fora||0)>=P.espera[f]","forc:false"),
 ('tempo do bloco em andamento perdido',"if(b.h<need){","if(false){"),
 ('posição do ciclo reiniciada',"if(novaPos<0)novaPos=0;","novaPos=0;"),
 ('matéria sem material inventada',"if(c.x.semMat){","if(false){"),
 ('dificuldade persistente ignorada',"if(x.dif>0)k*=P.dif.x;",""),
 ('eliminatória fora da base',"x.peso>0&&(x.elim||","x.peso>0&&(false||"),
 ('consolidada concentrando tempo na Fase 3',"if(f>=3&&x.cob>=P.cons.cob&&!x.dif)k*=P.cons.x;",""),
 ('fundamentos ignorados na Fase 1',"gFund=f>=2||fundOk>=P.fundFrac||tudo","gFund=true"),
]
res=[]
for nome,a,b in M:
    assert base.count(a)==1,(nome,a[:50]); open('/tmp/mut6/e.js','w').write(base.replace(a,b))
    r=subprocess.run(['node','/tmp/e21/e6/suite6p.js'],env=dict(os.environ,EST6='/tmp/mut6/e.js'),capture_output=True,text=True)
    f=[l.split('|')[1].strip()[:70] for l in r.stdout.splitlines() if l.startswith('FALHA')]
    res.append({'mutacao':nome,'detectada':r.returncode!=0,'testes_que_falharam':f})
    print(('DETECTADA ' if r.returncode else 'NÃO DETECTADA ')+'| '+nome+' | '+'; '.join(x[:45] for x in f[:2]))
json.dump(res,open('/tmp/e21/e6/mut6-puro.json','w'),ensure_ascii=False,indent=1)
print(sum(x['detectada'] for x in res),'/',len(res),'mutações detectadas')
