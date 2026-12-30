#!/usr/bin/env bash
# Plays the built app on a pretend iPhone and iPad and takes its picture.  apps/play.sh <App.app> <a save> <where to put pictures>
set -euo pipefail
app="$1"; save="$2"; out="$3"; id=com.starmendgame.app; mkdir -p "$out"; blank=''
pick() { xcrun simctl list devices available | grep -E "$1" | head -1 | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'; }
# these Macs paint a page in squares, slowly: look again until two pictures in a row are as good as the same, and neither is nearly empty
settle() {
  local was=0 now from=$SECONDS
  while [ $((SECONDS - from)) -lt 420 ]; do
    sleep 4; xcrun simctl io "$1" screenshot "$2" 2> /dev/null; now=$(($(wc -c < "$2")))
    [ "$now" -gt 600000 ] && [ $((now * 100)) -lt $((was * 102)) ] && [ $((now * 102)) -gt $((was * 100)) ] && return 0
    was=$now
  done
  return 1
}
play() {
  local on="$1" name="$2" said from how; shift 2
  xcrun simctl boot "$on" 2>/dev/null || true; xcrun simctl bootstatus "$on" -b > /dev/null
  xcrun simctl status_bar "$on" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 || true
  xcrun simctl uninstall "$on" "$id" 2> /dev/null || true; xcrun simctl install "$on" "$app"
  local prefs; prefs="$(xcrun simctl get_app_container "$on" "$id" data)/Library/Preferences/$id.plist"; mkdir -p "$(dirname "$prefs")"
  python3 - "$prefs" "$save" <<'PY'
import plistlib, sys
plistlib.dump({'CapacitorStorage.starmend.save': open(sys.argv[2]).read()}, open(sys.argv[1], 'wb'))
PY
  for page in "$@"; do
    xcrun simctl launch --terminate-running-process "$on" "$id" -CapacitorStorage.open "$page" > /dev/null
    # these Macs can be very slow: wait until the page says that it is up (src/shell/try.ts), not for so many seconds
    said=''; for _ in $(seq 45); do said="$(xcrun simctl spawn "$on" defaults read "${prefs%.plist}" CapacitorStorage.drawn 2> /dev/null || true)"; [ "${said%% *}" = "$page" ] && break; sleep 2; done
    [ "${said%% *}" = "$page" ] || blank="$blank $name-$page"
    from=$SECONDS; how=''
    # still nothing after seven minutes: keep that picture, say so, and open the page once more, to tell a slow Mac from a page that never paints
    settle "$on" "$out/$name-$page.png" || {
      cp "$out/$name-$page.png" "$out/$name-$page-blank.png"; echo "::warning::$name $page was not painted after $((SECONDS - from)) s, so it was opened again"; from=$SECONDS; how=' the second time'
      xcrun simctl launch --terminate-running-process "$on" "$id" -CapacitorStorage.open "$page" > /dev/null
      settle "$on" "$out/$name-$page.png" || { blank="$blank $name-$page(never painted)"; how=' never'; }
    }
    echo "$(date -u +%H:%M:%S) $name $page: up after ${said#* } ms, painted$how after $((SECONDS - from)) s"
  done
  sleep 20; xcrun simctl terminate "$on" "$id" || true; sleep 2
  python3 - "$prefs" "$out/$name.json" <<'PY'
import json, plistlib, sys
d = plistlib.load(open(sys.argv[1], 'rb')); said = json.loads(d.get('CapacitorStorage.tried', '{}')); json.dump(said, open(sys.argv[2], 'w'), indent=1)
print(json.dumps(said, indent=1)); keys = sorted(k for k in d if k.startswith('CapacitorStorage')); print(keys)
missing = [k for k in ('reminders', 'owned', 'products') if k not in said or 'failed' in str(said[k]) or said[k] == 'no answer']
if missing: sys.exit(f'these did not answer: {missing}')
PY
  xcrun simctl shutdown "$on"
}
play "$(pick 'iPhone 1[67] Pro Max')" iphone home skill-fishing combat world kingdoms scores options lamp
play "$(pick 'iPad Pro 13')" ipad home world lamp
[ -z "$blank" ] || { echo "these never came up:$blank"; exit 1; }
