#!/usr/bin/env bash
# Abre o APK em um emulador, testa a sala local e tira fotos das telas.
set -x
OUT="$1"; cd "$(dirname "$0")/.."; IMG='system-images;android-34;google_apis;x86_64'
M="$(find "$ANDROID_HOME" -type f -name sdkmanager -print -quit)"; BIN="$(dirname "$M")"
yes | "$M" "$IMG" emulator platform-tools > /dev/null
echo no | "$BIN/avdmanager" create avd -n t -k "$IMG" -d pixel_6 --force
"$ANDROID_HOME/emulator/emulator" -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot > /dev/null 2>&1 &
ADB="$ANDROID_HOME/platform-tools/adb"; $ADB wait-for-device
for i in $(seq 90); do [ "$($ADB shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && break; sleep 2; done; sleep 8
$ADB install -r android/build/Golaco-*.apk; $ADB logcat -c
$ADB shell am start -W -n br.com.cotidiana.golaco/.MainActivity; sleep 12
foto() { $ADB exec-out screencap -p > "$OUT/$1.png"; }
foto 1-inicio
$ADB forward tcp:8797 tcp:8797; node android/teste.mjs
node android/telas.mjs "$ADB" "$OUT"
$ADB logcat -d | grep -iE 'golaco|chromium|AndroidRuntime' | tail -40
$ADB shell pidof br.com.cotidiana.golaco && echo APP_VIVO
$ADB emu kill
