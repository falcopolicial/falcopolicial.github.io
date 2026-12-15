# FALCO · Etapa 2.1 — relatório de entrega

Estudo guiado pela missão e lei seca integrada à metodologia. Entrega para homologação em 15/12/2026. Nada foi publicado no site definitivo: o endereço principal continua na etapa 1 e a etapa 3 não foi iniciada.

## Onde testar

- **Homologação 2.1** (dados fictícios, Firebase simulado no navegador): https://claude.ai/artifact/WJGVea4JjsHMiLs5QhfxKz
- **Demonstração pública** atualizada, sem login e sem o Firebase de produção: https://falcopolicial.github.io/demo/
- **Código**: ramo `homologacao-etapa2-1` do repositório. Ponto de restauração anterior às mudanças: ramo `restauracao-etapa2-2026-12-15`.

Roteiro rápido: no Painel, toque em **Iniciar missão**, faça a etapa do PDF (Começar → Concluir etapa), atualize a página no meio para ver que a missão continua, e abra **Lei seca** numa aula de Direito Constitucional ou Penal pelo Edital.

## 1. As 6 decisões

| Decisão | O que foi feito |
|---|---|
| D1 Conclusão automática por páginas | Mantida. Páginas lidas, dispensadas, conclusão manual e aula sintética continuam separadas. Chegar à última página sozinho não conclui. |
| D2 Revisões | Agora por **trecho**: cada dia em que entram páginas novas cria um trecho com R1 (+1 dia), R2 (+7) e R3 (+30) contados da data dele. Trechos do mesmo dia se juntam. Revisões de datas próximas viram **uma atividade só** (tolerância: R1 0 dia, R2 2, R3 7, R4+ 10), e cada revisão guarda o próprio escopo e histórico. Página repetida não cria revisão nova. Conteúdo estudado depois de uma revisão não conta como revisado nela. Sem limite universal de páginas; gestão de carga fica para a etapa 4. |
| D3 Fixação | Independente do domínio. Na missão, a etapa de questões registra fixação automaticamente quando há execução real (quantidade e acertos). Critérios de qualidade ficam para a etapa 3. |
| D4 Aulas legadas | Revisões pendentes de aulas legadas não confirmadas ficam **suspensas** (registradas, fora de "hoje" e do plano). Voltam a valer quando você confirma onde parou. |
| D5 Conhecimento prévio | Adiado para a etapa 3. |
| D6 Cadernos por abrangência | Resultados guardados como desempenho agregado do caderno. Não geram reforço da aula enquanto a teoria não estiver concluída. |

## 2. Fluxo guiado (padrão)

O Painel mostra o bloco do ciclo, a aula, a página de continuidade, o PDF, o caderno do TEC, a lei da aula (quando há) e o tempo previsto. **Iniciar missão** cria as etapas aplicáveis, sem obrigar todas:

- revisões vencidas da matéria (até 3, agrupadas);
- estudo do PDF (se a teoria não está concluída);
- lei seca (se a aula tem correspondência utilizável);
- questões de fixação ou diagnóstico (se há caderno);
- fixação pendente de aula já concluída;
- reforço.

Cada etapa tem Começar, Pausar, Pular e Concluir. Só a etapa ativa conta tempo; intervalos de mais de 15 minutos sem atividade não contam e pausam sozinhos. Ao concluir uma etapa, a sessão é salva na hora, ligada à missão e à aula original, e a primeira etapa concluída marca o bloco de hoje no plano. A missão fica guardada no aparelho: sair para o Gran ou o TEC, atualizar ou fechar a página não perde nada. **Encerrar missão** pergunta se o bloco foi concluído e só então avança o ciclo (uma vez). O bloco pode terminar sem terminar o PDF.

O registro pede só o que a FALCO não sabe:
- PDF: última página, intervalos extras e tempo;
- questões: quantidade e acertos;
- lei: dispositivos lidos;
- revisão: resultado, com questões ou recuperação ativa como evidência, e dificuldades (opcional).

O tempo vem do cronômetro e pode ser editado. Abrir o PDF, o TEC ou a lei não registra estudo: só conta o que você confirma.

## 3. Modo livre

