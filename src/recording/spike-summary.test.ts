import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { addFixToSummary, emptySpikeSummary, readSpikeSummary, saveSpikeSummary } from "./spike-summary";

describe("spike summary", () => {
  beforeEach(() => {
    const saved = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retains summary across reads without storing coordinates", () => {
    const first = addFixToSummary(emptySpikeSummary(), { lat: 1, lng: 2, time: 1000, accuracy: 5 });
    const second = addFixToSummary(first, { lat: 3, lng: 4, time: 32000, accuracy: 8 });
    const third = addFixToSummary(second, { lat: 5, lng: 6, time: 33000, accuracy: 10 });
    saveSpikeSummary(third);

    expect(readSpikeSummary()).toEqual({
      count: 3,
      firstFixTime: 1000,
      lastFixTime: 33000,
      largestGap: 31000,
      lastAccuracy: 10,
    });
  });

  it("clears the previous summary when a new recording starts", () => {
    saveSpikeSummary(addFixToSummary(emptySpikeSummary(), { lat: 1, lng: 2, time: 1000, accuracy: 5 }));
    saveSpikeSummary(emptySpikeSummary());

    expect(readSpikeSummary()).toEqual({ count: 0, largestGap: 0 });
  });
});
