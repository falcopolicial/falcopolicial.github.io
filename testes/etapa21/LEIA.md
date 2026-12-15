# Etapa 2.1 — estudo guiado e lei seca (homologação)

- `p/` módulos-fonte; `patch21.py` aplica sobre a build da etapa 2; `build.sh` gera a página.
- `leis/` scripts que baixam os textos oficiais (normas.leg.br / SINJ-DF), recortam os dispositivos e geram `lei/*.json` e o mapa aula → dispositivos (`build_lei.py`).
- `inventario.json` classificação das 111 aulas (direta, parcial, não aplicável, pendente).
- `suite21.js` cenários novos N01–N24; `suite2.js` e `suite1b.js` cenários anteriores (expectativas alteradas comentadas com "2.1").
- Testes rodam só no emulador do Firestore com contas e dados fictícios.
