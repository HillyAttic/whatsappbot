# Design: JPCO WhatsApp Document Manager

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: app screen (sign-in split, admin master-detail, reports tables, legal prose)
- Theme: Cobalt (by request)
- Axes: light/grotesk-sans/cool · posture: restrained

## Tokens
`tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(98.6% 0.005 250);  --color-paper-2: oklch(96.2% 0.008 252);  --color-paper-3: oklch(93% 0.011 252);
  --color-ink: oklch(21% 0.028 262);  --color-ink-2: oklch(36% 0.022 260);  --color-muted: oklch(50% 0.018 258);  --color-rule: oklch(90% 0.009 252);
  --color-graphite: oklch(21% 0.024 262);  --color-graphite-2: oklch(26.5% 0.026 262);  --color-graphite-ink: oklch(93% 0.010 250);  --color-graphite-muted: oklch(69% 0.022 256);
  --color-accent: oklch(52% 0.19 258);  --color-accent-2: oklch(76% 0.13 254);  --color-accent-wash: oklch(95% 0.028 256);  --color-accent-ink: oklch(98.6% 0.005 250);  --color-focus: oklch(52% 0.19 258);
  --color-accent-deep: oklch(43% 0.2 262);  --color-accent-edge: oklch(39% 0.16 260);  --color-key-face: oklch(99.4% 0.003 250);  --color-key-edge: oklch(80% 0.016 254);
  --color-error: oklch(52% 0.19 27);  --color-success: oklch(50% 0.12 150);
  --font-display: "Familjen Grotesk", system-ui, sans-serif;  --font-body: "IBM Plex Sans", system-ui, sans-serif;  --font-outlier: "JetBrains Mono", ui-monospace, monospace;
  --radius-card: 8px;  --radius-input: 6px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: 0 1px 2px oklch(21% 0.028 262 / 0.06);
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`.

## Controls
- Primary: keycap `.key key--primary`, cobalt fill, cut-corner 6px, 36px height (32px `.key--sm`)
- Secondary: `.key` paper face with key edge; `.key--ghost` borderless; `.field` 1px muted border, 6px radius, 36px height

## Motion
- Character: calm; key press is a 3px translate and keycap shadow, panels and rows switch background only; one reveal at most; under reduced motion everything ends at once.

## Exports
`tokens.css` in this project (`app/tokens.css`, imported by `app/globals.css`). Tailwind, DTCG or shadcn blocks are added here on request, per `export-formats.md`.
