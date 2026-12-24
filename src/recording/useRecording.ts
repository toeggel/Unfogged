import { useCallback, useEffect, useRef, useState } from "react";

import { deleteRoute, db, putRoute } from "../storage/db";
import { type Route, type RoutePoint } from "../routes/route";
import { acceptFix } from "./filter";
import { startLocationTracking, type LocationFix, type StopLocationTracking } from "./location";

export interface RecordingState {
  isReady: boolean;
  isRecording: boolean;
  isBusy: boolean;
  error: string | null;
  locationStatus: LocationStatus;
  locationError: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<void>;
  retryLocation: () => Promise<void>;
  dismissError: () => void;
}

export type LocationStatus = "waiting" | "receiving" | "unavailable";

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : "Unknown error");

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
  const [isRetryingLocation, setIsRetryingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("waiting");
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
        const lastPoint = lastRoutePoint(route);
        if (lastPoint === null) {
          await deleteRoute(route.id);
          continue;
        }

        await putRoute({
          ...route,
          endedAt: lastPoint.time ?? route.startedAt,
          recording: false,
        });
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
    setLocationStatus("unavailable");
    setLocationError(message);
  }, []);

  const handleFix = useCallback((fix: LocationFix): void => {
    setLocationStatus("receiving");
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
      setLocationStatus("waiting");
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

  const retryLocation = useCallback(async (): Promise<void> => {
    if (!isRecording || isRetryingLocation) {
      return;
    }

    const stopTracking = stopTrackingRef.current;
    setIsRetryingLocation(true);
    setLocationStatus("waiting");
    setLocationError(null);

    if (stopTracking !== null) {
      try {
        await stopTracking();
      } catch (stopError: unknown) {
        setLocationStatus("unavailable");
        setLocationError(`Could not retry location: ${errorMessage(stopError)}`);
        setIsRetryingLocation(false);
        return;
      }
    }

    stopTrackingRef.current = null;
    try {
      stopTrackingRef.current = await startLocationTracking(handleFix, handleLocationError);
    } catch (startError: unknown) {
      setLocationStatus("unavailable");
      setLocationError(`Could not retry location: ${errorMessage(startError)}`);
    } finally {
      setIsRetryingLocation(false);
    }
  }, [handleFix, handleLocationError, isRecording, isRetryingLocation]);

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
    setLocationStatus("waiting");
    setLocationError(null);

    try {
      if (route.segments.reduce((count, segment) => count + segment.length, 0) < 2) {
        await deleteRoute(route.id);
      } else {
        await putRoute({ ...route, endedAt: Date.now(), recording: false });
      }
    } catch (saveError: unknown) {
      setError(`Could not save the stopped recording: ${errorMessage(saveError)}`);
    } finally {
      setIsStopping(false);
    }
  }, [isRecording, isStopping]);

  const dismissError = useCallback((): void => setError(null), []);

  return {
    isReady,
    isRecording,
    isBusy: isStarting || isStopping || isRetryingLocation,
    error,
    locationStatus,
    locationError,
    startRecording,
    stopRecording,
    retryLocation,
    dismissError,
  };
};
