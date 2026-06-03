import fs from "fs";
import path from "path";
import JSZip from "jszip";

const [projectDir = "work/paper_ppt_project", pptxFile = "final_presentation.pptx", specsFile = "slide_specs.json"] = process.argv.slice(2);
const root = path.resolve(projectDir);
const pptxPath = path.resolve(root, pptxFile);
const specsPath = path.resolve(root, specsFile);
const reportPath = path.join(root, "validation_report.md");
const issues = [];

if (!fs.existsSync(pptxPath)) issues.push(`Missing PPTX: ${pptxPath}`);
if (!fs.existsSync(specsPath)) issues.push(`Missing slide specs: ${specsPath}`);

let slideCount = 0;
let notesCount = 0;
if (fs.existsSync(pptxPath)) {
  const zip = await JSZip.loadAsync(fs.readFileSync(pptxPath));
  slideCount = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).length;
  notesCount = Object.keys(zip.files).filter((n) => /^ppt\/notesSlides\/notesSlide\d+\.xml$/.test(n)).length;
}

let expected = null;
if (fs.existsSync(specsPath)) {
  const specs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
  expected = specs.slides?.length || 0;
  for (const spec of specs.slides || []) {
    if (!spec.headline) issues.push(`Slide ${spec.slide} missing headline`);
    if (!spec.notes) issues.push(`Slide ${spec.slide} missing speaker notes`);
    if (!spec.sources?.length) issues.push(`Slide ${spec.slide} missing sources`);
    if (spec.figure && !fs.existsSync(path.resolve(root, spec.figure))) {
      issues.push(`Slide ${spec.slide} missing figure file: ${spec.figure}`);
    }
  }
}

if (expected !== null && slideCount !== expected) issues.push(`Slide count mismatch: expected ${expected}, got ${slideCount}`);
if (expected !== null && notesCount !== expected) issues.push(`Notes count mismatch: expected ${expected}, got ${notesCount}`);

const report = [
  "# Validation Report",
  "",
  `- PPTX: ${pptxPath}`,
  `- Slide XML count: ${slideCount}`,
  `- Notes XML count: ${notesCount}`,
  `- Expected slides: ${expected ?? "unknown"}`,
  "",
  issues.length ? "## Issues" : "## Result",
  "",
  issues.length ? issues.map((i) => `- ${i}`).join("\n") : "No structural issues found."
].join("\n");

fs.writeFileSync(reportPath, report, "utf8");
console.log(report);
if (issues.length) process.exit(1);

