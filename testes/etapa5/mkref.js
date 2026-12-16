const fs=require('fs');const s=fs.readFileSync('/tmp/e21/new.html','utf8');const G=eval(s.match(/const GRAN=(\[[\s\S]*?\]);\n/)[1]);
const gid=i=>i==null?null:G[i][3];
const LP='Língua Portuguesa',IN='Inglês',MT='Matemática e Raciocínio Lógico',AT='Atualidades',LG='Legislação da PMDF',CR='Criminologia',DC='Direito Constitucional',DA='Direito Administrativo',DPn='Direito Penal',DPP='Direito Processual Penal',DPM='Direito Penal Militar',DPPM='Direito Processual Penal Militar';
// [n, matéria, assunto, aulaIdx|null, conf]
const Q=[[1,LP,'interpretação de texto',0,'alta'],[2,LP,'substituição de vocábulos (semântica)',2,'media'],[3,LP,'pontuação e ortografia',3,'media'],[4,LP,'interpretação de texto',0,'alta'],[5,LP,'estrutura do período',8,'media'],[6,LP,'finalidade/gênero textual',1,'media'],[7,LP,'concordância',7,'baixa'],[8,LP,'relações sintáticas',7,'media'],
[9,IN,'compreensão de texto',13,'alta'],[10,IN,'vocabulário em contexto',12,'alta'],[11,IN,'classe gramatical',12,'media'],[12,IN,'referência pronominal',12,'media'],
[13,MT,'lógica proposicional',17,'alta'],[14,MT,'probabilidade',15,'media'],[15,MT,'contagem',15,'alta'],[16,MT,'proporção',16,'alta'],[17,MT,'densidade e área',18,'baixa'],
[18,AT,'agricultura no DF',20,'baixa'],[19,AT,'crescimento urbano do DF',20,'baixa'],[20,AT,'Lago Paranoá',20,'baixa'],[21,AT,'órgãos de Brasília (Novacap)',20,'baixa'],
[22,LG,'LODF: poderes',30,'alta'],[23,LG,'LODF: servidores',29,'media'],[24,LG,'improbidade administrativa',74,'media'],[25,LG,'licenças do policial militar (Estatuto)',22,'media'],[26,LG,'transgressões disciplinares',null,'baixa'],[27,LG,'promoção por ato de bravura',23,'media'],
[28,CR,'funções da criminologia',108,'alta'],[29,CR,'objetos da criminologia',108,'alta'],[30,CR,'modelos de reação/política criminal',110,'alta'],
[31,DC,'Poder Judiciário',43,'alta'],[32,DC,'estado de defesa e de sítio',45,'alta'],[33,DC,'DH: uso da força (código de conduta)',null,'media'],[34,DC,'DH: Direito Internacional Humanitário',null,'media'],[35,DC,'DH: pena de morte (Pacto Civis e Políticos)',null,'baixa'],
[36,DA,'princípio da eficiência',69,'alta'],[37,DA,'investidura em cargo público',null,'media'],[38,DA,'princípio da proporcionalidade',69,'media'],[39,DA,'proibições ao servidor',null,'media'],[40,DA,'concessão de serviço público',78,'alta'],
[41,DPn,'Lei Maria da Penha (legislação especial)',null,'baixa'],[42,DPn,'lei penal no espaço',51,'alta'],[43,DPn,'excludentes de ilicitude',56,'alta'],[44,DPP,'notitia/delatio criminis',83,'alta'],[45,DPn,'Lei de Drogas (legislação especial)',null,'media'],
[46,DPP,'habeas corpus',null,'media'],[47,null,'não identificado',null,'baixa'],[48,null,'não identificado',null,'baixa'],[49,DPP,'flagrante preparado/esperado',90,'alta'],[50,DPP,'sistema de apreciação de provas',87,'alta'],[51,DPP,'Juizados Especiais (Lei 9.099)',null,'media'],
[52,DPM,'crime militar (art. 9º CPM)',93,'alta'],[53,DPM,'erro no CPM',95,'alta'],[54,DPM,'corrupção (crime militar em espécie)',null,'media'],[55,DPPM,'ação penal militar',105,'alta'],[56,DPPM,'denúncia militar',106,'baixa'],[57,null,'não identificado (motim ou insubmissão, CPM)',null,'baixa'],[58,DPPM,'deserção e insubmissão',106,'media'],[59,DPPM,'flagrante em crime militar',107,'media'],[60,DPPM,'liberdade provisória/preventiva militar',107,'media']];
const anul=new Set([17,21,34]);
const area=n=>n<=30?'basicos':'especificos';
const REF={versao:'2026-12-16',alvo:{concurso:'PMDF',cargo:'Soldado QPPMC',situacao:'sem edital',banca:{nome:'Cebraspe',sit:'OFC-ALVO',doc:'Nota Informativa nº 1/2026 DRS/PMDF (30/01/2026)',fonte:'estrategiaconcursos.com.br (secundária)',consulta:'2026-12-16'},formato:null,data:null,oficial:false},
 docs:[{id:'pmdf-sd-2018-edital',concurso:'PMDF',cargo:'Soldado QPPMC',ano:2018,banca:'IADES',doc:'Edital nº 21/DGP-PMDF, de 24/01/2018 (DODF nº 19, 26/01/2018)',fonte:'cópia do DODF (dhg1h5j42swfq.cloudfront.net) e Anexo I (cdn.direcaoconcursos.com.br)',consulta:'2026-12-16',sit:'OFC-ANT'},
  {id:'pmdf-sd-2018-gab',concurso:'PMDF',cargo:'Soldado QPPMC',ano:2018,banca:'IADES',doc:'Gabarito definitivo da prova objetiva (25/06/2018), tipo A',fonte:'arquivos.qconcursos.com',consulta:'2026-12-16',sit:'OFC-ANT'},
  {id:'pmdf-sd-2012-edital',concurso:'PMDF',cargo:'Soldado',ano:2012,banca:'Fundação Universa',doc:'Edital nº 41-DGP/PMDF, de 11/12/2012',fonte:'estrategiaconcursos (secundária)',consulta:'2026-12-16',sit:'OFC-ANT'}],
 historico:{doc:'pmdf-sd-2018-edital',total:60,valor:1,pen:null,areas:[{id:'basicos',q:30,min:15,mats:{[LP]:8,[IN]:4,[MT]:5,[AT]:4,[LG]:6,[CR]:3}},{id:'especificos',q:30,min:15,mats:{[DC]:null,[DA]:null,[DPn]:null,[DPP]:null,[DPM]:null,[DPPM]:null}}],elim:['zero em Língua Portuguesa','menos de 15 acertos em cada área'],discursiva:{max:10,min:6}},
 provas:[{id:'pmdf-sd-2018',ano:2018,banca:'IADES',cargo:'Soldado QPPMC',doc:'Caderno tipo A, aplicado em 20/05/2018',fonte:'arquivos.qconcursos.com',mapeada:true},
  {id:'pmdf-sd-2013',ano:2013,banca:'Fundação Universa',cargo:'Soldado Combatente',mapeada:false,motivo:'arquivo acessível só com verificação de segurança do site; não mapeada'},
  {id:'pmdf-sd-2009',ano:2009,banca:'CESPE',cargo:'Soldado (nível médio, 120 itens)',mapeada:false,motivo:'edital e escolaridade diferentes; arquivo não acessível daqui; não mapeada'}],
 questoes:Q.map(([n,m,as,i,c])=>({p:'pmdf-sd-2018',n,area:area(n),m,assunto:as,gid:gid(i),sit:anul.has(n)?'anulada':'valida',conf:c})),
 outros:['Realidade de Goiás'],
 semMaterial:['Lei 6.450/1977 (organização básica da PMDF)','Decreto 7.165/2010','Lei 12.986/2014 (CNDH)','DIH, uso da força e armas de fogo, grupos vulneráveis','Agentes públicos, regime disciplinar e controle da Administração','Crimes contra a Administração Pública e contra o sentimento religioso','Legislação penal especial (11.343, 8.072, 7.716, 9.455, 9.605, 4.898, 10.826, 5.553, 8.078, 8.069, 10.054, 9.099)','Habeas corpus; controle externo da atividade policial','Crimes militares em tempo de paz (parte especial do CPM)','Deserção, insubmissão, menagem, prisão administrativa disciplinar'],
 corresp:{}};
// correspondência por gid
const conf=[21,22,23,24,26,27,28,29,30,31],comp=[14,11];const atual=[25,75,76,77,88];
G.forEach((a,i)=>{REF.corresp[a[3]]=conf.includes(i)?'conf':comp.includes(i)?'comp':atual.includes(i)?'semc':'parc'});
REF.questoes.forEach(q=>{const p=REF.provas.find(x=>x.id===q.p);if(p)q.ano=p.ano});
fs.writeFileSync('/tmp/e21/e5/ref5.json',JSON.stringify(REF));console.log(Object.values(REF.corresp).reduce((o,v)=>(o[v]=(o[v]||0)+1,o),{}),REF.questoes.filter(q=>q.gid).length,new Set(G.map(a=>a[3])).size);
