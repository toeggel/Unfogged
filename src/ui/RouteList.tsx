import React, { useEffect, useMemo, useRef, useState } from "react";
import { DomEvent, latLngBounds } from "leaflet";
import { useMap } from "react-leaflet";

import { importGpxFiles } from "../routes/import-gpx";
import { visitTime, type Route } from "../routes/route";
import { deleteAllRoutes, deleteRoute, useRoutes } from "../storage/db";
import { saveGpxFile } from "../storage/gpx-files";
import { Icon } from "./Icon";

const PANEL_BUTTON =
  "min-h-11 rounded-lg px-2 focus-visible:-outline-offset-3 enabled:hover:bg-surface-hover enabled:active:bg-outline/40 disabled:opacity-50";

interface RouteListProps {
  onClose: () => void;
  onMessage: (message: { text: string; isError: boolean } | null) => void;
  onSelect: (route: Route) => void;
  selectedRouteId: string | undefined;
  recordingInProgress: boolean;
}

export const RouteList: React.FC<RouteListProps> = ({
  onClose,
  onMessage,
  onSelect,
  selectedRouteId,
  recordingInProgress,
}) => {
  const map = useMap();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const routes = useRoutes();
  const hasRecording = recordingInProgress || routes.some((route) => route.recording === true);
  const sortedRoutes = useMemo(
    () => [...routes].sort((first, second) => (visitTime(second) ?? -Infinity) - (visitTime(first) ?? -Infinity)),
    [routes],
  );

  useEffect(() => {
    const dialog = dialogRef.current!;
    DomEvent.disableClickPropagation(dialog);
    DomEvent.disableScrollPropagation(dialog);
    dialog.show();
    const attributionPosition = map.attributionControl.getPosition();
    map.attributionControl.setPosition("topright");
    return () => {
      map.attributionControl.setPosition(attributionPosition);
    };
  }, [map]);

  const handleSelect = (route: Route): void => {
    const bounds = latLngBounds(route.segments.flat());
    const mapBottom = map.getContainer().getBoundingClientRect().bottom;
    const panelTop = dialogRef.current!.getBoundingClientRect().top;
    map.fitBounds(bounds, {
      paddingTopLeft: [24, 80],
      paddingBottomRight: [24, mapBottom - panelTop + 24],
      maxZoom: 16,
    });
    onSelect(route);
  };

  const handleDelete = async (route: Route | null): Promise<void> => {
    if (!confirm(route ? `Delete "${route.name}"?` : "Delete all routes?")) {
      return;
    }

    onMessage(null);
    try {
      if (route) {
        await deleteRoute(route.id);
      } else {
        await deleteAllRoutes();
      }
    } catch {
      onMessage({ text: "Could not delete routes.", isError: true });
    }
  };

  const handleExport = async (filename: string, routesToExport: Route[]): Promise<void> => {
    setIsExporting(true);
    onMessage(null);

    try {
      if (await saveGpxFile(filename, routesToExport)) {
        onMessage({ text: `Exported ${routesToExport.length} routes.`, isError: false });
      }
    } catch (exportError) {
      onMessage({
        text: exportError instanceof Error ? exportError.message : "Could not export routes.",
        isError: true,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    const input = event.currentTarget;
    setIsImporting(true);
    onMessage(null);
    try {
      const result = await importGpxFiles(files);
      if (result.routes.length > 0) {
        map.fitBounds(latLngBounds(result.routes.flatMap((route) => route.segments.flat())), {
          paddingTopLeft: [32, 32],
          paddingBottomRight: [32, 224],
          maxZoom: 16,
        });
        onClose();
      }

      onMessage({
        text: `Imported ${result.addedCount} routes, ${result.duplicateCount} duplicates, ${result.failedFiles} files failed`,
        isError: result.failedFiles > 0,
      });
    } catch (importError) {
      onMessage({
        text:
          importError instanceof Error ? `Could not import routes: ${importError.message}` : "Could not import routes.",
        isError: true,
      });
    } finally {
      input.value = "";
      setIsImporting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="route-list-title"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !isImporting) {
          onClose();
        }
      }}
      className="absolute inset-x-0 top-auto bottom-0 z-[1001] mx-auto my-0 flex h-1/2 max-h-none w-full max-w-lg flex-col rounded-t-xl border border-outline bg-surface p-0 text-base text-content shadow-xl"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-outline px-4 py-2">
        <h1 id="route-list-title" className="text-lg font-semibold">
          Routes
        </h1>
        <button
          type="button"
          className={`${PANEL_BUTTON} px-3 font-medium`}
          disabled={isImporting}
          onClick={onClose}
          autoFocus
        >
          Close
        </button>
      </header>
      {sortedRoutes.length === 0 ? (
        <p className="p-4">No routes yet.</p>
      ) : (
        <ul className="min-h-0 overflow-y-auto overscroll-contain">
          {sortedRoutes.map((route) => {
            const time = visitTime(route);
            const isSelected = route.id === selectedRouteId;
            const buttonState = isSelected
              ? "enabled:hover:bg-on-accent/10 enabled:active:bg-on-accent/20 focus-visible:outline-on-accent"
              : "enabled:hover:bg-surface-hover enabled:active:bg-outline/40";
            const iconButton = `flex min-h-11 w-13 shrink-0 items-center justify-center self-stretch focus-visible:-outline-offset-3 disabled:opacity-50 ${buttonState}`;
            return (
              <li
                key={route.id}
                className={`flex items-center border-b border-outline ${isSelected ? "bg-route-selected text-on-accent" : ""}`}
              >
                <button
                  type="button"
                  className={`min-h-16 min-w-0 flex-1 px-4 py-3 text-left focus-visible:-outline-offset-3 disabled:opacity-50 ${buttonState}`}
                  disabled={route.segments.every((segment) => segment.length === 0)}
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(route)}
                >
                  <span className="block font-medium wrap-anywhere">{route.name}</span>
                  <span className={`block text-sm ${isSelected ? "" : "text-muted"}`}>
                    {time === undefined
                      ? "date unknown"
                      : new Date(time).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}{" "}
                    - {route.source}
                  </span>
                </button>
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Export ${route.name}`}
                  disabled={isExporting || route.recording === true}
                  onClick={() => handleExport(`${route.name.replace(/[\\/:*?"<>|]+/g, "-")}.gpx`, [route])}
                >
                  <Icon>
                    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                  </Icon>
                </button>
                <button
                  type="button"
                  className={`${iconButton} ${isSelected ? "" : "text-danger"}`}
                  aria-label={`Delete ${route.name}`}
                  onClick={() => handleDelete(route)}
                >
                  <Icon>
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </Icon>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {hasRecording && (
        <p className="px-4 pt-2 text-sm text-muted">Stop recording before exporting it or all routes.</p>
      )}
      <footer className="mt-auto flex shrink-0 items-center justify-between border-t border-outline px-2 pt-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)]">
        <button
          type="button"
          className={`${PANEL_BUTTON} text-sm text-danger`}
          disabled={routes.length === 0}
          onClick={() => handleDelete(null)}
        >
          Delete all
        </button>
        <button
          type="button"
          className={`${PANEL_BUTTON} text-sm`}
          disabled={isImporting}
          onClick={() => fileInputRef.current?.click()}
        >
          Import GPX
        </button>
        <button
          type="button"
          className={`${PANEL_BUTTON} text-sm`}
          disabled={routes.length === 0 || isExporting || hasRecording}
          onClick={() => handleExport(`unfogged-${new Date().toISOString().slice(0, 10)}.gpx`, routes)}
        >
          Export GPX
        </button>
      </footer>
      <input ref={fileInputRef} className="hidden" type="file" multiple onChange={handleImport} />
    </dialog>
  );
};
