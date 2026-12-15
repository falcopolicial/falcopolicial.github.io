import re,html,json,sys
def paras(k):
    import os
    if os.path.exists(f"/tmp/e21/leis/raw/{k}.txt"):return open(f"/tmp/e21/leis/raw/{k}.txt").read().split("\n")
    s=open(f'/tmp/e21/leis/raw/{k}.html',encoding='utf8',errors='replace').read()
    s=re.sub(r'<!--.*?-->','',s,flags=re.S);s=re.sub(r'<(script|style)[^>]*>.*?</\1>','',s,flags=re.S|re.I)
    out=[]
    for p in re.findall(r'<p\b[^>]*>(.*?)</p>',s,flags=re.S|re.I):
        t=html.unescape(re.sub(r'<[^>]+>','',p)).replace('\xa0',' ')
        t=re.sub(r'\s+',' ',t).strip()
        if t:out.append(t)
    return out
HEAD=re.compile(r'^(TÍTULO|TITULO|CAPÍTULO|CAPITULO|Seção|SEÇÃO|Subseção|SUBSEÇÃO|LIVRO|PARTE (GERAL|ESPECIAL)|Título|Capítulo)\b',re.I)
ART=re.compile(r'^Arts?\.?\s*(\d+)\s*[º°o]?(?:-([A-Z]{1,2})(?=[\s\.]))?(?:\.?\s*a\s*(\d+))?')
KS=['LIVRO','PARTE','TITULO','CAPITULO','SECAO','SUBSECAO']
def commit(ctx,pend,name):
    lvl,h=pend;L=lvl if lvl in KS else 'PARTE';ctx=dict(ctx)
    for x in KS[KS.index(L):]:ctx.pop(x,None)
    ctx[L]=h+(' – '+name if name else '');return ctx
def parse(k,start=None,stop=None):
    start=start or None;stop=stop or None
    P=paras(k);arts={};order=[];ctx={};cur=None;pend=None;on=start is None
    for i,t in enumerate(P):
        if not on:
            if start and re.search(start,t):on=True
            else:continue
        if stop and re.search(stop,t):break
        if HEAD.match(t) and len(t)<90:
            if pend:ctx=commit(ctx,pend,None)
            lvl=t.split()[0].upper().replace('Í','I').replace('Ç','C')
            pend=(lvl,t);continue
        if pend and not ART.match(t) and len(t)<200:
            lvl,h=pend;ctx=dict(ctx)
            ks=['LIVRO','PARTE','TITULO','CAPITULO','SECAO','SUBSECAO'];L=lvl if lvl in ks else ('PARTE' if lvl.startswith('PARTE') else lvl)
            if L in ks:
                for x in ks[ks.index(L):]:ctx.pop(x,None)
            ctx[L]=h+' – '+t;pend=None;continue
        if pend:
            lvl,h=pend;ks=['LIVRO','PARTE','TITULO','CAPITULO','SECAO','SUBSECAO'];L=lvl if lvl in ks else 'PARTE'
            ctx=dict(ctx)
            if L in ks:
                for x in ks[ks.index(L):]:ctx.pop(x,None)
            ctx[L]=h;pend=None
        m=ART.match(t)
        if m:
            key=m.group(1)+('-'+m.group(2) if m.group(2) else '')
            if key in arts: key=key+'#'+str(i)
            cur={'k':key,'h':[ctx[x] for x in ['LIVRO','PARTE','TITULO','CAPITULO','SECAO','SUBSECAO'] if x in ctx],'t':[t]};arts[key]=cur;order.append(key)
        elif cur: cur['t'].append(t)
    return arts,order
if __name__=='__main__':
    k=sys.argv[1];a,o=parse(k,*(sys.argv[2:4] if len(sys.argv)>2 else []))
    print(k,len(o),o[:8],o[-5:]);
    for x in sys.argv[4:]:
        if x in a:print(json.dumps(a[x],ensure_ascii=False)[:1500])
