import React, { useCallback, useEffect, useRef, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLngLiteral } from "leaflet";

import { Toolbar } from "../ui/Toolbar";
import { useRoutes } from "../storage/db";
import { FogOverlay } from "../fog/FogOverlay";
import { useRecording } from "../recording/useRecording";
import { ReplayMode } from "../replay/ReplayMode";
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

export const MapScreen: React.FC = () => {
  const [initialView] = useState(getSavedMapView);
  const [overlayRoot, setOverlayRoot] = useState<HTMLDivElement | null>(null);
  const [location, setLocation] = useState<LatLngLiteral | null>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [showRouteLines, setShowRouteLines] = useState(() => localStorage.getItem("show-route-lines") === "true");
  const [selectedRouteId, setSelectedRouteId] = useState<string>();
  const [replayOpen, setReplayOpen] = useState(false);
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
        {!replayOpen && <FogOverlay routes={routes} />}
        {!replayOpen && <RouteLines routes={showRouteLines ? routes : []} highlightedRoute={selectedRoute} />}
        {!replayOpen && (
          <PositionMarker
            position={position}
            shouldFollow={recording.isRecording && isFollowing}
            onPan={handleMapPan}
          />
        )}
        {!replayOpen && overlayRoot && (
          <Toolbar
            overlayRoot={overlayRoot}
            onLocationFound={handleLocationFound}
            showRouteLines={showRouteLines}
            onToggleRouteLines={handleToggleRouteLines}
            recording={recording}
            recordingRoute={recordingRoute}
            selectedRoute={selectedRoute}
            onSelectRoute={(route) => setSelectedRouteId(route.id)}
            onCloseSelectedRoute={() => setSelectedRouteId(undefined)}
            onOpenReplay={() => setReplayOpen(true)}
          />
        )}
        {replayOpen && overlayRoot && (
          <ReplayMode routes={routes} overlayRoot={overlayRoot} onClose={() => setReplayOpen(false)} />
        )}
      </MapContainer>
      <div ref={setOverlayRoot} className="pointer-events-none absolute inset-0 z-[1000]" />
    </main>
  );
};
