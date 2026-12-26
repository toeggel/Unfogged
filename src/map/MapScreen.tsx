import React, { useCallback, useEffect, useRef, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLngLiteral } from "leaflet";

import { Toolbar } from "../ui/Toolbar";
import { useRoutes } from "../storage/db";
import { FogLayer } from "../fog/FogLayer";
import { useRecording } from "../recording/useRecording";
import { type Route } from "../routes/route";
import { replayDuration, replayStart, routeAt, routeIsRunning } from "../replay/replay";
import { type RoutePoint } from "../routes/route";
import { RouteLines } from "./RouteLines";

interface SavedMapView {
  center: LatLngLiteral;
  zoom: number;
}

const DEFAULT_MAP_VIEW: SavedMapView = {
  center: { lat: 0, lng: 0 },
  zoom: 2,
};

const getSavedMapView = (): SavedMapView => {
  const savedView = localStorage.getItem("map-view");
  return savedView === null ? DEFAULT_MAP_VIEW : (JSON.parse(savedView) as SavedMapView);
};

const SaveMapView: React.FC = () => {
  const map = useMap();

  useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      const view: SavedMapView = {
        center: { lat: center.lat, lng: center.lng },
        zoom: map.getZoom(),
      };
      localStorage.setItem("map-view", JSON.stringify(view));
    },
  });

  return null;
};

interface PositionMarkerProps {
  position: LatLngLiteral | null;
  shouldFollow: boolean;
  onPan: () => void;
}

const PositionMarker: React.FC<PositionMarkerProps> = ({ position, shouldFollow, onPan }) => {
  const map = useMap();
  const previousPositionRef = useRef<LatLngLiteral | null>(null);

  useMapEvents({ dragstart: onPan });

  useEffect(() => {
    const previousPosition = previousPositionRef.current;
    const positionChanged =
      position !== null &&
      (previousPosition === null || position.lat !== previousPosition.lat || position.lng !== previousPosition.lng);
    previousPositionRef.current = position;
    if (position !== null && shouldFollow && positionChanged) {
      map.panTo(position, { animate: false });
    }
  }, [map, position, shouldFollow]);

  if (position === null) {
    return null;
  }

  return <CircleMarker center={position} radius={8} className="position-marker" weight={3} fillOpacity={1} />;
};

interface FogOverlayProps {
  routes: Route[];
  replayDots: RoutePoint[] | null;
}

const FogOverlay: React.FC<FogOverlayProps> = ({ routes, replayDots }) => {
  const map = useMap();
  const [fogLayer] = useState(() => new FogLayer(routes));

  useEffect(() => {
    fogLayer.addTo(map);
    return () => {
      fogLayer.remove();
    };
  }, [fogLayer, map]);

  useEffect(() => {
    if (replayDots === null) {
      fogLayer.setRoutes(routes);
    } else {
      fogLayer.setReplay(routes, replayDots);
    }
  }, [fogLayer, routes, replayDots]);

  return null;
};

