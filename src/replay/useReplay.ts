import { useEffect, useMemo, useState } from "react";

import { type Route, type RoutePoint } from "../routes/route";
import { prepareReplay, routeAt } from "./replay";

interface ReplayState {
  routes: Route[];
  dots: RoutePoint[];
  elapsed: number;
  duration: number;
  isPlaying: boolean;
  speed: number;
  skippedCount: number;
  togglePlaying: () => void;
  restart: () => void;
  cycleSpeed: () => void;
}

export const useReplay = (routes: Route[]): ReplayState => {
  const prepared = useMemo(() => prepareReplay(routes), [routes]);
  const [clock, setClock] = useState({ elapsed: 0, isPlaying: false });
  const [speed, setSpeed] = useState(300);
  const elapsed = Math.min(clock.elapsed, prepared.duration);
  const isPlaying = clock.isPlaying && elapsed < prepared.duration;

  useEffect(() => {
    if (!isPlaying) return;
    let previousTime = performance.now();
    let frame: number;
    const tick = (time: number): void => {
      const delta = (time - previousTime) * speed;
      previousTime = time;
      setClock((current) => {
        const elapsed = Math.min(prepared.duration, current.elapsed + delta);
        return { elapsed, isPlaying: elapsed < prepared.duration };
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, prepared.duration, speed]);

  const frames = useMemo(() => prepared.routes.map((route) => routeAt(route, elapsed)), [prepared, elapsed]);
  const restart = (): void => setClock({ elapsed: 0, isPlaying: false });

  return {
    elapsed,
    isPlaying,
    duration: prepared.duration,
    skippedCount: prepared.skippedCount,
    speed,
    routes: frames.map((frame) => frame.route),
    dots: frames.flatMap((frame) => frame.dot ?? []),
    restart,
    togglePlaying: () => {
      if (elapsed >= prepared.duration) setClock({ elapsed: 0, isPlaying: true });
      else setClock((current) => ({ ...current, isPlaying: !current.isPlaying }));
    },
    cycleSpeed: () => setSpeed((current) => (current === 60 ? 300 : current === 300 ? 1200 : 60)),
  };
};
