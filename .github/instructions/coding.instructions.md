---
applyTo: "src/**/*.{ts,tsx}"
description: "Use for TypeScript/React implementation conventions in Unfogged; enforce named exports, strict typing, Tailwind-first styling, and hook/component organization patterns."
---

# Unfogged Coding Instructions

This file captures conventions currently used in the codebase.

## Core Rules

- Use strict TypeScript patterns and avoid any.
- Prefer named exports in all modules.
- Use const arrow functions for most functions and components.
- Keep components focused; move side-effect or data logic into hooks.
- Use Tailwind utility classes for styling.

## Naming And File Patterns

- Components: PascalCase.tsx
- Hooks: useThing.ts
- Generic utilities: kebab-case.ts
- Route and storage modules: clear domain names matching folder intent

## TypeScript Practices

- Use interfaces for object shapes and exported contracts.
- Add explicit return types for exported functions.
- Use unknown + narrowing for untrusted data.
- Keep imported type-only symbols as type imports where appropriate.

## React Practices

- Functional components only.
- Hooks at top-level of component/hook bodies.
- Use useMemo for expensive geometry/data transformations.
- Keep prop contracts explicit through interfaces.

## Styling Practices

- Tailwind-first styling in JSX className values.
- Avoid ad-hoc inline styles unless required by library integration.
- Keep utility strings readable and grouped by layout, spacing, color, interaction.

## Side Effects And Data Flow

- Encapsulate geolocation and import behavior in hooks.
- Keep persistent storage access behind storage module wrappers.
- Handle async failures with explicit fallback behavior and logging.

## Current Project Anchors

- Map orchestration: [src/components/MapView.tsx](../../src/components/MapView.tsx)
- Imported route hook: [src/hooks/useImportedRoutes.ts](../../src/hooks/useImportedRoutes.ts)
- Live route hook: [src/hooks/useLiveRoute.ts](../../src/hooks/useLiveRoute.ts)
- Fog geometry pipeline: [src/routes/buildRouteMask.ts](../../src/routes/buildRouteMask.ts)
- GPX parsing/simplification: [src/routes/gpxImport.ts](../../src/routes/gpxImport.ts)
- IndexedDB abstraction: [src/storage/routeStore.ts](../../src/storage/routeStore.ts)

## Review Checklist For Agents

- Does this change keep named exports and explicit types?
- Is complex logic in hooks/utilities instead of component render bodies?
- Are Tailwind utilities used instead of custom inline style blocks?
- Are behavior changes reflected in docs under .github when needed?

## Related Docs

- [project.instructions.md](./project.instructions.md)
- [AI_AGENT_SUPPORT.md](../AI_AGENT_SUPPORT.md)
- [MAINTENANCE.md](./MAINTENANCE.md)

