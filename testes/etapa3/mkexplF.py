#!/usr/bin/env python3
# Gera testes-explicados.md (correções finais) a partir dos resultados reais.
import json, re, sys
OUT = sys.argv[1]
P = json.load(open('/tmp/e21/suite3p.result.json'))
B = json.load(open('/tmp/e21/suite3.result.json'))
V = json.load(open('/tmp/e21/val3.json'))
S = json.load(open('/tmp/e21/sim90.json'))
outs = {k: open(f'/tmp/e21/{k}').read() for k in ['suite21.v2.out','suite2.v2.out','suite1b.v2.out','rules.v2.out']}
def tot(t):
    m = re.findall(r'TOTAL (\d+) verifica\S+ · (\d+) OK · (\d+) falha', t)
    if m: return m[-1]
    m = re.findall(r'(\d+)/(\d+) (?:verifica\S+|regras) OK', t)
    if m: a,b=m[-1]; return (b,a,str(int(b)-int(a)))
    return ('?','?','?')
L=[];w=L.append
fp=sum(not r['ok'] for r in P); fb=sum(not r['ok'] for r in B)
w('# FALCO etapa 3 (correções finais): o que cada teste verifica\n')
w('Gerado a partir dos resultados reais. Cada linha é uma verificação, com a condição inicial e o comportamento esperado no nome e o valor observado logo abaixo. Dados 100% fictícios (núcleo puro em Node e app de teste no emulador do Firebase).\n')
w('## Resumo\n\n| Suíte | Verificações | Resultado |\n|---|---|---|')
w(f'| Núcleo do motor (`suite3p.js`) | {len(P)} (antes: 104) | {len(P)-fp} OK, {fp} falhas |')
w(f'| App no navegador, etapa 3 (`suite3.js`) | {len(B)} | {len(B)-fb} OK, {fb} falhas |')
for k,n in [('suite21.v2.out','Etapa 2.1 (`suite21.js`)'),('suite2.v2.out','Etapa 2 (`suite2.js`)'),('suite1b.v2.out','Etapa 1b (`suite1b.js`)'),('rules.v2.out','Regras do Firebase (`rules.test.mjs`)')]:
    t=tot(outs[k]); w(f'| {n} | {t[0]} | {t[1]} OK, {t[2]} falhas |')
nv=len(V['ok'])+len(V['falhas'])
w(f"| Validação integrada pela tela, 21 dias (`val3.js`) | {nv} | {len(V['ok'])} OK, {len(V['falhas'])} falhas |")
w(f"| Simulação de 90 dias do ciclo (`sim90.js`) | 15 | ver seção 4 |\n")
w('## 1. Testes novos das correções finais (F01 a F23)\n')
for r in P:
    if not r['n'].startswith('F'): continue
    w(f"- **{'OK' if r['ok'] else 'FALHA'}** · {r['n']}")
    if r.get('det'): w(f"    - observado: `{r['det'][:300].replace('`','´')}`")
w('\n## 2. Mudanças de expectativa em testes antigos (justificadas)\n')
w('- **T17**: os dados do teste passaram a marcar as questões feitas com a teoria já concluída (`tcAt`). Motivo: a auditoria final pediu que cobertura não seja domínio. O escopo integral agora vem de questões feitas depois da teoria concluída, e não da fração lida (o antigo `consCob 0,9`). A intenção do teste continua a mesma.')
w('- **N10, 3ª verificação**: antes, “pendência recente não passa na frente da teoria”; agora, “a fixação de uma aula já concluída vem antes de começar a aula nova, usando no máximo 50% do bloco, e a teoria continua no mesmo bloco”. Motivo: a auditoria final pediu que a fixação não fique adiada sem limite. A validação integrada mostrou o caso: a aula terminava no fim de um bloco e a fixação esperava 7 dias enquanto a aula seguinte era lida. Quando a aula seguinte já está em andamento, a continuidade da leitura segue primeiro (F23).')
w('- Nenhuma outra expectativa foi alterada. As suítes do navegador e das etapas anteriores passaram sem mudança.\n')
w('## 3. Testes anteriores do núcleo (mesma intenção)\n')
for r in P:
    if r['n'].startswith('F'): continue
    w(f"- **{'OK' if r['ok'] else 'FALHA'}** · {r['n']}")
w('\n## 4. Simulação de 90 dias do ciclo (núcleo)\n')
w('Ciclo Fase 1 (20 h): Português 2 h + 2 h, Constitucional, Penal, Administrativo e Processual Penal 3 h, Penal Militar e Processual Penal Militar 2 h. O plano é refeito todo dia a partir do estado real, como no app. Nenhum peso oficial foi usado (pesos ficam para a etapa 5).\n')
for r in S:
    w(f"### {r['nome']}\n")
    w('| Matéria | % no ciclo | % realizado em 90 dias | Maior intervalo sem contato (dias) |\n|---|---|---|---|')
    for m,x in r['dist'].items(): w(f"| {m} | {x['ciclo']} | {x['real']} | {r['maxGap'][m]} |")
    w(f"\nVoltas completas: {r['voltas']}. Total do ciclo por semana: {sorted(set(r['cicloTot']))} min. Planejado {r['totPlan']} min de {r['totCap']} disponíveis. Desvio máximo da distribuição ao fim de cada volta completa: {', '.join(str(x['desvio']) for x in r['voltaSnap']) or 'nenhuma volta'} pontos. Fator de Constitucional por semana: {' '.join(str(a['Direito Constitucional']) for a in r['aj'])}.\n")
w('**Por que Português apareceu com 28,6% na simulação anterior:** a janela de 30 dias terminou no meio de uma volta, logo depois dos dois blocos de Português. Ao fim de cada volta completa, o desvio fica abaixo de 2 pontos. No cenário C (dias de 30 min), a volta leva cerca de 50 dias. Por isso o acumulado do dia 90 inclui uma volta incompleta, mas ao fim da volta completa o desvio é 0.\n')
w('## 5. Validação integrada pela tela (21 dias, app real no emulador)\n')
w('O aluno simulado usa os mesmos botões do aluno: Lançar sessão, Corrigir, Apagar, cartões do plano (redação, simulado, TAF), janela de revisão e missão. Depois de cada operação, o resultado é conferido no banco do emulador. O saldo do dia é conferido depois de cada atividade.\n')
for x in V['ok']: w(f'- **OK** · {x[:320]}')
for x in V['falhas']: w(f'- **FALHA** · {x[:320]}')
w(f"\nTempo (min): {json.dumps(V['tempo'], ensure_ascii=False)}. Sessões por tipo (min): {json.dumps(V['porTipo'], ensure_ascii=False)}. Revisões por identificador: {json.dumps(V['revisoes'], ensure_ascii=False)}. Etapas exercitadas pela missão: {', '.join(V['etapas'])}.\n")
w('| Dia | Itens do plano | Etapas feitas | Saldo após cada atividade (saldo/disponível restante) |\n|---|---|---|---|')
for d in V['dias']: w(f"| {d['dt']} | {' '.join(d.get('itens',[]))} | {' '.join(d.get('et',[]))[:200]} | {' '.join(x.split(':')[-1] for x in d.get('saldo',[]))} |")
open(OUT,'w').write('\n'.join(L)); print('ok', OUT, len(L))
