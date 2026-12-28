import { describe, expect, it, vi } from "vitest";

import { drawFog, FOG_COLOR, UNVISITED_OPACITY } from "./drawFog";
import { drawTrails } from "./drawTrails";
import { FADE_DAYS, MAX_VISITED_OPACITY } from "./age";
import { type Route } from "../routes/route";

const route = (id: string, endedAt?: number): Route => ({
  id,
  name: id,
  source: "imported",
  segments: [
    [
      { lat: 0, lng: 0 },
      { lat: 1, lng: 1 },
    ],
  ],
  endedAt,
});

const drawing = () => {
  const strokes: {
    operation: GlobalCompositeOperation;
    style: string | CanvasGradient | CanvasPattern;
    width: number;
  }[] = [];
  const arcs = vi.fn();
  const fills: (string | CanvasGradient | CanvasPattern)[] = [];
  const context = {
    canvas: { width: 100, height: 100 },
    globalCompositeOperation: "source-over",
    save: vi.fn(),
    restore: vi.fn(),
    clearRect: vi.fn(),
    fillRect: () => fills.push(context.fillStyle),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: arcs,
    fill: vi.fn(),
    stroke: () =>
      strokes.push({
        operation: context.globalCompositeOperation,
        style: context.strokeStyle,
        width: context.lineWidth,
      }),
  } as unknown as CanvasRenderingContext2D;
  return { context, strokes, arcs, fills };
};
const toPixel = (lat: number, lng: number) => ({ x: lat, y: lng });

describe("drawFog", () => {
  it("starts replay with full fog even when there are no corridors or dots", () => {
    const { context, fills, strokes } = drawing();
    drawFog(context, [], 2000, toPixel, 1, "replay");
    expect(fills).toEqual([`rgba(${FOG_COLOR}, ${UNVISITED_OPACITY})`]);
    expect(strokes).toEqual([]);
  });

  it("clears dated and undated replay corridors without age repaint, then draws dots", () => {
    const { context, strokes, arcs } = drawing();
    drawFog(context, [route("old", 1000), route("undated")], 2000, toPixel, 1, "replay", [{ lat: 0.5, lng: 0.5 }]);
    expect(strokes).toEqual([
      { operation: "destination-out", style: "#000", width: 60 },
      { operation: "destination-out", style: "#000", width: 60 },
      { operation: "source-over", style: "#0f172a", width: 2 },
    ]);
    expect(arcs).toHaveBeenCalledWith(0.5, 0.5, 5, 0, Math.PI * 2);
  });

  it("draws fine additive trails and small points on an opaque background", () => {
    const { context, fills, strokes, arcs } = drawing();
    drawTrails(context, [route("first"), route("second")], toPixel, [{ lat: 0.5, lng: 0.5 }]);
    expect(fills).toEqual(["#0c0b13"]);
    expect(strokes).toEqual([
      { operation: "lighter", style: "rgba(255, 191, 77, 0.035)", width: 6 },
      { operation: "lighter", style: "rgba(255, 191, 77, 0.22)", width: 1 },
      { operation: "lighter", style: "rgba(255, 191, 77, 0.035)", width: 6 },
      { operation: "lighter", style: "rgba(255, 191, 77, 0.22)", width: 1 },
    ]);
    expect(arcs).toHaveBeenCalledWith(0.5, 0.5, 1.5, 0, Math.PI * 2);
  });

  it("fully clears each corridor before repainting normal routes in visit order", () => {
    const { context, strokes } = drawing();
    const oldVisit = 1000;
    const newVisit = oldVisit + FADE_DAYS * 24 * 60 * 60 * 1000;
    drawFog(context, [route("new", newVisit), route("old", oldVisit)], newVisit, toPixel, 1);
    expect(strokes).toEqual([
      { operation: "destination-out", style: "#000", width: 60 },
      { operation: "source-over", style: `rgba(${FOG_COLOR}, ${MAX_VISITED_OPACITY})`, width: 60 },
      { operation: "destination-out", style: "#000", width: 60 },
      { operation: "source-over", style: `rgba(${FOG_COLOR}, 0)`, width: 60 },
    ]);
  });
});