O link discreto **Registrar outra atividade** abre o formulário completo (matéria, aula, tipo, páginas, questões, lei). A atividade entra no histórico e nas estatísticas. Conciliação:

- só marca o plano se for da mesma matéria e do mesmo dia;
- a opção "concluí o bloco" só aparece quando a matéria é a do bloco atual;
- atividade de outra matéria nunca conclui outro bloco nem avança o ciclo.

## 4. Nova estrutura da lei seca

Terceira associação, separada do GRAN e do TEC, pelos mesmos ids das aulas:

- **NORMAS**: cada norma com nome, link oficial, fonte, data de conferência e situação. Exemplo: CF, CP, CPP, CPM, CPPM, Leis 7.289, 12.086, 8.429, 9.784, 14.133, 7.960, Decretos 10.443, 88.777, 678, 7.037, LC 95 e LODF.
- **LEI[aula]**: classificação (direta, parcial, não aplicável, pendente), a marca de provisória, as normas e dispositivos (muitos para muitos) e a observação.
- **Textos** em `lei/<norma>.json`, um arquivo por norma, carregados só quando o leitor abre. Atualizar um texto não mexe nos vínculos das aulas.

O leitor abre pelo botão **Lei seca** ao lado de "PDF Gran" e "Questões no TEC", e no Edital. Ele só aparece quando há correspondência utilizável e mostra só os dispositivos da aula, com:
- numeração original, títulos e capítulos de contexto;
- nome da norma, fonte, data de conferência e link oficial.

Não tem comentários, destaques nem anotações. Quando não há cópia confiável (Lei 14.133, PNDH-3, arts. 21 e 23 do R-200), mostra o link oficial e os dispositivos indicados. Funciona no celular, no tablet e no computador.

A lei seca é uma modalidade própria, com evidência própria:
- tipo de sessão "lei", com a lista de dispositivos lidos;
- não conclui o PDF e o PDF não conclui a lei;
- não cria revisões do PDF;
- reler não aumenta a cobertura, e um dispositivo usado por duas aulas conta uma vez;
- a aula mostra teoria, questões e lei separadas;
- o tempo de lei por bloco fica para a etapa 3.

## 5. Fontes oficiais

- **Senado Federal (normas.leg.br)**: compilações monovigentes oficiais (Câmara e Senado) da CF, dos códigos e das leis federais.
- **SINJ-DF**: Lei Orgânica do DF, sem os dispositivos substituídos e com as notas do SINJ marcadas.
- **Planalto**: o servidor de testes não consegue se conectar ao site (conexão recusada), por isso os links oficiais apontam para o Senado e o SINJ. O Planalto pode ser usado depois sem mudar os vínculos.

Nenhum texto foi reconstruído por IA: tudo é cópia da fonte, com a data de conferência (15/12/2026). Dispositivos revogados e vetados aparecem como tal. Os textos estão na redação vigente; o **recorte por data do edital** não foi aplicado porque o edital ainda não tem data (ver riscos). A atualização se faz rodando de novo `testes/etapa21/leis/` (gratuito, sem dependências pagas).

## 6. Inventário das 111 aulas

Resumo: **49 diretas, 29 parciais, 25 não aplicáveis, 8 pendentes**. Das diretas e parciais, 37 estão marcadas como **provisórias**: a correspondência veio da estrutura da norma e do título da aula, e falta conferir no PDF. Nenhuma foi presumida só pelo título sem essa marca. Aulas pendentes ficam sem botão de lei até a conferência.

### Língua Portuguesa (12 aulas: não aplicável 11, parcial 1)

9 aula(s) sem legislação (matéria não jurídica).

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| As Comunicações Oficiais | Não aplicável | — | Baseia-se no Manual de Redação da Presidência da República, que não é lei. |
| As Comunicações Oficiais, Aspectos Gerais da Redação Oficial | Não aplicável | — | Baseia-se no Manual de Redação da Presidência da República, que não é lei. |
| Elementos de Ortografia e Gramática, Técnica Legislativa e Atos Normativos | Parcial (provisória) | lc95 1-19 | A parte de técnica legislativa corresponde à LC 95/1998; a de ortografia e gramática não tem lei. Conferir no PDF quais artigos o material cobre. |

