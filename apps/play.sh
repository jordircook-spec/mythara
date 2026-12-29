#!/usr/bin/env bash
# Plays the built app on a pretend iPhone and iPad and takes its picture.  apps/play.sh <App.app> <a save> <where to put pictures>
set -euo pipefail
app="$1"; save="$2"; out="$3"; id=com.starmendgame.app; mkdir -p "$out"
pick() { xcrun simctl list devices available | grep -E "$1" | head -1 | grep -oE '[0-9A-F]{8}-[0-9A-F-]{27}'; }
play() {
  local on="$1" name="$2"; shift 2
  xcrun simctl boot "$on" 2>/dev/null || true; xcrun simctl bootstatus "$on" -b > /dev/null
  xcrun simctl status_bar "$on" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3 || true
  xcrun simctl install "$on" "$app"
  local prefs; prefs="$(xcrun simctl get_app_container "$on" "$id" data)/Library/Preferences/$id.plist"; mkdir -p "$(dirname "$prefs")"
  python3 - "$prefs" "$save" <<'PY'
import plistlib, sys
plistlib.dump({'CapacitorStorage.starmend.save': open(sys.argv[2]).read()}, open(sys.argv[1], 'wb'))
PY
  for page in "$@"; do
    xcrun simctl launch --terminate-running-process "$on" "$id" -CapacitorStorage.open "$page" > /dev/null; sleep "${WAIT:-9}"
    xcrun simctl io "$on" screenshot "$out/$name-$page.png" 2> /dev/null; echo "$name $page"
  done
  sleep 25; xcrun simctl io "$on" screenshot "$out/$name-last.png" 2> /dev/null
  xcrun simctl terminate "$on" "$id" || true; sleep 2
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
