#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$ROOT_DIR/TetelWidget.app"
MACOS_DIR="$APP_DIR/Contents/MacOS"
RES_DIR="$APP_DIR/Contents/Resources"
WEB_DIR="$RES_DIR/web"

rm -rf "$APP_DIR"
mkdir -p "$MACOS_DIR" "$WEB_DIR/js/t1-sections" "$WEB_DIR/js/t2-sections" "$WEB_DIR/js/t3-sections" "$WEB_DIR/js/t4-sections" "$WEB_DIR/js/sections" "$WEB_DIR/js/t6-sections" "$WEB_DIR/js/p1-sections" "$WEB_DIR/js/p2-sections" "$WEB_DIR/js/p3-sections" "$WEB_DIR/js/p4-sections" "$WEB_DIR/js/p5-sections" "$WEB_DIR/js/p6-sections" "$WEB_DIR/js/p7-sections"

cp "$ROOT_DIR/desktop-widget/Info.plist" "$APP_DIR/Contents/Info.plist"
cp "$ROOT_DIR/index.html" "$WEB_DIR/index.html"
cp "$ROOT_DIR/styles.css" "$WEB_DIR/styles.css"
cp "$ROOT_DIR/edits.json" "$WEB_DIR/edits.json"
cp "$ROOT_DIR/js/"*.js "$WEB_DIR/js/"
cp "$ROOT_DIR/js/t1-sections/"*.js "$WEB_DIR/js/t1-sections/"
cp "$ROOT_DIR/js/t2-sections/"*.js "$WEB_DIR/js/t2-sections/"
cp "$ROOT_DIR/js/t3-sections/"*.js "$WEB_DIR/js/t3-sections/"
cp "$ROOT_DIR/js/t4-sections/"*.js "$WEB_DIR/js/t4-sections/"
cp "$ROOT_DIR/js/sections/"*.js "$WEB_DIR/js/sections/"
cp "$ROOT_DIR/js/t6-sections/"*.js "$WEB_DIR/js/t6-sections/"
cp "$ROOT_DIR/js/p1-sections/"*.js "$WEB_DIR/js/p1-sections/"
cp "$ROOT_DIR/js/p2-sections/"*.js "$WEB_DIR/js/p2-sections/"
cp "$ROOT_DIR/js/p3-sections/"*.js "$WEB_DIR/js/p3-sections/"
cp "$ROOT_DIR/js/p4-sections/"*.js "$WEB_DIR/js/p4-sections/"
cp "$ROOT_DIR/js/p5-sections/"*.js "$WEB_DIR/js/p5-sections/"
cp "$ROOT_DIR/js/p6-sections/"*.js "$WEB_DIR/js/p6-sections/"
cp "$ROOT_DIR/js/p7-sections/"*.js "$WEB_DIR/js/p7-sections/"

SDK_PATH="/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk"
if [ ! -d "$SDK_PATH" ]; then
  SDK_PATH="$(xcrun --show-sdk-path)"
fi

swiftc -swift-version 5 -O \
  -target arm64-apple-macosx14.0 \
  -sdk "$SDK_PATH" \
  -framework Cocoa \
  -framework WebKit \
  -framework UniformTypeIdentifiers \
  "$ROOT_DIR/desktop-widget/main.swift" \
  -o "$MACOS_DIR/TetelWidget"

codesign --force --deep --sign - "$APP_DIR" 2>/dev/null || true

echo "Elkészült: $APP_DIR"
