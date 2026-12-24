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

// GPX import drops single-point segments, so drop them here too to keep ids stable across export and import.
export const finishRoute = (route: Route, endedAt: number | undefined): Route | null => {
  const segments = route.segments.filter((segment) => segment.length >= 2);
  if (segments.length === 0) {
    return null;
  }
  return { ...route, id: fingerprint(segments), segments, endedAt, recording: false };
};

export const getLastRoutePoint = (route: Route | undefined): RoutePoint | null => {
  if (route === undefined) {
    return null;
  }

  for (let segmentIndex = route.segments.length - 1; segmentIndex >= 0; segmentIndex -= 1) {
    const segment = route.segments[segmentIndex];
    if (segment.length > 0) {
      return segment[segment.length - 1];
    }
  }
  return null;
};

const EARTH_RADIUS_METERS = 6_371_000;

export const distanceMeters = (first: RoutePoint, second: RoutePoint): number => {
  const latitudeDifference = ((second.lat - first.lat) * Math.PI) / 180;
  const longitudeDifference = ((second.lng - first.lng) * Math.PI) / 180;
  const firstLatitude = (first.lat * Math.PI) / 180;
  const secondLatitude = (second.lat * Math.PI) / 180;
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDifference / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

// Gaps between segments are not walked, so they don't count.
export const routeLength = (route: Route): number =>
  route.segments.reduce(
    (total, segment) =>
      total + segment.slice(1).reduce((sum, point, index) => sum + distanceMeters(segment[index], point), 0),
    0,
  );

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
