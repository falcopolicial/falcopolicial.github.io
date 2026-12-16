# FALCO etapa 3 (correções finais): o que cada teste verifica

Gerado a partir dos resultados reais. Cada linha é uma verificação, com a condição inicial e o comportamento esperado no nome e o valor observado logo abaixo. Dados 100% fictícios (núcleo puro em Node e app de teste no emulador do Firebase).

## Resumo

| Suíte | Verificações | Resultado |
|---|---|---|
| Núcleo do motor (`suite3p.js`) | 150 (antes: 104) | 150 OK, 0 falhas |
| App no navegador, etapa 3 (`suite3.js`) | 67 | 67 OK, 0 falhas |
| Etapa 2.1 (`suite21.js`) | 88 | 88 OK, 0 falhas |
| Etapa 2 (`suite2.js`) | 87 | 87 OK, 0 falhas |
| Etapa 1b (`suite1b.js`) | 64 | 64 OK, 0 falhas |
| Regras do Firebase (`rules.test.mjs`) | 34 | 34 OK, 0 falhas |
| Validação integrada pela tela, 21 dias (`val3.js`) | 40 | 38 OK, 2 falhas |
| Simulação de 90 dias do ciclo (`sim90.js`) | 15 | ver seção 4 |

## 1. Testes novos das correções finais (F01 a F23)

- **OK** · F01 PDF de 300 p. a 30 p/h em blocos de 120 min: todo bloco em que a aula não termina tem questões do trecho estudado (não vira só teoria)
    - observado: `fixação por bloco: 30,30,30,30,30,30 | leitura: 90,90,90,90,90,90`
- **OK** · F01 A leitura continua sendo a maior parte do bloco (mín. 55%) e as questões ficam em até 30%
    - observado: `90,90,90,90,90,90 / 30,30,30,30,30,30`
- **OK** · F01 As questões são do trecho já estudado (marcadas como trecho, com número estimado pela referência inicial de 3 min/q, sem ritmo próprio)
    - observado: `[{"t":"pdf","aid":"a1","pg":45,"est":90,"why":"nova","prio":1,"papel":"principal","cabe":true},{"t":"q","aid":"a1","fin":"fix","est":30,"nq":10,"trecho":1,"why":"fix-trecho","prio":2,"papel":"principal","cabe":true}]`
- **OK** · F02 Aula com lei confirmada (12 dispositivos, ~30 min), aquisição parcial: a lei do trecho entra durante a leitura, antes de a aula terminar, como complementar e em até 15% do bloco
    - observado: `bloco1: nova:108 fix-trecho:12 | bloco2: continua:97 fix-trecho:12 lei-trecho:11 | bloco3: continua:108 fix-trecho:12 | bloco4: continua:97 fix-trecho:12 lei-trecho:11 | bloco5: continua:108 fix-trecho:12 | bloco6: continua:84 pos-aula:30`
- **OK** · F02 Lei feita no trecho + lei depois da conclusão = estimativa da aula (30 min), sem repetir nem perder
    - observado: `total 30`
- **OK** · F02 Sem lei confirmada na aula: nenhuma etapa de lei
    - observado: `nova fix-trecho`
- **OK** · F03 Sessão curta (20 min): não força questões depois de cada pequena sessão, só leitura
    - observado: `pdf20`
- **OK** · F03 Fixação intermediária só depois de ~40 páginas sem fixação: 1º bloco de 60 min (30 p.) só lê; o 2º (60 p. acumuladas) já fixa
    - observado: `continua:48 fix-trecho:12`
- **OK** · F04 Número de questões pelo ritmo individual (2 min/q): questões do trecho = tempo de fixação / 2
    - observado: `{"t":"q","aid":"a1","fin":"fix","est":16,"nq":8,"trecho":1,"why":"fix-trecho","prio":2,"papel":"principal","cabe":true}`
- **OK** · F05 100/100, 100/100, 100/100 (revisão) e 0/20 (revisão em 01/03): queda recente detectada e o conteúdo deixa de estar consolidado
    - observado: `{"p":94,"rec":{"q":20,"ac":0,"pe":0},"ret":{"q":120,"ac":100,"p":83,"st":"baixa","atual":{"q":20,"ac":0,"pe":0}},"queda":true,"consol":false,"conf":"media"}`
- **OK** · F05 O acumulado continua visível (94%) separado do recente (0%) e da retenção atual
    - observado: `{"p":94,"rec":{"q":20,"ac":0,"pe":0},"atual":{"q":20,"ac":0,"pe":0}}`
- **OK** · F06 Uma questão errada depois de histórico consistente: não derruba o domínio (sem queda, continua consolidado)
    - observado: `{"rec":{"q":101,"ac":100,"pe":99.00990099009901},"queda":false,"consol":true}`
