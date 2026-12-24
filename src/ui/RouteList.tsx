import React, { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { DomEvent, latLngBounds } from "leaflet";
import { useMap } from "react-leaflet";

import { visitTime, type Route } from "../routes/route";
import { parseBackup, toBackup } from "../storage/backup";
import { addMissingRoutes, deleteAllRoutes, deleteRoute, useRoutes } from "../storage/db";

interface BackupFilePlugin {
  save(options: { filename: string; contents: string }): Promise<{ saved: boolean }>;
}

const BackupFile = registerPlugin<BackupFilePlugin>("BackupFile");

const PANEL_BUTTON =
  "min-h-11 rounded-lg px-2 focus-visible:-outline-offset-3 enabled:hover:bg-surface-hover enabled:active:bg-outline/40 disabled:opacity-50";

interface RouteListProps {
  onClose: () => void;
  onMessage: (message: { text: string; isError: boolean } | null) => void;
  onSelect: (route: Route) => void;
  selectedRouteId: string | undefined;
}

export const RouteList: React.FC<RouteListProps> = ({ onClose, onMessage, onSelect, selectedRouteId }) => {
  const map = useMap();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const routes = useRoutes();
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

  const handleBackup = async (): Promise<void> => {
    setIsBackingUp(true);
    onMessage(null);

    try {
      const date = new Date().toISOString().slice(0, 10);
      const filename = `unfogged-backup-${date}.json`;
      const contents = JSON.stringify(toBackup(routes), null, 2);
      if (Capacitor.isNativePlatform()) {
        const { saved } = await BackupFile.save({ filename, contents });
        if (saved) {
          onMessage({ text: "Backup saved.", isError: false });
        }
      } else {
        const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (backupError) {
      onMessage({
        text: backupError instanceof Error ? backupError.message : "Could not back up routes.",
        isError: true,
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) {
      return;
    }

    onMessage(null);
    try {
      const backupRoutes = parseBackup(await file.text());
      const addedCount = await addMissingRoutes(backupRoutes);
      onMessage({
        text: `Restored ${addedCount} routes, ${backupRoutes.length - addedCount} already present.`,
        isError: false,
      });
    } catch (restoreError) {
      onMessage({
        text: restoreError instanceof Error ? restoreError.message : "Could not restore routes.",
        isError: true,
      });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="route-list-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onClose();
        }
      }}
      className="absolute inset-x-0 top-auto bottom-0 z-[1001] mx-auto my-0 flex h-1/2 max-h-none w-full max-w-lg flex-col rounded-t-xl border border-outline bg-surface p-0 text-base text-content shadow-xl"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-outline px-4 py-2">
        <h1 id="route-list-title" className="text-lg font-semibold">
          Routes
        </h1>
        <button type="button" className={`${PANEL_BUTTON} px-3 font-medium`} onClick={onClose} autoFocus>
          Close
        </button>
      </header>
      {sortedRoutes.length === 0 ? (
        <p className="p-4">No routes yet.</p>
      ) : (
        <ul className="min-h-0 overflow-y-auto overscroll-contain">
          {sortedRoutes.map((route) => {
            const time = visitTime(route);
            return (
              <li
                key={route.id}
                className={`flex items-center border-b border-outline ${route.id === selectedRouteId ? "bg-route-selected text-on-accent" : ""}`}
              >
                <button
                  type="button"
                  className={`min-h-16 min-w-0 flex-1 px-4 py-3 text-left focus-visible:-outline-offset-3 disabled:opacity-50 ${route.id === selectedRouteId ? "enabled:hover:bg-on-accent/10 enabled:active:bg-on-accent/20 focus-visible:outline-on-accent" : "enabled:hover:bg-surface-hover enabled:active:bg-outline/40"}`}
                  disabled={route.segments.every((segment) => segment.length === 0)}
                  aria-pressed={route.id === selectedRouteId}
                  onClick={() => handleSelect(route)}
                >
                  <span className="block font-medium wrap-anywhere">{route.name}</span>
                  <span className={`block text-sm ${route.id === selectedRouteId ? "" : "text-muted"}`}>
                    {time === undefined
                      ? "date unknown"
                      : new Date(time).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}{" "}
                    - {route.source}
                  </span>
                </button>
                <button
                  type="button"
                  className={`flex min-h-11 w-13 shrink-0 items-center justify-center self-stretch focus-visible:-outline-offset-3 ${route.id === selectedRouteId ? "text-on-accent hover:bg-on-accent/10 active:bg-on-accent/20 focus-visible:outline-on-accent" : "text-danger hover:bg-surface-hover active:bg-outline/40"}`}
                  aria-label={`Delete ${route.name}`}
                  onClick={() => handleDelete(route)}
                >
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
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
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
        <button type="button" className={`${PANEL_BUTTON} text-sm`} disabled={isBackingUp} onClick={handleBackup}>
          Backup
        </button>
        <button type="button" className={`${PANEL_BUTTON} text-sm`} onClick={() => fileInputRef.current?.click()}>
          Restore
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleRestore}
        />
      </footer>
    </dialog>
  );
};
