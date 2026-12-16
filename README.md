# Hello PWA

Minimal Preact + TypeScript + Vite foundation for an installable, offline-capable Progressive Web App. It contains one screen (a heading, a description, and a counter with an "Increment" button) and no product functionality.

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

No other local tools are required.

## Getting started

```sh
npm install
```

## Scripts

| Command           | Description                                                                 |
| ----------------- | --------------------------------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server on `0.0.0.0:5173` (reachable from the LAN).       |
| `npm run build`   | Type-check with `tsc`, then produce the production build in `dist/`.        |
| `npm run preview` | Serve the production build on `0.0.0.0:4173`. Use this to test the PWA.    |
| `npm run test`    | Run the Vitest suite once.                                                  |

## Project structure

```
index.html              Vite entry HTML (theme color, icon links, viewport)
vite.config.ts          Vite, Preact, PWA plugin, Vitest configuration
tsconfig.json           TypeScript configuration
public/icons/           App icons (192, 512, maskable 512, Apple touch icon 180)
src/
├── components/
│   └── counter.tsx     Counter component (useState)
├── styles/
│   └── global.css      Layout and base styles
├── app.tsx             Root component (heading, description, counter)
└── main.tsx            Renders the app into #app and loads styles
tests/
└── app.test.tsx        Counter behaviour tests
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

## Additional tools

None are required. Optional helpers:

- `cloudflared` (only if you want the iOS HTTPS tunnel above)
- Chrome DevTools on the desktop (for inspecting the service worker and manifest)

Android Studio, Xcode, Android SDK, emulators, simulators and Capacitor are **not** needed for this project.

## Verification

- `npm run test`: 3 Vitest tests covering the initial value of zero, a single increment, and multiple increments.
- `npm run build`: type-checks and produces the production build with the service worker (`dist/sw.js`) and manifest (`dist/manifest.webmanifest`).
