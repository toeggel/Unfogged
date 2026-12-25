// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DomUtil, map, point, type Map as LeafletMap } from "leaflet";

import { drawFog } from "./drawFog";
import { FOG_PANE, FogLayer } from "./FogLayer";
import { type Route } from "../routes/route";

vi.mock("./drawFog", () => ({ drawFog: vi.fn() }));

describe("FogLayer zoom", () => {
  let leafletMap: LeafletMap;
  let container: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let fog: FogLayer;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as CanvasRenderingContext2D);
    container = document.createElement("div");
    Object.defineProperties(container, {
      clientWidth: { value: 390 },
      clientHeight: { value: 844 },
    });
    document.body.append(container);
    leafletMap = map(container, { zoomSnap: 0 }).setView([47.37, 8.54], 14);
    leafletMap.createPane(FOG_PANE);
    fog = new FogLayer([]).addTo(leafletMap);
    const element = container.querySelector("canvas");
    if (element === null) {
      throw new Error("Fog canvas missing");
    }
    canvas = element;
  });

  afterEach(() => {
    leafletMap.remove();
    container.remove();
    vi.restoreAllMocks();
  });

  it("covers the target viewport when zooming out without growing the bitmap", () => {
    const center = leafletMap.containerPointToLatLng([320, 240]);
    const zoom = 10.5;
    const scale = leafletMap.getZoomScale(zoom);
    leafletMap.fire("zoomanim", { center, zoom });

    expect(canvas.width).toBe(390);
    expect(canvas.height).toBe(844);
    expect(parseFloat(canvas.style.width) * scale).toBeCloseTo(390);
    expect(parseFloat(canvas.style.height) * scale).toBeCloseTo(844);
    expect(canvas.classList.contains("leaflet-zoom-animated")).toBe(true);
  });

  it.each([12.5, 15.35])("keeps projected corridors aligned at zoom %s", (zoom) => {
    const center = leafletMap.containerPointToLatLng([320, 240]);
    const scale = leafletMap.getZoomScale(zoom);
    const resolution = Math.min(1, scale);
    leafletMap.fire("zoomanim", { center, zoom });

    const draw = vi.mocked(drawFog).mock.calls.at(-1);
    if (draw === undefined) {
      throw new Error("Fog was not drawn");
    }
    const [, , , toPixel, metresPerPixel] = draw;
    const pixel = toPixel(center.lat, center.lng);
    const position = DomUtil.getPosition(canvas);
    const offset = point(
      leafletMap.getSize().x / 2 - (pixel.x * scale) / resolution,
      leafletMap.getSize().y / 2 - (pixel.y * scale) / resolution,
    );
    const origin = leafletMap.layerPointToLatLng(position);
    const expectedOffset = leafletMap
      .project(origin, zoom)
      .subtract(leafletMap.project(center, zoom))
      .add(leafletMap.containerPointToLayerPoint(leafletMap.getSize().divideBy(2)));

    expect(offset.x).toBeCloseTo(expectedOffset.x, 0);
    expect(offset.y).toBeCloseTo(expectedOffset.y, 0);
    const originalDraw = vi.mocked(drawFog).mock.calls[0];
    if (originalDraw === undefined) {
      throw new Error("Initial fog was not drawn");
    }
    expect(metresPerPixel).toBeCloseTo(originalDraw[4] / resolution);
  });

  it("defers route updates until the zoom ends instead of interrupting the transition", () => {
    leafletMap.fire("zoomanim", { center: leafletMap.getCenter(), zoom: 12.5 });
    const drawCount = vi.mocked(drawFog).mock.calls.length;
    const width = canvas.style.width;
    const route: Route = {
      id: "recording",
      name: "Recording",
      source: "recorded",
      segments: [[{ lat: 47.37, lng: 8.54 }]],
    };
    fog.setRoutes([route]);
    leafletMap.fire("move");
    expect(vi.mocked(drawFog).mock.calls).toHaveLength(drawCount);
    expect(canvas.style.width).toBe(width);

    leafletMap.fire("zoomend");
    expect(vi.mocked(drawFog).mock.calls.length).toBeGreaterThan(drawCount);
    expect(vi.mocked(drawFog).mock.calls.at(-1)?.[1]).toEqual([route]);
    expect(canvas.style.width).toBe("390px");
  });

  it("restores viewport-sized drawing after zoom and unregisters animation on removal", () => {
    leafletMap.fire("zoomanim", { center: leafletMap.getCenter(), zoom: 12.5 });
    leafletMap.setZoom(12.5, { animate: false });
    expect(canvas.style.width).toBe("390px");
    expect(canvas.style.height).toBe("844px");

    fog.remove();
    const drawCount = vi.mocked(drawFog).mock.calls.length;
    leafletMap.fire("zoomanim", { center: leafletMap.getCenter(), zoom: 13 });
    expect(vi.mocked(drawFog).mock.calls).toHaveLength(drawCount);
    expect(container.querySelector("canvas")).toBeNull();
  });
});
