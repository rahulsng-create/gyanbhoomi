import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ARTICLE_SLUG = process.env.ARTICLE_SLUG || "black-holes";
const ARTICLE_CONFIG = {
  "black-holes": {
    title: "Black Holes: The Most Mysterious Objects in the Universe",
    markdown: "drafts/science-flagship/black-holes.md",
    html: "drafts/science-flagship/black-holes.html",
    output: "science-draft-preview",
    expectedImages: 25,
    expectedBodyImages: 24,
    coverSrc: "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/outreach/migrated/2017/STScI-01EVT0DDGYZ1GTYH6B20175QN8.png?fit=clip&h=1415&w=2000"
  },
  "observable-universe": {
    title: "The Observable Universe: Structure, Size and Mysteries",
    markdown: "drafts/science-flagship/observable-universe.md",
    html: "drafts/science-flagship/observable-universe.html",
    output: "observable-universe-preview",
    expectedImages: 25,
    expectedBodyImages: 24,
    coverSrc: "https://svs.gsfc.nasa.gov/vis/a030000/a030500/a030569/slide_04-A1_millennium.png"
  },
  "exoplanets": {
    title: "Exoplanets: Worlds Beyond Our Solar System",
    markdown: "drafts/science-flagship/exoplanets.md",
    html: "drafts/science-flagship/exoplanets.html",
    output: "exoplanets-preview",
    expectedImages: 26,
    expectedBodyImages: 25,
    coverSrc: "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/tess/news/2026/all-sky-2025/TESS_both_bin4_planets_3870x1950.png?fit=clip&h=1950&w=2048"
  },
  "neutron-stars-pulsars-magnetars": {
    title: "Neutron Stars, Pulsars and Magnetars: Matter at the Edge of Physics",
    markdown: "drafts/science-flagship/neutron-stars-pulsars-magnetars.md",
    html: "drafts/science-flagship/neutron-stars-pulsars-magnetars.html",
    output: "neutron-stars-pulsars-magnetars-preview",
    expectedImages: 25,
    expectedBodyImages: 24,
    coverSrc: "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2025/04/STScI-01JQSDXJ6079K1HM6D6FRER23B.tif?fit=clip&h=2000&w=2000"
  },
  "quantum-physics": {
    title: "Quantum Physics: Understanding the Strange World of Particles",
    markdown: "drafts/science-flagship/quantum-physics.md",
    html: "drafts/science-flagship/quantum-physics.html",
    output: "quantum-physics-preview",
    expectedImages: 25,
    expectedBodyImages: 24,
    coverSrc: "https://www.quantum.gov/wp-content/uploads/2025/07/19-0140-21.hr_-scaled-10.jpeg"
  },
  "dark-matter-dark-energy": {
    title: "Dark Matter and Dark Energy: The Invisible Universe",
    markdown: "drafts/science-flagship/dark-matter-dark-energy.md",
    html: "drafts/science-flagship/dark-matter-dark-energy.html",
    output: "dark-matter-dark-energy-preview",
    expectedImages: 25,
    expectedBodyImages: 24,
    coverSrc: "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26702/PIA26702.png?fit=clip&h=2000&w=2000"
  }
};
const config = ARTICLE_CONFIG[ARTICLE_SLUG];
if (!config) throw new Error("Unknown science article slug: " + ARTICLE_SLUG);
const DRAFT = path.join(ROOT, config.markdown);
const HTML_FILE = path.join(ROOT, config.html);
const OUT = path.join(ROOT, config.output);
const ASSETS = path.join(OUT, "assets");
const EXPECTED_IMAGES = config.expectedImages;

