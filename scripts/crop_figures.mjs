import fs from "fs";
import path from "path";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const [projectDir = "work/paper_ppt_project", cropSpecPath] = process.argv.slice(2);
if (!cropSpecPath) {
  console.error("Usage: node scripts/crop_figures.mjs <projectDir> <crop_specs.json>");
  process.exit(1);
}

const root = path.resolve(projectDir);
const specs = JSON.parse(fs.readFileSync(cropSpecPath, "utf8"));
const figuresDir = path.join(root, "assets", "figures");
fs.mkdirSync(figuresDir, { recursive: true });

const manifestPath = path.join(root, "assets", "manifest.json");
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : { papers: [], figures: [] };

for (const crop of specs.crops || specs) {
  const pageImage = path.join(root, crop.pageImage);
  const image = await loadImage(pageImage);
  const canvas = createCanvas(crop.w, crop.h);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, crop.w, crop.h);
  ctx.drawImage(image, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
  const outRel = crop.output.startsWith("assets/") ? crop.output : `assets/figures/${crop.output}`;
  fs.writeFileSync(path.join(root, outRel), canvas.toBuffer("image/png"));
  const record = {
    id: crop.id || path.basename(outRel, path.extname(outRel)),
    file: outRel.replaceAll("\\", "/"),
    paper: crop.paper || "P1",
    page: crop.page,
    caption: crop.caption || "",
    type: crop.type || "figure",
    source: crop.source || `Paper 1, Page ${crop.page}`
  };
  manifest.figures = (manifest.figures || []).filter((item) => item.id !== record.id && item.file !== record.file);
  manifest.figures.push(record);
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
console.log(`Wrote ${manifest.figures.length} figure records to ${manifestPath}`);
