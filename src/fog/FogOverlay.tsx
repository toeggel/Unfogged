import React, { useEffect, useMemo } from "react";
import { useMap } from "react-leaflet";

import { type Route, type RoutePoint } from "../routes/route";
import { type FogMode } from "./drawFog";
import { FogLayer } from "./FogLayer";

interface FogOverlayProps {
  routes: Route[];
  mode?: FogMode;
  dots?: RoutePoint[];
}

export const FogOverlay: React.FC<FogOverlayProps> = ({ routes, mode = "age", dots }) => {
  const map = useMap();
  const layer = useMemo(() => new FogLayer([], mode), [mode]);

  useEffect(() => {
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [layer, map]);

  useEffect(() => {
    layer.setRoutes(routes, dots);
  }, [layer, routes, dots]);

  return null;
};
