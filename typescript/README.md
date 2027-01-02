# Baby Tracker app

A phone app in React and TypeScript, built with Vite. It keeps its records in a database on the phone, and needs no server.

```bash
npm install
npm run dev
```

It opens at http://localhost:5173 in a browser, which is enough for most work. To run it on a phone, see [On a phone](#on-a-phone).

In the browser, a stand-in for the phone's database keeps the records in the browser's own storage. It is for made-up data only, and is left out of built apps, so `npm run preview` can't open a household. Use one tab at a time: each has its own copy, and the last to save wins. To start again, clear the site's data in the browser.

## Layout

| Path | What is in it |
| --- | --- |
| `src/household/` | The on-phone database and the shape of records. No React |
| `src/*.ts` | Rules for households, people and forms |
| `src/*.tsx` | Screens. They never use the database directly |
| `capacitor.config.ts` | Settings for both phone apps |
| `android/`, `ios/` | The Android Studio and Xcode projects |

## On a phone

Everything here is free, and needs a Mac.

### Android, the first time

1. Install [Android Studio](https://developer.android.com/studio) 2026.1.4 or later. Open it once and accept the standard setup, which downloads the Android SDK and makes a virtual phone. If there is no virtual phone, add one in **Device Manager**.
2. Tell the terminal where the SDK and Java are, then open a new terminal:

   ```bash
   echo 'export ANDROID_HOME="$HOME/Library/Android/sdk"' >> ~/.zshrc
   ```

   ```bash
   echo 'export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"' >> ~/.zshrc
   ```

The first build downloads over a gigabyte, so it can take ten minutes or more. Later ones take seconds.

### iPhone, the first time

1. Install Xcode 27 or later from the App Store. Open it once and accept its licence. Until then, `git` stops working too.
2. Download the iPhone simulator, which is several gigabytes:

   ```bash
   xcodebuild -downloadPlatform iOS
   ```

### Running it

Keep `npm run dev` running in one terminal. In another, run one of these, and choose a phone from the list:

```bash
npm run android
```

```bash
npm run ios
```

The command stays open while the app uses your Mac. Changes to a screen appear on the phone when you save. Press Ctrl+C to stop it, and run it again only after changing something in `android/`, `ios/` or `capacitor.config.ts`, or adding a plugin.

`npm run android` also works with a real phone on a USB cable, with [USB debugging](https://developer.android.com/studio/debug/dev-options) on.

The app loaded this way needs the Mac. To install one that works by itself, like a released app, leave out `--url`:

```bash
npm run build && npx cap run android
```

```bash
npm run build && npx cap run ios
```

### Two apps

These commands install **Baby Tracker Dev**, a separate app with its own records. Release builds are called **Baby Tracker**. Both can be on one phone.

### The app identifier

`com.example.babytracker` is a placeholder, and the stores don't accept it. Phones treat a new identifier as a new app, without the old one's records, so choose the real one before publishing or keeping real records. It is in:

- `capacitor.config.ts`
- `android/app/build.gradle`, and `strings.xml` and `MainActivity.java` under `android/app/src/main/`. Move `MainActivity.java` to a folder that matches
- `ios/App/App.xcodeproj/project.pbxproj`, twice: once ending in `.dev`

### Usage reports

Capacitor's command-line tool reports anonymous usage to its makers. The `npm run` commands above turn that off. To turn it off for `npx cap` too:

```bash
npx cap telemetry off
```

None of this is in the app itself.

## Design guide

[`src/theme.ts`](src/theme.ts) is the one place for fonts, text sizes, colors (light and dark), spacing and corners. Edit a value there and it changes across the app. Components use those values by role, such as `primary` or `h1`, and never contain their own.

## Linter

```bash
npm run lint
```

[oxlint](https://oxc.rs) checks the app and its tests, and any warning is a failure. With `oxlint-tsgolint` it also reads the types, which is how it finds a forgotten `await`. The settings are in [`.oxlintrc.json`](.oxlintrc.json).

Code explains itself, so a rule of our own in [`no-comments.ts`](no-comments.ts) rejects comments. The files listed under `overrides` are older than that rule. Take a file off the list once its comments are gone, and never add one.

## Tests

Tests live in `tests`, split by type. Unit and integration tests use Vitest, and acceptance tests use Playwright.

```bash
npm test                    # unit and integration
npm run test:unit
npm run test:integration
npm run test:acceptance
```

Playwright starts the dev server itself, on port 5174. Every test has its own browser profile, so your own data is never touched. They need Playwright's browser installed once:

```bash
npx playwright install chromium
```
