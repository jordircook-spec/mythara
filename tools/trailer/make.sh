#!/usr/bin/env bash
# Makes both trailers, start to finish: promo/starmend-trailer-pc.mp4 and -phone.mp4.
#   npm run build && PYTHON=<python with the packages below> tools/trailer/make.sh [work folder]
# Everything is kept in the work folder and only missing parts are made, so it can be stopped and started again. Allow a day on four cores.
#   art/stage.py   the game's own places and creatures as 3D sets     play.mjs   the game itself, filmed frame by frame
#   world.py       the camera, light, weather and water               cast.py    how the creatures move
#   film.py        the film: every shot, word and cut                 music.py, noises.py   its score and sounds
# Needs ffmpeg, fluidsynth with the MuseScore General soundfont, and Python with bpy, OpenEXR, moderngl, opencv, numpy, scipy, mido, pillow, fonttools, brotli.
set -euo pipefail
work=${1:-$PWD/.film}; here=tools/trailer; py=${PYTHON:-python3}; stage=$work/stage
mkdir -p "$stage" "$work/parts" "$work/saves" promo docs/readme
npx tsx $here/facts.ts "$stage"
for f in cinzel7:cinzel/files/cinzel-latin-700 cinzel9:cinzel/files/cinzel-latin-900 deco7:cinzel-decorative/files/cinzel-decorative-latin-700 deco9:cinzel-decorative/files/cinzel-decorative-latin-900 \
         sans5:alegreya-sans/files/alegreya-sans-latin-500 sans7:alegreya-sans/files/alegreya-sans-latin-700; do
  $py -c 'import sys; from fontTools.ttLib import TTFont; f = TTFont(sys.argv[1]); f.flavor = None; f.save(sys.argv[2])' "node_modules/@fontsource/${f#*:}-normal.woff2" "$stage/${f%%:*}.ttf"
done

# the sets and the cast
bake() { [ -f "$stage/$1.${3:-day}.0.npz" ] || $py art/stage.py "$stage" "$1" ${3:+--$3} --res "$2" --samples "$([ "$2" = 1024 ] && echo 10 || echo 6)"; }
for x in winnow the_forty low_bells hushwinter skyreach undermarch aurelion copper_moot sun_kings brasswork sunkenreach rift cinderforge; do bake $x 1536; done
for x in winnow the_forty low_bells; do bake $x 1536 night; done
for x in hero gander star foreman old_fathom ignarok ashmother nulvareth; do bake $x 1024; done

# the game
[ -f "$work/saves/film.txt" ] || { npx tsx tools/saves.ts "$work/saves"; npx tsx $here/saves.ts "$work/saves"; }
npx vite preview --port 4371 --strictPort --bypass-lock >/dev/null 2>&1 & server=$!
trap 'kill $server' EXIT
export URL_=http://localhost:4371/
for _ in $(seq 60); do curl -sf -o /dev/null "$URL_" && break; sleep .5; done
for f in phone pc; do for c in $(grep -oP "play_\([0-9., ]+'\K\w+" $here/film.py | sort -u); do [ -d "$work/play/$f/$c" ] || echo "$f $work $c"; done; done | xargs -r -P 3 -L1 node $here/play.mjs

# the score, then the film in short pieces, two at a time
[ -f "$work/score.wav" ] || $py $here/music.py "$work/score" "$work/score.wav"
one() { local o; o=$work/parts/$1-$(printf %05.1f "$2").mp4; [ -s "$o" ] || { $py $here/film.py "$stage" "$work" "$1" make "$2" "$3" "$o.part.mp4" && mv "$o.part.mp4" "$o"; }; }
export -f one; export py here stage work
for f in pc phone; do from=; for to in 0 5.4 9 11.6 15.8 20 22 24 26 28 32 36 40 44 46 48.5 51 53 55.5 58 63 67 71 75 80; do [ -z "$from" ] || echo "$f $from $to"; from=$to; done; done | xargs -P 2 -L1 bash -c 'one "$@"' _
for f in pc phone; do $here/join.sh $f "$work"; done
$py $here/poster.py
