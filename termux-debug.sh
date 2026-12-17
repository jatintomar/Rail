#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
umask 077
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
log="$HOME/rail-debug-build.log"
exec > >(tee "$log") 2>&1
trap 'echo "Build failed at line $LINENO. See $log"' ERR
command -v pkg >/dev/null || { echo "Run this script inside Termux"; exit 1; }
pkg install -y git openjdk-17 aapt2 wget unzip
export JAVA_HOME="$PREFIX/lib/jvm/java-17-openjdk"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
tools="$HOME/.rail-build"
mkdir -p "$tools" "$ANDROID_HOME/cmdline-tools"
cd "$tools"
if [[ ! -f "$root/android-app/app/src/diagnostic/AndroidManifest.xml" ]]; then
    root="$(mktemp -d "$tools/source.XXXXXX")"
    git clone --depth 1 --branch diagnostics https://github.com/jatintomar/Rail.git "$root"
fi
sdk="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
if [[ ! -x "$sdk" ]]; then
    wget -O sdk.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
    staging="$(mktemp -d "$tools/sdk.XXXXXX")"
    unzip -q sdk.zip -d "$staging"
    mv "$staging/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest"
fi
if [[ ! -f "$ANDROID_HOME/platforms/android-34/android.jar" || ! -d "$ANDROID_HOME/build-tools/34.0.0" ]]; then
    "$sdk" --sdk_root="$ANDROID_HOME" "platforms;android-34" "build-tools;34.0.0"
fi
if [[ ! -x "$tools/gradle-8.7/bin/gradle" ]]; then
    dist=https://services.gradle.org/distributions/gradle-8.7-bin.zip
    wget -O gradle.zip "$dist"
    wget -O gradle.sha256 "$dist.sha256"
    echo "$(cat gradle.sha256)  gradle.zip" | sha256sum -c -
    unzip -qo gradle.zip
fi
cd "$root/android-app"
build_counter_file="$tools/diag-build-number"
build_num=2
if [[ -f "$build_counter_file" ]]; then
    prev_num="$(cat "$build_counter_file" 2>/dev/null || echo 1)"
    if [[ "$prev_num" =~ ^[0-9]+$ ]]; then
        build_num=$((prev_num + 1))
    fi
fi
printf '%s\n' "$build_num" > "$build_counter_file"
diag_code=$(( $(date +%s) - 1765000000 ))
if (( diag_code < build_num )); then diag_code=$build_num; fi
diag_version="1.1.${build_num}-$(date +%m%d.%H%M)-diagnostic"
echo "Building debug APK version: $diag_version (versionCode=$diag_code)"
"$tools/gradle-8.7/bin/gradle" :app:assembleDiagnostic \
    -Pandroid.aapt2FromMavenOverride="$PREFIX/bin/aapt2" \
    -PdiagVersionCode="$diag_code" \
    -PdiagVersionName="$diag_version" \
    --no-daemon --no-configuration-cache --max-workers=2 --stacktrace
apk=app/build/outputs/apk/diagnostic/app-diagnostic.apk
test -s "$apk"
out="$HOME/storage/downloads"
if [[ ! -w "$out" ]]; then
    echo "Downloads unavailable. Run termux-setup-storage to grant access."
    out="$HOME"
fi
apk_out="$out/TatkalAuto-debug-v${diag_version}.apk"
cp "$apk" "$apk_out"
echo "Signed debug APK (v$diag_version) saved to $apk_out"