- **OK** · F06 Poucas questões erradas (8, abaixo da amostra de 10): a janela recente inclui o histórico e não há queda conclusiva
    - observado: `{"q":108,"ac":100,"pe":92.5925925925926}`
- **OK** · F07 Recuperação depois do reforço (13/15 e 9/10): a queda deixa de valer e a retenção atual volta a ser boa
    - observado: `{"rec":{"q":10,"ac":9,"pe":90},"ret":{"q":145,"ac":122,"p":84,"st":"ok","atual":{"q":10,"ac":9,"pe":90}},"consol":true}`
- **OK** · F08 Questões com 90% da aula lida (consCob 0,9) e ótimo desempenho: escopo parcial, “bom no trecho”, nunca consolidado
    - observado: `{"esc":"parcial","cobAval":0.9,"consol":false}`
- **OK** · F08 Questões de um trecho (30%) e depois a leitura avança: o trecho não consolida a aula inteira (5 questões integrais não bastam)
    - observado: `{"int":{"q":5,"ac":5,"pe":100,"dias":1,"cls":"insuf"},"consol":false}`
- **OK** · F09 O mesmo registro repetido 3 vezes no mesmo dia: conta uma vez (15 questões), marca 2 suspeitas e não vira amostra
    - observado: `{"q":15,"dup":2,"cls":"insuf"}`
- **OK** · F09 Retenção com registro suspeito de repetição: a cópia não soma e a confiança não chega a alta
    - observado: `{"dup":1,"ret":{"q":12,"ac":11,"p":92,"st":"ok","atual":{"q":12,"ac":11,"pe":91.66666666666666}},"conf":"media"}`
- **OK** · F10 30 questões sem acertos informados: não contam como erradas (percentual 80% sobre 40), ficam registradas e sinalizadas
    - observado: `{"q":40,"p":80,"semAc":30}`
- **OK** · F11 Diagnóstico sem horário no mesmo dia do 1º estudo da teoria: ordem incerta, não vale como conhecimento prévio
    - observado: `{"q":0,"ac":0,"p":null,"dias":0,"st":"incerto","depois":0,"incerto":2}`
- **OK** · F11 Diagnóstico sem horário em dias anteriores à teoria: ordem comprovada pela data, conhecimento prévio validado
    - observado: `{"q":40,"ac":36,"p":90,"pe":90,"dias":2,"depois":0,"incerto":0,"st":"valid","em":"2027-01-03"}`
- **OK** · F12 Teoria toda concluída, fixação antiga pendente (40 min) e só 10 min: a missão tem 10 min de questões executáveis
    - observado: `[{"t":"fixp","aid":"z","est":10,"desde":"2026-12-01","parc":1,"nq":3,"why":"pend-antiga","prio":1,"papel":"principal","cabe":true}]`
- **OK** · F12 O restante (30 min) continua pendente e rastreável
    - observado: `[{"t":"fixp","aid":"z","est":30,"desde":"2026-12-01"}]`
- **OK** · F13 Matéria com teoria concluída e pendências recentes (fixação e lei): o bloco executa as duas
    - observado: `fixp:30 lei:12`
- **OK** · F13 Lei parcialmente executada (15 de 40 min): o restante (25 min) fica pendente
    - observado: `[{"t":"leip","aid":"z","est":25,"desde":"2027-01-03"}]`
- **OK** · F14 Bloco protegido de 10 min (revisões pendentes no dia): o tempo é de aquisição; a revisão aparece só como opcional
    - observado: `rev:opcional pdf:principal`
- **OK** · F14 No plano, o tempo de avanço reservado num dia com revisões é marcado como protegido
    - observado: `[{"id":"i1","t":"rev","min":30}]`
- **OK** · F14 Projeção do bloco protegido = missão (só teoria)
    - observado: `[{"t":"teo","aid":"a1","min":10,"pg":5}]`
- **OK** · F15 Disponibilidade zero: nenhum item planejado; revisões e redação vão para o déficit
    - observado: `[{"t":"red","min":60,"nao":1,"inc":1},{"t":"rev","min":210}]`
- **OK** · F15 Saldo semanal zero: nada planejado
- **OK** · F15 Bloco de 0 min: nenhuma etapa executável
- **OK** · F16 Eventos (simulado 4h30, redação 1h) com saldo semanal de 4 h: o total não passa de 4 h e o que não cabe fica no déficit
    - observado: `240 | [{"t":"red","min":60,"nao":1},{"t":"sim","min":270,"nao":1}]`
- **OK** · F17 Ciclo vazio com revisões e redação: revisões e evento continuam planejados
    - observado: `rev40 red60`
- **OK** · F18 Ajuste do ciclo com arredondamentos: o total de minutos do ciclo é preservado exatamente
    - observado: `360 → 360 | A:102 B:78 C:129 D:51`
