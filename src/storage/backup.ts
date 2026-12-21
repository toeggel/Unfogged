import { type Route } from "../routes/route";

interface Backup {
  format: "unfogged-backup";
  version: 1;
  exportedAt: string;
  routes: Route[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const hasRouteIdAndSegments = (value: unknown): boolean =>
  isRecord(value) && typeof value.id === "string" && Array.isArray(value.segments);

export const toBackup = (routes: Route[]): Backup => ({
  format: "unfogged-backup",
  version: 1,
  exportedAt: new Date().toISOString(),
  routes,
});

export const parseBackup = (text: string): Route[] => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Invalid backup file.");
  }

  if (!isRecord(parsed) || parsed.format !== "unfogged-backup" || parsed.version !== 1) {
    throw new Error("Unsupported backup format or version.");
  }

  if (!Array.isArray(parsed.routes) || !parsed.routes.every(hasRouteIdAndSegments)) {
    throw new Error("Invalid backup file.");
  }

  return parsed.routes as Route[];
};
