#!/bin/bash
cd "C:/Users/USER/tools/world3d"
B="C:/Users/USER/tools/blender/blender-4.2.9-windows-x64/blender.exe"
S="day night blue golden morning cloudy rain after"
for s in $S; do
  "$B" -b -P build.py -- --state $s --phase 0 --w 1600 --samples 56 --out out/w_$s.png --json out/layout.json > out/log_$s.txt 2>&1
  echo "$s p0 $(date +%T)" >> out/progress.txt
done
echo BASEDONE >> out/progress.txt
for s in $S; do
  for p in 1 2 3; do
    "$B" -b -P build.py -- --state $s --phase $p --w 1280 --samples 40 --out out/f_${s}_$p.png > out/logf_${s}_$p.txt 2>&1
  done
  "$B" -b -P build.py -- --state $s --phase 0 --w 1280 --samples 40 --out out/f_${s}_0.png > out/logf_${s}_0.txt 2>&1
  echo "$s frames $(date +%T)" >> out/progress.txt
done
echo ALLDONE >> out/progress.txt
