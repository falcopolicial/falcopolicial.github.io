/* dados fictícios de exemplo (demonstração/homologação). Só neste navegador. */
(function(){const K='falco_homolog_db',U='__UID__',LEG=__LEG__;let o={};try{o=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
if(o['users/'+U])return;
const src=[...document.scripts].map(s=>s.textContent).find(t=>t.includes('const GRAN='));if(!src)return;
const G=JSON.parse(src.match(/const GRAN=(\[.*?\]);\n/)[1]);
const pre=JSON.parse(src.match(/'Fase 1 – Base \(20 h\)':(\[\[.*?\]\])/)[1].replace(/'/g,'"'));
const pad=n=>String(n).padStart(2,'0'),ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dd=n=>{const d=new Date();d.setDate(d.getDate()+n);return ds(d)};const seg=(()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return ds(d)})();
const now=Date.now();let ts=now-5*864e5;const T=()=>ts+=3600e3;
o['admin/dono']={uid:U,email:'aluno@exemplo.com'};
o['users/'+U]={ciclo:pre.map(([m,h])=>({m,h})),pos:1,voltas:0,posTs:now-864e5,horasSemana:20,sexo:'M',alvo:'PMDF e PMGO',fase:1,inicio:seg,mig:{v:2,em:dd(0),legado:LEG?1:0},_v:now};
const idx=m=>G.findIndex(g=>g[0]===m);
G.forEach(([m,n,p,g,r],i)=>{o['users/'+U+'/assuntos/d'+i]={id:'d'+i,m,nome:n,material:'Gran PDF · '+p+' p.',gran:g,res:r,o:i,q:0,ac:0,qBase:0,acBase:0,revs:[]}});
const lp=idx('Língua Portuguesa'),dc=idx('Direito Constitucional'),dp=idx('Direito Penal');
const S=(id,x)=>{o['users/'+U+'/sessoes/'+id]={id,v:2,x:3,ts:T(),material:'',q:0,ac:0,fx:{},...x}};
S('e1',{data:dd(-3),tipo:'estudo',m:G[lp][0],assunto:G[lp][1],aid:'d'+lp,mt:'pdf',pg:[1,35],min:60,ra:true});
S('e2',{data:dd(-2),tipo:'estudo',m:G[lp][0],assunto:G[lp][1],aid:'d'+lp,mt:'pdf',pg:[36,80],min:70,q:15,ac:11,fin:'fix'});
S('e3',{data:dd(-1),tipo:'questoes',m:G[dc][0],assunto:G[dc][1],aid:'d'+dc,min:30,q:20,ac:9,fin:'diag'});
S('e4',{data:dd(-1),tipo:'estudo',m:G[dp][0],assunto:G[dp][1],aid:'d'+dp,mt:'pdf',pg:[1,25],min:50});
const A=(i,q,ac)=>{const a=o['users/'+U+'/assuntos/d'+i];a.q=q;a.ac=ac};A(lp,15,11);A(dc,20,9);
if(LEG){const i=lp+1,a=o['users/'+U+'/assuntos/d'+i];a.estudado=dd(-12);a.revs=[{n:1,due:dd(-11),done:dd(-11)},{n:2,due:dd(-5)},{n:3,due:dd(18)}];delete a.qBase;delete a.acBase;a.q=10;a.ac=6;
 o['users/'+U+'/sessoes/old1']={id:'old1',data:dd(-12),ts:now-12*864e5,tipo:'estudo',m:a.m,assunto:a.nome,material:'Gran PDF, p. 1 a 40',min:60,q:10,ac:6}}
try{localStorage.setItem(K,JSON.stringify(o))}catch(e){return}location.reload()})();
