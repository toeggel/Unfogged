# Unfogged PWA

Unfogged is a Progressive Web App (PWA) designed to help users explore their surroundings by visualizing areas they have visited over time. The app features a "fog of war"-style map that reveals visited areas while keeping unvisited areas obscured, encouraging mindful exploration.

## Features

- Interactive map with "fog of war" effect (Leaflet + React-Leaflet)
- Tracks your location (with permission) and reveals visited areas
- Graduated fog rings around revealed areas fade out from the clear zone
- Date filter to control which routes contribute to the revealed area
- Import GPX workout files to reveal past routes
- Offline-first: stores your visit history locally (IndexedDB via localForage)
- Mobile-first, installable as a PWA
- Fast, lightweight, and privacy-friendly

## Getting Started

To get started with the Unfogged PWA, follow these steps:

1. Install dependencies:

   ```
   npm install
   ```

2. Run the development server:

   ```
   npm run dev
   ```

3. Open your browser:  
   Navigate to `http://localhost:5173` to view the application.

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/) via `@tailwindcss/vite`
- [Leaflet](https://leafletjs.com/) & [React-Leaflet 5](https://react-leaflet.js.org/)
- [Turf.js](https://turfjs.org/) for geospatial math (buffer, union, difference)
- [localForage](https://localforage.github.io/localForage/) for offline storage (IndexedDB)
- [Capacitor 8](https://capacitorjs.com/) for Android packaging
- [Prettier](https://prettier.io/) for code formatting

## Fog Logic

- Routes are buffered (~40 m) and merged into a single revealed area, subtracted from a world-covering fog polygon.
- Graduated fog rings surround each route, ordered by recency, creating a soft edge.
- A date-range filter lets you control which routes are included.
- GPX files can be imported alongside the bundled workout routes.
- All computation runs locally in the browser for privacy.
- Map tile caching for full offline use is planned.

## Development Notes

- Uses React 19, Vite 7, TypeScript (strict), and ES modules.
- Offline-first: all data is stored in the browser via localForage (IndexedDB).
- PWA installable on mobile and desktop.
- Run `npm run format` (Prettier, `printWidth: 120`) before finishing edits.
- To format staged files automatically before committing, run `git config --local core.hooksPath .githooks` after cloning.
  On Unix, also run `chmod +x .githooks/pre-commit` if needed. Pull requests check formatting only for changed files.

## Deployment

- Static build can be deployed to GitHub Pages or Azure Static Web Apps.

## Capacitor & Android Build

- **Capacitor Setup:**
  Run `npx cap sync android` to sync your web app with the native Android project.

- **Generate APK:**
  Use Gradle or Docker to build the APK:

  ```sh
  cd android
  ./gradlew assembleDebug
  ```

  or with Docker:

  ```sh
  docker build -t android-build .
  docker run --rm -v /path/to/your/project:/app android-build ./gradlew assembleDebug
  ```

- **Android SDK:**
  Ensure required SDK components are installed. Accept licenses and install missing packages using:

  ```sh
  sdkmanager --licenses
  sdkmanager "build-tools;35.0.0" "platforms;android-36"
  ```

- **Install on Device:**
  Locate the APK in `android/app/build/outputs/apk/debug/` and install via USB or `adb install`.

## Updating the APK After React Code Changes

If you change any code in your React app and want to generate a new APK for Android using Capacitor, follow these steps:

1. **Build your React app:**

   ```sh
   npm run build:android
   ```

   This updates the root-based web assets required by Capacitor.

2. **Sync the build with Capacitor:**

   ```sh
   npx cap sync android
   ```

   This copies your latest web assets into the native Android project.

3. **Build the APK:**
   - Using Gradle:
     ```sh
     cd android
     ./gradlew assembleDebug
     ```
   - Or open Android Studio and build/run the project.
     ```sh
     npx cap open android
     ```

4. **Install the APK on your device:**
   - Find the APK in `android/app/build/outputs/apk/debug/`
   - Install via USB or with:
     ```sh
     adb install path/to/app-debug.apk
     ```
