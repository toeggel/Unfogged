import React from "react";
import { Polyline } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import { type Route } from "../routes/route";

interface RouteLinesProps {
  routes: Route[];
  highlightedRoute?: Route;
}

export const RouteLines: React.FC<RouteLinesProps> = ({ routes, highlightedRoute }) => (
  <>
    {routes
      .filter((route) => route.id !== highlightedRoute?.id)
      .flatMap((route) =>
        route.segments.map((segment, segmentIndex) => {
          const positions: LatLngExpression[] = segment.map((point) => [point.lat, point.lng]);
          return (
            <Polyline
              key={`${route.id}-${segmentIndex}`}
              positions={positions}
              pathOptions={{ color: "#2563eb", weight: 3, opacity: 0.9 }}
            />
          );
        }),
      )}
    {highlightedRoute?.segments.map((segment, segmentIndex) => {
      const positions: LatLngExpression[] = segment.map((point) => [point.lat, point.lng]);
      return (
        <Polyline
          key={`highlight-${highlightedRoute.id}-${segmentIndex}`}
          positions={positions}
          pathOptions={{ color: "#f97316", weight: 7, opacity: 1 }}
        />
      );
    })}
  </>
);