### Inglês (3 aulas: não aplicável 3)

3 aula(s) sem legislação (matéria não jurídica).

### Matemática e Raciocínio Lógico (5 aulas: não aplicável 5)

5 aula(s) sem legislação (matéria não jurídica).

### Atualidades (1 aulas: não aplicável 1)

1 aula(s) sem legislação (matéria não jurídica).

### Legislação da PMDF (11 aulas: direta 11)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Lei 7.289/1984 - Estatuto dos Policiais Militares (parte 1) | Direta (provisória) | l7289 1-145 | A aula é a própria lei. A divisão entre a parte 1 e a parte 2 não foi conferida no PDF: as duas apontam para a lei inteira até a conferência. |
| Lei 7.289/1984 - Estatuto dos Policiais Militares (parte 2) | Direta (provisória) | l7289 1-145 | A aula é a própria lei. A divisão entre a parte 1 e a parte 2 não foi conferida no PDF: as duas apontam para a lei inteira até a conferência. |
| Lei 12.086/2009 - Parte I | Direta (provisória) | l12086 1-64 | A aula é a própria lei. Indicado o Título I (Polícia Militar do DF, arts. 1º a 64); o Título II trata do Corpo de Bombeiros. Divisão entre as partes I e II pendente de conferência no PDF. |
| Lei 12.086/2009 - Parte II | Direta (provisória) | l12086 1-64 | A aula é a própria lei. Indicado o Título I (Polícia Militar do DF, arts. 1º a 64). Divisão entre as partes I e II pendente de conferência no PDF. |
| Decreto 10.443/2020 - Parte I | Direta (provisória) | d10443 1-55 | A aula é o próprio decreto. O catálogo só tem a parte I: quais capítulos ela cobre está pendente de conferência no PDF. |
| Decreto 88.777/1983 - Regulamento (R-200) | Direta | d88777 1-48 | A aula é o próprio regulamento. Os arts. 21 e 23 foram alterados depois da publicação original: leia esses dois na fonte oficial. |
| Lei Orgânica do DF - Título I: Fundamentos da Organização | Direta | lodf 1-5 | Título I da LODF. |
| Lei Orgânica do DF - Título II: Organização do DF (parte 1) | Direta (provisória) | lodf 6-52 | Título II da LODF (arts. 6º a 52). Divisão entre a parte 1 e a parte 2 pendente de conferência no PDF. |
| Lei Orgânica do DF - Título II: Organização do DF (parte 2) | Direta (provisória) | lodf 6-52 | Título II da LODF (arts. 6º a 52). Divisão entre a parte 1 e a parte 2 pendente de conferência no PDF. |
| Lei Orgânica do DF - Título III: Organização dos Poderes | Direta | lodf 53-124-B | Título III da LODF. |
| Lei Orgânica do DF - Título VI: Ordem Social | Direta | lodf 200-311 | Título VI da LODF (Da Ordem Social e do Meio Ambiente). |

