# Etapa 4 · Regras e critérios de aceitação (definidos antes da implementação)

## Auditoria da versão publicada (935b655) — achados
1. Intervalos fixos R1/R2/R3 = 1/7/30 dias da data do trecho e manutenção +45: não respondem ao desempenho (contradiz §6).
2. Conclusão da revisão só exige questões>0 ou a caixa "recuperação ativa"; nenhum registro de retenção (§5.1, §5.3).
3. Escopo de tempo calculado a partir do texto do escopo (pgsEsc3): frágil (§13).
4. Revisão parcial só por revisão inteira (o resto da página não fica pendente com identidade).
5. Lei seca: só leitura inicial; dispositivos lidos nunca entram em revisão (§9).
6. Caderno de erros: 3 cliques "Acertei" no mesmo dia arquivam a entrada; o erro não guarda aula nem sessão (§10).
7. Cartão "Como revisar" com protocolo fixo R1/R2/R3/R4 (§14).
8. Fixação feita perto do vencimento não conta como contato com o trecho (revisão duplicada, §8).
9. Ordem das revisões só por data de vencimento, sem dificuldade (§11).
10. Sem duplicação de tempo no agrupamento (ok), sem conclusão de revisão futura fora da tolerância (ok), apagar sessão
    devolve a revisão para pendente (ok), dependência de nomes PMDF no núcleo: nenhuma (ok).

## Unidade de revisão
- Trecho adquirido (páginas novas de um dia ou primeiro contato com material sem páginas): id = 1ª sessão do dia.
- Dispositivo de lei confirmado lido (id do catálogo, ex. cpm:12): unidade global "L:cpm:12", ligada à aula da 1ª leitura.
- Entrada do caderno de erros: unidade própria, com recuperação espaçada.
- Revisão parcial de páginas divide a unidade: a parte revisada segue o calendário novo; o resto (id "<id>~<data>")
  mantém a data original e continua pendente.

## Avaliação de cada contato (separada do intervalo)
- Questões ≥ 10 com acertos: objetiva. <60 crítico, 60–<80 em desenvolvimento, ≥80 bom.
- 1–9 questões com acertos: sinal preliminar. Autoavaliação: Tive dificuldade / Recordei parcialmente / Recordei bem (percepção).
- Preliminar + percepção: se discordam em dois níveis → contraditória; senão vale a menor.
- Objetiva boa + "Tive dificuldade" → contraditória. Sem questões válidas e sem autoavaliação → não verificada.
- Classes: B objetiva boa · M objetiva média · D objetiva baixa · b favorável não objetiva · m intermediária não objetiva ·
  P dificuldade (percepção ou combinada) · d preliminar baixa sem percepção · X contraditória · N não verificada.

## Intervalo seguinte (escada 1, 3, 7, 14, 30, 45, 60 dias; sempre contado do contato real)
- B: menor que 7 → 7; senão um degrau acima (máx. 60 = manutenção).
- b: se o contato anterior também foi favorável → um degrau acima, no máximo 30; senão 1 → 3 e mantém os demais.
- M ou m: entre 3 e 7 (abaixo de 3 sobe para 3; acima de 7 cai para 7).
- D ou P: até 3 dias → 1; acima → 3. D depois de histórico favorável ou intervalo ≥14 = queda recente (sinal de reforço).
- d (1–9 questões, mal, sem percepção): um degrau abaixo (uma questão errada não derruba o ciclo).
- X: não cresce (no máximo 7). N: mantém o intervalo.
- Um contato muda no máximo um degrau para cima. Atraso não promove nem rebaixa. Contato duplicado no mesmo dia não conta.
- Migração: unidades só com revisões antigas mantêm o calendário antigo (1/7/30 e +45) até o 1º contato novo.
- Fixação ou reforço com ≥10 questões com acertos, em dia posterior ao trecho e já dentro da tolerância do vencimento,
  conta como contato do trecho (relação rastreável pela sessão). Fixação logo após a leitura não conta.

## Agrupamento, prioridade e orçamento
- Grupo por aula: tudo o que venceu + o que vence dentro da tolerância do intervalo (≤1:0, ≤3:1, ≤7:2, ≤14:3, ≤30:7, >30:10 dias).
- Tempo do grupo: páginas da união × ritmo (próprio com ≥5 revisões com páginas; senão 0,5 min/p.) + sintético 10 min +
  lei (palavras/ritmo×0,5 ou 1 min/dispositivo) + 2 min por erro do caderno; entre 10 e 45 min.
- Prioridade: atraso (até 14) + 10 se atraso >14 (anti-abandono) + 6 dificuldade recente + 4 queda + 3 intermediário + 2 erros vencidos.
  Empate: vencimento, ordem da aula, id. Motivo curto exibido.
- Orçamento: o da etapa 3 (até 40% do dia, exceções, saldo semanal, carry com déficit rastreável).

## Caderno de erros
- Recuperação em dias distintos e intervalos crescentes: 1 → 7 → 30 dias (tolerância 0, 2, 10 dias). 3 recuperações válidas arquivam.
- "Acertei" antes da hora fica no histórico e não conta. "Errei de novo" zera a contagem e antecipa para o dia seguinte;
  em entrada arquivada, reativa. Entradas antigas mantêm a contagem e partem da data de registro (sem inventar datas).

## Critérios de aceitação: matriz §16 (A–E), simulação §17, fluxos §18, regressão §19 — ver suítes.
