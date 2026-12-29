#!/usr/bin/env bash
# The finished pieces and the score, joined: join.sh <phone|pc> <work folder>
set -euo pipefail
shape=$1; work=$2; out=promo/starmend-trailer-$shape.mp4; mkdir -p promo
for f in "$work/parts/$shape"-[0-9][0-9][0-9].[0-9].mp4; do echo "file '$f'"; done > "$work/$shape.txt"
# loud enough for a phone's speaker, with nothing over the limit
ffmpeg -y -loglevel error -f concat -safe 0 -i "$work/$shape.txt" -i "$work/score.wav" -map 0:v -map 1:a -c:v libx264 -preset slow -crf "${CRF:-20}" -maxrate "${RATE:-7000k}" -bufsize 14M -pix_fmt yuv420p \
  -af "loudnorm=I=-14:TP=-1.2:LRA=11,aresample=44100" -c:a aac -b:a 192k -movflags +faststart -t 80 "$out"
ls -la "$out"; ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of csv=p=0 "$out"
