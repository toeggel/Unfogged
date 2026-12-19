import React from "react";
import { Polyline } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import { type Route } from "../routes/route";

interface RouteLinesProps {
  routes: Route[];
}

export const RouteLines: React.FC<RouteLinesProps> = ({ routes }) => (
  <>
    {routes.flatMap((route) =>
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
  </>
);
