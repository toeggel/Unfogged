import { distanceMeters, type RoutePoint } from "../routes/route";
import { type LocationFix } from "./location";

type FixDecision = "skip" | "append" | "new-segment";

export const acceptFix = (lastAccepted: RoutePoint | null, fix: LocationFix): FixDecision => {
  if (lastAccepted === null) {
    return "append";
  }
  if (!Number.isFinite(fix.accuracy) || fix.accuracy > 30) {
    return "skip";
  }

  const distance = distanceMeters(lastAccepted, fix);
  if (distance < 5) {
    return "skip";
  }
  if (distance > 100) {
    return "new-segment";
  }
  return "append";
};
