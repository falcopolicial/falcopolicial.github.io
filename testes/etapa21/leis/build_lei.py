import json,re,sys,html,hashlib
sys.path.insert(0,'/tmp/e21/leis')
from parse import parse,paras
HOJE='2026-12-15'
NL='https://normas.leg.br/?urn='
N={ # id: nome curto, identificação, urn/url, fonte, texto(bool), parse args, notas
'cf':dict(c='CF/88',n='Constituição da República Federativa do Brasil de 1988',u=NL+'urn:lex:br:federal:constituicao:1988-10-05;1988',f='Senado Federal (normas.leg.br) · compilação monovigente',pa=(None,'^ATO DAS DISPOSI')),
'cp':dict(c='CP',n='Código Penal · Decreto-Lei nº 2.848, de 7 de dezembro de 1940',u=NL+'urn:lex:br:federal:decreto.lei:1940-12-07;2848',f='Senado Federal (normas.leg.br) · compilação da Câmara dos Deputados',pa=(None,None)),
'cpp':dict(c='CPP',n='Código de Processo Penal · Decreto-Lei nº 3.689, de 3 de outubro de 1941',u=NL+'urn:lex:br:federal:decreto.lei:1941-10-03;3689',f='Senado Federal (normas.leg.br) · compilação da Câmara dos Deputados',pa=(None,None)),
'cpm':dict(c='CPM',n='Código Penal Militar · Decreto-Lei nº 1.001, de 21 de outubro de 1969',u=NL+'urn:lex:br:federal:decreto.lei:1969-10-21;1001',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'cppm':dict(c='CPPM',n='Código de Processo Penal Militar · Decreto-Lei nº 1.002, de 21 de outubro de 1969',u=NL+'urn:lex:br:federal:decreto.lei:1969-10-21;1002',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'l7289':dict(c='Lei 7.289/84',n='Lei nº 7.289, de 18 de dezembro de 1984 · Estatuto dos Policiais Militares da PMDF',u=NL+'urn:lex:br:federal:lei:1984-12-18;7289',f='Senado Federal (normas.leg.br) · compilação da Câmara dos Deputados',pa=(None,None)),
'l12086':dict(c='Lei 12.086/09',n='Lei nº 12.086, de 6 de novembro de 2009',u=NL+'urn:lex:br:federal:lei:2009-11-06;12086',f='Senado Federal (normas.leg.br) · compilação da Câmara dos Deputados',pa=(None,'^ANEXO')),
'd10443':dict(c='Decreto 10.443/20',n='Decreto nº 10.443, de 28 de julho de 2020',u=NL+'urn:lex:br:federal:decreto:2020-07-28;10443',f='Senado Federal (normas.leg.br) · publicação original (nenhuma alteração registrada no Senado até '+HOJE+')',pa=(None,None)),
'd88777':dict(c='R-200',n='Decreto nº 88.777, de 30 de setembro de 1983 · Regulamento para as Polícias Militares e Corpos de Bombeiros Militares (R-200)',u=NL+'urn:lex:br:federal:decreto:1983-09-30;88777',f='Senado Federal (normas.leg.br) · publicação original; arts. 21 e 23 foram alterados depois (texto desses artigos só na fonte oficial)',pa=('Este Regulamento estabelece',None),alt={'21','23'}),
'l8429':dict(c='Lei 8.429/92',n='Lei nº 8.429, de 2 de junho de 1992 · Improbidade Administrativa',u=NL+'urn:lex:br:federal:lei:1992-06-02;8429',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'l9784':dict(c='Lei 9.784/99',n='Lei nº 9.784, de 29 de janeiro de 1999 · Processo Administrativo Federal',u=NL+'urn:lex:br:federal:lei:1999-01-29;9784',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'l14133':dict(c='Lei 14.133/21',n='Lei nº 14.133, de 1º de abril de 2021 · Licitações e Contratos Administrativos',u=NL+'urn:lex:br:federal:lei:2021-04-01;14133',f='Senado Federal (normas.leg.br). Ainda não há compilação oficial atualizada: o texto não é guardado na FALCO, só a indicação dos artigos.',pa=(None,None),sem=1),
'l7960':dict(c='Lei 7.960/89',n='Lei nº 7.960, de 21 de dezembro de 1989 · Prisão Temporária',u=NL+'urn:lex:br:federal:lei:1989-12-21;7960',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'd678':dict(c='Pacto de São José',n='Convenção Americana sobre Direitos Humanos (Pacto de São José da Costa Rica) · promulgada pelo Decreto nº 678, de 6 de novembro de 1992',u=NL+'urn:lex:br:federal:decreto:1992-11-06;678',f='Senado Federal (normas.leg.br) · publicação original (nenhuma alteração registrada)',pa=None),
'd7037':dict(c='PNDH-3',n='Decreto nº 7.037, de 21 de dezembro de 2009 · Programa Nacional de Direitos Humanos (PNDH-3)',u=NL+'urn:lex:br:federal:decreto:2009-12-21;7037',f='Senado Federal (normas.leg.br). Sem compilação oficial atualizada (art. 4º revogado pelo Decreto 10.087/2019): só a indicação, sem texto guardado.',pa=None,sem=1),
'lc95':dict(c='LC 95/98',n='Lei Complementar nº 95, de 26 de fevereiro de 1998 · Elaboração, redação e alteração das leis',u=NL+'urn:lex:br:federal:lei.complementar:1998-02-26;95',f='Senado Federal (normas.leg.br) · texto atualizado',pa=(None,None)),
'lodf':dict(c='LODF',n='Lei Orgânica do Distrito Federal, de 8 de junho de 1993',u='https://www.sinj.df.gov.br/sinj/Norma/66634/Lei_Org_nica_08_06_1993.html',f='SINJ-DF (Sistema Integrado de Normas Jurídicas do DF) · texto compilado',pa=(None,'^ATO DAS DISPOSI')),
}
def conv():
    P=paras('d678');i=P.index('CONVENÇÃO AMERICANA SOBRE DIREITOS HUMANOS');arts={};o=[];ctx=[];cd={};cur=None;pend=None;j=i+1
    while j<len(P):
        t=P[j]
        if re.match(r'^(PARTE|CAPÍTULO|Seção)\b',t):
            lvl=t.split()[0];nome=P[j+1] if j+1<len(P) and not re.match(r'^(ARTIGO|PARTE|CAPÍTULO|Seção)',P[j+1]) else ''
            h=t+(' – '+nome if nome else '')
            if lvl=='PARTE':cd={'PARTE':h}
            elif lvl=='CAPÍTULO':cd={**({'PARTE':cd['PARTE']} if 'PARTE' in cd else {}),'CAP':h}
            else:cd={**cd,'SEC':h}
            ctx=[cd[x] for x in ('PARTE','CAP','SEC') if x in cd]
            j+=2 if nome else 1;continue
        m=re.match(r'^ARTIGO (\d+)$',t)
        if m:
            k=m.group(1);tit=P[j+1] if j+1<len(P) else '';cur={'k':k,'h':list(ctx),'t':['Artigo '+k+' – '+tit]};arts[k]=cur;o.append(k);j+=2;continue
        if cur:cur['t'].append(t)
        j+=1
    return arts,o
TX={}
for k,v in N.items():
    if k=='d7037':TX[k]=({},[]);continue
    if v.get('sem'):
        a,o=parse(k)  # só estrutura (para validar os intervalos)
        TX[k]=(a,o);continue
    if k=='d678':TX[k]=conv();continue
    if k=='d7037':TX[k]=({},[]);continue
    TX[k]=parse(k,*v['pa'])
# intervalos por aula (gid -> [classe, provisória, [(norma, 'de-ate', ...)], obs])
G=json.loads(re.search(r'^const GRAN=(\[.*?\]);',open('/tmp/e2/new.html').read(),re.M).group(1))
NOME={g[1]:g[3] for g in G}
def R(*a):return list(a)
M={
'Elementos de Ortografia e Gramática, Técnica Legislativa e Atos Normativos':('P',1,[('lc95','1-19')],'A parte de técnica legislativa corresponde à LC 95/1998; a de ortografia e gramática não tem lei. Conferir no PDF quais artigos o material cobre.'),
'As Comunicações Oficiais':('N',0,[],'Baseia-se no Manual de Redação da Presidência da República, que não é lei.'),
'As Comunicações Oficiais, Aspectos Gerais da Redação Oficial':('N',0,[],'Baseia-se no Manual de Redação da Presidência da República, que não é lei.'),
'Lei 7.289/1984 - Estatuto dos Policiais Militares (parte 1)':('D',1,[('l7289','1-145')],'A aula é a própria lei. A divisão entre a parte 1 e a parte 2 não foi conferida no PDF: as duas apontam para a lei inteira até a conferência.'),
'Lei 7.289/1984 - Estatuto dos Policiais Militares (parte 2)':('D',1,[('l7289','1-145')],'A aula é a própria lei. A divisão entre a parte 1 e a parte 2 não foi conferida no PDF: as duas apontam para a lei inteira até a conferência.'),
'Lei 12.086/2009 - Parte I':('D',1,[('l12086','1-64')],'A aula é a própria lei. Indicado o Título I (Polícia Militar do DF, arts. 1º a 64); o Título II trata do Corpo de Bombeiros. Divisão entre as partes I e II pendente de conferência no PDF.'),
'Lei 12.086/2009 - Parte II':('D',1,[('l12086','1-64')],'A aula é a própria lei. Indicado o Título I (Polícia Militar do DF, arts. 1º a 64). Divisão entre as partes I e II pendente de conferência no PDF.'),
'Decreto 10.443/2020 - Parte I':('D',1,[('d10443','1-55')],'A aula é o próprio decreto. O catálogo só tem a parte I: quais capítulos ela cobre está pendente de conferência no PDF.'),
'Decreto 88.777/1983 - Regulamento (R-200)':('D',0,[('d88777','1-48')],'A aula é o próprio regulamento. Os arts. 21 e 23 foram alterados depois da publicação original: leia esses dois na fonte oficial.'),
'Lei Orgânica do DF - Título I: Fundamentos da Organização':('D',0,[('lodf','1-5')],'Título I da LODF.'),
'Lei Orgânica do DF - Título II: Organização do DF (parte 1)':('D',1,[('lodf','6-52')],'Título II da LODF (arts. 6º a 52). Divisão entre a parte 1 e a parte 2 pendente de conferência no PDF.'),
'Lei Orgânica do DF - Título II: Organização do DF (parte 2)':('D',1,[('lodf','6-52')],'Título II da LODF (arts. 6º a 52). Divisão entre a parte 1 e a parte 2 pendente de conferência no PDF.'),
'Lei Orgânica do DF - Título III: Organização dos Poderes':('D',0,[('lodf','53-124-B')],'Título III da LODF.'),
'Lei Orgânica do DF - Título VI: Ordem Social':('D',0,[('lodf','200-311')],'Título VI da LODF (Da Ordem Social e do Meio Ambiente).'),
'Conceito e Sentidos de Constituição':('N',0,[],'Conteúdo doutrinário.'),
'Classificação e Elementos da Constituição':('N',0,[],'Conteúdo doutrinário.'),
'Aplicabilidade das Normas Constitucionais':('V',0,[],'Conteúdo predominantemente doutrinário. Pode citar o art. 5º, § 1º, da CF: conferir no PDF.'),
'Poder Constituinte':('P',1,[('cf','60')],'Parte doutrinária e parte normativa (art. 60, emendas à Constituição). Conferir no PDF.'),
'Princípios Fundamentais':('D',0,[('cf','1-4')],'Título I da CF.'),
'Direitos e Deveres Individuais e Coletivos':('D',0,[('cf','5')],'Título II, Capítulo I da CF.'),
'Teoria Geral dos Direitos e Garantias Fundamentais':('P',1,[('cf','5')],'Conteúdo em boa parte doutrinário; os §§ 1º a 4º do art. 5º costumam ser cobrados aqui. Conferir no PDF.'),
'Organização Político-Administrativa do Estado':('D',1,[('cf','18-36')],'Título III, Capítulos I a VI da CF (organização, União, Estados, Municípios, DF e intervenção). Abrangência pendente de conferência no PDF.'),
'Administração Pública':('D',0,[('cf','37-43')],'Título III, Capítulo VII da CF.'),
'Poder Legislativo':('D',0,[('cf','44-75')],'Título IV, Capítulo I da CF.'),
'Poder Executivo':('D',0,[('cf','76-91')],'Título IV, Capítulo II da CF.'),
'Poder Judiciário':('D',0,[('cf','92-126')],'Título IV, Capítulo III da CF.'),
'Funções Essenciais à Justiça':('D',0,[('cf','127-135')],'Título IV, Capítulo IV da CF.'),
'Defesa do Estado e das Instituições Democráticas':('D',0,[('cf','136-144-B')],'Título V da CF (inclui a segurança pública, art. 144).'),
'DH - Política Nacional de Direitos Humanos':('P',1,[('d7037','*')],'Corresponde ao PNDH-3 (Decreto 7.037/2009). Não há compilação oficial atualizada: abra a fonte oficial.'),
'DH - Declaração Universal de Direitos Humanos':('V',0,[],'É um documento internacional da ONU, não uma norma brasileira. A fonte oficial (ONU) não foi conferida daqui.'),
'DH - Convenção Americana sobre Direitos Humanos':('D',0,[('d678','1-82')],'Texto da Convenção, anexo ao Decreto 678/1992.'),
'DH - Regras Mínimas da ONU para o Tratamento de Presos':('V',0,[],'Resolução da ONU (Regras de Nelson Mandela), não é lei brasileira. A fonte oficial não foi conferida daqui.'),
'Princípios, Fontes e Conflito Aparente de Normas':('P',1,[('cp','1')],'Conteúdo em boa parte doutrinário; o art. 1º (legalidade e anterioridade) é a base legal. Conferir no PDF.'),
'Lei Penal no Tempo e no Espaço':('D',0,[('cp','1-12')],'Título I da Parte Geral do CP.'),
'Teoria do Crime - Introdução':('V',0,[],'Conteúdo introdutório e doutrinário: correspondência legal não confirmada.'),
'Teoria do Crime - Aspectos Intermediários':('V',0,[],'Conteúdo não identificado só pelo título: conferir no PDF quais artigos do CP (13 a 25) são tratados.'),
'Teoria do Crime - Culpabilidade':('P',1,[('cp','21-22'),('cp','26-28')],'Erro de proibição e coação/obediência (arts. 21 e 22) e imputabilidade (arts. 26 a 28). Conferir no PDF.'),
'Teoria do Crime - Fato Típico':('P',1,[('cp','13-20')],'Relação de causalidade, tentativa, dolo, culpa e erro de tipo (arts. 13 a 20). Conferir no PDF.'),
'Teoria do Crime - Ilicitude e Excludentes':('D',0,[('cp','23-25')],'Exclusão de ilicitude, estado de necessidade e legítima defesa.'),
'Concurso de Pessoas':('D',0,[('cp','29-31')],'Título IV da Parte Geral do CP.'),
'Sanção Penal, Penas e Medidas de Segurança':('P',1,[('cp','32-76'),('cp','96-99')],'Espécies, cominação e aplicação das penas e medidas de segurança. Conferir no PDF se o material inclui sursis, livramento e efeitos da condenação (arts. 77 a 95).'),
'Concurso de Crimes':('D',0,[('cp','69-72')],'Concurso material, formal, crime continuado e multas no concurso.'),
'Crimes contra a Pessoa - Parte I':('P',1,[('cp','121-128')],'Divisão das quatro partes feita pela ordem dos capítulos do CP (Parte I: crimes contra a vida). Pendente de conferência no PDF.'),
'Crimes contra a Pessoa - Parte II':('P',1,[('cp','129-137')],'Divisão pela ordem dos capítulos do CP (lesões, periclitação e rixa). Pendente de conferência no PDF.'),
'Crimes contra a Pessoa - Parte III':('P',1,[('cp','138-145')],'Divisão pela ordem dos capítulos do CP (crimes contra a honra). Pendente de conferência no PDF.'),
'Crimes contra a Pessoa - Parte IV':('P',1,[('cp','146-154-B')],'Divisão pela ordem dos capítulos do CP (crimes contra a liberdade individual). Pendente de conferência no PDF.'),
'Crimes contra o Patrimônio - Parte I':('P',1,[('cp','155-160')],'Divisão pela ordem dos capítulos do CP (furto, roubo e extorsão). Pendente de conferência no PDF.'),
'Crimes contra o Patrimônio - Parte II':('P',1,[('cp','161-170')],'Divisão pela ordem dos capítulos do CP (usurpação, dano e apropriação indébita). Pendente de conferência no PDF.'),
'Crimes contra o Patrimônio - Parte III':('P',1,[('cp','171-183-A')],'Divisão pela ordem dos capítulos do CP (estelionato, receptação e disposições gerais). Pendente de conferência no PDF.'),
'Crimes contra a Dignidade Sexual':('D',0,[('cp','213-234-C')],'Título VI da Parte Especial do CP.'),
'Crimes contra a Incolumidade Pública':('D',0,[('cp','250-285')],'Título VIII da Parte Especial do CP.'),
'Conceito, Origem e Princípios do Direito Administrativo':('P',1,[('cf','37'),('l9784','2')],'Conteúdo em parte doutrinário; princípios expressos no art. 37 da CF e no art. 2º da Lei 9.784/99.'),
'Poderes Administrativos':('V',0,[],'Conteúdo predominantemente doutrinário (o conceito legal de poder de polícia está no CTN, não carregado aqui). Conferir no PDF.'),
'Organização Administrativa':('P',1,[('cf','37')],'Art. 37, XIX e XX, da CF. O Decreto-Lei 200/1967 não foi carregado: conferir no PDF.'),
'Atos Administrativos':('P',1,[('l9784','50-55')],'Conteúdo em boa parte doutrinário; motivação, anulação, revogação e convalidação na Lei 9.784/99 (arts. 50 a 55).'),
'Responsabilidade Civil do Estado':('P',1,[('cf','37')],'Art. 37, § 6º, da CF. O Código Civil (art. 43) não foi carregado.'),
'Lei 8.429/1992 - Improbidade Administrativa':('D',0,[('l8429','1-25')],'A aula é a própria lei.'),
'Lei 9.784/1999 - Processo Administrativo':('D',0,[('l9784','1-70')],'A aula é a própria lei.'),
'Lei 14.133/2021 - Licitações Públicas':('D',0,[('l14133','1-88')],'Títulos I e II da lei (disposições preliminares e licitações). Sem compilação oficial atualizada: leia na fonte oficial.'),
'Lei 14.133/2021 - Contratos Administrativos':('D',0,[('l14133','89-154')],'Título III da lei (contratos). Sem compilação oficial atualizada: leia na fonte oficial.'),
'Serviços Públicos':('P',1,[('cf','175')],'Art. 175 da CF. A Lei 8.987/1995 não foi carregada: conferir no PDF.'),
'Conceito, Características, Sistemas e Histórico':('P',1,[('cpp','3-A')],'Conteúdo em boa parte histórico e doutrinário; o art. 3º-A trata da estrutura acusatória (com decisões do STF sobre o juiz das garantias).'),
'Princípios Processuais Penais':('P',1,[('cf','5')],'Os princípios do processo penal estão em incisos do art. 5º da CF (ex.: LIII a LXVIII). Conferir no PDF.'),
'Lei Processual e suas Fontes':('D',0,[('cpp','1-3')],'Disposições preliminares do CPP.'),
'Interpretação da Lei Processual Penal':('P',1,[('cpp','3')],'Art. 3º do CPP; o restante é doutrina.'),
'Inquérito Policial':('D',0,[('cpp','4-23')],'Título II do Livro I do CPP.'),
'Demais Instrumentos de Investigação Criminal':('V',0,[],'Normas não identificadas só pelo título (podem incluir leis especiais). Conferir no PDF.'),
'Ação Penal':('D',0,[('cpp','24-62')],'Título III do Livro I do CPP.'),
'Jurisdição e Competência':('D',0,[('cpp','69-91')],'Título V do Livro I do CPP.'),
'Teoria Geral das Provas':('P',1,[('cpp','155-157')],'Disposições gerais sobre a prova.'),
'Cadeia de Custódia':('D',0,[('cpp','158-A-158-F')],'Arts. 158-A a 158-F do CPP.'),
'Provas em Espécie':('P',1,[('cpp','158-250')],'Título VII do CPP (exame de corpo de delito em diante). Conferir no PDF quais meios de prova o material cobre.'),
'Prisões Cautelares no Código de Processo Penal':('D',0,[('cpp','282-318-B')],'Título IX do CPP: disposições gerais, flagrante, preventiva e domiciliar.'),
'Prisão Temporária (Lei 7.960/1989)':('D',0,[('l7960','1-7')],'A aula é a própria lei.'),
'Liberdade Provisória e Medidas Cautelares':('D',0,[('cpp','319-350')],'Medidas cautelares diversas da prisão e liberdade provisória.'),
'Aplicação da Lei Penal Militar':('D',0,[('cpm','1-28')],'Título I da Parte Geral do CPM.'),
'Introdução ao Direito Penal Militar':('V',0,[],'Conteúdo introdutório: correspondência legal não confirmada.'),
'Do Crime':('D',0,[('cpm','29-47')],'Título II da Parte Geral do CPM.'),
'Da Imputabilidade Penal':('D',0,[('cpm','48-52')],'Título III da Parte Geral do CPM.'),
'Do Concurso de Agentes':('D',0,[('cpm','53-54')],'Título IV da Parte Geral do CPM.'),
'Das Penas':('P',1,[('cpm','55-109')],'Título V do CPM. Há três aulas sobre penas no catálogo: a divisão entre elas está pendente de conferência no PDF.'),
'Das Medidas de Segurança':('D',0,[('cpm','110-120')],'Título VI da Parte Geral do CPM.'),
'Da Ação Penal':('D',0,[('cpm','121-122')],'Título VII da Parte Geral do CPM.'),
'Das Penas no CPM':('P',1,[('cpm','55-109')],'Título V do CPM. Divisão entre as três aulas de penas pendente de conferência no PDF.'),
'Penas e Medidas de Segurança':('P',1,[('cpm','55-120')],'Títulos V e VI do CPM. Divisão entre as aulas de penas pendente de conferência no PDF.'),
'Aplicação da Lei Processual Penal Militar':('D',0,[('cppm','1-6')],'Título I do CPPM.'),
'Polícia Judiciária Militar e Inquérito Policial Militar':('D',0,[('cppm','7-28')],'Títulos II e III do CPPM.'),
'Ação Penal Militar':('D',0,[('cppm','29-33')],'Título IV do CPPM.'),
'Competência, Denúncia e Processos Especiais':('P',1,[('cppm','77-81'),('cppm','85-110'),('cppm','451-498')],'Denúncia (arts. 77 a 81), competência (arts. 85 a 110) e processos especiais (arts. 451 a 498). Abrangência pendente de conferência no PDF.'),
'Medidas Preventivas e Assecuratórias no CPPM':('D',0,[('cppm','170-276')],'Título XIII do CPPM.'),
}
def expand(k,spec):
    a,o=TX[k]
    if spec=='*':return []
    m=re.match(r'^(\d+(?:-[A-Z]{1,2})?)(?:-(\d+(?:-[A-Z]{1,2})?))?$',spec)
    # aceita "158-A-158-F"
    p=spec.split('-');parts=[];i=0
    while i<len(p):
        x=p[i]
        if i+1<len(p) and re.match(r'^[A-Z]{1,2}$',p[i+1]):x+='-'+p[i+1];i+=1
        parts.append(x);i+=1
    de=parts[0];ate=parts[-1]
    assert de in o,(k,de);assert ate in o,(k,ate)
    return o[o.index(de):o.index(ate)+1]
ROM=r'^([IVXLC]+)\s*[–-]'
def chunks(u):
    t=u['t']
    if len(t)<=26:return[t]
    out=[];cur=[]
    for ln in t:
        if len(cur)>=18 and re.match(r'^([IVXLC]+\s*[–-]|§|Parágrafo)',ln):out.append(cur);cur=[]
        cur.append(ln)
    if cur:out.append(cur)
    return out
def rot(lines,first):
    def lab(l):
        m=re.match(r'^([IVXLC]+)\s*[–-]',l)
        if m:return m.group(1)
        m=re.match(r'^(§\s*\d+[º°]?(?:-[A-Z])?)',l)
        if m:return m.group(1)
        if l.startswith('Parágrafo único'):return 'parágrafo único'
        return None
    a=None if first else lab(lines[0]);b=None
    for l in reversed(lines):
        b=lab(l)
        if b:break
    return (a or 'caput')+' a '+(b or 'fim')
def artLabel(k,key,first=''):
    m=re.match(r'^(Arts\.\s*[^()]+?)\s*\(',first)
    if m:return m.group(1).strip()
    b=key.split('#')[0]
    if k=='d678':return 'Artigo '+b
    n=re.match(r'^(\d+)(.*)$',b);return 'Art. '+n.group(1)+('º' if int(n.group(1))<10 else '')+n.group(2)
OUT={};UN={}
for nid,v in N.items():
    a,o=TX[nid]
    if v.get('sem') or nid=='d7037':continue
    OUT[nid]={'id':nid,'nome':v['n'],'curto':v['c'],'fonte':v['f'],'url':v['u'],'conferido':HOJE,'u':{},'ordem':[]}
used={}
LEI={};INV=[]
for gi,g in enumerate(G):
    m,nome,p,gid=g[0],g[1],g[2],g[3]
    c,prov,specs,obs=M.get(nome,('N',0,[],'Sem correspondência com legislação (matéria não jurídica).' if m in('Língua Portuguesa','Inglês','Matemática e Raciocínio Lógico','Atualidades','Criminologia') else None))
    assert obs is not None,('sem classificação',nome)
    keys=[];disp=[]
    for nid,spec in specs:
        arts=expand(nid,spec);disp.append([nid,spec])
        for k in arts:
            if N[nid].get('sem'):keys.append(nid+':'+k.split('#')[0]);continue
            u=TX[nid][0][k];ch=chunks(u)
            for ci,lines in enumerate(ch):
                key=nid+':'+k.split('#')[0]+(f'.{ci+1}' if len(ch)>1 else '')
                keys.append(key)
                if key not in OUT[nid]['u']:
                    alt=k in N[nid].get('alt',set())
                    rv=bool(re.match(r'^Arts?\.?\s*[0-9A-Za-zº°\-]+(\s*a\s*[0-9º°]+)?\.?\s*[–-]?\s*\(\s*(Revogad|VETAD)',lines[0],re.I)) or 'revogado/alterado' in lines[0]
                    OUT[nid]['u'][key]={'a':artLabel(nid,k,u['t'][0])+(f' ({rot(lines,ci==0)})' if len(ch)>1 else ''),'h':u['h'],'t':[] if alt else lines,**({'alt':1} if alt else {}),**({'rev':1} if rv else {})}
                    OUT[nid]['ordem'].append(key)
    # sem dispositivos utilizáveis => não mostra botão (pendente)
    LEI[gid]={'c':c,**({'p':1} if prov else {}),'d':disp,'k':keys,'o':obs}
    INV.append({'i':gi,'m':m,'aula':nome,'gid':gid,'c':c,'prov':prov,'d':disp,'n':len(keys),'obs':obs})
# ordena unidades na ordem do documento
for nid,o in OUT.items():
    a,order=TX[nid];pos={}
    for i,k in enumerate(order):pos[k.split('#')[0]]=i
    o['ordem'].sort(key=lambda x:(pos.get(x.split(':')[1].split('.')[0],1e9),int(x.split('.')[1]) if '.' in x.split(':')[1] else 0))
    o['hash']=hashlib.sha256(json.dumps(o['u'],ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:16]
    json.dump(o,open(f'/tmp/e21/lei/{nid}.json','w'),ensure_ascii=False,separators=(',',':'))
NORMAS={k:{'c':v['c'],'n':v['n'],'u':v['u'],'f':v['f'],**({'sem':1} if v.get('sem') or k=='d7037' else {}),'conf':HOJE,**({'h':OUT[k]['hash'],'nu':len(OUT[k]['u'])} if k in OUT else {})} for k,v in N.items()}
# rótulo curto de cada unidade (para o registro guiado sem baixar o texto)
UL={}
for nid,o in OUT.items():
    for k,u in o['u'].items():UL[k]=u['a']
js='/* ---------- etapa 2.1: lei seca (vínculos por aula; o texto fica em lei/<norma>.json) ---------- */\nconst NORMAS='+json.dumps(NORMAS,ensure_ascii=False,separators=(',',':'))+';\nconst LEI='+json.dumps(LEI,ensure_ascii=False,separators=(',',':'))+';\nconst LEIU='+json.dumps(UL,ensure_ascii=False,separators=(',',':'))+';\n'
open('/tmp/e21/lei-map.js','w').write(js)
json.dump(INV,open('/tmp/e21/inventario.json','w'),ensure_ascii=False,indent=0)
from collections import Counter
print(Counter(x['c'] for x in INV),'provisórias',sum(x['prov'] for x in INV))
import os
print({k:os.path.getsize(f'/tmp/e21/lei/{k}.json')//1024 for k in OUT},'map KB',len(js)//1024)
