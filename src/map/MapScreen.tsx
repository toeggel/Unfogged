import React, { useCallback, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLngLiteral } from "leaflet";

import { Toolbar } from "../ui/Toolbar";
import { useRoutes } from "../storage/db";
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

export const MapScreen: React.FC = () => {
  const [initialView] = useState(getSavedMapView);
  const [location, setLocation] = useState<LatLngLiteral | null>(null);
  const routes = useRoutes();
  const handleLocationFound = useCallback((position: LatLngLiteral): void => {
    setLocation(position);
  }, []);

  return (
    <main className="relative h-dvh w-screen">
      <MapContainer center={initialView.center} zoom={initialView.zoom} zoomAnimation={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <SaveMapView />
        <RouteLines routes={routes} />
        {location && (
          <CircleMarker
            center={location}
            radius={8}
            pathOptions={{ color: "#ffffff", fillColor: "#2563eb", fillOpacity: 1, weight: 3 }}
          />
        )}
        <Toolbar onLocationFound={handleLocationFound} />
      </MapContainer>
    </main>
  );
};