### Direito Constitucional (18 aulas: não aplicável 2, pendente 3, parcial 3, direta 10)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Conceito e Sentidos de Constituição | Não aplicável | — | Conteúdo doutrinário. |
| Classificação e Elementos da Constituição | Não aplicável | — | Conteúdo doutrinário. |
| Aplicabilidade das Normas Constitucionais | Pendente | — | Conteúdo predominantemente doutrinário. Pode citar o art. 5º, § 1º, da CF: conferir no PDF. |
| Poder Constituinte | Parcial (provisória) | cf 60 | Parte doutrinária e parte normativa (art. 60, emendas à Constituição). Conferir no PDF. |
| Princípios Fundamentais | Direta | cf 1-4 | Título I da CF. |
| Direitos e Deveres Individuais e Coletivos | Direta | cf 5 | Título II, Capítulo I da CF. |
| Teoria Geral dos Direitos e Garantias Fundamentais | Parcial (provisória) | cf 5 | Conteúdo em boa parte doutrinário; os §§ 1º a 4º do art. 5º costumam ser cobrados aqui. Conferir no PDF. |
| Organização Político-Administrativa do Estado | Direta (provisória) | cf 18-36 | Título III, Capítulos I a VI da CF (organização, União, Estados, Municípios, DF e intervenção). Abrangência pendente de conferência no PDF. |
| Administração Pública | Direta | cf 37-43 | Título III, Capítulo VII da CF. |
| Poder Legislativo | Direta | cf 44-75 | Título IV, Capítulo I da CF. |
| Poder Executivo | Direta | cf 76-91 | Título IV, Capítulo II da CF. |
| Poder Judiciário | Direta | cf 92-126 | Título IV, Capítulo III da CF. |
| Funções Essenciais à Justiça | Direta | cf 127-135 | Título IV, Capítulo IV da CF. |
| Defesa do Estado e das Instituições Democráticas | Direta | cf 136-144-B | Título V da CF (inclui a segurança pública, art. 144). |
| DH - Política Nacional de Direitos Humanos | Parcial (provisória) | d7037 * | Corresponde ao PNDH-3 (Decreto 7.037/2009). Não há compilação oficial atualizada: abra a fonte oficial. |
| DH - Declaração Universal de Direitos Humanos | Pendente | — | É um documento internacional da ONU, não uma norma brasileira. A fonte oficial (ONU) não foi conferida daqui. |
| DH - Convenção Americana sobre Direitos Humanos | Direta | d678 1-82 | Texto da Convenção, anexo ao Decreto 678/1992. |
| DH - Regras Mínimas da ONU para o Tratamento de Presos | Pendente | — | Resolução da ONU (Regras de Nelson Mandela), não é lei brasileira. A fonte oficial não foi conferida daqui. |

### Direito Penal (19 aulas: parcial 11, direta 6, pendente 2)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Princípios, Fontes e Conflito Aparente de Normas | Parcial (provisória) | cp 1 | Conteúdo em boa parte doutrinário; o art. 1º (legalidade e anterioridade) é a base legal. Conferir no PDF. |
| Lei Penal no Tempo e no Espaço | Direta | cp 1-12 | Título I da Parte Geral do CP. |
| Teoria do Crime - Introdução | Pendente | — | Conteúdo introdutório e doutrinário: correspondência legal não confirmada. |
| Teoria do Crime - Aspectos Intermediários | Pendente | — | Conteúdo não identificado só pelo título: conferir no PDF quais artigos do CP (13 a 25) são tratados. |
| Teoria do Crime - Culpabilidade | Parcial (provisória) | cp 21-22; cp 26-28 | Erro de proibição e coação/obediência (arts. 21 e 22) e imputabilidade (arts. 26 a 28). Conferir no PDF. |
| Teoria do Crime - Fato Típico | Parcial (provisória) | cp 13-20 | Relação de causalidade, tentativa, dolo, culpa e erro de tipo (arts. 13 a 20). Conferir no PDF. |
| Teoria do Crime - Ilicitude e Excludentes | Direta | cp 23-25 | Exclusão de ilicitude, estado de necessidade e legítima defesa. |
| Concurso de Pessoas | Direta | cp 29-31 | Título IV da Parte Geral do CP. |
| Sanção Penal, Penas e Medidas de Segurança | Parcial (provisória) | cp 32-76; cp 96-99 | Espécies, cominação e aplicação das penas e medidas de segurança. Conferir no PDF se o material inclui sursis, livramento e efeitos da condenação (arts. 77 a 95). |
| Concurso de Crimes | Direta | cp 69-72 | Concurso material, formal, crime continuado e multas no concurso. |
| Crimes contra a Pessoa - Parte I | Parcial (provisória) | cp 121-128 | Divisão das quatro partes feita pela ordem dos capítulos do CP (Parte I: crimes contra a vida). Pendente de conferência no PDF. |
| Crimes contra a Pessoa - Parte II | Parcial (provisória) | cp 129-137 | Divisão pela ordem dos capítulos do CP (lesões, periclitação e rixa). Pendente de conferência no PDF. |
| Crimes contra a Pessoa - Parte III | Parcial (provisória) | cp 138-145 | Divisão pela ordem dos capítulos do CP (crimes contra a honra). Pendente de conferência no PDF. |
| Crimes contra a Pessoa - Parte IV | Parcial (provisória) | cp 146-154-B | Divisão pela ordem dos capítulos do CP (crimes contra a liberdade individual). Pendente de conferência no PDF. |
| Crimes contra o Patrimônio - Parte I | Parcial (provisória) | cp 155-160 | Divisão pela ordem dos capítulos do CP (furto, roubo e extorsão). Pendente de conferência no PDF. |
| Crimes contra o Patrimônio - Parte II | Parcial (provisória) | cp 161-170 | Divisão pela ordem dos capítulos do CP (usurpação, dano e apropriação indébita). Pendente de conferência no PDF. |
| Crimes contra o Patrimônio - Parte III | Parcial (provisória) | cp 171-183-A | Divisão pela ordem dos capítulos do CP (estelionato, receptação e disposições gerais). Pendente de conferência no PDF. |
| Crimes contra a Dignidade Sexual | Direta | cp 213-234-C | Título VI da Parte Especial do CP. |
| Crimes contra a Incolumidade Pública | Direta | cp 250-285 | Título VIII da Parte Especial do CP. |

