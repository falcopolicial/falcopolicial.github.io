#!/bin/bash
cd /tmp/e21; rm -f reg4.rc
node suite3p.js > r4-suite3p.out 2>&1; echo suite3p=$? >> reg4.rc
node e4/suite4p.js > r4-suite4p.out 2>&1; echo suite4p=$? >> reg4.rc
node e4/sim4.js > r4-sim4.out 2>&1; echo sim4=$? >> reg4.rc
node e4/val4.js > r4-val4.out 2>&1; echo val4=$? >> reg4.rc
node e4/val4b.js > r4-val4b.out 2>&1; echo val4b=$? >> reg4.rc
node suite3.js > r4-suite3.out 2>&1; echo suite3=$? >> reg4.rc
node encerramento3.js > r4-enc3.out 2>&1; echo enc3=$? >> reg4.rc
node suite21.js > r4-suite21.out 2>&1; echo suite21=$? >> reg4.rc
node suite2.js > r4-suite2.out 2>&1; echo suite2=$? >> reg4.rc
node suite1b.js > r4-suite1b.out 2>&1; echo suite1b=$? >> reg4.rc
cd /tmp/emu && node rules.test.mjs > /tmp/e21/r4-rules.out 2>&1; echo rules=$? >> /tmp/e21/reg4.rc
echo fim >> /tmp/e21/reg4.rc
