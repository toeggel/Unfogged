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

const isTimedRoute = (route: Route): route is TimedRoute => {
  let previousTime = -Infinity;
  for (const segment of route.segments) {
    if (segment.length === 0) return false;
    for (const point of segment) {
      if (point.time === undefined || !Number.isFinite(point.time) || point.time < previousTime) return false;
      previousTime = point.time;
    }
  }
  return route.segments.length > 0;
};

export const prepareReplay = (routes: Route[]): ReplayRoutes => {
  const timedRoutes = routes.filter(isTimedRoute);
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
