#!/usr/bin/env bash
# Signs the app with the keys Apple gave and hands it to App Store Connect. Run by .github/workflows/iphone.yml, on a Mac.  apps/send.sh <build number>
set -euo pipefail
at="$(cd "$(dirname "$0")" && pwd)"; work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
umask 077; printf '%s' "$KEY" > "$work/key.p8"
apple=(-allowProvisioningUpdates -authenticationKeyPath "$work/key.p8" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER")
from() { node -p "require('$at/store.json').$1"; }
xcodebuild -project "$at/ios/App/App.xcodeproj" -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath "$work/app.xcarchive" "${apple[@]}" \
  DEVELOPMENT_TEAM="$TEAM" CODE_SIGN_STYLE=Automatic MARKETING_VERSION="$(from version)" CURRENT_PROJECT_VERSION="$1" STARMEND_ADVERTS_ID="$(from adverts.app)" archive | grep -E "error|ARCHIVE"
cat > "$work/how.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>teamID</key><string>$TEAM</string></dict></plist>
PLIST
xcodebuild -exportArchive -archivePath "$work/app.xcarchive" -exportOptionsPlist "$work/how.plist" -exportPath "$work/out" "${apple[@]}" | grep -E "error|EXPORT|Upload"
