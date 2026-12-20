import { addMissingRoutes } from "../storage/db";

import { parseGpx } from "./gpx";
import { type Route } from "./route";

interface ImportResult {
  routes: Route[];
  addedCount: number;
  duplicateCount: number;
  failedFiles: number;
}

export const importGpxFiles = async (files: File[]): Promise<ImportResult> => {
  const routes: Route[] = [];
  let failedFiles = 0;

  for (const file of files) {
    try {
      const parsedRoutes = parseGpx(await file.text(), file.name);
      if (parsedRoutes.length === 0) {
        failedFiles += 1;
      } else {
        routes.push(...parsedRoutes);
      }
    } catch {
      failedFiles += 1;
    }
  }

  const addedCount = await addMissingRoutes(routes);
  return { routes, addedCount, duplicateCount: routes.length - addedCount, failedFiles };
};