### Direito Administrativo (10 aulas: parcial 5, pendente 1, direta 4)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Conceito, Origem e Princípios do Direito Administrativo | Parcial (provisória) | cf 37; l9784 2 | Conteúdo em parte doutrinário; princípios expressos no art. 37 da CF e no art. 2º da Lei 9.784/99. |
| Poderes Administrativos | Pendente | — | Conteúdo predominantemente doutrinário (o conceito legal de poder de polícia está no CTN, não carregado aqui). Conferir no PDF. |
| Organização Administrativa | Parcial (provisória) | cf 37 | Art. 37, XIX e XX, da CF. O Decreto-Lei 200/1967 não foi carregado: conferir no PDF. |
| Atos Administrativos | Parcial (provisória) | l9784 50-55 | Conteúdo em boa parte doutrinário; motivação, anulação, revogação e convalidação na Lei 9.784/99 (arts. 50 a 55). |
| Responsabilidade Civil do Estado | Parcial (provisória) | cf 37 | Art. 37, § 6º, da CF. O Código Civil (art. 43) não foi carregado. |
| Lei 8.429/1992 - Improbidade Administrativa | Direta | l8429 1-25 | A aula é a própria lei. |
| Lei 9.784/1999 - Processo Administrativo | Direta | l9784 1-70 | A aula é a própria lei. |
| Lei 14.133/2021 - Licitações Públicas | Direta | l14133 1-88 | Títulos I e II da lei (disposições preliminares e licitações). Sem compilação oficial atualizada: leia na fonte oficial. |
| Lei 14.133/2021 - Contratos Administrativos | Direta | l14133 89-154 | Título III da lei (contratos). Sem compilação oficial atualizada: leia na fonte oficial. |
| Serviços Públicos | Parcial (provisória) | cf 175 | Art. 175 da CF. A Lei 8.987/1995 não foi carregada: conferir no PDF. |

### Direito Processual Penal (14 aulas: parcial 5, direta 8, pendente 1)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Conceito, Características, Sistemas e Histórico | Parcial (provisória) | cpp 3-A | Conteúdo em boa parte histórico e doutrinário; o art. 3º-A trata da estrutura acusatória (com decisões do STF sobre o juiz das garantias). |
| Princípios Processuais Penais | Parcial (provisória) | cf 5 | Os princípios do processo penal estão em incisos do art. 5º da CF (ex.: LIII a LXVIII). Conferir no PDF. |
| Lei Processual e suas Fontes | Direta | cpp 1-3 | Disposições preliminares do CPP. |
| Interpretação da Lei Processual Penal | Parcial (provisória) | cpp 3 | Art. 3º do CPP; o restante é doutrina. |
| Inquérito Policial | Direta | cpp 4-23 | Título II do Livro I do CPP. |
| Demais Instrumentos de Investigação Criminal | Pendente | — | Normas não identificadas só pelo título (podem incluir leis especiais). Conferir no PDF. |
| Ação Penal | Direta | cpp 24-62 | Título III do Livro I do CPP. |
| Jurisdição e Competência | Direta | cpp 69-91 | Título V do Livro I do CPP. |
| Teoria Geral das Provas | Parcial (provisória) | cpp 155-157 | Disposições gerais sobre a prova. |
| Cadeia de Custódia | Direta | cpp 158-A-158-F | Arts. 158-A a 158-F do CPP. |
| Provas em Espécie | Parcial (provisória) | cpp 158-250 | Título VII do CPP (exame de corpo de delito em diante). Conferir no PDF quais meios de prova o material cobre. |
| Prisões Cautelares no Código de Processo Penal | Direta | cpp 282-318-B | Título IX do CPP: disposições gerais, flagrante, preventiva e domiciliar. |
| Prisão Temporária (Lei 7.960/1989) | Direta | l7960 1-7 | A aula é a própria lei. |
| Liberdade Provisória e Medidas Cautelares | Direta | cpp 319-350 | Medidas cautelares diversas da prisão e liberdade provisória. |

