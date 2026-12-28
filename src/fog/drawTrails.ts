import { type ToPixel, tracePath } from "./drawFog";
import { type Route, type RoutePoint } from "../routes/route";

const TRAIL_COLOR = "255, 191, 77";
const TRAIL_BACKGROUND = "#0c0b13";

export const drawTrails = (
  context: CanvasRenderingContext2D,
  routes: Route[],
  toPixel: ToPixel,
  dots: RoutePoint[] = [],
): void => {
  context.save();
  context.fillStyle = TRAIL_BACKGROUND;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.globalCompositeOperation = "lighter";
  context.lineCap = "round";
  context.lineJoin = "round";

  for (const route of routes) {
    tracePath(context, route, toPixel);
    context.lineWidth = 6;
    context.strokeStyle = `rgba(${TRAIL_COLOR}, 0.035)`;
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = `rgba(${TRAIL_COLOR}, 0.22)`;
    context.stroke();
  }

  context.fillStyle = `rgba(${TRAIL_COLOR}, 0.7)`;
  for (const point of dots) {
    const pixel = toPixel(point.lat, point.lng);
    context.beginPath();
    context.arc(pixel.x, pixel.y, 1.5, 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
};