const markdownRaw = await fs.readFile(DRAFT, "utf8");
const htmlRaw = await fs.readFile(HTML_FILE, "utf8");
const markdown = markdownRaw.replace(/^---\n[\s\S]*?\n---\n/, "");
const articleMarkdown = markdown.split(/^### Editorial and media record$/m)[0];
const plainText = articleMarkdown
  .replace(/^!\[[^\]]*\]\([^)]*\)$/gm, " ")
  .replace(/https?:\/\/\S+/g, " ")
  .replace(/\|/g, " ")
  .replace(/^[\s:|-]+$/gm, " ")
  .replace(/[\x60*_>#{}\[\]()]/g, " ");
const wordCount = (plainText.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;

const imageTags = [...htmlRaw.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);
const images = imageTags.map((tag, index) => {
  const src = tag.match(/\bsrc="([^"]+)"/i)?.[1]?.replace(/&amp;/g, "&");
  const alt = (tag.match(/\balt="([^"]*)"/i)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  if (!src) throw new Error("Image " + (index + 1) + " has no src.");
  if (!alt.trim()) throw new Error("Image " + (index + 1) + " has no meaningful alt text.");
  return { src, alt, index };
});

const uniqueUrls = new Set(images.map(image => image.src));
const coverSrc = config.coverSrc;
const markdownImages = [...articleMarkdown.matchAll(/^!\[([^\]]*)\]\((https?:\/\/[^)]+)\)$/gm)].map(match => ({ alt: match[1], src: match[2] })).filter(image => image.src !== coverSrc);
const bodyImages = images.filter(image => image.src !== coverSrc);
const unmatchedBodyImages = bodyImages.filter(image => !markdownImages.some(markdownImage => markdownImage.src === image.src && markdownImage.alt === image.alt));
const h1Count = (htmlRaw.match(/<h1\b/gi) || []).length;
const h2Count = (htmlRaw.match(/<h2\b/gi) || []).length;
const svgFound = /<svg\b|\.svg(?:[?#"']|$)/i.test(htmlRaw);
const internalNotesLeaked = /Editorial status:|Editorial and media record|Staging QA run|Final review record/i.test(htmlRaw);

if (!htmlRaw.startsWith("GBHTML1:")) throw new Error("Reader HTML is missing the GBHTML1 marker.");
if (wordCount < 10000) throw new Error("Word target failed: " + wordCount + " words.");
if (images.length !== EXPECTED_IMAGES || uniqueUrls.size !== EXPECTED_IMAGES) {
  throw new Error("Image target failed: tags=" + images.length + ", unique URLs=" + uniqueUrls.size + ", expected=" + EXPECTED_IMAGES + ".");
}
if (markdownImages.length !== config.expectedBodyImages || bodyImages.length !== config.expectedBodyImages || unmatchedBodyImages.length) {
  throw new Error("Markdown/HTML image mismatch: markdown=" + markdownImages.length + ", HTML body=" + bodyImages.length + ", mismatched=" + unmatchedBodyImages.length + ".");
}
if (!images.some(image => image.src === coverSrc)) throw new Error("The expected NASA cover image is missing.");
if (h1Count !== 1) throw new Error("Heading hierarchy failed: expected one H1, found " + h1Count + ".");
if (h2Count < 25) throw new Error("Heading hierarchy failed: only " + h2Count + " H2 sections.");
if (svgFound) throw new Error("SVG markup or SVG asset reference found; this series requires raster-only visuals.");
if (internalNotesLeaked) throw new Error("Internal editorial QA notes must not appear in the public article HTML.");

await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(ASSETS, { recursive: true });

const report = [];
let cursor = 0;
const workers = Array.from({ length: 4 }, async () => {
  while (true) {
    const item = images[cursor++];
    if (!item) return;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(item.src, {
          headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,*/*" },
          signal: AbortSignal.timeout(45000)
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const mime = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
        if (!mime.startsWith("image/")) throw new Error("Unexpected content type: " + (mime || "unknown"));
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length) throw new Error("Empty response body.");
        const metadata = await sharp(bytes, { limitInputPixels: 40000000 }).metadata();
        if (!metadata.width || !metadata.height) throw new Error("Image dimensions could not be decoded.");
        if (!["jpeg", "png", "webp", "gif", "tiff", "avif"].includes(metadata.format || "")) {
          throw new Error("Unsupported raster format: " + (metadata.format || "unknown"));
        }
        const isGif = metadata.format === "gif";
        const filename = ARTICLE_SLUG + "-" + String(item.index + 1).padStart(2, "0") + (isGif ? ".gif" : ".webp");
        const outputPath = path.join(ASSETS, filename);
        if (isGif) {
          await fs.writeFile(outputPath, bytes);
        } else {
          await sharp(bytes, { limitInputPixels: 40000000 })
            .rotate()
            .resize({ width: 1800, height: 1200, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 84, effort: 4 })
            .toFile(outputPath);
        }
        const stat = await fs.stat(outputPath);
        report[item.index] = {
          index: item.index + 1,
          source: item.src,
          file: "assets/" + filename,
          alt: item.alt,
          sourceFormat: metadata.format,
          outputFormat: isGif ? "gif" : "webp",
          width: metadata.width,
          height: metadata.height,
          outputBytes: stat.size
        };
        break;
      } catch (error) {
        if (attempt === 3) throw new Error("Image " + (item.index + 1) + " failed after 3 attempts: " + item.src + " — " + error.message);
        await new Promise(resolve => setTimeout(resolve, attempt * 1500));
      }
    }
  }
});
await Promise.all(workers);

let previewBody = htmlRaw.replace(/^GBHTML1:\s*/, "");
for (const item of images) {
  const localAsset = report[item.index].file;
  const htmlEscapedSrc = item.src.replace(/&/g, "&amp;");
  previewBody = previewBody.replaceAll(htmlEscapedSrc, localAsset);
  previewBody = previewBody.replaceAll(item.src, localAsset);
}
const remainingRemoteImages = [...previewBody.matchAll(/<img\b[^>]*\bsrc=["']https?:\/\//gi)];
if (remainingRemoteImages.length) {
  throw new Error("Preview is not self-contained: " + remainingRemoteImages.length + " remote image URLs remain.");
}

const preview = [
  "<!doctype html>",
  '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  "<title>" + config.title + " | GyanBhoomi Review Preview</title>",
  '<meta name="description" content="GyanBhoomi flagship science article review preview.">',
  "<style>",
  ":root{color-scheme:dark;--bg:#071b18;--panel:#102c27;--gold:#e4c47c;--ink:#f5f0e4;--muted:#c3cec7;--line:#38534a}",
  "*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at top,#173d33 0,#071b18 48rem);color:var(--ink);font:17px/1.75 system-ui,-apple-system,Segoe UI,sans-serif}",
  "main{width:min(980px,calc(100% - 32px));margin:34px auto 70px;padding:clamp(18px,4vw,42px);background:rgba(8,29,25,.92);border:1px solid var(--line);border-radius:20px;box-shadow:0 18px 70px #0007}",
  ".gb-article-identity{text-align:center;color:var(--gold);font-weight:800;letter-spacing:.12em;padding:8px 0 22px;border-bottom:1px solid var(--line)}.gb-article-identity span{display:block;font-size:12px;color:var(--muted);letter-spacing:.18em}.gb-article-identity p{font-size:11px;color:var(--muted)}",
  ".gb-article-meta{color:var(--muted);font-size:13px}h1,h2,h3{line-height:1.22;color:var(--gold);font-family:Georgia,serif}h1{font-size:clamp(2rem,5vw,3.2rem)}h2{margin-top:2.3em;padding-bottom:.45em;border-bottom:1px solid var(--line);font-size:clamp(1.5rem,3vw,2.15rem)}h3{font-size:1.25rem}",
  "p{margin:.85em 0}a{color:#f1d58e}strong{color:#fff4d7}figure{margin:26px 0;padding:12px;background:var(--panel);border:1px solid var(--line);border-radius:14px}figure img{display:block;width:100%;height:auto;max-height:720px;object-fit:contain;border-radius:9px}figcaption{font-size:13px;color:var(--muted);padding:10px 4px 2px}",
  "table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14px}.table-wrap{overflow-x:auto;margin:20px 0;border:1px solid var(--line);border-radius:10px}th,td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:#1a4037;color:var(--gold)}blockquote{border-left:3px solid var(--gold);margin:24px 0;padding:10px 18px;background:var(--panel);color:var(--muted)}ul,ol{padding-left:1.5em}li{margin:.35em 0}.equation-block{overflow:auto;padding:14px;background:var(--panel);border-radius:10px}hr{border:0;border-top:1px solid var(--line);margin:30px 0}",
  "@media(max-width:620px){body{font-size:16px}main{width:100%;margin:0;padding:18px 15px;border-radius:0;border-left:0;border-right:0}figure{margin:20px 0;padding:8px}th,td{padding:8px;font-size:13px}}",
  "</style></head><body><main>",
  previewBody,
  "</main></body></html>"
].join("\n");

await fs.writeFile(path.join(OUT, "index.html"), preview, "utf8");
await fs.writeFile(path.join(OUT, "asset-report.json"), JSON.stringify({
  title: config.title,
  wordCount,
  imageCount: report.length,
  uniqueImageUrls: uniqueUrls.size,
  h1Count,
  h2Count,
  svgFound,
  internalNotesLeaked,
  assets: report
}, null, 2), "utf8");

console.log(JSON.stringify({
  status: "passed",
  wordCount,
  imageCount: report.length,
  uniqueImageUrls: uniqueUrls.size,
  h1Count,
  h2Count,
  svgFound,
  internalNotesLeaked,
  preview: config.output + "/index.html"
}, null, 2));
