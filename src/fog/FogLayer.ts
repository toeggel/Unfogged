import { bounds, DomUtil, LatLngBounds, Layer, type Bounds, type Map as LeafletMap, type ZoomAnimEvent } from "leaflet";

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
  private zoomAnimating = false;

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
    canvas.classList.add("leaflet-zoom-animated");
    DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
    pane.appendChild(canvas);
    this.canvas = canvas;
    this.context = context;

    map.on("moveend resize", this.redraw);
    map.on("zoomend", this.finishZoom);
    map.on("move", this.scheduleRedraw);
    map.on("zoomanim", this.animateZoom);
    this.redraw();
    return this;
  }

  onRemove(map: LeafletMap): this {
    map.off("moveend resize", this.redraw);
    map.off("zoomend", this.finishZoom);
    map.off("move", this.scheduleRedraw);
    map.off("zoomanim", this.animateZoom);
    if (this.redrawFrame !== null) {
      cancelAnimationFrame(this.redrawFrame);
      this.redrawFrame = null;
    }
    this.canvas?.remove();
    this.canvas = null;
    this.context = null;
    this.map = null;
    this.zoomAnimating = false;
    return this;
  }

  setRoutes(routes: Route[]): void {
    this.routes = routes;
    this.redraw();
  }

  private scheduleRedraw = (): void => {
    if (this.zoomAnimating || this.redrawFrame !== null) {
      return;
    }

    this.redrawFrame = requestAnimationFrame(() => {
      this.redrawFrame = null;
      this.redraw();
    });
  };

  private redraw = (): void => {
    if (this.zoomAnimating) {
      return;
    }
    if (this.redrawFrame !== null) {
      cancelAnimationFrame(this.redrawFrame);
      this.redrawFrame = null;
    }
    if (this.map === null || this.canvas === null || this.context === null) {
      return;
    }

    this.draw(bounds([0, 0], this.map.getSize()), 1);
  };

  private finishZoom = (): void => {
    this.zoomAnimating = false;
    this.redraw();
  };

  private animateZoom = (event: ZoomAnimEvent): void => {
    if (this.map === null || this.canvas === null) {
      return;
    }
    this.zoomAnimating = true;
    if (this.redrawFrame !== null) {
      cancelAnimationFrame(this.redrawFrame);
      this.redrawFrame = null;
    }

    const map = this.map;
    const scale = map.getZoomScale(event.zoom);
    const size = map.getSize();
    const targetCenter = map.latLngToContainerPoint(event.center);
    const targetHalfSize = size.divideBy(2 * scale);
    const viewBounds = bounds([0, 0], size)
      .extend(targetCenter.subtract(targetHalfSize))
      .extend(targetCenter.add(targetHalfSize));
    const origin = map.containerPointToLatLng(viewBounds.getTopLeft());
    const offset = map
      .project(origin, event.zoom)
      .subtract(map.project(event.center, event.zoom))
      .add(map.containerPointToLayerPoint(size.divideBy(2)));

    // Expand coverage before the transition; zooming out needs only a lower-resolution bitmap.
    this.canvas.classList.remove("leaflet-zoom-animated");
    this.draw(viewBounds, Math.min(1, scale));
    this.canvas.getBoundingClientRect();
    this.canvas.classList.add("leaflet-zoom-animated");
    DomUtil.setTransform(this.canvas, offset, scale);
  };

  private draw = (viewBounds: Bounds, resolution: number): void => {
    if (this.map === null || this.canvas === null || this.context === null) {
      return;
    }

    const size = viewBounds.getSize();
    const origin = viewBounds.getTopLeft();
    DomUtil.setPosition(this.canvas, this.map.containerPointToLayerPoint(origin));
    this.canvas.width = Math.ceil(size.x * resolution);
    this.canvas.height = Math.ceil(size.y * resolution);
    this.canvas.style.width = `${size.x}px`;
    this.canvas.style.height = `${size.y}px`;

    const routeBounds = new LatLngBounds(
      this.map.containerPointToLatLng(origin),
      this.map.containerPointToLatLng(viewBounds.getBottomRight()),
    ).pad(ROUTE_BOUNDS_PADDING);
    const routes = this.routes.filter((route) => this.intersectsBounds(route.segments.flat(), routeBounds));
    const map = this.map;
    const centerPoint = map.getSize().divideBy(2);
    const center = map.containerPointToLatLng(centerPoint);
    const nextPoint = map.containerPointToLatLng(centerPoint.add([1, 0]));
    const metresPerPixel = map.distance(center, nextPoint);

    drawFog(
      this.context,
      routes,
      Date.now(),
      (lat, lng) => {
        const point = map.latLngToContainerPoint([lat, lng]);
        return { x: (point.x - origin.x) * resolution, y: (point.y - origin.y) * resolution };
      },
      metresPerPixel / resolution,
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
