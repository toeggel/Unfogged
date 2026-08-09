---
description: "Use when writing or reviewing TypeScript, React components, hooks, or utilities in Unfogged. Covers variable style, type rules, React patterns, Tailwind, import order, error handling, and naming."
applyTo: "src/**/*.{ts,tsx}"
---

# Coding Conventions

## TypeScript

**Variables & functions**

- Always `const`; only `let` when reassignment is genuinely required.
- Arrow functions assigned to `const`, not `function` declarations.
- Explicit return types on all exported functions.
- Never `any`; use `unknown` and type-guard it.

```ts
export const getRoute = async (id: string): Promise<Route | null> => { … };

const isRoutePoint = (obj: unknown): obj is RoutePoint =>
  typeof obj === 'object' && obj !== null && 'lat' in obj && 'lng' in obj;
```

**Types vs interfaces**

- `interface` for object shapes.
- `type` for unions, intersections, and utility types.

```ts
interface RoutePoint {
  lat: number;
  lng: number;
  timestamp?: Date;
}
type FogLevel = "clear" | "light" | "medium" | "full";
```

**Exports** — named exports only; no default exports.

## React

- Functional components typed as `React.FC` or `React.FC<Props>`.
- Props defined as an `interface` immediately above the component.
- `useCallback` for callbacks passed as props to children (avoids re-renders).
- `useMemo` for expensive derived values.

```tsx
interface MapViewProps {
  center: LatLng;
  zoom?: number;
  onLocationChange: (loc: LatLng) => void;
}

export const MapView: React.FC<MapViewProps> = ({ center, zoom = 13, onLocationChange }) => {
  const mask = useMemo(() => buildRouteMask(routes, radius), [routes, radius]);
  const handleChange = useCallback((loc: LatLng) => onLocationChange(loc), [onLocationChange]);
  return <div>…</div>;
};
```

## Tailwind CSS

Tailwind utility classes only — no inline `style` props, no custom CSS unless unavoidable. Mobile-first (`sm:`, `md:` prefixes build upward).

## Imports

1. External libraries
2. Internal modules
3. Styles

```ts
import React, { useState } from "react";
import { MapContainer } from "react-leaflet";

import { useGeolocation } from "../hooks/useGeolocation";

import "./styles.css";
```

## Naming

| Artifact   | Convention        | Example             |
| ---------- | ----------------- | ------------------- |
| Components | PascalCase `.tsx` | `MapView.tsx`       |
| Hooks      | camelCase `.ts`   | `useGeolocation.ts` |
| Utils      | kebab-case `.ts`  | `array-helper.ts`   |
| Constants  | UPPER_SNAKE       | `FOG_RADIUS`        |

Use full descriptive names — no abbreviations, no `temp`, no single-letter variables outside tiny closures.

## Error Handling

```ts
try {
  const route = await loadRoute(id);
  if (!route) {
    console.warn(`Route ${id} not found`);
    return null;
  }
  return route;
} catch (error) {
  console.error("Failed to load route:", error);
  throw new Error(`Route loading failed: ${(error as Error).message}`);
}
```

## Comments

Explain _why_, not _what_. One short line max. Never restate the next line.

```ts
// Throttle to 1 Hz to preserve battery
const LOCATION_UPDATE_INTERVAL = 1000;
```
