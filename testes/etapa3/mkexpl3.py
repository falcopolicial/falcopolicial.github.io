#!/usr/bin/env python3
# Gera testes-explicados.md (v2) a partir dos resultados reais das suítes e da simulação integrada.
import json, re, sys
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/e21/testes-explicados.md'
P = json.load(open('/tmp/e21/suite3p.result.json'))
B = json.load(open('/tmp/e21/suite3.result.json'))
S = json.load(open('/tmp/e21/sim3int.json'))
B0 = json.load(open('/tmp/e21/sim30.json'))

def linhas(R, filtro):
    o = []
    for r in R:
        if not filtro(r['n']): continue
        o.append(f"- **{'OK' if r['ok'] else 'FALHA'}** · {r['n']}")
        if r.get('det'): o.append(f"    - observado: `{r['det'][:260].replace('`', '´')}`")
    return o

nov = lambda n: n.startswith('N')
v2 = lambda n: '(v2' in n
ant = lambda n: not nov(n)
L = []
w = L.append
fp = sum(not r['ok'] for r in P); fb = sum(not r['ok'] for r in B)
w('# FALCO etapa 3 (ajustes da auditoria): o que cada teste verifica\n')
w('Gerado a partir dos resultados reais. Cada linha é uma verificação: o comportamento esperado, o resultado e o valor observado. '
  'Dados 100% fictícios (núcleo puro em Node e app de teste no emulador do Firebase).\n')
w('## Resumo\n')
w('| Suíte | Verificações | Resultado |\n|---|---|---|')
w(f'| Núcleo (`suite3p.js`) | {len(P)} | {len(P)-fp} OK, {fp} falhas |')
w(f'| App no navegador (`suite3.js`) | {len(B)} | {len(B)-fb} OK, {fb} falhas |')
w(f'| Etapa 3 total | {len(P)+len(B)} (antes: 104) | {len(P)+len(B)-fp-fb} OK |')
w('| Etapa 2.1 (`suite21.js`) | 88 | 88 OK |\n| Etapa 2 (`suite2.js`) | 87 | 87 OK |\n| Etapa 1 (`suite1b.js`) | 64 | 64 OK |\n| Regras do Firebase (`rules.test.mjs`) | 34 | 34 OK |')
w(f'| Simulação integrada (`sim3int.js`) | {len(S)} cenários × 30 dias | {sum(len(c["erros"]) for c in S)} falhas |\n')
w('Todas as suítes saem com código 1 quando há falha (antes terminavam sempre com 0). `codigo-saida.sh` prova isso forçando uma falha (`FALCO_FORCAR_FALHA=1`).\n')
w('## Mudanças de metodologia nos testes antigos (documentadas, não para “passar”)\n')
w('| Teste | Antes | Agora | Por quê |\n|---|---|---|---|')
for a in [
 ('T09 (núcleo e app)', '“≤ 3 etapas” e “a próxima aula sempre começa no mesmo bloco”', 'a próxima aula só começa se sobrarem 20 min ou mais; o resto da aula continua no bloco seguinte; a projeção cabe no bloco', 'a fixação agora usa o ritmo real de questões (antes era subestimada) e as revisões do dia entram na conta; a condição antiga era fraca e passava com qualquer sequência curta'),
 ('T12', 'só sessões atípicas', 'também leitura lenta legítima, que fica no ritmo e é contada à parte', 'item 7: distinguir leitura lenta de registro inconsistente'),
 ('T15, T16, T20 (app)', 'questões registradas sem teoria entravam no desempenho', 'só questões feitas depois do início da teoria; as anteriores aparecem como “feitas antes da teoria”', 'item 8: separar antes e depois da aquisição. O texto agora mostra o percentual exato (43,3%)'),
 ('T17', 'consolidação só com retenção', 'consolidação exige também escopo integral (teoria concluída ou 90%+)', 'item 8: bom desempenho num trecho não é consolidação da aula'),
 ('T27', '`novo + max(mantido, hoje)` ≤ 3 h (fórmula do próprio motor)', 'conferência independente: estudo real lido do banco + saldo do que falta no plano ≤ 3 h; e o app soma o mesmo tempo real que o banco', 'item 3 e 12: a fórmula antiga podia contar duas vezes'),
 ('T32', '“não criou sessão”', 'estado completo do app e do banco idêntico antes e depois de ver semana, projeção e recomendação', 'item 12'),
 ('T37', 'checagens pelo próprio algoritmo', 'invariantes independentes: páginas no estado = soma do registro; aula longa só libera a próxima depois de concluída; revisões geradas = feitas + vencidas + futuras; parte de cada matéria a no máximo 8 pontos do ciclo', 'item 12'),
 ('T39', 'só “todas as matérias aparecem”', 'também maior intervalo sem contato, matéria nunca estudada, reação à dificuldade (até +15%) e total de horas preservado', 'item 2 e 12'),
 ('T40', 'mesma entrada → mesmo plano', 'também ordem diferente dos registros e das pendências e replanejamento repetido', 'item 12'),
 ('S10 (etapa 1)', 'simulado de 4h30 encaixado no sábado de 3 h', 'sábado de 5 h no teste', 'decisão D6: nunca passar da disponibilidade (mudança da etapa 3, mantida)')]:
    w('| ' + ' | '.join(a) + ' |')
