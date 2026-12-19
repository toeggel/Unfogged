import { DomUtil, Layer, type LatLngBounds, type Map as LeafletMap } from "leaflet";

import { drawFog } from "./drawFog";
import { type Route, type RoutePoint } from "../routes/route";

export const FOG_PANE = "fogPane";
export const FOG_PANE_Z_INDEX = 350;
const ROUTE_BOUNDS_PADDING = 0.1;

export class FogLayer extends Layer {
  private routes: Route[];
  private map: LeafletMap | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private redrawFrame: number | null = null;

  constructor(routes: Route[]) {
    super({ pane: FOG_PANE });
    this.routes = routes;
  }

  onAdd(map: LeafletMap): this {
    this.map = map;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context === null) {
      throw new Error("Could not create fog canvas context");
    }

    const pane = map.getPane(FOG_PANE);
    if (pane === undefined) {
      throw new Error(`Map pane "${FOG_PANE}" does not exist`);
    }

    canvas.style.position = "absolute";
    canvas.style.pointerEvents = "none";
    DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
    pane.appendChild(canvas);
    this.canvas = canvas;
    this.context = context;

    map.on("moveend zoomend resize", this.redraw);
    map.on("move", this.scheduleRedraw);
    this.redraw();
    return this;
  }

  onRemove(map: LeafletMap): this {
    map.off("moveend zoomend resize", this.redraw);
    map.off("move", this.scheduleRedraw);
    if (this.redrawFrame !== null) {
      cancelAnimationFrame(this.redrawFrame);
      this.redrawFrame = null;
    }
    this.canvas?.remove();
    this.canvas = null;
    this.context = null;
    this.map = null;
    return this;
  }

  setRoutes(routes: Route[]): void {
    this.routes = routes;
    this.redraw();
  }

  private scheduleRedraw = (): void => {
    if (this.redrawFrame !== null) {
      return;
    }

    this.redrawFrame = requestAnimationFrame(() => {
      this.redrawFrame = null;
      this.redraw();
    });
  };

  private redraw = (): void => {
    if (this.redrawFrame !== null) {
      cancelAnimationFrame(this.redrawFrame);
      this.redrawFrame = null;
    }
    if (this.map === null || this.canvas === null || this.context === null) {
      return;
    }

    const size = this.map.getSize();
    DomUtil.setPosition(this.canvas, this.map.containerPointToLayerPoint([0, 0]));
    this.canvas.width = size.x;
    this.canvas.height = size.y;
    this.canvas.style.width = `${size.x}px`;
    this.canvas.style.height = `${size.y}px`;

    const bounds = this.map.getBounds().pad(ROUTE_BOUNDS_PADDING);
    const routes = this.routes.filter((route) => this.intersectsBounds(route.segments.flat(), bounds));
    const map = this.map;
    const center = map.containerPointToLatLng([size.x / 2, size.y / 2]);
    const nextPoint = map.containerPointToLatLng([size.x / 2 + 1, size.y / 2]);
    const metresPerPixel = map.distance(center, nextPoint);

    drawFog(
      this.context,
      routes,
      Date.now(),
      (lat, lng) => {
        const point = map.latLngToContainerPoint([lat, lng]);
        return { x: point.x, y: point.y };
      },
      metresPerPixel,
    );
  };

  private intersectsBounds(points: RoutePoint[], bounds: LatLngBounds): boolean {
    if (points.length === 0) {
      return false;
    }

    let south = Infinity;
    let north = -Infinity;
    let west = Infinity;
    let east = -Infinity;
    for (const point of points) {
      south = Math.min(south, point.lat);
      north = Math.max(north, point.lat);
      west = Math.min(west, point.lng);
      east = Math.max(east, point.lng);
    }

    return !(
      north < bounds.getSouth() ||
      south > bounds.getNorth() ||
      east < bounds.getWest() ||
      west > bounds.getEast()
    );
  }
}
