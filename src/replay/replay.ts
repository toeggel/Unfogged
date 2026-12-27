import { type Route, type RoutePoint } from "../routes/route";

interface TimedPoint extends RoutePoint {
  time: number;
}

interface TimedRoute extends Route {
  segments: TimedPoint[][];
}

interface ReplayRoutes {
  routes: TimedRoute[];
  duration: number;
  skippedCount: number;
}

interface RouteFrame {
  route: Route;
  dot?: RoutePoint;
}

const MAX_TIME_REVERSAL_MS = 1000;

const isTimedPoint = (point: RoutePoint): point is TimedPoint =>
  point.time !== undefined && Number.isFinite(point.time);

const prepareRoute = (route: Route): TimedRoute | undefined => {
  if (route.segments.length === 0) return undefined;

  let previousTime = -Infinity;
  const segments: TimedPoint[][] = [];
  for (const segment of route.segments) {
    if (segment.length === 0) return undefined;
    const points: TimedPoint[] = [];
    for (const point of segment) {
      if (!isTimedPoint(point) || point.time < previousTime - MAX_TIME_REVERSAL_MS) return undefined;
      const time = Math.max(point.time, previousTime);
      points.push(time === point.time ? point : { ...point, time });
      previousTime = time;
    }
    segments.push(points);
  }
  return { ...route, segments };
};

export const prepareReplay = (routes: Route[]): ReplayRoutes => {
  const timedRoutes = routes.flatMap((route) => prepareRoute(route) ?? []);
  const duration = timedRoutes.reduce(
    (longest, route) => Math.max(longest, route.segments.at(-1)!.at(-1)!.time - route.segments[0][0].time),
    0,
  );
  return { routes: timedRoutes, duration, skippedCount: routes.length - timedRoutes.length };
};

export const routeAt = (route: TimedRoute, elapsed: number): RouteFrame => {
  const target = route.segments[0][0].time + elapsed;
  const end = route.segments.at(-1)!.at(-1)!.time;
  if (target >= end) return { route };

  const segments: RoutePoint[][] = [];
  for (const segment of route.segments) {
    if (segment[0].time > target) break;
    const nextIndex = segment.findIndex((point) => point.time > target);
    if (nextIndex === -1) {
      segments.push(segment);
      continue;
    }
    const clipped = segment.slice(0, nextIndex);
    const previous = segment[nextIndex - 1];
    const next = segment[nextIndex];
    const progress = (target - previous.time) / (next.time - previous.time);
    if (progress > 0) {
      clipped.push({
        lat: previous.lat + (next.lat - previous.lat) * progress,
        lng: previous.lng + (next.lng - previous.lng) * progress,
        time: target,
      });
    }
    segments.push(clipped);
    break;
  }

  const last = segments.at(-1)?.at(-1);
  return { route: { ...route, segments }, dot: last?.time === target ? last : undefined };
};
