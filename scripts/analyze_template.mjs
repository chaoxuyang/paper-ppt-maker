import fs from "fs";
import path from "path";
import JSZip from "jszip";
import { XMLParser } from "fast-xml-parser";

const [templatePath, outPath = "template_profile.json"] = process.argv.slice(2);
if (!templatePath) {
  console.error("Usage: node scripts/analyze_template.mjs <template.pptx> [template_profile.json]");
  process.exit(1);
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });
const zip = await JSZip.loadAsync(fs.readFileSync(templatePath));

function firstFile(pattern) {
  return Object.keys(zip.files).find((name) => pattern.test(name));
}

function normalizeColor(value) {
  if (!value) return null;
  const clean = String(value).replace("#", "").toUpperCase();
  return clean.length === 6 ? `#${clean}` : null;
}

let slideSize = "wide";
const presName = firstFile(/^ppt\/presentation\.xml$/);
if (presName) {
  const pres = parser.parse(await zip.files[presName].async("text"));
  const size = pres?.["p:presentation"]?.["p:sldSz"];
  const cx = Number(size?.cx || 0);
  const cy = Number(size?.cy || 0);
  if (cx && cy && cx / cy < 1.5) slideSize = "standard";
}

const colors = [];
const fonts = [];
for (const name of Object.keys(zip.files).filter((n) => /^ppt\/theme\/theme\d+\.xml$/.test(n))) {
  const theme = parser.parse(await zip.files[name].async("text"));
  const scheme = theme?.["a:theme"]?.["a:themeElements"]?.["a:clrScheme"];
  for (const entry of Object.values(scheme || {})) {
    const color = normalizeColor(entry?.["a:srgbClr"]?.val || entry?.["a:sysClr"]?.lastClr);
    if (color && !colors.includes(color)) colors.push(color);
  }
  const fontScheme = theme?.["a:theme"]?.["a:themeElements"]?.["a:fontScheme"];
  const major = fontScheme?.["a:majorFont"]?.["a:latin"]?.typeface;
  const minor = fontScheme?.["a:minorFont"]?.["a:latin"]?.typeface;
  if (major) fonts.push(major);
  if (minor) fonts.push(minor);
}

const profile = {
  slideSize,
  fonts: {
    title: fonts[0] || "Microsoft YaHei",
    body: fonts[1] || fonts[0] || "Microsoft YaHei",
    mono: "Consolas"
  },
  colors: {
    primary: colors[0] || "#0B3A66",
    accent: colors[1] || "#1C7293",
    background: "#FFFFFF",
    text: "#1F2937",
    muted: "#5B6675",
    dark: colors[2] || "#172033",
    light: "#F3F6F8"
  },
  layouts: [
    "cover",
    "toc",
    "section-divider",
    "problem",
    "method-overview",
    "two-column",
    "figure-focus",
    "table-focus",
    "comparison",
    "ablation",
    "parameter-analysis",
    "summary",
    "closing"
  ],
  sourceTemplate: path.resolve(templatePath)
};

fs.writeFileSync(outPath, JSON.stringify(profile, null, 2), "utf8");
console.log(`Wrote ${path.resolve(outPath)}`);

