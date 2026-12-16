#!/bin/bash
cd /tmp/e21; rm -f reg6.rc
node e6/suite6p.js > r6-suite6p.out 2>&1; echo suite6p=$? >> reg6.rc
node e6/val6.js > r6-val6.out 2>&1; echo val6=$? >> reg6.rc
node e5/suite5p.js > r6-suite5p.out 2>&1; echo suite5p=$? >> reg6.rc
node e5/sim5.js > r6-sim5.out 2>&1; echo sim5=$? >> reg6.rc
node e5/val5.js > r6-val5.out 2>&1; echo val5=$? >> reg6.rc
node suite3p.js > r6-suite3p.out 2>&1; echo suite3p=$? >> reg6.rc
node e4/suite4p.js > r6-suite4p.out 2>&1; echo suite4p=$? >> reg6.rc
node e4/sim4.js > r6-sim4.out 2>&1; echo sim4=$? >> reg6.rc
node e4/val4.js > r6-val4.out 2>&1; echo val4=$? >> reg6.rc
node e4/val4b.js > r6-val4b.out 2>&1; echo val4b=$? >> reg6.rc
node suite3.js > r6-suite3.out 2>&1; echo suite3=$? >> reg6.rc
node encerramento3.js > r6-enc3.out 2>&1; echo enc3=$? >> reg6.rc
node suite21.js > r6-suite21.out 2>&1; echo suite21=$? >> reg6.rc
node suite2.js > r6-suite2.out 2>&1; echo suite2=$? >> reg6.rc
node suite1b.js > r6-suite1b.out 2>&1; echo suite1b=$? >> reg6.rc
cd /tmp/emu && node rules.test.mjs > /tmp/e21/r6-rules.out 2>&1; echo rules=$? >> /tmp/e21/reg6.rc
echo fim >> /tmp/e21/reg6.rc
