import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pptxgen from "pptxgenjs";

const [projectDir = "work/paper_ppt_project", specsPathArg = "slide_specs.json", profilePathArg = "template_profile.json"] = process.argv.slice(2);
const root = path.resolve(projectDir);
const specsPath = path.resolve(root, specsPathArg);
const profilePath = path.resolve(root, profilePathArg);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultThemePath = path.resolve(scriptDir, "..", "assets", "templates", "default-theme.json");

const specs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
const profile = fs.existsSync(profilePath)
  ? JSON.parse(fs.readFileSync(profilePath, "utf8"))
  : JSON.parse(fs.readFileSync(defaultThemePath, "utf8"));

const pptx = new pptxgen();
pptx.layout = profile.slideSize === "standard" ? "LAYOUT_4X3" : "LAYOUT_WIDE";
pptx.author = "paper-ppt-maker";
pptx.subject = specs.meta?.mode || "paper presentation";
pptx.title = specs.meta?.title || "Paper Presentation";
pptx.lang = specs.meta?.language || "zh-CN";
pptx.theme = {
  headFontFace: profile.fonts.title,
  bodyFontFace: profile.fonts.body,
  lang: pptx.lang
};

const W = profile.slideSize === "standard" ? 10 : 13.333;
const H = 7.5;
const color = (key) => (profile.colors[key] || "#000000").replace("#", "");
const font = profile.fonts.body || "Microsoft YaHei";
const titleFont = profile.fonts.title || font;
const mono = profile.fonts.mono || "Consolas";
const notes = [];

function relPath(file) {
  return file ? path.resolve(root, file) : null;
}

function addNotes(slide, spec) {
  const sources = (spec.sources || []).map((s) => `- ${s}`).join("\n");
  const text = `${spec.notes || ""}\n\nSources:\n${sources}`;
  slide.addNotes(text);
  notes.push(`## Slide ${spec.slide}: ${spec.headline}\n\n${text}\n`);
}

function addFooter(slide, idx) {
  slide.addShape(pptx.ShapeType.line, { x: 0.55, y: H - 0.48, w: W - 1.2, h: 0, line: { color: color("light"), width: 1 } });
  slide.addText(String(idx).padStart(2, "0"), { x: W - 1.05, y: H - 0.58, w: 0.55, h: 0.2, fontFace: mono, fontSize: 8, color: color("muted"), align: "right", margin: 0 });
}

function addTitle(slide, text, dark = false) {
  slide.addText(text || "", {
    x: 0.6, y: 0.32, w: W - 1.2, h: 0.6,
    fontFace: titleFont, fontSize: 22, bold: true,
    color: dark ? "FFFFFF" : color("primary"), fit: "shrink", margin: 0
  });
  if (!dark) slide.addShape(pptx.ShapeType.line, { x: 0.6, y: 1.0, w: W - 1.25, h: 0, line: { color: color("accent"), width: 1 } });
}

function addBullets(slide, bullets, x, y, w, h, dark = false) {
  if (!bullets?.length) return;
  const normalized = bullets.map((text) => String(text).replace(/\s+/g, " ").replace(/\s+([，。；：,.!?;:])/g, "$1"));
  slide.addText(
    normalized.map((text) => ({ text, options: { bullet: { indent: 14 }, hanging: 4, breakLine: true } })),
    { x, y, w, h, fontFace: font, fontSize: 15, color: dark ? "FFFFFF" : color("text"), fit: "shrink", valign: "mid", paraSpaceAfterPt: 7, margin: 0.04 }
  );
}

