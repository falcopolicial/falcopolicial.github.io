# Etapa 5 · Auditoria da versão publicada (5cbff6b) e o que mudou

Funções auditadas: PRESETS, FASES, regraFase, eventos, EA, dom3/domR, prevR, statsMat3, fila, ajusteCicloR/ajCiclo3, estado3, seqBloco, planR, projR, viabR/viab3, REV4 e adaptadores (orc4, revGrupos, revNecessidade3).

| # | Achado | Situação na etapa 5 |
|---|---|---|
| 1 | "Realidade de Goiás" (PMGO) no modelo Fase 3 e em MAT; TAF com itens "(PMGO)" | Modelo Fase 3: trocado por um 2º bloco de Legislação da PMDF (ciclos salvos não mudam). No ciclo de quem já tem: marcado "outro concurso", fica com menos tempo (dentro de ±15%) e o cartão recomenda retirar. MAT mantido (dados antigos). Rótulos do TAF: não alterados (fora do escopo; TAF da PMDF depende de edital) — registrado como limitação. |
| 2 | Cargas de 20/30/35 h nos modelos | Não são requisito: os critérios de fase não usam horas (teste D4). Nomes dos modelos mantidos (a semente dos testes antigos lê o modelo Fase 1). |
| 3 | Fase 1 sem Legislação da PMDF, Mat/RL, Inglês, Atualidades e Criminologia (22 de 60 questões em 2018) | Modelo Fase 1 mantido (introdução gradual); o cartão Estratégia lista as matérias previstas fora do ciclo como recomendação, sem mudar o ciclo. |
| 4 | Fila de reforço com < 70% x domínio com 60/80 | Mantido: o 70% é "sinal preliminar" em amostra pequena (texto já diz isso); a classificação usa 60/80 exatos com 30 questões e 2 dias. |
| 5 | Resultado agregado por aula (qBase legado) | Não usado pela camada nova: o diagnóstico da etapa 5 lê dom3 (sessões), e o resultado global de simulado nunca é dividido. |
| 6 | Viabilidade otimista (60% fixo para teoria, só páginas) | Substituída no painel pela viabilidade completa: teoria em faixa ±25%, lei e fixações pendentes, revisões no nível atual (40/50/60), simulados/redações da fase e TAF dentro do estudo; lista o que não cabe pela prioridade. |
| 7 | Peso só do aluno (cfg.par.peso) | Mantido. Nenhum peso inventado; o histórico de 2018 não muda horas antes do edital. |
| 8 | Projeção sem o nível de revisão | Resolvido no item 6. |
| 9 | Catálogo × edital 2018 | Classificação final por aula em `correspondencia.csv`: 10 confirmadas, 94 parciais (pelo título), 2 complementares, 5 sem correspondência comprovada; 10 conteúdos do edital sem material. Catálogo intacto (13/13 chaves iguais). |

Achado novo durante a implementação: no catálogo atual as 2 aulas complementares já são as últimas das suas matérias, então a nova ordem (prevista antes de complementar) quase não muda a escolha da próxima aula nos 90 dias simulados. A regra fica valendo para catálogos futuros e está coberta pelos testes do núcleo.
