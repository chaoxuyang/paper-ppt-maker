import fs from "fs";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";

const [pdfPath, outDir = "work/paper_ppt_project"] = process.argv.slice(2);
if (!pdfPath) {
  console.error("Usage: node scripts/extract_pdf.mjs <paper.pdf> [projectDir]");
  process.exit(1);
}

const projectDir = path.resolve(outDir);
const assetsDir = path.join(projectDir, "assets");
const pagesDir = path.join(assetsDir, "pages");
const figuresDir = path.join(assetsDir, "figures");
fs.mkdirSync(pagesDir, { recursive: true });
fs.mkdirSync(figuresDir, { recursive: true });
fs.mkdirSync(path.join(projectDir, "papers"), { recursive: true });

const paperName = path.basename(pdfPath);
const targetPaperPath = path.join(projectDir, "papers", paperName);
if (!fs.existsSync(targetPaperPath)) fs.copyFileSync(pdfPath, targetPaperPath);

const data = new Uint8Array(fs.readFileSync(pdfPath));
const pdf = await pdfjsLib.getDocument({ data, useWorkerFetch: false, isEvalSupported: false }).promise;
const pages = [];
const manifest = { papers: [{ id: "P1", file: `papers/${paperName}`, pages: pdf.numPages }], figures: [] };

function lineText(items) {
  const sorted = items
    .map((item) => ({ text: item.str, x: item.transform[4], y: item.transform[5] }))
    .sort((a, b) => Math.round(b.y) - Math.round(a.y) || a.x - b.x);
  const lines = [];
  let y = null;
  let line = [];
  for (const item of sorted) {
    const itemY = Math.round(item.y);
    if (y === null || Math.abs(itemY - y) <= 3) {
      line.push(item.text);
      y = itemY;
    } else {
      lines.push(line.join(" ").replace(/\s+/g, " ").trim());
      line = [item.text];
      y = itemY;
    }
  }
  if (line.length) lines.push(line.join(" ").replace(/\s+/g, " ").trim());
  return lines.filter(Boolean).join("\n");
}

for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
  const page = await pdf.getPage(pageNo);
  const textContent = await page.getTextContent();
  const text = lineText(textContent.items);
  pages.push({ paper: "P1", page: pageNo, text });

  const viewport = page.getViewport({ scale: 2 });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  const pageImage = `assets/pages/P1_page_${String(pageNo).padStart(2, "0")}.png`;
  fs.writeFileSync(path.join(projectDir, pageImage), canvas.toBuffer("image/png"));
}

fs.writeFileSync(path.join(assetsDir, "text_pages.json"), JSON.stringify(pages, null, 2), "utf8");
fs.writeFileSync(
  path.join(assetsDir, "paper_text.md"),
  pages.map((p) => `## Paper 1 Page ${p.page}\n\n${p.text}`).join("\n\n"),
  "utf8"
);
fs.writeFileSync(path.join(assetsDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");

console.log(`Extracted ${pdf.numPages} pages into ${projectDir}`);

