import React, { useEffect, useMemo, useRef, useState } from "react";
import { DomEvent, latLngBounds } from "leaflet";
import { useMap } from "react-leaflet";

import { visitTime, type Route } from "../routes/route";
import { deleteAllRoutes, deleteRoute, useRoutes } from "../storage/db";

interface RouteListProps {
  onClose: () => void;
  onSelect: (route: Route) => void;
}

export const RouteList: React.FC<RouteListProps> = ({ onClose, onSelect }) => {
  const map = useMap();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const routes = useRoutes();
  const [error, setError] = useState<string | null>(null);
  const sortedRoutes = useMemo(
    () => [...routes].sort((first, second) => (visitTime(second) ?? -Infinity) - (visitTime(first) ?? -Infinity)),
    [routes],
  );

  useEffect(() => {
    const dialog = dialogRef.current!;
    DomEvent.disableClickPropagation(dialog);
    DomEvent.disableScrollPropagation(dialog);
    dialog.showModal();
  }, []);

  const handleSelect = (route: Route): void => {
    const bounds = latLngBounds(route.segments.flat());
    map.fitBounds(bounds, { paddingTopLeft: [32, 128], paddingBottomRight: [32, 224], maxZoom: 16 });
    onSelect(route);
  };

  const handleDelete = async (route: Route | null): Promise<void> => {
    if (!confirm(route ? `Delete "${route.name}"?` : "Delete all routes?")) {
      return;
    }

    setError(null);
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="route-list-title"
      onClose={onClose}
      className="fixed inset-0 m-auto flex max-h-[80dvh] w-[calc(100%-2rem)] max-w-lg flex-col rounded-xl bg-white p-0 text-base text-slate-900 shadow-xl backdrop:bg-black/40"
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
      {sortedRoutes.length === 0 ? (
        <p className="p-4">No routes yet.</p>
      ) : (
        <ul className="min-h-0 overflow-y-auto overscroll-contain">
          {sortedRoutes.map((route) => {
            const time = visitTime(route);
            return (
              <li key={route.id} className="flex items-center border-b border-slate-200">
                <button
                  type="button"
                  className="min-h-16 min-w-0 flex-1 px-4 py-3 text-left hover:bg-slate-100 disabled:opacity-50"
                  disabled={route.segments.every((segment) => segment.length === 0)}
                  onClick={() => handleSelect(route)}
                >
                  <span className="block font-medium wrap-anywhere">{route.name}</span>
                  <span className="block text-sm text-slate-600">
                    {time === undefined ? "date unknown" : new Date(time).toLocaleString()} - {route.source}
                  </span>
                </button>
                <button
                  type="button"
                  className="min-h-11 shrink-0 px-4 text-red-700 hover:bg-red-50"
                  aria-label={`Delete ${route.name}`}
                  onClick={() => handleDelete(route)}
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <footer className="shrink-0 border-t border-slate-200 p-3">
        <button
          type="button"
          className="min-h-11 w-full rounded-lg border border-red-700 px-4 text-red-700 disabled:opacity-50"
          disabled={routes.length === 0}
          onClick={() => handleDelete(null)}
        >
          Delete all
        </button>
      </footer>
    </dialog>
  );
};