- **OK** · F19 Datas inexistentes são rejeitadas (30/02, 29/02/2027, 31/04, mês 13, formato errado); datas reais aceitas
    - observado: `2027-02-30:false 2027-02-29:false 2028-02-29:true 2027-04-31:false 2027-13-01:false 2027-1-5:false 2027-12-31:true`
- **OK** · F19 Questões com data inexistente ou número inválido não entram e são contadas como inválidas
    - observado: `{"q":0,"inv":3}`
- **OK** · F20 Missão e projeção com bloco protegido e fixação/lei do trecho: mesma sequência e mesmos tempos
    - observado: `{"ms":["teo:108","fix:12"],"pj":["teo:108","fix:12"]}`
- **OK** · F21 (achado da validação integrada) Item de 17 min, faltam 4 p. (8 min): a sobra de 9 min vira fixação da aula, o resto da fixação fica pendente
    - observado: `pdf:8 q:9 | pendente [{"t":"fixp","aid":"a1","fin":"fix","est":141,"desde":"2027-01-04"}]`
- **OK** · F22 Sem ritmo de leitura ainda (aluno novo), 50 p. já registradas sem fixação: o bloco não vira só teoria; há questões do trecho lido e lei proporcional ao que foi lido
    - observado: `continua:100(páginas não estimadas) fix-trecho:10 lei-trecho:10`
- **OK** · F22 Sem ritmo e com só 10 p. lidas: o bloco é de leitura (nada inventado sobre páginas)
    - observado: `pdf:120`
- **OK** · F23 Aula concluída ontem com fixação (30 min) e lei (20 min) pendentes: o bloco de hoje faz a fixação e a lei (até 50% do bloco: 30 + 15 min) ANTES de começar a aula nova; os 5 min de lei que sobram continuam pendentes
    - observado: `q:a1:30 lei:a1:15 pdf:a2:45`
- **OK** · F23 Se a aula seguinte já está em andamento, a continuidade da leitura vem primeiro (a pendência recente usa a sobra ou espera)
    - observado: `pdf:a2:42 q:a2:18`
- **OK** · F23 Com revisão no mesmo bloco (60 min: 24 de revisão), a fixação da aula concluída usa até metade do que resta e a aula nova ainda começa
    - observado: `rev:24 q:18 pdf:18`
- **OK** · F24 Dificuldade confirmada na aula em andamento (PDF longo): o reforço tem parte garantida do bloco (até 25%) e a leitura continua
    - observado: `ref:30:principal pdf:71:principal q:19:principal`
- **OK** · F24 Sessão curta (20 min): não força o reforço, só leitura
    - observado: `pdf:20`
- **OK** · F24 Sinal preliminar (amostra pequena): reforço só como opcional
    - observado: `pdf:principal q:principal ref:opcional`

## 2. Mudanças de expectativa em testes antigos (justificadas)

- **T17**: os dados do teste passaram a marcar as questões feitas com a teoria já concluída (`tcAt`). Motivo: a auditoria final pediu que cobertura não seja domínio. O escopo integral agora vem de questões feitas depois da teoria concluída, e não da fração lida (o antigo `consCob 0,9`). A intenção do teste continua a mesma.
- **N10, 3ª verificação**: antes, “pendência recente não passa na frente da teoria”; agora, “a fixação de uma aula já concluída vem antes de começar a aula nova, usando no máximo 50% do bloco, e a teoria continua no mesmo bloco”. Motivo: a auditoria final pediu que a fixação não fique adiada sem limite. A validação integrada mostrou o caso: a aula terminava no fim de um bloco e a fixação esperava 7 dias enquanto a aula seguinte era lida. Quando a aula seguinte já está em andamento, a continuidade da leitura segue primeiro (F23).
- Nenhuma outra expectativa foi alterada. As suítes do navegador e das etapas anteriores passaram sem mudança.

## 3. Testes anteriores do núcleo (mesma intenção)

