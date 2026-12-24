import React, { useEffect, useState } from "react";

import { routeLength, type Route } from "../routes/route";
import { type LocationStatus } from "../recording/useRecording";

const formatElapsed = (milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
};

const formatDistance = (metres: number): string =>
  metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;

interface RecordingStatusProps {
  route: Route;
  locationStatus: LocationStatus;
  locationError: string | null;
  onRetryLocation: () => void;
}

export const RecordingStatus: React.FC<RecordingStatusProps> = ({
  route,
  locationStatus,
  locationError,
  onRetryLocation,
}) => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="flex items-center gap-2 rounded-full border border-outline bg-surface px-4 py-2 text-sm font-medium text-content shadow-lg"
      role="status"
    >
      {locationStatus === "unavailable" ? (
        <>
          <span className="max-w-52 wrap-anywhere">{locationError ?? "Location unavailable."}</span>
          <button
            type="button"
            className="shrink-0 rounded-lg px-2 py-1 text-accent enabled:active:bg-outline/40"
            onClick={onRetryLocation}
          >
            Retry
          </button>
        </>
      ) : (
        <>
          <span className="size-2.5 shrink-0 rounded-full bg-danger" aria-hidden="true" />
          {locationStatus === "waiting" ? "Waiting for location" : "Receiving location"}
          <span className="tabular-nums">
            · {formatElapsed(now - (route.startedAt ?? now))} · {formatDistance(routeLength(route))}
          </span>
        </>
      )}
    </div>
  );
};
