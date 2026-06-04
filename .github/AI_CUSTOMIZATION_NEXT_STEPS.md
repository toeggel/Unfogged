# AI Customization Next Steps

This file proposes high-value customizations to improve AI workflow quality in this repository.

## Suggested Instructions

1. Map and Geometry instruction file
   - Path: .github/instructions/map-geometry.instructions.md
   - applyTo: src/components/MapView.tsx, src/components/RouteMaskLayer.tsx, src/routes/*.ts
   - Purpose: protect geometry behavior defaults, enforce safe Turf operations, require manual map validation notes

2. Storage and Persistence instruction file
   - Path: .github/instructions/storage.instructions.md
   - applyTo: src/storage/**, src/hooks/useImportedRoutes.ts
   - Purpose: enforce key strategy, backward-safe schema changes, and error fallback behavior

3. UI components instruction file
   - Path: .github/instructions/ui.instructions.md
   - applyTo: src/components/**/*.tsx
   - Purpose: preserve Tailwind-first styling and accessibility checks for controls and map overlays

## Suggested Prompt Files

1. Review prompt
   - Path: .github/prompts/review-map-change.prompt.md
   - Goal: standardize map/fog PR reviews with regression checks and risk notes

2. Release note prompt
   - Path: .github/prompts/release-notes.prompt.md
   - Goal: generate concise release notes from changed files and behavior deltas

3. Doc sync prompt
   - Path: .github/prompts/doc-sync.prompt.md
   - Goal: ensure .github docs are updated when scripts, architecture, or defaults change

## Suggested Skill

1. Skill: map-fog-regression-check
   - Path: .github/skills/map-fog-regression-check/SKILL.md
   - Workflow:
     - Inspect changed map, route, and storage files
     - Validate constants and behavior assumptions
     - Run build and report outcome
     - Produce manual validation checklist for geolocation and map rendering

## Suggested Agent

1. Agent: MapSafetyReviewer
   - Path: .github/agents/map-safety-reviewer.agent.md
   - Use when: changes affect map rendering, geolocation, route parsing, or fog geometry
   - Scope: read-only analysis + high-signal findings with regression focus

## Suggested Hooks

1. Optional post-edit hook (if team wants enforcement)
   - Trigger: PostToolUse for file edits touching src/**
   - Action: run npm run build on demand for significant changes
   - Note: enable only if command runtime cost is acceptable

## Adoption Order

1. Add scoped instruction files first
2. Add doc-sync prompt second
3. Add map-fog regression skill third
4. Add specialized reviewer agent after prompt and skill patterns stabilize