- **OK** · T02 Com 30 min por dia, cada dia recebe no máximo 30 min
- **OK** · T02 Com 30 min, o bloco atravessa dias: A (2 h) ocupa 4 dias seguidos e só então vem B
- **OK** · T03 Disponibilidade diferente por dia: cada dia respeita o seu limite e usa o que cabe
- **OK** · T04 Limite semanal de 10 h com 4 h/dia em 7 dias: os dias são reduzidos e a soma não passa de 10 h
- **OK** · T04 O plano da semana fica dentro do limite semanal
- **OK** · T04 Sem limite semanal menor que a soma, nada muda
- **OK** · T06 Bloco iniciado ontem (90 de 120 min): hoje só faltam 30 min de A e depois vem B
- **OK** · T07 Mudança de semana: a semana seguinte começa no mesmo bloco e no tempo restante, sem recomeçar o ciclo
- **OK** · T10 Duas sessões não bastam para o ritmo: estimativa indisponível (null)
- **OK** · T10 Três sessões com 60+ min e 30+ páginas: ritmo calculado
- **OK** · T10 Três sessões curtas (menos de 60 min no total): null
- **OK** · T11 Ritmos diferentes por disciplina: A 0,5 p/min e B 0,17 p/min
- **OK** · T11 Mesmo tempo, conteúdo previsto diferente: 30 p. em A e 10 p. em B
- **OK** · T12 Sessões inconsistentes (200 p. em 10 min, 2 p. em 2 h, 15 h) são excluídas e o ritmo fica 0,5 p/min
- **OK** · T12 (v2) Leitura lenta legítima (10 p. em 70 min, menos de 1/3 do ritmo típico) fica no ritmo e é contada como lenta
- **OK** · T15 30 questões em 2 dias com 43%: desempenho crítico com amostra suficiente
- **OK** · T15 70% com amostra: em desenvolvimento
- **OK** · T15 30 questões em um só dia: amostra insuficiente (precisa de 2 dias)
- **OK** · T16 1 questão certa (100%) não vira “bom desempenho”: amostra insuficiente, confiança baixa
- **OK** · T17 Bom desempenho sem contato posterior: retenção não verificada e não consolidado
- **OK** · T17 (v2) Teoria concluída e 12 questões de revisão 11 dias depois (92%): retenção confirmada e conteúdo consolidado
- **OK** · T17 Retenção baixa (42%) depois de 11 dias: não consolidado, mesmo com bom desempenho inicial
- **OK** · T17 (v2) Mesmos acertos sem saber quanto da teoria foi estudado: não consolidado
- **OK** · T18 Diagnóstico de 35 questões em 2 dias com 86% (sem teoria ainda): conhecimento prévio validado
- **OK** · T18 O diagnóstico não entra no desempenho da aula (não é fixação)
- **OK** · T19 Diagnóstico com 10 questões (100%): insuficiente para validar conhecimento prévio
- **OK** · T19 Sem diagnóstico: nada (null)
- **OK** · T25 Dia perdido: o replanejamento a partir de quarta não soma o que faltou de segunda e terça (quarta fica com 2 h)
- **OK** · T26 Mudança de disponibilidade: o novo plano segue os novos limites (60 nos dias úteis, 4 h no sábado)
- **OK** · T28 Revisões (5 h) maiores que o dia (1 h): nenhum dia passa de 1 h
- **OK** · T28 O que não coube fica no déficit da semana (nada é apagado)
- **OK** · T28 Com 3 h livres, revisão ocupa no máximo 40% do dia e o ciclo continua
- **OK** · T28 Sem revisão vencida não existe reserva de tempo para revisão
- **OK** · T29 Excluir uma sessão recalcula o ritmo (0,625 → 0,5 p/min)
- **OK** · T32 (v2) A projeção roda sobre uma cópia: o estado real (aulas, páginas, pendências) é idêntico antes e depois
- **OK** · T32 A projeção não contém campo de conclusão real (ok, feito, tc)
- **OK** · T32/T10 Sem ritmo, a quantidade de páginas fica em aberto e não há transição de aula
- **OK** · T09 Aula termina dentro do bloco: fixação, lei e depois a próxima aula, no mesmo bloco
- **OK** · T09 (v2) Sobram 15 min depois de concluir a aula: a aula seguinte NÃO aparece como executável
- **OK** · T09 (v2) Sobrando 25 min, a aula seguinte começa (12 p.) e o restante dela continua para o próximo bloco
- **OK** · T09 Blocos seguidos da mesma matéria mostram aulas/trechos diferentes (não a mesma aula em todos)
- **OK** · T38 Catálogo fictício (matérias sem nome conhecido): o núcleo funciona só com ids
- **OK** · T38 Projeção com aulas fictícias
- **OK** · T38 Ajuste do ciclo também só com ids fictícios
- **OK** · T39 Mesmo com blocos desiguais e só 45 min em dias úteis, todas as matérias aparecem em 4 semanas
- **OK** · T39 (v2) Tempo máximo sem contato fica dentro de uma volta do ciclo (limite pela soma das horas e pela disponibilidade)
- **OK** · T39 (v2) Dificuldade persistente (3 aulas críticas) aumenta B de forma moderada (até +15%)
- **OK** · T39 (v2) Matéria do ciclo nunca estudada ganha prioridade e a razão aparece
- **OK** · T39 (v2) O total de horas do ciclo não muda com o ajuste (só a distribuição)
- **OK** · T40 Determinismo: mesmas entradas e mesma data, mesmo plano (inclusive ids)
- **OK** · T40 O desempenho não depende da ordem dos registros
- **OK** · T40 O ritmo não depende da ordem das sessões
- **OK** · T40 (v2) Replanejamento repetido com o mesmo estado: plano idêntico (sem acumular nem deslocar)
- **OK** · T40 (v2) A decisão do bloco não depende da ordem das pendências
- **OK** · T02 Simulado de 4 h num sábado de 2 h não é encaixado acima do limite: fica no déficit
- **OK** · T37 30 dias: nenhum dia (hoje nem futuro) foi planejado acima da disponibilidade
- **OK** · T37 Depois de 2 faltas seguidas, o dia seguinte não recebe a carga acumulada
- **OK** · T37 (v2) Progresso só com estudo registrado: páginas no estado = soma do registro de execução; nada em dia de falta
- **OK** · T37 (v2) Aula longa: B0 só termina com as 300 p. lidas, e B1 só começa depois disso
- **OK** · T37 (v2) Reconciliação das revisões: geradas = feitas + vencidas pendentes + futuras (todas com estado conhecido)
- **OK** · T37 (v2) Distribuição real das horas segue o ciclo (cada matéria a no máximo 8 pontos da sua parte)
- **OK** · N01 Semana com 20 min diários: cada dia útil recebe 20 min de continuidade breve (antes: zero)
- **OK** · N01 O bloco de 2 h atravessa os dias curtos sem ser dado como concluído antes
- **OK** · N02 Dia com 10 min úteis: 10 min de atividade planejada
- **OK** · N02 Com 10 min, a missão é uma continuidade breve da leitura (5 p. a 0,5 p/min), sem concluir nada
- **OK** · N02 Com 5 min (abaixo do mínimo útil de 10), nada é planejado
- **OK** · N05 Orçamento semanal depois de mudança no meio da semana: com 200 min de saldo, o resto da semana soma no máximo 200
- **OK** · N06 Dificuldade persistente muda a prioridade de forma moderada (B ganha, A perde, ambos dentro de ±15%)
- **OK** · N06 Com histórico curto (5 dias), não há ajuste
- **OK** · N07 Uma questão errada (0/1) não é dificuldade confirmada e não altera o ciclo
- **OK** · N08 Matéria relevante nunca estudada: sinalizada e com prioridade maior, dentro do limite
- **OK** · N10 Fixações antigas não são esquecidas: a mais antiga vem primeiro, como principal
- **OK** · N10 Sem parar o edital: a teoria continua no mesmo bloco (pendências antigas usam no máximo 50%)
- **OK** · N10 (final) Pendência recente de aula concluída vem antes de começar a aula nova, sem parar o edital (a teoria ocupa o resto do bloco)
- **OK** · N11 Aula concluída sem tempo para a lei: a lei não some, fica pendente
- **OK** · N11 No bloco seguinte (7 dias depois), a lei pendente entra como principal antes da teoria
- **OK** · N13 Ritmo de questões muda a estimativa da fixação (2 min/q → 40 min; 4 min/q → 80 min)
- **OK** · N13 Sem ritmo de questões: estimativa inicial de 25% do tempo de leitura (100 p. a 0,5 p/min → 50 min)
- **OK** · N14 Mesmo número de dispositivos, textos de tamanhos diferentes: esforços diferentes (20 x 10 min)
- **OK** · N14 Ritmo próprio de lei (200 palavras/min) reduz a estimativa (20 → 10 min)
- **OK** · N14 Dispositivos sem texto conhecido: estimativa conservadora de 3 min cada
- **OK** · N15 Aula 30% estudada com 95% de acerto e retenção: “bom no trecho estudado”, não consolidado, confiança não é alta
- **OK** · N16 159/200 = 79,5%: “em desenvolvimento”, não “bom” (o arredondamento é só para exibir)
- **OK** · N16 No conhecimento prévio também: 79,5% não valida
- **OK** · N16 Entradas inválidas (acertos > questões, negativas, data fora do formato, fracionárias) são descartadas e contadas
- **OK** · N17 Registros idênticos no mesmo dia: possível repetição, confiança não chega a alta
- **OK** · N18 Diagnóstico registrado depois da teoria não vale como conhecimento prévio
- **OK** · N18 Diagnóstico anterior à teoria continua valendo
- **OK** · N19 Revisões acumuladas em dias curtos (30 min): nenhum dia passa de 30 min
- **OK** · N19 Proteção contra estagnação: nunca mais de 1 dia seguido só de revisão; o edital avança pelo menos dia sim, dia não
- **OK** · N19 A revisão que não coube continua no déficit (sem revisão fictícia, sem apagar)
- **OK** · N19 Vindo de dias sem avanço, já o primeiro dia guarda tempo para o edital
- **OK** · N21 Simulado (4h30) incompatível 3 semanas seguidas: marcado como incompatível toda semana, nunca encaixado acima do limite
- **OK** · N21 Alternativa compatível: treino parcial de questões (90 min no sábado), identificado como treino e não como simulado
- **OK** · N21 Com um dia de 5 h, o simulado integral entra
- **OK** · N21b Redação marcada para um dia sem disponibilidade (domingo): vai para o dia mais próximo com tempo (sábado), sem déficit
- **OK** · N21b Sem nenhum dia possível na semana: fica no déficit, sem passar do disponível
- **OK** · N25 (achado da simulação) Sobra de 9 min de um bloco: vira um item de 10 min executável que encerra o bloco, e o ciclo segue
- **OK** · N25 Com 10 min, a missão tem uma etapa executável (não fica vazia)
- **OK** · N22 TAF com orçamento próprio: 2 h de TAF não tiram tempo do estudo (estudo continua 15 h)
- **OK** · N22 TAF dentro das horas de estudo: o estudo diminui o mesmo tanto e o total respeita a disponibilidade
- **OK** · N12 Missão e projeção do mesmo bloco: mesma sequência executável
- **OK** · N12 O que é executável cabe no tempo disponível; o que não cabe aparece como opcional
- **OK** · N24 A suíte sai com código 1 quando há falha (conferido por codigo-saida.sh)

