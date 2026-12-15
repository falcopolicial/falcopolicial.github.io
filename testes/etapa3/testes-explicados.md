# FALCO etapa 3 (ajustes da auditoria): o que cada teste verifica

Gerado a partir dos resultados reais. Cada linha é uma verificação: o comportamento esperado, o resultado e o valor observado. Dados 100% fictícios (núcleo puro em Node e app de teste no emulador do Firebase).

## Resumo

| Suíte | Verificações | Resultado |
|---|---|---|
| Núcleo (`suite3p.js`) | 104 | 104 OK, 0 falhas |
| App no navegador (`suite3.js`) | 67 | 67 OK, 0 falhas |
| Etapa 3 total | 171 (antes: 104) | 171 OK |
| Etapa 2.1 (`suite21.js`) | 88 | 88 OK |
| Etapa 2 (`suite2.js`) | 87 | 87 OK |
| Etapa 1 (`suite1b.js`) | 64 | 64 OK |
| Regras do Firebase (`rules.test.mjs`) | 34 | 34 OK |
| Simulação integrada (`sim3int.js`) | 3 cenários × 30 dias | 0 falhas |

Todas as suítes saem com código 1 quando há falha (antes terminavam sempre com 0). `codigo-saida.sh` prova isso forçando uma falha (`FALCO_FORCAR_FALHA=1`).

## Mudanças de metodologia nos testes antigos (documentadas, não para “passar”)

| Teste | Antes | Agora | Por quê |
|---|---|---|---|
| T09 (núcleo e app) | “≤ 3 etapas” e “a próxima aula sempre começa no mesmo bloco” | a próxima aula só começa se sobrarem 20 min ou mais; o resto da aula continua no bloco seguinte; a projeção cabe no bloco | a fixação agora usa o ritmo real de questões (antes era subestimada) e as revisões do dia entram na conta; a condição antiga era fraca e passava com qualquer sequência curta |
| T12 | só sessões atípicas | também leitura lenta legítima, que fica no ritmo e é contada à parte | item 7: distinguir leitura lenta de registro inconsistente |
| T15, T16, T20 (app) | questões registradas sem teoria entravam no desempenho | só questões feitas depois do início da teoria; as anteriores aparecem como “feitas antes da teoria” | item 8: separar antes e depois da aquisição. O texto agora mostra o percentual exato (43,3%) |
| T17 | consolidação só com retenção | consolidação exige também escopo integral (teoria concluída ou 90%+) | item 8: bom desempenho num trecho não é consolidação da aula |
| T27 | `novo + max(mantido, hoje)` ≤ 3 h (fórmula do próprio motor) | conferência independente: estudo real lido do banco + saldo do que falta no plano ≤ 3 h; e o app soma o mesmo tempo real que o banco | item 3 e 12: a fórmula antiga podia contar duas vezes |
| T32 | “não criou sessão” | estado completo do app e do banco idêntico antes e depois de ver semana, projeção e recomendação | item 12 |
| T37 | checagens pelo próprio algoritmo | invariantes independentes: páginas no estado = soma do registro; aula longa só libera a próxima depois de concluída; revisões geradas = feitas + vencidas + futuras; parte de cada matéria a no máximo 8 pontos do ciclo | item 12 |
| T39 | só “todas as matérias aparecem” | também maior intervalo sem contato, matéria nunca estudada, reação à dificuldade (até +15%) e total de horas preservado | item 2 e 12 |
| T40 | mesma entrada → mesmo plano | também ordem diferente dos registros e das pendências e replanejamento repetido | item 12 |
| S10 (etapa 1) | simulado de 4h30 encaixado no sábado de 3 h | sábado de 5 h no teste | decisão D6: nunca passar da disponibilidade (mudança da etapa 3, mantida) |

## 1. Núcleo: testes anteriores (reforçados)

- **OK** · T02 Com 30 min por dia, cada dia recebe no máximo 30 min
    - observado: `30,30,30,30,30,30,30`
- **OK** · T02 Com 30 min, o bloco atravessa dias: A (2 h) ocupa 4 dias seguidos e só então vem B
    - observado: `[["A30"],["A30"],["A30"],["A30"],["B30"],["B30"],["B30"]]`
- **OK** · T03 Disponibilidade diferente por dia: cada dia respeita o seu limite e usa o que cabe
    - observado: `60,240,0,120,30,300,90`
- **OK** · T04 Limite semanal de 10 h com 4 h/dia em 7 dias: os dias são reduzidos e a soma não passa de 10 h
    - observado: `85,85,85,85,85,85,85`
- **OK** · T04 O plano da semana fica dentro do limite semanal
    - observado: `595`
- **OK** · T04 Sem limite semanal menor que a soma, nada muda
- **OK** · T06 Bloco iniciado ontem (90 de 120 min): hoje só faltam 30 min de A e depois vem B
    - observado: `[{"id":"i1","t":"bl","m":"A","min":30,"bi":0,"ult":true},{"id":"i2","t":"bl","m":"B","min":30,"bi":1,"ult":false}]`
- **OK** · T07 Mudança de semana: a semana seguinte começa no mesmo bloco e no tempo restante, sem recomeçar o ciclo
    - observado: `{"end":{"pos":3,"parcial":30},"ult":{"id":"i7","t":"bl","m":"D","min":30,"bi":3,"ult":false},"pri":{"id":"i1","t":"bl","m":"D","min":60,"bi":3,"ult":false}}`
- **OK** · T10 Duas sessões não bastam para o ritmo: estimativa indisponível (null)
- **OK** · T10 Três sessões com 60+ min e 30+ páginas: ritmo calculado
- **OK** · T10 Três sessões curtas (menos de 60 min no total): null
- **OK** · T11 Ritmos diferentes por disciplina: A 0,5 p/min e B 0,17 p/min
    - observado: `0.5 / 0.16666666666666666`
- **OK** · T11 Mesmo tempo, conteúdo previsto diferente: 30 p. em A e 10 p. em B
    - observado: `{"a":[{"t":"teo","aid":"a1","min":60,"pg":30}],"b":[{"t":"teo","aid":"b1","min":60,"pg":10}]}`
- **OK** · T12 Sessões inconsistentes (200 p. em 10 min, 2 p. em 2 h, 15 h) são excluídas e o ritmo fica 0,5 p/min
    - observado: `{"v":0.5,"n":3,"desc":3,"lentas":0,"U":60,"M":120}`
- **OK** · T12 (v2) Leitura lenta legítima (10 p. em 70 min, menos de 1/3 do ritmo típico) fica no ritmo e é contada como lenta
    - observado: `{"v":0.3684210526315789,"n":4,"desc":0,"lentas":1,"U":70,"M":190}`
- **OK** · T15 30 questões em 2 dias com 43%: desempenho crítico com amostra suficiente
    - observado: `{"q":30,"ac":13,"p":43,"pe":43.333333333333336,"dias":2,"cls":"crit","conf":"media","am":true,"esc":"integral","dup":0,"inv":0,"ret":{"q":0,"ac":0,"p":null,"st":"nao"},"bomTrecho":false,"consol":false}`