export const MapScreen: React.FC = () => {
  const [initialView] = useState(getSavedMapView);
  const [location, setLocation] = useState<LatLngLiteral | null>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [showRouteLines, setShowRouteLines] = useState(() => localStorage.getItem("show-route-lines") === "true");
  const [selectedRouteId, setSelectedRouteId] = useState<string>();
  const [replayOpen, setReplayOpen] = useState(false);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replayElapsed, setReplayElapsed] = useState(0);
  const replayElapsedRef = useRef(0);
  const [replaySpeed, setReplaySpeed] = useState(300);
  const routes = useRoutes();
  const recording = useRecording();
  const selectedRoute = routes.find((route) => route.id === selectedRouteId);
  const handleLocationFound = useCallback((position: LatLngLiteral): void => {
    setLocation(position);
    setIsFollowing(true);
  }, []);
  const handleMapPan = useCallback((): void => setIsFollowing(false), []);
  useEffect(() => {
    if (recording.isRecording) {
      setIsFollowing(true);
    }
  }, [recording.isRecording]);
  const handleToggleRouteLines = useCallback((): void => {
    const next = !showRouteLines;
    localStorage.setItem("show-route-lines", String(next));
    setShowRouteLines(next);
  }, [showRouteLines]);
  const recordingRoute = routes.find((route) => route.recording === true);
  const position = recording.isRecording ? (recordingRoute?.segments.at(-1)?.at(-1) ?? null) : location;
  const replayDurationMs = replayDuration(routes);
  const timedRoutes = routes.filter((route) => replayStart(route) !== undefined);
  const untimedRouteCount = routes.length - timedRoutes.length;
  const replayRoutes = replayOpen ? timedRoutes.map((route) => routeAt(route, replayElapsed)) : routes;
  const replayDots = replayOpen
    ? timedRoutes.flatMap((route) => {
        if (!routeIsRunning(route, replayElapsed)) {
          return [];
        }
        const lastPoint = routeAt(route, replayElapsed).segments.flat().at(-1);
        return lastPoint === undefined ? [] : [lastPoint];
      })
    : null;

  useEffect(() => {
    if (!replayOpen || !replayPlaying || replayDurationMs === 0) {
      return;
    }

    let animationFrame = 0;
    let previousTime = performance.now();
    const tick = (time: number): void => {
      const nextElapsed = Math.min(replayDurationMs, replayElapsedRef.current + (time - previousTime) * replaySpeed);
      previousTime = time;
      replayElapsedRef.current = nextElapsed;
      setReplayElapsed(nextElapsed);
      if (nextElapsed >= replayDurationMs) {
        setReplayPlaying(false);
      } else {
        animationFrame = requestAnimationFrame(tick);
      }
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [replayOpen, replayPlaying, replayDurationMs, replaySpeed]);

  const handleOpenReplay = (): void => {
    replayElapsedRef.current = 0;
    setReplayElapsed(0);
    setReplayPlaying(replayDurationMs > 0);
    setReplayOpen(true);
  };
  const handleToggleReplayPlaying = (): void => {
    if (replayElapsedRef.current >= replayDurationMs) {
      replayElapsedRef.current = 0;
      setReplayElapsed(0);
      setReplayPlaying(replayDurationMs > 0);
    } else {
      setReplayPlaying((playing) => !playing);
    }
  };
  const handleRestartReplay = (): void => {
    replayElapsedRef.current = 0;
    setReplayElapsed(0);
    setReplayPlaying(replayDurationMs > 0);
  };
  const handleCycleReplaySpeed = (): void => {
    setReplaySpeed((speed) => (speed === 60 ? 300 : speed === 300 ? 1200 : 60));
  };
  const handleCloseReplay = (): void => {
    setReplayOpen(false);
    setReplayPlaying(false);
  };

  return (
    <main className="relative h-dvh w-screen">
      <MapContainer
        center={initialView.center}
        zoom={initialView.zoom}
        zoomAnimation={false}
        zoomSnap={0}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SaveMapView />
        <FogOverlay routes={replayRoutes} replayDots={replayDots} />
        <RouteLines
          routes={!replayOpen && showRouteLines ? routes : []}
          highlightedRoute={replayOpen ? undefined : selectedRoute}
        />
        <PositionMarker position={position} shouldFollow={recording.isRecording && isFollowing} onPan={handleMapPan} />
        <Toolbar
          onLocationFound={handleLocationFound}
          showRouteLines={showRouteLines}
          onToggleRouteLines={handleToggleRouteLines}
          recording={recording}
          recordingRoute={recordingRoute}
          selectedRoute={selectedRoute}
          onSelectRoute={(route) => setSelectedRouteId(route.id)}
          onCloseSelectedRoute={() => setSelectedRouteId(undefined)}
          replayOpen={replayOpen}
          replayPlaying={replayPlaying}
          replayElapsed={replayElapsed}
          replayDuration={replayDurationMs}
          replaySpeed={replaySpeed}
          untimedRouteCount={untimedRouteCount}
          onOpenReplay={handleOpenReplay}
          onToggleReplayPlaying={handleToggleReplayPlaying}
          onRestartReplay={handleRestartReplay}
          onCycleReplaySpeed={handleCycleReplaySpeed}
          onCloseReplay={handleCloseReplay}
        />
      </MapContainer>
    </main>
  );
};