## 4. Simulação de 90 dias do ciclo (núcleo)

Ciclo Fase 1 (20 h): Português 2 h + 2 h, Constitucional, Penal, Administrativo e Processual Penal 3 h, Penal Militar e Processual Penal Militar 2 h. O plano é refeito todo dia a partir do estado real, como no app. Nenhum peso oficial foi usado (pesos ficam para a etapa 5).

### A estável (2 h nos dias úteis, 4 h no sábado, 15% de revisão)

| Matéria | % no ciclo | % realizado em 90 dias | Maior intervalo sem contato (dias) |
|---|---|---|---|
| Língua Portuguesa | 20 | 20.3 | 6 |
| Direito Constitucional | 15 | 15.7 | 10 |
| Direito Penal | 15 | 15.7 | 10 |
| Direito Administrativo | 15 | 15.7 | 10 |
| Direito Processual Penal | 15 | 13.8 | 10 |
| Direito Penal Militar | 10 | 9.3 | 11 |
| Direito Processual Penal Militar | 10 | 9.3 | 10 |

Voltas completas: 7. Total do ciclo por semana: [1200] min. Planejado 10907 min de 10920 disponíveis. Desvio máximo da distribuição ao fim de cada volta completa: 0, 0.3, 0.3, 0.3, 0.5, 0.5, 0.5 pontos. Fator de Constitucional por semana: 1 1 0.979 1.01 0.975 1.027 0.993 0.986 1.008 0.978 1.025 0.98 1.036.

