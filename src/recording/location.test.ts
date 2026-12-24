import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getPlatform, isNativePlatform, checkPermissions, requestPermissions, addWatcher, removeWatcher } = vi.hoisted(
  () => ({
    getPlatform: vi.fn(),
    isNativePlatform: vi.fn(),
    checkPermissions: vi.fn(),
    requestPermissions: vi.fn(),
    addWatcher: vi.fn(),
    removeWatcher: vi.fn(),
  }),
);

vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform, isNativePlatform },
  registerPlugin: () => ({ addWatcher, removeWatcher }),
}));

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: { checkPermissions, requestPermissions },
}));

import { startLocationTracking } from "./location";

describe("location notification permission", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getPlatform.mockReturnValue("android");
    isNativePlatform.mockReturnValue(true);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests permission when Android can prompt", async () => {
    checkPermissions.mockResolvedValue({ display: "prompt" });
    requestPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");

    await expect(
      startLocationTracking(
        () => {},
        () => {},
      ),
    ).resolves.toBeTypeOf("function");
    expect(requestPermissions).toHaveBeenCalledOnce();
  });

  it("does not start tracking when a permission request is refused", async () => {
    checkPermissions.mockResolvedValue({ display: "prompt" });
    requestPermissions.mockResolvedValue({ display: "denied" });

    await expect(
      startLocationTracking(
        () => {},
        () => {},
      ),
    ).rejects.toThrow("Enable notifications");
    expect(addWatcher).not.toHaveBeenCalled();
  });

  it("does not start tracking when notifications are denied", async () => {
    checkPermissions.mockResolvedValue({ display: "denied" });

    await expect(
      startLocationTracking(
        () => {},
        () => {},
      ),
    ).rejects.toThrow("Enable notifications");
    expect(requestPermissions).not.toHaveBeenCalled();
    expect(addWatcher).not.toHaveBeenCalled();
  });

  it("starts tracking when permission is granted", async () => {
    checkPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");

    await startLocationTracking(
      () => {},
      () => {},
    );
    expect(requestPermissions).not.toHaveBeenCalled();
    expect(addWatcher).toHaveBeenCalledOnce();
  });

  it("maps native fixes and removes the watcher on stop", async () => {
    checkPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");
    const onFix = vi.fn();
    const stop = await startLocationTracking(onFix, () => {});

    addWatcher.mock.calls[0][1]({ latitude: 47, longitude: 8, accuracy: 3, time: 1234, altitude: 450 });
    expect(onFix).toHaveBeenCalledWith({ lat: 47, lng: 8, accuracy: 3, time: 1234, alt: 450 });
    await stop();
    expect(removeWatcher).toHaveBeenCalledWith({ id: "watcher" });
  });

  it.each([
    { accuracy: null, time: 1234 },
    { accuracy: 3, time: null },
  ])("rejects native fixes with missing accuracy or time", async (fields) => {
    checkPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");
    const onFix = vi.fn();
    const onError = vi.fn();
    await startLocationTracking(onFix, onError);

    addWatcher.mock.calls[0][1]({ latitude: 47, longitude: 8, altitude: null, ...fields });
    expect(onFix).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith("Location unavailable. Enable location services and retry.");
  });

  it("reports native location errors through the callback", async () => {
    checkPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");
    const onError = vi.fn();
    await startLocationTracking(() => {}, onError);

    addWatcher.mock.calls[0][1](undefined, new Error("Location permission denied"));

    expect(onError).toHaveBeenCalledWith("Location permission denied. Enable location permission for this app.");
  });

  it("uses browser geolocation on the web", async () => {
    getPlatform.mockReturnValue("web");
    isNativePlatform.mockReturnValue(false);
    const watchPosition = vi.fn().mockReturnValue(42);
    const clearWatch = vi.fn();
    vi.stubGlobal("navigator", { geolocation: { watchPosition, clearWatch } });
    const onFix = vi.fn();
    const stop = await startLocationTracking(onFix, () => {});

    watchPosition.mock.calls[0][0]({
      coords: { latitude: 47, longitude: 8, accuracy: 3, altitude: null },
      timestamp: 1234,
    });
    expect(onFix).toHaveBeenCalledWith({ lat: 47, lng: 8, accuracy: 3, time: 1234 });
    await stop();
    expect(clearWatch).toHaveBeenCalledWith(42);
    expect(checkPermissions).not.toHaveBeenCalled();
  });

  it("reports browser geolocation errors through the callback", async () => {
    getPlatform.mockReturnValue("web");
    isNativePlatform.mockReturnValue(false);
    const watchPosition = vi.fn().mockReturnValue(42);
    vi.stubGlobal("navigator", { geolocation: { watchPosition, clearWatch: vi.fn() } });
    const onError = vi.fn();

    await startLocationTracking(() => {}, onError);
    watchPosition.mock.calls[0][1]({ code: 2, message: "Position unavailable" });

    expect(onError).toHaveBeenCalledWith("Location services unavailable. Enable location services and retry.");
  });
});
