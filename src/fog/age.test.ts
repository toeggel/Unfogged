import { describe, expect, it } from "vitest";

import { ageOpacity, FADE_DAYS, MAX_VISITED_OPACITY } from "./age";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("ageOpacity", () => {
  it("fades linearly from fresh to the maximum opacity", () => {
    expect(ageOpacity(1000, 1000)).toBe(0);
    expect(ageOpacity(1000, 1000 + (FADE_DAYS * DAY_MS) / 2)).toBe(MAX_VISITED_OPACITY / 2);
    expect(ageOpacity(1000, 1000 + FADE_DAYS * DAY_MS * 2)).toBe(MAX_VISITED_OPACITY);
    expect(MAX_VISITED_OPACITY).toBe(0.6);
    expect(MAX_VISITED_OPACITY).toBeLessThan(0.85);
  });

  it("does not age future visits", () => {
    expect(ageOpacity(2000, 1000)).toBe(0);
  });
});
