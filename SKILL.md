---
name: paper-ppt-maker
description: Use when turning academic papers, research PDFs, theses, or technical reports into PowerPoint decks, especially Chinese course reports, group meeting slides, literature review decks, or defense-style presentations that should follow a user-provided PPT template style.
---

# Paper PPT Maker

Create traceable academic presentation decks from papers. Prefer route A: analyze the user's PPT template as a style source, then generate a new PPTX rather than editing the template file directly.

## Workflow

1. Collect inputs: paper PDFs, desired language, audience, slide count or duration, report mode, and optional template path.
2. Extract paper text and page images with `scripts/extract_pdf.mjs`.
3. Extract or crop useful figures/tables into `assets/figures/`; maintain `assets/manifest.json`.
4. If a template is provided, run `scripts/analyze_template.mjs` to create `template_profile.json`.
5. Create `slide_specs.json` before generating PPTX. Follow `references/slide_spec_schema.md`.
6. Generate the deck with `scripts/build_pptx.mjs`.
7. Validate output with `scripts/validate_pptx.mjs`; fix missing notes, sources, images, or layout issues before final response.

## Output Convention

Use a project directory with this shape:

```text
project/
  papers/
  assets/
    figures/
    manifest.json
  template_profile.json
  slide_specs.json
  final_presentation.pptx
  speaker_notes.md
  validation_report.md
```

## Rules

- Do not fabricate claims, numbers, citations, diagrams, or comparisons.
- Every slide must have at least one source in `slide_specs.json`.
- Put provenance in speaker notes and `source_map`; keep slide surfaces clean.
- Use assertion headlines, not topic labels.
- Keep each content slide to 3-4 bullets unless the chosen layout explicitly supports a table.
- Except cover, section divider, and closing slides, prefer using paper evidence visuals: extracted figures, cropped tables, result charts, dataset images, or metric cards. Avoid large pure-text empty slides when paper visuals are available.
- If the template cannot be analyzed, use `assets/templates/default-theme.json` and state that fallback.

## References

- Report mode choices: `references/report_modes.md`
- Visual and layout rules: `references/visual_rules.md`
- Provenance rules: `references/provenance_rules.md`
- Slide spec schema: `references/slide_spec_schema.md`
