# BOZORCHA TJ Android APK

This repository builds an Android WebView shell with Capacitor. The APK opens the live BOZORCHA TJ website at:

https://bozorcha-tj.netlify.app

The APK is therefore an online client: an internet connection is required for marketplace pages and Supabase data. It is not an offline copy of the marketplace.

## Build the APK

1. Open the GitHub repository.
2. Select the `android-apk-build` branch.
3. Open **Actions**.
4. Select **BOZORCHA TJ — Android APK**.
5. Press **Run workflow** and choose `android-apk-build`.
6. Wait for the workflow to finish successfully.
7. Open the completed run and download the `BOZORCHA-TJ-Android-APK` artifact ZIP.
8. Extract `app-debug.apk` from the ZIP.

## Install on Android

1. Transfer `app-debug.apk` to the phone, or download it directly.
2. Open the APK file.
3. If Android asks, allow installation from this source.
4. Press **Install**, then **Open**.

This debug APK is for testing and direct installation. A signed release APK/AAB for Play Store distribution should be prepared separately with a protected signing key. Never commit a keystore or signing password to this repository.
