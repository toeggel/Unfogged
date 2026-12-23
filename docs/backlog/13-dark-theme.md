# 13 Dark theme

## Goal

Give the app a comfortable, colorful dark appearance without making a future light theme difficult.

## Scope

- Use a Catppuccin Mocha-inspired palette: dark purple-gray surfaces, light text, and restrained color accents. Adjust colors for readability rather than matching the palette exactly.
- Theme the existing controls, panels, messages, and their active, recording, error, and disabled states consistently.
- Define a small set of semantic UI colors in CSS and use them instead of scattered palette colors. A future light theme should be able to replace these values without rewriting components.
- Keep the existing map tiles and fog behavior. Ensure controls, route lines, location marker, and fog remain distinguishable against the map; adjust their colors only if needed.

## Out of scope

Light theme, theme selector, system-theme detection, theme persistence, new map provider, theme framework.

## Acceptance

- Check the app in the browser at phone size, including recording, active controls, and success and error messages. Text, controls, route lines, location marker, and fog remain readable and distinguishable.
- Normal text has at least 4.5:1 contrast; essential icons, control boundaries, and state indicators have at least 3:1 contrast against adjacent colors. Disabled controls are exempt.
- Adding a light theme later does not require changing component color classes; no light theme or switching mechanism is added now.
