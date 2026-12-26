import { describe, expect, it } from "vitest";

import { drawFog, FOG_COLOR } from "./drawFog";
import { FADE_DAYS, MAX_VISITED_OPACITY } from "./age";
import { type Route } from "../routes/route";

describe("drawFog", () => {
  it("fully clears replay corridors without repainting age and draws dots", () => {
    const strokes: { operation: string; style: string }[] = [];
    let globalCompositeOperation: GlobalCompositeOperation = "source-over";
    let strokeStyle: string | CanvasGradient | CanvasPattern = "";
    let fillStyle: string | CanvasGradient | CanvasPattern = "";
    const arcs: number[] = [];
    const context = {
      canvas: { width: 100, height: 100 },
      get fillStyle() {
        return fillStyle;
      },
      set fillStyle(style: string | CanvasGradient | CanvasPattern) {
        fillStyle = style;
      },
      globalAlpha: 1,
      get globalCompositeOperation() {
        return globalCompositeOperation;
      },
      set globalCompositeOperation(operation: GlobalCompositeOperation) {
        globalCompositeOperation = operation;
      },
      lineCap: "butt",
      lineJoin: "miter",
      lineWidth: 1,
      get strokeStyle() {
        return strokeStyle;
      },
      set strokeStyle(style: string | CanvasGradient | CanvasPattern) {
        strokeStyle = style;
      },
      save: () => {},
      restore: () => {},
      clearRect: () => {},
      fillRect: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      arc: (_x: number, _y: number, radius: number) => arcs.push(radius),
      fill: () => {},
      stroke: () => strokes.push({ operation: globalCompositeOperation, style: String(strokeStyle) }),
    } as unknown as CanvasRenderingContext2D;
    const route: Route = {
      id: "route",
      name: "Route",
      source: "imported",
      segments: [
        [
          { lat: 0, lng: 0, time: 1000 },
          { lat: 1, lng: 1, time: 2000 },
        ],
      ],
      endedAt: 2000,
    };

    drawFog(context, [route], 2000, (lat, lng) => ({ x: lat, y: lng }), 1, [{ lat: 0.5, lng: 0.5 }]);

    expect(strokes).toEqual([
      { operation: "destination-out", style: "#000" },
      { operation: "source-over", style: "#0f172a" },
    ]);
    expect(arcs).toEqual([5]);
  });

  it("fully clears each corridor before repainting routes in visit order", () => {
    const strokes: { operation: string; style: string }[] = [];
    let globalCompositeOperation: GlobalCompositeOperation = "source-over";
    let strokeStyle: string | CanvasGradient | CanvasPattern = "";
    const context = {
      canvas: { width: 100, height: 100 },
      fillStyle: "",
      globalAlpha: 1,
      get globalCompositeOperation() {
        return globalCompositeOperation;
      },
      set globalCompositeOperation(operation: GlobalCompositeOperation) {
        globalCompositeOperation = operation;
      },
      lineCap: "butt",
      lineJoin: "miter",
      lineWidth: 1,
      get strokeStyle() {
        return strokeStyle;
      },
      set strokeStyle(style: string | CanvasGradient | CanvasPattern) {
        strokeStyle = style;
      },
      save: () => {},
      restore: () => {},
      clearRect: () => {},
      fillRect: () => {},
      beginPath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      stroke: () => strokes.push({ operation: globalCompositeOperation, style: String(strokeStyle) }),
    } as unknown as CanvasRenderingContext2D;
    const oldVisit = 1000;
    const newVisit = oldVisit + FADE_DAYS * 24 * 60 * 60 * 1000;
    const route = (id: string, endedAt: number): Route => ({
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

    drawFog(context, [route("new", newVisit), route("old", oldVisit)], newVisit, (lat, lng) => ({ x: lat, y: lng }), 1);

    expect(strokes).toEqual([
      { operation: "destination-out", style: "#000" },
      { operation: "source-over", style: `rgba(${FOG_COLOR}, ${MAX_VISITED_OPACITY})` },
      { operation: "destination-out", style: "#000" },
      { operation: "source-over", style: `rgba(${FOG_COLOR}, 0)` },
    ]);
  });
});
