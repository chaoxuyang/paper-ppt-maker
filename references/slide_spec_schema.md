# Slide Spec Schema

Create `slide_specs.json` before generating PPTX.

```json
{
  "meta": {
    "title": "Deck title",
    "language": "zh-CN",
    "mode": "course-report",
    "durationMinutes": 15,
    "templateProfile": "template_profile.json"
  },
  "slides": [
    {
      "slide": 1,
      "layout": "cover",
      "headline": "A complete assertion or title",
      "subtitle": "Optional subtitle",
      "bullets": [],
      "figure": null,
      "caption": null,
      "metrics": [],
      "notes": "Speaker script with provenance.",
      "sources": ["Paper 1, Page 1 / Title"]
    }
  ]
}
```

## Field Notes

- `layout` must be one of the layout names in `visual_rules.md`.
- `headline` is required for every slide.
- `bullets` may be empty for cover, section divider, and closing slides.
- `figure` should be a project-relative image path.
- `metrics` is an optional array: `{ "label": "OA", "value": "92.57%" }`.
- `notes` and `sources` are required.

