import fs from "node:fs/promises";
import path from "node:path";
import sanitizeHtml from "sanitize-html";
import sharp from "sharp";

const root = process.cwd();
const files = [
  "01-understanding-the-global-economy.html",
  "02-money-history-evolution-modern-financial-system.html",
  "03-inflation-and-deflation.html",
  "04-stock-markets-global-equity-market.html",
  "05-banking-and-financial-system.html",
  "06-international-trade-and-globalisation.html",
  "07-personal-finance-saving-budgeting-wealth-management.html",
  "08-cryptocurrency-blockchain-digital-finance.html",
  "09-government-finance-taxation-public-debt.html",
  "10-economic-development-poverty-inequality-sustainable-growth.html"
];
const decode = value => value.replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
const fail = message => { throw new Error(message); };

for (const file of files) {
  const fullPath = path.join(root, "drafts/economics-finance-classic", file);
  const raw = await fs.readFile(fullPath, "utf8");
  if (!raw.startsWith("GBHTML1:")) fail(file + ": missing GBHTML1 marker");
  const articleHtml = raw.slice("GBHTML1:".length).replace(
    /<details\b(?=[^>]*\bclass\s*=\s*(["'])[^"']*\barticle-toc\b[^"']*\1)[^>]*>[\s\S]*?<\/details\s*>/gi, ""
  );
  const clean = sanitizeHtml(articleHtml, {
    allowedTags: ["p","h1","h2","h3","h4","h5","h6","ul","ol","li","strong","b","em","i","u","blockquote","br","hr","pre","code","a","table","thead","tbody","tfoot","tr","th","td","div","section","span","sub","sup","figure","figcaption","img","video","source"],
    allowedAttributes: {
      a: ["href","title"],
      img: ["src","alt","title","width","height"],
      video: ["controls","preload","poster","width","height","playsinline"],
      source: ["src","type"],
      "*": ["class"]
    },
    allowedSchemes: ["http","https","mailto","data"],
    allowedSchemesByTag: { img: ["https","data"] },
    allowProtocolRelative: false,
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }) }
  });
  const text = decode(clean.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
  const words = text.split(/\s+/).filter(Boolean).length;
  const ids = [...raw.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
  const anchors = [...raw.matchAll(/href=["']#([^"']+)["']/g)].map(m => m[1]);
  const imgs = [...clean.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
  const srcs = [...clean.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m => m[1]);
  const charts = (raw.match(/id=["']chart-/g) || []).length;
  const duplicateIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  const brokenAnchors = [...new Set(anchors.filter(id => !ids.includes(id)))];
  const missingAlt = imgs.filter(tag => !/\balt=["'][^"']*["']/.test(tag));
  if (words < 10000) fail(file + ": only " + words + " words after sanitization");
  if (imgs.length < 25 || imgs.length > 30) fail(file + ": image count outside 25–30 (" + imgs.length + ")");
  if (new Set(srcs).size !== srcs.length) fail(file + ": duplicate image source");
  if (charts < 2) fail(file + ": fewer than two chart figures");
  if (duplicateIds.length) fail(file + ": duplicate IDs " + duplicateIds.join(", "));
  if (brokenAnchors.length) fail(file + ": broken anchors " + brokenAnchors.join(", "));
  if (missingAlt.length) fail(file + ": image missing alt text");
  let svgCount = 0;
  for (const src of srcs.filter(value => value.startsWith("data:image/svg+xml"))) {
    const comma = src.indexOf(",");
    if (comma < 0) fail(file + ": malformed SVG data URI");
    const header = src.slice(0, comma).toLowerCase();
    const payload = src.slice(comma + 1);
    const bytes = header.includes(";base64")
      ? Buffer.from(payload, "base64")
      : Buffer.from(decodeURIComponent(payload), "utf8");
    const svg = bytes.toString("utf8");
    if (!/<svg\b/i.test(svg)) fail(file + ": invalid embedded SVG");
    const input = Buffer.from(svg);
    const svgMeta = await sharp(input, { density: 144, limitInputPixels: 40000000 }).metadata();
    if (svgMeta.format !== "svg" || !svgMeta.width || !svgMeta.height) fail(file + ": malformed or unreadable embedded SVG");
    // Decode every SVG, then exercise the production WebP conversion path once per article.
    if (svgCount === 0) {
      const webp = await sharp(input, { density: 144, limitInputPixels: 40000000 })
        .webp({ quality: 88, effort: 5 }).toBuffer();
      const webpMeta = await sharp(webp).metadata();
      if (webpMeta.format !== "webp" || !webpMeta.width || !webpMeta.height) fail(file + ": SVG to WebP conversion failed");
    }
    svgCount++;
  }
  let animatedGifCount = 0;
  for (const src of srcs.filter(value => value.startsWith("data:image/gif"))) {
    const comma = src.indexOf(",");
    if (comma < 0) fail(file + ": malformed GIF data URI");
    const header = src.slice(0, comma).toLowerCase();
    const payload = src.slice(comma + 1);
    const bytes = header.includes(";base64")
      ? Buffer.from(payload, "base64")
      : Buffer.from(decodeURIComponent(payload), "utf8");
    const meta = await sharp(bytes, { animated: true }).metadata();
    if (meta.format !== "gif" || (meta.pages || 1) < 2) fail(file + ": embedded GIF is not animated or cannot be decoded");
    animatedGifCount++;
  }
  console.log(JSON.stringify({
    file, words, images: imgs.length, uniqueImageSources: new Set(srcs).size,
    chartFigures: charts, validatedSvgDiagrams: svgCount, rendererConversionSample: true, animatedGifs: animatedGifCount,
    videoResources: (clean.match(/class="video-resource"/g) || []).length,
    duplicateIds: duplicateIds.length, brokenAnchors: brokenAnchors.length,
    missingAlt: missingAlt.length
  }));
}
console.log("PASS: all ten economics drafts passed the GyanBhoomi sanitizer and SVG-to-WebP asset checks.");
