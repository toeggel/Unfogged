export interface RoutePoint {
  lat: number;
  lng: number;
  time?: number;
  alt?: number;
}

export interface Route {
  id: string;
  name: string;
  source: "recorded" | "imported";
  segments: RoutePoint[][];
  startedAt?: number;
  endedAt?: number;
  recording?: boolean;
}

export const visitTime = (route: Route): number | undefined => route.endedAt ?? route.startedAt;

export const fingerprint = (segments: RoutePoint[][]): string => {
  const normalized = segments.map((segment) =>
    segment.map((point) => ({
      lat: Math.round(point.lat * 1_000_000) / 1_000_000,
      lng: Math.round(point.lng * 1_000_000) / 1_000_000,
      time: point.time,
      alt: point.alt,
    })),
  );

  const input = JSON.stringify(normalized);
  let hash1 = 0xdeadbeef ^ input.length;
  let hash2 = 0x41c6ce57 ^ input.length;

  for (let index = 0; index < input.length; index += 1) {
    const character = input.charCodeAt(index);
    hash1 = Math.imul(hash1 ^ character, 2654435761);
    hash2 = Math.imul(hash2 ^ character, 1597334677);
  }

  hash1 = Math.imul(hash1 ^ (hash1 >>> 16), 2246822507) ^ Math.imul(hash2 ^ (hash2 >>> 13), 3266489909);
  hash2 = Math.imul(hash2 ^ (hash2 >>> 16), 2246822507) ^ Math.imul(hash1 ^ (hash1 >>> 13), 3266489909);

  const unsignedHash = 4294967296 * (2097151 & hash2) + (hash1 >>> 0);
  return unsignedHash.toString(36);
};
