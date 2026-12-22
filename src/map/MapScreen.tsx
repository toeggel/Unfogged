import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLngLiteral } from "leaflet";

import { Toolbar } from "../ui/Toolbar";
import { useRoutes } from "../storage/db";
import { FOG_PANE, FOG_PANE_Z_INDEX, FogLayer } from "../fog/FogLayer";
import { useRecording } from "../recording/useRecording";
import { type Route } from "../routes/route";
import { RouteLines } from "./RouteLines";

interface SavedMapView {
  center: LatLngLiteral;
  zoom: number;
}

const DEFAULT_MAP_VIEW: SavedMapView = {
  center: { lat: 0, lng: 0 },
  zoom: 2,
};

const isSavedMapView = (value: unknown): value is SavedMapView => {
  if (typeof value !== "object" || value === null || !("center" in value) || !("zoom" in value)) {
    return false;
  }

  const { center, zoom } = value;
  return (
    typeof center === "object" &&
    center !== null &&
    "lat" in center &&
    "lng" in center &&
    typeof center.lat === "number" &&
    Number.isFinite(center.lat) &&
    typeof center.lng === "number" &&
    Number.isFinite(center.lng) &&
    typeof zoom === "number" &&
    Number.isFinite(zoom)
  );
};

const getSavedMapView = (): SavedMapView => {
  const savedView = localStorage.getItem("map-view");
  if (savedView === null) {
    return DEFAULT_MAP_VIEW;
  }

  const parsedView: unknown = JSON.parse(savedView);
  return isSavedMapView(parsedView) ? parsedView : DEFAULT_MAP_VIEW;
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

interface RecordingPositionProps {
  position: LatLngLiteral | null;
  shouldFollow: boolean;
  onPan: () => void;
}

const RecordingPosition: React.FC<RecordingPositionProps> = ({ position, shouldFollow, onPan }) => {
  const map = useMap();
  const previousPositionRef = useRef<LatLngLiteral | null>(null);

  useMapEvents({ dragstart: onPan });

  useEffect(() => {
    const positionChanged = position !== previousPositionRef.current;
    previousPositionRef.current = position;
    if (position !== null && shouldFollow && positionChanged) {
      map.panTo(position, { animate: false });
    }
  }, [map, position, shouldFollow]);

  if (position === null) {
    return null;
  }

  return (
    <CircleMarker
      center={position}
      radius={8}
      pathOptions={{ color: "#ffffff", fillColor: "#2563eb", fillOpacity: 1, weight: 3 }}
    />
  );
};

interface FogOverlayProps {
  routes: Route[];
}

const FogOverlay: React.FC<FogOverlayProps> = ({ routes }) => {
  const map = useMap();
  const fogLayerRef = useRef<FogLayer | null>(null);
  if (fogLayerRef.current === null) {
    fogLayerRef.current = new FogLayer(routes);
  }
  const fogLayer = fogLayerRef.current;

  useEffect(() => {
    const pane = map.getPane(FOG_PANE) ?? map.createPane(FOG_PANE);
    pane.style.zIndex = String(FOG_PANE_Z_INDEX);
    fogLayer.addTo(map);
    return () => {
      fogLayer.remove();
    };
  }, [fogLayer, map]);

  useEffect(() => {
    fogLayer.setRoutes(routes);
  }, [fogLayer, routes]);

  return null;
};

const getLastPosition = (route: Route | undefined): LatLngLiteral | null => {
  if (route === undefined) {
    return null;
  }

  for (let segmentIndex = route.segments.length - 1; segmentIndex >= 0; segmentIndex -= 1) {
    const segment = route.segments[segmentIndex];
    const point = segment[segment.length - 1];
    if (point !== undefined) {
      return { lat: point.lat, lng: point.lng };
    }
  }

  return null;
};

export const MapScreen: React.FC = () => {
  const [initialView] = useState(getSavedMapView);
  const [location, setLocation] = useState<LatLngLiteral | null>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [showRouteLines, setShowRouteLines] = useState(() => localStorage.getItem("show-route-lines") === "true");
  const [selectedRouteId, setSelectedRouteId] = useState<string>();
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
  const recordingPosition = useMemo(() => getLastPosition(recordingRoute), [recordingRoute]);
  const position = recording.isRecording ? recordingPosition : location;

  return (
    <main className="relative h-dvh w-screen">
      <MapContainer
        center={initialView.center}
        zoom={initialView.zoom}
        zoomAnimation={false}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SaveMapView />
        <FogOverlay routes={routes} />
        {(showRouteLines || selectedRoute) && (
          <RouteLines routes={showRouteLines ? routes : []} highlightedRoute={selectedRoute} />
        )}
        <RecordingPosition
          position={position}
          shouldFollow={recording.isRecording && isFollowing}
          onPan={handleMapPan}
        />
        <Toolbar
          onLocationFound={handleLocationFound}
          showRouteLines={showRouteLines}
          onToggleRouteLines={handleToggleRouteLines}
          recording={recording}
          recordingRoute={recordingRoute}
          selectedRoute={selectedRoute}
          onSelectRoute={(route) => setSelectedRouteId(route.id)}
          onCloseSelectedRoute={() => setSelectedRouteId(undefined)}
        />
      </MapContainer>
    </main>
  );
};
