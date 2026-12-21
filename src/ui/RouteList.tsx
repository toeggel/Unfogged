import React, { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { DomEvent, latLngBounds } from "leaflet";
import { useMap } from "react-leaflet";

import { visitTime, type Route } from "../routes/route";
import { parseBackup, toBackup } from "../storage/backup";
import { addMissingRoutes, deleteAllRoutes, deleteRoute, useRoutes } from "../storage/db";

interface RouteListProps {
  onClose: () => void;
  onSelect: (route: Route) => void;
  selectedRouteId: string | undefined;
}

export const RouteList: React.FC<RouteListProps> = ({ onClose, onSelect, selectedRouteId }) => {
  const map = useMap();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const routes = useRoutes();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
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

    setError(null);
    setMessage(null);
    try {
      if (route) {
        await deleteRoute(route.id);
      } else {
        await deleteAllRoutes();
      }
    } catch {
      setError("Could not delete routes.");
    }
  };

  const handleBackup = async (): Promise<void> => {
    setError(null);
    setMessage(null);
    const date = new Date().toISOString().slice(0, 10);
    const filename = `unfogged-backup-${date}.json`;
    const contents = JSON.stringify(toBackup(routes), null, 2);

    try {
      if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.writeFile({
          path: filename,
          data: contents,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });
        await Share.share({ title: "Unfogged backup", url: uri, dialogTitle: "Share backup" });
        setMessage("Backup ready to share.");
      } else {
        const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setMessage("Backup downloaded.");
      }
    } catch (backupError) {
      setError(backupError instanceof Error ? backupError.message : "Could not back up routes.");
    }
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) {
      return;
    }

    setError(null);
    setMessage(null);
    try {
      const backupRoutes = parseBackup(await file.text());
      const addedCount = await addMissingRoutes(backupRoutes);
      setMessage(`Restored ${addedCount} routes, ${backupRoutes.length - addedCount} already present.`);
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "Could not restore routes.");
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
      className="absolute inset-x-0 top-auto bottom-0 z-[1001] mx-auto my-0 flex h-1/2 max-h-none w-full max-w-lg flex-col rounded-t-xl bg-white p-0 text-base text-slate-900 shadow-xl"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-2">
        <h1 id="route-list-title" className="text-lg font-semibold">
          Routes
        </h1>
        <button type="button" className="min-h-11 px-3 font-medium" onClick={onClose} autoFocus>
          Close
        </button>
      </header>
      {error && (
        <p role="alert" className="shrink-0 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="shrink-0 px-4 py-2 text-sm">
          {message}
        </p>
      )}
      {sortedRoutes.length === 0 ? (
        <p className="p-4">No routes yet.</p>
      ) : (
        <ul className="min-h-0 overflow-y-auto overscroll-contain">
          {sortedRoutes.map((route) => {
            const time = visitTime(route);
            return (
              <li
                key={route.id}
                className={`flex items-center border-b border-slate-200 ${route.id === selectedRouteId ? "bg-orange-100" : ""}`}
              >
                <button
                  type="button"
                  className={`min-h-16 min-w-0 flex-1 px-4 py-3 text-left disabled:opacity-50 ${route.id === selectedRouteId ? "hover:bg-orange-100" : "hover:bg-slate-100"}`}
                  disabled={route.segments.every((segment) => segment.length === 0)}
                  aria-pressed={route.id === selectedRouteId}
                  onClick={() => handleSelect(route)}
                >
                  <span className="block font-medium wrap-anywhere">{route.name}</span>
                  <span className="block text-sm text-slate-600">
                    {time === undefined
                      ? "date unknown"
                      : new Date(time).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}{" "}
                    - {route.source}
                  </span>
                </button>
                <button
                  type="button"
                  className="flex min-h-11 shrink-0 items-center px-4 text-red-700 hover:bg-red-50"
                  aria-label={`Delete ${route.name}`}
                  onClick={() => handleDelete(route)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-5"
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
      <footer className="mt-auto flex shrink-0 items-center justify-between border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          className="min-h-11 px-2 text-sm text-red-700 disabled:opacity-50"
          disabled={routes.length === 0}
          onClick={() => handleDelete(null)}
        >
          Delete all
        </button>
        <button type="button" className="min-h-11 px-2 text-sm" onClick={handleBackup}>
          Backup
        </button>
        <button type="button" className="min-h-11 px-2 text-sm" onClick={() => fileInputRef.current?.click()}>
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
