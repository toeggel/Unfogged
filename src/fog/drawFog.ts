import { ageOpacity } from "./age";
import { type Route, type RoutePoint, visitTime } from "../routes/route";

export const FOG_COLOR = "15, 23, 42";
export const UNVISITED_OPACITY = 0.95;
export const UNDATED_COLOR = "22, 101, 52";
export const UNDATED_OPACITY = 0.35;
export const REVEAL_RADIUS_M = 30;
export const MIN_CORRIDOR_WIDTH_PX = 4;
const TRAIL_COLOR = "255, 191, 77";
const TRAIL_BACKGROUND = "#0c0b13";

interface PixelPoint {
  x: number;
  y: number;
}

type ToPixel = (lat: number, lng: number) => PixelPoint;

export type FogMode = "age" | "replay" | "trails";

export const drawFog = (
  context: CanvasRenderingContext2D,
  routes: Route[],
  now: number,
  toPixel: ToPixel,
  metresPerPixel: number,
  mode: FogMode = "age",
  dots: RoutePoint[] = [],
): void => {
  context.save();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.fillStyle = mode === "trails" ? TRAIL_BACKGROUND : `rgba(${FOG_COLOR}, ${UNVISITED_OPACITY})`;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = Math.max((2 * REVEAL_RADIUS_M) / metresPerPixel, MIN_CORRIDOR_WIDTH_PX);

  const sortedRoutes =
    mode === "age"
      ? [...routes].sort((first, second) => (visitTime(first) ?? -Infinity) - (visitTime(second) ?? -Infinity))
      : routes;

  for (const route of sortedRoutes) {
    context.beginPath();
    for (const segment of route.segments) {
      segment.forEach((point, index) => {
        const pixel = toPixel(point.lat, point.lng);
        if (index === 0) {
          context.moveTo(pixel.x, pixel.y);
        } else {
          context.lineTo(pixel.x, pixel.y);
        }
      });
    }

    if (mode === "trails") {
      context.globalCompositeOperation = "lighter";
      context.lineWidth = 6;
      context.strokeStyle = `rgba(${TRAIL_COLOR}, 0.035)`;
      context.stroke();
      context.lineWidth = 1;
      context.strokeStyle = `rgba(${TRAIL_COLOR}, 0.22)`;
      context.stroke();
    } else {
      context.globalCompositeOperation = "destination-out";
      context.strokeStyle = "#000";
      context.stroke();
      context.globalCompositeOperation = "source-over";
    }
    if (mode === "age") {
      const time = visitTime(route);
      context.strokeStyle =
        time === undefined
          ? `rgba(${UNDATED_COLOR}, ${UNDATED_OPACITY})`
          : `rgba(${FOG_COLOR}, ${ageOpacity(time, now)})`;
      context.stroke();
    }
  }

  if (mode !== "age") {
    context.globalCompositeOperation = mode === "trails" ? "lighter" : "source-over";
    context.fillStyle = mode === "trails" ? `rgba(${TRAIL_COLOR}, 0.7)` : "#f8fafc";
    context.strokeStyle = "#0f172a";
    context.lineWidth = 2;
    for (const point of dots) {
      const pixel = toPixel(point.lat, point.lng);
      context.beginPath();
      context.arc(pixel.x, pixel.y, mode === "trails" ? 1.5 : 5, 0, Math.PI * 2);
      context.fill();
      if (mode === "replay") {
        context.stroke();
      }
    }
  }

  context.restore();
};