- **OK** · T15 70% com amostra: em desenvolvimento
- **OK** · T15 30 questões em um só dia: amostra insuficiente (precisa de 2 dias)
- **OK** · T16 1 questão certa (100%) não vira “bom desempenho”: amostra insuficiente, confiança baixa
    - observado: `{"q":1,"ac":1,"p":100,"pe":100,"dias":1,"cls":"insuf","conf":"baixa","am":false,"esc":"integral","dup":0,"inv":0,"ret":{"q":0,"ac":0,"p":null,"st":"nao"},"bomTrecho":false,"consol":false}`
- **OK** · T17 Bom desempenho sem contato posterior: retenção não verificada e não consolidado
    - observado: `{"q":35,"ac":31,"p":89,"pe":88.57142857142857,"dias":2,"cls":"bom","conf":"media","am":true,"esc":"integral","dup":0,"inv":0,"ret":{"q":0,"ac":0,"p":null,"st":"nao"},"bomTrecho":false,"consol":false}`
- **OK** · T17 (v2) Teoria concluída e 12 questões de revisão 11 dias depois (92%): retenção confirmada e conteúdo consolidado
    - observado: `{"q":12,"ac":11,"p":92,"st":"ok"}`
- **OK** · T17 Retenção baixa (42%) depois de 11 dias: não consolidado, mesmo com bom desempenho inicial
    - observado: `{"cls":"dev","p":77,"ret":{"q":12,"ac":5,"p":42,"st":"baixa"}}`
- **OK** · T17 (v2) Mesmos acertos sem saber quanto da teoria foi estudado: não consolidado
- **OK** · T18 Diagnóstico de 35 questões em 2 dias com 86% (sem teoria ainda): conhecimento prévio validado
    - observado: `{"q":35,"ac":30,"p":86,"pe":85.71428571428571,"dias":2,"depois":0,"st":"valid","em":"2027-01-05"}`
- **OK** · T18 O diagnóstico não entra no desempenho da aula (não é fixação)
- **OK** · T19 Diagnóstico com 10 questões (100%): insuficiente para validar conhecimento prévio
- **OK** · T19 Sem diagnóstico: nada (null)
- **OK** · T25 Dia perdido: o replanejamento a partir de quarta não soma o que faltou de segunda e terça (quarta fica com 2 h)
    - observado: `2027-01-06:120 2027-01-07:120 2027-01-08:120 2027-01-09:0 2027-01-10:0`
- **OK** · T26 Mudança de disponibilidade: o novo plano segue os novos limites (60 nos dias úteis, 4 h no sábado)
    - observado: `60,60,60,60,60,240,0`
- **OK** · T28 Revisões (5 h) maiores que o dia (1 h): nenhum dia passa de 1 h
    - observado: `60,60,60,60,60,60,60`
- **OK** · T28 O que não coube fica no déficit da semana (nada é apagado)
    - observado: `140 + [{"t":"rev","min":160}]`
- **OK** · T28 Com 3 h livres, revisão ocupa no máximo 40% do dia e o ciclo continua
    - observado: `["rev70","bl110"]`
- **OK** · T28 Sem revisão vencida não existe reserva de tempo para revisão
- **OK** · T29 Excluir uma sessão recalcula o ritmo (0,625 → 0,5 p/min)
    - observado: `0.625 → 0.5`
- **OK** · T32 (v2) A projeção roda sobre uma cópia: o estado real (aulas, páginas, pendências) é idêntico antes e depois
    - observado: `{"A":{"rP":0.5,"rQ":3,"fixQ":20,"rL":null,"aulas":[{"id":"a1","rest":40,"tot":40,"cad":true,"leiN":0,"leiW":0},{"id":"a2`
- **OK** · T32 A projeção não contém campo de conclusão real (ok, feito, tc)
    - observado: `[{"t":"fixp","aid":"a0","min":20},{"t":"teo","aid":"a1","min":80,"pg":40,"fim":1},{"t":"fix","aid":"a1","min":20}]`
- **OK** · T32/T10 Sem ritmo, a quantidade de páginas fica em aberto e não há transição de aula
- **OK** · T09 Aula termina dentro do bloco: fixação, lei e depois a próxima aula, no mesmo bloco
    - observado: `teoa1,fixa1,leia1,teoa2 [{"t":"teo","aid":"a1","min":40,"pg":20,"fim":1},{"t":"fix","aid":"a1","min":60},{"t":"lei","aid":"a1","min":10},{"t":"teo","aid":"a2","min":50,"pg":25}]`
- **OK** · T09 (v2) Sobram 15 min depois de concluir a aula: a aula seguinte NÃO aparece como executável
    - observado: `[{"t":"pdf","aid":"a1","pg":40,"fim":1,"est":80,"why":"nova","prio":1,"papel":"principal","cabe":true}]`
- **OK** · T09 (v2) Sobrando 25 min, a aula seguinte começa (12 p.) e o restante dela continua para o próximo bloco
    - observado: `{"S2":[{"t":"pdf","aid":"a1","pg":40,"fim":1,"est":80,"why":"nova","prio":1,"papel":"principal","cabe":true},{"t":"pdf","aid":"a2","pg":12,"est":25,"why":"nova","prio":2,"papel":"principal","cabe":true}],"rest":{"id":"a2","rest":88,"tot":100,"cad":true,"leiN":`
- **OK** · T09 Blocos seguidos da mesma matéria mostram aulas/trechos diferentes (não a mesma aula em todos)
    - observado: `{"x":[{"t":"teo","aid":"a1","min":120,"pg":60}],"y":[{"t":"teo","aid":"a1","min":80,"pg":40,"fim":1},{"t":"teo","aid":"a2","min":40,"pg":20}]}`
- **OK** · T38 Catálogo fictício (matérias sem nome conhecido): o núcleo funciona só com ids
    - observado: `["mat-x960","mat-y730","mat-x930","mat-x930","mat-y730"]`
- **OK** · T38 Projeção com aulas fictícias
    - observado: `[{"t":"teo","aid":"zz-1","min":30,"pg":30,"fim":1},{"t":"teo","aid":"zz-2","min":30,"pg":30}]`
- **OK** · T38 Ajuste do ciclo também só com ids fictícios
    - observado: `{"q1":{"f":1.15,"raz":["90% da teoria ainda por estudar","muitas aulas nunca estudadas","nunca estudada"]},"q2":{"f":0.85,"raz":[]}}`
- **OK** · T39 Mesmo com blocos desiguais e só 45 min em dias úteis, todas as matérias aparecem em 4 semanas
    - observado: `A,B,C,D,E`
- **OK** · T39 (v2) Tempo máximo sem contato fica dentro de uma volta do ciclo (limite pela soma das horas e pela disponibilidade)
    - observado: `maior intervalo 14 dias, limite 21`
- **OK** · T39 (v2) Dificuldade persistente (3 aulas críticas) aumenta B de forma moderada (até +15%)
    - observado: `{"f":1.096,"raz":["3 aula(s) com dificuldade confirmada"]}`
- **OK** · T39 (v2) Matéria do ciclo nunca estudada ganha prioridade e a razão aparece
    - observado: `{"f":1.014,"raz":["nunca estudada"]}`
- **OK** · T39 (v2) O total de horas do ciclo não muda com o ajuste (só a distribuição)
    - observado: `6 → 6.000`
