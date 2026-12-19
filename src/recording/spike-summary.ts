import type { LocationFix } from "./location";

export interface SpikeSummary {
  count: number;
  firstFixTime?: number;
  lastFixTime?: number;
  largestGap: number;
  lastAccuracy?: number;
}

const STORAGE_KEY = "background-location-spike-summary";

export const emptySpikeSummary = (): SpikeSummary => ({ count: 0, largestGap: 0 });

export const readSpikeSummary = (): SpikeSummary => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === null ? emptySpikeSummary() : JSON.parse(saved);
};

export const saveSpikeSummary = (summary: SpikeSummary): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(summary));
};

export const addFixToSummary = (summary: SpikeSummary, fix: LocationFix): SpikeSummary => ({
  count: summary.count + 1,
  firstFixTime: summary.firstFixTime ?? fix.time,
  lastFixTime: fix.time,
  largestGap: Math.max(summary.largestGap, summary.lastFixTime === undefined ? 0 : fix.time - summary.lastFixTime),
  lastAccuracy: fix.accuracy,
});
