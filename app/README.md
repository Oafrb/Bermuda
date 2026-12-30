# The apps

The same game as the web page, wrapped for players who download it. The game's own files are copied in as they are; `BermudaApp` tells the game that it is an app (see `APP` in `game.js`).

- `desktop/`: Windows and Linux, on Electron. `npm ci && node build.js`, then zip what is in `out/`
- `android/`: Android 8 and later. `./gradlew assembleRelease`, then sign the APK. Raise `NUMBER` in `build.gradle` for every release
- `check/`: opens a finished app and checks it. The `Apps` workflow does this on Windows and on an Android emulator

The Android signing key is not in this repository, and must never be. Without the same key, players can't update.