- **OK** · T40 Determinismo: mesmas entradas e mesma data, mesmo plano (inclusive ids)
- **OK** · T40 O desempenho não depende da ordem dos registros
- **OK** · T40 O ritmo não depende da ordem das sessões
- **OK** · T40 (v2) Replanejamento repetido com o mesmo estado: plano idêntico (sem acumular nem deslocar)
- **OK** · T40 (v2) A decisão do bloco não depende da ordem das pendências
- **OK** · T02 Simulado de 4 h num sábado de 2 h não é encaixado acima do limite: fica no déficit
    - observado: `[{"t":"sim","min":240,"nao":1,"inc":1}]`
- **OK** · T37 30 dias: nenhum dia (hoje nem futuro) foi planejado acima da disponibilidade
- **OK** · T37 Depois de 2 faltas seguidas, o dia seguinte não recebe a carga acumulada
    - observado: `[{"dt":"2027-01-05","plan":180,"feito":180},{"dt":"2027-01-06","plan":180,"feito":0},{"dt":"2027-01-07","plan":180,"feito":0},{"dt":"2027-01-08","plan":180,"feito":180},{"dt":"2027-01-09","plan":240,"feito":240}]`
- **OK** · T37 (v2) Progresso só com estudo registrado: páginas no estado = soma do registro de execução; nada em dia de falta
    - observado: `1403 = 1403`
- **OK** · T37 (v2) Aula longa: B0 só termina com as 300 p. lidas, e B1 só começa depois disso
    - observado: `{"B0":{"id":"B0","tot":300,"lidas":256,"ini":"2027-01-04","fim":null},"B1":{"id":"B1","tot":300,"lidas":0,"ini":null,"fim":null}}`
- **OK** · T37 (v2) Reconciliação das revisões: geradas = feitas + vencidas pendentes + futuras (todas com estado conhecido)
    - observado: `geradas 51 = feitas 27 + vencidas 0 + futuras 24`
- **OK** · T37 (v2) Distribuição real das horas segue o ciclo (cada matéria a no máximo 8 pontos da sua parte)
    - observado: `A:27/28 B:20/20 C:13/13 D:27/26 E:13/13`

## 2. Núcleo: novas verificações da auditoria

- **OK** · N01 Semana com 20 min diários: cada dia útil recebe 20 min de continuidade breve (antes: zero)
    - observado: `A20c A20c A20c A20c A20c`
- **OK** · N01 O bloco de 2 h atravessa os dias curtos sem ser dado como concluído antes
- **OK** · N02 Dia com 10 min úteis: 10 min de atividade planejada
    - observado: `[{"id":"i1","t":"bl","m":"A","min":10,"bi":0,"ult":false,"curto":1}]`
- **OK** · N02 Com 10 min, a missão é uma continuidade breve da leitura (5 p. a 0,5 p/min), sem concluir nada
    - observado: `[{"t":"pdf","aid":"a1","pg":5,"est":10,"why":"nova","prio":1,"papel":"principal","cabe":true}]`
- **OK** · N02 Com 5 min (abaixo do mínimo útil de 10), nada é planejado
- **OK** · N05 Orçamento semanal depois de mudança no meio da semana: com 200 min de saldo, o resto da semana soma no máximo 200
    - observado: `200`
- **OK** · N06 Dificuldade persistente muda a prioridade de forma moderada (B ganha, A perde, ambos dentro de ±15%)
    - observado: `{"A":{"f":0.896,"raz":[]},"B":{"f":1.104,"raz":["3 aula(s) com dificuldade confirmada"]}}`
- **OK** · N06 Com histórico curto (5 dias), não há ajuste
    - observado: `{"A":{"f":1,"raz":["histórico ainda curto para ajustar"]},"B":{"f":1,"raz":["histórico ainda curto para ajustar"]}}`
- **OK** · N07 Uma questão errada (0/1) não é dificuldade confirmada e não altera o ciclo
    - observado: `{"cls":"insuf","aj":{"A":{"f":1,"raz":[]},"B":{"f":1,"raz":[]}}}`
- **OK** · N08 Matéria relevante nunca estudada: sinalizada e com prioridade maior, dentro do limite
    - observado: `{"f":1.15,"raz":["100% da teoria ainda por estudar","muitas aulas nunca estudadas","nunca estudada"]}`
- **OK** · N10 Fixações antigas não são esquecidas: a mais antiga vem primeiro, como principal
    - observado: `fixp:velha:principal fixp:media:principal pdf:a3:principal fixp:nova:opcional`
- **OK** · N10 Sem parar o edital: a teoria continua no mesmo bloco (pendências antigas usam no máximo 50%)
    - observado: `fixp20 fixp20 pdf80 fixp20`
- **OK** · N10 Pendência recente não passa na frente da teoria
    - observado: `pdf:a3 fixp:nova`
- **OK** · N11 Aula concluída sem tempo para a lei: a lei não some, fica pendente
    - observado: `[{"t":"leip","aid":"a1","est":16,"desde":"2027-01-04"}]`
- **OK** · N11 No bloco seguinte (7 dias depois), a lei pendente entra como principal antes da teoria
    - observado: `lei:a1:principal pdf:a2:principal`
- **OK** · N13 Ritmo de questões muda a estimativa da fixação (2 min/q → 40 min; 4 min/q → 80 min)
    - observado: `40 / 80`
- **OK** · N13 Sem ritmo de questões: estimativa inicial de 25% do tempo de leitura (100 p. a 0,5 p/min → 50 min)
    - observado: `50`
- **OK** · N14 Mesmo número de dispositivos, textos de tamanhos diferentes: esforços diferentes (20 x 10 min)
    - observado: `20 / 10`
- **OK** · N14 Ritmo próprio de lei (200 palavras/min) reduz a estimativa (20 → 10 min)
    - observado: `10`
- **OK** · N14 Dispositivos sem texto conhecido: estimativa conservadora de 3 min cada
- **OK** · N15 Aula 30% estudada com 95% de acerto e retenção: “bom no trecho estudado”, não consolidado, confiança não é alta
    - observado: `{"q":52,"ac":50,"p":96,"pe":96.15384615384616,"dias":3,"cls":"bom","conf":"media","am":true,"esc":"parcial","dup":0,"inv":0,"ret":{"q":12,"ac":12,"p":100,"st":"ok"},"bomTrecho":true,"consol":false}`
- **OK** · N16 159/200 = 79,5%: “em desenvolvimento”, não “bom” (o arredondamento é só para exibir)
    - observado: `{"cls":"dev","pe":79.5,"p":80}`
- **OK** · N16 No conhecimento prévio também: 79,5% não valida
    - observado: `{"q":200,"ac":159,"p":80,"pe":79.5,"dias":2,"depois":0,"st":"insuf","em":"2027-01-05"}`
- **OK** · N16 Entradas inválidas (acertos > questões, negativas, data fora do formato, fracionárias) são descartadas e contadas
    - observado: `{"q":10,"inv":4}`
- **OK** · N17 Registros idênticos no mesmo dia: possível repetição, confiança não chega a alta
    - observado: `{"dup":1,"conf":"media"}`
- **OK** · N18 Diagnóstico registrado depois da teoria não vale como conhecimento prévio
    - observado: `{"q":0,"ac":0,"p":null,"dias":0,"st":"depois","depois":2}`
