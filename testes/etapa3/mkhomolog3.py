import re
s=open('/tmp/e21/new.html').read()
stub=open('/tmp/e1/homolog-stub.js').read()
s=re.sub(r'<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>\s*<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js"></script>\s*<script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js"></script>','<script>'+stub+'</script>',s)
assert 'gstatic' not in s
bar='''<div id="hbar" style="position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:9999;background:#192635;border:1px solid #C6A15B;border-radius:12px;padding:8px 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:12.5px Inter,system-ui,sans-serif;color:#E8E5DD;box-shadow:0 6px 24px rgba(0,0,0,.4);max-width:96vw">
<b style="color:#C6A15B">HOMOLOGAÇÃO</b><span>dados fictícios, só neste navegador</span>
<label style="display:flex;gap:4px;align-items:center;margin:0"><input type="checkbox" id="h-off" style="width:auto;min-height:0"> Simular sem internet</label>
<label style="display:flex;gap:4px;align-items:center;margin:0"><input type="checkbox" id="h-neg" style="width:auto;min-height:0"> Simular recusa do Firebase</label>
<button id="h-zer" class="sm ghost" style="min-height:0;padding:4px 8px">Recomeçar com os dados de exemplo</button></div>
<script>(function(){const H=window.FALCO_HOMOLOG;document.getElementById('h-off').onchange=e=>{H.offline=e.target.checked;if(!H.offline)H.online();window.dispatchEvent(new Event(H.offline?'offline':'online'))};
document.getElementById('h-neg').onchange=e=>{H.nega=e.target.checked};document.getElementById('h-zer').onclick=e=>{const b=e.target;if(b.dataset.c){H.zerar()}else{b.dataset.c=1;b.textContent='Toque de novo para apagar';setTimeout(()=>{delete b.dataset.c;b.textContent='Recomeçar com os dados de exemplo'},4000)}};
Object.defineProperty(navigator,'onLine',{get:()=>!H.offline,configurable:true});})();</script>
'''
sd=open('/tmp/e2/seed.js').read().replace('__UID__','homolog').replace('__LEG__','true')
bar='<script>'+sd+'</script>\n'+bar
s=s.replace('</body>',bar+'</body>',1)
s=re.sub(r'<title>[^<]*</title>','<title>FALCO homologação etapa 3</title><meta name="claude:search" content="Versão de homologação da plataforma de estudos FALCO, com dados fictícios e um Firebase simulado no navegador. Permite testar registro, edição e exclusão de sessões, gravação sem internet e recusa de gravação, a missão guiada, o plano semanal com estimativas e o motor de planejamento antes da publicação.">',s,count=1)
open('/tmp/e21/homolog3/index.html','w').write(s)
print(len(s))
