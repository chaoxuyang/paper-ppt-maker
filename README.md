# Paper PPT Maker

Paper PPT Maker is a Codex skill for turning academic papers, research PDFs, theses, and technical reports into traceable PowerPoint presentations.

It is designed for Chinese course reports, group meeting slides, literature review decks, and defense-style presentations. The skill follows route A: it uses a PowerPoint template as a style source, then generates a new `.pptx` instead of directly editing the template file.

## Features

- Extracts paper text and page images from PDF files.
- Builds a reusable paper asset library with figures, tables, captions, and provenance.
- Analyzes a PPT template into a style profile.
- Uses `slide_specs.json` as an intermediate planning layer before rendering.
- Generates PowerPoint decks with `pptxgenjs`.
- Adds speaker notes with source annotations.
- Validates slide count, speaker notes, sources, and missing figure files.

## Repository Structure

```text
paper-ppt-maker/
  SKILL.md
  agents/
    openai.yaml
  assets/
    templates/
      default-theme.json
    logos/
    icons/
  references/
    provenance_rules.md
    report_modes.md
    slide_spec_schema.md
    visual_rules.md
  scripts/
    analyze_template.mjs
    build_pptx.mjs
    crop_figures.mjs
    extract_pdf.mjs
    validate_pptx.mjs
  package.json
```

## Installation

Clone or install this skill into your Codex skills directory.

```powershell
cd E:\agent\skills
git clone https://github.com/YOUR_USERNAME/paper-ppt-maker.git
```

Or install it from GitHub with a skill installer that supports repository paths:

```powershell
install-skill-from-github --repo YOUR_USERNAME/paper-ppt-maker --path . --name paper-ppt-maker
```

Restart Codex after installation so the skill can be discovered.

## Tool Dependencies

The bundled scripts use Node.js packages. Install them before running the scripts directly:

```powershell
cd E:\agent\skills\paper-ppt-maker
npm install
```

Main packages:

- `pdfjs-dist`
- `@napi-rs/canvas`
- `pptxgenjs`
- `jszip`
- `fast-xml-parser`

## Usage

Ask Codex to create a deck from one or more papers. Example:

```text
Use paper-ppt-maker to create a 15-slide Chinese course presentation from this PDF. Use my PPT template style and include speaker notes with sources.
```

If you have a custom template, place it under:

```text
assets/templates/
```

The skill treats the template as a style source. It does not directly overwrite or modify the template PPTX.

## Output Convention

Generated projects should use this shape:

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

## Script Workflow

Extract a paper:

```powershell
node scripts\extract_pdf.mjs "D:\path\paper.pdf" "work\paper_project"
```

Analyze a template:

```powershell
node scripts\analyze_template.mjs "assets\templates\my-template.pptx" "work\paper_project\template_profile.json"
```

Generate a deck from `slide_specs.json`:

```powershell
node scripts\build_pptx.mjs "work\paper_project" "slide_specs.json" "template_profile.json"
```

Validate the generated deck:

```powershell
node scripts\validate_pptx.mjs "work\paper_project" "final_presentation.pptx" "slide_specs.json"
```

## Slide Spec Layer

The skill expects a `slide_specs.json` file before rendering. This keeps content planning separate from visual rendering.

See:

```text
references/slide_spec_schema.md
```

## Provenance Rules

Every slide must include sources. Numerical results and technical claims should trace back to paper pages, sections, figures, or tables.

Source example:

```json
"sources": [
  "Paper 1, Page 4 / Fig. 1",
  "Paper 1, Page 10 / Section 3.3.1"
]
```

Speaker notes should include the source annotations. Slide surfaces should stay clean.

## Notes

- This repository is a skill package, not a standalone desktop application.
- Codex reads `SKILL.md` to decide when and how to use the skill.
- `README.md` is for GitHub users and maintainers.
- Do not commit `node_modules/`, generated work directories, or output decks unless needed for examples.