- **OK** · N18 Diagnóstico anterior à teoria continua valendo
- **OK** · N19 Revisões acumuladas em dias curtos (30 min): nenhum dia passa de 30 min
    - observado: `30,30,30,30,30,30,30`
- **OK** · N19 Proteção contra estagnação: nunca mais de 1 dia seguido só de revisão; o edital avança pelo menos dia sim, dia não
    - observado: `maior sequência sem avanço: 1 | rev30 | rev20+bl10 | rev30 | rev20+bl10 | rev30 | rev20+bl10 | rev30`
- **OK** · N19 A revisão que não coube continua no déficit (sem revisão fictícia, sem apagar)
    - observado: `180 + déficit [{"t":"rev","min":120}]`
- **OK** · N19 Vindo de dias sem avanço, já o primeiro dia guarda tempo para o edital
    - observado: `[{"id":"i1","t":"rev","min":20},{"id":"i2","t":"bl","m":"A","min":10,"bi":0,"ult":false,"curto":1}]`
- **OK** · N21 Simulado (4h30) incompatível 3 semanas seguidas: marcado como incompatível toda semana, nunca encaixado acima do limite
    - observado: `[{"t":"sim","min":270,"nao":1,"inc":1}] [{"t":"sim","min":270,"nao":1,"inc":1}] [{"t":"sim","min":270,"nao":1,"inc":1}]`
- **OK** · N21 Alternativa compatível: treino parcial de questões (90 min no sábado), identificado como treino e não como simulado
    - observado: `[{"id":"i14","t":"simp","min":90,"de":"sim"},{"id":"i15","t":"bl","m":"A","min":90,"bi":0,"ult":false}]`
- **OK** · N21 Com um dia de 5 h, o simulado integral entra
- **OK** · N21b Redação marcada para um dia sem disponibilidade (domingo): vai para o dia mais próximo com tempo (sábado), sem déficit
    - observado: `{"L":[{"d":"2027-01-09","id":"i14","t":"red","min":60,"orig":6}],"def":[]}`
- **OK** · N21b Sem nenhum dia possível na semana: fica no déficit, sem passar do disponível
    - observado: `[{"t":"red","min":60,"nao":1,"inc":1}]`
- **OK** · N25 (achado da simulação) Sobra de 9 min de um bloco: vira um item de 10 min executável que encerra o bloco, e o ciclo segue
    - observado: `[{"id":"i1","t":"bl","m":"A","min":10,"bi":0,"ult":true},{"id":"i2","t":"bl","m":"B","min":90,"bi":1,"ult":true},{"id":"i3","t":"bl","m":"C","min":20,"bi":2,"ult":false,"curto":1}]`
- **OK** · N25 Com 10 min, a missão tem uma etapa executável (não fica vazia)
    - observado: `[{"t":"pdf","aid":"a9","pg":5,"est":10,"why":"nova","prio":1,"papel":"principal","cabe":true}]`
- **OK** · N22 TAF com orçamento próprio: 2 h de TAF não tiram tempo do estudo (estudo continua 15 h)
    - observado: `900 + TAF 120`
- **OK** · N22 TAF dentro das horas de estudo: o estudo diminui o mesmo tanto e o total respeita a disponibilidade
    - observado: `780 + TAF 120`
- **OK** · N12 Missão e projeção do mesmo bloco: mesma sequência executável
    - observado: `{"ms":["rev:a0","fixp:z","teo:a1","fix:a1"],"pj":["rev:a0","fixp:z","teo:a1","fix:a1"]}`
- **OK** · N12 O que é executável cabe no tempo disponível; o que não cabe aparece como opcional
    - observado: `120 min; rev:principal:true fixp:principal:true pdf:principal:true q:complementar:true fixp:opcional:false lei:opcional:false`
- **OK** · N24 A suíte sai com código 1 quando há falha (conferido por codigo-saida.sh)

## 3. App no navegador: testes anteriores (reforçados)

- **OK** · T01 Aluno do zero: missão da 1ª aula da 1ª matéria do ciclo, página 1, com o motivo curto
    - observado: `
  Fase 1 – Base · bloco 1 de 8 · volta 1Língua Portuguesa2 h previstasEstudo do PDF
  PDFCompreensão e Interpretação de TextosNão iniciado Comece na p. 1 · 108 páginas0/108 p. · 0%Abrir PDF no GranPDF sintéticoQuestões no TECTEC: questões `
- **OK** · T01 Sem histórico, o ritmo é “sem dados suficientes” (nada inventado)
    - observado: `   Como a FALCO está decidindo   (critérios internos)    Ritmo de leitura: ainda sem dados suficientes (precisa de 3 sessões de páginas novas).  Ritmo de questões: estimativa inicial de 3 min por ques`
- **OK** · T01 Sem revisão vencida, o plano não reserva tempo de revisão
    - observado: `bl,bl,bl,bl,bl,bl,bl,bl,bl,bl,red,bl`
- **OK** · T01/T03 Nenhum dia da semana passa da disponibilidade informada
    - observado: `[]`
- **OK** · T32 (v2) Estado completo antes e depois de ver a semana, a projeção e a recomendação: idêntico no app e no banco
    - observado: `26330/26330 24716/24716`
- **OK** · T32 Ver a semana e a projeção não cria sessão nem página lida
    - observado: `{"nS":0,"lidas":0,"st":"ni"}`
- **OK** · T34 Catálogo preservado no app: 111 aulas e 9.649 páginas
    - observado: `111 aulas, 9649 p.`
- **OK** · T34 Mapa legislativo preservado (situações por aula)
    - observado: `{"na":25,"prov":37,"conf":41,"pend":8}`
- **OK** · T30 Missão, ciclo e plano apontam para o mesmo bloco e a mesma aula
    - observado: `{"m":"Língua Portuguesa","ciclo":"Língua Portuguesa","aid":"mxp0t6s4j1ak3","prox":"mxp0t6s4j1ak3","it":"mxp0t68yiyrqc","hoje":"mxp0t68yiyrqc","pj":{"t":"teo","aid":"mxp0t6s4j1ak3","min":120,"pg":null,"est":0}}`
- **OK** · T35 Celular (375 px): painel, semana e edital sem rolagem lateral; seções “Como a FALCO decidiu/está decidindo” cabem na tela
    - observado: `painel:375 estudo-semana:375 estudo-edital:375 desempenho-semana:375 det 330 `
- **OK** · G1 Sem erros de JavaScript
- **OK** · T10 Ritmo só aparece com 3 sessões válidas (0 → null, 2 → null, 3 → calculado)
    - observado: `{"r0":null,"r2":null,"r3":{"v":0.49166666666666664,"n":3,"desc":0,"lentas":0,"U":59,"M":120,"por":"materia"}}`
- **OK** · T12 Sessão atípica (50 p. em 5 min) é desconsiderada e o ritmo não muda
    - observado: `{"v":0.49166666666666664,"n":3,"desc":1,"lentas":0,"U":59,"M":120,"por":"materia"}`
- **OK** · T12 Releitura (páginas já lidas) não entra no ritmo de páginas novas
    - observado: `{"v":0.49166666666666664,"n":3,"desc":1,"lentas":0,"U":59,"M":120,"por":"materia"}`