### B dificuldade persistente em Constitucional a partir da 3ª semana

| Matéria | % no ciclo | % realizado em 90 dias | Maior intervalo sem contato (dias) |
|---|---|---|---|
| Língua Portuguesa | 20 | 19.9 | 6 |
| Direito Constitucional | 15 | 17.3 | 10 |
| Direito Penal | 15 | 15.5 | 10 |
| Direito Administrativo | 15 | 15.5 | 10 |
| Direito Processual Penal | 15 | 13.5 | 10 |
| Direito Penal Militar | 10 | 9.2 | 11 |
| Direito Processual Penal Militar | 10 | 9.1 | 10 |

Voltas completas: 7. Total do ciclo por semana: [1200] min. Planejado 10898 min de 10920 disponíveis. Desvio máximo da distribuição ao fim de cada volta completa: 0, 0.2, 0.8, 1.1, 1.3, 1.4, 1.5 pontos. Fator de Constitucional por semana: 1 1 1.15 1.15 1.149 1.15 1.15 1.15 1.15 1.15 1.15 1.15 1.15.

### C dias curtos (30 min) e 10% de faltas

| Matéria | % no ciclo | % realizado em 90 dias | Maior intervalo sem contato (dias) |
|---|---|---|---|
| Língua Portuguesa | 20 | 20.7 | 27 |
| Direito Constitucional | 15 | 15.8 | 44 |
| Direito Penal | 15 | 15.8 | 43 |
| Direito Administrativo | 15 | 16.6 | 44 |
| Direito Processual Penal | 15 | 17.2 | 42 |
| Direito Penal Militar | 10 | 8 | 43 |
| Direito Processual Penal Militar | 10 | 5.9 | 45 |

Voltas completas: 1. Total do ciclo por semana: [1200] min. Planejado 2713 min de 2730 disponíveis. Desvio máximo da distribuição ao fim de cada volta completa: 1.4 pontos. Fator de Constitucional por semana: 1 1 0.873 0.917 0.977 1.017 1.026 1.035 1.045 0.932 0.957 1.026 1.056.

