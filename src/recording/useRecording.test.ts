// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { type LocationFix } from "./location";
import { useRecording, type RecordingState } from "./useRecording";

const { startLocationTracking } = vi.hoisted(() => ({ startLocationTracking: vi.fn() }));

vi.mock("./location", () => ({ startLocationTracking }));
vi.mock("../storage/gpx-files", () => ({ writeRecordedRouteFile: vi.fn() }));
vi.mock("../storage/db", () => ({
  db: { routes: { filter: () => ({ toArray: async () => [] }) } },
  deleteRoute: vi.fn(),
  putRoute: vi.fn(),
  replaceRoute: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("recording errors", () => {
  it("dismisses a stop error without hiding the location warning", async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("crypto", { randomUUID: () => "recording" });
    let reportLocationError: (message: string) => void = () => {
      throw new Error("Location tracking did not start");
    };
    startLocationTracking.mockImplementation(
      async (_onFix: (fix: LocationFix) => void, onError: typeof reportLocationError) => {
        reportLocationError = onError;
        return async () => {
          throw new Error("Stop failed");
        };
      },
    );

    let current: RecordingState | null = null;
    const Probe: React.FC = () => {
      current = useRecording();
      return null;
    };
    const state = (): RecordingState => {
      if (current === null) {
        throw new Error("Recording hook did not render");
      }
      return current;
    };
    const root = createRoot(document.createElement("div"));

    try {
      await act(async () => root.render(React.createElement(Probe)));
      expect(state().isReady).toBe(true);
      await act(async () => state().startRecording());
      await act(async () => reportLocationError("Location unavailable"));
      await act(async () => state().stopRecording());

      expect(state().error).toContain("Stop failed");
      expect(state().locationError).toBe("Location unavailable");
      await act(async () => state().dismissError());
      expect(state().error).toBeNull();
      expect(state().locationError).toBe("Location unavailable");
      expect(state().isRecording).toBe(true);
      await act(async () => state().dismissLocationError());
      expect(state().locationError).toBeNull();
    } finally {
      await act(async () => root.unmount());
    }
  });
});
