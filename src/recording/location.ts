import { Capacitor, registerPlugin } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";

import type { BackgroundGeolocationPlugin } from "@capacitor-community/background-geolocation";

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

export const startLocationTracking = async (
  onFix: (fix: LocationFix) => void,
  onError: (message: string) => void,
): Promise<StopLocationTracking> => {
  if (!Capacitor.isNativePlatform()) {
    const watcherId = navigator.geolocation.watchPosition(
      ({ coords, timestamp }) =>
        onFix({
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy,
          time: timestamp,
          alt: coords.altitude ?? undefined,
        }),
      () => onError(LOCATION_UNAVAILABLE_MESSAGE),
    );
    return async () => navigator.geolocation.clearWatch(watcherId);
  }

  if ((await LocalNotifications.requestPermissions()).display !== "granted") {
    throw new Error("Enable notifications for this app in Android settings before recording.");
  }

  const watcherId = await BackgroundGeolocation.addWatcher(
    {
      backgroundMessage: "Unfogged is recording location.",
      backgroundTitle: "Recording location",
      requestPermissions: true,
      stale: false,
    },
    (location, error) => {
      if (error) {
        onError(LOCATION_UNAVAILABLE_MESSAGE);
      } else if (location?.time != null) {
        onFix({
          lat: location.latitude,
          lng: location.longitude,
          accuracy: location.accuracy,
          time: location.time,
          alt: location.altitude ?? undefined,
        });
      }
    },
  );

  return async () => {
    await BackgroundGeolocation.removeWatcher({ id: watcherId });
  };
};
