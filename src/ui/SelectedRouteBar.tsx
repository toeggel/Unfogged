import React, { useState } from "react";

import { deleteRoute } from "../storage/db";
import { visitTime, type Route } from "../routes/route";

interface SelectedRouteBarProps {
  route: Route;
  onClose: () => void;
}

export const SelectedRouteBar: React.FC<SelectedRouteBarProps> = ({ route, onClose }) => {
  const [error, setError] = useState<string | null>(null);
  const time = visitTime(route);

  const handleDelete = async (): Promise<void> => {
    if (!confirm(`Delete "${route.name}"?`)) {
      return;
    }

    setError(null);
    try {
      await deleteRoute(route.id);
      onClose();
    } catch {
      setError("Could not delete route.");
    }
  };

  return (
    <div className="pointer-events-auto w-full max-w-sm">
      <div className="flex items-center gap-1 rounded-xl bg-white px-3 py-1 text-slate-900 shadow-lg">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={route.name}>
            {route.name}
          </p>
          <p className="truncate text-xs text-slate-600">
            {time === undefined ? "date unknown" : new Date(time).toLocaleString()}
          </p>
        </div>
        <button
          type="button"
          className="min-h-11 shrink-0 px-2 text-sm font-medium text-red-700"
          onClick={() => void handleDelete()}
        >
          Delete
        </button>
        <button type="button" className="min-h-11 shrink-0 px-2 text-sm font-medium" onClick={onClose}>
          Close
        </button>
      </div>
      {error && (
        <p className="mt-1 rounded-lg bg-white px-3 py-2 text-sm text-red-700 shadow" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
