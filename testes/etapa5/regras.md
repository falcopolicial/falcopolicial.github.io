# Etapa 5 · Regras metodológicas e critérios de aceitação (registradas antes da implementação)

Base: versão publicada 5cbff6b (etapa 4). Ponto de restauração: `restauracao-pre-etapa5`.
Princípio: a FALCO organiza; nada de configuração extra para o aluno. O que não tem fonte fica "desconhecido".

## 1. Referência do concurso (REF5)
- Concurso-alvo: PMDF, Soldado (QPPMC). Situação em 16/12/2026: banca Cebraspe anunciada (Nota Informativa nº 1/2026, 30/01/2026, via fonte secundária); sem edital, data, vagas ou formato. Formato, pesos, conteúdo e penalização do próximo concurso: DESCONHECIDOS.
- Referência histórica aplicável: Edital nº 21/DGP-PMDF de 24/01/2018 (IADES), DODF nº 19 de 26/01/2018. Usada como HISTÓRICA, nunca como regra do próximo concurso.
- Cada informação tem: concurso, cargo, ano, banca, documento, fonte, data da consulta e situação (OFC-ALVO, OFC-ANT, HIST, HIP, DESC).
- Retificação: a entrada mais nova do mesmo documento substitui a anterior (campo `substitui`); a anterior fica no histórico.
- Concurso de oficial (CHOAEM/CFO) e PMGO: excluídos da base de soldado PMDF.

## 2. Peso oficial × incidência histórica (conceitos separados)
- Peso oficial por matéria só existe quando o documento dá a quantidade da matéria. Em 2018: Português 8, Inglês 4, Matemática/RL 5, Atualidades 4, Legislação PMDF 6, Criminologia 3 (cada questão 1 ponto, sem penalização documentada). Os 30 itens de conhecimentos específicos são da ÁREA; o peso de cada matéria específica fica desconhecido (não é distribuído).
- Pré-edital: a referência é histórica, então NÃO altera horas do ciclo. Ela serve para: (a) indicar matérias previstas ausentes do ciclo; (b) marcar conteúdo de outro concurso; (c) ordenar aulas dentro da matéria (prevista antes de complementar); (d) calcular pontuação de simulado pelo critério de 2018, identificado como histórico.
- Pós-edital (edital oficial do concurso-alvo registrado): pesos por matéria documentados entram no ajuste do ciclo pelo campo `peso` já existente (etapa 3), dentro do mesmo limite de ±15%. Peso só por área: o fator é aplicado à área inteira, sem dividir entre matérias.

## 3. Incidência histórica
- Fonte: provas reais identificadas. Registro por questão: prova, ano, banca, número, disciplina, assunto, aula (gid do Gran), situação (válida/anulada), confiança (alta/média/baixa).
- Duplicidades: chave (prova, número); versões de caderno (A–D, feminino) e reaplicações contam uma vez.
- Anuladas: estatística separada de "temas apresentados"; fora do denominador de válidas.
- Questão com vários assuntos: classificação principal; distribuição fracionária só quando documentada (campo `frac`, soma 1).
- Saída sempre com numerador, denominador, número de provas e período (ex.: 2 de 57 válidas, 1 prova, 2018).
- Qualidade: 1–2 provas = exploratória; ≥3 provas com < 30 questões da matéria = limitada; ≥3 provas e ≥30 questões = informativa.
- Efeito: SÓ a qualidade "informativa" pode influenciar prioridade, e nunca reduz conteúdo previsto no edital abaixo do fator neutro. Hoje a base tem 1 prova mapeada (2018), então a incidência é exibida, mas não muda decisões. Caderno do TEC nunca é frequência de cobrança.

## 4. Correspondência catálogo × edital (por gid do Gran)
Classes: confirmada; parcial (pelo título, PDF não inspecionado); complementar; outro concurso; sem correspondência comprovada; previsto sem material. Catálogo, páginas, links e lei ficam intactos. "Complementar" e "outro concurso" vão para o fim da fila da matéria e não consomem o ciclo prioritário automaticamente; continuam disponíveis.

## 5. Diagnóstico individual (reaproveita etapas 3 e 4)
- Estado por aula = dom3 (amostra 30 questões em 2 dias; <60% crítico, 60–<80% em desenvolvimento, ≥80% bom; percentual exato). Retenção = REV4 (sem segundo cálculo). Sem amostra: "ainda não avaliado" (nunca zero).
- Por matéria: cobertura (páginas), aulas avaliadas/total, aulas críticas confirmadas, quedas recentes (REV4), erros ativos no caderno. Uma questão isolada não muda nada (amostra).
- Conhecimento prévio (prevR da etapa 3): recomenda leitura objetiva e foco nas lacunas; não conclui PDF, não cria páginas, não cria retenção, não vale para caderno abrangente/compartilhado.
- Diagnóstico inicial: oferecido como atividade opcional para matérias previstas ainda sem evidência; nunca bloqueia o estudo.

## 6. Priorização estratégica (camada sobre as etapas 3 e 4; sem novo planejador)
Hierarquia explicável, aplicada à escolha da PRÓXIMA aula da matéria e às justificativas da missão:
1. restrições oficiais/indispensáveis (matéria prevista ausente do ciclo → recomendação);
2. continuidade e pré-requisito (aula em andamento primeiro; ordem do catálogo dentro da matéria);
3. aula prevista ainda não estudada (antes de complementar/outro concurso);
4. dificuldade confirmada em conteúdo previsto (reforço existente, etapa 3);
5. perda recente de retenção (revisões, etapa 4);
6. manutenção e demais.
Ciclo: o fator estratégico entra no `ajusteCicloR` existente (o mesmo clamp de ±15% total, uma vez só, sem somar fatores). Conteúdo de outro concurso no ciclo: fator mínimo (−15%) e recomendação de retirada; nada é apagado. Total de minutos do ciclo, bloco iniciado e desempate preservados.

