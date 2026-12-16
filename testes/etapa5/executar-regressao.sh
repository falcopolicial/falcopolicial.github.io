#!/bin/bash
cd /tmp/e21; rm -f reg5.rc
node e5/suite5p.js > r5-suite5p.out 2>&1; echo suite5p=$? >> reg5.rc
node e5/sim5.js > r5-sim5.out 2>&1; echo sim5=$? >> reg5.rc
node e5/val5.js > r5-val5.out 2>&1; echo val5=$? >> reg5.rc
node suite3p.js > r5-suite3p.out 2>&1; echo suite3p=$? >> reg5.rc
node e4/suite4p.js > r5-suite4p.out 2>&1; echo suite4p=$? >> reg5.rc
node e4/sim4.js > r5-sim4.out 2>&1; echo sim4=$? >> reg5.rc
node e4/val4.js > r5-val4.out 2>&1; echo val4=$? >> reg5.rc
node e4/val4b.js > r5-val4b.out 2>&1; echo val4b=$? >> reg5.rc
node suite3.js > r5-suite3.out 2>&1; echo suite3=$? >> reg5.rc
node encerramento3.js > r5-enc3.out 2>&1; echo enc3=$? >> reg5.rc
node suite21.js > r5-suite21.out 2>&1; echo suite21=$? >> reg5.rc
node suite2.js > r5-suite2.out 2>&1; echo suite2=$? >> reg5.rc
node suite1b.js > r5-suite1b.out 2>&1; echo suite1b=$? >> reg5.rc
cd /tmp/emu && node rules.test.mjs > /tmp/e21/r5-rules.out 2>&1; echo rules=$? >> /tmp/e21/reg5.rc
echo fim >> /tmp/e21/reg5.rc
