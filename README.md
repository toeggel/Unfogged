# Unfogged PWA

Unfogged is a Progressive Web App (PWA) designed to help users explore their surroundings by visualizing areas they have visited over time. The app features a "fog of war"-style map that reveals visited areas while keeping unvisited areas obscured, encouraging mindful exploration.

## Features

- Interactive map with "fog of war" effect (Leaflet + React-Leaflet)
- Tracks your location (with permission) and reveals visited areas
- Areas not visited for a while become fogged again
- Frequently visited places stay bright and visible
- Offline-first: stores your visit history and map data locally (IndexedDB via localForage)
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

- [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) (planned)
- [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/)
- [localForage](https://localforage.github.io/localForage/) for offline storage
- [ESLint](https://eslint.org/) for code quality

## Fog Logic (Planned)

- Areas are “unfogged” as you visit them.
- Areas fade back to fog if not visited for a configurable time.
- Heatmap/brightness for frequently visited places.
- All logic runs locally for privacy.

## Development Notes

- Uses modern React (v19+), Vite, and ES modules.
- Offline-first: all data is stored in the browser.
- Map tiles and data caching for offline use (planned).
- PWA installable on mobile and desktop.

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
   npm run build
   ```

   This updates your production-ready web assets.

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
