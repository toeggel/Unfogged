import { DomUtil, Layer, latLngBounds, type Map as LeafletMap } from "leaflet";

import { drawFog, type FogMode, type ToPixel } from "./drawFog";
import { drawTrails } from "./drawTrails";
import { type Route, type RoutePoint } from "../routes/route";

const FOG_PANE = "fogPane";

export type FogLayerMode = FogMode | "trails";

export class FogLayer extends Layer {
  private routes: Route[];
  private map: LeafletMap | null = null;
  private canvas = document.createElement("canvas");
  private dots: RoutePoint[] = [];

  constructor(
    routes: Route[],
    private mode: FogLayerMode = "age",
  ) {
    super({ pane: FOG_PANE });
    this.routes = routes;
  }

  onAdd(map: LeafletMap): this {
    this.map = map;
    const pane = map.getPane(FOG_PANE) ?? map.createPane(FOG_PANE);
    // Between tiles (200) and route lines in the overlay pane (400).
    pane.style.zIndex = "350";
    this.canvas.style.position = "absolute";
    this.canvas.style.pointerEvents = "none";
    pane.appendChild(this.canvas);
    map.on("move moveend zoomend resize", this.redraw);
    this.redraw();
    return this;
  }

  onRemove(map: LeafletMap): this {
    map.off("move moveend zoomend resize", this.redraw);
    this.canvas.remove();
    this.map = null;
    return this;
  }

  setRoutes(routes: Route[], dots: RoutePoint[] = []): void {
    this.routes = routes;
    this.dots = dots;
    this.redraw();
  }

  private redraw = (): void => {
    const map = this.map;
    if (map === null) {
      return;
    }

    const size = map.getSize();
    DomUtil.setPosition(this.canvas, map.containerPointToLayerPoint([0, 0]));
    this.canvas.width = size.x;
    this.canvas.height = size.y;

    const bounds = map.getBounds().pad(0.1);
    const routes = this.routes.filter((route) => {
      const points = route.segments.flat();
      return points.length > 0 && bounds.intersects(latLngBounds(points));
    });
    const context = this.canvas.getContext("2d")!;
    const toPixel: ToPixel = (lat, lng) => map.latLngToContainerPoint([lat, lng]);
    if (this.mode === "trails") {
      drawTrails(context, routes, toPixel, this.dots);
      return;
    }

    const center = map.containerPointToLatLng([size.x / 2, size.y / 2]);
    const metresPerPixel = map.distance(center, map.containerPointToLatLng([size.x / 2 + 1, size.y / 2]));
    drawFog(context, routes, Date.now(), toPixel, metresPerPixel, this.mode, this.dots);
  };
}
