# Task Flow - Compact Android App

This project is a native Android wrapper for the Task Flow web app. It uses a WebView to load the app from local assets, ensuring it works offline and remains compact.

## Project Structure

- `android/`: Native Android project source code.
- `android/app/src/main/assets/www/`: Web application files (HTML, CSS, JS).
- `README.md`: Project documentation.

## How to Run Locally (Web)

To test the web application in your browser before building the APK:

1. Navigate to the assets directory:
   ```bash
   cd android/app/src/main/assets/www
   ```
2. Open `index.html` in any modern web browser.
3. Alternatively, use a local server like `live-server` or `python -m http.server`.

## How to Build the APK

To build the Android APK, you need the Android SDK installed.

1. Open a terminal in the `android/` directory:
   ```bash
   cd android
   ```
2. Run the Gradle build command:
   ```bash
   ./gradlew assembleRelease
   ```
   (On Windows, use `gradlew.bat assembleRelease`)

3. Once the build is complete, you will find the APK in:
   `android/app/build/outputs/apk/release/app-release-unsigned.apk`

## Finding the APK

After building, the final APK will be copied to the project root as `TaskFlow.apk` for easy access.

---

### Requirements Met:
- ✅ Native Android WebView wrapper.
- ✅ Web files bundled in assets.
- ✅ JavaScript and Local Storage enabled.
- ✅ Custom launcher icon.
- ✅ No Expo or React Native dependencies.
- ✅ Compact and offline-ready.
