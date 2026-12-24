import { Capacitor, registerPlugin } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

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
const LOCATION_UNAVAILABLE_MESSAGE = "Location unavailable. Check location permissions or services.";

const requestLocationNotificationPermission = async (): Promise<boolean> => {
  if (Capacitor.getPlatform() !== "android") {
    return true;
  }

  const permission = await LocalNotifications.checkPermissions();
  if (permission.display === "granted") {
    return true;
  }
  if (permission.display === "denied") {
    return false;
  }
  return (await LocalNotifications.requestPermissions()).display === "granted";
};

const toLocationFix = (location: Location): LocationFix => {
  if (
    typeof location.accuracy !== "number" ||
    !Number.isFinite(location.accuracy) ||
    location.accuracy < 0 ||
    typeof location.time !== "number" ||
    !Number.isFinite(location.time)
  ) {
    throw new Error("Location fix is missing accuracy or time.");
  }
  return {
    lat: location.latitude,
    lng: location.longitude,
    accuracy: location.accuracy,
    time: location.time,
    ...(location.altitude === null ? {} : { alt: location.altitude }),
  };
};

export const startLocationTracking = async (
  onFix: (fix: LocationFix) => void,
  onError: (message: string) => void,
): Promise<StopLocationTracking> => {
  if (Capacitor.isNativePlatform()) {
    if (!(await requestLocationNotificationPermission())) {
      throw new Error("Enable notifications for this app in Android settings before recording.");
    }

    const watcherId = await BackgroundGeolocation.addWatcher(
      {
        backgroundMessage: "Unfogged is recording location.",
        backgroundTitle: "Recording location",
        requestPermissions: true,
        stale: false,
      },
      (location, error: CallbackError | undefined) => {
        if (error) {
          onError(LOCATION_UNAVAILABLE_MESSAGE);
          return;
        }
        if (location) {
          let fix: LocationFix;
          try {
            fix = toLocationFix(location);
          } catch {
            onError("Could not read location fix.");
            return;
          }
          onFix(fix);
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
    () => {
      onError(LOCATION_UNAVAILABLE_MESSAGE);
    },
  );

  return async () => {
    navigator.geolocation.clearWatch(watcherId);
  };
};
