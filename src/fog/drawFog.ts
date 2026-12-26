import { ageOpacity } from "./age";
import { type Route, type RoutePoint, visitTime } from "../routes/route";

export const FOG_COLOR = "15, 23, 42";
export const UNVISITED_OPACITY = 0.95;
export const UNDATED_COLOR = "22, 101, 52";
export const UNDATED_OPACITY = 0.35;
export const REVEAL_RADIUS_M = 30;
export const MIN_CORRIDOR_WIDTH_PX = 4;

interface PixelPoint {
  x: number;
  y: number;
}

type ToPixel = (lat: number, lng: number) => PixelPoint;

export type FogMode = "age" | "replay";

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
  context.fillStyle = `rgba(${FOG_COLOR}, ${UNVISITED_OPACITY})`;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = Math.max((2 * REVEAL_RADIUS_M) / metresPerPixel, MIN_CORRIDOR_WIDTH_PX);

  const sortedRoutes =
    mode === "replay"
      ? routes
      : [...routes].sort((first, second) => (visitTime(first) ?? -Infinity) - (visitTime(second) ?? -Infinity));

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

    context.globalCompositeOperation = "destination-out";
    context.strokeStyle = "#000";
    context.stroke();
    context.globalCompositeOperation = "source-over";
    if (mode === "age") {
      const time = visitTime(route);
      context.strokeStyle =
        time === undefined
          ? `rgba(${UNDATED_COLOR}, ${UNDATED_OPACITY})`
          : `rgba(${FOG_COLOR}, ${ageOpacity(time, now)})`;
      context.stroke();
    }
  }

  if (mode === "replay") {
    context.fillStyle = "#f8fafc";
    context.strokeStyle = "#0f172a";
    context.lineWidth = 2;
    for (const point of dots) {
      const pixel = toPixel(point.lat, point.lng);
      context.beginPath();
      context.arc(pixel.x, pixel.y, 5, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
  }

  context.restore();
};
