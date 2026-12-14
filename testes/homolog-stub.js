/* FALCO · homologação: Firebase simulado neste navegador, com dados fictícios. Nada vai para a nuvem. */
(function(){const KEY='falco_homolog_db';let store=new Map();try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o)store=new Map(Object.entries(o))}catch(e){}
const H=window.FALCO_HOMOLOG={offline:false,nega:false,fila:[]};
const salva=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(store)))}catch(e){}};
const seed=()=>{if(!store.has('admin/dono'))store.set('admin/dono',{uid:'homolog',email:'aluno.ficticio@exemplo.com'})};seed();salva();
const subs=new Set();const notify=()=>{salva();subs.forEach(f=>{try{f()}catch(e){}})};
const DELS='__fv_del__';const isDel=v=>v&&v.__fv===DELS;
const cl=o=>JSON.parse(JSON.stringify(o,(k,v)=>isDel(v)?undefined:v));
function setPath(o,k,v){const ps=k.split('.');let t=o;for(let i=0;i<ps.length-1;i++){t[ps[i]]={...(t[ps[i]]||{})};t=t[ps[i]]}const l=ps[ps.length-1];if(isDel(v))delete t[l];else t[l]=JSON.parse(JSON.stringify(v))}
const err=c=>{const e=new Error(c);e.code=c;return e};
/* grava: com "sem internet" aplica na hora e confirma quando a conexão volta; com "recusar" falha */
function commit(fn){if(H.nega)return Promise.reject(err('permission-denied'));fn();notify();if(!H.offline)return Promise.resolve();return new Promise(r=>H.fila.push(r))}
H.online=()=>{H.offline=false;const f=H.fila;H.fila=[];f.forEach(r=>r());notify()};
function docRef(path){const r={path,id:path.split('/').pop(),collection:c=>colRef(path+'/'+c),
 get:async(o)=>{if(H.offline&&o&&o.source==='server')throw err('unavailable');if(H.nega&&path.startsWith('users/'))throw err('permission-denied');return snap(path)},
 set:(o,opt)=>commit(()=>{if(opt&&opt.merge){const b={...(store.get(path)||{})};for(const[k,v]of Object.entries(o))setPath(b,k,v);store.set(path,b)}else store.set(path,cl(o))}),
 update:o=>{if(!store.has(path))return Promise.reject(err('not-found'));return commit(()=>{const b={...store.get(path)};for(const[k,v]of Object.entries(o))setPath(b,k,v);store.set(path,b)})},
 delete:()=>commit(()=>store.delete(path)),
 onSnapshot(a,b,c){const cb=typeof a==='function'?a:b;const f=()=>cb(snap(path));subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}};return r}
const meta=()=>({fromCache:false,hasPendingWrites:H.fila.length>0});
function snap(path){const d=store.get(path);return{id:path.split('/').pop(),exists:!!d,data:()=>d&&JSON.parse(JSON.stringify(d)),metadata:meta()}}
const kids=p=>[...store.keys()].filter(k=>k.startsWith(p+'/')&&k.split('/').length===p.split('/').length+1);
function colRef(path){return{doc:id=>docRef(path+'/'+id),
 get:async(o)=>{if(H.offline&&o&&o.source==='server')throw err('unavailable');return{docs:kids(path).map(k=>({id:k.split('/').pop(),data:()=>JSON.parse(JSON.stringify(store.get(k)))}))}},
 onSnapshot(a,b,c){const cb=typeof a==='function'?a:b;let prev=new Set();const f=()=>{const cur=new Set(kids(path)),ch=[];cur.forEach(k=>ch.push({type:'modified',doc:{id:k.split('/').pop(),data:()=>JSON.parse(JSON.stringify(store.get(k)))}}));prev.forEach(k=>{if(!cur.has(k))ch.push({type:'removed',doc:{id:k.split('/').pop()}})});prev=cur;
  cb({docChanges:()=>ch,docs:[...cur].map(k=>({id:k.split('/').pop(),data:()=>JSON.parse(JSON.stringify(store.get(k)))})),metadata:meta()})};subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}}}
const fs={settings(){},useEmulator(){},enablePersistence:async()=>{},collection:c=>colRef(c),
 waitForPendingWrites:()=>H.fila.length?new Promise(r=>H.fila.push(r)):Promise.resolve(),
 runTransaction:async fn=>{if(H.offline)throw err('unavailable');if(H.nega)throw err('permission-denied');const ops=[];const tx={get:async r=>snap(r.path),set:(r,o)=>ops.push(()=>store.set(r.path,cl(o))),update:(r,o)=>ops.push(()=>{const b={...(store.get(r.path)||{})};for(const[k,v]of Object.entries(o))setPath(b,k,v);store.set(r.path,b)})};const res=await fn(tx);ops.forEach(f=>f());notify();return res},
 batch(){const ops=[];const b={set:(r,o,opt)=>ops.push(()=>{if(opt&&opt.merge){const x={...(store.get(r.path)||{})};for(const[k,v]of Object.entries(o))setPath(x,k,v);store.set(r.path,x)}else store.set(r.path,cl(o))}),update:(r,o)=>ops.push(()=>{const x={...(store.get(r.path)||{})};for(const[k,v]of Object.entries(o))setPath(x,k,v);store.set(r.path,x)}),delete:r=>ops.push(()=>store.delete(r.path)),commit:()=>commit(()=>ops.forEach(f=>f()))};return b}};
const user={uid:'homolog',email:'aluno.ficticio@exemplo.com',displayName:'Aluno fictício'};let cur=null;const cbs=[];
const auth={get currentUser(){return cur},onAuthStateChanged(cb){cbs.push(cb);setTimeout(()=>cb(cur),0)},signInWithPopup:async()=>{cur=user;cbs.forEach(c=>c(cur))},signInWithRedirect(){},signOut:async()=>{cur=null;cbs.forEach(c=>c(null))},getRedirectResult:async()=>null};
const fa=()=>auth;fa.GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};
const ff=()=>fs;ff.FieldValue={delete:()=>({__fv:DELS})};
window.firebase={initializeApp(){},auth:fa,firestore:ff};
H.zerar=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith('falco_')||k.startsWith('mpm_')).forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()};})();