- **OK** · T29 Excluir uma sessão recalcula o ritmo na hora (volta a “sem dados suficientes”)
    - observado: `null`
- **OK** · T11 Ritmos diferentes por disciplina: Português 60 p/h e Constitucional ~30 p/h, cada um com os próprios dados
    - observado: `{"rLP":{"v":1,"n":3,"desc":0,"lentas":0,"U":90,"M":90,"por":"materia"},"rDC":{"v":0.49166666666666664,"n":3,"desc":0,"lentas":0,"U":59,"M":120,"por":"materia"}}`
- **OK** · T05 Aula parcial: 90 de 108 páginas, em andamento, continua na p. 91
    - observado: `{"st":"ta","lidas":90,"cont":91}`
- **OK** · T09 (v2) Projeção do bloco de hoje: termina a aula (18 p.) e põe a fixação logo depois
    - observado: `[{"t":"rev","aid":"mxp0tmf2a1u9r","min":45,"est":0},{"t":"teo","aid":"mxp0tmf2a1u9r","min":18,"pg":18,"fim":1,"est":0},{"t":"fix","aid":"mxp0tmf2a1u9r","min":57,"est":0}]`
- **OK** · T09 (v2) A projeção cabe no bloco e só começa a próxima aula se sobrarem 20 min ou mais
    - observado: `usado 120 de 120; antes da próxima aula 120`
- **OK** · T09 Blocos de Português na semana mostram aulas diferentes (não a mesma em todos)
    - observado: `"2026-12-15:120,2026-12-17:60,2026-12-18:60 [\"mxp0tmf2a1u9r\",\"mxp0tmf6coy80\",\"mxp0tmf6coy80\"]"`
- **OK** · T09 A semana mostra a estimativa do conteúdo (“~18 p. · pode concluir a aula”) e marca o futuro como estimativa
    - observado: `/12Língua PortuguesaPara hoje · Compreensão e Interpretação de Textos · p. 91 · ~18 p. · pode concluir a aula + fixação2hDireito ConstitucionalPara hoje · Parte · Con | endente1hQuarta16/12Direito ConstitucionalConceito e Sentidos de Constituição · ~36 p. · fi`
- **OK** · T08 Conclusão antecipada da aula: a teoria fica concluída e a fixação pendente
    - observado: `{"st":"tc","tc":{"d":"2026-12-15","por":"paginas","sid":"smxp0u6gqo5iboe1"},"fixPend":true}`
- **OK** · T09 Sobrando tempo no bloco, a missão acrescenta questões e a próxima aula (opcionais)
    - observado: `["rev:A1:pend","pdf:A1:ok","q:A1:pend","fixp:A1:pend","pdf:A2:pend","q:A2:pend"]`
- **OK** · T33 Concluir a aula não avança o ciclo
    - observado: `0 / 0`
- **OK** · T33 Encerrar o bloco avança o ciclo uma única vez (inclusive depois de recarregar)
    - observado: `0 → 1 → 1`
- **OK** · G2 Sem erros de JavaScript
- **OK** · T15 (v2) Questões feitas antes da teoria não viram desempenho da aula (são mostradas como anteriores ao estudo)
    - observado: `Sem questões desta aula depois do estudo (30 questões feitas antes da teoria não contam aqui).`
- **OK** · T15 Antes de estudar a teoria, questões erradas não viram reforço (regra 2.1 mantida)
- **OK** · T15/T32 Questões sem teoria não marcam páginas nem concluem a aula
    - observado: `{"lidas":0,"st":"ni"}`
- **OK** · T15 Com a teoria estudada antes: 30 questões em 2 dias com 43% = “Desempenho crítico”, com amostra
    - observado: `Desempenho crítico · 43,3% em 30 questões, 2 dias · avalia só 19% da teoria · Retenção ainda não verificada · confiança media`
- **OK** · T15 Com a teoria iniciada e desempenho crítico, a aula entra na fila de reforço
- **OK** · T16 1 questão certa: “Amostra insuficiente”, nunca “bom desempenho”
    - observado: `Amostra insuficiente · 100% em 1 questões, 1 dia (precisa de 30+ questões em 2+ dias) · avalia só 8% da teoria · Retenção ainda não verificada · confiança baixa`
- **OK** · T14 Aula concluída sem questões: fixação pendente, sugerida no bloco da matéria
    - observado: `{"fixPend":true,"rc":["rev","pdf","fixp","q"]}`
- **OK** · T18 Diagnóstico de 35 questões, 2 dias, 86%: conhecimento prévio validado
    - observado: `{"q":35,"ac":30,"p":86,"pe":85.71428571428571,"dias":2,"depois":0,"st":"valid","em":"2026-12-13"}`
- **OK** · T18 A teoria continua obrigatória: a missão mantém o PDF e sugere leitura objetiva e recuperação ativa
    - observado: `Comece esta aula: é a próxima do edital nesta matéria. Você já demonstrou conhecimento prévio (86% em 35 questões): faça uma leitura objetiva e a recuperação ativa.`
- **OK** · T18 O diagnóstico não conclui a teoria, não conta página, não cria revisão e não entra no desempenho
    - observado: `{"lidas":0,"st":"ni","revs":0,"dom":"sem"}`
- **OK** · T19 Diagnóstico de 10 questões (100%): insuficiente; a missão não fala em conhecimento prévio
    - observado: `{"q":10,"ac":10,"p":100,"pe":100,"dias":1,"depois":0,"st":"insuf","em":"2026-12-14"}`
- **OK** · T20 Caderno compartilhado: o resultado fica na aula onde foi registrado e não é atribuído à aula parceira
    - observado: `{"x":40,"par":"sem"}`
- **OK** · T21 Caderno por abrangência: 25% não vira desempenho da aula nem reforço
    - observado: `{"abr":true,"cls":"sem","ta":"Caderno por abrangência: os resultados ficam no caderno e não medem esta aula sozinha."}`
- **OK** · T22 Lei confirmada: a missão inclui a lei seca da aula e a lei tem unidades a ler
    - observado: `{"lei":"conf","u":28,"rc":["pdf","lei","q"]}`
- **OK** · T23 Lei provisória: só consulta, sem etapa de lei e sem tempo de lei no plano
    - observado: `{"lei":"prov","u":0,"rc":["pdf","q"]}`
- **OK** · T24 Aula sem lei: nenhuma etapa nem tempo de lei
    - observado: `{"lei":"na","rc":["rev","rev","rev","pdf","q"]}`
- **OK** · T22 Base para as futuras revisões da lei existe e começa vazia (sem leitura registrada)
- **OK** · G3 Sem erros de JavaScript
- **OK** · T13 Lacuna (p. 21–40) é identificada e sugerida depois do trecho atual, sem contar como pendência de páginas excluídas
    - observado: `{"lac":[[21,40]],"rc":["rev","pdf","lac21","q"]}`
- **OK** · T25 Dia perdido: a semana é replanejada sozinha e o bloco de ontem fica marcado como não feito (não apagado)
    - observado: `[{"id":"zz1","t":"bl","m":"Língua Portuguesa","min":120,"bi":0,"ult":true,"mov":1}]`
