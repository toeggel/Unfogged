import React, { useState } from "react";
import { createPortal } from "react-dom";

import { FogOverlay } from "../fog/FogOverlay";
import { type FogLayerMode } from "../fog/FogLayer";
import { type Route } from "../routes/route";
import { Icon } from "../ui/Icon";
import { useReplay } from "./useReplay";

const formatElapsed = (elapsed: number): string => {
  const totalSeconds = Math.floor(elapsed / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
};

interface ReplayModeProps {
  routes: Route[];
  overlayRoot: HTMLElement;
  onClose: () => void;
}

const LOOKS = [
  { mode: "replay", label: "Unfog" },
  { mode: "trails", label: "Trails" },
] as const;

export const ReplayMode: React.FC<ReplayModeProps> = ({ routes, overlayRoot, onClose }) => {
  const replay = useReplay(routes);
  const [mode, setMode] = useState<FogLayerMode>("replay");
  return (
    <>
      <FogOverlay routes={replay.routes} mode={mode} dots={replay.dots} />
      {createPortal(
        <div className="pointer-events-auto absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-[1000] mx-auto max-w-lg rounded-2xl border border-outline bg-surface px-3 py-2 text-content shadow-lg">
          {replay.skippedCount > 0 && (
            <p role="status" className="mb-1 text-center text-xs text-muted">
              {replay.skippedCount} routes without complete, ordered point times skipped
            </p>
          )}
          {replay.duration === 0 ? (
            <p className="text-center text-sm">No timed duration to replay</p>
          ) : (
            <div className="flex items-center gap-3 px-1">
              <progress
                className="h-1.5 min-w-0 flex-1 appearance-none overflow-hidden rounded-full bg-outline/40 [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-accent"
                aria-label="Replay progress"
                max={replay.duration}
                value={replay.elapsed}
              />
              <span className="text-sm tabular-nums">
                {formatElapsed(replay.elapsed)} / {formatElapsed(replay.duration)}
              </span>
            </div>
          )}
          <div className="mt-1 flex items-center gap-1">
            <button
              type="button"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent active:brightness-90 disabled:opacity-60"
              aria-label={replay.isPlaying ? "Pause replay" : "Play replay"}
              title={replay.isPlaying ? "Pause" : "Play"}
              disabled={replay.duration === 0}
              onClick={replay.togglePlaying}
            >
              <Icon className="size-5">
                {replay.isPlaying ? <path d="M9 5v14M15 5v14" /> : <path d="m8 5 11 7-11 7Z" />}
              </Icon>
            </button>
            <button
              type="button"
              className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-hover active:bg-outline/40"
              aria-label="Restart replay"
              title="Restart"
              onClick={replay.restart}
            >
              <Icon className="size-5">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </Icon>
            </button>
            <button
              type="button"
              className="min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold tabular-nums hover:bg-surface-hover active:bg-outline/40"
              aria-label="Change replay speed"
              title="Replay speed"
              onClick={replay.cycleSpeed}
            >
              {replay.speed}×
            </button>
            <div className="flex shrink-0 rounded-lg bg-outline/30 p-0.5" role="group" aria-label="Replay look">
              {LOOKS.map((look) => (
                <button
                  key={look.mode}
                  type="button"
                  className={`min-h-10 rounded-md px-2.5 text-sm font-medium ${mode === look.mode ? "bg-accent text-on-accent" : "hover:bg-surface-hover"}`}
                  aria-pressed={mode === look.mode}
                  onClick={() => setMode(look.mode)}
                >
                  {look.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="ml-auto flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-hover active:bg-outline/40"
              aria-label="Close replay"
              title="Close"
              onClick={onClose}
            >
              <Icon className="size-5">
                <path d="M18 6 6 18M6 6l12 12" />
              </Icon>
            </button>
          </div>
        </div>,
        overlayRoot,
      )}
    </>
  );
};