### Direito Penal Militar (10 aulas: direta 6, pendente 1, parcial 3)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Aplicação da Lei Penal Militar | Direta | cpm 1-28 | Título I da Parte Geral do CPM. |
| Introdução ao Direito Penal Militar | Pendente | — | Conteúdo introdutório: correspondência legal não confirmada. |
| Do Crime | Direta | cpm 29-47 | Título II da Parte Geral do CPM. |
| Da Imputabilidade Penal | Direta | cpm 48-52 | Título III da Parte Geral do CPM. |
| Do Concurso de Agentes | Direta | cpm 53-54 | Título IV da Parte Geral do CPM. |
| Das Penas | Parcial (provisória) | cpm 55-109 | Título V do CPM. Há três aulas sobre penas no catálogo: a divisão entre elas está pendente de conferência no PDF. |
| Das Medidas de Segurança | Direta | cpm 110-120 | Título VI da Parte Geral do CPM. |
| Da Ação Penal | Direta | cpm 121-122 | Título VII da Parte Geral do CPM. |
| Das Penas no CPM | Parcial (provisória) | cpm 55-109 | Título V do CPM. Divisão entre as três aulas de penas pendente de conferência no PDF. |
| Penas e Medidas de Segurança | Parcial (provisória) | cpm 55-120 | Títulos V e VI do CPM. Divisão entre as aulas de penas pendente de conferência no PDF. |

### Direito Processual Penal Militar (5 aulas: direta 4, parcial 1)

| Aula | Situação | Dispositivos | Observação |
|---|---|---|---|
| Aplicação da Lei Processual Penal Militar | Direta | cppm 1-6 | Título I do CPPM. |
| Polícia Judiciária Militar e Inquérito Policial Militar | Direta | cppm 7-28 | Títulos II e III do CPPM. |
| Ação Penal Militar | Direta | cppm 29-33 | Título IV do CPPM. |
| Competência, Denúncia e Processos Especiais | Parcial (provisória) | cppm 77-81; cppm 85-110; cppm 451-498 | Denúncia (arts. 77 a 81), competência (arts. 85 a 110) e processos especiais (arts. 451 a 498). Abrangência pendente de conferência no PDF. |
| Medidas Preventivas e Assecuratórias no CPPM | Direta | cppm 170-276 | Título XIII do CPPM. |

### Criminologia (3 aulas: não aplicável 3)

3 aula(s) sem legislação (matéria não jurídica).


## 7. Correspondências pendentes de conferência no PDF

- **Divisão de partes**: Estatuto PM (Lei 7.289, partes 1 e 2), Lei 12.086 (I e II), Decreto 10.443 (parte I), LODF Título II (partes 1 e 2), Crimes contra a Pessoa (I a IV), Crimes contra o Patrimônio (I a III), as três aulas de penas do CPM. Hoje cada parte aponta para o bloco inteiro ou para a divisão pela ordem dos capítulos.
- **Aulas doutrinárias com base legal provável**: Poder Constituinte, Teoria Geral dos Direitos Fundamentais, Princípios do Direito Penal, Fato Típico, Culpabilidade, Sanção Penal, Conceito de Direito Administrativo, Organização Administrativa, Atos, Responsabilidade Civil, Serviços Públicos, Conceito e Princípios do Processo Penal, Interpretação, Teoria Geral das Provas, Provas em Espécie, Competência do CPPM, Técnica Legislativa (LC 95).
- **Pendentes (sem lei até conferir)**: Aplicabilidade das Normas Constitucionais, Teoria do Crime Introdução e Aspectos Intermediários, Poderes Administrativos, Demais Instrumentos de Investigação, Introdução ao Direito Penal Militar, DUDH e Regras de Mandela (documentos da ONU).
- **Só link oficial**: Lei 14.133 (licitações e contratos) e PNDH-3 (Decreto 7.037), por falta de compilação oficial atualizada utilizável; arts. 21 e 23 do R-200.
- **Normas citadas mas não carregadas**: Decreto-Lei 200/1967, Lei 8.987/1995, Código Civil art. 43, CTN art. 78.

