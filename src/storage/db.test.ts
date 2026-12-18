import "fake-indexeddb/auto";

import { beforeEach, describe, expect, it } from "vitest";

import { type Route } from "../routes/route";
import { addRoutesIfAbsent, db, deleteAllRoutes, putRoute } from "./db";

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

    const added = await addRoutesIfAbsent([route("existing"), route("new"), route("new")]);

    expect(added).toBe(1);
    expect(await db.routes.count()).toBe(2);
  });
});
