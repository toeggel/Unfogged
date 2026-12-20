import React, { useEffect, useRef, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { latLngBounds } from "leaflet";
import type { LatLngExpression, LatLngLiteral } from "leaflet";
import { useMap } from "react-leaflet";

import { importGpxFiles } from "../routes/import-gpx";

interface ToolbarProps {
  onLocationFound: (position: LatLngLiteral) => void;
  showRouteLines: boolean;
  onToggleRouteLines: () => void;
  isRecording: boolean;
  recordingReady: boolean;
  recordingBusy: boolean;
  recordingError: string | null;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onLocationFound,
  showRouteLines,
  onToggleRouteLines,
  isRecording,
  recordingReady,
  recordingBusy,
  recordingError,
  onStartRecording,
  onStopRecording,
}) => {
  const map = useMap();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<{ message: string; hasErrors: boolean } | null>(null);

  useEffect(() => {
    if (!importResult || importResult.hasErrors) {
      return;
    }

    const timer = setTimeout(() => setImportResult(null), 6000);
    return () => clearTimeout(timer);
  }, [importResult]);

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

    const input = event.currentTarget;
    setError(null);
    setImportResult(null);
    try {
      const result = await importGpxFiles(files);
      if (result.routes.length > 0) {
        const positions: LatLngExpression[] = result.routes.flatMap((route) =>
          route.segments.flatMap((segment) => segment.map((point) => ({ lat: point.lat, lng: point.lng }))),
        );
        map.fitBounds(latLngBounds(positions), {
          paddingTopLeft: [32, 32],
          paddingBottomRight: [32, 160],
          maxZoom: 16,
        });
      }

      setImportResult({
        message: `Imported ${result.addedCount} routes, ${result.duplicateCount} duplicates, ${result.failedFiles} files failed`,
        hasErrors: result.failedFiles > 0,
      });
    } catch (importError) {
      setError(
        importError instanceof Error ? `Could not import routes: ${importError.message}` : "Could not import routes.",
      );
    } finally {
      input.value = "";
    }
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-[1000] flex flex-col items-center pb-[calc(env(safe-area-inset-bottom)+1rem)]">
      {importResult && (
        <div className="mb-2 flex max-w-xs items-center gap-3 rounded bg-slate-900 px-4 py-2 text-sm text-white shadow">
          <p role="status">{importResult.message}</p>
          <button
            type="button"
            className="min-h-11 min-w-11 font-medium"
            aria-label="Dismiss import result"
            onClick={() => setImportResult(null)}
          >
            Close
          </button>
        </div>
      )}
      {error && (
        <p className="mb-2 max-w-xs rounded bg-white px-3 py-2 text-sm text-red-700 shadow" role="alert">
          {error}
        </p>
      )}
      {recordingError && (
        <p className="mb-2 max-w-xs rounded bg-white px-3 py-2 text-sm text-red-700 shadow" role="alert">
          {recordingError}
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
        className={`mt-2 min-h-12 min-w-32 rounded-full px-6 py-3 font-medium shadow-lg ${
          isRecording ? "bg-red-700 text-white" : "bg-white text-slate-900"
        }`}
        aria-pressed={isRecording}
        disabled={!recordingReady || recordingBusy}
        onClick={isRecording ? onStopRecording : onStartRecording}
      >
        {recordingBusy ? (isRecording ? "Stopping..." : "Starting...") : isRecording ? "Stop recording" : "Record"}
      </button>
      <button
        type="button"
        className="mt-2 min-h-12 min-w-32 rounded-full bg-white px-6 py-3 font-medium text-slate-900 shadow-lg"
        aria-pressed={showRouteLines}
        onClick={onToggleRouteLines}
      >
        Lines: {showRouteLines ? "On" : "Off"}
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
