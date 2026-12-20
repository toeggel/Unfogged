import { type RoutePoint } from "../routes/route";
import { type LocationFix } from "./location";

type FixDecision = "skip" | "append" | "new-segment";

const EARTH_RADIUS_METERS = 6_371_000;

const distanceBetween = (first: RoutePoint, second: LocationFix): number => {
  const latitudeDifference = ((second.lat - first.lat) * Math.PI) / 180;
  const longitudeDifference = ((second.lng - first.lng) * Math.PI) / 180;
  const firstLatitude = (first.lat * Math.PI) / 180;
  const secondLatitude = (second.lat * Math.PI) / 180;
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDifference / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

export const acceptFix = (lastAccepted: RoutePoint | null, fix: LocationFix): FixDecision => {
  if (lastAccepted === null) {
    return "append";
  }
  if (!Number.isFinite(fix.accuracy) || fix.accuracy > 30) {
    return "skip";
  }

  const distance = distanceBetween(lastAccepted, fix);
  if (distance < 5) {
    return "skip";
  }
  if (distance > 100) {
    return "new-segment";
  }
  return "append";
};
