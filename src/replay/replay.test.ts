import { describe, expect, it } from "vitest";

import { replayDuration, routeAt } from "./replay";

const route = (segments: { lat: number; lng: number; time?: number }[][]): Parameters<typeof routeAt>[0] => ({
  id: "route",
  name: "Route",
  source: "imported",
  segments,
});

describe("routeAt", () => {
  it("is empty before the first point", () => {
    expect(
      routeAt(
        route([
          [
            { lat: 0, lng: 0, time: 1000 },
            { lat: 0, lng: 1, time: 2000 },
          ],
        ]),
        -1,
      ).segments,
    ).toEqual([]);
  });

  it("interpolates inside a segment", () => {
    const result = routeAt(
      route([
        [
          { lat: 0, lng: 0, time: 1000 },
          { lat: 0, lng: 2, time: 3000 },
        ],
      ]),
      1000,
    );
    expect(result.segments[0].at(-1)).toEqual({ lat: 0, lng: 1, time: 2000 });
  });

  it("does not join separate segments", () => {
    const result = routeAt(
      route([
        [
          { lat: 0, lng: 0, time: 1000 },
          { lat: 0, lng: 1, time: 2000 },
        ],
        [
          { lat: 10, lng: 10, time: 5000 },
          { lat: 10, lng: 11, time: 6000 },
        ],
      ]),
      2000,
    );
    expect(result.segments).toEqual([
      [
        { lat: 0, lng: 0, time: 1000 },
        { lat: 0, lng: 1, time: 2000 },
      ],
    ]);
  });

  it("returns full segments after the route ends", () => {
    const original = route([
      [
        { lat: 0, lng: 0, time: 1000 },
        { lat: 0, lng: 1, time: 2000 },
      ],
    ]);
    expect(routeAt(original, 2000).segments).toEqual(original.segments);
  });
});

describe("replayDuration", () => {
  it("uses timed routes only", () => {
    const timed = route([
      [
        { lat: 0, lng: 0, time: 1000 },
        { lat: 0, lng: 1, time: 4000 },
      ],
    ]);
    const untimed = route([
      [
        { lat: 0, lng: 0 },
        { lat: 0, lng: 1 },
      ],
    ]);
    expect(replayDuration([timed, untimed])).toBe(3000);
  });
});
