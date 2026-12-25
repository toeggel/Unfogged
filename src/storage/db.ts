import Dexie, { type Table } from "dexie";
import { useLiveQuery } from "dexie-react-hooks";

import { type Route } from "../routes/route";

class UnfoggedDatabase extends Dexie {
  routes!: Table<Route, string>;

  constructor() {
    super("Unfogged");
    this.version(1).stores({
      routes: "id,startedAt",
    });
  }
}

export const db = new UnfoggedDatabase();

export const useRoutes = (): Route[] => useLiveQuery(() => db.routes.toArray(), []) ?? [];

export const putRoute = async (route: Route): Promise<string> => db.routes.put(route);

export const replaceRoute = async (oldId: string, route: Route): Promise<void> => {
  await db.transaction("rw", db.routes, async () => {
    const existing = await db.routes.get(route.id);
    await db.routes.delete(oldId);
    if (existing === undefined || oldId === route.id) {
      await db.routes.put(route);
    }
  });
};

export const addMissingRoutes = async (routes: Route[]): Promise<number> => {
  if (routes.length === 0) {
    return 0;
  }

  return db.transaction("rw", db.routes, async () => {
    const uniqueRoutes = [...new Map(routes.map((route) => [route.id, route])).values()];
    const existingRoutes = await db.routes.bulkGet(uniqueRoutes.map((route) => route.id));
    const absentRoutes = uniqueRoutes.filter((_, index) => existingRoutes[index] === undefined);

    if (absentRoutes.length === 0) {
      return 0;
    }

    await db.routes.bulkAdd(absentRoutes);
    return absentRoutes.length;
  });
};

export const deleteRoute = async (id: string): Promise<void> => {
  await db.routes.delete(id);
};

export const deleteAllRoutes = async (): Promise<void> => {
  await db.routes.clear();
};
