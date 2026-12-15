import json,subprocess,sys,os
U={'cf':'urn:lex:br:federal:constituicao:1988-10-05;1988','cp':'urn:lex:br:federal:decreto.lei:1940-12-07;2848','cpp':'urn:lex:br:federal:decreto.lei:1941-10-03;3689',
'cpm':'urn:lex:br:federal:decreto.lei:1969-10-21;1001','cppm':'urn:lex:br:federal:decreto.lei:1969-10-21;1002','l7289':'urn:lex:br:federal:lei:1984-12-18;7289',
'l12086':'urn:lex:br:federal:lei:2009-11-06;12086','d10443':'urn:lex:br:federal:decreto:2020-07-28;10443','d88777':'urn:lex:br:federal:decreto:1983-09-30;88777',
'l8429':'urn:lex:br:federal:lei:1992-06-02;8429','l9784':'urn:lex:br:federal:lei:1999-01-29;9784','l14133':'urn:lex:br:federal:lei:2021-04-01;14133',
'l7960':'urn:lex:br:federal:lei:1989-12-21;7960','d678':'urn:lex:br:federal:decreto:1992-11-06;678','d7037':'urn:lex:br:federal:decreto:2009-12-21;7037',
'lc95':'urn:lex:br:federal:lei.complementar:1998-02-26;95'}
def get(url,out):
    r=subprocess.run(['curl','-s','-m','120','-A','Mozilla/5.0','-o',out,'-w','%{http_code}',url],capture_output=True,text=True);return r.stdout
for k in (sys.argv[1:] or U):
    u=U[k];j=f'/tmp/e21/leis/raw/{k}.json'
    c=get('https://normas.leg.br/api/public/normas?urn='+u+'&&tipo_documento=maior-detalhe',j)
    try:d=json.load(open(j))
    except Exception as e:print(k,'json falhou',c);continue
    enc=[e for e in d.get('encoding',[]) if e.get('contentUrl')]
    cur=[e for e in enc if e.get('version')=='Current'] or []
    info={'k':k,'urn':u,'headline':d.get('headline'),'encs':[(e.get('version'),e.get('additionalType'),e.get('contentUrl')) for e in enc]}
    if not cur:print(k,'SEM Current',info['encs']);continue
    url=cur[0]['contentUrl'].replace('/api/binario/','/api/public/binario/')
    c=get(url,f'/tmp/e21/leis/raw/{k}.html');print(k,d.get('headline'),c,os.path.getsize(f'/tmp/e21/leis/raw/{k}.html'),cur[0].get('additionalType'))
