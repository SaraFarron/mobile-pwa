# Hello PWA

A small app for learning new words or hieroglyphs, built as an installable, offline-capable Progressive Web App on a Preact + TypeScript + Vite foundation. Users can:

- study the built-in lesson sets (listed on the home screen), either as flip cards or by matching words to translations;
- create their own sets ("Создать свои карточки") and see them on the home screen under "Мои наборы". Sets are saved in `localStorage` on the device.

The usage flow follows the screenshots in `data/` (not tracked by git). Lesson vocabulary is placeholder content in `src/data/lessons.ts`.

## Stack

- [Preact](https://preactjs.com/) with Hooks
- TypeScript
- Vite with `@preact/preset-vite`
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (manifest, icons, Workbox service worker)
- Plain CSS
- Vitest with jsdom

## Requirements

- Node.js LTS (22.12 or newer; 24 LTS recommended)
- npm (bundled with Node.js)

No other local tools are required for the PWA. The Android APK has its own requirements, listed in [Build and install the Android APK](#build-and-install-the-android-apk).

## Getting started

```sh
npm install
```

## Scripts

| Command                  | Description                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `npm run dev`            | Start the Vite dev server on `0.0.0.0:5173` (reachable from the LAN).                        |
| `npm run build`          | Type-check with `tsc`, then produce the production build in `dist/`.                         |
| `npm run preview`        | Serve the production build on `0.0.0.0:4173`. Use this to test the PWA.                     |
| `npm run test`           | Run the Vitest suite once.                                                                   |
| `npm run build:android`  | Type-check, then build `dist/` for the APK (no service worker or manifest).                  |
| `npm run cap:sync`       | Copy `dist/` into the Android project. Run `build:android` first, or use `android:debug`.    |
| `npm run android:debug`  | Build for Android, sync, and build the debug APK.                                            |

## Project structure

```
index.html              Vite entry HTML (theme color, icon links, viewport)
vite.config.ts          Vite, Preact, PWA plugin, Vitest configuration
capacitor.config.ts     Capacitor app ID, name and web directory (Android APK)
android/                Generated Capacitor Android project (build outputs are ignored)
tsconfig.json           TypeScript configuration
public/icons/           App icons (192, 512, maskable 512, Apple touch icon 180)
src/
├── components/
│   ├── deck-list.tsx   Paginated list of sets (5 per page)
│   └── layout.tsx      Hamburger menu, side drawer and screen wrapper
├── data/
│   └── lessons.ts      Built-in lesson sets (placeholder content)
├── lib/
│   └── decks.ts        Set types and localStorage persistence
├── screens/            One component per screen from the usage flow
├── styles/
│   └── global.css      Layout, tiles (green = static, orange = clickable)
├── app.tsx             Root component: screen state and navigation
└── main.tsx            Renders the app into #app and loads styles
tests/
└── app.test.tsx        User-flow tests (create set, study cards, match)
```

## Opening the app on a phone (same Wi-Fi)

1. Start the dev server on your computer:

   ```sh
   npm run dev
   ```

2. Note the **Network** address printed in the terminal, for example `http://192.168.0.121:5173/`.
3. Make sure your firewall allows inbound connections on port 5173 (on Linux, e.g. `sudo ufw allow 5173/tcp` if `ufw` is active).
4. Open that address in the browser on your phone. The phone and computer must be on the same Wi-Fi network.

Note that the dev server does **not** register the service worker, so installing and offline testing require the production build (see below).

## Testing installation and offline mode

Installation and offline behaviour must be tested against the production build:

```sh
npm run build
npm run preview
```

Then open the **Network** address shown by `npm run preview` (port 4173) on the phone.

### Important: HTTPS requirement

Browsers only allow service workers and PWA installation on **secure origins**: HTTPS, or `localhost` on the computer itself. A plain `http://192.168.x.x:4173` address is not secure, so:

- **Android Chrome** will open the app but will not offer install or offline support over plain HTTP.
- **iOS Safari** will not register the service worker over plain HTTP, so there is no offline support and no proper standalone install.

See the [iOS](#install-on-ios) and [Android](#install-on-android) sections below for how to get an HTTPS URL for testing.

## Install on Android

Requires HTTPS (see above) or the Chrome development flag described below.

1. Open the app URL in Chrome.
2. Open the Chrome menu (three dots) and choose **Install app** (or **Add to Home screen**).
3. Confirm. The app opens in its own window with the icon on the home screen.

**Quick option for plain-HTTP LAN testing (development only):**

1. On the phone, open `chrome://flags/#unsafely-treat-insecure-origin-as-secure`.
2. Set it to **Enabled**, add your app origin, for example `http://192.168.0.121:4173`, and restart Chrome.
3. Reload the app and install it as above.

## Install on iOS

Requires HTTPS. Safari on iOS will only register the service worker on a secure origin.

1. Open the HTTPS app URL in **Safari** (not Chrome, which on iOS cannot install PWAs).
2. Tap the **Share** button, then **Add to Home Screen**.
3. Confirm. The app opens in standalone mode from the home screen.

**Practical HTTPS option for local testing: Cloudflare quick tunnel**

A quick tunnel gives you a temporary public HTTPS URL that forwards to your local server. It needs no account for quick tunnels.

```sh
npm run build
npm run preview
# in a second terminal:
npx cloudflared tunnel --url http://localhost:4173
```

Open the `https://….trycloudflare.com` URL printed by `cloudflared` in Safari. If Vite rejects the tunnel hostname with a "blocked request" message, add that hostname to `preview.allowedHosts` in `vite.config.ts`. Quick tunnel URLs change each run and are intended for testing only.

Alternatives: deploy the `dist/` folder to any static host with HTTPS (for example Netlify, Cloudflare Pages or GitHub Pages), or use `mkcert` with a local HTTPS setup.

## Testing offline functionality

1. Build and preview the app (`npm run build`, `npm run preview`).
2. Open the app on the device (over HTTPS, see above) and wait for it to load fully. This first successful load caches the app shell and static assets through the service worker.
3. Close the tab, or (if installed) close the app.
4. Turn on airplane mode, or disable Wi-Fi and mobile data.
5. Launch the app again (from the home screen icon or the URL). It should load and show the counter, because the service worker serves the cached files.

On desktop Chrome you can also check via DevTools → **Application** → **Service Workers** and **Cache Storage**, or tick **Offline** in the **Network** tab and reload.

Updates: the service worker is set to `autoUpdate`. After you rebuild and deploy, the next load fetches the new version in the background and it is used on the following load.

## Build and install the Android APK

The APK contains the production frontend, so it runs without internet access. It declares no permissions.

Requirements (already set up on this machine): JDK 21, and the Android SDK with platform 36 and build-tools 36.0.0. `android/local.properties` points Gradle at the SDK.

### Build

From the project root:

```sh
npm run android:debug
```

This builds the frontend, copies it into the Android project, and builds the debug APK:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Install on the phone

1. On the phone, enable **Developer options** and **USB debugging** (once per phone).
2. Connect the phone with a USB cable and unlock it. If a prompt asks to **Allow USB debugging**, accept it.
3. Check that the phone is listed as `device`, not `unauthorized`:

   ```sh
   adb devices
   ```

4. Install the APK. The `-r` flag replaces the installed version and keeps its saved sets:

   ```sh
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```

5. Launch the app (or tap **Preact PWA** in the app list):

   ```sh
   adb shell monkey -p com.example.preactpwa -c android.intent.category.LAUNCHER 1
   ```

### Update after changes

Run `npm run android:debug`, then the `adb install -r` and launch commands again. Each run rebuilds the frontend, so the APK always matches the current code.

### Check offline mode

Turn on airplane mode, then launch the app from its icon. It should load and work with the bundled files.

### Troubleshooting

- **`unauthorized` in `adb devices`:** accept the USB debugging prompt on the phone, then run `adb devices` again.
- **`INSTALL_FAILED_UPDATE_INCOMPATIBLE`:** the installed app was signed by a different computer. Remove it with `adb uninstall com.example.preactpwa`, which also deletes its saved sets on the phone, then install again.
- **Copied `dist/` with the service worker:** after a plain `npm run build`, `npm run cap:sync` copies the browser build into the APK. Use `npm run android:debug` instead.

## Additional tools

None are required. Optional helpers:

- `cloudflared` (only if you want the iOS HTTPS tunnel above)
- Chrome DevTools on the desktop (for inspecting the service worker and manifest)

Android Studio, Xcode, emulators and simulators are **not** needed. The Android APK build needs the JDK and Android SDK listed in [Build and install the Android APK](#build-and-install-the-android-apk).

## Verification

- `npm run test`: Vitest tests covering the home screen, creating and studying a set, the set editor, paging through long set lists, empty lessons, and the matching check.
- `npm run build`: type-checks and produces the production build with the service worker (`dist/sw.js`) and manifest (`dist/manifest.webmanifest`).
