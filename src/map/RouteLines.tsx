import React from "react";
import { Polyline } from "react-leaflet";

import { type Route } from "../routes/route";

interface RouteLinesProps {
  routes: Route[];
  highlightedRoute?: Route;
}

export const RouteLines: React.FC<RouteLinesProps> = ({ routes, highlightedRoute }) => {
  const lines = routes
    .filter((route) => route.id !== highlightedRoute?.id)
    .flatMap((route) => route.segments.map((positions, index) => ({ key: `${route.id}-${index}`, positions })));
  const highlightedLines = highlightedRoute?.segments ?? [];

  // Casings go first so crossing lines are not cut by another route's casing.
  // className must be a top-level prop: Leaflet ignores it in pathOptions, which only update the style.
  return (
    <>
      {lines.map((line) => (
        <Polyline key={`casing-${line.key}`} positions={line.positions} className="route-casing" weight={6} />
      ))}
      {lines.map((line) => (
        <Polyline key={line.key} positions={line.positions} className="route-line" weight={3} />
      ))}
      {highlightedLines.map((positions, index) => (
        <Polyline key={`highlight-casing-${index}`} positions={positions} className="route-casing" weight={10} />
      ))}
      {highlightedLines.map((positions, index) => (
        <Polyline key={`highlight-${index}`} positions={positions} className="route-line-selected" weight={6} />
      ))}
    </>
  );
};
