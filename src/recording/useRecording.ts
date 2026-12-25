import { useEffect, useRef, useState } from "react";

import { db, deleteRoute, putRoute, replaceRoute } from "../storage/db";
import { writeRecordedRouteFile } from "../storage/gpx-files";
import { finishRoute, type Route } from "../routes/route";
import { acceptFix } from "./filter";
import { startLocationTracking, type LocationFix, type StopLocationTracking } from "./location";

export interface RecordingState {
  isReady: boolean;
  isRecording: boolean;
  isBusy: boolean;
  error: string | null;
  locationError: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  dismissError: () => void;
  dismissLocationError: () => void;
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : "Unknown error");

const finishRecording = async (
  route: Route,
  endedAt: number | undefined,
  onError: (message: string) => void,
): Promise<void> => {
  const finishedRoute = finishRoute(route, endedAt);
  if (finishedRoute === null) {
    await deleteRoute(route.id);
    return;
  }

  await replaceRoute(route.id, finishedRoute);
  await writeRecordedRouteFile(finishedRoute).catch((fileError: unknown) =>
    onError(`Route saved in the app, but the GPX file could not be written: ${errorMessage(fileError)}`),
  );
};

export const useRecording = (): RecordingState => {
  const [isReady, setIsReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const routeRef = useRef<Route | null>(null);
  const stopTrackingRef = useRef<StopLocationTracking | null>(null);
  const pendingSaveRef = useRef(Promise.resolve());

  useEffect(() => {
    const recoverInterruptedRecordings = async (): Promise<void> => {
      const routes = await db.routes.filter((route) => route.recording === true).toArray();
      for (const route of routes) {
        await finishRecording(route, route.segments.at(-1)?.at(-1)?.time ?? route.startedAt, setError);
      }
      setIsReady(true);
    };

    recoverInterruptedRecordings().catch((recoveryError: unknown) =>
      setError(`Could not recover an interrupted recording: ${errorMessage(recoveryError)}`),
    );
  }, []);

  const handleFix = (fix: LocationFix): void => {
    setLocationError(null);
    const route = routeRef.current;
    if (route === null) {
      return;
    }

    const lastSegment = route.segments.at(-1);
    const decision = acceptFix(lastSegment?.at(-1) ?? null, fix);
    if (decision === "skip") {
      return;
    }

    const point = { lat: fix.lat, lng: fix.lng, time: fix.time, alt: fix.alt };
    const segments =
      decision === "new-segment" || lastSegment === undefined
        ? [...route.segments, [point]]
        : [...route.segments.slice(0, -1), [...lastSegment, point]];
    const updatedRoute = { ...route, segments };
    routeRef.current = updatedRoute;
    pendingSaveRef.current = pendingSaveRef.current
      .then(async () => {
        await putRoute(updatedRoute);
      })
      .catch((saveError: unknown) => setError(`Could not save recording progress: ${errorMessage(saveError)}`));
  };

  const handleLocationError = (message: string): void => {
    if (routeRef.current !== null) {
      setLocationError(message);
    }
  };

  const startRecording = async (): Promise<void> => {
    setError(null);
    setLocationError(null);
    setIsBusy(true);
    const startedAt = Date.now();
    const route: Route = {
      id: crypto.randomUUID(),
      name: new Date(startedAt).toLocaleString(),
      source: "recorded",
      segments: [],
      startedAt,
      recording: true,
    };

    try {
      await putRoute(route);
      routeRef.current = route;
      stopTrackingRef.current = await startLocationTracking(handleFix, handleLocationError);
      setIsRecording(true);
    } catch (startError: unknown) {
      setError(`Could not start recording: ${errorMessage(startError)}`);
      routeRef.current = null;
      await pendingSaveRef.current;
      await deleteRoute(route.id);
    } finally {
      setIsBusy(false);
    }
  };

  const stopRecording = async (): Promise<void> => {
    setError(null);
    setIsBusy(true);
    try {
      // Stop GPS first so a failed stop keeps recording and can be retried.
      await stopTrackingRef.current?.();
      const route = routeRef.current;
      routeRef.current = null;
      setIsRecording(false);
      setLocationError(null);
      await pendingSaveRef.current;
      if (route !== null) {
        await finishRecording(route, Date.now(), setError);
      }
    } catch (stopError: unknown) {
      setError(`Could not stop recording: ${errorMessage(stopError)}`);
    } finally {
      setIsBusy(false);
    }
  };

  return {
    isReady,
    isRecording,
    isBusy,
    error,
    locationError,
    startRecording,
    stopRecording,
    dismissError: () => setError(null),
    dismissLocationError: () => setLocationError(null),
  };
};
