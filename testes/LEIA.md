# Testes da etapa 1

Rodam contra o emulador do Firestore (nunca contra o Firebase real).

    cd <pasta com firebase.json e firestore.rules>
    npx firebase emulators:exec --only firestore --project demo-falco "node rules.test.mjs"
    npx firebase emulators:exec --only firestore --project demo-falco "node suite.js"

- `rules.test.mjs`: 34 testes de permissão das regras.
- `suite.js`: 64 verificações de cenários (S1 a S15) no app de verdade, com contas e dados fictícios.
- `audit.js`: os testes da auditoria, para comparar a versão antiga e a nova.
- `catalog.py`: contagem e impressão digital do catálogo Gran × TEC.

# Testes da etapa 2 (progresso individual das aulas)

Pasta `etapa2/`. Também rodam só contra o emulador, com contas e dados fictícios.

- `suite2.js`: cenários T01 a T23 do pedido (86 verificações).
- `suite1b.js`: os cenários da etapa 1 adaptados às regras novas (64 verificações).
- `fontes/` e `patch2.py`: as partes novas do código e o script que as aplica sobre a versão da etapa 1.
- `seed.js`: dados fictícios de exemplo da demonstração e da homologação.
- `catalogo-antes.json` e `catalogo-depois.json`: contagem e impressão digital do catálogo, idênticas.
