#!/bin/bash
# Prova que as suítes detectam falha: força uma falha (FALCO_FORCAR_FALHA=1) e confere que o código de saída é 1.
cd /tmp/e21
node suite3p.js >/dev/null 2>&1; a=$?
FALCO_FORCAR_FALHA=1 node suite3p.js >/dev/null 2>&1; b=$?
echo "suíte normal: código $a (esperado 0) · com falha forçada: código $b (esperado 1)"
[ "$a" = 0 ] && [ "$b" = 1 ] && echo "OK: a suíte detecta falha" || { echo "FALHA: código de saída incorreto"; exit 1; }
