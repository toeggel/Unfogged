import "fake-indexeddb/auto";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { type Route } from "../routes/route";
import { addMissingRoutes, db, deleteAllRoutes, putRoute, replaceRoute } from "./db";

const route = (id: string): Route => ({
  id,
  name: `Route ${id}`,
  source: "imported",
  segments: [[{ lat: 47.1, lng: 8.1 }]],
  startedAt: 1000,
});

beforeEach(async () => {
  await deleteAllRoutes();
});

describe("route storage", () => {
  it("skips existing ids and reports how many routes were added", async () => {
    await putRoute(route("existing"));

    const added = await addMissingRoutes([route("existing"), route("new"), route("new")]);

    expect(added).toBe(1);
    expect(await db.routes.count()).toBe(2);
  });

  it("keeps an existing route when a recording finishes with the same id", async () => {
    const existing = route("fingerprint");
    const recording = { ...route("temporary"), name: "Recording", source: "recorded" as const };
    await putRoute(existing);
    await putRoute(recording);

    await replaceRoute(recording.id, { ...recording, id: existing.id });

    expect(await db.routes.get(existing.id)).toEqual(existing);
    expect(await db.routes.get(recording.id)).toBeUndefined();
  });

  it("rekeys a recording and rolls back deletion if saving fails", async () => {
    const recording = route("temporary");
    const finished = { ...recording, id: "fingerprint" };
    await putRoute(recording);
    const save = vi.spyOn(db.routes, "put").mockRejectedValueOnce(new Error("Storage unavailable"));
    try {
      await expect(replaceRoute(recording.id, finished)).rejects.toThrow("Storage unavailable");
    } finally {
      save.mockRestore();
    }
    expect(await db.routes.get(recording.id)).toEqual(recording);
    expect(await db.routes.get(finished.id)).toBeUndefined();

    await replaceRoute(recording.id, finished);
    expect(await db.routes.get(recording.id)).toBeUndefined();
    expect(await db.routes.get(finished.id)).toEqual(finished);
  });

  it("updates a route when its old and final ids match", async () => {
    const recording = route("fingerprint");
    const finished = { ...recording, name: "Finished" };
    await putRoute(recording);

    await replaceRoute(recording.id, finished);

    expect(await db.routes.get(finished.id)).toEqual(finished);
  });
});
