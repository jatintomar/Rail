#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
umask 077

main() {
    local script_path root log tools sdk staging dist build_counter_file build_num prev_num diag_code diag_version commit_sha apk out apk_out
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

    log="$HOME/rail-debug-build.log"
    exec > >(tee "$log") 2>&1
    trap 'echo "Build failed at line $LINENO. See $log"' ERR

    command -v pkg >/dev/null || { echo "Run this script inside Termux"; exit 1; }
    pkg install -y git openjdk-17 aapt2 wget unzip

    export JAVA_HOME="$PREFIX/lib/jvm/java-17-openjdk"
    export PATH="$JAVA_HOME/bin:$PREFIX/bin:$PATH"
    export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/android-sdk}}"
    export ANDROID_SDK_ROOT="$ANDROID_HOME"

    local repo_url="${REPO_URL:-https://github.com/jatintomar/Rail.git}"
    local branch="${DIAG_BRANCH:-main}"
    tools="$HOME/.rail-build"
    mkdir -p "$tools" "$ANDROID_HOME/cmdline-tools"
    cd "$tools"

    if [[ "${KEEP_LOCAL:-0}" == "1" && -f "$root/android-app/app/src/diagnostic/AndroidManifest.xml" ]]; then
        echo "Building local source without remote sync (KEEP_LOCAL=1): $root"
    elif [[ -d "$root/.git" && -f "$root/android-app/app/src/diagnostic/AndroidManifest.xml" ]]; then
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

    cd "$root/android-app"
    printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties
    rm -rf .gradle/configuration-cache "$HOME/.gradle/configuration-cache"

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
    diag_version="1.1.${build_num}-${commit_sha}-$(date +%m%d.%H%M)-diagnostic"
    echo "Building debug APK version: $diag_version (versionCode=$diag_code)"

    "$tools/gradle-8.7/bin/gradle" :app:clean :app:assembleDiagnostic \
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
    cp -f "$apk" "$apk_out"
    echo "Signed debug APK (v$diag_version, commit $commit_sha) saved to $apk_out"
}

main "$@"
