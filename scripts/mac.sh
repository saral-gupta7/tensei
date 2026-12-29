#!/usr/bin/env bash
# Builds Tensei for macOS: dist/Tensei.app and dist/tensei-macos-arm64.dmg.
#   scripts/mac.sh [version]
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:-$(sed -n 's/^pub const VERSION: str = "\(.*\)"$/\1/p' app/main.blood)}"
[ -n "$version" ] || { echo "no VERSION in app/main.blood"; exit 1; }
export MACOSX_DEPLOYMENT_TARGET=15.0
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p dist

"$HOME/.blood/bin/blood" build tenseiapp.main --opt=3 -o "$work/tensei"
[ -f assets/tensei.icns ] || scripts/icon.sh

app="$work/dmg/Tensei.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/licences" "$app/Contents/Resources/fonts"
cp "$work/tensei" "$app/Contents/MacOS/"
strip -x "$app/Contents/MacOS/tensei"
cp assets/tensei.icns "$app/Contents/Resources/"
install -m 755 assets/tensei "$app/Contents/Resources/tensei"
cp assets/fonts/*.ttf "$app/Contents/Resources/fonts/"
cp assets/fonts/Geist-OFL.txt "$app/Contents/Resources/licences/Geist.txt"
cp assets/fonts/Newsreader-OFL.txt "$app/Contents/Resources/licences/Newsreader.txt"
cat > "$app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleDisplayName</key><string>Tensei</string>
  <key>CFBundleDocumentTypes</key>
  <array>
    <dict>
      <key>CFBundleTypeName</key><string>PDF</string>
      <key>CFBundleTypeRole</key><string>Editor</string>
      <key>LSHandlerRank</key><string>Alternate</string>
      <key>LSItemContentTypes</key>
      <array><string>com.adobe.pdf</string><string>public.folder</string></array>
    </dict>
  </array>
  <key>CFBundleExecutable</key><string>tensei</string>
  <key>CFBundleIconFile</key><string>tensei</string>
  <key>CFBundleIdentifier</key><string>xyz.srlgpta.tensei</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleName</key><string>Tensei</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$version</string>
  <key>CFBundleVersion</key><string>$version</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.productivity</string>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>NSDesktopFolderUsageDescription</key><string>Tensei looks here for PDFs.</string>
  <key>NSDocumentsFolderUsageDescription</key><string>Tensei looks here for PDFs.</string>
  <key>NSDownloadsFolderUsageDescription</key><string>Tensei looks here for PDFs.</string>
  <key>NSRemovableVolumesUsageDescription</key><string>Tensei looks here for PDFs.</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
plutil -lint -s "$app/Contents/Info.plist"
# Without a certificate a signature stands for one build only, and the Mac would ask about Documents and Desktop anew
# after every update. This says that all of them are the same app.
codesign --force --sign "${SIGN_ID:--}" -r='designated => identifier "xyz.srlgpta.tensei"' "$app"
codesign --verify --deep --strict "$app"
rm -rf dist/Tensei.app
cp -R "$app" dist/Tensei.app
ln -s /Applications "$work/dmg/Applications"
hdiutil create -quiet -ov -volname Tensei -srcfolder "$work/dmg" -format UDZO dist/tensei-macos-arm64.dmg
command ls -l dist