Para confirmar, basta abrir o PDF de cada aula e me dizer quais artigos ele cobre (ou mandar o sumário). Eu ajusto o mapa sem mexer em mais nada.

## 8. Regras de progresso e revisão (resumo)

- **Teoria**: não iniciada, em andamento ou concluída, só pelo PDF (páginas lidas, dispensadas, manual ou sintético). Lei e questões não alteram a teoria.
- **Fixação**: pendente ou realizada, independente da teoria e do domínio. Aula concluída sem fixação aparece como "fixação pendente" e entra na missão.
- **Revisões**: por trecho (R1, R2, R3 e R4+), agrupadas por aula e por data próxima. Concluir exige evidência (questões ou recuperação ativa). Revisões suspensas (legado) não aparecem em "hoje" nem no plano.
- **Plano**: os 30 minutos de revisão só são reservados num dia quando há revisão vencendo até ele ou teoria nos últimos 30 dias. Para quem está começando, o tempo vai para o bloco do ciclo.
- **Reforço**: não vem de aula legada não confirmada, de aula sem teoria nem de caderno por abrangência antes da teoria concluída.
- **Lei**: cobertura por dispositivo (união das leituras, a primeira data vale), separada por aula e por matéria.
- **Editar ou apagar** qualquer sessão recalcula tudo a partir das sessões, sem apagar as outras evidências. Apagar a sessão que avançou o ciclo desfaz o avanço.

## 9. Pendências da seção 11

| Ponto | Situação |
|---|---|
| Revisão obrigatória no 1º dia sem conteúdo | Corrigido: o plano só reserva revisão quando há o que revisar (teste N20). |
| Continuidade × lacunas anteriores | A missão retoma a partir da última página contínua; lacunas anteriores continuam visíveis na aula. Priorizar lacunas automaticamente é decisão da etapa 3. |
| Questões antigas sem finalidade gerando reforço | Corrigido para legado não confirmado e abrangência (D4 e D6). |
| Espaçamento de conteúdo estudado depois | Corrigido com os trechos (N15). |
| Fixação esquecida após concluir a aula | Proteção mínima: "fixação pendente" na aula e etapa própria na missão. Critérios de quando cobrar ficam para a etapa 3. |
| Independência teoria/fixação | Corrigido: dois estados separados. |
| Voltar versão preservando dados novos | Testado (N24): a versão da etapa 2 abre com os dados da 2.1 sem perder nada. Os campos novos ficam gravados e são ignorados pela versão anterior. |

## 10. Mapa de dependências

- **Catálogo (GRAN, TEC, intacto)** → aulas → **EA(aula)**, o estado derivado de todas as sessões. EA continua a única fonte de verdade.
- **EA** → teoria, fixação, trechos e revisões, lei (cobertura), estado do painel, do edital, do reforço e do plano.
- **LEI** (novo) → leitor, botão de lei, etapa de lei da missão, cobertura em EA. Depende só dos ids das aulas e de **NORMAS** e dos textos.
- **Missão** (novo, no aparelho) → grava sessões normais (com o vínculo da missão) → EA. Ela não guarda progresso próprio: apagar a sessão desfaz tudo.
- **Modo livre** → as mesmas sessões → EA.
- **Sincronização** (etapa 1): fila de gravação, sem internet e de volta, sem mudança.

## 11. Testes

Todos rodaram no emulador do Firestore, com contas e dados fictícios. Nenhum teste destrutivo tocou dados reais.

