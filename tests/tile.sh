# tile.sh c1 [cols] [width]: contact sheet of c1-*.png
cd /private/tmp/claude-503/s/587272361784/scratchpad; n=$(ls $1-*.png|wc -l); c=${2:-4}; r=$(( (n+c-1)/c )); ffmpeg -y -loglevel error -framerate 1 -pattern_type glob -i "$1-*.png" -vf "scale=${3:-480}:-1,tile=${c}x$r" -frames:v 1 sheet-$1.png; echo $1 $n
