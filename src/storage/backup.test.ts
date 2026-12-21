import { describe, expect, it } from "vitest";

import { type Route } from "../routes/route";
import { parseBackup, toBackup } from "./backup";

const routes: Route[] = [
  {
    id: "route-1",
    name: "Route 1",
    source: "imported",
    segments: [[{ lat: 47.1, lng: 8.1 }]],
    startedAt: 1000,
  },
];

describe("route backups", () => {
  it("round trips routes", () => {
    expect(parseBackup(JSON.stringify(toBackup(routes)))).toEqual(routes);
  });

  it("rejects an unsupported format or version", () => {
    expect(() => parseBackup(JSON.stringify({ format: "other", version: 1, routes: [] }))).toThrow(
      "Unsupported backup format or version.",
    );
    expect(() => parseBackup(JSON.stringify({ format: "unfogged-backup", version: 2, routes: [] }))).toThrow(
      "Unsupported backup format or version.",
    );
  });

  it("rejects routes without an id or segments", () => {
    expect(() => parseBackup(JSON.stringify({ format: "unfogged-backup", version: 1, routes: [{}] }))).toThrow(
      "Invalid backup file.",
    );
  });
});
