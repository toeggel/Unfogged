// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";

import { type Route } from "../routes/route";
import { useReplay } from "./useReplay";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("starts paused, advances at the selected speed, pauses, restarts, finishes and cancels on unmount in StrictMode", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let time = 0;
  let frameId = 0;
  const callbacks = new Map<number, FrameRequestCallback>();
  vi.spyOn(performance, "now").mockImplementation(() => time);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callbacks.set(++frameId, callback);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => callbacks.delete(id));
  const advance = async (milliseconds: number): Promise<void> => {
    time += milliseconds;
    const pending = [...callbacks.values()];
    callbacks.clear();
    await act(async () => pending.forEach((callback) => callback(time)));
  };
  let routes: Route[] = [
    {
      id: "route",
      name: "Route",
      source: "imported",
      segments: [
        [
          { lat: 0, lng: 0, time: 0 },
          { lat: 0, lng: 1, time: 3600000 },
        ],
      ],
    },
  ];
  let current: ReturnType<typeof useReplay> | undefined;
  const Probe: React.FC = () => {
    current = useReplay(routes);
    return null;
  };
  const state = (): ReturnType<typeof useReplay> => {
    if (!current) throw new Error("Replay hook did not render");
    return current;
  };
  const root = createRoot(document.createElement("div"));
  try {
    await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(Probe))));
    expect(callbacks.size).toBe(0);
    expect(state().isPlaying).toBe(false);
    expect(state().elapsed).toBe(0);
    await act(async () => state().togglePlaying());
    expect(callbacks.size).toBe(1);
    await advance(1000);
    expect(state().elapsed).toBe(300000);
    await act(async () => state().togglePlaying());
    expect(callbacks.size).toBe(0);
    await advance(10000);
    expect(state().elapsed).toBe(300000);
    await act(async () => state().cycleSpeed());
    await act(async () => state().togglePlaying());
    await advance(1000);
    expect(state().elapsed).toBe(1500000);
    await act(async () => state().cycleSpeed());
    await advance(1000);
    expect(state().elapsed).toBe(1560000);
    await act(async () => state().restart());
    expect(state().elapsed).toBe(0);
    expect(state().isPlaying).toBe(false);
    expect(callbacks.size).toBe(0);
    await act(async () => state().togglePlaying());
    await advance(1000);
    expect(state().elapsed).toBe(60000);
    await act(async () => state().cycleSpeed());
    await advance(12000);
    expect(state().elapsed).toBe(3600000);
    expect(state().isPlaying).toBe(false);
    expect(state().dots).toEqual([]);
    expect(callbacks.size).toBe(0);
    await act(async () => state().togglePlaying());
    expect(state().elapsed).toBe(0);
    expect(state().isPlaying).toBe(true);
    expect(callbacks.size).toBe(1);
    const originalRoutes = routes;
    routes = [];
    await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(Probe))));
    expect(state().isPlaying).toBe(false);
    expect(state().elapsed).toBe(0);
    expect(callbacks.size).toBe(0);
    routes = originalRoutes;
    await act(async () => root.render(React.createElement(React.StrictMode, null, React.createElement(Probe))));
    await act(async () => state().restart());
    expect(callbacks.size).toBe(0);
  } finally {
    await act(async () => root.unmount());
  }
  expect(callbacks.size).toBe(0);
});
