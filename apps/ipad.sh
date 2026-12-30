#!/usr/bin/env bash
# Starts a brand-new pretend iPad again and again and opens the game on it.  apps/ipad.sh <App.app> <a save> <where to put what was seen>
set -uo pipefail
app="$1"; save="$2"; out="$3"; id=com.starmendgame.app
on="$(xcrun simctl list devices available | grep -E 'iPad Pro 13' | head -1 | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}')"
say() { echo "$(date -u +%H:%M:%S) $*"; }
shot() { xcrun simctl io "$on" screenshot "$out/$1.png" 2> /dev/null; stat -f %z "$out/$1.png"; }
read_() { xcrun simctl spawn "$on" defaults read "${prefs%.plist}" "CapacitorStorage.$1" 2> /dev/null; }
log_() { xcrun simctl spawn "$on" log show --last "$1" --style compact --predicate '(process == "App" OR process CONTAINS "WebKit") AND (eventMessage CONTAINS[c] "gpu" OR eventMessage CONTAINS[c] "terminat" OR eventMessage CONTAINS[c] "unresponsive" OR eventMessage CONTAINS[c] "visib" OR eventMessage CONTAINS[c] "suspend" OR eventMessage CONTAINS[c] "freez" OR eventMessage CONTAINS[c] "RemoteLayer" OR eventMessage CONTAINS[c] "timed out" OR eventMessage CONTAINS[c] "error")' | cut -c1-300; }
say "this Mac has $(sysctl -n hw.ncpu) processors"; began=$SECONDS; n=0
# as in the runs that failed: an iPhone has been played with first, and the first iPad is as the Mac came with it
phone="$(xcrun simctl list devices available | grep -E 'iPhone 17 Pro Max' | head -1 | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}')"
xcrun simctl boot "$phone"; xcrun simctl bootstatus "$phone" -b > /dev/null; xcrun simctl install "$phone" "$app"
for p in home world lamp; do xcrun simctl launch --terminate-running-process "$phone" "$id" -CapacitorStorage.open $p > /dev/null; sleep 25; done
xcrun simctl shutdown "$phone"; say "the iPhone has been played with"
while [ $((SECONDS - began)) -lt 4500 ] && [ $n -lt 6 ]; do
  n=$((n + 1)); kind="mac$MAC"
  xcrun simctl shutdown "$on" 2> /dev/null; [ $n = 1 ] || xcrun simctl erase "$on"; from=$SECONDS
  xcrun simctl boot "$on"; xcrun simctl bootstatus "$on" -b > /dev/null; booted=$((SECONDS - from))
  xcrun simctl install "$on" "$app"; prefs="$(xcrun simctl get_app_container "$on" "$id" data)/Library/Preferences/$id.plist"; mkdir -p "$(dirname "$prefs")"
  python3 -c 'import plistlib, sys; plistlib.dump({"CapacitorStorage.starmend.save": open(sys.argv[2]).read()}, open(sys.argv[1], "wb"))' "$prefs" "$save"
  from=$SECONDS; xcrun simctl launch --terminate-running-process "$on" "$id" -CapacitorStorage.open home > /dev/null
  drawn=''; painted=no; size=0; up=''
  while [ $((SECONDS - from)) -lt 300 ]; do
    sleep 4; [ -n "$drawn" ] || { drawn="$(read_ drawn)"; [ -n "$drawn" ] && up=$((SECONDS - from)); }
    size="$(shot "$n-$kind")"; [ "${size:-0}" -gt 600000 ] && { painted=yes; break; }
  done
  say "round $n, $kind: booted in ${booted}s; page up ${drawn:-never}, seen after ${up:-?}s; painted $painted after $((SECONDS - from))s ($size bytes); beat $(read_ beat)"
  if [ $painted = no ]; then
    { ps axo pid,etime,time,%cpu,rss,comm | grep -E "PID|WebKit|/App$|backboardd" | sed 's|/.*/||'; uptime; echo "beat: $(read_ beat)"; log_ 6m | head -400; } > "$out/$n-$kind-why.txt" 2>&1
    while [ $((SECONDS - from)) -lt 440 ]; do sleep 3; done; say "   after the page drew itself afresh: $(shot "$n-$kind-redrawn") bytes; beat $(read_ beat)"
    xcrun simctl openurl "$on" https://example.com; sleep 45; say "   Safari, a plain page: $(shot "$n-$kind-safari") bytes"
    xcrun simctl openurl "$on" https://jordircook-spec.github.io/starmend/; sleep 60; say "   Safari, the game: $(shot "$n-$kind-safari-game") bytes"
    xcrun simctl launch "$on" "$id" > /dev/null; sleep 40; say "   back to the app: $(shot "$n-$kind-back") bytes; beat $(read_ beat)"
    xcrun simctl launch --terminate-running-process "$on" "$id" -CapacitorStorage.open home > /dev/null; sleep 60; say "   opened again: $(shot "$n-$kind-again") bytes; beat $(read_ beat)"
  fi
done
