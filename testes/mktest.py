import sys,re
s=open(sys.argv[1]).read()
s=s.replace('https://www.gstatic.com/firebasejs/10.14.1/','/fb/')
s=re.sub(r'const FBCFG=\{.*?\};','const FBCFG={apiKey:"fake",projectId:"demo-falco",authDomain:"localhost",appId:"x"};',s,count=1,flags=re.S)
hook='''<script>
(function(){const U=window.__U;const cbs=[];let cur=U||null;
const stub={get currentUser(){return cur},onAuthStateChanged(cb){cbs.push(cb);setTimeout(()=>cb(cur),0);return()=>{}},signInWithPopup:async()=>{cur=window.__U;cbs.forEach(c=>c(cur))},signInWithRedirect(){},signOut:async()=>{cur=null;cbs.forEach(c=>c(null))},getRedirectResult:async()=>null};
const fa=()=>stub;fa.GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};firebase.auth=fa;
window.__FALCO_EMU=(fs)=>{fs.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true});fs.useEmulator('127.0.0.1',8080,{mockUserToken:{sub:U.uid,user_id:U.uid,email:U.email,email_verified:true}})};})();
</script>
'''
s=s.replace('<script>\n{',hook+'<script>\n{',1)
if 'if(window.__FALCO_EMU)' not in s:
    s=s.replace("const fs=firebase.firestore();","const fs=firebase.firestore();window.__FALCO_EMU(fs,auth);",1)
open(sys.argv[2],'w').write(s)
