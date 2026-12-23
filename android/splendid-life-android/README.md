# Splendid Life Android port (ARM64)

This project wraps the original bundled Cocos Creator HTML5 game in Android System WebView. It does not emulate Linux and does not ship the x86_64 Electron runtime. The complete game folder (including its original assets and the existing `port/` customizations) is copied unchanged into `app/src/main/assets/game/`.

## Build

Requirements: JDK 17, Android SDK Platform 35, Android Build Tools 35.0.0, and Gradle 8.9 or compatible.

```bash
gradle assembleDebug
```

APK output:
`app/build/outputs/apk/debug/app-debug.apk`

Install with:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## Runtime notes

- The app runs the bundled game at a private HTTPS-like origin intercepted by `WebViewClient`; game assets are served from Android assets.
- Requests to any other host are blocked. The app has no INTERNET permission.
- WebView DOM storage is enabled so the game's localStorage-based language and save data can persist.
- The original game is portrait-oriented and the Activity is locked to portrait.
- This is a first ARM64 Android wrapper build source. Actual device validation is still required for WebGL rendering, audio, touch input, save persistence, and Android WebView compatibility.

Or run `./build.sh` to check the build prerequisites and build the debug APK.
