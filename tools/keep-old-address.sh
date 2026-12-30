#!/usr/bin/env bash
# The game used to live at /mythara/, and people have it on their Home Screens. This keeps that address working after the repository's name changes:
# it puts the built game in the folder mythara/ of the account's own site, whose saves are the same ones.
#   npm run build && tools/keep-old-address.sh <a clone of jordircook-spec.github.io>    then commit and push that clone
set -euo pipefail
site="${1:?where is the clone of the site?}"; new="${2:-starmend}"
[ -f dist/index.html ] || { echo "dist/ is missing: run npm run build first" >&2; exit 1; }
[ -d "$site/.git" ] || { echo "$site is not a clone" >&2; exit 1; }
rm -rf "$site/mythara"; mkdir -p "$site/mythara/trailer"
tar -C dist --exclude=./trailer --exclude=./setup -cf - . | tar -C "$site/mythara" -xf -
go() { printf '<!doctype html><html lang="en"><meta charset="utf-8"><title>Starmend</title><meta http-equiv="refresh" content="0;url=%s"><link rel="canonical" href="%s"><body style="background:#0f0d0b;color:#e9ddc8;font:18px system-ui;padding:2em"><a style="color:#f1d28a" href="%s">Starmend has moved here</a></body></html>\n' "$1" "$1" "$1"; }
# the trailers and the front door point at the new address; the game itself stays where it is
printf '<!doctype html><html lang="en"><meta charset="utf-8"><title>Starmend trailers</title><script>location.replace("/%s/trailer/"+location.search)</script><body><a href="/%s/trailer/">The trailers are here</a></body></html>\n' "$new" "$new" > "$site/mythara/trailer/index.html"
go "/$new/" > "$site/index.html"; touch "$site/.nojekyll"
echo "the game is in $site/mythara"
