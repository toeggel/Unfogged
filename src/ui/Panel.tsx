import React from "react";

import { Icon } from "./Icon";

export const PANEL =
  "absolute inset-x-0 bottom-0 mx-auto w-full max-w-lg rounded-t-xl border border-outline bg-surface text-content shadow-xl";

export const PANEL_BUTTON =
  "min-h-11 rounded-lg px-2 focus-visible:-outline-offset-3 enabled:hover:bg-surface-hover enabled:active:bg-outline/40 disabled:opacity-50";

interface PanelHeaderProps {
  id?: string;
  title: string;
  closeLabel: string;
  isCloseDisabled?: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({
  id,
  title,
  closeLabel,
  isCloseDisabled,
  onClose,
  children,
}) => (
  <header className="flex shrink-0 items-center gap-2 border-b border-outline py-1 pr-1 pl-4">
    <h1 id={id} className="flex-1 text-lg font-semibold">
      {title}
    </h1>
    {children}
    <button
      type="button"
      className={`${PANEL_BUTTON} flex size-11 items-center justify-center`}
      aria-label={closeLabel}
      title="Close"
      disabled={isCloseDisabled}
      onClick={onClose}
      autoFocus
    >
      <Icon className="size-5">
        <path d="M18 6 6 18M6 6l12 12" />
      </Icon>
    </button>
  </header>
);
