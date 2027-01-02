import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const articlePath = path.join(root, "drafts/science-flagship/antimatter.html");
const builderPath = path.join(root, "scripts/build-articles.mjs");
const outDir = path.join(root, "_antimatter_preview");
const source = await fs.readFile(articlePath, "utf8");
const marker = "GBHTML1:";
if (!source.startsWith(marker)) throw new Error("Antimatter article is missing the GyanBhoomi HTML marker.");
const html = source.slice(marker.length);
const images = [...html.matchAll(/<img\b[^>]*src="([^"]+)"/gi)].map(m => m[1]);
const unique = [...new Set(images)];
if (images.length !== 27 || unique.length !== 27) throw new Error(`Expected 27 distinct images including cover; found ${images.length} tags and ${unique.length} unique sources.`);
if (/\.svg(?:[?#]|$)/i.test(html)) throw new Error("SVG image source found; this article must use raster images only.");
for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
  if (!/\balt="[^"]{8,}"/i.test(match[0])) throw new Error("Image missing meaningful alt text: " + match[0].slice(0, 160));
}
const cleanText = html.replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&(?:[a-z]+|#\d+);/gi," ").replace(/\s+/g," ").trim();
const wordCount = cleanText.split(/\s+/).length;
if (wordCount < 10000) throw new Error(`Article word-count QA failed: ${wordCount} words.`);
if ((html.match(/<h2 id="chapter-/g)||[]).length < 25) throw new Error("Chapter hierarchy QA failed.");
if ((html.match(/class="gb-antimatter-diagram"/g)||[]).length < 3) throw new Error("Original scientific diagram QA failed.");
if ((html.match(/class="gb-anti-chart"/g)||[]).length < 2) throw new Error("Scientific chart QA failed.");
if (/<svg\b/i.test(html)) throw new Error("Inline SVG markup is not permitted.");
if (!html.includes('class="article-cover"')) throw new Error("Missing cover image.");
await fs.rm(outDir, { recursive: true, force: true });
const imageDir = path.join(outDir, "images");
await fs.mkdir(imageDir, { recursive: true });
const localBySource = new Map();
let completed = 0;
async function fetchImage(url, index) {
  let response;
  for (let attempt=1; attempt<=6; attempt++) {
    try {
      response = await fetch(url, {
        headers: { Accept: "image/avif,image/webp,image/png,image/jpeg,*/*", "User-Agent": "GyanBhoomiAntimatterPreview/1.0 (educational article; contact: editorial@thegyanbhoomi.com)" },
        signal: AbortSignal.timeout(60000)
      });
      if (response.ok) break;
      if (![408,429,500,502,503,504].includes(response.status) || attempt===6) {
        throw new Error(`HTTP ${response.status} while fetching image ${url}`);
      }
      await new Promise(resolve=>setTimeout(resolve,Math.min(30000,attempt*5000)));
    } catch (error) {
      if (attempt===6 || !/fetch failed|timeout|network|HTTP (408|429|500|502|503|504)/i.test(error.message)) throw error;
      await new Promise(resolve=>setTimeout(resolve,Math.min(30000,attempt*5000)));
    }
  }
  const mime=(response.headers.get("content-type")||"").split(";")[0].toLowerCase();
  if (!mime.startsWith("image/")) throw new Error(`Not an image (${mime}) at ${url}`);
  const bytes=Buffer.from(await response.arrayBuffer());
  if (bytes.length < 3000) throw new Error(`Image response too small (${bytes.length} bytes): ${url}`);
  let metadata;
  try {
    metadata=await sharp(bytes,{limitInputPixels:150000000}).metadata();
  } catch (error) {
    throw new Error(`Image decode failed for ${url}: ${error.message}`);
  }
  if (!metadata.width || !metadata.height) throw new Error("Image could not be decoded: "+url);
  let webp;
  try {
    webp=await sharp(bytes,{limitInputPixels:150000000}).rotate().resize({width:1800,height:1400,fit:"inside",withoutEnlargement:true}).webp({quality:84,effort:4}).toBuffer();
  } catch (error) {
    throw new Error(`Image conversion failed for ${url}: ${error.message}`);
  }
  const name=`image-${String(index).padStart(2,"0")}.webp`;
  await fs.writeFile(path.join(imageDir,name),webp);
  localBySource.set(url,`images/${name}`);
  completed++;
  process.stdout.write(`Validated ${completed}/${unique.length}: ${metadata.width}x${metadata.height} ${url}\n`);
}
for (let index=0; index<unique.length; index++) {
  await fetchImage(unique[index],index+1);
  if (index < unique.length-1) await new Promise(resolve=>setTimeout(resolve,1200));
}
let previewBody=html;
for (const [url,local] of localBySource) previewBody=previewBody.split(url).join(local);
const builder=await fs.readFile(builderPath,"utf8");
const templateStart=builder.indexOf("const html = `<!doctype html>");
const styleStart=builder.indexOf("<style>",templateStart);
const styleEnd=builder.indexOf("</style>",styleStart);
if (templateStart<0 || styleStart<0 || styleEnd<0) throw new Error("Could not extract the current GyanBhoomi reader styles.");
const readerCss=builder.slice(styleStart+7,styleEnd);
const preview=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Antimatter: The Opposite of Ordinary Matter | GyanBhoomi Preview</title>
<link rel="stylesheet" href="https://thegyanbhoomi.com/assets/gb-responsive-experience.css?v=1">
<style>${readerCss}
body{padding-bottom:40px}
.preview-banner{max-width:900px;margin:18px auto 0;padding:10px 16px;border:1px solid #e9b85f;border-radius:12px;background:#fff7e5;color:#674b17;font:600 13px/1.5 system-ui}
.gb-article-heading .gb-category{color:#b88a35}
@media(max-width:700px){main.gb-reader-main{padding:12px 8px}.body{font-size:16px}}
</style></head><body>
<header><div class="wrap header-actions"><div class="gb-article-brand"><span class="gb-brand-mark">ज्ञ</span><span>GyanBhoomi · Universal Knowledge Library</span></div><div class="header-nav"><a class="header-icon" href="https://thegyanbhoomi.com/" aria-label="GyanBhoomi home">⌂</a></div></div></header>
<div class="preview-banner">STAGING PREVIEW · ${wordCount.toLocaleString("en-US")} words · ${unique.length} distinct raster images · Not published or indexed</div>
<main class="gb-reader-main"><div class="gb-article-layout"><article>
<div class="gb-article-heading"><div class="gb-category">SCIENCE • PARTICLE PHYSICS • COSMOLOGY · GYANBHOOMI ARTICLE</div><h1>Antimatter: The Opposite of Ordinary Matter</h1><p class="gb-article-subtitle">The Opposite of Ordinary Matter • Antiparticles, Annihilation and the Missing Half of the Universe</p><div class="gb-article-byline">GyanBhoomi Editorial · Research edition · 2 January 2027</div></div>
<div class="body">${previewBody}</div>
</article></div></main><footer>© 2027 GyanBhoomi · Staging preview only</footer></body></html>`;
await fs.writeFile(path.join(outDir,"index.html"),preview,"utf8");
await fs.writeFile(path.join(outDir,"QA-summary.txt"),[
  "Antimatter staging preview QA",
  `Words: ${wordCount}`,
  `Distinct raster image sources: ${unique.length}`,
  `Validated and locally cached images: ${completed}`,
  `Chapters: ${(html.match(/<h2 id="chapter-/g)||[]).length}`,
  "SVG sources: 0",
  "Production deployment: not performed"
].join("\n"),"utf8");
console.log(`Preview generated: ${wordCount} words, ${completed} distinct images.`);
