import React from "react";

import { Icon } from "./Icon";

interface ReplayBarProps {
  isPlaying: boolean;
  elapsed: number;
  duration: number;
  speed: number;
  untimedCount: number;
  onTogglePlaying: () => void;
  onRestart: () => void;
  onCycleSpeed: () => void;
  onClose: () => void;
}

const formatElapsed = (elapsed: number): string => {
  const totalSeconds = Math.floor(elapsed / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export const ReplayBar: React.FC<ReplayBarProps> = ({
  isPlaying,
  elapsed,
  duration,
  speed,
  untimedCount,
  onTogglePlaying,
  onRestart,
  onCycleSpeed,
  onClose,
}) => (
  <div className="pointer-events-auto absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-[1000] rounded-2xl border border-outline bg-surface px-3 py-2 shadow-lg">
    {untimedCount > 0 && (
      <p className="mb-1 text-center text-xs text-muted">{untimedCount} routes without times skipped</p>
    )}
    <div className="grid grid-cols-[3rem_3rem_1fr_3rem] items-center gap-2">
      <button
        type="button"
        className="flex size-12 items-center justify-center rounded-full bg-accent text-on-accent active:brightness-90"
        aria-label={isPlaying ? "Pause replay" : "Play replay"}
        title={isPlaying ? "Pause" : "Play"}
        onClick={onTogglePlaying}
      >
        <Icon className="size-5">
          {isPlaying ? (
            <>
              <path d="M9 5v14M15 5v14" />
            </>
          ) : (
            <path d="m8 5 11 7-11 7Z" />
          )}
        </Icon>
      </button>
      <button
        type="button"
        className="flex size-12 items-center justify-center rounded-full hover:bg-surface-hover active:bg-outline/40"
        aria-label="Restart replay"
        title="Restart"
        onClick={onRestart}
      >
        <Icon className="size-5">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </Icon>
      </button>
      <button
        type="button"
        className="justify-self-center rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-hover active:bg-outline/40"
        aria-label="Change replay speed"
        title="Replay speed"
        onClick={onCycleSpeed}
      >
        {formatElapsed(elapsed)} / {formatElapsed(duration)} · {speed}×
      </button>
      <button
        type="button"
        className="flex size-12 items-center justify-center justify-self-end rounded-full hover:bg-surface-hover active:bg-outline/40"
        aria-label="Close replay"
        title="Close"
        onClick={onClose}
      >
        <Icon className="size-5">
          <path d="M18 6 6 18M6 6l12 12" />
        </Icon>
      </button>
    </div>
  </div>
);
