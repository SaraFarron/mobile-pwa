---
name: android-apk-upgrade
description: Bump the app version and build a new debug Android APK for the Capacitor project in mobile-pwa, then install it on a connected phone. Use when the user asks to create a new APK, bump or upgrade the app version, make a new build for the phone, or install an upgraded version.
---

# Upgrade the app version and build a new APK

Works in the project root (`/home/sara/Projects/mobile-pwa`). The app version lives in three places, and the bump script keeps them in sync:

- `package.json` and `package-lock.json`: `version` (for example `0.1.1`)
- `android/app/build.gradle`: `versionName` (same semver as above) and `versionCode` (integer, always incremented)

`versionCode` must increase on every build. Android refuses to install an APK with a lower or equal code over an existing install.

## Inputs

- Bump kind: `patch` (default), `minor`, `major`, or an explicit `x.y.z` that is higher than the current version.
- If the user gives no kind, use `patch` and say so in the report.

## Steps

1. **Check prerequisites.** `android/local.properties` must exist (it points Gradle at the SDK). If it is missing, stop and report it. Do not install the JDK or SDK.
2. **Bump the version.** Run from the project root:
   ```sh
   node .claude/skills/android-apk-upgrade/bump-android-version.mjs <patch|minor|major|x.y.z>
   ```
   It prints the old and new `version`, and the old and new `versionCode`. It exits with an error for an unknown kind or for a version that is not higher than the current one.
3. **Run the tests.** `npm test` must pass. If it fails, stop and report the failure. The version bump stays in the files, so say so.
4. **Build the APK.** `npm run android:debug`. The first run after a change takes a few minutes. If the build fails, report the last lines of output. Do not retry blindly.
5. **Verify the APK version.** Read the version back from the built APK:
   ```sh
   APK=android/app/build/outputs/apk/debug/app-debug.apk
   "$(sed -n 's/^sdk.dir=//p' android/local.properties)/build-tools/36.0.0/aapt" dump badging "$APK" | grep "^package:"
   ```
   The `versionCode` and `versionName` must match the bump. If they do not, the build used stale files; report it.
6. **Install on the phone, only if one is connected.**
   - Run `adb devices`. Install only if a device is listed as `device`.
   - Install over the existing app with `adb install -r "$APK"`. This keeps the saved sets.
   - If the output says `INSTALL_FAILED_VERSION_DOWNGRADE`, the phone has a higher version. Report it and stop.
   - If the device shows `unauthorized`, or no device is listed, skip the install and tell the user the command to run.
   - Never uninstall the app on the phone without asking. Uninstalling deletes its saved sets.
   - If the install succeeds, launch the app: `adb shell monkey -p com.example.preactpwa -c android.intent.category.LAUNCHER 1`.
7. **Report.** Include:
   - the old and new `version` and `versionCode`;
   - the APK path;
   - the test result;
   - the install result, or the reason it was skipped.

## Rules

- Build debug APKs only. Release signing is not configured, so do not add keystores or signing config.
- Do not commit, tag, or push unless the user asks. The bump leaves uncommitted changes in `package.json`, `package-lock.json`, and `android/app/build.gradle`.
- Do not change `src/`, `tests/`, or other app code as part of this flow.
- Do not reinstall or uninstall anything on the phone without the user's OK, unless the step above already covers it.
