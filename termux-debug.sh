#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
umask 077

main() {
    local script_path root log tools sdk staging dist build_counter_file build_num prev_num rel_code rel_version commit_sha apk out apk_out ks_dir ks_file
    script_path="${BASH_SOURCE[0]:-${0:-}}"
    if [[ -n "$script_path" && -f "$script_path" ]]; then
        root="$(cd "$(dirname "$script_path")" && pwd)"
    else
        root="$HOME"
    fi

    # Self-install as global `rail` command in Termux when invoked from a local script file
    if [[ -n "${PREFIX:-}" && -d "$PREFIX/bin" && -n "$script_path" && -f "$script_path" ]]; then
        if [[ "$(realpath "$script_path" 2>/dev/null || echo "")" != "$PREFIX/bin/rail" ]]; then
            cp -f "$script_path" "$PREFIX/bin/rail" 2>/dev/null || true
            chmod +x "$PREFIX/bin/rail" 2>/dev/null || true
        fi
    fi

    log="$HOME/rail-release-build.log"
    exec > >(tee "$log") 2>&1
    trap 'echo "Build failed at line $LINENO. See $log"' ERR

    command -v pkg >/dev/null || { echo "Run this script inside Termux"; exit 1; }
    pkg install -y git openjdk-17 aapt2 wget unzip

    export JAVA_HOME="$PREFIX/lib/jvm/java-17-openjdk"
    export PATH="$JAVA_HOME/bin:$PREFIX/bin:$PATH"
    export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
    export ANDROID_SDK_ROOT="$ANDROID_HOME"

    local repo_url="${REPO_URL:-https://github.com/jatintomar/Rail.git}"
    local branch="${RELEASE_BRANCH:-main}"
    tools="$HOME/.rail-build"
    mkdir -p "$tools" "$ANDROID_HOME/cmdline-tools"
    cd "$tools"

    if [[ "${KEEP_LOCAL:-0}" == "1" && -f "$root/android-app/settings.gradle.kts" ]]; then
        echo "Building local source without remote sync (KEEP_LOCAL=1): $root"
    elif [[ -d "$root/.git" && -f "$root/android-app/settings.gradle.kts" ]]; then
        echo "Syncing repo at $root with origin/$branch..."
        git -C "$root" fetch --depth 1 origin "$branch"
        git -C "$root" checkout -B "$branch" "origin/$branch"
        git -C "$root" reset --hard "origin/$branch"
        git -C "$root" clean -fd android-app/app/build
    else
        rm -rf "$tools"/source.*
        root="$(mktemp -d "$tools/source.XXXXXX")"
        echo "Cloning fresh $repo_url (branch: $branch) into $root..."
        git clone --depth 1 --branch "$branch" "$repo_url" "$root"
    fi

    # Keep global `rail` command updated from freshly synced repo
    if [[ -n "${PREFIX:-}" && -d "$PREFIX/bin" && -f "$root/termux-debug.sh" ]]; then
        cp -f "$root/termux-debug.sh" "$PREFIX/bin/rail" 2>/dev/null || true
        chmod +x "$PREFIX/bin/rail" 2>/dev/null || true
    fi

    commit_sha="$(git -C "$root" rev-parse --short HEAD 2>/dev/null || echo "nogit")"
    echo "Source commit: $commit_sha (branch: $branch)"

    sdk="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
    if [[ ! -x "$sdk" ]]; then
        wget -O sdk.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
        staging="$(mktemp -d "$tools/sdk.XXXXXX")"
        unzip -q sdk.zip -d "$staging"
        mv "$staging/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest"
        rm -rf "$staging" sdk.zip
    fi
    if [[ ! -f "$ANDROID_HOME/platforms/android-34/android.jar" || ! -d "$ANDROID_HOME/build-tools/34.0.0" ]]; then
        yes | "$sdk" --sdk_root="$ANDROID_HOME" --licenses >/dev/null 2>&1 || true
        "$sdk" --sdk_root="$ANDROID_HOME" "platforms;android-34" "build-tools;34.0.0"
    fi
    if [[ ! -x "$tools/gradle-8.7/bin/gradle" ]]; then
        dist=https://services.gradle.org/distributions/gradle-8.7-bin.zip
        wget -O gradle.zip "$dist"
        wget -O gradle.sha256 "$dist.sha256"
        echo "$(cat gradle.sha256)  gradle.zip" | sha256sum -c -
        unzip -qo gradle.zip
        rm -f gradle.zip gradle.sha256
    fi

    ks_dir="$HOME/.tatkalauto-keystore"
    ks_file="$ks_dir/tatkal-release.jks"
    mkdir -p "$ks_dir"
    if [[ ! -f "$ks_file" ]]; then
        echo "Creating persistent release keystore..."
        keytool -genkeypair \
            -v \
            -keystore "$ks_file" \
            -storepass android \
            -keypass android \
            -alias upload \
            -keyalg RSA \
            -keysize 2048 \
            -validity 10000 \
            -dname "CN=TatkalAuto, OU=Mobile, O=TatkalAuto, L=Delhi, S=DL, C=IN" \
            -noprompt
    fi

    export KEYSTORE_PATH="$ks_file"
    export STORE_PASSWORD="android"
    export KEY_ALIAS="upload"
    export KEY_PASSWORD="android"

    cd "$root/android-app"
    printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties
    rm -rf .gradle/configuration-cache "$HOME/.gradle/configuration-cache"

    build_counter_file="$tools/release-build-number"
    build_num=1
    if [[ -f "$build_counter_file" ]]; then
        prev_num="$(cat "$build_counter_file" 2>/dev/null || echo 0)"
        if [[ "$prev_num" =~ ^[0-9]+$ ]]; then
            build_num=$((prev_num + 1))
        fi
    fi
    printf '%s\n' "$build_num" > "$build_counter_file"
    rel_code=$(( $(date +%s) - 1765000000 ))
    if (( rel_code < build_num )); then rel_code=$build_num; fi
    rel_version="1.2.${build_num}-${commit_sha}"
    echo "Building signed Release APK v$rel_version (versionCode=$rel_code)..."

    "$tools/gradle-8.7/bin/gradle" :app:clean :app:assembleRelease \
        -Pandroid.aapt2FromMavenOverride="$PREFIX/bin/aapt2" \
        -PappVersionCode="$rel_code" \
        -PappVersionName="$rel_version" \
        --no-daemon --no-configuration-cache --max-workers=2 --stacktrace

    apk=app/build/outputs/apk/release/app-release.apk
    test -s "$apk"
    out="$HOME/storage/downloads"
    if [[ ! -w "$out" ]]; then
        echo "Downloads unavailable. Run termux-setup-storage to grant access."
        out="$HOME"
    fi
    apk_out="$out/TatkalAuto-v${rel_version}.apk"
    cp -f "$apk" "$apk_out"
    echo "Signed Release APK (v$rel_version, commit $commit_sha) saved to $apk_out"
}

main "$@"
