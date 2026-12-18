#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

# Self-install as the global `tatkalauto` command in Termux if not already installed
if [ -n "${PREFIX:-}" ] && [ -d "$PREFIX/bin" ]; then
  if [ "$(realpath "$0" 2>/dev/null || echo "")" != "$PREFIX/bin/tatkalauto" ]; then
    cp -f "$0" "$PREFIX/bin/tatkalauto" 2>/dev/null || true
    chmod +x "$PREFIX/bin/tatkalauto" 2>/dev/null || true
  fi
fi

REPO_URL="${REPO_URL:-https://github.com/jatintomar/Rail.git}"
OUTPUT_DIR="/sdcard/TatkalAuto"
SDK_DIR="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
KEYSTORE_DIR="$HOME/.tatkalauto-keystore"
KEYSTORE_FILE="$KEYSTORE_DIR/tatkal-release.jks"

echo "=== [1/7] Ensuring Termux storage permission ==="
if ! mkdir -p "$OUTPUT_DIR" 2>/dev/null; then
  if [ ! -d "$HOME/storage/shared" ]; then
    echo "Requesting Termux storage permission (tap Allow on prompt)..."
    termux-setup-storage
    sleep 4
  fi
fi

echo "=== [2/7] Deleting previous TatkalAuto & stale Gradle data ==="
gradle --stop >/dev/null 2>&1 || true
rm -rf "$HOME/TatkalAuto"
rm -rf "$HOME/.gradle/daemon"
rm -rf "$HOME/.gradle/configuration-cache"

echo "=== [3/7] Installing required Termux packages ==="
pkg update -y
pkg install -y git openjdk-17 gradle aapt2 wget unzip

export JAVA_HOME="$PREFIX/lib/jvm/java-17-openjdk"
export PATH="$JAVA_HOME/bin:$PREFIX/bin:$PATH"

echo "=== [4/7] Checking Android SDK (auto-installs on a new phone) ==="
mkdir -p "$SDK_DIR/cmdline-tools"
if [ ! -x "$SDK_DIR/cmdline-tools/latest/bin/sdkmanager" ]; then
  echo "Downloading Android Command Line Tools..."
  cd "$SDK_DIR"
  wget -q --show-progress -O cmdline-tools.zip \
    "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
  unzip -q cmdline-tools.zip -d "$SDK_DIR/cmdline-tools"
  mv "$SDK_DIR/cmdline-tools/cmdline-tools" "$SDK_DIR/cmdline-tools/latest"
  rm -f cmdline-tools.zip
fi

export ANDROID_HOME="$SDK_DIR"
export ANDROID_SDK_ROOT="$SDK_DIR"

if [ ! -d "$SDK_DIR/platforms/android-34" ]; then
  yes | "$SDK_DIR/cmdline-tools/latest/bin/sdkmanager" --sdk_root="$SDK_DIR" --licenses >/dev/null 2>&1 || true
  "$SDK_DIR/cmdline-tools/latest/bin/sdkmanager" --sdk_root="$SDK_DIR" \
    "platform-tools" \
    "platforms;android-34" \
    "build-tools;34.0.0"
fi

echo "=== [5/7] Cloning fresh TatkalAuto repository ==="
cd "$HOME"
git clone "$REPO_URL" "$HOME/TatkalAuto"

# Update global `tatkalauto` command if repo contains termux-build.sh
if [ -n "${PREFIX:-}" ] && [ -f "$HOME/TatkalAuto/termux-build.sh" ]; then
  cp -f "$HOME/TatkalAuto/termux-build.sh" "$PREFIX/bin/tatkalauto"
  chmod +x "$PREFIX/bin/tatkalauto"
elif [ -n "${PREFIX:-}" ] && [ -f "$HOME/TatkalAuto/android-app/termux-build.sh" ]; then
  cp -f "$HOME/TatkalAuto/android-app/termux-build.sh" "$PREFIX/bin/tatkalauto"
  chmod +x "$PREFIX/bin/tatkalauto"
fi

# Enter Android Gradle project directory (handles both repo-root/android-app and standalone ZIP)
if [ -f "$HOME/TatkalAuto/android-app/settings.gradle.kts" ]; then
  PROJECT_DIR="$HOME/TatkalAuto/android-app"
else
  PROJECT_DIR="$HOME/TatkalAuto"
fi
cd "$PROJECT_DIR"
echo "sdk.dir=$SDK_DIR" > local.properties

echo "=== [6/7] Ensuring persistent release keystore ==="
mkdir -p "$KEYSTORE_DIR"
if [ ! -f "$KEYSTORE_FILE" ]; then
  keytool -genkeypair \
    -v \
    -keystore "$KEYSTORE_FILE" \
    -storepass android \
    -keypass android \
    -alias upload \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=TatkalAuto, OU=Mobile, O=TatkalAuto, L=Delhi, S=DL, C=IN" \
    -noprompt
fi

export KEYSTORE_PATH="$KEYSTORE_FILE"
export STORE_PASSWORD="android"
export KEY_ALIAS="upload"
export KEY_PASSWORD="android"

echo "=== [7/7] Building signed Release APK ==="
rm -rf .gradle/configuration-cache
REL_CODE=$(( $(date +%s) - 1765000000 ))
gradle :app:clean :app:assembleRelease \
  -Pandroid.aapt2FromMavenOverride="$PREFIX/bin/aapt2" \
  -PappVersionCode="$REL_CODE" \
  -PappVersionName="1.2.0" \
  --no-daemon \
  --no-configuration-cache \
  --stacktrace

APK_SRC="$PROJECT_DIR/app/build/outputs/apk/release/app-release.apk"
SAVED_PATH=""

if mkdir -p "$OUTPUT_DIR" 2>/dev/null && cp -f "$APK_SRC" "$OUTPUT_DIR/TatkalAuto-release.apk" 2>/dev/null; then
  SAVED_PATH="$OUTPUT_DIR/TatkalAuto-release.apk"
elif [ -d "$HOME/storage/shared" ] && mkdir -p "$HOME/storage/shared/TatkalAuto" 2>/dev/null && cp -f "$APK_SRC" "$HOME/storage/shared/TatkalAuto/TatkalAuto-release.apk" 2>/dev/null; then
  SAVED_PATH="/sdcard/TatkalAuto/TatkalAuto-release.apk"
elif command -v su >/dev/null 2>&1 && su -c "mkdir -p '$OUTPUT_DIR' && cp -f '$APK_SRC' '$OUTPUT_DIR/TatkalAuto-release.apk'" 2>/dev/null; then
  SAVED_PATH="$OUTPUT_DIR/TatkalAuto-release.apk"
elif mkdir -p "/sdcard/Download/TatkalAuto" 2>/dev/null && cp -f "$APK_SRC" "/sdcard/Download/TatkalAuto/TatkalAuto-release.apk" 2>/dev/null; then
  SAVED_PATH="/sdcard/Download/TatkalAuto/TatkalAuto-release.apk"
fi

echo "============================================================"
if [ -n "$SAVED_PATH" ]; then
  echo "SUCCESS! Signed Release APK saved to:"
  echo "$SAVED_PATH"
else
  echo "APK built at: $APK_SRC"
  echo "Run: termux-setup-storage && cp -f $APK_SRC ~/storage/shared/TatkalAuto/TatkalAuto-release.apk"
fi
echo "============================================================"
