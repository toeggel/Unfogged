import { type Route, type RoutePoint } from "../routes/route";

export const replayStart = (route: Route): number | undefined =>
  route.segments.flat().find((point) => point.time !== undefined)?.time;

export const replayEnd = (route: Route): number | undefined => {
  const times = route.segments.flat().flatMap((point) => point.time ?? []);
  return times.length === 0 ? undefined : Math.max(...times);
};

export const replayDuration = (routes: Route[]): number => {
  const durations = routes.flatMap((route) => {
    const start = replayStart(route);
    const end = replayEnd(route);
    return start === undefined || end === undefined ? [] : [end - start];
  });
  return durations.length === 0 ? 0 : Math.max(...durations);
};

export const routeIsRunning = (route: Route, elapsed: number): boolean => {
  const start = replayStart(route);
  const end = replayEnd(route);
  return start !== undefined && end !== undefined && elapsed >= 0 && start + elapsed < end;
};

export const routeAt = (route: Route, elapsed: number): Route => {
  const start = replayStart(route);
  if (start === undefined || elapsed < 0) {
    return { ...route, segments: [] };
  }

  const target = start + elapsed;
  const end = replayEnd(route);
  if (end !== undefined && target >= end) {
    return { ...route };
  }
  const segments: RoutePoint[][] = [];

  for (const segment of route.segments) {
    const clipped: RoutePoint[] = [];
    const timedPoints = segment
      .map((point, index) => ({ point, index }))
      .filter(({ point }) => point.time !== undefined);

    for (let index = 0; index < timedPoints.length; index += 1) {
      const current = timedPoints[index];

      if (index === 0) {
        if (current.point.time === undefined || current.point.time > target) {
          break;
        }
        clipped.push(current.point);
        continue;
      }

      const previous = timedPoints[index - 1];
      if (previous.point.time === undefined) {
        continue;
      }

      if (current.point.time === undefined) {
        continue;
      }

      const previousTime = previous.point.time;
      const currentTime = current.point.time;
      if (previousTime > target) {
        break;
      }
      if (previousTime <= target && currentTime >= target) {
        const progress = (target - previousTime) / (currentTime - previousTime);
        if (progress > 0 && progress < 1) {
          clipped.push({
            lat: previous.point.lat + (current.point.lat - previous.point.lat) * progress,
            lng: previous.point.lng + (current.point.lng - previous.point.lng) * progress,
            time: target,
          });
        } else if (progress === 1) {
          clipped.push(current.point);
        }
        break;
      }

      if (currentTime <= target) {
        clipped.push(current.point);
      }
    }

    if (clipped.length > 0) {
      segments.push(clipped);
    }
  }

  return { ...route, segments };
};
