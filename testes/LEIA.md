# Testes da etapa 1

Rodam contra o emulador do Firestore (nunca contra o Firebase real).

    cd <pasta com firebase.json e firestore.rules>
    npx firebase emulators:exec --only firestore --project demo-falco "node rules.test.mjs"
    npx firebase emulators:exec --only firestore --project demo-falco "node suite.js"

- `rules.test.mjs`: 34 testes de permissão das regras.
- `suite.js`: 64 verificações de cenários (S1 a S15) no app de verdade, com contas e dados fictícios.
- `audit.js`: os testes da auditoria, para comparar a versão antiga e a nova.
- `catalog.py`: contagem e impressão digital do catálogo Gran × TEC.