- **OK** · T25 Hoje não recebe a carga de ontem: continua dentro da disponibilidade de hoje
    - observado: `180 min de 180`
- **OK** · T25 O ciclo continua da posição real (Português ainda não foi encerrado)
    - observado: `["rev:undefined:20","bl:Língua Portuguesa:120","bl:Direito Constitucional:40"]`
- **OK** · T26 Mudar as horas por dia replaneja sozinho e todos os dias futuros cabem em 1 h
    - observado: `12-14:0 12-15:60 12-16:60 12-17:60 12-18:60 12-19:60 12-20:60`
- **OK** · T31 O bloco da missão iniciada é preservado no replanejamento
    - observado: `{"it":"mxp0vdjeye6jr","hoje":["mxp0vdjeye6jr"]}`
- **OK** · T27 (v2, conferência independente) Estudo já feito hoje (lido do banco) + saldo do que falta no plano de hoje ≤ 3 h
    - observado: `feito 90 + saldo 80 ≤ 180`
- **OK** · T27 (v2) O estudo extra de hoje não é contado duas vezes: o app soma o mesmo tempo real que o banco
    - observado: `90 / 90`
- **OK** · T27 Atividade extra não avança o ciclo
- **OK** · T36 Outro aparelho recebe o mesmo plano replanejado (mesmos itens e ids)
    - observado: `1452 / 1452`
- **OK** · T36 A versão 2.1 abre os dados gravados pela etapa 3 sem erro e sem perder sessões
    - observado: ` 3/3`
- **OK** · G4 Sem erros de JavaScript
- **OK** · G5 Sem erros de JavaScript

## 4. App no navegador: novas verificações da auditoria

- **OK** · N08 Matéria do ciclo nunca estudada (30 dias desde o início): sinalizada como “nunca estudada”
    - observado: `["Língua Portuguesa","Direito Constitucional","Direito Penal","Direito Administrativo","Direito Processual Penal","Direito Penal Militar","Direito Processual Penal Militar"]`
- **OK** · N09 Matéria fora do ciclo por escolha: aparece separada (“fora do ciclo”), não como esquecida, e não ganha bloco
    - observado: `{"fora":["Legislação da PMDF","Matemática e Raciocínio Lógico","Atualidades","Criminologia","Inglês"],"nunca":7}`
- **OK** · N12 A missão de hoje e a projeção do mesmo bloco mostram a mesma sequência executável
    - observado: `{"rc":["mxp0w0nzj78hw:pdf"],"pr":["mxp0w0nzj78hw:pdf"]}`
- **OK** · N03 Estudo extra (40 min de Penal) fora da missão: a missão pendente continua a mesma e o seu tempo feito não muda
    - observado: `{"id":true,"f0":0,"f1":0}`
- **OK** · N04 Redução para 1h30 com a missão em andamento: mesma missão e mesmo bloco, histórico preservado (30 min feitos)
    - observado: `{"ms":true,"item":true,"fM":30}`
- **OK** · N04 O saldo executável de hoje encolhe: feito (70 min) + o que falta ≤ 90 min
    - observado: `feito 70 + saldo 20`
- **OK** · N05 Limite semanal de 10 h com 2 h/dia: o que resta planejado da semana não passa do saldo semanal
    - observado: `planejado 510 ≤ saldo 595`
- **OK** · N17 Questões antigas sem finalidade não viram fixação nem reforço (contadas à parte)
    - observado: `{"q":0,"ind":2}`
- **OK** · N20 Grupo de revisão muda de composição (2º trecho entra): cada revisão individual é contada uma única vez na semana
    - observado: `chaves 4 (únicas 4) · revisões pendentes na semana 4`
- **OK** · N20 O 2º trecho acrescenta no máximo o tempo de um trecho (o 1º não é contado de novo)
    - observado: `1 trecho: 50 min (30,0,0,20,0,0,0) · 2 trechos: 80 min (45,0,0,20,15,0,0)`

### Onde está cada uma das 24 verificações obrigatórias

| Exigência | Onde |
|---|---|
| 1 · 20 min/dia | N01 |
| 2 · dia de 10 min | N02 |
| 3 · extra independente da missão | N03 (app) |
| 4 · redução durante a missão | N04 (app) |
| 5 · orçamento semanal após mudança | N05 (núcleo e app) |
| 6 · dificuldade persistente | N06, T39 |
| 7 · uma questão errada | N07 |
| 8 · matéria nunca estudada | N08 (núcleo e app) |
| 9 · fora do ciclo por escolha | N09 (app) |
| 10 · fixações antigas | N10 |
| 11 · lei pendente | N11 |
| 12 · projeção = missão | N12 (núcleo e app) |
| 13 · ritmo de questões | N13 |
| 14 · ritmo de lei | N14 |
| 15 · aula parcial com alto desempenho | N15 |
| 16 · 79,5% não é 80% | N16 |
| 17 · questões repetidas ou sem escopo | N17 (núcleo e app) |
| 18 · diagnóstico depois da teoria | N18 |
| 19 · revisões acumuladas em dias curtos | N19 |
| 20 · grupo de revisão muda de composição | N20 (app) |
| 21 · simulado incompatível várias vezes | N21, N21b |
| 22 · TAF com orçamento próprio | N22 |
| 23 · simulação integrada de 30 dias | `sim3int.js` (seção 5) |
| 24 · suítes detectam falha | N24 + `codigo-saida.sh` |

## 5. Simulação integrada de 30 dias (app real)

Quem planeja, monta a missão, decide o bloco e gera as revisões é o próprio app. O aluno simulado só faz o que se faz na tela: abre o app no dia (relógio do navegador avançado), segue a missão (Iniciar → Concluir etapa → preenche páginas, questões, minutos ou dispositivos → Salvar), faz as revisões pela janela de revisão, encerra o bloco e, em dias marcados, registra estudo extra, corrige ou exclui um registro. Roteiro: começa do zero com 3 h nos dias úteis; na quarta da 2ª semana muda para 2 h/dia com limite de 12 h; a 3ª semana tem dias de 10, 15 e 20 min; depois volta a 2 h. Ritmo de leitura progressivo; Constitucional com dificuldade persistente (45%), Português melhorando (55% → 85%), Penal piorando (82% → 52%). Cenário `det` é determinístico; `s1` e `s2` usam semente (variam ritmo, acertos, faltas e dias parciais).

### Cenário det (faltas nos dias 4, 5, 24; dias parciais 9, 26)

**Tempo (min)**

| disponível | usado | teoria | questões | lei | revisão | reforço |
|---|---|---|---|---|---|---|
| 3150 | 2331 | 1563 | 78 | 0 | 690 | 0 |

**Progresso comprovado:** 687 páginas com sessão registrada, 12 aulas com estudo, 7 com teoria concluída, 4 fixações pendentes.

**Horas por matéria (% do ciclo / % do tempo de bloco realizado / % incluindo revisões):** Língua Portuguesa 20/22.5/23.8 · Direito Constitucional 15/22.5/20.8 · Direito Penal 15/16.4/15.7 · Direito Administrativo 15/11.3/10.3 · Direito Processual Penal 15/11.4/11.1 · Direito Penal Militar 10/7.5/8.6 · Direito Processual Penal Militar 10/8.4/9.7

