import React, { useCallback, useRef, useState } from "react";

import {
  requestLocationNotificationPermission,
  startLocationTracking,
  type LocationFix,
  type StopLocationTracking,
} from "./recording/location";
import { addFixToSummary, emptySpikeSummary, readSpikeSummary, saveSpikeSummary } from "./recording/spike-summary";

export const App: React.FC = () => {
  const [summary, setSummary] = useState(readSpikeSummary);
  const summaryRef = useRef(summary);
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const stopRef = useRef<StopLocationTracking | null>(null);

  const handleFix = useCallback((fix: LocationFix) => {
    const updated = addFixToSummary(summaryRef.current, fix);
    saveSpikeSummary(updated);
    summaryRef.current = updated;
    setSummary(updated);
  }, []);

  const handleStart = useCallback(async () => {
    setStarting(true);
    setError("");
    try {
      if (!(await requestLocationNotificationPermission())) {
        setError("Enable notifications for this app in Android settings before recording.");
        return;
      }
      const empty = emptySpikeSummary();
      saveSpikeSummary(empty);
      summaryRef.current = empty;
      setSummary(empty);
      stopRef.current = await startLocationTracking(handleFix);
      setRecording(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not start recording.");
    } finally {
      setStarting(false);
    }
  }, [handleFix]);

  const handleStop = useCallback(async () => {
    await stopRef.current?.();
    stopRef.current = null;
    setRecording(false);
  }, []);

  return (
    <main className="h-screen w-screen p-6 flex flex-col gap-6">
      <h1 className="text-xl font-bold">Background location spike</h1>
      <button
        className="rounded px-4 py-3 bg-blue-600 text-white"
        type="button"
        disabled={starting}
        onClick={recording ? handleStop : handleStart}
      >
        {starting ? "Starting..." : recording ? "Stop" : "Start"}
      </button>
      {error && <p role="alert">{error}</p>}
      <p>Summary is saved on this device. Starting a new recording clears it.</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt>Fix count</dt>
        <dd>{summary.count}</dd>
        <dt>First fix time</dt>
        <dd>{summary.firstFixTime === undefined ? "-" : new Date(summary.firstFixTime).toLocaleString()}</dd>
        <dt>Last fix time</dt>
        <dd>{summary.lastFixTime === undefined ? "-" : new Date(summary.lastFixTime).toLocaleString()}</dd>
        <dt>Largest gap</dt>
        <dd>{summary.count < 2 ? "-" : `${summary.largestGap / 1000} s`}</dd>
        <dt>Last accuracy</dt>
        <dd>{summary.lastAccuracy === undefined ? "-" : `${Math.round(summary.lastAccuracy)} m`}</dd>
      </dl>
    </main>
  );
};