**Por que Português apareceu com 28,6% na simulação anterior:** a janela de 30 dias terminou no meio de uma volta, logo depois dos dois blocos de Português. Ao fim de cada volta completa, o desvio fica abaixo de 2 pontos. No cenário C (dias de 30 min), a volta leva cerca de 50 dias. Por isso o acumulado do dia 90 inclui uma volta incompleta, mas ao fim da volta completa o desvio é 0.

## 5. Validação integrada pela tela (21 dias, app real no emulador)

O aluno simulado usa os mesmos botões do aluno: Lançar sessão, Corrigir, Apagar, cartões do plano (redação, simulado, TAF), janela de revisão e missão. Depois de cada operação, o resultado é conferido no banco do emulador. O saldo do dia é conferido depois de cada atividade.

- **OK** · V00 Histórico de Constitucional com 38% em 40 questões na aula ATUAL (teoria em andamento): dificuldade reconhecida e reforço da aula atual oferecido | Desempenho crítico · 37,5% em 40 questões, 2 dias (acumulado) · avalia só o trecho estudado (até 51% da teoria quando as questões foram feitas) · Retenção ainda | missã
- **OK** · V-taf 2027-01-04 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-04 TAF independente registrado: o saldo de estudo do dia não muda | 90 → 90
- **OK** · V-taf 2027-01-06 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-06 TAF independente registrado: o saldo de estudo do dia não muda | 120 → 120
- **OK** · V-red 2027-01-06 Redação pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-08 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-08 TAF independente registrado: o saldo de estudo do dia não muda | 75 → 75
- **OK** · V04 Estudo extra lançado pela tela (Administrativo, 16 p., 40 min): gravado no banco | {"id":"mympg6srwqgmg","pg":[1,16],"min":40,"item":null}
- **OK** · V04 Depois do extra, o saldo do dia é recalculado e não passa do que resta do dia | saldo 0 → 0; disponível 120, realizado com extra 160
- **OK** · V-sim 2027-01-09 Simulado pelo cartão do plano: item concluído
- **OK** · V05 Correção pela tela (40 → 55 min): o banco mostra 55 min e a marca de edição | {"min":55,"ed":true}
- **OK** · V-red 2027-01-10 Redação pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-11 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-11 TAF independente registrado: o saldo de estudo do dia não muda | 75 → 75
- **OK** · V-taf 2027-01-13 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-13 TAF independente registrado: o saldo de estudo do dia não muda | 102 → 102
- **OK** · V-red 2027-01-13 Redação pelo cartão do plano: item concluído
- **OK** · V07 Exclusão pela tela: a sessão sai do banco | smyqzrlhknx7see0 · janela mostrou: Apagar sessão11/01/2027 · Direito Constitucional · Conceito e Sentidos de ConstituiçãoO que muda:Saem 0h11 e 4 questões (1 acertos) das horas, do acerto e da sequência.Revisões já feitas continuam no histórico.O bloco do plano ligado a e
- **OK** · V07 Depois da exclusão, o desempenho da aula é recalculado sem a sessão | Desempenho crítico · 35,9% em 78 questões, 6 dias (acumulado) · Retenção baixa em contato  → Desempenho crítico · 36,5% em 74 questões, 6 dias (acumulado) · Retenção baixa em contato 
- **OK** · V10 Mudança de disponibilidade no meio da semana: o plano passa a usar 1 h nos dias úteis | 60,60,60,60,60,300,120
- **OK** · V-taf 2027-01-15 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-15 TAF independente registrado: o saldo de estudo do dia não muda | 40 → 40
- **OK** · V-sim 2027-01-16 Simulado pelo cartão do plano: item concluído
- **OK** · V12 Registro retroativo (ontem, 12 questões sem acertos informados): gravado com a data de ontem e marcado “acertos não informados” | {"data":"2027-01-15","q":12,"ac":0,"sa":1}
- **OK** · V12 Depois do registro retroativo o saldo de hoje continua dentro do disponível | 0 ≤ 270
- **OK** · V-red 2027-01-17 Redação pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-18 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-18 TAF independente registrado: o saldo de estudo do dia não muda | 40 → 40
- **OK** · V-taf 2027-01-20 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-20 TAF independente registrado: o saldo de estudo do dia não muda | 60 → 60
- **OK** · V-red 2027-01-20 Redação pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-22 TAF pelo cartão do plano: item concluído
- **OK** · V-taf 2027-01-22 TAF independente registrado: o saldo de estudo do dia não muda | 60 → 60
- **OK** · V-sim 2027-01-23 Simulado pelo cartão do plano: item concluído
- **OK** · V-red 2027-01-24 Redação pelo cartão do plano: item concluído
- **OK** · V-rev Revisões rastreadas por identificador desde a geração: todas continuam localizáveis (concluída, futura, vencida ou suspensa) | {"concluida":44,"futura":28,"vencida":0,"suspensa":0,"cancelada":0,"sumiu":0}
- **OK** · V-et Houve reforço oferecido e executado para matéria com dificuldade | pdf:pdf,rev:rev,pos-aula:q,ref:ref
- **FALHA** · V-et A missão exercitou fixação intermediária do trecho | pdf:pdf,rev:rev,pos-aula:q,ref:ref
- **FALHA** · V-et A missão exercitou lei (no trecho ou depois da aula) | pdf:pdf,rev:rev,pos-aula:q,ref:ref

