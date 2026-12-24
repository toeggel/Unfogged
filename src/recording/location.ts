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

const locationErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = error.code;
    if (
      code === 1 ||
      code === "PERMISSION_DENIED" ||
      code === "LOCATION_PERMISSION_DENIED" ||
      code === "NOT_AUTHORIZED"
    ) {
      return "Location permission denied. Enable location permission for this app.";
    }
    if (code === 2 || code === "POSITION_UNAVAILABLE") {
      return "Location services unavailable. Enable location services and retry.";
    }
    if (code === 3) {
      return "Waiting for location. Check that location services are enabled.";
    }
  }
  if (typeof GeolocationPositionError !== "undefined" && error instanceof GeolocationPositionError) {
    if (error.code === 1) {
      return "Location permission denied. Enable location permission for this app.";
    }
    if (error.code === 2) {
      return "Location services unavailable. Enable location services and retry.";
    }
  }
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes("permission") || message.includes("authorized")) {
      return "Location permission denied. Enable location permission for this app.";
    }
  }
  return "Location unavailable. Enable location services and retry.";
};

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
          onError(locationErrorMessage(error));
          return;
        }
        if (location) {
          try {
            onFix(toLocationFix(location));
          } catch (fixError: unknown) {
            onError(locationErrorMessage(fixError));
          }
          return;
        }
        onError("Waiting for location. Enable location services and retry.");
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
      onError(locationErrorMessage(error));
    },
  );

  return async () => {
    navigator.geolocation.clearWatch(watcherId);
  };
};