**Revisões (reconciliação):** geradas 100 = feitas 61 (das quais 17 com atraso) + vencidas pendentes 1 + futuras 38 + suspensas 0.

**Dia a dia**

| dia | disponível | planejado | usado | o que o app planejou | observação |
|---|---|---|---|---|---|
| 2027-01-04 | 180 | 180 | 180 | bl:Portuguesa:120 bl:Constitucional:60 |  |
| 2027-01-05 | 180 | 180 | 180 | bl:Constitucional:120 bl:Penal:60 |  |
| 2027-01-06 | 180 | 180 | 180 | bl:Penal:120 bl:Portuguesa:60 |  |
| 2027-01-07 | 180 | 180 | 0 | rev:50 bl:Portuguesa:84 bl:Administrativo:46 | falta déficit: rev:30 |
| 2027-01-08 | 180 | 180 | 0 | rev:50 bl:Portuguesa:84 bl:Administrativo:46 | falta déficit: rev:30 |
| 2027-01-09 | 240 | 240 | 180 | red:60 rev:70 bl:Portuguesa:84 bl:Administrativo:26 | déficit: rev:40, red:60 |
| 2027-01-10 | 0 | 0 | 0 |  | déficit: red:60:inc, rev:28 |
| 2027-01-11 | 180 | 180 | 180 | rev:35 bl:Administrativo:145 |  |
| 2027-01-12 | 180 | 180 | 90 | rev:70 bl:Administrativo:10 bl:Penal:100 | dia parcial |
| 2027-01-13 | 100 | 100 | 100 | rev:20 bl:Penal:80 | déficit: rev:21 |
| 2027-01-14 | 100 | 100 | 140 | rev:18 bl:Penal:82 | extra 40 min déficit: rev:26 |
| 2027-01-15 | 100 | 100 | 100 | rev:29 bl:Penal:10 bl:Militar:61 | déficit: rev:41 |
| 2027-01-16 | 150 | 90 | 99 | rev:35 bl:Militar:55 | 2027-01-15 Direito Penal Militar: minutos 61 → 71 déficit: rev:56 |
| 2027-01-17 | 50 | 0 | 0 |  | déficit: rev:22 |
| 2027-01-18 | 10 | 10 | 10 | bl:Militar:10 | déficit: rev:78 |
| 2027-01-19 | 15 | 15 | 15 | rev:15 | déficit: rev:78 |
| 2027-01-20 | 20 | 20 | 20 | rev:10 bl:Militar:10c | déficit: rev:58 |
| 2027-01-21 | 10 | 10 | 10 | bl:Militar:10c | déficit: rev:39 |
| 2027-01-22 | 15 | 15 | 15 | rev:5 bl:Militar:10c | déficit: rev:39 |
| 2027-01-23 | 60 | 60 | 0 | red:60 | déficit: rev:20, red:60 |
| 2027-01-24 | 0 | 0 | 0 |  | déficit: rev:20, red:60 |
| 2027-01-25 | 120 | 120 | 120 | rev:20 bl:Militar:100 |  |
| 2027-01-26 | 120 | 120 | 120 | rev:31 bl:Militar:15 bl:Portuguesa:74 |  |
| 2027-01-27 | 120 | 120 | 0 | rev:45 bl:Portuguesa:46 bl:Constitucional:29 | falta déficit: rev:30 |
| 2027-01-28 | 120 | 120 | 120 | rev:45 bl:Portuguesa:46 bl:Constitucional:29 | déficit: rev:30 |
| 2027-01-29 | 120 | 120 | 60 | rev:45 bl:Constitucional:75 | dia parcial déficit: rev:10 |
| 2027-01-30 | 180 | 177 | 163 | rev:33 bl:Constitucional:144 |  |
| 2027-01-31 | 0 | 0 | 0 |  | déficit: rev:30 |
| 2027-02-01 | 120 | 120 | 120 | rev:41 bl:Constitucional:14 bl:Penal:65 |  |
| 2027-02-02 | 120 | 120 | 119 | rev:45 bl:Penal:75 |  |

**Falhas encontradas:** nenhuma

### Cenário s1 (faltas nos dias 8; dias parciais 3, 7, 14, 18, 19, 26, 28)

**Tempo (min)**

| disponível | usado | teoria | questões | lei | revisão | reforço |
|---|---|---|---|---|---|---|
| 3150 | 2612 | 1824 | 108 | 0 | 680 | 0 |

**Progresso comprovado:** 791 páginas com sessão registrada, 12 aulas com estudo, 5 com teoria concluída, 2 fixações pendentes.

**Horas por matéria (% do ciclo / % do tempo de bloco realizado / % incluindo revisões):** Língua Portuguesa 20/25.1/26 · Direito Constitucional 15/19/18.3 · Direito Penal 15/19.6/18.6 · Direito Administrativo 15/14.6/13.8 · Direito Processual Penal 15/9.5/9 · Direito Penal Militar 10/5.4/6.7 · Direito Processual Penal Militar 10/6.8/7.7

**Revisões (reconciliação):** geradas 105 = feitas 60 (das quais 15 com atraso) + vencidas pendentes 0 + futuras 45 + suspensas 0.

**Dia a dia**

| dia | disponível | planejado | usado | o que o app planejou | observação |
|---|---|---|---|---|---|
| 2027-01-04 | 180 | 180 | 180 | bl:Portuguesa:120 bl:Constitucional:60 |  |
| 2027-01-05 | 180 | 180 | 180 | bl:Constitucional:120 bl:Penal:60 |  |
| 2027-01-06 | 180 | 180 | 90 | bl:Penal:120 bl:Portuguesa:60 | dia parcial |
| 2027-01-07 | 180 | 180 | 180 | rev:59 bl:Penal:43 bl:Portuguesa:78 | déficit: rev:28 |
| 2027-01-08 | 180 | 180 | 180 | rev:24 bl:Portuguesa:42 bl:Administrativo:114 | déficit: rev:13 |
| 2027-01-09 | 240 | 240 | 180 | red:60 rev:62 bl:Administrativo:66 bl:Penal:52 | déficit: red:60 |
| 2027-01-10 | 0 | 0 | 0 |  | dia parcial déficit: red:60:inc, rev:24 |
| 2027-01-11 | 180 | 176 | 0 | rev:48 bl:Penal:128 | falta |
| 2027-01-12 | 180 | 180 | 180 | rev:70 bl:Penal:110 |  |
| 2027-01-13 | 100 | 100 | 100 | rev:21 bl:Penal:18 bl:Militar:61 | déficit: rev:1 |
| 2027-01-14 | 100 | 99 | 136 | rev:40 bl:Militar:59 | extra 40 min déficit: rev:1 |
| 2027-01-15 | 100 | 100 | 98 | rev:40 bl:Militar:60 |  |
| 2027-01-16 | 150 | 150 | 70 | rev:22 bl:Militar:60 bl:Portuguesa:68 | 2027-01-15 Direito Processual Penal Militar: minutos 60 → 70 |
| 2027-01-17 | 50 | 50 | 24 | rev:14 bl:Militar:10 bl:Portuguesa:26 | dia parcial |
| 2027-01-18 | 10 | 10 | 10 | bl:Portuguesa:10c | déficit: rev:59 |
| 2027-01-19 | 15 | 15 | 15 | rev:15 | déficit: rev:59 |
| 2027-01-20 | 20 | 20 | 15 | rev:10 bl:Portuguesa:10c | déficit: rev:64 |
| 2027-01-21 | 10 | 10 | 5 | rev:10 | dia parcial déficit: rev:68 |
| 2027-01-22 | 15 | 15 | 5 | rev:5 bl:Portuguesa:10c | dia parcial déficit: rev:51 |
| 2027-01-23 | 60 | 60 | 0 | red:60 | déficit: rev:36, red:60 |
| 2027-01-24 | 0 | 0 | 0 |  | déficit: rev:36, red:60 |
| 2027-01-25 | 120 | 120 | 120 | rev:45 bl:Portuguesa:75 | déficit: rev:10 |
| 2027-01-26 | 120 | 120 | 119 | rev:21 bl:Portuguesa:30 bl:Constitucional:69 |  |
| 2027-01-27 | 120 | 120 | 120 | rev:25 bl:Constitucional:95 | déficit: rev:20 |
| 2027-01-28 | 120 | 120 | 115 | rev:22 bl:Constitucional:27 bl:Penal:71 |  |
| 2027-01-29 | 120 | 120 | 60 | rev:45 bl:Penal:75 | dia parcial |
| 2027-01-30 | 180 | 180 | 180 | rev:10 bl:Penal:109 bl:Portuguesa:61 |  |
| 2027-01-31 | 0 | 0 | 0 |  | dia parcial déficit: rev:61 |
| 2027-02-01 | 120 | 120 | 120 | rev:45 bl:Portuguesa:54 bl:Administrativo:21c | déficit: rev:38 |
| 2027-02-02 | 120 | 120 | 120 | rev:45 bl:Administrativo:75 | déficit: rev:26 |

