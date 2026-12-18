import { Capacitor, registerPlugin } from "@capacitor/core";

import type { BackgroundGeolocationPlugin, Location, CallbackError } from "@capacitor-community/background-geolocation";

export interface LocationFix {
  lat: number;
  lng: number;
  accuracy: number;
  time: number;
  alt?: number;
}

export type StopLocationTracking = () => Promise<void>;

const BackgroundGeolocation = registerPlugin<BackgroundGeolocationPlugin>("BackgroundGeolocation");

const toLocationFix = (location: Location): LocationFix => ({
  lat: location.latitude,
  lng: location.longitude,
  accuracy: typeof location.accuracy === "number" && Number.isFinite(location.accuracy) ? location.accuracy : 0,
  time: location.time ?? Date.now(),
  ...(location.altitude === null ? {} : { alt: location.altitude }),
});

export const startLocationTracking = async (onFix: (fix: LocationFix) => void): Promise<StopLocationTracking> => {
  if (Capacitor.isNativePlatform()) {
    const watcherId = await BackgroundGeolocation.addWatcher(
      {
        backgroundMessage: "Unfogged is recording location.",
        backgroundTitle: "Recording location",
        requestPermissions: true,
        stale: false,
      },
      (location, error: CallbackError | undefined) => {
        if (error) {
          throw error;
        }
        if (location) {
          onFix(toLocationFix(location));
        }
      },
    );

    return async () => {
      await BackgroundGeolocation.removeWatcher({ id: watcherId });
    };
  }

  const watcherId = navigator.geolocation.watchPosition(
    (position) => {
      onFix({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        time: position.timestamp,
        ...(position.coords.altitude === null ? {} : { alt: position.coords.altitude }),
      });
    },
    (error) => {
      throw error;
    },
  );

  return async () => {
    navigator.geolocation.clearWatch(watcherId);
  };
};
