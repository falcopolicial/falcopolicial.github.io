import re,sys
src,stubf,out=sys.argv[1:4]
seedf=sys.argv[4] if len(sys.argv)>4 else None
s=open(src).read();stub=open(stubf).read()
stub=stub.replace("falco_homolog_db","falco_demo_db").replace("uid:'homolog'","uid:'demo'").replace("aluno.ficticio@exemplo.com","aluno.demo@exemplo.com").replace("'Aluno fictício'","'Aluno da demonstração'")
stub=stub.replace("let cur=null;","let cur=user;")
# zerar só apaga chaves da demonstração (mesmo domínio do site real)
stub=re.sub(r"H\.zerar=\(\)=>\{.*?location\.reload\(\)\};","H.zerar=()=>{try{Object.keys(localStorage).filter(k=>k==='falco_demo_db'||/_demo$/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()};",stub,flags=re.S)
assert "let cur=user;" in stub and "falco_demo_db" in stub and "/_demo$/" in stub
s,n=re.subn(r'<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>\s*<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"></script>\s*<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"></script>','<script>'+stub+'</script>',s)
assert n==1 and 'gstatic' not in s
bar='''<div id="dbar" style="position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:9999;background:#192635;border:1px solid #C6A15B;border-radius:12px;padding:8px 12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;font:12.5px Inter,system-ui,sans-serif;color:#E8E5DD;box-shadow:0 6px 24px rgba(0,0,0,.4);max-width:96vw">
<b style="color:#C6A15B;letter-spacing:.08em">DEMONSTRAÇÃO</b><span>Dados fictícios, salvos só neste navegador.</span>
<button id="d-zer" class="sm ghost" style="min-height:0;padding:4px 8px">Recomeçar a demonstração</button>
<button id="d-x" class="sm ghost" style="min-height:0;padding:4px 8px" aria-label="Esconder aviso">×</button></div>
<script>(function(){const H=window.FALCO_HOMOLOG;document.getElementById('d-zer').onclick=e=>{const b=e.target;if(b.dataset.c){H.zerar()}else{b.dataset.c=1;b.textContent='Toque de novo para apagar';setTimeout(()=>{delete b.dataset.c;b.textContent='Recomeçar a demonstração'},4000)}};document.getElementById('d-x').onclick=()=>document.getElementById('dbar').remove();})();</script>
'''
if seedf:
    sd=open(seedf).read().replace('falco_homolog_db','falco_demo_db').replace('__UID__','demo').replace('__LEG__','false')
    bar='<script>'+sd+'</script>\n'+bar
s=s.replace('</body>',bar+'</body>',1)
s,k=re.subn(r'const FBCFG=\{.*?\};','const FBCFG={apiKey:"demo",projectId:"demo-falco",authDomain:"localhost",appId:"demo"};',s,count=1,flags=re.S)
assert k==1 and 'mentoria-pm' not in s
s=re.sub(r'<title>[^<]*</title>','<title>FALCO · Demonstração</title>',s,count=1)
open(out,'w').write(s);print(len(s))
