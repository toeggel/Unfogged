// @vitest-environment jsdom

import { describe, expect, it } from "vitest";

import { parseGpx, toGpx } from "./gpx";
import { fingerprint, type Route } from "./route";

describe("toGpx", () => {
  it("round-trips routes through parseGpx with the same ids", () => {
    const recordedSegments = [
      [
        { lat: 47.1234567, lng: 8.1234567, time: 1_766_000_000_123, alt: 512.4 },
        { lat: 47.1244567, lng: 8.1244567, time: 1_766_000_005_456, alt: 513 },
      ],
      [
        { lat: 47.2, lng: 8.2, time: 1_766_000_100_000 },
        { lat: 47.3, lng: 8.3, time: 1_766_000_200_000 },
      ],
    ];
    const importedSegments = [
      [
        { lat: 48, lng: 9 },
        { lat: 48.1, lng: 9.1 },
      ],
    ];
    const routes: Route[] = [
      {
        id: fingerprint(recordedSegments),
        name: `Walk & "talk" <home>`,
        source: "recorded",
        segments: recordedSegments,
        startedAt: 1_765_999_000_000,
        endedAt: 1_766_007_200_000,
      },
      { id: fingerprint(importedSegments), name: "Old trip", source: "imported", segments: importedSegments },
    ];

    const gpx = toGpx(routes);
    expect(gpx).not.toContain("<extensions>");
    expect(parseGpx(gpx, "export.gpx")).toEqual([
      { ...routes[0], startedAt: 1_766_000_000_123, endedAt: 1_766_000_200_000 },
      routes[1],
    ]);
  });
});

describe("parseGpx", () => {
  it("parses multiple tracks and segments", () => {
    const routes = parseGpx(
      `<gpx>
        <trk><name>Morning</name><trkseg>
          <trkpt lat="47.1" lon="8.1"><ele>500</ele><time>2026-01-01T10:00:00Z</time></trkpt>
          <trkpt lat="47.2" lon="8.2"><ele>510</ele><time>2026-01-01T11:00:00Z</time></trkpt>
        </trkseg><trkseg>
          <trkpt lat="47.3" lon="8.3"></trkpt><trkpt lat="47.4" lon="8.4"></trkpt>
        </trkseg></trk>
        <trk><trkseg><trkpt lat="48" lon="9"></trkpt><trkpt lat="48.1" lon="9.1"></trkpt></trkseg></trk>
      </gpx>`,
      "walk.gpx",
    );

    expect(routes).toHaveLength(2);
    expect(routes[0].name).toBe("Morning");
    expect(routes[0].segments).toHaveLength(2);
    expect(routes[0].segments[0][0].alt).toBe(500);
    expect(routes[0].startedAt).toBe(Date.parse("2026-01-01T10:00:00Z"));
    expect(routes[0].endedAt).toBe(Date.parse("2026-01-01T11:00:00Z"));
  });

  it("drops invalid points and short segments", () => {
    const routes = parseGpx(
      `<gpx><trk><trkseg>
        <trkpt lat="bad" lon="8.1"></trkpt>
        <trkpt lat="47.1" lon="bad"></trkpt>
        <trkpt lat="47.15"></trkpt>
        <trkpt lat="47.1" lon="8.1"></trkpt>
        <trkpt lat="47.2" lon="8.2"></trkpt>
      </trkseg><trkseg><trkpt lat="49" lon="10"></trkpt></trkseg></trk></gpx>`,
      "invalid.gpx",
    );

    expect(routes).toHaveLength(1);
    expect(routes[0].segments).toHaveLength(1);
    expect(routes[0].segments[0]).toHaveLength(2);
  });

  it("leaves dates undefined when no valid times exist and falls back to file name", () => {
    const routes = parseGpx(
      `<gpx><trk><trkseg>
        <trkpt lat="47.1" lon="8.1"><ele>not-a-number</ele><time>bad</time></trkpt>
        <trkpt lat="47.2" lon="8.2"></trkpt>
      </trkseg></trk></gpx>`,
      "afternoon.walk.gpx",
    );

    expect(routes[0].name).toBe("afternoon.walk");
    expect(routes[0].startedAt).toBeUndefined();
    expect(routes[0].endedAt).toBeUndefined();
    expect(routes[0].segments[0][0].alt).toBeUndefined();
  });

  it("keeps the first and last point of a closed loop", () => {
    const routes = parseGpx(
      `<gpx><trk><trkseg>
        <trkpt lat="47.1" lon="8.1"></trkpt>
        <trkpt lat="47.2" lon="8.2"></trkpt>
        <trkpt lat="47.1" lon="8.1"></trkpt>
      </trkseg></trk></gpx>`,
      "loop.gpx",
    );

    expect(routes[0].segments[0][0]).toEqual({ lat: 47.1, lng: 8.1 });
    expect(routes[0].segments[0].at(-1)).toEqual({ lat: 47.1, lng: 8.1 });
  });
});
