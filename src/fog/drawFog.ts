import { ageOpacity } from "./age";
import { type Route, visitTime } from "../routes/route";

export const FOG_COLOR = "15, 23, 42";
export const UNVISITED_OPACITY = 0.85;
export const UNDATED_COLOR = "22, 101, 52";
export const UNDATED_OPACITY = 0.35;
export const REVEAL_RADIUS_M = 40;
export const MIN_CORRIDOR_WIDTH_PX = 4;

interface PixelPoint {
  x: number;
  y: number;
}

type ToPixel = (lat: number, lng: number) => PixelPoint;

export const drawFog = (
  context: CanvasRenderingContext2D,
  routes: Route[],
  now: number,
  toPixel: ToPixel,
  metresPerPixel: number,
): void => {
  context.save();
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.fillStyle = `rgba(${FOG_COLOR}, ${UNVISITED_OPACITY})`;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = Math.max((2 * REVEAL_RADIUS_M) / metresPerPixel, MIN_CORRIDOR_WIDTH_PX);

  const sortedRoutes = [...routes].sort((first, second) => {
    const firstTime = visitTime(first);
    const secondTime = visitTime(second);
    if (firstTime === undefined) {
      return secondTime === undefined ? 0 : -1;
    }
    if (secondTime === undefined) {
      return 1;
    }
    return firstTime - secondTime;
  });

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

    context.globalAlpha = 1;
    context.globalCompositeOperation = "destination-out";
    context.strokeStyle = "#000";
    context.stroke();
    context.globalCompositeOperation = "source-over";
    const time = visitTime(route);
    context.strokeStyle =
      time === undefined
        ? `rgba(${UNDATED_COLOR}, ${UNDATED_OPACITY})`
        : `rgba(${FOG_COLOR}, ${ageOpacity(time, now)})`;
    context.stroke();
  }

  context.restore();
};
