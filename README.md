# Kinetica

**English** | [Русский](README.ru.md)

A 2D physics sandbox: build structures and watch them move.

A personal project under active development, built with substantial AI assistance. The first publication is planned as a **prerelease**; compatibility with every device is not guaranteed.

![Kinetica interface](docs/images/Kinetica-preview.jpg)

## Download

Open [Releases](https://github.com/Xirikai/kinetica/releases) and download **Kinetica-Windows-v1.0.zip**. Extract the ZIP and run the EXE inside. End users do not need Node.js.

The same release includes a separate ZIP containing a test Android APK. Extract it on your phone and open the APK. Android 7 or newer is required.

GitHub's **Source code** downloads contain the development sources. The ready-to-run applications are in the platform ZIPs. Download links will become available after the repository and its first release are published.

## Features

- Boxes, balls, beams, triangles, and fixed platforms.
- Wood, rubber, and metal with different physical properties.
- Collisions, springs, rigid distance constraints, and impulses.
- Adjustable gravity, lateral acceleration, and simulation speed.
- Domino, bridge, pendulum, and starter scenes.
- Named saves, autosave, and JSON import/export.
- Mouse and touch controls, zooming, and Windows/Android builds.

## Run from source

Requirements: Node.js 22+.

```powershell
npm ci
npm run prepare:web
npm run preview
```

Preview: http://127.0.0.1:3015. For a separate Windows application window, run `npm run setup`, then `npm start`.

If npm did not run Electron's installation script automatically, `npm run setup` downloads the official runtime.

## Build for Windows

```powershell
npm run setup
npm run build:windows
```

The output is saved to `release/`.

## Android

Requirements: JDK 21, Android SDK 36, and the `JAVA_HOME` and `ANDROID_HOME` environment variables. After `npm ci`, run:

```powershell
npm run android:sync
./android/gradlew.bat -p android --no-daemon assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`. This uses a debug signature for testing. Never commit signing keys to Git. Updating an Android application requires the same signing key and `applicationId`; export your data before uninstalling an existing version.

## Checks

```powershell
npm test
```

All nine physics and scene-format checks passed. They cover collisions, presets, save/restore, invalid imports, fixed objects, and reversed gravity. The interface was previously checked at desktop and phone viewport sizes.

GitHub Actions checks are configured to run after publication. Successful local checks do not imply that the not-yet-run GitHub workflows have passed.

## Data and limitations

- Up to 200 bodies and 300 constraints per scene.
- This is a game physics model, not an engineering calculation tool.
- Scenes are transferred through JSON files; automatic synchronization is not implemented.
- The Android APK is a test build and has not been tested on a physical phone.
- The EXE is not code-signed. Automatic updates are not implemented.

Scenes are saved locally. Use JSON export/import to transfer them. Uninstalling the application may remove local saves.

## Development process

The author selected features, tested workflows, identified usability issues, and refined requirements. AI produced a substantial part of the code, documentation, and technical decisions. This is a learning project; independent expertise in every technology used is not claimed.

## Feedback

When opening an Issue, include the steps to reproduce, expected and actual behavior, the application version, and your Windows or Android version. Do not attach personal backups, passwords, or keys.

## Licenses

Original project code is licensed under [MIT](LICENSE). Third-party components retain their own licenses: see [THIRD-PARTY.md, in Russian](THIRD-PARTY.md) and the notices in `licenses/`. Dependency versions are recorded in `package-lock.json`.

Supporting build and user guides are currently in Russian.
