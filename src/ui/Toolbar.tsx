import React, { useRef, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { latLngBounds } from "leaflet";
import type { LatLngExpression, LatLngLiteral } from "leaflet";
import { useMap } from "react-leaflet";

import { parseGpx } from "../routes/gpx";
import { type Route } from "../routes/route";
import { addMissingRoutes } from "../storage/db";

interface ToolbarProps {
  onLocationFound: (position: LatLngLiteral) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onLocationFound }) => {
  const map = useMap();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLocate = async (): Promise<void> => {
    setError(null);
    setIsLocating(true);

    try {
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      const coordinates: LatLngLiteral = { lat: position.coords.latitude, lng: position.coords.longitude };
      onLocationFound(coordinates);
      map.flyTo(coordinates, 16);
    } catch (locationError) {
      setError(
        locationError instanceof Error
          ? `Could not get your location: ${locationError.message}`
          : "Could not get your location.",
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    const parsedRoutes: Route[] = [];
    let failedFiles = 0;
    for (const file of files) {
      try {
        parsedRoutes.push(...parseGpx(await file.text(), file.name));
      } catch {
        failedFiles += 1;
      }
    }

    const addedRoutes = await addMissingRoutes(parsedRoutes);
    const duplicateRoutes = parsedRoutes.length - addedRoutes;
    if (parsedRoutes.length > 0) {
      const positions: LatLngExpression[] = parsedRoutes.flatMap((route) =>
        route.segments.flatMap((segment) => segment.map((point) => ({ lat: point.lat, lng: point.lng }))),
      );
      map.fitBounds(latLngBounds(positions), { paddingTopLeft: [32, 32], paddingBottomRight: [32, 160], maxZoom: 16 });
    }

    alert(`Imported ${addedRoutes} routes, ${duplicateRoutes} duplicates, ${failedFiles} files failed`);
    event.target.value = "";
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-[1000] flex flex-col items-center pb-[calc(env(safe-area-inset-bottom)+1rem)]">
      {error && (
        <p className="mb-2 max-w-xs rounded bg-white px-3 py-2 text-sm text-red-700 shadow" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="min-h-12 min-w-32 rounded-full bg-white px-6 py-3 font-medium text-slate-900 shadow-lg"
        onClick={handleLocate}
        disabled={isLocating}
      >
        {isLocating ? "Locating..." : "Locate"}
      </button>
      <button
        type="button"
        className="mt-2 min-h-12 min-w-32 rounded-full bg-white px-6 py-3 font-medium text-slate-900 shadow-lg"
        onClick={() => fileInput.current?.click()}
      >
        Import
      </button>
      <input
        ref={fileInput}
        className="hidden"
        type="file"
        accept=".gpx,application/gpx+xml"
        multiple
        onChange={handleImport}
      />
    </div>
  );
};