Tempo (min): {"planejado": 2564, "missao": 1022, "revisao": 312, "extra": 55, "eventos": 1170, "taf": 180}. Sessões por tipo (min): {"estudo": 974, "questoes:fix": 175, "revisao:rev": 409, "reforco:ref": 30}. Revisões por identificador: {"concluida": 44, "futura": 28, "vencida": 0, "suspensa": 0, "cancelada": 0, "sumiu": 0}. Etapas exercitadas pela missão: pdf:pdf, rev:rev, pos-aula:q, ref:ref.

| Dia | Itens do plano | Etapas feitas | Saldo após cada atividade (saldo/disponível restante) |
|---|---|---|---|
| 2027-01-04 | taf:20s rev:30 bl:Militar:90p | pdf:pdf:90 | 90/90 0/0 |
| 2027-01-05 | bl:Militar:30 bl:Militar:90 | rev:rev:23 sem etapa executável no resto do item (7 min) pdf:pdf:46 pdf:pdf:51 | 97/97 51/51 0/0 |
| 2027-01-06 | taf:20s red:60 bl:Militar:23p bl:Militar:37 | pdf:pdf:23 pdf:pdf:37 | 60/120 37/97 0/60 |
| 2027-01-07 | bl:Militar:83 bl:Portuguesa:37 | rev:rev:10 pdf:pdf:66 pos-aula:q:6 pdf:pdf:23 | 110/110 44/44 38/38 15/15 |
| 2027-01-08 | taf:20s rev:45 bl:Portuguesa:75p | pdf:pdf:75 | 108/108 90/90 80/80 75/75 0/0 |
| 2027-01-09 | sim:270 bl:Portuguesa:22p | pdf:pdf:22 | 22/300 0/278 |
| 2027-01-10 | red:60 bl:Constitucional:60 | ref:ref:15 pdf:pdf:45 | 60/120 45/105 0/60 |
| 2027-01-11 | taf:20s rev:45 bl:Constitucional:75p | ref:ref:11 pdf:pdf:14 pos-aula:q:19 | 96/96 86/86 75/75 64/64 50/50 31/31 |
| 2027-01-12 | rev:45 bl:Constitucional:75p | ref:ref:15 pdf:pdf:43 | 86/86 76/76 61/61 18/18 |
| 2027-01-13 | taf:20s red:60 rev:20 bl:Constitucional:40p | rev:rev:11 pdf:pdf:16 pdf:pdf:11 | 102/102 42/102 31/91 15/75 15/64 |
| 2027-01-14 | rev:20 bl:Constitucional:32p | rev:rev:10 pdf:pdf:15 pdf:pdf:15 | 40/40 30/30 15/15 0/0 |
| 2027-01-15 | taf:20s rev:20 bl:Constitucional:10p bl:Penal:30p | rev:rev:10 pdf:pdf:30 | 40/40 30/30 0/0 |
| 2027-01-16 | sim:270 rev:10 bl:Penal:20p | pdf:pdf:20 | 290/290 20/290 0/270 |
| 2027-01-17 | red:60 |  | 0/120 |
| 2027-01-18 | taf:20s rev:20 bl:Penal:40p | pdf:pdf:40 | 47/47 40/40 0/0 |
| 2027-01-19 | rev:20 bl:Penal:40p | rev:rev:10 pdf:pdf:20 pdf:pdf:10 | 40/40 30/30 10/10 0/0 |
| 2027-01-20 | taf:20s red:60 |  | 0/60 |
| 2027-01-21 | rev:20 bl:Penal:40p | pdf:pdf:40 | 40/40 0/0 |
| 2027-01-22 | taf:20s bl:Penal:10p bl:Portuguesa:50 | pdf:pdf:10 pdf:pdf:50 | 50/50 0/0 |
| 2027-01-23 | sim:270 bl:Portuguesa:30 | rev:rev:13 pdf:pdf:17 | 30/300 17/287 0/270 |
| 2027-01-24 | red:60 rev:20 bl:Portuguesa:40p | rev:rev:10 pdf:pdf:20 pdf:pdf:10 | 100/100 40/100 30/90 10/70 10/60 |