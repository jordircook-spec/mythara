#!/usr/bin/env bash
# Buys things and watches an advert in the real app, on pretend iPhones.  apps/test.sh <where it was built> <a save> <where to put what was seen>
# The practice App Store (apps/ios/App/ShopTests/Practice.storekit) does not open on every iOS. It is known to on 26.2 and before, so those get
# the first turn; 26.3 to 26.5 only let in an app that says it is a practice one (apps/ios/App/Practice.entitlements, pretend phones only).
set -uo pipefail
data="$1"; out="$3"; TEST_RUNNER_SAVE="$(cat "$2")"; export TEST_RUNNER_SAVE; mkdir -p "$out"
here="$(cd "$(dirname "$0")" && pwd)"; bad=0
phones() { xcrun simctl list devices available -j | python3 -c '
import json, re, sys
found = []
for where, there in json.load(sys.stdin)["devices"].items():
    v = re.search(r"iOS-(\d+)-(\d+)", where); phone = [d for d in there if re.match(r"iPhone 1\d Pro Max|iPhone 1\d Pro$|iPhone 1\d$", d["name"])]
    if v and phone: found.append(((int(v[1]), int(v[2])), sorted(phone, key=lambda d: d["name"])[-1]["udid"]))
for v, u in sorted(found, key=lambda f: ((26, 2) < f[0] < (26, 6), -f[0][0], -f[0][1])): print(f"{v[0]}.{v[1]} {u}")'; }
say() { echo "$(date -u +%H:%M:%S) $*"; }
goes=0
run() {
  local what="$1" on="$2" name="$3" ok seen prefs
  goes=$((goes + 1)); seen="$data/$name-seen-$goes" # a folder of its own each time: the pictures cannot be saved over old ones
  # from the beginning: nobody has played or bought anything on this phone
  { xcrun simctl boot "$on"; xcrun simctl bootstatus "$on" -b; xcrun simctl uninstall "$on" com.starmendgame.app; } < /dev/null > /dev/null 2>&1; say "$name: the phone is on"
  rm -rf "$data/$name.xcresult"
  xcodebuild test-without-building -project "$here/ios/App/App.xcodeproj" -scheme App -destination "id=$on" -derivedDataPath "$data" -only-testing:"$what" -resultBundlePath "$data/$name.xcresult" \
    -parallel-testing-enabled NO -test-timeouts-enabled YES -maximum-test-execution-time-allowance 600 < /dev/null > "$data/$name.log" 2>&1; ok=$?
  { grep -E "Test (Case|Suite).*(passed|failed|skipped)|error:|^PRICES|^APPROVED|^REWARD|NO PRACTICE" "$data/$name.log" | sort -u; echo ----; grep -E "^ +t = .*(Tap |Added|Waiting|Start Test|Tear Down|Interface)" "$data/$name.log"; echo ----; tail -160 "$data/$name.log"; } | cut -c1-700 > "$out/$name.txt"
  xcrun xcresulttool export attachments --path "$data/$name.xcresult" --output-path "$seen" > /dev/null 2>&1 && python3 - "$seen" "$out" <<'PY'
import json, os, shutil, sys
for t in json.load(open(sys.argv[1] + '/manifest.json')):
    for a in t.get('attachments', []):
        n = a.get('suggestedHumanReadableName', ''); f = os.path.join(sys.argv[1], a['exportedFileName'])
        if n.endswith('.png'): shutil.copy(f, os.path.join(sys.argv[2], 'test-' + n.split('_')[0] + '.png'))
PY
  # what the game was told about the advert (src/shell/shop.ts)
  if [ "$what" = AdvertTests ]; then
    prefs="$(xcrun simctl get_app_container "$on" com.starmendgame.app data 2> /dev/null)/Library/Preferences/com.starmendgame.app"
    echo "ADVERT: $(xcrun simctl spawn "$on" defaults read "$prefs" CapacitorStorage.advert 2> /dev/null || echo 'the game was never told')" | tee -a "$out/$name.txt"
  fi
  return $ok
}
say "pretend iPhones: $(phones | tr '\n' ' ')"

tried=no; good=''
while read -r ios on; do
  if run ShopTests "$on" "shop-$ios"; then how=passed; else how=failed; fi
  if grep -q "NO PRACTICE SHOP" "$out/shop-$ios.txt"; then say "buying, iOS $ios: the practice shop would not open here"; xcrun simctl shutdown "$on" 2> /dev/null; continue; fi
  say "buying, iOS $ios: $how"; tried=yes; good="$ios $on"; [ $how = passed ] || bad=1; break
done < <(phones | head -4)
[ $tried = yes ] || echo "::warning::Buying was NOT tried: the practice shop would not open on any iOS here"

# on the same phone, as it is already on
read -r ios on <<< "${good:-$(phones | head -1)}"
# a practice advert comes over the internet, so it gets a second go; what stopped the first is kept, and said
if run AdvertTests "$on" "advert-$ios"; then say "advert, iOS $ios: passed"
else
  mv "$out/advert-$ios.txt" "$out/advert-$ios-first.txt"; for f in "$out"/test-advert-*.png; do [ -f "$f" ] && mv "$f" "${f%.png}-first.png"; done
  echo "::warning::The advert test needed a second go: advert-$ios-first.txt says why"
  if run AdvertTests "$on" "advert-$ios"; then say "advert, iOS $ios: passed, on the second go"; else say "advert, iOS $ios: failed twice"; bad=1; fi
fi
grep -hE "^(Test Case|PRICES|APPROVED|REWARD|ADVERT)|error:" "$out"/shop-*.txt "$out"/advert-*.txt 2> /dev/null | cut -c1-500 | sort -u
exit $bad
