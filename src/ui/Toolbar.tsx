import React, { useCallback, useEffect, useRef, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { latLngBounds } from "leaflet";
import type { LatLngExpression, LatLngLiteral } from "leaflet";
import { useMap } from "react-leaflet";

import { type RecordingState } from "../recording/useRecording";
import { importGpxFiles } from "../routes/import-gpx";
import { type Route } from "../routes/route";
import { RecordingStatus } from "./RecordingStatus";
import { RouteList } from "./RouteList";
import { SelectedRouteBar } from "./SelectedRouteBar";

interface Message {
  text: string;
  isError: boolean;
}

interface IconProps {
  children: React.ReactNode;
}

const Icon: React.FC<IconProps> = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="size-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const ROUND_BUTTON =
  "flex size-12 items-center justify-center rounded-full shadow-lg enabled:hover:brightness-95 disabled:opacity-60";

interface ToolbarProps {
  onLocationFound: (position: LatLngLiteral) => void;
  showRouteLines: boolean;
  onToggleRouteLines: () => void;
  recording: RecordingState;
  recordingRoute: Route | undefined;
  selectedRoute: Route | undefined;
  onSelectRoute: (route: Route) => void;
  onCloseSelectedRoute: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onLocationFound,
  showRouteLines,
  onToggleRouteLines,
  recording,
  recordingRoute,
  selectedRoute,
  onSelectRoute,
  onCloseSelectedRoute,
}) => {
  const map = useMap();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isRouteListOpen, setIsRouteListOpen] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const handleCloseRouteList = useCallback((): void => setIsRouteListOpen(false), []);
  const handleSelectRoute = useCallback(
    (route: Route): void => {
      onSelectRoute(route);
      setIsRouteListOpen(false);
    },
    [onSelectRoute],
  );

  useEffect(() => {
    if (!message || message.isError) {
      return;
    }

    const timer = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  const handleLocate = async (): Promise<void> => {
    setMessage(null);
    setIsLocating(true);

    try {
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true });
      const coordinates: LatLngLiteral = { lat: position.coords.latitude, lng: position.coords.longitude };
      onLocationFound(coordinates);
      map.flyTo(coordinates, 16);
    } catch (locationError) {
      setMessage({
        text:
          locationError instanceof Error
            ? `Could not get your location: ${locationError.message}`
            : "Could not get your location.",
        isError: true,
      });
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
    setMessage(null);
    try {
      const result = await importGpxFiles(files);
      if (result.routes.length > 0) {
        const positions: LatLngExpression[] = result.routes.flatMap((route) =>
          route.segments.flatMap((segment) => segment.map((point) => ({ lat: point.lat, lng: point.lng }))),
        );
        map.fitBounds(latLngBounds(positions), {
          paddingTopLeft: [32, 32],
          paddingBottomRight: [32, 224],
          maxZoom: 16,
        });
      }

      setMessage({
        text: `Imported ${result.addedCount} routes, ${result.duplicateCount} duplicates, ${result.failedFiles} files failed`,
        isError: result.failedFiles > 0,
      });
    } catch (importError) {
      setMessage({
        text:
          importError instanceof Error ? `Could not import routes: ${importError.message}` : "Could not import routes.",
        isError: true,
      });
    } finally {
      input.value = "";
    }
  };

  const shownMessage = message ?? (recording.error ? { text: recording.error, isError: true } : null);
  const dismissMessage = (): void => (message ? setMessage(null) : recording.dismissError());

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        {selectedRoute && <SelectedRouteBar route={selectedRoute} onClose={onCloseSelectedRoute} />}
        {recording.isRecording && recordingRoute && <RecordingStatus route={recordingRoute} />}
        {shownMessage && (
          <div
            className={`pointer-events-auto flex max-w-sm items-center gap-1 rounded-xl py-1 pr-1 pl-4 text-sm shadow-lg ${
              shownMessage.isError ? "bg-white text-red-700" : "bg-slate-900 text-white"
            }`}
            role={shownMessage.isError ? "alert" : "status"}
          >
            <p>{shownMessage.text}</p>
            <button
              type="button"
              className="min-h-11 min-w-11 shrink-0 text-lg hover:opacity-70"
              aria-label="Dismiss message"
              title="Dismiss"
              onClick={dismissMessage}
            >
              ×
            </button>
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] grid grid-cols-3 items-end px-4 pb-[calc(env(safe-area-inset-bottom)+2rem)]">
        <div className="pointer-events-auto flex flex-col gap-3 justify-self-start">
          <button
            type="button"
            className={`${ROUND_BUTTON} ${showRouteLines ? "bg-blue-600 text-white" : "bg-white text-slate-800"}`}
            aria-label="Show route lines"
            aria-pressed={showRouteLines}
            title="Show route lines"
            onClick={onToggleRouteLines}
          >
            <Icon>
              <circle cx="6" cy="19" r="2" />
              <circle cx="18" cy="5" r="2" />
              <path d="M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16" />
            </Icon>
          </button>
          <button
            type="button"
            className={`${ROUND_BUTTON} bg-white text-slate-800`}
            aria-label="Routes"
            title="Routes"
            onClick={() => setIsRouteListOpen(true)}
          >
            <Icon>
              <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
            </Icon>
          </button>
          <button
            type="button"
            className={`${ROUND_BUTTON} bg-white text-slate-800`}
            aria-label="Import GPX"
            title="Import GPX"
            onClick={() => fileInput.current?.click()}
          >
            <Icon>
              <path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
            </Icon>
          </button>
        </div>
        <button
          type="button"
          className={`pointer-events-auto flex size-14 items-center justify-center justify-self-center rounded-full bg-white shadow-lg enabled:hover:brightness-95 disabled:opacity-60 ${
            recording.isRecording ? "ring-3 ring-rose-400/60" : ""
          }`}
          aria-label={recording.isRecording ? "Stop recording" : "Start recording"}
          aria-pressed={recording.isRecording}
          title={recording.isRecording ? "Stop recording" : "Start recording"}
          disabled={!recording.isReady || recording.isBusy}
          onClick={() => void (recording.isRecording ? recording.stopRecording() : recording.startRecording())}
        >
          {recording.isRecording ? (
            <span className="size-4.5 rounded-sm bg-rose-500" />
          ) : (
            <span className="size-5 rounded-full bg-rose-500" />
          )}
        </button>
        <button
          type="button"
          className={`${ROUND_BUTTON} pointer-events-auto justify-self-end bg-white text-slate-800`}
          aria-label="Locate me"
          title="Locate me"
          disabled={isLocating}
          onClick={handleLocate}
        >
          <span className={isLocating ? "animate-pulse" : undefined}>
            <Icon>
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </Icon>
          </span>
        </button>
      </div>
      {isRouteListOpen && <RouteList onClose={handleCloseRouteList} onSelect={handleSelectRoute} />}
      <input ref={fileInput} className="hidden" type="file" multiple onChange={handleImport} />
    </>
  );
};