## 7. Fases (recomendação explicada; confirmação simples)
Critérios (referência metodológica, não garantia; avaliados sobre o conteúdo previsto):
- 0 → 1: 14+ dias com estudo OU evidência (diagnóstico/questões) em pelo menos metade das matérias previstas do ciclo.
- 1 → 2: cobertura de páginas previstas ≥ 35%, todas as matérias previstas do ciclo com contato, 28+ dias na fase.
- 2 → 3: cobertura ≥ 70%, ≤ 25% das aulas avaliadas em dificuldade confirmada, ao menos 1 simulado registrado, 28+ dias na fase.
- 3 → 4 (ou qualquer → 4): somente com edital OFICIAL do concurso-alvo registrado na referência.
Estabilidade: o critério precisa valer 7 dias seguidos (calculado pelo histórico, sem oscilar); "Agora não" adia 14 dias; a fase nunca muda sem o clique; mudar de fase não troca o ciclo, não apaga matérias e não reinicia nada. Carga horária dos modelos (20/30/35 h) é referência, não exigência.

## 8. Simulados
Registro simples preservado; campos opcionais: tipo (prova anterior, simulado, treino parcial), erros, em branco, resultados por matéria. Global nunca é distribuído entre matérias. Pontuação "pelo critério do edital de 2018" (1 ponto por questão, mínimos 15+15, sem penalização documentada) só quando o simulado tem 60 questões e resultados por área; senão só aproveitamento. Penalização só com regra oficial confirmada (Cebraspe: desconhecida). Sem nota de corte, classificação ou probabilidade.

## 9. Viabilidade
Necessidade = teoria (páginas restantes ÷ ritmo observado, faixa ±25%; sem ritmo: "sem estimativa" + referência identificada) + lei pendente + fixações pendentes. Disponível até a prova = capacidade semanal × semanas − revisão (nível atual do orçamento 40/50/60) − simulados/redações da fase − TAF dentro do estudo. Saída em faixa: cabe / incerto / não cabe. Quando não cabe: lista das aulas previstas que não cabem, cobrindo pela ordem da hierarquia; nada é concluído ou dispensado. Sem data: só o ritmo e o tempo para cobrir na disponibilidade atual (faixa).

## 10. Sobrecarga
Política 40/50/60 inalterada. Em sobrecarga estrutural: aulas complementares/outro concurso saem da frente da fila; aviso continua visível; nada de intervalo maior ou pendência escondida.

## 11. Critérios de aceitação (resumo; expectativas detalhadas nas suítes)
A. Referência: edital histórico nunca vira regra do alvo; retificação substitui; peso desconhecido fica null; peso por área não é dividido; amostra pequena = exploratória sem efeito; duplicata conta 1; anulada fora do denominador; múltiplos assuntos sem dupla contagem; outro concurso não entra no ciclo prioritário; previsto sem material listado; sem fontes = desconhecido e motor igual à etapa 4.
B. Diagnóstico: 59,5% crítico e 79,5% em desenvolvimento; 1 questão errada não muda nada; prévio sem conclusão fictícia; abrangência desconhecida não vira domínio; queda recente vence histórico favorável; recuperação após reforço; sem acertos não é zero; sem evidência = não avaliado.
C. Priorização: total de minutos igual; fator único dentro de ±15%; matéria pequena preservada; próxima aula prevista antes de complementar; continuidade; sem incidência informativa nada muda.
D. Fases e simulados: aluno novo começa a estudar; histórico existente não é reiniciado; recomendação só com critérios por 7 dias; adiamento respeitado; edital oficial ativa fase 4; global sem distribuição; pontuação só com regra.
E. Viabilidade: sem data, 30/60/90 dias, ritmo desconhecido, disponibilidade reduzida, sobrecarga, edição/exclusão recalcula, missão em andamento preservada, saldo zerado, coerência estratégia × projeção × missão.

## 12. Adendo (registrado antes de escrever o adaptador)
- Resultado por matéria em simulado: só entra na estratégia quando a matéria soma 30+ questões em 2+ datas nos últimos 60 dias, com aproveitamento abaixo de 60% (os mesmos limites do motor). Efeito: sinal "dificuldade em simulados" no ajuste do ciclo existente (+0,1 na pontuação, dentro do mesmo limite de ±15%). O resultado global nunca é atribuído a matérias. O mesmo resultado não é reaproveitado em outro módulo (não vira sessão nem questões da aula).
- Modelos de ciclo: o modelo "Fase 1" é mantido (introdução gradual; ciclos de alunos existentes e semente de testes não mudam). Matérias previstas fora do ciclo aparecem como recomendação, sem alterar o ciclo. No modelo "Fase 3", "Realidade de Goiás" (PMGO) é substituída por um segundo bloco de "Legislação da PMDF" (1 h). Ciclos já salvos não são alterados.
- Edital oficial: o aluno registra com um botão ("Registrar edital publicado"), com confirmação e opção de desfazer. Só então a fase 4 pode ser recomendada e pesos informados por ele passam a valer.
- Nota pela regra de 2018: só com 60 questões e acertos por área; rotulada como referência histórica, nunca como nota do próximo concurso.
