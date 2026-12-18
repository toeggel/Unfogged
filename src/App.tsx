import React, { useCallback, useMemo, useRef, useState } from "react";

import { startLocationTracking, type LocationFix, type StopLocationTracking } from "./recording/location";

export const App: React.FC = () => {
  const [fixes, setFixes] = useState<LocationFix[]>([]);
  const [recording, setRecording] = useState(false);
  const stopRef = useRef<StopLocationTracking | null>(null);

  const handleFix = useCallback((fix: LocationFix) => {
    setFixes((currentFixes) => [...currentFixes, fix]);
  }, []);

  const handleStart = useCallback(async () => {
    setFixes([]);
    stopRef.current = await startLocationTracking(handleFix);
    setRecording(true);
  }, [handleFix]);

  const handleStop = useCallback(async () => {
    await stopRef.current?.();
    stopRef.current = null;
    setRecording(false);
  }, []);

  const stats = useMemo(() => {
    let largestGap = 0;

    for (let index = 1; index < fixes.length; index += 1) {
      const gap = fixes[index].time - fixes[index - 1].time;
      if (gap > largestGap) {
        largestGap = gap;
      }
    }

    return {
      firstFixTime: fixes[0]?.time,
      lastFixTime: fixes.at(-1)?.time,
      largestGap,
      lastAccuracy: fixes.at(-1)?.accuracy,
    };
  }, [fixes]);

  return (
    <main className="h-screen w-screen p-6 flex flex-col gap-6">
      <h1 className="text-xl font-bold">Background location spike</h1>
      <button
        className="rounded px-4 py-3 bg-blue-600 text-white"
        type="button"
        onClick={recording ? handleStop : handleStart}
      >
        {recording ? "Stop" : "Start"}
      </button>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt>Fix count</dt>
        <dd>{fixes.length}</dd>
        <dt>First fix time</dt>
        <dd>{stats.firstFixTime ? new Date(stats.firstFixTime).toLocaleString() : "-"}</dd>
        <dt>Last fix time</dt>
        <dd>{stats.lastFixTime ? new Date(stats.lastFixTime).toLocaleString() : "-"}</dd>
        <dt>Largest gap</dt>
        <dd>{stats.largestGap ? `${Math.round(stats.largestGap / 1000)} s` : "-"}</dd>
        <dt>Last accuracy</dt>
        <dd>{stats.lastAccuracy === undefined ? "-" : `${Math.round(stats.lastAccuracy)} m`}</dd>
      </dl>
    </main>
  );
};
