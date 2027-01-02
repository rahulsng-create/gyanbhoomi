import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SLUG = "einstein-relativity";
const DRAFT = path.join(ROOT, "drafts/science-flagship/einstein-relativity.md");
const HTML_FILE = path.join(ROOT, "drafts/science-flagship/einstein-relativity.html");
const SOURCE_ASSETS = path.join(ROOT, "drafts/science-flagship");
const OUT = path.join(ROOT, "einstein-relativity-review-preview");
const ASSETS = path.join(OUT, "assets");
const COVER = "https://www.ligo.caltech.edu/system/avm_image_sqls/binaries/49/jpg_original/ligo20160211e.jpg?1455160282=";

const markdownRaw = await fs.readFile(DRAFT, "utf8");
const htmlRaw = await fs.readFile(HTML_FILE, "utf8");
const articleMarkdown = markdownRaw.replace(/^---\n[\s\S]*?\n---\n/, "").split(/^### Editorial and media record$/m)[0];
const plainText = articleMarkdown
  .replace(/^!\[[^\]]*\]\([^)]+\)$/gm, " ")
  .replace(/https?:\/\/\S+/g, " ")
  .replace(/\|/g, " ")
  .replace(/^[\s:|-]+$/gm, " ")
  .replace(/[\x60*_>#{}\[\]()]/g, " ");
const wordCount = (plainText.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;

const markdownImages = [...articleMarkdown.matchAll(/^!\[([^\]]*)\]\(([^)]+)\)$/gm)].map(m => ({ alt: m[1], src: m[2] }));
const imageTags = [...htmlRaw.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
const htmlImages = imageTags.map((tag, index) => {
  const src = tag.match(/\bsrc="([^"]+)"/i)?.[1]?.replace(/&amp;/g, "&");
  const alt = (tag.match(/\balt="([^"]*)"/i)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  if (!src || !alt.trim()) throw new Error("Image " + (index + 1) + " is missing src or meaningful alt text.");
  return { src, alt, index };
});
const coverIndex = htmlImages.findIndex(x => x.src.includes("/ligo20160211e."));
if (!htmlRaw.startsWith("GBHTML1:")) throw new Error("Reader HTML is missing GBHTML1 marker.");
if (wordCount < 10000) throw new Error("Word target failed: " + wordCount + ".");
if (markdownImages.length !== 25) throw new Error("Expected 25 body images in Markdown, found " + markdownImages.length + ".");
if (htmlImages.length !== 26 || new Set(htmlImages.map(x => x.src)).size !== 26) throw new Error("Expected 26 unique HTML images including cover, found " + htmlImages.length + ".");
if (coverIndex < 0) throw new Error("LIGO spacetime cover image is missing.");
if (htmlImages.length - 1 !== markdownImages.length) throw new Error("Markdown/HTML image counts differ.");
const htmlBodyImages = htmlImages.filter((_, i) => i !== coverIndex);
for (let i = 0; i < markdownImages.length; i++) {
  if (markdownImages[i].src !== htmlBodyImages[i].src || markdownImages[i].alt !== htmlBodyImages[i].alt) {
    throw new Error("Markdown/HTML image mismatch at body image " + (i + 1) + ".");
  }
}
if ((htmlRaw.match(/<h1\b/gi) || []).length !== 1) throw new Error("Expected exactly one H1.");
if ((htmlRaw.match(/<h2\b/gi) || []).length < 25) throw new Error("Insufficient H2 section hierarchy.");
if (/<svg\b|\.svg(?:[?#"']|$)/i.test(htmlRaw)) throw new Error("SVG markup or asset reference found.");
if (/Editorial status:|Editorial and media record|Staging QA run|Final review record/i.test(htmlRaw)) throw new Error("Internal editorial notes leaked into reader HTML.");

await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(ASSETS, { recursive: true });
const report = [];
let cursor = 0;
const workers = Array.from({ length: 5 }, async () => {
  while (true) {
    const item = htmlImages[cursor++];
    if (!item) return;
    const filename = SLUG + "-" + String(item.index + 1).padStart(2, "0") + ".webp";
    const outputPath = path.join(ASSETS, filename);
    if (item.src.startsWith("einstein-relativity-assets/")) {
      const sourcePath = path.join(SOURCE_ASSETS, item.src);
      const bytes = await fs.readFile(sourcePath);
      const metadata = await sharp(bytes).metadata();
      if (!metadata.width || !metadata.height || metadata.format !== "png") throw new Error("Original diagram is not a decodable PNG: " + item.src);
      await sharp(bytes).resize({ width: 1800, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toFile(outputPath);
      report[item.index] = { index: item.index + 1, source: item.src, file: "assets/" + filename, alt: item.alt, sourceFormat: "png", width: metadata.width, height: metadata.height };
      continue;
    }
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(item.src, { headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,*/*" }, signal: AbortSignal.timeout(45000) });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const mime = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
        if (!mime.startsWith("image/")) throw new Error("Unexpected content type: " + mime);
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length) throw new Error("Empty response body");
        const metadata = await sharp(bytes, { limitInputPixels: 40000000 }).metadata();
        if (!metadata.width || !metadata.height || !["jpeg","png","webp","tiff","avif"].includes(metadata.format || "")) throw new Error("Unsupported or invalid raster image");
        await sharp(bytes, { limitInputPixels: 40000000 }).rotate().resize({ width: 1800, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 86, effort: 4 }).toFile(outputPath);
        report[item.index] = { index: item.index + 1, source: item.src, file: "assets/" + filename, alt: item.alt, sourceFormat: metadata.format, width: metadata.width, height: metadata.height };
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 1500));
      }
    }
    if (lastError) throw new Error("Image " + (item.index + 1) + " failed: " + item.src + " — " + lastError.message);
  }
});
await Promise.all(workers);

let previewBody = htmlRaw.replace(/^GBHTML1:\s*/, "");
for (const item of htmlImages) {
  const local = report[item.index].file;
  previewBody = previewBody.replaceAll(item.src.replace(/&/g, "&amp;"), local).replaceAll(item.src, local);
}
if (/<img\b[^>]*\bsrc=["']https?:\/\//i.test(previewBody)) throw new Error("Preview contains remote image references after caching.");

const preview = [
  "<!doctype html>",
  '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  "<title>Einstein's Theory of Relativity Explained | GyanBhoomi Review Preview</title>",
  '<meta name="description" content="GyanBhoomi flagship science article review preview.">',
  "<style>",
  ":root{color-scheme:dark;--panel:#102c27;--gold:#e4c47c;--ink:#f5f0e4;--muted:#c3cec7;--line:#38534a}",
  "*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at top,#173d33 0,#071b18 48rem);color:var(--ink);font:17px/1.75 system-ui,-apple-system,Segoe UI,sans-serif}",
  "main{width:min(980px,calc(100% - 32px));margin:34px auto 70px;padding:clamp(18px,4vw,42px);background:rgba(8,29,25,.94);border:1px solid var(--line);border-radius:20px;box-shadow:0 18px 70px #0007}",
  ".gb-article-identity{text-align:center;color:var(--gold);font-weight:800;letter-spacing:.12em;padding:8px 0 22px;border-bottom:1px solid var(--line)}.gb-article-identity span{display:block;font-size:12px;color:var(--muted);letter-spacing:.18em}.gb-article-identity p{font-size:11px;color:var(--muted)}",
  ".gb-article-meta{color:var(--muted);font-size:13px}h1,h2,h3{line-height:1.22;color:var(--gold);font-family:Georgia,serif}h1{font-size:clamp(2rem,5vw,3.2rem)}h2{margin-top:2.3em;padding-bottom:.45em;border-bottom:1px solid var(--line);font-size:clamp(1.5rem,3vw,2.15rem)}h3{font-size:1.25rem}",
  "p{margin:.85em 0}a{color:#f1d58e}strong{color:#fff4d7}figure{margin:26px 0;padding:12px;background:var(--panel);border:1px solid var(--line);border-radius:14px}figure img{display:block;width:100%;height:auto;max-height:720px;object-fit:contain;border-radius:9px}figcaption{font-size:13px;color:var(--muted);padding:10px 4px 2px}",
  "table{width:100%;border-collapse:collapse;margin:18px 0;font-size:14px}.table-wrap{overflow-x:auto;margin:20px 0;border:1px solid var(--line);border-radius:10px}th,td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}th{background:#1a4037;color:var(--gold)}ul,ol{padding-left:1.5em}li{margin:.35em 0}.equation-block{overflow:auto;padding:14px;background:var(--panel);border-radius:10px}hr{border:0;border-top:1px solid var(--line);margin:30px 0}.gb-article-toc{background:var(--panel);padding:18px 24px;border:1px solid var(--line);border-radius:14px}",
  "@media(max-width:620px){body{font-size:16px}main{width:100%;margin:0;padding:18px 15px;border-radius:0;border-left:0;border-right:0}figure{margin:20px 0;padding:8px}th,td{padding:8px;font-size:13px}}",
  "</style></head><body><main>", previewBody, "</main></body></html>"
].join("\n");
await fs.writeFile(path.join(OUT, "index.html"), preview, "utf8");
await fs.writeFile(path.join(OUT, "asset-report.json"), JSON.stringify({ title: "Einstein's Theory of Relativity Explained", wordCount, imageCount: report.length, bodyImageCount: markdownImages.length, uniqueImageUrls: new Set(htmlImages.map(x => x.src)).size, h1Count: 1, h2Count: (htmlRaw.match(/<h2\b/gi) || []).length, svgFound: false, assets: report }, null, 2), "utf8");
console.log(JSON.stringify({ status: "passed", wordCount, imageCount: report.length, bodyImageCount: markdownImages.length, h2Count: (htmlRaw.match(/<h2\b/gi) || []).length, svgFound: false, preview: OUT + "/index.html" }, null, 2));