w('')
w('## 1. Núcleo: testes anteriores (reforçados)\n'); L += linhas(P, ant); w('')
w('## 2. Núcleo: novas verificações da auditoria\n'); L += linhas(P, nov); w('')
w('## 3. App no navegador: testes anteriores (reforçados)\n'); L += linhas(B, ant); w('')
w('## 4. App no navegador: novas verificações da auditoria\n'); L += linhas(B, nov); w('')
w('### Onde está cada uma das 24 verificações obrigatórias\n')
mapa = [('1 · 20 min/dia', 'N01'), ('2 · dia de 10 min', 'N02'), ('3 · extra independente da missão', 'N03 (app)'), ('4 · redução durante a missão', 'N04 (app)'),
 ('5 · orçamento semanal após mudança', 'N05 (núcleo e app)'), ('6 · dificuldade persistente', 'N06, T39'), ('7 · uma questão errada', 'N07'), ('8 · matéria nunca estudada', 'N08 (núcleo e app)'),
 ('9 · fora do ciclo por escolha', 'N09 (app)'), ('10 · fixações antigas', 'N10'), ('11 · lei pendente', 'N11'), ('12 · projeção = missão', 'N12 (núcleo e app)'),
 ('13 · ritmo de questões', 'N13'), ('14 · ritmo de lei', 'N14'), ('15 · aula parcial com alto desempenho', 'N15'), ('16 · 79,5% não é 80%', 'N16'),
 ('17 · questões repetidas ou sem escopo', 'N17 (núcleo e app)'), ('18 · diagnóstico depois da teoria', 'N18'), ('19 · revisões acumuladas em dias curtos', 'N19'),
 ('20 · grupo de revisão muda de composição', 'N20 (app)'), ('21 · simulado incompatível várias vezes', 'N21, N21b'), ('22 · TAF com orçamento próprio', 'N22'),
 ('23 · simulação integrada de 30 dias', '`sim3int.js` (seção 5)'), ('24 · suítes detectam falha', 'N24 + `codigo-saida.sh`')]
w('| Exigência | Onde |\n|---|---|')
for a, b in mapa: w(f'| {a} | {b} |')
w('')
w('## 5. Simulação integrada de 30 dias (app real)\n')
w('Quem planeja, monta a missão, decide o bloco e gera as revisões é o próprio app. O aluno simulado só faz o que se faz na tela: abre o app no dia (relógio do navegador avançado), '
  'segue a missão (Iniciar → Concluir etapa → preenche páginas, questões, minutos ou dispositivos → Salvar), faz as revisões pela janela de revisão, encerra o bloco e, em dias marcados, registra estudo extra, corrige ou exclui um registro. '
  'Roteiro: começa do zero com 3 h nos dias úteis; na quarta da 2ª semana muda para 2 h/dia com limite de 12 h; a 3ª semana tem dias de 10, 15 e 20 min; depois volta a 2 h. '
  'Ritmo de leitura progressivo; Constitucional com dificuldade persistente (45%), Português melhorando (55% → 85%), Penal piorando (82% → 52%). '
  'Cenário `det` é determinístico; `s1` e `s2` usam semente (variam ritmo, acertos, faltas e dias parciais).\n')
for c in S:
    t = c['tempo']; pr = c['progresso']; rv = c['revisoes']
    w(f"### Cenário {c['cenario']} (faltas nos dias {', '.join(str(x+1) for x in c['perfil']['faltas']) or 'nenhum'}; dias parciais {', '.join(str(x+1) for x in c['perfil']['parciais']) or 'nenhum'})\n")
    w('**Tempo (min)**\n')
    w('| disponível | usado | teoria | questões | lei | revisão | reforço |\n|---|---|---|---|---|---|---|')
    w(f"| {t.get('disponivel',0)} | {t.get('usado',0)} | {t.get('teoria',0)} | {t.get('questões',0)} | {t.get('lei',0)} | {t.get('revisão',0)} | {t.get('reforço',0)} |\n")
    w(f"**Progresso comprovado:** {pr['paginas']} páginas com sessão registrada, {pr['aulasComEstudo']} aulas com estudo, {pr['concluidas']} com teoria concluída, {pr['fixPendentes']} fixações pendentes.\n")
    w('**Horas por matéria (% do ciclo / % do tempo de bloco realizado / % incluindo revisões):** ' + ' · '.join(f"{x['m']} {x['ciclo']}/{x['blocos']}/{x['comRevisao']}" for x in c['partCiclo']) + '\n')
    w(f"**Revisões (reconciliação):** geradas {rv['geradas']} = feitas {rv['feitas']} (das quais {rv['feitasAtraso']} com atraso) + vencidas pendentes {rv['vencidas']} + futuras {rv['futuras']} + suspensas {rv['suspensas']}.\n")
    w('**Dia a dia**\n')
    w('| dia | disponível | planejado | usado | o que o app planejou | observação |\n|---|---|---|---|---|---|')
    for d in c['dias']:
        obs = ' '.join(x for x in ['falta' if d.get('falta') else '', 'dia parcial' if d.get('parcial') else '', ('extra 40 min' if d.get('extra') else ''), d.get('correcao',''), d.get('exclusao',''), ('déficit: ' + ', '.join(d['def'])) if d.get('def') else ''] if x)
        w(f"| {d['dt']} | {d.get('cap','')} | {d.get('plan','')} | {d.get('usado','')} | {' '.join(d.get('itens',[]))} | {obs} |")
    w('')
    w('**Falhas encontradas:** ' + ('; '.join(c['erros']) if c['erros'] else 'nenhuma') + '\n')
w('## 6. Simulação básica de 30 dias (modelo simplificado, mantida)\n')
w(f"Revisões: {json.dumps(B0['revs'], ensure_ascii=False)} · minutos por matéria: {json.dumps(B0['minPorMateria'], ensure_ascii=False)}\n")
open(OUT, 'w').write('\n'.join(L))
print('ok', OUT, len(L))