| Suíte | Resultado |
|---|---|
| Novos cenários 1 a 24 (etapa 2.1) | **64/64** |
| Etapa 2 (antes 86 verificações) | **87/87** (uma verificação a mais no T13) |
| Etapa 1 | **64/64** |
| Regras do Firebase | **34/34** |
| Catálogo | idêntico ao original (comparação byte a byte de GRAN e TEC) |

Expectativas alteradas, com o motivo:

| Teste | Antes | Agora | Justificativa |
|---|---|---|---|
| T04 | 1 série de revisões para a aula | 2 trechos, 6 revisões; a R1 do 2º trecho (p. 36–80) vence 1 dia depois dele | D2: revisão por trecho |
| T05 | Concluir a aula criava a série | 4 trechos, 12 revisões, nenhuma repetida | D2 |
| T11 | Abrangência com teoria em andamento entrava no reforço com aviso | Não entra no reforço; o resultado fica no caderno | D6 |
| T13 | Revisão feita valia para a aula toda | R1 feita só no 1º trecho; o trecho novo tem R1, R2 e R3 próprias; cada R2 com o seu escopo | D2 |
| T19 | Revisão com só minutos era concluída | Precisa de questões ou recuperação ativa | Seção 4 (evidência) |
| Formulário (etapas 1 e 2) | "Concluí o bloco" sempre visível | Só aparece quando a matéria é a do bloco atual | Seção 3 (conciliação) |
| S6 (etapa 1) | Tocar no bloco de hoje abria o formulário | Abre a missão; o teste de 2 aparelhos usa blocos de outros dias | Seção 3 (missão como entrada) |

Novos cenários: missão sem seleção manual; pausar e retomar; atualizar a página no meio; só teoria; só questões; atividade extra sem avançar o ciclo; bloco concluído sem terminar a aula; retomar a mesma aula; aula com lei, sem lei e pendente; várias normas; dispositivo compartilhado; lei sem mexer no PDF; abrir e fechar sem registro fictício; trechos em datas diferentes; agrupamento sem perder escopo; legado suspenso; abrangência sem reforço; apagar leitura e sessão da missão; iniciante sem revisão; integridade do catálogo; celular e tablet sem rolagem lateral; sincronização entre aparelhos, sem internet e volta de versão.

## 12. Comparação do catálogo

| Item | Antes | Depois |
|---|---|---|
| Aulas | 111 | 111 |
| Páginas | 9.649 | 9.649 |
| Sintéticos | 15 | 15 |
| Entradas TEC | 111 | 111 |
| Cadernos distintos | 100 | 100 |
| Cadernos compartilhados | 9 | 9 |
| Tipos E/A/S | 106/3/2 | 106/3/2 |
| anoMin, notas, ordem, ids, vínculos do edital | — | idênticos (hash igual) |

## 13. Riscos

- **Data de corte do edital**: os textos estão na redação vigente em 15/12/2026. Se o edital fixar uma data, alterações posteriores precisam ser marcadas.
- **Correspondências provisórias** (37): podem incluir artigos a mais ou a menos até a conferência no PDF.
- **Granularidade**: a marcação de leitura é por artigo; artigos longos (como o 5º da CF) são divididos em partes de cerca de 18 linhas, nos limites de inciso ou parágrafo.
- **Sem internet**: o leitor precisa ter aberto a norma uma vez com internet naquele aparelho.
- **Missão por aparelho**: a missão em andamento fica no aparelho onde começou. As sessões concluídas sincronizam normalmente.
- **Planalto inacessível daqui**: as fontes usadas são oficiais (Senado e SINJ-DF), mas não o Planalto.

## 14. Decisões para a etapa 3

- Conhecimento prévio (D5).
- Critérios de qualidade da fixação (D3) e quando cobrar a fixação esquecida.
- Tempo de lei seca por bloco e se a leitura da lei alimenta revisões próprias.
- Priorização de lacunas anteriores na continuidade.
- Gestão de carga de revisões (etapa 4).
- Conferência das correspondências provisórias com os PDFs.

## Para homologar

Teste a homologação e a demonstração. Se estiver tudo certo, me diga "pode publicar a 2.1" que eu levo para o site definitivo (etapas 2 e 2.1 juntas), com novo ponto de restauração antes.