**Falhas encontradas:** nenhuma

### Cenário s2 (faltas nos dias 15, 29; dias parciais 1, 6, 14, 25)

**Tempo (min)**

| disponível | usado | teoria | questões | lei | revisão | reforço |
|---|---|---|---|---|---|---|
| 3150 | 2513 | 1796 | 113 | 0 | 604 | 0 |

**Progresso comprovado:** 760 páginas com sessão registrada, 11 aulas com estudo, 4 com teoria concluída, 2 fixações pendentes.

**Horas por matéria (% do ciclo / % do tempo de bloco realizado / % incluindo revisões):** Língua Portuguesa 20/28.6/28.4 · Direito Constitucional 15/19.8/19.1 · Direito Penal 15/19.8/20.3 · Direito Administrativo 15/9.6/8.8 · Direito Processual Penal 15/9.6/9.3 · Direito Penal Militar 10/6.2/7.6 · Direito Processual Penal Militar 10/6.4/6.6

**Revisões (reconciliação):** geradas 95 = feitas 51 (das quais 14 com atraso) + vencidas pendentes 2 + futuras 42 + suspensas 0.

**Dia a dia**

| dia | disponível | planejado | usado | o que o app planejou | observação |
|---|---|---|---|---|---|
| 2027-01-04 | 180 | 180 | 90 | bl:Portuguesa:120 bl:Constitucional:60 | dia parcial |
| 2027-01-05 | 180 | 180 | 180 | rev:19 bl:Portuguesa:120 bl:Constitucional:41 |  |
| 2027-01-06 | 180 | 172 | 172 | rev:33 bl:Constitucional:139 | déficit: rev:33 |
| 2027-01-07 | 180 | 180 | 180 | rev:20 bl:Penal:160 | déficit: rev:10 |
| 2027-01-08 | 180 | 176 | 174 | rev:36 bl:Penal:20 bl:Portuguesa:120 |  |
| 2027-01-09 | 240 | 240 | 120 | red:60 rev:42 bl:Administrativo:138 | dia parcial déficit: rev:23, red:60 |
| 2027-01-10 | 0 | 0 | 0 |  | déficit: red:60:inc, rev:16 |
| 2027-01-11 | 180 | 180 | 180 | rev:16 bl:Administrativo:102 bl:Penal:62 |  |
| 2027-01-12 | 180 | 180 | 178 | rev:70 bl:Penal:110 |  |
| 2027-01-13 | 100 | 100 | 100 | rev:19 bl:Penal:23 bl:Militar:58 | déficit: rev:54 |
| 2027-01-14 | 100 | 100 | 140 | rev:40 bl:Militar:60 | extra 40 min déficit: rev:54 |
| 2027-01-15 | 100 | 100 | 100 | rev:35 bl:Militar:10 bl:Militar:55 | déficit: rev:69 |
| 2027-01-16 | 150 | 0 | 0 |  | 2027-01-15 Direito Processual Penal Militar: minutos 55 → 65 déficit: rev:56 |
| 2027-01-17 | 50 | 0 | 0 |  | dia parcial déficit: rev:56 |
| 2027-01-18 | 10 | 10 | 0 | bl:Militar:10c | falta déficit: rev:92 |
| 2027-01-19 | 15 | 15 | 15 | rev:5 bl:Militar:10c | déficit: rev:92 |
| 2027-01-20 | 20 | 20 | 20 | rev:10 bl:Militar:10c | déficit: rev:53 |
| 2027-01-21 | 10 | 10 | 10 | rev:10 | déficit: rev:36 |
| 2027-01-22 | 15 | 15 | 15 | rev:5 bl:Militar:10c | déficit: rev:8 |
| 2027-01-23 | 60 | 60 | 0 | red:60 | déficit: rev:10, red:60 |
| 2027-01-24 | 0 | 0 | 0 |  | déficit: rev:10, red:60 |
| 2027-01-25 | 120 | 120 | 120 | rev:10 bl:Militar:35 bl:Portuguesa:75 |  |
| 2027-01-26 | 120 | 120 | 120 | rev:32 bl:Portuguesa:45 bl:Constitucional:43 |  |
| 2027-01-27 | 120 | 120 | 120 | rev:21 bl:Constitucional:99 | déficit: rev:21 |
| 2027-01-28 | 120 | 120 | 60 | rev:25 bl:Constitucional:48 bl:Penal:47 | dia parcial déficit: rev:10 |
| 2027-01-29 | 120 | 120 | 109 | rev:20 bl:Constitucional:13 bl:Penal:87 |  |
| 2027-01-30 | 180 | 180 | 180 | rev:55 bl:Penal:114 bl:Portuguesa:11c | déficit: rev:10 |
| 2027-01-31 | 0 | 0 | 0 |  | déficit: rev:64 |
| 2027-02-01 | 120 | 120 | 0 | rev:45 bl:Portuguesa:75 | falta déficit: rev:11 |
| 2027-02-02 | 120 | 120 | 120 | rev:45 bl:Portuguesa:75 | déficit: rev:15 |

**Falhas encontradas:** nenhuma

## 6. Simulação básica de 30 dias (modelo simplificado, mantida)

Revisões: {"geradas": 51, "feitas": 27, "vencidasPendentes": 0, "futuras": 24} · minutos por matéria: {"A": 890, "B": 640, "C": 420, "D": 840, "E": 400}
