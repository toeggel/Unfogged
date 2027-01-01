import React, { useState } from "react";
import { createPortal } from "react-dom";

import { FogOverlay } from "../fog/FogOverlay";
import { type FogLayerMode } from "../fog/FogLayer";
import { type Route } from "../routes/route";
import { Icon } from "../ui/Icon";
import { PANEL, PanelHeader, useAttributionOnTop } from "../ui/Panel";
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

const CONTROL =
  "rounded-full bg-outline/30 focus-visible:outline-offset-2 enabled:hover:bg-outline/50 enabled:active:bg-outline/60 disabled:opacity-50";

export const ReplayMode: React.FC<ReplayModeProps> = ({ routes, overlayRoot, onClose }) => {
  const replay = useReplay(routes);
  const [mode, setMode] = useState<FogLayerMode>("replay");
  useAttributionOnTop();
  return (
    <>
      <FogOverlay routes={replay.routes} mode={mode} dots={replay.dots} />
      {createPortal(
        <div className={`${PANEL} z-[1000] pb-[env(safe-area-inset-bottom)]`}>
          <PanelHeader title="Replay" closeLabel="Close replay" onClose={onClose}>
            {replay.duration > 0 && (
              <span className="text-sm tabular-nums">
                {formatElapsed(replay.elapsed)} / {formatElapsed(replay.duration)}
              </span>
            )}
          </PanelHeader>
          {replay.duration > 0 && (
            <progress
              className="block h-1 w-full appearance-none bg-outline/40 [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-accent"
              aria-label="Replay progress"
              max={replay.duration}
              value={replay.elapsed}
            />
          )}
          {replay.skippedCount > 0 && (
            <p role="status" className="px-4 pt-2 text-sm text-muted">
              {replay.skippedCount} routes without complete, ordered point times skipped
            </p>
          )}
          {replay.duration === 0 && <p className="px-4 pt-2 text-sm">No timed duration to replay</p>}
          <div className="flex items-center gap-2 px-3 py-2">
            <button
              type="button"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent enabled:hover:brightness-110 enabled:active:brightness-90 disabled:opacity-50"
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
              className={`${CONTROL} flex size-11 shrink-0 items-center justify-center`}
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
              className={`${CONTROL} h-11 w-16 shrink-0 text-sm font-semibold tabular-nums`}
              aria-label="Change replay speed"
              title="Replay speed"
              onClick={replay.cycleSpeed}
            >
              {replay.speed}×
            </button>
            <div
              className="ml-auto flex shrink-0 rounded-full bg-outline/30 p-0.5"
              role="group"
              aria-label="Replay look"
            >
              {LOOKS.map((look) => (
                <button
                  key={look.mode}
                  type="button"
                  className={`min-h-10 rounded-full px-3 text-sm font-medium ${mode === look.mode ? "bg-surface shadow-sm" : "text-muted hover:text-content"}`}
                  aria-pressed={mode === look.mode}
                  onClick={() => setMode(look.mode)}
                >
                  {look.label}
                </button>
              ))}
            </div>
          </div>
        </div>,
        overlayRoot,
      )}
    </>
  );
};
