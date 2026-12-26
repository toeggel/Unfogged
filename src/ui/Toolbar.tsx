import React, { useCallback, useEffect, useRef, useState } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { latLngBounds } from "leaflet";
import type { LatLngLiteral } from "leaflet";
import { useMap } from "react-leaflet";

import { type RecordingState } from "../recording/useRecording";
import { importGpxFiles } from "../routes/import-gpx";
import { type Route } from "../routes/route";
import { Icon } from "./Icon";
import { RecordingStatus } from "./RecordingStatus";
import { RouteList } from "./RouteList";
import { ReplayBar } from "./ReplayBar";

interface Message {
  text: string;
  isError: boolean;
}

const ROUND_BUTTON =
  "flex size-12 items-center justify-center rounded-full border border-outline shadow-lg enabled:active:brightness-90 disabled:opacity-60";

interface ToolbarProps {
  onLocationFound: (position: LatLngLiteral) => void;
  showRouteLines: boolean;
  onToggleRouteLines: () => void;
  recording: RecordingState;
  recordingRoute: Route | undefined;
  selectedRoute: Route | undefined;
  onSelectRoute: (route: Route) => void;
  onCloseSelectedRoute: () => void;
  replayOpen: boolean;
  replayPlaying: boolean;
  replayElapsed: number;
  replayDuration: number;
  replaySpeed: number;
  untimedRouteCount: number;
  onOpenReplay: () => void;
  onToggleReplayPlaying: () => void;
  onRestartReplay: () => void;
  onCycleReplaySpeed: () => void;
  onCloseReplay: () => void;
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
  replayOpen,
  replayPlaying,
  replayElapsed,
  replayDuration,
  replaySpeed,
  untimedRouteCount,
  onOpenReplay,
  onToggleReplayPlaying,
  onRestartReplay,
  onCycleReplaySpeed,
  onCloseReplay,
}) => {
  const map = useMap();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isRouteListOpen, setIsRouteListOpen] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const handleCloseRouteList = useCallback((): void => {
    setIsRouteListOpen(false);
    onCloseSelectedRoute();
  }, [onCloseSelectedRoute]);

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
        map.fitBounds(latLngBounds(result.routes.flatMap((route) => route.segments.flat())), {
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

  const recordingError = recording.error ?? recording.locationError;
  const shownMessage = recordingError ? { text: recordingError, isError: true } : message;
  const dismissMessage = (): void => {
    if (recording.error) {
      recording.dismissError();
    } else if (recording.locationError) {
      recording.dismissLocationError();
    } else {
      setMessage(null);
    }
  };

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        {recording.isRecording && recordingRoute && <RecordingStatus route={recordingRoute} />}
        {shownMessage && (
          <div
            className={`pointer-events-auto flex min-w-0 max-w-sm items-center gap-1 rounded-xl border bg-surface py-1 pr-1 pl-4 text-sm shadow-lg ${
              shownMessage.isError ? "border-danger text-danger" : "border-success text-success"
            }`}
            role={shownMessage.isError ? "alert" : "status"}
          >
            <p className="min-w-0 wrap-anywhere">{shownMessage.text}</p>
            <button
              type="button"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-hover active:bg-outline/40"
              aria-label="Dismiss message"
              title="Dismiss"
              onClick={dismissMessage}
            >
              <Icon className="size-5">
                <path d="M18 6 6 18M6 6l12 12" />
              </Icon>
            </button>
          </div>
        )}
      </div>
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1000] grid-cols-3 items-end px-4 pb-[calc(env(safe-area-inset-bottom)+2rem)] ${isRouteListOpen || replayOpen ? "hidden" : "grid"}`}
      >
        <div className="pointer-events-auto flex flex-col gap-3 justify-self-start">
          <button
            type="button"
            className={`${ROUND_BUTTON} bg-surface text-content enabled:hover:bg-surface-hover`}
            aria-label="Replay routes"
            title="Replay"
            disabled={recording.isRecording || recording.isBusy}
            onClick={onOpenReplay}
          >
            <Icon>
              <path d="m8 5 11 7-11 7Z" />
            </Icon>
          </button>
          <button
            type="button"
            className={`${ROUND_BUTTON} ${showRouteLines ? "bg-accent text-on-accent enabled:hover:brightness-110" : "bg-surface text-content enabled:hover:bg-surface-hover"}`}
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
            className={`${ROUND_BUTTON} bg-surface text-content enabled:hover:bg-surface-hover`}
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
            className={`${ROUND_BUTTON} bg-surface text-content enabled:hover:bg-surface-hover`}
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
          className={`pointer-events-auto flex size-14 items-center justify-center justify-self-center rounded-full border border-outline bg-surface shadow-lg enabled:hover:bg-surface-hover enabled:active:brightness-90 disabled:opacity-60 ${
            recording.isRecording ? "ring-3 ring-danger" : ""
          }`}
          aria-label={recording.isRecording ? "Stop recording" : "Start recording"}
          aria-pressed={recording.isRecording}
          title={recording.isRecording ? "Stop recording" : "Start recording"}
          disabled={!recording.isReady || recording.isBusy}
          onClick={() => void (recording.isRecording ? recording.stopRecording() : recording.startRecording())}
        >
          {recording.isRecording ? (
            <span className="size-4.5 rounded-sm bg-danger" />
          ) : (
            <span className="size-5 rounded-full bg-danger" />
          )}
        </button>
        <button
          type="button"
          className={`${ROUND_BUTTON} pointer-events-auto justify-self-end bg-surface text-content enabled:hover:bg-surface-hover`}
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
      {replayOpen && (
        <ReplayBar
          isPlaying={replayPlaying}
          elapsed={replayElapsed}
          duration={replayDuration}
          speed={replaySpeed}
          untimedCount={untimedRouteCount}
          onTogglePlaying={onToggleReplayPlaying}
          onRestart={onRestartReplay}
          onCycleSpeed={onCycleReplaySpeed}
          onClose={onCloseReplay}
        />
      )}
      {isRouteListOpen && (
        <RouteList
          onClose={handleCloseRouteList}
          onMessage={setMessage}
          onSelect={onSelectRoute}
          selectedRouteId={selectedRoute?.id}
          recordingInProgress={recording.isRecording || recording.isBusy}
        />
      )}
      <input ref={fileInput} className="hidden" type="file" multiple onChange={handleImport} />
    </>
  );
};
