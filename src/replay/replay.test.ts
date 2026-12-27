import { describe, expect, it } from "vitest";

import { type Route, type RoutePoint } from "../routes/route";
import { prepareReplay, routeAt } from "./replay";

const route = (segments: RoutePoint[][]): Route => ({ id: "route", name: "Route", source: "imported", segments });
const point = (time: number, lng = time / 1000): RoutePoint => ({ lat: 0, lng, time });
const original = route([
  [point(1000), point(3000)],
  [point(5000), point(7000)],
]);
const timed = prepareReplay([original]).routes[0];

describe("routeAt", () => {
  it("starts empty before t0, then shows a dot at the first point", () => {
    expect(routeAt(timed, -1)).toEqual({ route: { ...original, segments: [] } });
    expect(routeAt(timed, 0)).toEqual({
      route: { ...original, segments: [[point(1000)]] },
      dot: point(1000),
    });
  });

  it("interpolates within each segment, without changing the source route", () => {
    expect(routeAt(timed, 1000)).toEqual({
      route: { ...original, segments: [[point(1000), point(2000)]] },
      dot: point(2000),
    });
    expect(routeAt(timed, 5000)).toEqual({
      route: { ...original, segments: [original.segments[0], [point(5000), point(6000)]] },
      dot: point(6000),
    });
    expect(timed.segments).toEqual([
      [point(1000), point(3000)],
      [point(5000), point(7000)],
    ]);
  });

  it("keeps walked corridors but hides the dot inside a gap; resumes at the next segment", () => {
    expect(routeAt(timed, 3000)).toEqual({ route: { ...original, segments: [original.segments[0]] } });
    expect(routeAt(timed, 4000).dot).toEqual(point(5000));
  });

  it("keeps the full route but no dot at and after completion", () => {
    expect(routeAt(timed, 6000)).toEqual({ route: original });
    expect(routeAt(timed, 9000)).toEqual({ route: original });
  });

  it("consumes equal timestamps without dividing by zero or losing points", () => {
    const duplicateTimes = prepareReplay([route([[point(1000, 1), point(1000, 2), point(3000, 4)]])]).routes[0];
    expect(routeAt(duplicateTimes, 0).route.segments[0]).toEqual([point(1000, 1), point(1000, 2)]);
    expect(routeAt(duplicateTimes, 1000).dot).toEqual(point(2000, 3));
    const instantaneous = prepareReplay([route([[point(1000, 1), point(1000, 2)]])]).routes[0];
    expect(routeAt(instantaneous, 0)).toEqual({ route: instantaneous });
  });
});

describe("prepareReplay", () => {
  it("uses each route's first point, not its visit time or a shared calendar start", () => {
    const later = { ...route([[point(100000), point(105000)]]), startedAt: 0, endedAt: 200000 };
    const prepared = prepareReplay([original, later]);
    expect(prepared.duration).toBe(6000);
    expect(routeAt(prepared.routes[1], 2500).dot?.time).toBe(102500);
    expect(prepareReplay([])).toEqual({ routes: [], duration: 0, skippedCount: 0 });
  });

  it("counts missing, partial, nonfinite, decreasing and empty timing as skipped", () => {
    const invalid = [
      route([
        [
          { lat: 0, lng: 0 },
          { lat: 0, lng: 1 },
        ],
      ]),
      route([[point(1000), { lat: 0, lng: 1 }, point(3000)]]),
      route([[{ lat: 0, lng: 0 }, point(3000)]]),
      route([[point(1000), point(NaN)]]),
      route([[point(1000), point(Infinity)]]),
      route([[point(3000), point(1000)]]),
      route([
        [point(1000), point(3000)],
        [point(1999), point(4000)],
      ]),
      route([]),
      route([[]]),
    ];
    expect(prepareReplay([...invalid, original])).toEqual({
      routes: [original],
      duration: 6000,
      skippedCount: invalid.length,
    });
  });

  it("clamps reversals of up to one second without changing the saved route", () => {
    const original = route([
      [point(3000, 1), point(2000, 2), point(4000, 3)],
      [point(3500, 4), point(6000, 5)],
    ]);
    const before = structuredClone(original);
    const prepared = prepareReplay([original]);
    expect(prepared.skippedCount).toBe(0);
    expect(prepared.duration).toBe(3000);
    expect(prepared.routes[0].segments).toEqual([
      [point(3000, 1), point(3000, 2), point(4000, 3)],
      [point(4000, 4), point(6000, 5)],
    ]);
    expect(routeAt(prepared.routes[0], 0).dot).toEqual(point(3000, 2));
    expect(routeAt(prepared.routes[0], 1000).dot).toEqual(point(4000, 4));
    expect(original).toEqual(before);
  });

  it("rejects reversals over one second relative to the previous replay time", () => {
    const justOverLimit = route([[point(3000), point(1999)]]);
    const cumulative = route([[point(3000), point(2500), point(1999)]]);
    expect(prepareReplay([justOverLimit, cumulative])).toEqual({ routes: [], duration: 0, skippedCount: 2 });
  });

  it("handles routes too large for argument spreading", () => {
    const large = route([Array.from({ length: 300000 }, (_, index) => point(index * 1000))]);
    const prepared = prepareReplay([large]);
    expect(prepared.duration).toBe(299999000);
    expect(routeAt(prepared.routes[0], prepared.duration)).toEqual({ route: large });
  });
});
