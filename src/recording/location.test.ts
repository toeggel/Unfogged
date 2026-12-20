import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPlatform, isNativePlatform, checkPermissions, requestPermissions, addWatcher } = vi.hoisted(() => ({
  getPlatform: vi.fn(),
  isNativePlatform: vi.fn(),
  checkPermissions: vi.fn(),
  requestPermissions: vi.fn(),
  addWatcher: vi.fn(),
}));

vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform, isNativePlatform },
  registerPlugin: () => ({ addWatcher }),
}));

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: { checkPermissions, requestPermissions },
}));

import { requestLocationNotificationPermission, startLocationTracking } from "./location";

describe("location notification permission", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getPlatform.mockReturnValue("android");
    isNativePlatform.mockReturnValue(true);
  });

  it("requests permission when Android can prompt", async () => {
    checkPermissions.mockResolvedValue({ display: "prompt" });
    requestPermissions.mockResolvedValue({ display: "granted" });

    await expect(requestLocationNotificationPermission()).resolves.toBe(true);
    expect(requestPermissions).toHaveBeenCalledOnce();
  });

  it("does not start tracking when a permission request is refused", async () => {
    checkPermissions.mockResolvedValue({ display: "prompt" });
    requestPermissions.mockResolvedValue({ display: "denied" });

    await expect(startLocationTracking(() => {})).rejects.toThrow("Enable notifications");
    expect(addWatcher).not.toHaveBeenCalled();
  });

  it("does not start tracking when notifications are denied", async () => {
    checkPermissions.mockResolvedValue({ display: "denied" });

    await expect(startLocationTracking(() => {})).rejects.toThrow("Enable notifications");
    expect(requestPermissions).not.toHaveBeenCalled();
    expect(addWatcher).not.toHaveBeenCalled();
  });

  it("starts tracking when permission is granted", async () => {
    checkPermissions.mockResolvedValue({ display: "granted" });
    addWatcher.mockResolvedValue("watcher");

    await startLocationTracking(() => {});
    expect(requestPermissions).not.toHaveBeenCalled();
    expect(addWatcher).toHaveBeenCalledOnce();
  });

  it("does not request Android notification permission on the web", async () => {
    getPlatform.mockReturnValue("web");

    await expect(requestLocationNotificationPermission()).resolves.toBe(true);
    expect(checkPermissions).not.toHaveBeenCalled();
  });
});
