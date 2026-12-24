import { useCallback, useEffect, useRef, useState } from "react";

import { deleteRoute, db, putRoute, replaceRoute } from "../storage/db";
import { writeRecordedRouteFile } from "../storage/gpx-files";
import { finishRoute, type Route, type RoutePoint } from "../routes/route";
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
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : "Unknown error");

const fileErrorMessage = (error: unknown): string =>
  `Route saved in the app, but the GPX file could not be written: ${errorMessage(error)}`;

const finishRecording = async (route: Route, endedAt: number | undefined): Promise<Route | null> => {
  const finishedRoute = finishRoute(route, endedAt);
  if (finishedRoute === null) {
    await deleteRoute(route.id);
  } else {
    await replaceRoute(route.id, finishedRoute);
  }
  return finishedRoute;
};

const lastRoutePoint = (route: Route): RoutePoint | null => {
  for (let segmentIndex = route.segments.length - 1; segmentIndex >= 0; segmentIndex -= 1) {
    const segment = route.segments[segmentIndex];
    if (segment.length > 0) {
      return segment[segment.length - 1];
    }
  }
  return null;
};

export const useRecording = (): RecordingState => {
  const [isReady, setIsReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const routeRef = useRef<Route | null>(null);
  const stopTrackingRef = useRef<StopLocationTracking | null>(null);
  const acceptFixesRef = useRef(false);
  const pendingSaveRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let mounted = true;

    const recoverInterruptedRecordings = async (): Promise<void> => {
      const routes = await db.routes.filter((route) => route.recording === true).toArray();
      for (const route of routes) {
        const finishedRoute = await finishRecording(route, lastRoutePoint(route)?.time ?? route.startedAt);
        if (finishedRoute !== null) {
          await writeRecordedRouteFile(finishedRoute).catch((fileError: unknown) => {
            if (mounted) {
              setError(fileErrorMessage(fileError));
            }
          });
        }
      }
    };

    void recoverInterruptedRecordings()
      .then(() => {
        if (mounted) {
          setIsReady(true);
        }
      })
      .catch((recoveryError: unknown) => {
        if (mounted) {
          setError(`Could not recover an interrupted recording: ${errorMessage(recoveryError)}`);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleLocationError = useCallback((message: string): void => {
    if (!acceptFixesRef.current) {
      return;
    }
    setLocationError(message);
  }, []);

  const handleFix = useCallback((fix: LocationFix): void => {
    setLocationError(null);
    const route = routeRef.current;
    if (!acceptFixesRef.current || route === null) {
      return;
    }

    const lastPoint = lastRoutePoint(route);
    const decision = acceptFix(lastPoint, fix);
    if (decision === "skip") {
      return;
    }

    const point: RoutePoint = {
      lat: fix.lat,
      lng: fix.lng,
      time: fix.time,
      ...(fix.alt === undefined ? {} : { alt: fix.alt }),
    };
    const lastSegment = route.segments[route.segments.length - 1];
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
      .catch((saveError: unknown) => {
        setError(`Could not save recording progress: ${errorMessage(saveError)}`);
      });
  }, []);

  const startRecording = useCallback(async (): Promise<void> => {
    if (!isReady || isStarting || isRecording) {
      return;
    }

    setError(null);
    setIsStarting(true);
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
      try {
        await putRoute(route);
      } catch (saveError: unknown) {
        setError(`Could not start recording: ${errorMessage(saveError)}`);
        return;
      }

      routeRef.current = route;
      acceptFixesRef.current = true;
      setLocationError(null);
      try {
        stopTrackingRef.current = await startLocationTracking(handleFix, handleLocationError);
        setIsRecording(true);
      } catch (startError: unknown) {
        acceptFixesRef.current = false;
        routeRef.current = null;
        await pendingSaveRef.current;
        try {
          await deleteRoute(route.id);
        } catch (cleanupError: unknown) {
          setError(
            `Could not start recording: ${errorMessage(startError)}. Could not remove the incomplete route: ${errorMessage(cleanupError)}`,
          );
          return;
        }
        setError(`Could not start recording: ${errorMessage(startError)}`);
      }
    } finally {
      setIsStarting(false);
    }
  }, [handleFix, handleLocationError, isReady, isRecording, isStarting]);

  const stopRecording = useCallback(async (): Promise<void> => {
    const stopTracking = stopTrackingRef.current;
    const route = routeRef.current;
    if (!isRecording || route === null || isStopping) {
      return;
    }

    setError(null);
    setIsStopping(true);
    acceptFixesRef.current = false;

    if (stopTracking !== null) {
      try {
        await stopTracking();
      } catch (stopError: unknown) {
        acceptFixesRef.current = true;
        setError(`Could not stop recording: ${errorMessage(stopError)}`);
        setIsStopping(false);
        return;
      }
    }

    stopTrackingRef.current = null;
    await pendingSaveRef.current;
    routeRef.current = null;
    setIsRecording(false);
    setLocationError(null);

    try {
      const finishedRoute = await finishRecording(route, Date.now());
      if (finishedRoute !== null) {
        await writeRecordedRouteFile(finishedRoute).catch((fileError: unknown) =>
          setError(fileErrorMessage(fileError)),
        );
      }
    } catch (saveError: unknown) {
      setError(`Could not save the stopped recording: ${errorMessage(saveError)}`);
    } finally {
      setIsStopping(false);
    }
  }, [isRecording, isStopping]);

  const dismissError = useCallback((): void => {
    setError(null);
    setLocationError(null);
  }, []);

  return {
    isReady,
    isRecording,
    isBusy: isStarting || isStopping,
    error,
    locationError,
    startRecording,
    stopRecording,
    dismissError,
  };
};
