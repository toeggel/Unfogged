// @vitest-environment jsdom

import "fake-indexeddb/auto";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { db, deleteAllRoutes, putRoute } from "../storage/db";

import { parseGpx } from "./gpx";
import { importGpxFiles } from "./import-gpx";

const existingTrack = `<trk><name>Existing</name><trkseg>
  <trkpt lat="47.1" lon="8.1"/><trkpt lat="47.2" lon="8.2"/>
</trkseg></trk>`;
const newTrack = `<trk><name>New</name><trkseg>
  <trkpt lat="48.1" lon="9.1"/><trkpt lat="48.2" lon="9.2"/>
</trkseg></trk>`;
const file = (name: string, content: string): File =>
  Object.assign(new File([content], name), { text: async () => content });

beforeEach(async () => {
  await deleteAllRoutes();
});

describe("importGpxFiles", () => {
  it("imports new routes, skips duplicate ids and reports failed files", async () => {
    const existing = parseGpx(`<gpx>${existingTrack}</gpx>`, "existing.gpx")[0];
    await putRoute(existing);

    const result = await importGpxFiles([
      file("broken.gpx", "<gpx>"),
      file("new.gpx", `<gpx>${newTrack}${newTrack}</gpx>`),
      file("duplicate.gpx", `<gpx>${existingTrack.replace("Existing", "Changed")}</gpx>`),
    ]);

    expect(result.routes).toEqual([
      ...parseGpx(`<gpx>${newTrack}${newTrack}</gpx>`, "new.gpx"),
      ...parseGpx(`<gpx>${existingTrack.replace("Existing", "Changed")}</gpx>`, "duplicate.gpx"),
    ]);
    expect(result.addedCount).toBe(1);
    expect(result.duplicateCount).toBe(2);
    expect(result.failedFiles).toBe(1);
    expect(await db.routes.count()).toBe(2);
    expect(await db.routes.get(existing.id)).toEqual(existing);
  });

  it("keeps duplicate routes available for map positioning", async () => {
    const content = `<gpx>${existingTrack}</gpx>`;
    await importGpxFiles([file("existing.gpx", content)]);

    const result = await importGpxFiles([file("existing.gpx", content)]);

    expect(result.routes).toEqual(parseGpx(content, "existing.gpx"));
    expect(result.addedCount).toBe(0);
    expect(result.duplicateCount).toBe(1);
  });

  it("reports an empty file as failed and propagates database errors", async () => {
    const emptyResult = await importGpxFiles([file("empty.gpx", "<gpx></gpx>")]);
    expect(emptyResult.failedFiles).toBe(1);

    const save = vi.spyOn(db.routes, "bulkAdd").mockRejectedValueOnce(new Error("Storage unavailable"));
    try {
      await expect(importGpxFiles([file("new.gpx", `<gpx>${newTrack}</gpx>`)])).rejects.toThrow("Storage unavailable");
    } finally {
      save.mockRestore();
    }
  });
});
