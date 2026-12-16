# Etapa 5 · Diagnóstico, priorização e estratégia

- `regras.md`: regras e critérios registrados ANTES da implementação (seção 12: adendo antes do adaptador).
- `fontes.md`, `auditoria.md`, `correspondencia.csv`, `ref5.json` (base de referência; gerada por `mkref.js`), `incidencia-por-materia.json`.
- `estr5-puro.js`: núcleo puro (referência/incidência, diagnóstico, priorização, fases, simulados, viabilidade), sem nomes de matérias.
- `patch5.py` + `subst5.json`: adaptador sobre a versão da etapa 4 (`build.sh` mostra a ordem). `codigo-modificado.diff`: diferença etapa 4 → etapa 5.
- Testes: `suite5p.js` (núcleo, matriz A–E), `sim5.js` (90 dias, A etapa 4 × B etapa 5, 5 perfis), `val5.preambulo.js` + `val5.fluxos.js` (14 fluxos pela interface; concatenar para rodar), `mut5.py` (autoauditoria: defeitos plantados).
- `executar-regressao.sh`: todas as suítes (novas e antigas). Resultados em `resultados/`; capturas em `evidencias-ui/`.

Mudança de expectativa documentada: etapa 3, T01 — o motivo curto da próxima aula passou de "Comece esta aula: é a próxima do edital nesta matéria" para "Próxima aula desta matéria no conteúdo previsto pelo edital de referência (2018)" (regra 13 da etapa 5). Nenhum teste foi removido.
Depois da regressão completa, só a frase da viabilidade sobre as aulas que não cabem foi reescrita (mais clara); o fluxo F9/F10 foi reexecutado (4/4).
