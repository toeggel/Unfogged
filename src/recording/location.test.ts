import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { isNativePlatform, requestPermissions, addWatcher, removeWatcher } = vi.hoisted(() => ({
  isNativePlatform: vi.fn(),
  requestPermissions: vi.fn(),
  addWatcher: vi.fn(),
  removeWatcher: vi.fn(),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform },
  registerPlugin: () => ({ addWatcher, removeWatcher }),
}));

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: { requestPermissions },
}));

import { startLocationTracking } from "./location";

describe("startLocationTracking", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    isNativePlatform.mockReturnValue(true);
    requestPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not start tracking without notification permission", async () => {
    requestPermissions.mockResolvedValue({ display: "denied" });

    await expect(
      startLocationTracking(
        () => {},
        () => {},
      ),
    ).rejects.toThrow("Enable notifications");
    expect(addWatcher).not.toHaveBeenCalled();
  });

  it("maps native fixes, skips fixes without time and removes the watcher on stop", async () => {
    const onFix = vi.fn();
    const stop = await startLocationTracking(onFix, () => {});

    addWatcher.mock.calls[0][1]({ latitude: 47, longitude: 8, accuracy: 3, time: null, altitude: null });
    addWatcher.mock.calls[0][1]({ latitude: 47, longitude: 8, accuracy: 3, time: 1234, altitude: 450 });
    expect(onFix).toHaveBeenCalledExactlyOnceWith({ lat: 47, lng: 8, accuracy: 3, time: 1234, alt: 450 });
    await stop();
    expect(removeWatcher).toHaveBeenCalledWith({ id: "watcher" });
  });

  it("reports native location errors through the callback", async () => {
    const onError = vi.fn();
    await startLocationTracking(() => {}, onError);

    addWatcher.mock.calls[0][1](undefined, new Error("Location permission denied"));

    expect(onError).toHaveBeenCalledWith("Location unavailable. Check location permissions or services.");
  });

  it("uses browser geolocation on the web", async () => {
    isNativePlatform.mockReturnValue(false);
    const watchPosition = vi.fn().mockReturnValue(42);
    const clearWatch = vi.fn();
    vi.stubGlobal("navigator", { geolocation: { watchPosition, clearWatch } });
    const onFix = vi.fn();
    const onError = vi.fn();
    const stop = await startLocationTracking(onFix, onError);

    watchPosition.mock.calls[0][0]({
      coords: { latitude: 47, longitude: 8, accuracy: 3, altitude: null },
      timestamp: 1234,
    });
    watchPosition.mock.calls[0][1]({ code: 2, message: "Position unavailable" });
    expect(onFix).toHaveBeenCalledWith({ lat: 47, lng: 8, accuracy: 3, time: 1234 });
    expect(onError).toHaveBeenCalledWith("Location unavailable. Check location permissions or services.");
    await stop();
    expect(clearWatch).toHaveBeenCalledWith(42);
    expect(requestPermissions).not.toHaveBeenCalled();
  });
});