function addFigure(slide, spec, x, y, w, h) {
  if (!spec.figure) return;
  const file = relPath(spec.figure);
  if (!fs.existsSync(file)) return;
  slide.addShape(pptx.ShapeType.rect, { x, y, w, h, fill: { color: "FFFFFF" }, line: { color: color("light"), width: 0.8 } });
  slide.addImage({ path: file, x: x + 0.08, y: y + 0.08, w: w - 0.16, h: h - (spec.caption ? 0.45 : 0.16), sizing: { type: "contain", x: x + 0.08, y: y + 0.08, w: w - 0.16, h: h - (spec.caption ? 0.45 : 0.16) } });
  if (spec.caption) slide.addText(spec.caption, { x: x + 0.12, y: y + h - 0.3, w: w - 0.24, h: 0.16, fontFace: font, fontSize: 8.5, color: color("muted"), align: "center", margin: 0, fit: "shrink" });
}

function addMetrics(slide, metrics, x, y, w) {
  if (!metrics?.length) return;
  const each = w / metrics.length;
  metrics.forEach((m, i) => {
    slide.addText(String(m.value), { x: x + i * each, y, w: each - 0.1, h: 0.45, fontFace: mono, fontSize: 21, bold: true, color: color("primary"), align: "center", margin: 0, fit: "shrink" });
    slide.addText(String(m.label), { x: x + i * each, y: y + 0.48, w: each - 0.1, h: 0.22, fontFace: font, fontSize: 9, color: color("muted"), align: "center", margin: 0, fit: "shrink" });
  });
}

for (const spec of specs.slides) {
  const slide = pptx.addSlide();
  const layout = spec.layout || "two-column";
  const dark = ["cover", "section-divider", "closing"].includes(layout);
  if (dark) slide.background = { color: color("dark") };

  if (layout === "cover") {
    slide.addText(spec.headline, { x: 0.75, y: 1.1, w: W - 1.5, h: 0.72, fontFace: titleFont, fontSize: 31, bold: true, color: "FFFFFF", fit: "shrink", margin: 0 });
    if (spec.subtitle) slide.addText(spec.subtitle, { x: 0.75, y: 1.95, w: W - 1.5, h: 0.38, fontFace: font, fontSize: 18, color: color("light"), fit: "shrink", margin: 0 });
    slide.addShape(pptx.ShapeType.line, { x: 0.75, y: 2.6, w: 4.8, h: 0, line: { color: color("accent"), width: 2 } });
  } else if (layout === "section-divider" || layout === "closing") {
    addTitle(slide, spec.headline, true);
    addBullets(slide, spec.bullets, 0.9, 1.55, W - 1.8, 3.8, true);
  } else if (layout === "figure-focus" || layout === "method-overview" || layout === "parameter-analysis") {
    addTitle(slide, spec.headline);
    addFigure(slide, spec, 0.85, 1.25, W - 1.7, 4.55);
    addBullets(slide, spec.bullets, 0.9, 5.95, W - 1.8, 0.92);
    addFooter(slide, spec.slide);
  } else if (layout === "table-focus" || layout === "ablation") {
    addTitle(slide, spec.headline);
    addFigure(slide, spec, 0.85, 1.25, W - 1.7, 3.1);
    addMetrics(slide, spec.metrics, 0.85, 4.75, W - 1.7);
    addBullets(slide, spec.bullets, 0.85, 5.82, W - 1.7, 0.95);
    addFooter(slide, spec.slide);
  } else {
    addTitle(slide, spec.headline);
    if (spec.figure) {
      addBullets(slide, spec.bullets, 0.85, 1.35, 5.6, 4.5);
      addMetrics(slide, spec.metrics, 0.85, 5.75, 5.6);
      addFigure(slide, spec, 6.9, 1.25, W - 7.55, 5.5);
    } else {
      addBullets(slide, spec.bullets, 0.95, 1.45, W - 1.9, 3.7);
      addMetrics(slide, spec.metrics, 1.2, 5.45, W - 2.4);
    }
    addFooter(slide, spec.slide);
  }
  addNotes(slide, spec);
}

const outPptx = path.join(root, "final_presentation.pptx");
await pptx.writeFile({ fileName: outPptx });
fs.writeFileSync(path.join(root, "speaker_notes.md"), notes.join("\n"), "utf8");
console.log(`Wrote ${outPptx}`);
