import React from "react";
import { Polyline } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import { type Route } from "../routes/route";

interface RouteLinesProps {
  routes: Route[];
  highlightedRoute?: Route;
}

const toPositions = (route: Route): LatLngExpression[][] =>
  route.segments.map((segment) => segment.map((point) => [point.lat, point.lng]));

export const RouteLines: React.FC<RouteLinesProps> = ({ routes, highlightedRoute }) => {
  const lines = routes
    .filter((route) => route.id !== highlightedRoute?.id)
    .flatMap((route) => toPositions(route).map((positions, index) => ({ key: `${route.id}-${index}`, positions })));
  const highlightedLines = highlightedRoute ? toPositions(highlightedRoute) : [];

  // Casings go first so crossing lines are not cut by another route's casing.
  return (
    <>
      {lines.map((line) => (
        <Polyline
          key={`casing-${line.key}`}
          positions={line.positions}
          pathOptions={{ className: "route-casing", weight: 6 }}
        />
      ))}
      {lines.map((line) => (
        <Polyline key={line.key} positions={line.positions} pathOptions={{ className: "route-line", weight: 3 }} />
      ))}
      {highlightedLines.map((positions, index) => (
        <Polyline
          key={`highlight-casing-${index}`}
          positions={positions}
          pathOptions={{ className: "route-casing", weight: 10 }}
        />
      ))}
      {highlightedLines.map((positions, index) => (
        <Polyline
          key={`highlight-${index}`}
          positions={positions}
          pathOptions={{ className: "route-line-selected", weight: 6 }}
        />
      ))}
    </>
  );
};
