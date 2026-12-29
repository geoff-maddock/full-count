#!/bin/sh
# sheet.sh out cols files... : tile pictures with ffmpeg
S=/private/tmp/claude-503/s/587272361784/scratchpad; o=$1; c=$2; shift 2; n=0; in=""; lay=""
for f in "$@"; do in="$in -i $S/$f.png"; x=$((n%c)); y=$((n/c)); lay="$lay${lay:+|}$((x*960))_$((y*540))"; n=$((n+1)); done
f=""; i=0; l=""; while [ $i -lt $n ]; do f="$f[$i:v]scale=960:540[a$i];"; l="$l[a$i]"; i=$((i+1)); done
ffmpeg -y -loglevel error $in -filter_complex "$f${l}xstack=inputs=$n:layout=$lay:fill=black" $S/$o.png
