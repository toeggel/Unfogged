export const FADE_DAYS = 730;
export const MAX_VISITED_OPACITY = 0.85;

const FADE_DURATION_MS = FADE_DAYS * 24 * 60 * 60 * 1000;

export const ageOpacity = (visitTime: number, now: number): number => {
  const age = Math.max(0, now - visitTime);
  return Math.min((age / FADE_DURATION_MS) * MAX_VISITED_OPACITY, MAX_VISITED_OPACITY);
};
