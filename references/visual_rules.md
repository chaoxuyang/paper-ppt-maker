# Visual Rules

Route A generates a new PPTX from template-derived style parameters.

## Template Style Profile

Use `template_profile.json` when available:

- `slideSize`: `wide` or `standard`
- `fonts.title`, `fonts.body`, `fonts.mono`
- `colors.primary`, `colors.accent`, `colors.background`, `colors.text`, `colors.muted`
- `logo.path`, `logo.position` when present
- `layouts`: available layout names inferred or configured

## Layout Selection

Use these layout names in `slide_specs.json`:

- `cover`
- `toc`
- `section-divider`
- `problem`
- `method-overview`
- `two-column`
- `figure-focus`
- `table-focus`
- `comparison`
- `ablation`
- `parameter-analysis`
- `summary`
- `closing`

## Surface Constraints

- Headline: one assertion, ideally under 90 characters.
- Bullets: 3-4 items, each under 45 Chinese characters or 16 English words.
- Evidence: content slides should normally include at least one paper visual or metric block. Use pure-text slides only for agenda, section dividers, or explicit user requests.
- Figures: use `contain` unless visual evidence needs close inspection; avoid stretching.
- Tables: show only the rows/columns needed for the slide claim.
- Colors: stay within template profile colors plus white/light gray.
