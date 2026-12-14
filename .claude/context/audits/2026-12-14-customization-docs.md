# Audit: Theme customization docs

Date: 2026-12-14
Baseline commit: 067ee0f (the working tree has uncommitted palette/banner work)
Scope: Theme customization docs: playground/guide/configuration.md (Appearance: Rebranding, Tokens; Banner) and playground/guide/getting-started.md
Status: closed

## Findings

| ID | Severity | File | Problem | Status | Notes (commit / reason) |
|----|----------|------|---------|--------|-------------------------|
| A1 | medium | playground/guide/configuration.md | Rebranding does not say that `ff.preset` wins over a `--ff-color-accent` set on `:root` (more specific selector), so an override silently does nothing while a preset is set | fixed | docs updated |
| A2 | medium | playground/guide/configuration.md, getting-started.md | The rebranding snippet says "imported after the theme" but no page shows how: the `import './custom.css'` in `.vitepress/theme/index.ts` | fixed | docs updated |
| A3 | medium | playground/guide/configuration.md | Rebranding example is incomplete and asymmetric: light omits `accent-glow`, dark omits `accent-soft`/`accent-glow`, so washes keep the default hue | fixed | docs updated |
| A4 | medium | playground/guide/configuration.md | Tokens table omits `--ff-color-accent-hover`, `-contrast`, `-soft`, `-glow`, though the example sets them | fixed | docs updated |
| A5 | low | playground/guide/configuration.md | No guidance on overriding neutrals per scheme (paper, ink, secondary under `.dark`); only the accent is shown | fixed | docs updated |
| A6 | low | playground/guide/configuration.md | No contrast guidance: accent should keep ≥ 4.5:1 on paper and against `accent-contrast` | fixed | docs updated |
| A7 | low | playground/guide/configuration.md | Token roles are vague ("Raised surfaces: keys") and the 60/30/10 split (paper / secondary / accent) is not explained | fixed | docs updated |
| A8 | low | playground/guide/configuration.md | Banner `glow` depends on CSS relative colour syntax (`oklch(from …)`) and derives from `--ff-color-warning`; neither browser support nor that coupling is documented | fixed | docs updated |
| A9 | low | playground/guide/wide.md | Default token values (light/dark) live only in the wide-layout demo page, so the reference is split across pages | fixed | docs updated |
