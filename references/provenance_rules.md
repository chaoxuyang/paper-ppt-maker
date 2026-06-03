# Provenance Rules

Every claim should trace to paper text or figures.

## Required Source Format

Use this format in `slide_specs.json`:

```json
"sources": [
  "Paper 1, Page 4 / Fig. 1",
  "Paper 1, Page 10 / Section 3.3.1"
]
```

## Speaker Notes

Speaker notes should include:

- A 45-90 second speaking script for each slide.
- Source annotations for the slide claim and any numerical results.
- A short transition to the next slide.

## Do Not

- Put long source annotations on the slide surface.
- Invent page numbers when extraction failed.
- Recreate tables from memory; use extracted text or cropped table images.

