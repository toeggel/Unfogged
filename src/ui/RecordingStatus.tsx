import React, { useEffect, useState } from "react";

import { routeLength, type Route } from "../routes/route";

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
}

export const RecordingStatus: React.FC<RecordingStatusProps> = ({ route }) => {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <p
      className="flex items-center gap-2 rounded-full bg-slate-900/90 px-4 py-2 text-sm font-medium text-white tabular-nums shadow-lg"
      role="status"
    >
      <span className="size-2.5 animate-pulse rounded-full bg-rose-500" aria-hidden="true" />
      Recording {formatElapsed(now - (route.startedAt ?? now))} · {formatDistance(routeLength(route))}
    </p>
  );
};
