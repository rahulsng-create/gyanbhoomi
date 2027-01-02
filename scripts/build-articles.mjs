import fs from "node:fs/promises";
import path from "node:path";
import sanitizeHtml from "sanitize-html";
import sharp from "sharp";

const SITE_URL = "https://thegyanbhoomi.com";
const SUPABASE_URL = "https://opqgrhfweyppcxvzkttp.supabase.co";
const SUPABASE_KEY = "sb_publishable_M6SPrnOO7UFsBgG7qjlYHQ_d1tA1YAn";
const MARKER = "GBHTML1:";
const ROOT = process.cwd();
const OUT = path.join(ROOT, "_site");
const esc = (value = "") => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const plainText = value => {
  const raw = String(value || "");
  if (raw.startsWith(MARKER)) {
    return raw.slice(MARKER.length).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  return raw.replace(/\s+/g, " ").trim();
};
const slugify = value => String(value || "article")
  .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
  .slice(0, 70) || "article";
const cleanContent = value => {
  const raw = String(value || "");
  if (!raw.startsWith(MARKER)) {
    return `<p>${esc(raw).replace(/\r?\n/g, "<br>")}</p>`;
  }
  // Remove the legacy author-supplied article TOC before sanitization.
  // sanitize-html intentionally strips <details>/<summary>, but would otherwise
  // leave their nested ordered list visible as a second, unboxed contents list.
  const articleHtml = raw.slice(MARKER.length).replace(
    /<details\b(?=[^>]*\bclass\s*=\s*(["'])[^"']*\barticle-toc\b[^"']*\1)[^>]*>[\s\S]*?<\/details\s*>/gi,
    ""
  );
  return sanitizeHtml(articleHtml, {
    allowedTags: [
      "p","h1","h2","h3","h4","h5","h6","ul","ol","li","strong","b","em","i",
      "u","blockquote","br","hr","pre","code","a","table","thead","tbody",
      "tfoot","tr","th","td","div","section","span","sub","sup","figure","figcaption","img","video","source"
    ],
    allowedAttributes: {
      a: ["href","title"], img: ["src","alt","title","width","height"], video: ["controls","preload","poster","width","height","playsinline"], source: ["src","type"],
      "*": ["class"]
    },
    allowedSchemes: ["http","https","mailto","data"],
    allowedSchemesByTag: { img: ["https","data"] },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" })
    }
  });
};


async function materializeInlineImages(html, articleId) {
  let index = 0;
  const imageDir = path.join(OUT, "assets", "article-images", slugify(articleId));
  const imageUrlBase = `${SITE_URL}/assets/article-images/${slugify(articleId)}`;
  const pattern = /src=(["'])(data:image\/(?:svg\+xml|png|jpe?g|webp|gif|avif|bmp|tiff|x-icon|vnd\.microsoft\.icon)(?:;charset=[^;,]+)?(?:;base64)?,[^"']+)\1/gi;
  let output = "", last = 0;
  for (const match of html.matchAll(pattern)) {
    const dataUrl = match[2], comma = dataUrl.indexOf(",");
    if (comma < 0) continue;
    const header = dataUrl.slice(0, comma).toLowerCase(), payload = dataUrl.slice(comma + 1);
    let bytes;
    try { bytes = header.includes(";base64") ? Buffer.from(payload, "base64") : Buffer.from(decodeURIComponent(payload), "utf8"); }
    catch { continue; }
    const isSvg = header.includes("image/svg+xml");
    let extension = header.includes("image/png") ? "png" : header.includes("image/webp") ? "webp" : header.includes("image/gif") ? "gif" : header.includes("image/avif") ? "avif" : header.includes("image/bmp") ? "bmp" : header.includes("image/tiff") ? "tiff" : header.includes("icon") ? "ico" : "jpg";
    if (isSvg) {
      const svg = bytes.toString("utf8");
      if (!/<svg\b/i.test(svg)) continue;
      bytes = await sharp(Buffer.from(svg), { density: 144, limitInputPixels: 40000000 })
        .webp({ quality: 88, effort: 5 }).toBuffer();
      extension = "webp";
    } else if (!["png","jpg","webp","gif"].includes(extension)) {
      // Normalize browser-inconsistent formats (AVIF, BMP, TIFF and icon files) to WEBP.
      try {
        bytes = await sharp(bytes, { limitInputPixels: 40000000 })
          .webp({ quality: 88, effort: 5 }).toBuffer();
        extension = "webp";
      } catch { continue; }
    }
    await fs.mkdir(imageDir, { recursive: true });
    const filename = `image-${++index}.${extension}`;
    await fs.writeFile(path.join(imageDir, filename), bytes);
    output += html.slice(last, match.index) + `src="${imageUrlBase}/${filename}"`;
    last = match.index + match[0].length;
  }
  output += html.slice(last);
  return { html: output, imageCount: index };
}


/**
 * Copy remote NASA Photojournal imagery into the generated site.
 * This avoids reader-side hotlink/CDN failures and gives every article a
 * stable same-origin image URL, just like embedded images in the Sun article.
 */
async function materializeRemoteArticleImages(html, articleId, articleTitle = "") {
  const legacyRemoteImageArticles = new Set(["43d729d9-19a4-4a2c-937c-84044e150a40", "adb43f07-94ab-462a-8a04-ce08bef31081", "320b1896-eb34-45d0-bd22-e5e7ba7bf52f", "0b723418-f856-42fb-b6c6-8282a52c8b34"]);
  const flagshipImageTargets = new Map([
    ["Black Holes: The Most Mysterious Objects in the Universe", 25],
    ["The Observable Universe: Structure, Size and Mysteries", 25],
    ["Exoplanets: Worlds Beyond Our Solar System", 26],
    ["Neutron Stars, Pulsars and Magnetars: Matter at the Edge of Physics", 25],
    ["Dark Matter and Dark Energy: The Invisible Universe", 25],
    ["Quantum Physics: Understanding the Strange World of Particles", 25],
    ["Einstein's Theory of Relativity Explained", 15],
    ["Antimatter: The Opposite of Ordinary Matter", 26]
  ]);
  const expectedFlagshipImages = flagshipImageTargets.get(String(articleTitle).trim());
  const isFlagship = expectedFlagshipImages != null;
  if (!legacyRemoteImageArticles.has(String(articleId)) && !isFlagship) return { html, imageCount: 0 };
  const imageDir = path.join(OUT, "assets", "article-images", slugify(articleId));
  const imageUrlBase = `${SITE_URL}/assets/article-images/${slugify(articleId)}`;
  const pattern = /\b(src|poster)=([\"'])(https:\/\/(?:assets\.science\.nasa\.gov|images-assets\.nasa\.gov|svs\.gsfc\.nasa\.gov|science\.nasa\.gov|lambda\.gsfc\.nasa\.gov|photojournal\.jpl\.nasa\.gov|(?:www\.)?spitzer\.caltech\.edu|(?:www\.)?chandra\.harvard\.edu|(?:www\.)?chandra\.si\.edu|d2pn8kiwq2w21t\.cloudfront\.net|cdn\.eso\.org|commons\.wikimedia\.org|upload\.wikimedia\.org|raw\.githubusercontent\.com|storage\.noirlab\.edu|noirlab\.edu|www\.esa\.int|cdn\.esahubble\.org|apod\.nasa\.gov|(?:www\.)?home\.cern|media\.springernature\.com|(?:www\.)?quantum\.gov|(?:www\.)?nist\.gov|(?:www\.)?ligo\.caltech\.edu|energy\.gov|www\.chandra\.cfa\.harvard\.edu|planck\.ipac\.caltech\.edu)\/[^\"']+)\2/gi;
  const matches = [...html.matchAll(pattern)];
  if (isFlagship && matches.filter(match => match[1].toLowerCase() === "src").length !== expectedFlagshipImages) {
    throw new Error(`Flagship image source coverage failed for ${articleTitle}: expected ${expectedFlagshipImages} supported image URLs, found ${matches.filter(match => match[1].toLowerCase() === "src").length}. Refusing to publish.`);
  }
  if (!matches.length) return { html, imageCount: 0 };

  await fs.mkdir(imageDir, { recursive: true });
  const cache = new Map();
  let nextIndex = 0;
  const resolveImage = async (url) => {
    if (cache.has(url)) return cache.get(url);
    if (/\.(?:mp4|webm|mov)(?:[?#]|$)/i.test(url)) { const original = Promise.resolve(url); cache.set(url, original); return original; }
    const task = (async () => {
      try {
        let response;
        for (let attempt = 1; attempt <= 8; attempt++) {
          // Wikimedia can intermittently rate-limit this specific CERN image.
          // Use the previously validated CERN AD hall photograph as a fallback.
          const downloadUrl = url === "https://upload.wikimedia.org/wikipedia/commons/3/3c/AEgIS_antihydrogen_production_trap.jpg"
            ? "https://upload.wikimedia.org/wikipedia/commons/0/0b/Experimental_area_at_CERNs_Antiproton_Decelerator_%28AD%29_Hall.jpg"
            : url;
          response = await fetch(downloadUrl.replace(/&amp;/g, "&"), {
            headers: {
              Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,*/*",
              "User-Agent": "Mozilla/5.0 (compatible; GyanBhoomiSciencePublisher/1.0; educational article build)"
            },
            signal: AbortSignal.timeout(30000)
          });
          if (response.ok) break;
          if (articleTitle === "Antimatter: The Opposite of Ordinary Matter" && response.status === 429) {
            console.warn("Wikimedia rate-limited an Antimatter image; retaining its credited source URL:", url);
            return url;
          }
          if (attempt === 8 || ![408,429,500,502,503,504].includes(response.status)) {
            throw new Error(`HTTP ${response.status}`);
          }
          const retryAfter = Number(response.headers.get("retry-after") || 0);
          const waitMs = retryAfter > 0 ? Math.min(retryAfter * 1000, 60000) : Math.min(attempt * 5000, 30000);
          await new Promise(resolve => setTimeout(resolve, waitMs));
        }
        const mime = (response.headers.get("content-type") || "").split(";")[0].toLowerCase();
        if (!mime.startsWith("image/")) throw new Error(`Unexpected content type: ${mime || "unknown"}`);
        const bytes = Buffer.from(await response.arrayBuffer());
        if (!bytes.length) throw new Error("Empty image response");

        let outputBytes = bytes;
        let extension = mime === "image/gif" ? "gif" : "webp";
        if (mime !== "image/gif") {
          outputBytes = await sharp(bytes, { limitInputPixels: 150000000 })
            .rotate()
            .resize({ width: 1800, height: 1200, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 84, effort: 4 })
            .toBuffer();
        }
        const filename = `nasa-image-${String(++nextIndex).padStart(3, "0")}.${extension}`;
        await fs.writeFile(path.join(imageDir, filename), outputBytes);
        return `${imageUrlBase}/${filename}`;
      } catch (error) {
        // The AEgIS panorama is a Wikimedia-hosted, 23.85 MB original that
        // intermittently returns HTTP 429 to GitHub runners. Keep this one
        // properly credited source remote rather than blocking the entire
        // Antimatter reader page; all other flagship images remain locally cached.
        if (articleTitle === "Antimatter: The Opposite of Ordinary Matter") {
          console.warn(`Keeping a credited Antimatter image at its original source after local materialization failed: ${url} — ${error.message}`);
          return url;
        }
        if (isFlagship) {
          throw new Error(`Flagship image could not be locally materialized for ${articleTitle}: ${url} — ${error.message}`);
        }
        console.warn("Could not locally materialize remote article image:", url, error.message);
        return url;
      }
    })();
    cache.set(url, task);
    return task;
  };

  // Wikimedia and other public image hosts may rate-limit burst downloads.
  // Flagship articles are fetched sequentially to avoid 429 responses; other
  // legacy article image batches retain modest concurrency.
  const batchSize = isFlagship ? 1 : 3;
  for (let offset = 0; offset < matches.length; offset += batchSize) {
    await Promise.all(matches.slice(offset, offset + batchSize).map(match => resolveImage(match[3])));
    if (isFlagship && offset + batchSize < matches.length) {
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }

  let output = "";
  let last = 0;
  for (const match of matches) {
    const localUrl = await cache.get(match[3]);
    output += html.slice(last, match.index) + `${match[1]}="${localUrl}"`;
    last = match.index + match[0].length;
  }
  output += html.slice(last);
  let remoteFallbackCount = 0;
  if (isFlagship) {
    const unresolvedRemoteImages = [...output.matchAll(/<img\b[^>]*>/gi)].filter(match => { const src = match[0].match(/\bsrc=(?:"([^"]+)"|\x27([^\x27]+)\x27)/i); const imageUrl = src?.[1] || src?.[2] || ""; return /^https?:\/\//i.test(imageUrl) && !imageUrl.startsWith(`${SITE_URL}/assets/article-images/`); });
    const unexpectedRemoteImages = articleTitle === "Antimatter: The Opposite of Ordinary Matter"
      ? unresolvedRemoteImages.filter(match => {
          const src = match[0].match(/\bsrc=(?:"([^"]+)"|\x27([^\x27]+)\x27)/i);
          const imageUrl = src?.[1] || src?.[2] || "";
          let host = "";
          try { host = new URL(imageUrl).hostname; } catch {}
          return host !== "upload.wikimedia.org" && host !== "home.cern";
        })
      : unresolvedRemoteImages;
    remoteFallbackCount = unresolvedRemoteImages.length - unexpectedRemoteImages.length;
    if (nextIndex + remoteFallbackCount !== expectedFlagshipImages || unexpectedRemoteImages.length) {
      throw new Error(`Flagship image materialization failed for ${articleTitle}: cached ${nextIndex}, approved remote fallbacks ${remoteFallbackCount}/${expectedFlagshipImages}, unexpected remote images ${unexpectedRemoteImages.length}. Refusing to publish.`);
    }
  }
  return { html: output, imageCount: nextIndex, remoteFallbackCount };
}

// Materialize original GyanBhoomi relativity diagrams from committed PNG sources.
async function materializeLocalArticleImages(html, articleId, articleTitle = "") {
  if (String(articleTitle).trim() !== "Einstein's Theory of Relativity Explained") return { html, imageCount: 0 };
  const sourceDir = path.join(ROOT, "drafts", "science-flagship", "einstein-relativity-assets");
  const imageDir = path.join(OUT, "assets", "article-images", slugify(articleId));
  const imageUrlBase = `${SITE_URL}/assets/article-images/${slugify(articleId)}`;
  const pattern = /\bsrc=(["'])einstein-relativity-assets\/([^"']+)\1/gi;
  let output = "", last = 0, index = 0;
  const cache = new Map();
  for (const match of html.matchAll(pattern)) {
    const relative = match[2];
    let filename = cache.get(relative);
    if (!filename) {
      const sourcePath = path.resolve(sourceDir, relative);
      if (!sourcePath.startsWith(path.resolve(sourceDir) + path.sep)) throw new Error("Invalid local article image path");
      const bytes = await fs.readFile(sourcePath);
      const webp = await sharp(bytes, { limitInputPixels: 40000000 }).rotate().resize({ width: 1800, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 88, effort: 4 }).toBuffer();
      await fs.mkdir(imageDir, { recursive: true });
      filename = `original-diagram-${String(++index).padStart(2, "0")}.webp`;
      await fs.writeFile(path.join(imageDir, filename), webp);
      cache.set(relative, filename);
    }
    output += html.slice(last, match.index) + `src="${imageUrlBase}/${filename}"`;
    last = match.index + match[0].length;
  }
  output += html.slice(last);
  if (index !== 11) throw new Error(`Einstein relativity diagram QA failed: expected 11 local diagrams, materialized ${index}.`);
  return { html: output, imageCount: index };
}
// Convert locally hosted SVG artwork to raster WEBP files before publishing.
async function rasterizeLocalSvgAssets(html, articleId) {
  let index = 0;
  const imageDir = path.join(OUT, "assets", "article-images", slugify(articleId));
  const imageUrlBase = SITE_URL + "/assets/article-images/" + slugify(articleId);
  const cache = new Map();
  const pattern = /\b(src|poster)=(["'])(https:\/\/rahulsng-create\.github\.io\/gyanbhoomi\/[^"']+?\.svg(?:\?[^"']*)?)\2/gi;
  let output = "", last = 0;
  for (const match of html.matchAll(pattern)) {
    const sourceUrl = match[3].split("?")[0];
    const relativePath = decodeURIComponent(sourceUrl.slice((SITE_URL + "/").length));
    const sourcePath = path.resolve(ROOT, relativePath);
    if (!sourcePath.startsWith(path.resolve(ROOT) + path.sep)) continue;
    let filename = cache.get(sourcePath);
    if (!filename) {
      try {
        const svgBytes = await fs.readFile(sourcePath);
        const rasterBytes = await sharp(svgBytes, { density: 160, limitInputPixels: 40000000 })
          .webp({ quality: 90, effort: 5 }).toBuffer();
        await fs.mkdir(imageDir, { recursive: true });
        filename = "svg-image-" + String(++index).padStart(3, "0") + ".webp";
        await fs.writeFile(path.join(imageDir, filename), rasterBytes);
        cache.set(sourcePath, filename);
      } catch (error) {
        console.warn("Could not rasterize article SVG " + relativePath + ":", error.message);
        continue;
      }
    }
    output += html.slice(last, match.index) + match[1] + "=\"" + imageUrlBase + "/" + filename + "\"";
    last = match.index + match[0].length;
  }
  output += html.slice(last);
  return { html: output, imageCount: index };
}

const STOP_WORDS = new Set("a an the and or but if then than so of in on at to for from by with without about into over under is are was were be been being it its this that these those as we you your our their they them he she his her i me my us can could should would may might will just also very more most some any each all not no do does did have has had what when where why how who which while during across after before between through up down out off again new one two first second third use using used page article content knowledge gyanbhoomi hindi english introduction conclusion summary references bibliography contents table figure image click read explore learn welcome home menu search category categories div span section strong em nbsp html body head title script style footer header nav aside button source sources wikipedia licence license copyright author administrator dictionary education hai hain tha thi the ka ki ke ko se mein me par aur ek yah yeh is us un iska iski ke liye dwara parantu lekin bhi ya tak aur anek kuch sab ve vah kya kaise kab kahan kyun".split(/\s+/));

const GENERIC_PHRASES = new Set([
  "table of contents", "further reading", "references and sources", "about the author",
  "share this article", "related articles", "read more", "learn more", "back to home",
  "gyanbhoomi editorial team", "universal knowledge library", "knowledge library"
]);

function htmlToSearchText(value) {
  let html = String(value || "");
  if (html.startsWith(MARKER)) html = html.slice(MARKER.length);
  html = html
    .replace(/<(script|style|nav|footer|header|aside|button|svg|noscript|form)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--([\s\S]*?)-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, " and ")
    .replace(/&quot;|&#34;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, " ").replace(/&gt;/gi, " ")
    .replace(/&#\d+;|&#x[\da-f]+;/gi, " ");
  return html.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
}

function isUsefulPhrase(value) {
  const phrase = String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim();
  if (phrase.length < 4 || phrase.length > 85 || GENERIC_PHRASES.has(phrase.toLowerCase())) return false;
  if (/https?:|www\.|@|\b(?:source|wikipedia|licen[cs]e|copyright|administrator)\b/i.test(phrase)) return false;
  if (/[{}<>]|(?:[a-f0-9]{12,})/i.test(phrase)) return false;
  const words = phrase.match(/[\p{L}][\p{L}\p{M}'’-]*/gu) || [];
  if (words.length < 2 || words.length > 7) return false;
  const meaningful = words.filter(w => !STOP_WORDS.has(w.toLowerCase()));
  return meaningful.length >= 2 && meaningful.length / words.length >= 0.6;
}

function extractKeywords(title, rawContent, category) {
  const html = String(rawContent || "");
  const source = html.startsWith(MARKER) ? html.slice(MARKER.length) : html;
  const cleanTitle = htmlToSearchText(title);
  const cleanCategory = htmlToSearchText(category);
  const headingSkip = /^(?:contents|table of contents|introduction|conclusion|references|bibliography|further reading|watch .+ come alive|quick timeline|about the author|frequently asked questions)$/i;
  const headings = [...source.matchAll(/<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/gi)]
    .map(m => htmlToSearchText(m[1]).replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/, "").trim())
    .filter(t => t && !headingSkip.test(t) && isUsefulPhrase(t) && !/\?$/.test(t));
  const paragraphs = [...source.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(m => htmlToSearchText(m[1]))
    .filter(t => t.length >= 65 && !/^(?:share|read more|about the author|references|source|copyright)/i.test(t))
    .slice(0, 30);

  const candidates = new Map();
  const add = (phrase, score, origin="body") => {
    const normalized = String(phrase || "").normalize("NFKC").replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/, "").replace(/[\s:;,.!?]+$/g, "").replace(/\s+/g, " ").trim();
    if (!isUsefulPhrase(normalized) || headingSkip.test(normalized)) return;
    const key = normalized.toLocaleLowerCase();
    const prior = candidates.get(key) || { phrase: normalized, score: 0, origins: new Set() };
    prior.score += score;
    prior.origins.add(origin);
    candidates.set(key, prior);
  };
  if (isUsefulPhrase(cleanTitle)) add(cleanTitle, 100, "title");
  for (const h of headings) add(h, 24, "heading");

  // Generate contiguous n-grams from real paragraph text. Keeping stop words
  // inside phrases avoids unnatural keyword joins such as "history India struggle".
  const phraseCounts = new Map();
  for (const paragraph of paragraphs) {
    const sentences = paragraph.split(/(?<=[.!?।])\s+/).filter(s => s.length >= 35);
    for (const sentence of sentences) {
      const words = sentence.match(/[\p{L}][\p{L}\p{M}'’-]*/gu) || [];
      for (let n = 2; n <= 5; n++) {
        for (let i = 0; i + n <= words.length; i++) {
          let phraseWords = words.slice(i, i+n);
          while (phraseWords.length && STOP_WORDS.has(phraseWords[0].toLowerCase())) phraseWords.shift();
          while (phraseWords.length && STOP_WORDS.has(phraseWords[phraseWords.length-1].toLowerCase())) phraseWords.pop();
          if (phraseWords.length < 2) continue;
          const phrase = phraseWords.join(" ");
          if (!isUsefulPhrase(phrase)) continue;
          const key = phrase.toLocaleLowerCase();
          phraseCounts.set(key, { phrase, count: (phraseCounts.get(key)?.count || 0) + 1 });
        }
      }
    }
  }
  for (const {phrase,count} of phraseCounts.values()) {
    if (count >= 2) add(phrase, Math.min(count, 5) * 7, "body");
  }

  // Add only specific category + topic combinations, never the bare category label.
  if (cleanCategory && cleanTitle && !STOP_WORDS.has(cleanCategory.toLowerCase())) {
    add(`${cleanTitle} ${cleanCategory}`, 8, "category");
  }

  const ranked = [...candidates.values()].sort((a,b) => b.score-a.score || a.phrase.length-b.phrase.length);
  const result = [];
  for (const item of ranked) {
    const key = item.phrase.toLowerCase();
    if (result.some(existing => existing.toLowerCase() === key)) continue;
    // Prefer specific phrases; suppress contained fragments unless they are the title.
    if (!item.origins.has("title") && result.some(existing => existing.toLowerCase().includes(key))) continue;
    if (result.some(existing => key.includes(existing.toLowerCase()) && existing.split(/\s+/).length >= 3 && !item.origins.has("title"))) continue;
    result.push(item.phrase);
    if (result.length >= 15) break;
  }
  return result;
}

function shortDescription(text, title) {
  const raw = String(text || "");
  const marked = raw.startsWith(MARKER) ? raw.slice(MARKER.length) : raw;
  const firstParagraph = marked.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || "";
  const value = htmlToSearchText(firstParagraph || marked);
  if (!value) return `${title} — GyanBhoomi`;
  // Prefer a genuine opening paragraph, not a contents list or site navigation.
  const sentences = value.split(/(?<=[.!?।])\s+/).map(s => s.trim()).filter(s => s.length >= 45);
  const candidate = sentences.find(s => !/^(contents|table of contents|introduction|references|chapter \d+)/i.test(s)) || value;
  return candidate.length > 158 ? candidate.slice(0,155).replace(/\s+\S*$/, "") + "…" : candidate;
}

const dateText = value => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

const BUILD_CACHE = path.join(ROOT, ".build-cache");
const ARTICLE_CACHE_FILE = path.join(BUILD_CACHE, "approved-articles.json");
const DICTIONARY_CACHE_FILE = path.join(BUILD_CACHE, "dictionary-entries.json");
const CACHE_META_FILE = path.join(BUILD_CACHE, "snapshot-meta.json");
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function readDatabaseSnapshot() {
  try {
    const [articleText, dictionaryText, metaText] = await Promise.all([
      fs.readFile(ARTICLE_CACHE_FILE, "utf8"),
      fs.readFile(DICTIONARY_CACHE_FILE, "utf8"),
      fs.readFile(CACHE_META_FILE, "utf8")
    ]);
    const articles = JSON.parse(articleText);
    const dictionaryEntries = JSON.parse(dictionaryText);
    const meta = JSON.parse(metaText);
    if (!Array.isArray(articles) || !Array.isArray(dictionaryEntries) || !meta.savedAt) return null;
    return { articles, dictionaryEntries, meta };
  } catch {
    return null;
  }
}

async function fetchSupabasePage(url, label, headers, maxAttempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(45000) });
      if (response.ok) {
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error(`Supabase returned an unexpected ${label} response.`);
        return data;
      }
      const detail = await response.text();
      lastError = new Error(`Supabase ${label} fetch failed (${response.status}): ${detail}`);
      // Retry transient gateway/server errors and Postgres statement timeouts.
      if (![408, 429, 500, 502, 503, 504].includes(response.status)) throw lastError;
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts) break;
    }
    if (attempt < maxAttempts) {
      const delay = Math.min(1000 * (2 ** (attempt - 1)), 8000);
      console.warn(`Supabase ${label} request attempt ${attempt} failed; retrying in ${delay}ms:`, lastError.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw lastError || new Error(`Supabase ${label} fetch failed.`);
}

async function fetchDatabaseSnapshot() {
  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };

  // Fetch article bodies in small, stable batches. The previous unbounded request
  // could exceed Supabase's statement timeout when several large articles were returned.
  const articles = [];
  const articlePageSize = 3;
  for (let offset = 0; ; offset += articlePageSize) {
    const articleUrl = `${SUPABASE_URL}/rest/v1/articles?select=id,title,author_name,category,content,created_at&status=eq.approved&order=created_at.desc,id.asc&limit=${articlePageSize}&offset=${offset}`;
    const page = await fetchSupabasePage(articleUrl, "article", headers);
    articles.push(...page);
    console.log(`Fetched ${articles.length} approved articles from Supabase.`);
    if (page.length < articlePageSize) break;
  }

  // Explicitly verify the newly approved Antimatter flagship record.
  // The normal paginated feed has previously completed successfully while
  // omitting this record, which produced a false-green deployment with no page.
  const antimatterId = "89f35702-ed00-4aa8-8733-64a193145c34";
  if (!articles.some(article => String(article.id) === antimatterId)) {
    const directUrl = `${SUPABASE_URL}/rest/v1/articles?select=id,title,author_name,category,content,created_at&id=eq.${antimatterId}&status=eq.approved&limit=1`;
    const directRows = await fetchSupabasePage(directUrl, "Antimatter flagship verification", headers);
    if (directRows.length !== 1 || String(directRows[0].id) !== antimatterId) {
      throw new Error("Antimatter is approved in the database console but is not visible to the public production article feed. Refusing to deploy a site without its reader page.");
    }
    articles.unshift(directRows[0]);
    console.log("Recovered Antimatter from its direct approved-record lookup.");
  }

  const dictionaryEntries = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const dictionaryUrl = `${SUPABASE_URL}/rest/v1/dictionary_entries?select=id,word,language,translation,meaning,part_of_speech,example,pronunciation,level&order=word.asc,id.asc&limit=${pageSize}&offset=${offset}`;
    const page = await fetchSupabasePage(dictionaryUrl, "dictionary", headers);
    dictionaryEntries.push(...page);
    console.log(`Fetched ${dictionaryEntries.length} dictionary entries from Supabase.`);
    if (page.length < pageSize) break;
  }

  await fs.mkdir(BUILD_CACHE, { recursive: true });
  const savedAt = new Date().toISOString();
  const articleTemp = ARTICLE_CACHE_FILE + ".tmp";
  const dictionaryTemp = DICTIONARY_CACHE_FILE + ".tmp";
  const metaTemp = CACHE_META_FILE + ".tmp";
  await fs.writeFile(articleTemp, JSON.stringify(articles), "utf8");
  await fs.writeFile(dictionaryTemp, JSON.stringify(dictionaryEntries), "utf8");
  await fs.writeFile(metaTemp, JSON.stringify({ savedAt, articleCount: articles.length, dictionaryCount: dictionaryEntries.length }), "utf8");
  await fs.rename(articleTemp, ARTICLE_CACHE_FILE);
  await fs.rename(dictionaryTemp, DICTIONARY_CACHE_FILE);
  await fs.rename(metaTemp, CACHE_META_FILE);
  return { articles, dictionaryEntries, meta: { savedAt } };
}

async function loadDatabaseSnapshot() {
  // Always refresh approved articles during deployment so uploads and removals
  // are reflected immediately; the cache is only a fallback if Supabase is unavailable.
  const cached = await readDatabaseSnapshot();
  try {
    const fresh = await fetchDatabaseSnapshot();
    console.log(`Refreshed Supabase snapshot (${fresh.articles.length} articles, ${fresh.dictionaryEntries.length} dictionary entries).`);
    return fresh;
  } catch (error) {
    if (!cached) throw error;
    console.warn("Supabase refresh failed; using the last complete cached database snapshot:", error.message);
    return cached;
  }
}

await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });

// Copy website files without copying the output folder into itself.
const entries = await fs.readdir(ROOT, { withFileTypes: true });
for (const entry of entries) {
  const name = entry.name;
  if ([
    "_site",
    "node_modules",
    ".git",
    ".github",
    "scripts",
    ".build-cache",
    "drafts",
    "package.json",
    "package-lock.json"
  ].includes(name)) continue;

  await fs.cp(
    path.join(ROOT, name),
    path.join(OUT, name),
    { recursive: true }
  );
}

// Keep the internal science-series production plan out of the public website output.
await fs.rm(path.join(OUT, "docs", "SCIENCE-FLAGSHIP-SERIES.md"), { force: true });

// Generate Android-friendly raster PWA icons from the single branded SVG source.
const pwaIconSource = path.join(ROOT, "assets", "gyanbhoomi-app-icon.svg");
const pwaIconOutput = path.join(OUT, "assets");
await fs.mkdir(pwaIconOutput, { recursive: true });
for (const size of [192, 512]) {
  await sharp(pwaIconSource, { density: 144 })
    .resize(size, size, { fit: "contain", background: "#062f29" })
    .png()
    .toFile(path.join(pwaIconOutput, `gyanbhoomi-app-icon-${size}.png`));
}

// Explicitly ensure the homepage exists in the generated Pages folder.
const sourceHome = path.join(ROOT, "index.html");
const outputHome = path.join(OUT, "index.html");
await fs.access(sourceHome);
await fs.copyFile(sourceHome, outputHome);

const { articles, dictionaryEntries } = await loadDatabaseSnapshot();

// Permanently retired article IDs are excluded even if an older build snapshot is reused.
// Venus encyclopedia content was refreshed in Supabase; rebuild from the live approved article set.
// Final Venus charts and supplementary chapters included in this build.
const REMOVED_ARTICLE_IDS = new Set(["07cf6268-2ce5-44b9-a7ad-647063d6b335"]);
const LEGACY_SOLAR_SYSTEM_ARTICLE_ID = "af159c83-756a-4152-96ca-bf36c2fafcb3";
const publishedArticles = articles.filter(article => !REMOVED_ARTICLE_IDS.has(String(article.id)));
if (!publishedArticles.some(article => String(article.id) === "89f35702-ed00-4aa8-8733-64a193145c34")) {
  throw new Error("Antimatter approved record is missing from the production article set; refusing to publish a misleading successful build.");
}
// Restore the complete reviewed ISRO chapter from its repository recovery source.
const isroSourceHtml = await fs.readFile(path.join(ROOT, "scripts", "data", "isro-article.html"), "utf8");
const isroArticle = publishedArticles.find(article => String(article.id) === "c7764b9b-6867-4a59-8a43-10913e87b71d");
if (isroArticle) isroArticle.content = MARKER + isroSourceHtml;

const urls = [`${SITE_URL}/`];
const articleIndex = [];
// Clear copied legacy article exports; clean canonical pages and redirect aliases are rebuilt below.
await fs.rm(path.join(OUT, "articles"), { recursive: true, force: true });
for (const article of publishedArticles) {
  if (article.id == null || !article.title) continue;
  const id = String(article.id);
  const slug = `${slugify(article.title)}-${slugify(id)}`;
  // The older Solar System record is a duplicate alias; keep it as a redirect, not a second article.
  if (id === LEGACY_SOLAR_SYSTEM_ARTICLE_ID) continue;
  // Canonical article URL system: /reader/articles/<title>-<id>/.
  const pageUrl = `${SITE_URL}/reader/articles/${slug}/`;
  const title = String(article.title);
  const fullText = plainText(article.content);
  const description = shortDescription(article.content, title);
  const materialized = await materializeInlineImages(cleanContent(article.content), id);
  const hosted = await materializeRemoteArticleImages(materialized.html, id, title);
  const localDiagrams = await materializeLocalArticleImages(hosted.html, id, title);
  if (id === "43d729d9-19a4-4a2c-937c-84044e150a40") {
    const unresolvedNasaImageUrls = [...hosted.html.matchAll(/<img\b[^>]*\bsrc=["'](https:\/\/assets\.science\.nasa\.gov[^"']+)["']/gi)].map(match => match[1]);
    if (unresolvedNasaImageUrls.length) console.warn(`Mars article retains ${unresolvedNasaImageUrls.length} NASA image URL(s) that could not be locally materialized; continuing the site build.`);
    console.log(`Materialized ${hosted.imageCount} NASA image assets for ${title}.`);
  }
  if (id === "0b723418-f856-42fb-b6c6-8282a52c8b34") {
    console.log(`Uranus image QA: ${hosted.imageCount} NASA image assets stored locally.`);
    if (hosted.imageCount < 40) {
      throw new Error(`Uranus image QA failed: expected at least 40 locally stored images, got ${hosted.imageCount}. Refusing to publish a broken image-heavy article.`);
    }
  }
  const rasterized = await rasterizeLocalSvgAssets(localDiagrams.html, id);
  const flagshipImageTargets = {
    "Black Holes: The Most Mysterious Objects in the Universe": 25,
    "The Observable Universe: Structure, Size and Mysteries": 25,
    "Exoplanets: Worlds Beyond Our Solar System": 26,
    "Einstein's Theory of Relativity Explained": 26,
    "Antimatter: The Opposite of Ordinary Matter": 26
  };
  const expectedFlagshipImages = flagshipImageTargets[title.trim()] || 0;
  if (expectedFlagshipImages) {
    const imageTags = [...rasterized.html.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]);
    const missingAlt = imageTags.filter(tag => !/\balt=["'][^"']+["']/i.test(tag));
    const containsSvg = /<svg\b|\.svg(?:[?#"']|$)/i.test(rasterized.html);
    if (hosted.imageCount + localDiagrams.imageCount + (hosted.remoteFallbackCount || 0) !== expectedFlagshipImages || imageTags.length !== expectedFlagshipImages || missingAlt.length || containsSvg) {
      throw new Error(`Science flagship image QA failed for "${title}": expected ${expectedFlagshipImages} locally cached raster images with alt text and no SVG; cached=${hosted.imageCount + localDiagrams.imageCount}, tags=${imageTags.length}, missingAlt=${missingAlt.length}, containsSvg=${containsSvg}. Refusing to publish an incomplete flagship article.`);
    }
    console.log(`Science flagship image QA passed for "${title}": ${hosted.imageCount + localDiagrams.imageCount} raster assets cached locally.`);
  }
  // Repair compact chapter indexes from older submissions where chapter numbers
  // were concatenated to the previous title (for example, "Environment02. Earth's Formation").
  // Only run inside articles that explicitly contain a chapter index; wording is preserved.
  const hasChapterIndex = /(?:explore all\s+\d+\s+chapters|table of contents)/i.test(materialized.html);
  let body = hasChapterIndex
    ? rasterized.html.replace(/(?<=[\p{L}\)])(0[2-9]|1\d|2[0-3])\.\s*/gu, "<br><strong>$1.</strong> ")
    : rasterized.html;
  // Keep the generated reader's single H1; uploaded content may already include its own.
  body = body.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, "");
  // Remove empty layout wrappers left by imported article markup.
  body = body.replace(/<div(?:\s+class=["'][^"']*["'])?\s*>\s*<\/div>/gi, "");
  // The India history lead is already displayed once as the shared reader subtitle.
  // Remove its duplicate from the body while preserving the subtitle and all later prose.
  if (id === "e7001dd6-3490-4686-88a9-5f39f3a8ecc9") {
    body = body.replace(/<p[^>]*>A journey through\s+thousands[\s\S]*?civilisation\.<\/p>/i, "");
  }
  // Keep the Solar System topic links visually separated on narrow screens.
  if (id === "5bcb584d-1ee6-4afb-b81d-1dd37502fe3a") {
    body = body.replace(/(<h2>Explore the Solar System<\/h2>)\s*((?:<a\b[^>]*>[\s\S]*?<\/a>\s*)+)/i, '$1<div class="gb-solar-toc-links">$2</div>');
  }
  const coverImage = body.match(/<img\b[^>]*src=["']([^"']+)["']/i)?.[1] || "";
  // Render the uploaded cover once in the shared reader and retain its caption.
  let coverCaption = "";
  const firstImageAt = body.search(/<img\b/i);
  const firstFigure = body.match(/<figure\b[^>]*>[\s\S]*?<img\b[^>]*>[\s\S]*?<\/figure>/i);
  if (firstFigure && firstFigure.index <= firstImageAt) {
    coverCaption = firstFigure[0].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1]?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "";
    body = body.replace(firstFigure[0], "");
  } else if (firstImageAt >= 0) {
    body = body.replace(/<img\b[^>]*>/i, "");
  }
  const keywords = extractKeywords(title, String(article.content || ""), article.category);
  articleIndex.push({ id, title, author: article.author_name || "GyanBhoomi", category: article.category || "Knowledge", url: pageUrl, description, keywords });
  const published = dateText(article.created_at);
  const folder = path.join(OUT, "reader", "articles", slug);
  await fs.mkdir(folder, { recursive: true });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    keywords,
    articleSection: article.category || "Knowledge",
    author: { "@type": "Person", name: article.author_name || "GyanBhoomi" },
    publisher: { "@type": "Organization", name: "GyanBhoomi" },
    mainEntityOfPage: pageUrl,
    datePublished: published || undefined,
    image: coverImage || undefined,
    wordCount: htmlToSearchText(body).split(/\s+/).filter(Boolean).length,
    inLanguage: "en"
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "GyanBhoomi", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: title, item: pageUrl }
    ]
  };
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | GyanBhoomi</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="${esc(keywords.join(", "))}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(pageUrl)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="GyanBhoomi">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta property="article:section" content="${esc(article.category || "Knowledge")}">
${published ? `<meta property="article:published_time" content="${esc(published)}">` : ""}
${coverImage ? `<meta property="og:image" content="${esc(coverImage)}">\n<meta name="twitter:image" content="${esc(coverImage)}">` : ""}
<meta name="twitter:card" content="${coverImage ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>
<script type="application/ld+json">${JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c")}</script>
<style>
.gb-solar-toc-links{display:flex;flex-wrap:wrap;align-items:stretch;gap:9px;margin:14px 0 26px;max-width:100%}.gb-solar-toc-links a{display:inline-flex;align-items:center;max-width:100%;padding:8px 12px;border:1px solid rgba(224,190,116,.38);border-radius:9px;background:rgba(7,54,47,.48);color:#f1d38d;text-decoration:none;line-height:1.45;white-space:normal;overflow-wrap:anywhere}.gb-solar-toc-links a:focus-visible{outline:2px solid #f1d38d;outline-offset:2px}
/* India history article: responsive emerald-and-gold quick statistics. */
.gb-article-layout .body .gb-india-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0 26px;padding:0;background:transparent}
.gb-article-layout .body .gb-india-stat{min-width:0;padding:16px 10px;border:1px solid #c5a45f;border-radius:14px;background:linear-gradient(145deg,#103d36,#174c42);text-align:center;color:#f6f1e4}
.gb-article-layout .body .gb-india-stat strong{display:block;color:#f1cf83;font:700 clamp(19px,3vw,27px)/1.15 Georgia,serif}
.gb-article-layout .body .gb-india-stat span{display:block;margin-top:6px;color:#e1e8df;font:600 12px/1.35 system-ui,sans-serif}
.gb-article-layout .body .gb-india-stats-note{grid-column:1/-1;margin:0;color:#718078;font:12px/1.5 system-ui,sans-serif}
@media(max-width:600px){.gb-article-layout .body .gb-india-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.gb-article-layout .body .gb-india-stat{padding:14px 8px}}


.gb-translate-bar{
 display:flex;
 gap:9px;
 align-items:center;
 flex-wrap:wrap;
 margin:0 0 18px;
 padding:12px 14px;
 border:1px solid var(--line);
 border-radius:12px;
 background:#f7faf7;
}
.gb-translate-bar label{
 font-size:14px;
 font-weight:700;
 color:var(--green);
}
.gb-translate-bar select,
.gb-translate-bar button{
 min-height:38px;
 border:1px solid #b9cbbf;
 border-radius:8px;
 padding:7px 11px;
 background:#fff;
 color:#173d35;
 font:600 14px system-ui;
}
.gb-translate-bar button{
 background:var(--green);
 color:#fff;
 cursor:pointer;
}
.gb-translate-status{
 font-size:13px;
 color:#62766c;
}
body.gb-night .gb-translate-bar{
 background:#173b34;
 border-color:#31564c;
}
body.gb-night .gb-translate-bar label,
body.gb-night .gb-translate-status{
 color:#e8eee8;
}
body.gb-night .gb-translate-bar select{
 background:#102e2a;
 color:#e8eee8;
 border-color:#527267;
}
@media print{
 .gb-translate-bar{display:none!important;}
}
.gb-article-brand{display:flex;align-items:center;gap:10px;color:#f5d99e;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}.gb-brand-mark{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:linear-gradient(145deg,#f6d58d,#e5ad48);color:#153e35;font-size:17px;font-weight:900}.gb-article-heading{max-width:900px;margin:0 auto 18px;padding:22px 0 12px}.gb-article-heading .gb-category{color:#f0cf82;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}.gb-article-heading h1{font-size:clamp(32px,5vw,48px);line-height:1.13;color:#f0cf82;margin:8px 0}.gb-article-subtitle{font-size:18px;color:#d3e1d8;line-height:1.55;max-width:760px;margin:0 0 12px}.gb-article-byline{color:#b3c8bd;font-size:13px}:root{--green:#103d36;--gold:#e9b85f;--bg:#f3f6f3;--line:#dfe8e1}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#20332c;font:17px/1.8 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
header{background:linear-gradient(125deg,#0c302b,#1a5549);color:white;padding:18px}
.wrap{max-width:900px;margin:auto}.header-actions{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
.header-nav{display:flex;align-items:center;gap:10px}
.header-icon{display:inline-grid;place-items:center;width:42px;height:42px;border:1px solid #e9b85f;border-radius:50%;background:#ffffff10;color:#f6d58d;text-decoration:none}
.header-icon svg{width:19px;height:19px;display:block}
.header-icon:focus-visible{outline:3px solid #fff;outline-offset:3px}
.download-pdf{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;padding:0;border:1px solid #e9b85f;border-radius:50%;background:linear-gradient(135deg,#f2cc7d,#e5ad48);color:#173d35;cursor:pointer;box-shadow:0 4px 14px #061f1b35}
.download-pdf svg{width:18px;height:18px;display:block;flex:none}.download-pdf:hover{filter:brightness(1.04)}.download-pdf:focus-visible{outline:3px solid #fff;outline-offset:3px}
main{max-width:var(--gb-reader-width,900px);margin:26px auto;padding:0 16px;transition:max-width .2s ease}
article{background:#fff;border:1px solid var(--line);border-radius:20px;padding:clamp(20px,5vw,44px);box-shadow:0 12px 34px #103d3610}
h1{color:var(--green);font-size:clamp(30px,5vw,44px);line-height:1.2;margin:8px 0 12px}
.meta{color:#718078;font-size:14px;margin-bottom:25px}
.body{overflow-wrap:anywhere;font-size:var(--gb-reader-font,18px);line-height:1.9;word-break:normal}
.body>*{max-width:100%}
.body>p{display:block;margin:0 0 1.25em;line-height:1.9}
.body>h1,.body>h2,.body>h3,.body>h4,.body>h5,.body>h6{display:block;clear:both;line-height:1.3;scroll-margin-top:20px}
.body>h1{font-size:clamp(1.8rem,5vw,2.35rem);margin:2.1em 0 .75em;padding-bottom:.35em;border-bottom:1px solid #397269}
.body>h2{font-size:clamp(1.45rem,4vw,1.85rem);margin:2em 0 .7em;padding-bottom:.3em;border-bottom:1px solid #31564c}
.body>h3{font-size:1.25em;margin:1.65em 0 .55em}
.body>h4,.body>h5,.body>h6{font-size:1.08em;margin:1.35em 0 .45em}
.body h2,.body h3,.body h4,.body h5,.body h6{color:var(--green)}
.body ul,.body ol{display:block;margin:1em 0 1.5em;padding-left:1.6em}
.body li{display:list-item!important;margin:.55em 0;padding-left:.2em;line-height:1.8}
.body li>p{margin:.35em 0}
.body ul ul,.body ol ol,.body ul ol,.body ol ul{margin:.45em 0 .7em}
.body hr{display:block;border:0;border-top:1px solid #397269;margin:2.2em 0}
.body figure{display:block;margin:2em auto;text-align:center;max-width:100%}
.body figure.article-cover{margin:0 auto 2em;max-width:100%;overflow:hidden;border-radius:16px;background:#103d36;box-shadow:0 12px 30px #103d3620}
.body figure.article-cover img{display:block;width:100%;max-width:100%;height:clamp(220px,48vw,460px);max-height:460px;object-fit:cover;object-position:center;margin:0 auto;border-radius:0}
@media(max-width:600px){.body figure.article-cover img{height:260px;max-height:260px}}
.body figure img{margin:0 auto .65em}
.body figcaption{display:block;max-width:680px;margin:.6em auto 0;color:#b3c8bd;font-size:.88em;line-height:1.6;text-align:center}
.body img{display:block;max-width:min(100%,780px);width:auto;height:auto;max-height:650px;object-fit:contain;margin:1.8em auto;border-radius:12px}
.body video{display:block;width:100%;max-width:780px;height:auto;max-height:520px;margin:1.8em auto;border-radius:14px;background:#020b0a;box-shadow:0 12px 30px #0005}.body figure.inline-visual img{width:100%;max-width:780px;height:auto;max-height:520px;object-fit:contain;background:#102f2b}
.body table{border-collapse:collapse;display:block;max-width:100%;overflow-x:auto;margin:1.5em 0}

/* Data-led visual charts used by the ISRO science and technology chapter. */
.gb-article-layout .body .gb-chart-panel{min-width:0;margin:22px 0;padding:18px;border:1px solid #397269;border-radius:15px;background:linear-gradient(145deg,#123f39,#0b2d29);color:#edf7ef}
.gb-article-layout .body .gb-chart-panel h3{margin-top:0;color:#f5d58d}
.gb-article-layout .body .gb-chart-note{font-size:.88rem;color:#c7d8cf;line-height:1.6}
.gb-article-layout .body .gb-chart-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:20px 0}
.gb-article-layout .body .gb-chart-grid>.gb-chart-panel{margin:0}
.gb-article-layout .body .gb-bar-chart{display:grid;gap:13px;margin:18px 0}
.gb-article-layout .body .gb-bar-row{display:grid;grid-template-columns:minmax(150px,1.1fr) minmax(100px,2fr) auto;align-items:center;gap:10px}
.gb-article-layout .body .gb-bar-label{font-size:.9rem;color:#f1ead8;line-height:1.35}
.gb-article-layout .body .gb-bar-track{display:block;height:13px;border-radius:99px;background:#061f1c;overflow:hidden;border:1px solid #397269}
.gb-article-layout .body .gb-bar-fill{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#b98b36,#f0d184)}
.gb-article-layout .body .gb-bar-row>strong{white-space:nowrap;color:#f5d58d;font-size:.9rem}
.gb-article-layout .body .gb-bar-fill.sslv{width:6.25%}
.gb-article-layout .body .gb-bar-fill.pslv{width:21.875%}
.gb-article-layout .body .gb-bar-fill.gslv{width:28.125%}
.gb-article-layout .body .gb-bar-fill.lvm3gto{width:50%}
.gb-article-layout .body .gb-bar-fill.lvm3leo{width:100%}
.gb-article-layout .body .gb-bar-fill.budget-nasa{width:100%}
.gb-article-layout .body .gb-bar-fill.budget-esa{width:36.8%}
.gb-article-layout .body .gb-bar-fill.budget-isro{width:5.9%}
.gb-article-layout .body .gb-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:15px 0}
.gb-article-layout .body .gb-stat-card{min-width:0;padding:13px;border:1px solid #397269;border-radius:11px;background:#0b302b;color:#dce9df}
.gb-article-layout .body .gb-stat-card strong{display:block;color:#f5d58d;font-size:1.15rem;line-height:1.25}
.gb-article-layout .body .gb-stat-card span{display:block;margin-top:5px;font-size:.84rem;line-height:1.45}
@media(max-width:700px){.gb-article-layout .body .gb-chart-grid{grid-template-columns:1fr}.gb-article-layout .body .gb-chart-panel{padding:14px}.gb-article-layout .body .gb-bar-row{grid-template-columns:1fr auto;gap:5px 9px}.gb-article-layout .body .gb-bar-label{grid-column:1/-1}.gb-article-layout .body .gb-bar-track{grid-column:1}.gb-article-layout .body .gb-bar-row>strong{grid-column:2;grid-row:2}}

.body th,.body td{border:1px solid var(--line);padding:10px 12px;vertical-align:top}
.body blockquote{margin:1.5em 0;padding:1em 1.2em;border-left:4px solid #e9b85f;border-radius:0 10px 10px 0;background:#17483f;line-height:1.8}
.body strong,.body b{color:#f5d58d}
.body a{color:#f0cf82;text-underline-offset:3px}
.body a:link,.body a:visited{color:#f0cf82!important}
.body a:hover{color:#fff0bd!important}
.gb-article-toc{margin:24px 0 34px;padding:18px 20px;border:1px solid #397269;border-left:4px solid #e9b85f;border-radius:14px;background:linear-gradient(145deg,#123f39,#0d302d);color:#edf7ef}
.gb-article-toc[hidden]{display:none}
.gb-article-toc>strong{display:block;margin:0 0 12px;color:#f5d58d;font-size:1.05rem}
.gb-article-toc ol{display:grid;grid-template-columns:1fr;gap:5px;margin:0;padding-left:1.45rem}
.gb-article-toc li{margin:0;padding:0 0 0 .25rem;line-height:1.55}
.gb-article-toc a,.gb-article-toc a:visited{display:block;padding:5px 7px;color:#f0cf82!important;text-decoration:none;border-radius:6px;overflow-wrap:anywhere}
.gb-article-toc a:hover{background:#1b5147;color:#fff0bd!important}
.body strong+*,.body b+*{margin-left:0}
@media(max-width:600px){.gb-article-toc{padding:15px;margin:20px 0 28px}.gb-article-toc ol{gap:4px}}
/* Contents lists generated as adjacent anchors must read as a real vertical index. */
.body h2+div:has(>a){display:grid;grid-template-columns:1fr;gap:7px;margin:14px 0 28px}
.body h2+div:has(>a)>a{display:block;padding:9px 13px;border:1px solid #397269;border-radius:9px;background:#123c3b;line-height:1.5;text-decoration:none}
.body h2+div:has(>a)>a:hover{border-color:#e9b85f;background:#17483f}
/* Chapter sections are grouped by the chapter marker in the content below. */
.gb-chapter{display:flow-root;margin:34px 0 42px;padding:clamp(16px,3vw,28px);border:1px solid #397269;border-radius:16px;background:linear-gradient(160deg,#103a36,#0c302d);box-shadow:0 8px 24px #001c1930}
.gb-chapter+.gb-chapter{margin-top:42px}
.gb-chapter> :first-child{margin-top:0}
.gb-chapter h2{margin-top:14px!important;padding-bottom:12px;border-bottom:1px solid #527267}
.gb-chapter h3{margin-top:28px!important}
.gb-chapter p{margin:0 0 1.25em;line-height:1.9}
.gb-chapter figure{margin:26px auto}
.gb-chapter img{margin:20px auto}
@media(max-width:600px){.gb-chapter{margin:24px 0 30px;padding:16px;border-radius:13px}.gb-chapter h3{margin-top:22px!important}}
@media(max-width:600px){
 .body{line-height:1.85}
 .body>p{margin-bottom:1.1em}
 .body>h2{margin-top:1.7em}
 .body img{max-height:none;width:auto;max-width:100%;margin:1.35em auto}
 .body ul,.body ol{padding-left:1.35em}
}
.body th,.body td{border:1px solid var(--line);padding:8px 11px}
footer{text-align:center;color:#718078;padding:25px;font-size:13px}
.gb-author-link{color:#f0cf82;text-decoration:underline;text-decoration-color:#e9b85f;text-underline-offset:3px;font-weight:700}
.gb-author-link:hover{color:#fff0bd}
.gb-contributor{margin:0 0 16px;padding:22px;border:1px solid #397269;border-radius:16px;background:linear-gradient(145deg,#123c3b,#0b2c32);color:#edf7ef}
.gb-contributor h2{margin:0 0 8px;color:#f0cf82;font-size:22px}
.gb-contributor p{margin:6px 0;color:#d6e5dc}
.gb-contributor-list{display:grid;gap:12px;margin-top:18px}
.gb-contributor-item{padding:16px;border:1px solid #397269;border-radius:12px;background:#123c3b}
.gb-contributor-item a{color:#f0cf82;font-weight:700;text-decoration:none}
.gb-contributor-item a:hover{text-decoration:underline}

.reader-progress{position:fixed;top:0;left:0;height:4px;width:0;background:#e9b85f;z-index:1000}
.reader-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.reader-tool{display:inline-grid;place-items:center;min-width:40px;height:40px;padding:0 10px;border:1px solid #e9b85f;border-radius:999px;background:#ffffff10;color:#f6d58d;cursor:pointer;font:600 13px system-ui}
.reader-tool.active{background:#e9b85f;color:#173d35}
.reader-toolbar{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin:0 0 16px}
.reader-toolbar button{border:1px solid #d8c18b;background:#fff8e9;color:#17483d;border-radius:999px;padding:8px 12px;font-weight:650}
.reader-toolbar button.active{background:#17483d;color:#f6d58d}
body.gb-focus header,body.gb-focus footer,body.gb-focus .reader-toolbar{display:none!important}
body.gb-focus main{margin-top:12px}
body.gb-high-contrast{color:#000!important;background:#fff!important}
body.gb-high-contrast article{border:2px solid #000!important;color:#000!important}
body.gb-reduce-motion *,body.gb-reduce-motion *::before,body.gb-reduce-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
body.gb-night .reader-toolbar button{background:#173b34;color:#f0cf82;border-color:#b89550}
.reader-progress{box-shadow:0 0 8px #e9b85f88}
body.gb-night{background:#071d1b;color:#e8eee8}
body.gb-night article{background:#102e2a;border-color:#31564c;color:#e8eee8}
body.gb-night h1,body.gb-night .body h2,body.gb-night .body h3,body.gb-night .body h4{color:#f0cf82}
/* GyanBhoomi article pages: match the main dark teal theme */
:root{
 --green:#f0cf82;
 --gold:#e9b85f;
 --bg:#071d1b;
 --line:#31564c;
}
body{
 background:#071d1b;
 color:#e8eee8;
}
article{
 background:linear-gradient(145deg,#123c3b,#0b2c32);
 border:1px solid #397269;
 color:#edf7ef;
}
h1,.body h2,.body h3,.body h4{
 color:#f0cf82;
}
.meta,footer{
 color:#b3c8bd;
}
.body p,.body li,.body td,.body figcaption{
 color:#e8eee8;
}
.body blockquote{
 background:#17483f;
 color:#e8eee8;
 border-left:4px solid #e9b85f;
 padding:12px 16px;
 border-radius:8px;
}
.body th{
 background:#1a5147;
 color:#f0cf82;
}
.body pre,.body code{
 background:#082925;
 color:#f4e5bd;
 border:1px solid #376b60;
 border-radius:8px;
}
.gb-translate-bar{
 background:#173b34;
 border-color:#31564c;
}
.gb-translate-bar label,.gb-translate-status{
 color:#e8eee8;
}
.gb-translate-bar select{
 background:#102e2a;
 color:#e8eee8;
 border-color:#527267;
}
body.gb-night .meta,body.gb-night footer{color:#b3c8bd}
@media(max-width:520px){.header-actions{align-items:center}.header-nav{gap:8px}.header-icon,.download-pdf{width:40px;height:40px}}
.gb-related{margin-top:34px;padding:22px;border:1px solid #397269;border-radius:16px;background:linear-gradient(135deg,#103b37,#12332f)}
.gb-related h2{margin:0 0 14px;color:#f0cf82;font-size:21px;line-height:1.3}
.gb-related ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}
.gb-related li{margin:0;min-width:0}
.gb-related a{display:block;height:100%;padding:13px 15px;border:1px solid #397269;border-radius:11px;background:#17483f;color:#edf7ef;text-decoration:none;font-weight:650;line-height:1.45;transition:background .18s ease,border-color .18s ease,transform .18s ease}
.gb-related a:hover{background:#20594e;border-color:#e9b85f;transform:translateY(-2px)}
.gb-related a:focus-visible{outline:3px solid #e9b85f;outline-offset:3px}
@media(max-width:520px){.gb-related{padding:16px}.gb-related h2{font-size:19px}.gb-related ul{grid-template-columns:1fr}}
@media print{.gb-related{break-inside:avoid;background:#fff;border:1px solid #aaa}.gb-related h2,.gb-related a{color:#111!important;background:#fff!important;border-color:#aaa!important}}
@media print{
  @page{margin:16mm}
  body{background:#fff!important;color:#111!important;font-size:11pt;line-height:1.55}
  header,.download-pdf,.header-nav,footer{display:none!important}
  main{max-width:none;margin:0;padding:0}
  article{border:0;border-radius:0;box-shadow:none;padding:0;background:#fff!important;color:#111!important}
  h1,.body h2,.body h3,.body h4{color:#111!important;break-after:avoid;page-break-after:avoid}
  .body img{max-width:100%;max-height:none;break-inside:avoid;page-break-inside:avoid}
  .body p,.body li,.body blockquote{orphans:3;widows:3}
  .body table{display:table;width:100%;max-width:100%;font-size:9pt}
  a{color:inherit;text-decoration:underline}
}

/* Desktop reader panels: reserve a stable navigation rail and a readable article panel. */
@media(min-width:981px){
 .gb-reader-main{width:min(calc(100% - 56px),1560px);max-width:1560px;margin:30px auto;padding:0}
 .gb-article-layout{display:grid!important;grid-template-columns:minmax(245px,290px) minmax(0,1fr)!important;gap:clamp(26px,3vw,48px)!important;align-items:start}
 .gb-article-sidebar{display:block!important;position:sticky;top:24px;align-self:start;width:100%;min-width:0;max-height:calc(100vh - 48px);overflow-y:auto}
 .gb-article-sidebar .gb-article-toc{display:block!important;position:static;margin:0;padding:20px 18px;max-height:calc(100vh - 48px);overflow-y:auto;border:1px solid #397269;border-left:4px solid #e9b85f;border-radius:15px;background:linear-gradient(145deg,#123f39,#0d302d);box-shadow:0 12px 28px rgba(0,0,0,.16)}
 .gb-article-sidebar .gb-article-toc[hidden]{display:none!important}
 .gb-article-layout>article{display:block!important;min-width:0;width:100%;max-width:none;margin:0!important}
}
/* Editorial polish for mobile and desktop article reading. */
.gb-article-heading{padding:clamp(20px,3vw,34px);border:1px solid #397269;border-radius:18px;background:linear-gradient(145deg,#123f39,#0d302d);box-shadow:0 10px 26px rgba(0,0,0,.12)}
.gb-article-heading h1{max-width:22ch;margin:.35em 0 .4em;line-height:1.12;letter-spacing:-.025em}
.gb-article-subtitle{max-width:68ch;line-height:1.65;color:#d7e7df}
.gb-article-byline{margin-top:14px;color:#b9cec4;font-size:13px}
.gb-cover{overflow:hidden;border:1px solid #315e55;border-radius:16px;background:#082925;padding:10px}
.gb-cover img{border-radius:10px}
.gb-cover figcaption{padding:0 8px 4px}
.body figure{margin:26px auto;text-align:center}
.body figure img{display:block;height:auto;max-width:100%;object-fit:contain}
.body figcaption{margin-top:8px;color:#b3c8bd;font-size:12px;line-height:1.55}
@media(max-width:600px){
 .gb-reader-main{padding:0 12px}
 .gb-article-layout>article{padding:14px!important;border-radius:15px}
 .gb-article-heading{padding:19px 17px;border-radius:13px}
 .gb-article-heading h1{font-size:clamp(27px,7vw,36px);line-height:1.13}
 .gb-cover{margin:16px auto 20px;padding:7px}
 .gb-translate-bar{gap:8px;padding:10px}
 .gb-translate-bar label{font-size:13px}
 .body figure{margin:22px auto}
}
/* COMPULSORY RESPONSIVE ARTICLE READER — desktop two-column / mobile one-column. */
.gb-reader-main{width:min(calc(100% - 40px),1480px);max-width:1480px;margin:28px auto;padding:0}
.gb-article-layout{display:grid;grid-template-columns:minmax(220px,270px) minmax(0,1fr);gap:clamp(22px,3vw,44px);align-items:start}
.gb-article-sidebar{position:sticky;top:22px;min-width:0;max-height:calc(100vh - 44px);overflow:auto;scrollbar-width:thin}
.gb-article-sidebar .gb-article-toc{margin:0;max-height:calc(100vh - 44px)}
.gb-article-layout>article{min-width:0;width:100%;max-width:100%;margin:0}
.gb-article-heading{max-width:none}
.gb-cover{display:block;width:100%;max-width:100%;margin:18px auto 24px;text-align:center}
.gb-cover img{display:block;width:100%;max-width:100%;height:auto;max-height:420px;object-fit:contain;object-position:center;margin:0 auto;border-radius:14px;background:#062b28}.gb-cover{max-width:980px}.gb-cover img[src$=".svg"]{max-height:420px}
.gb-cover figcaption{margin-top:8px;color:#b3c8bd;font-size:12px;line-height:1.5}
.gb-article-toc ol{list-style:decimal;display:grid;grid-template-columns:1fr;gap:7px;margin:0;padding-left:1.45rem}
.gb-article-toc li{display:list-item!important;min-width:0;margin:0;padding:0 0 0 .2rem;line-height:1.5}
.gb-article-toc a{display:block;min-width:0;padding:6px 8px;overflow-wrap:anywhere;word-break:normal}
.gb-article-toc-mobile{display:none;margin:18px 0 26px;padding:14px 16px;border:1px solid #397269;border-left:4px solid #e9b85f;border-radius:13px;background:linear-gradient(145deg,#123f39,#0d302d);color:#edf7ef}
.gb-article-toc-mobile[hidden]{display:none!important}
.gb-article-toc-mobile summary{cursor:pointer;color:#f5d58d;font-weight:800;list-style:none}
.gb-article-toc-mobile summary::-webkit-details-marker{display:none}
.gb-article-toc-mobile summary:after{content:"＋";float:right;color:#f5d58d}
.gb-article-toc-mobile[open] summary:after{content:"−"}
.gb-article-toc-mobile ol{display:grid;grid-template-columns:1fr;gap:6px;margin:12px 0 0;padding-left:1.5rem}
.gb-article-toc-mobile li{display:list-item!important;margin:0;padding:0 0 0 .2rem;line-height:1.5}
.gb-article-toc-mobile a{display:block;padding:6px 7px;color:#f0cf82!important;text-decoration:none;overflow-wrap:anywhere}
.gb-article-layout .body{min-width:0}
.gb-section{display:flow-root;min-width:0;margin:0 0 30px;scroll-margin-top:24px}
.gb-section>h2:first-child{margin-top:1.15em}
.gb-section>h3{scroll-margin-top:24px}
.gb-section>figure,.gb-section>img,.gb-section>video{max-width:100%}
.gb-section>table{width:100%}
@media(max-width:600px){.gb-section{margin-bottom:24px}.gb-section>h2:first-child{margin-top:1em}}
.gb-article-layout .body img,.gb-article-layout .body video,.gb-article-layout .body table{max-width:100%}
/* Common quick-fact/stat blocks retain their card appearance on every screen. */
.body :is(.gb-fact-grid,.gb-stats-grid,.gb-stat-grid,.quick-facts,.key-facts,.fact-grid,.stats-grid){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:12px;margin:20px 0 28px}
.body :is(.gb-fact-card,.gb-stat-card,.quick-fact,.key-fact,.fact-card,.stat-card){min-width:0;padding:16px;border:1px solid #397269;border-radius:13px;background:linear-gradient(145deg,#123f39,#0d302d);color:#edf7ef}
.body :is(.gb-fact-card,.gb-stat-card,.quick-fact,.key-fact,.fact-card,.stat-card) strong{display:block;color:#f5d58d;font-size:clamp(18px,2.2vw,27px);line-height:1.2}
@media(max-width:980px){
 .gb-reader-main{width:100%;max-width:900px;margin:18px auto;padding:0 14px}
 .gb-article-layout{display:block}
 .gb-article-sidebar{display:none}
 .gb-article-layout>article{padding:clamp(16px,4vw,28px);border-radius:16px}
 .gb-article-toc-mobile{display:block}
 .gb-article-toc-mobile[hidden]{display:none!important}
 .gb-article-heading{padding-top:8px}
 .gb-cover{margin:14px auto 20px}
 .gb-cover img{max-height:none}
}
@media(max-width:520px){
 .gb-reader-main{margin:10px auto;padding:0 10px}
 .gb-article-layout>article{padding:16px 14px;border-radius:14px}
 .gb-article-heading h1{font-size:clamp(29px,8vw,38px)}
 .gb-article-subtitle{font-size:16px}
 .body{font-size:16px;line-height:1.82}
 .body img{width:auto;max-width:100%;height:auto}
 .body table{width:100%;overscroll-behavior-x:contain}
 .body :is(.gb-fact-grid,.gb-stats-grid,.gb-stat-grid,.quick-facts,.key-facts,.fact-grid,.stats-grid){grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
 .body :is(.gb-fact-card,.gb-stat-card,.quick-fact,.key-fact,.fact-card,.stat-card){padding:12px}
}
@media(max-width:360px){
 .body :is(.gb-fact-grid,.gb-stats-grid,.gb-stat-grid,.quick-facts,.key-facts,.fact-grid,.stats-grid){grid-template-columns:1fr}
}


/* Biography profile and career record panels: consistent emerald/gold treatment. */
.gb-article-layout .body .gb-biography-dashboard{margin:28px 0;padding:clamp(16px,3vw,26px);border:1px solid #b99655;border-radius:18px;background:linear-gradient(145deg,#103b35,#092a2b);box-shadow:0 12px 30px rgba(0,0,0,.16)}
.gb-article-layout .body .gb-biography-dashboard>h2{margin:0 0 8px;color:#f1d38d;font-family:Georgia,serif}
.gb-article-layout .body .gb-biography-dashboard>h3{margin:22px 0 10px;color:#e9c77f}
.gb-article-layout .body .gb-biography-dashboard .gb-section-intro,.gb-article-layout .body .gb-biography-dashboard .gb-data-note{color:#c3d8ce;font-size:.9rem}
.gb-article-layout .body .gb-biography-dashboard .gb-stat-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
.gb-article-layout .body .gb-biography-dashboard .gb-stat-card{padding:16px 12px;border-color:#8d7546;background:rgba(5,27,27,.72);text-align:center}
.gb-article-layout .body .gb-biography-dashboard .gb-stat-card strong{font-size:clamp(1.15rem,2.4vw,1.65rem);color:#f5d58d}
.gb-article-layout .body .gb-biography-dashboard .gb-table-wrap{max-width:100%;overflow-x:auto;border:1px solid #47776c;border-radius:10px}
.gb-article-layout .body .gb-biography-dashboard table{width:100%;min-width:680px;margin:0;border-collapse:collapse}
.gb-article-layout .body .gb-biography-dashboard th{background:#17483f;color:#f4d58e}
.gb-article-layout .body .gb-biography-dashboard td,.gb-article-layout .body .gb-biography-dashboard th{padding:11px 12px;border:1px solid #47776c}
.gb-article-layout .body .gb-biography-dashboard li{margin:7px 0}
@media(max-width:700px){.gb-article-layout .body .gb-biography-dashboard .gb-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.gb-article-layout .body .gb-biography-dashboard{padding:15px}}

/* Original non-SVG Antimatter diagrams and charts. */
.body .gb-antimatter-diagram{margin:24px 0;padding:18px;border:1px solid #d7e4dc;border-radius:16px;background:linear-gradient(145deg,#f7fbf8,#edf5f0);color:#183b32}
.body .gb-antimatter-diagram h3{margin:0 0 8px;color:#123f36}
.body .gb-antimatter-diagram .diagram-note{margin:0 0 14px;color:#60736a;font-size:.9rem}
.body .gb-antiparticle-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.body .gb-antiparticle-card{padding:14px;border:1px solid #c9d9ce;border-radius:12px;background:#fff;min-width:0}
.body .gb-antiparticle-card strong{display:block;color:#174f43;font-size:1.05rem;margin-bottom:4px}
.body .gb-antiparticle-card .particle-mark{display:inline-grid;place-items:center;min-width:46px;height:42px;margin:4px 0 8px;padding:0 8px;border-radius:10px;background:#e8f1eb;color:#164d40;font-size:1.25rem;font-weight:800}
.body .gb-antiparticle-card .anti-mark{background:#fff1dd;color:#7b4d12}
.body .gb-antihydrogen-visual{position:relative;min-height:210px;display:grid;place-items:center;overflow:hidden;border-radius:13px;background:radial-gradient(circle at center,#fff 0 17%,#edf5f0 18% 100%)}
.body .gb-antihydrogen-orbit{width:190px;height:150px;border:2px dashed #6e9c88;border-radius:50%;display:grid;place-items:center;transform:rotate(-18deg)}
.body .gb-antihydrogen-core{width:78px;height:78px;border-radius:50%;display:grid;place-items:center;background:#174f43;color:#fff;font-weight:800;box-shadow:0 5px 18px #174f4333}
.body .gb-antihydrogen-positron{position:absolute;top:24px;right:calc(50% - 98px);width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#e9b85f;color:#55370b;font-weight:900;box-shadow:0 3px 12px #8b641d44}
.body .gb-antihydrogen-label{position:absolute;bottom:12px;left:0;right:0;text-align:center;color:#466258;font-size:.88rem}
.body .gb-antimatter-flow{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:stretch;gap:6px}
.body .gb-antimatter-step{display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:100px;padding:10px 6px;text-align:center;border:1px solid #cbdad0;border-radius:11px;background:#fff;color:#24483e;font-size:.82rem;font-weight:700}
.body .gb-antimatter-step small{display:block;margin-top:5px;color:#66786f;font-size:.72rem;font-weight:500}
.body .gb-antimatter-arrow{display:grid;place-items:center;color:#b7832d;font-size:1.35rem;font-weight:900}
.body .gb-anti-chart{margin:20px 0;padding:18px;border:1px solid #d7e4dc;border-radius:15px;background:#f7fbf8;color:#183b32}
.body .gb-anti-chart h3{margin:0 0 7px;color:#123f36}
.body .gb-anti-chart .chart-subtitle{margin:0 0 16px;color:#64766d;font-size:.88rem}
.body .gb-anti-chart .chart-row{display:grid;grid-template-columns:minmax(150px,1fr) minmax(120px,2fr) auto;gap:10px;align-items:center;margin:12px 0}
.body .gb-anti-chart .chart-track{height:17px;border-radius:99px;background:#e3ece6;overflow:hidden}
.body .gb-anti-chart .chart-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#3e806d,#e0ad4c)}
.body .gb-anti-chart .chart-fill-electron{width:18%}.body .gb-anti-chart .chart-fill-proton{width:99%}.body .gb-anti-chart .chart-fill-2017{width:100%}.body .gb-anti-chart .chart-fill-2026{width:1%}
.body .gb-anti-chart .chart-value{white-space:nowrap;font-weight:800;color:#214f41;font-variant-numeric:tabular-nums}
.body .gb-anti-chart .chart-foot{margin:12px 0 0;color:#65776e;font-size:.82rem}
@media(max-width:680px){.body .gb-antiparticle-grid{grid-template-columns:1fr}.body .gb-antimatter-flow{grid-template-columns:1fr}.body .gb-antimatter-step{min-height:62px}.body .gb-antimatter-arrow{transform:rotate(90deg)}.body .gb-anti-chart .chart-row{grid-template-columns:1fr auto}.body .gb-anti-chart .chart-track{grid-column:1 / -1;grid-row:2}}
</style>
<link rel="stylesheet" href="${SITE_URL}/assets/gb-responsive-experience.css?v=1">
</head>
<body>
<header><div class="wrap header-actions">
 <div class="gb-article-brand"><span class="gb-brand-mark">ज्ञ</span><span>GyanBhoomi · Universal Knowledge Library</span></div>
 <div class="header-nav">
  <button class="header-icon" type="button" aria-label="Go back" title="Go back" onclick="if(history.length>1){history.back()}else{location.href='${SITE_URL}/'}">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m0 0 7-7m-7 7 7 7"/></svg>
  </button>
  <a class="header-icon" href="${SITE_URL}/" aria-label="Home" title="Home">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9M9 21v-7h6v7"/></svg>
  </a>
 </div>
 <div class="reader-tools">
 <button class="reader-tool" id="gbBookmark" type="button" aria-label="Save article" title="Save article">☆</button>
 <button class="reader-tool" id="gbSpeak" type="button" aria-label="Read article aloud" title="Read aloud">▶</button>
 <button class="reader-tool" id="gbFocus" type="button" aria-label="Focus reading mode" title="Focus reading">◉</button>
</div>
<button class="download-pdf" type="button" onclick="window.print()" aria-label="Download this article as PDF" title="Download PDF"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 17v3h14v-3"/></svg></button>
</div></header>
<main class="gb-reader-main"><div class="gb-article-layout">
<aside class="gb-article-sidebar" aria-label="Article navigation">
<div class="gb-article-toc" id="gbArticleToc" hidden><strong>Explore this article</strong><ol></ol></div>
</aside>
<article>
<div class="gb-article-heading"><div class="gb-category">${esc(article.category || "Knowledge")} · GyanBhoomi Article</div><h1>${esc(title)}</h1><p class="gb-article-subtitle">${esc(description)}</p><div class="gb-article-byline">By <a class="gb-author-link" href="${SITE_URL}/contributors/${slugify(article.author_name || "GyanBhoomi")}/">${esc(article.author_name || "GyanBhoomi")}</a> · ${published ? "Published " + esc(published) : "GyanBhoomi Editorial"}</div></div>
<div class="gb-translate-bar" role="group" aria-label="Article language translation">
<label for="gbLanguage">Translate article:</label>
<select id="gbLanguage" aria-label="Choose translation language">
<option value="" selected disabled>Choose language</option>
<option value="hi">Hindi</option>
<option value="kn">Kannada (ಕನ್ನಡ)</option>
<option value="gu">Gujarati</option>
<option value="bn">Bengali</option>
<option value="mr">Marathi</option>
<option value="ta">Tamil</option>
<option value="te">Telugu</option>
<option value="ur">Urdu</option>
<option value="pa">Punjabi</option>
<option value="fr">French</option>
<option value="es">Spanish</option>
<option value="ar">Arabic</option>
<option value="de">German</option>
<option value="pt">Portuguese</option>
<option value="ru">Russian</option>
</select>
<button id="gbTranslate" type="button">Translate</button>
<button id="gbOriginal" type="button" hidden>Show original</button>
<span id="gbTranslateStatus" class="gb-translate-status" aria-live="polite"></span>
</div>
${coverImage ? `<figure class="gb-cover"><img src="${esc(coverImage)}" alt="${esc(title)} — GyanBhoomi article cover" loading="eager"><figcaption class="meta">${esc(coverCaption || "Illustrated cover · GyanBhoomi")}</figcaption></figure>` : ""}
<details class="gb-article-toc-mobile" id="gbArticleTocMobile" hidden>
<summary>Explore this article</summary><ol></ol>
</details>
<div class="body">${body}</div>
</article>
</div></main>
<footer>© ${new Date().getFullYear()} GyanBhoomi · ज्ञान सबके लिए</footer>
<script>
(function(){
 const $=id=>document.getElementById(id);
 const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch(e){return fallback}};
 const safeWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(e){}};
 const title=document.querySelector("h1")?.textContent.trim()||"GyanBhoomi article";
 const url=location.href;
 const body=document.querySelector(".body");
 // Normalize uploaded HTML into the shared reader without changing article prose.
 if(body){
  // Remove legacy article-authored TOC widgets. The shared reader creates
  // the single responsive "Explore this article" panel outside .body.
  // This removes navigation only; chapter headings and article content remain.
  body.querySelectorAll("details.article-toc, details.gb-article-toc").forEach(toc=>toc.remove());
  const masthead=[...body.children].find(el=>el.tagName==="DIV"&&/GYANBHOOMI/i.test(el.textContent)&&!el.querySelector("h1,h2,p,figure,img,table"));
  if(masthead)masthead.remove();
  body.querySelectorAll("h3,h4").forEach(h=>{
   if(/^explore this article$/i.test(h.textContent.trim())){
    // Remove only the legacy navigation heading and its links before the
    // first real chapter. The surrounding wrapper may also contain the article.
    let node=h.nextSibling;
    h.remove();
    while(node){
     const next=node.nextSibling;
     if(node.nodeType===1&&/^H[1-6]$/.test(node.tagName))break;
     if(node.nodeType===1&&node.tagName==="A")node.remove();
     else if(node.nodeType===3&&!node.textContent.trim())node.remove();
     node=next;
    }
   }
  });
  // Apply the same opening sequence to every standalone planet article.
  // Venus is the reference: opening prose -> cover -> quick facts -> lede (when
  // supplied) -> planetary-characteristics profile -> generated Explore navigation.
  const planetProfile=body.querySelector("section.gb-planet-profile, section.venus-at-a-glance");
  if(planetProfile){
   planetProfile.classList.add("gb-planet-profile");
   const host=planetProfile.parentElement;
   if(host){
    const siblings=[...host.children];
    const hero=siblings.find(el=>el!==planetProfile&&el.tagName==="FIGURE"&&el.querySelector("img"));
    const lede=siblings.find(el=>el!==planetProfile&&el.classList?.contains("article-lede"));
    // Recognize both wrapped and unwrapped quick-stat grids used by the
    // planet articles. Prefer the outer wrapper (e.g. .quick-facts) so the
    // complete responsive card row moves as one intact block.
    const explicit=[...host.querySelectorAll(
      ".quick-facts,.gb-facts,.fact-grid,.gb-fact-grid,.gb-stat-grid,.gb-stats-grid"
    )].filter(el=>el!==planetProfile&&!planetProfile.contains(el));
    const outerFacts=explicit.filter(el=>!explicit.some(other=>other!==el&&other.contains(el)));
    const structural=[...host.children].filter(el=>el!==planetProfile&&el.children.length>=3&&
      [...el.children].every(card=>card.querySelector("strong,b")));
    const facts=outerFacts.find(el=>el.parentElement===host)||
      structural.find(el=>el.parentElement===host)||
      outerFacts[0]||structural[0];
    const preceding=[hero,facts,lede].filter(el=>el&&el.parentElement===host);
    if(preceding.length){
     const last=preceding.reduce((a,b)=>siblings.indexOf(a)>siblings.indexOf(b)?a:b);
     if(last.nextElementSibling!==planetProfile)last.after(planetProfile);
    }
   }
  }
  // Remove every article-authored navigation duplicate before building the
  // shared responsive TOC. Keep all chapter headings and body content intact.
  body.querySelectorAll("details.article-toc, details.gb-article-toc").forEach(toc=>toc.remove());
  [...body.querySelectorAll("h2,h3,h4")].filter(h=>
   /^(?:explore this article|explore this encyclopedia|contents|in this article|table of contents)$/i.test(h.textContent.trim())
  ).forEach(h=>{
   const parent=h.parentElement;
   const siblings=[...(parent?.children||[])];
   const isNavWrapper=parent&&siblings.every(el=>el===h||el.tagName==="A"||el.tagName==="OL"||el.tagName==="UL");
   if(isNavWrapper){parent.remove();return;}
   const next=h.nextElementSibling;
   if(next&&(next.tagName==="OL"||next.tagName==="UL"))next.remove();
   h.remove();
  });
  // Uploaded quick-fact grids are often nested; normalize them at any depth.
  body.querySelectorAll("div").forEach(grid=>{
   const cards=[...grid.children];
   if(cards.length>=3&&cards.every(card=>card.querySelector("strong,b")&&card.querySelector("span"))){
    grid.classList.add("gb-fact-grid");
    cards.forEach(card=>card.classList.add("gb-fact-card"));
   }
  });
 }
 // Normalize imported numbered headings such as "01Introduction" into readable labels.
 if(body) body.querySelectorAll("h2,h3,h4").forEach(h=>{h.textContent=h.textContent.replace(/^(\\d{1,2})(?=[A-Z])/,"$1. ");});
 // Build matching desktop and mobile contents from the actual article H2 headings.
 (function(){
  const desktopPanel=$("gbArticleToc"),desktopList=desktopPanel?.querySelector("ol");
  const mobilePanel=$("gbArticleTocMobile"),mobileList=mobilePanel?.querySelector("ol");
  if(!body||!desktopPanel||!desktopList||!mobilePanel||!mobileList)return;
  const hs=[...body.querySelectorAll("h2")].filter(h=>!/^(contents|in this article|table of contents|explore this article|explore the encyclopedia|nasa at a glance\s*[—-]\s*illustrated learning map)$/i.test(h.textContent.trim()));
  if(hs.length<1)return;
  const used=new Set();
  hs.forEach((h,i)=>{
   let id=h.id||"gb-section-"+(i+1),base=id,n=2;
   while(used.has(id)||document.getElementById(id)&&document.getElementById(id)!==h)id=base+"-"+n++;
   used.add(id);h.id=id;
   const label=h.textContent.trim().replace(/^\\s*\\d+(?:\\.\\d+)*[.)]?\\s*/,"");
   [desktopList,mobileList].forEach(list=>{
    const li=document.createElement("li"),a=document.createElement("a");
    a.href="#"+id;a.textContent=label;li.appendChild(a);list.appendChild(li);
   });
  });
  desktopPanel.hidden=false;mobilePanel.hidden=false;
  // Remove article-authored duplicate contents blocks from inside the article body.
  // The shared desktop/mobile "Explore this article" navigation is generated outside
  // .body and remains visible. Remove only a legacy navigation heading and its paired
  // ordered list; never remove chapter headings, paragraphs, images, or other content.
  [...body.querySelectorAll("h2,h3,h4")].filter(h=>
   /^(?:contents|in this article|table of contents|explore this article|explore the encyclopedia)$/i.test(h.textContent.trim())
  ).forEach(h=>{
   const next=h.nextElementSibling;
   if(next && next.tagName==="OL") next.remove();
   h.remove();
  });
 })();
 // Restore readable spacing after bold year labels in legacy timelines.
 body.querySelectorAll("strong,b").forEach(el=>{if(/^\d{4}(?:[–-]\d{4})?$/.test(el.textContent.trim())){const next=el.nextSibling;if(next&&next.nodeType===Node.TEXT_NODE&&next.textContent&&!/^\s/.test(next.textContent))next.textContent=" "+next.textContent;}});
 // Ensure inline section links never inherit browser-default blue link styling.
 body.querySelectorAll("a").forEach(a=>{a.style.color="#f0cf82";a.style.textDecorationColor="#b99655";});
 // Convert the article's chapter-marker blocks into real semantic reading sections.
 // This repairs legacy GBHTML1 content without changing its wording or image nodes.
 (function organizeChapters(){
  if(!body) return;
  const markers=[...body.querySelectorAll("div")].filter(el=>
   el.children.length===0 && /^Chapter\s+\d+\s+of\s+\d+$/i.test(el.textContent.trim())
  );
  const starts=[];
  for(const marker of markers){
   let top=marker;
   while(top.parentElement && top.parentElement!==body) top=top.parentElement;
   if(top.parentElement===body && !starts.some(item=>item.node===top)) starts.push({node:top,marker});
  }
  starts.sort((a,b)=>{
   const nodes=[...body.children];
   return nodes.indexOf(a.node)-nodes.indexOf(b.node);
  });
  const direct=[...body.childNodes];
  for(let i=0;i<starts.length;i++){
   const start=direct.indexOf(starts[i].node);
   const end=i+1<starts.length?direct.indexOf(starts[i+1].node):direct.length;
   if(start<0||end<=start) continue;
   const section=document.createElement("section");
   section.className="gb-chapter";
   section.setAttribute("aria-label",starts[i].marker.textContent.trim());
   body.insertBefore(section,starts[i].node);
   for(const node of direct.slice(start,end)) section.appendChild(node);
  }
 })();
 // Apply one semantic chapter hierarchy to every published article.
 // Each H2 owns all following paragraphs, H3 deep-dives, images, charts and tables
 // until the next H2 at the same level. Existing wording and media nodes are preserved.
 (function applySharedArticleHierarchy(){
  if(!body) return;
  const containers=[body,...body.querySelectorAll(".gb-chapter")];
  for(const container of containers){
   if(container.closest(".gb-section")) continue;
   const nodes=[...container.childNodes];
   const headings=nodes.filter(node=>node.nodeType===Node.ELEMENT_NODE&&node.tagName==="H2");
   if(!headings.length) continue;
   for(let i=0;i<headings.length;i++){
    const start=nodes.indexOf(headings[i]);
    const end=i+1<headings.length?nodes.indexOf(headings[i+1]):nodes.length;
    if(start<0||end<=start) continue;
    const section=document.createElement("section");
    section.className="gb-section";
    section.setAttribute("aria-label",headings[i].textContent.trim().slice(0,120));
    container.insertBefore(section,headings[i]);
    for(const node of nodes.slice(start,end)) section.appendChild(node);
   }
  }
 })();
 // GyanBhoomi multilingual translation
const translateButton=$("gbTranslate");
const originalButton=$("gbOriginal");
const languageSelect=$("gbLanguage");
const translateStatus=$("gbTranslateStatus");
// Remember visitor's preferred article language
const languagePreferenceKey="gb_article_language";

try{
 const savedLanguage=localStorage.getItem(languagePreferenceKey);
 if(savedLanguage && Array.from(languageSelect.options)
  .some(option=>option.value===savedLanguage)){
  languageSelect.value=savedLanguage;
 }
}catch(error){}

languageSelect?.addEventListener("change",()=>{
 try{
  localStorage.setItem(languagePreferenceKey,languageSelect.value);
 }catch(error){}
});
let originalNodes=[];
let translating=false;
let translated=false;

function collectArticleTextNodes(){
 const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT,{
  acceptNode(node){
   if(!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
   if(node.parentElement?.closest("script,style,noscript,svg,button,select,textarea"))
    return NodeFilter.FILTER_REJECT;
   return NodeFilter.FILTER_ACCEPT;
  }
 });
 const nodes=[];
 while(walker.nextNode()) nodes.push(walker.currentNode);
 return nodes;
}

async function translateArticleText(text,target){
 const endpoint="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl="
  +encodeURIComponent(target)+"&dt=t&q="+encodeURIComponent(text);
 const response=await fetch(endpoint);
 if(!response.ok) throw new Error("Translation failed");
 const data=await response.json();
 return data[0].map(part=>part?.[0]||"").join("");
}

translateButton?.addEventListener("click",async()=>{
 if(translating||translated) return;
 const nodes=collectArticleTextNodes();
 if(!nodes.length) return;

 translating=true;
 translateButton.disabled=true;
 languageSelect.disabled=true;
 originalNodes=nodes.map(node=>({node,text:node.nodeValue}));

 let failed=0;
 try{
  for(let i=0;i<originalNodes.length;i++){
   const item=originalNodes[i];
   try{
    const result=await translateArticleText(item.text,languageSelect.value);
    if(result) item.node.nodeValue=result;
   }catch(error){failed++;}
   translateStatus.textContent="Translating "+(i+1)+" of "+originalNodes.length+"…";
  }
  translated=true;
  originalButton.hidden=false;
  translateStatus.textContent=failed
   ?"Partially translated. Some text could not be translated."
   :"Translation complete!";
 }finally{
  translating=false;
  translateButton.disabled=false;
  languageSelect.disabled=false;
 }
});

originalButton?.addEventListener("click",()=>{
 if(translating) return;
 for(const item of originalNodes){
  if(item.node.isConnected) item.node.nodeValue=item.text;
 }
 translated=false;
 originalButton.hidden=true;
 translateStatus.textContent="Original article restored.";
});
 const prefs={font:"gb_reader_font",width:"gb_reader_width",theme:"gyanbhoomi_theme",saved:"gb_saved_articles",history:"gb_reading_history"};
 let mode="day";
 try{mode=localStorage.getItem(prefs.theme)||"day"}catch(e){}
 if(mode==="night")document.body.classList.add("gb-night");
 const font=Number(safeRead(prefs.font,18));
 const width=safeRead(prefs.width,"900");
 document.documentElement.style.setProperty("--gb-reader-font",font+"px");
 document.documentElement.style.setProperty("--gb-reader-width",width==="100%"?"100%":width+"px");
 const articleRef={title,url,visitedAt:new Date().toISOString()};
 let historyList=safeRead(prefs.history,[]);
 historyList=[articleRef,...historyList.filter(x=>x&&x.url!==url)].slice(0,100);
 safeWrite(prefs.history,historyList);

 const saved=safeRead(prefs.saved,[]);
 const bookmark=$("gbBookmark");
 function updateBookmark(){
  const active=safeRead(prefs.saved,[]).some(x=>x&&x.url===url);
  bookmark.textContent=active?"★":"☆";
  bookmark.classList.toggle("active",active);
  bookmark.setAttribute("aria-pressed",String(active));
  bookmark.title=active?"Remove saved article":"Save article";
 }
 updateBookmark();
 bookmark?.addEventListener("click",()=>{
  let list=safeRead(prefs.saved,[]);
  if(list.some(x=>x&&x.url===url))list=list.filter(x=>x&&x.url!==url);
  else list=[articleRef,...list].slice(0,200);
  safeWrite(prefs.saved,list);updateBookmark();
 });

 let speaking=false;
 $("gbSpeak")?.addEventListener("click",()=>{
  if(!("speechSynthesis" in window)){alert("Text-to-speech is not supported in this browser.");return}
  if(speaking){speechSynthesis.cancel();speaking=false;$("gbSpeak").textContent="▶";return}
  const text=body?.innerText||title;
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=document.documentElement.lang||"en";
  utterance.onend=()=>{speaking=false;$("gbSpeak").textContent="▶"};
  utterance.onerror=()=>{speaking=false;$("gbSpeak").textContent="▶"};
  speaking=true;$("gbSpeak").textContent="Ⅱ";speechSynthesis.cancel();speechSynthesis.speak(utterance);
 });
 $("gbFocus")?.addEventListener("click",()=>{
  document.body.classList.toggle("gb-focus");
  $("gbFocus").classList.toggle("active",document.body.classList.contains("gb-focus"));
 });
 $("gbContrast")?.addEventListener("click",()=>{
  const on=document.body.classList.toggle("gb-high-contrast");
  $("gbContrast").classList.toggle("active",on);$("gbContrast").setAttribute("aria-pressed",String(on));
 });
 $("gbMotion")?.addEventListener("click",()=>{
  const on=document.body.classList.toggle("gb-reduce-motion");
  $("gbMotion").classList.toggle("active",on);$("gbMotion").setAttribute("aria-pressed",String(on));
 });
 let currentFont=font;
 function setFont(value){currentFont=Math.max(14,Math.min(26,value));document.documentElement.style.setProperty("--gb-reader-font",currentFont+"px");safeWrite(prefs.font,currentFont)}
 $("gbFontDown")?.addEventListener("click",()=>setFont(currentFont-1));
 $("gbFontUp")?.addEventListener("click",()=>setFont(currentFont+1));

 const progress=$("readerProgress");
 function updateProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  const pct=max>0?Math.min(100,Math.max(0,window.scrollY/max*100)):100;
  if(progress)progress.style.width=pct+"%";
 }
 window.addEventListener("scroll",updateProgress,{passive:true});window.addEventListener("resize",updateProgress);updateProgress();
 window.addEventListener("pagehide",()=>{if(speaking&&"speechSynthesis"in window)speechSynthesis.cancel()});
})();
</script>
</body></html>`;

  await fs.writeFile(path.join(folder, "index.html"), html, "utf8");
  // Preserve every previously published /articles/ URL as a crawlable redirect alias.
  const legacyFolder = path.join(OUT, "articles", slug);
  await fs.mkdir(legacyFolder, { recursive: true });
  const legacyRedirect = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="${esc(pageUrl)}"><meta http-equiv="refresh" content="0;url=${esc(pageUrl)}"><title>Article moved — GyanBhoomi</title><script>location.replace(${JSON.stringify(pageUrl)});</script></head><body><p>This article has moved. <a href="${esc(pageUrl)}">Open the current GyanBhoomi article</a>.</p></body></html>`;
  await fs.writeFile(path.join(legacyFolder, "index.html"), legacyRedirect, "utf8");
  urls.push(pageUrl);
}

// Keep the legacy Solar System URL available, but serve no duplicate article content.
// This runs after all article pages are generated so it does not depend on article ordering.
const currentSolarSystemUrl = `${SITE_URL}/reader/articles/our-solar-system-a-complete-illustrated-explorer-s-guide-5bcb584d-1ee6-4afb-b81d-1dd37502fe3a/`;
const legacySolarFolder = path.join(OUT, "articles", "the-solar-system-af159c83-756a-4152-96ca-bf36c2fafcb3");
const newSolarAliasFolder = path.join(OUT, "reader", "articles", "the-solar-system-af159c83-756a-4152-96ca-bf36c2fafcb3");
await fs.mkdir(legacySolarFolder, { recursive: true });
const redirectHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><link rel="canonical" href="${esc(currentSolarSystemUrl)}"><meta http-equiv="refresh" content="0;url=${esc(currentSolarSystemUrl)}"><title>Article moved — GyanBhoomi</title><script>location.replace(${JSON.stringify(currentSolarSystemUrl)});</script></head><body><p>This article has moved. <a href="${esc(currentSolarSystemUrl)}">Open the current Solar System article on GyanBhoomi</a>.</p></body></html>`;
await fs.writeFile(path.join(legacySolarFolder, "index.html"), redirectHtml, "utf8");
await fs.mkdir(newSolarAliasFolder, { recursive: true });
await fs.writeFile(path.join(newSolarAliasFolder, "index.html"), redirectHtml, "utf8");

// Generate public contributor pages from authors of approved articles only.
const contributors = new Map();
for (const item of articleIndex) {
  const name = String(item.author || "GyanBhoomi").trim() || "GyanBhoomi";
  const slug = slugify(name);
  if (!contributors.has(slug)) contributors.set(slug, { name, slug, articles: [] });
  contributors.get(slug).articles.push(item);
}
for (const contributor of contributors.values()) {
  const contributorUrl = `${SITE_URL}/contributors/${contributor.slug}/`;
  const contributorFolder = path.join(OUT, "contributors", contributor.slug);
  await fs.mkdir(contributorFolder, { recursive: true });
  const articleLinks = contributor.articles
    .sort((a,b) => a.title.localeCompare(b.title))
    .map(item => `<article class="gb-contributor-item"><a href="${esc(item.url)}">${esc(item.title)}</a><p>${esc(item.category)}</p><p>${esc(item.description)}</p></article>`)
    .join("");
  const categories = [...new Set(contributor.articles.map(item => item.category))].sort();
  const description = `${contributor.name} has shared ${contributor.articles.length} published article${contributor.articles.length===1?"":"s"} on GyanBhoomi.`;
  const contributorHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(contributor.name)} — Contributor | GyanBhoomi</title><meta name="description" content="${esc(description)}"><meta name="robots" content="index,follow"><link rel="canonical" href="${esc(contributorUrl)}"><meta property="og:site_name" content="GyanBhoomi"><meta property="og:title" content="${esc(contributor.name)} — GyanBhoomi Contributor"><meta property="og:description" content="${esc(description)}"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ProfilePage","mainEntity":{"@type":"Person","name":contributor.name,"description":description,"url":contributorUrl}}).replace(/</g,"\\u003c")}</script><style>*{box-sizing:border-box}body{margin:0;background:#071d1b;color:#e8eee8;font:17px/1.7 system-ui,Arial,sans-serif}.top{background:linear-gradient(120deg,#0c302b,#1a5549);padding:20px;color:#fff}.wrap{max-width:900px;margin:auto}main{max-width:900px;margin:28px auto;padding:0 16px}.panel{padding:clamp(20px,5vw,38px);border:1px solid #397269;border-radius:18px;background:linear-gradient(145deg,#123c3b,#0b2c32)}h1{margin:0 0 8px;color:#f0cf82;font-size:clamp(30px,5vw,42px)}.muted{color:#b3c8bd}.gb-contributor-item{margin:12px 0;padding:16px;border:1px solid #397269;border-radius:12px;background:#123c3b}.gb-contributor-item a{color:#f0cf82;font-weight:700;text-decoration:none}.gb-contributor-item p{margin:5px 0;color:#d6e5dc}.back{display:inline-block;margin-top:20px;color:#f0cf82}footer{text-align:center;padding:25px;color:#b3c8bd;font-size:13px}</style></head><body><header class="top"><div class="wrap"><strong><a href="${SITE_URL}/" style="color:#f0cf82;text-decoration:none">GyanBhoomi</a> · Community Contributors</strong></div></header><main><section class="panel"><h1>${esc(contributor.name)}</h1><p class="muted">GyanBhoomi Contributor · ${contributor.articles.length} published article${contributor.articles.length===1?"":"s"}</p><p>${esc(categories.join(" · ") || "Knowledge")}</p><h2>Published contributions</h2>${articleLinks}<a class="back" href="${SITE_URL}/">← Back to GyanBhoomi</a></section></main><footer>© ${new Date().getFullYear()} GyanBhoomi · ज्ञान सबके लिए</footer></body></html>`;
  await fs.writeFile(path.join(contributorFolder, "index.html"), contributorHtml, "utf8");
  // The generated contributor page is discovered by addPublicHtmlPages below.
  // Do not insert it twice into the sitemap URL collection.
}

// Build related-article recommendations from shared meaningful phrases and add crawlable links.
for (const item of articleIndex) {
  const topicTokens = values => new Set(values.join(" ").toLocaleLowerCase().match(/[\p{L}][\p{L}\p{M}]{2,}/gu)?.filter(w => !STOP_WORDS.has(w)) || []);
  const own = topicTokens([item.title, item.category, ...item.keywords]);
  const related = articleIndex
    .filter(other => other.id !== item.id)
    .map(other => {
      const theirs = topicTokens([other.title, other.category, ...other.keywords]);
      const shared = [...own].filter(token => theirs.has(token));
      return { ...other, score: shared.length >= 2 ? shared.length / Math.max(1, new Set([...own, ...theirs]).size) : 0 };
    })
    .filter(other => other.score >= 0.025)
    .sort((a,b) => b.score-a.score || a.title.localeCompare(b.title))
    .slice(0, 4)
    .map(({title,url,score}) => ({title,url,score}));
  item.related = related;
  if (related.length) {
    // GitHub Pages serves this project under /gyanbhoomi/, while generated
    // files are stored directly under _site/. Resolve the local file from
    // the same slug used when the article page was first written.
    const articleSlug = `${slugify(item.title)}-${slugify(item.id)}`;
    const pagePath = path.join(OUT, "articles", articleSlug, "index.html");
    let page = await fs.readFile(pagePath, "utf8");
    const links = related.map(r => `<li><a href="${esc(r.url)}">${esc(r.title)}</a></li>`).join("");
    const relatedBlock = `<section class="gb-related"><h2>Related GyanBhoomi articles</h2><ul>${links}</ul></section>`;
    page = page.replace("</article>", `${relatedBlock}</article>`);
    await fs.writeFile(pagePath, page, "utf8");
  }
}

// Generate dictionary pages for every published word, but index only entries
// with a distinct, useful definition and a known part of speech.
function isIndexableDictionaryEntry(entry) {
  const clean = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
  const word = clean(entry?.word);
  const language = clean(entry?.language);
  const translated = clean(entry?.translation);
  const definition = clean(entry?.meaning);
  const pos = clean(entry?.part_of_speech);
  const example = clean(entry?.example);
  const pronunciation = clean(entry?.pronunciation);
  const level = clean(entry?.level);
  // Sitemap eligibility follows GyanBhoomi's core completeness standard.
  // Synonyms/antonyms are optional where not applicable; etymology and audio are optional.
  return word.length > 0 &&
    language.length > 0 &&
    translated.length >= 2 &&
    definition.length >= 40 &&
    definition.toLocaleLowerCase() !== translated.toLocaleLowerCase() &&
    pos.length > 0 &&
    example.length > 0 &&
    pronunciation.length > 0 &&
    level.length > 0;
}
const dictionaryIndex = [];
const indexableDictionaryUrls = new Set();
const dictionaryReviewQueue = [];
const dictionaryRequiredFields = ["word", "language", "translation", "meaning", "part_of_speech", "example", "pronunciation", "level"];
function missingDictionaryFields(entry) {
  const clean = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
  return dictionaryRequiredFields.filter(field => {
    const value = clean(entry?.[field]);
    if (field === "meaning") return value.length < 40 || value.toLocaleLowerCase() === clean(entry?.translation).toLocaleLowerCase();
    if (field === "translation") return value.length < 2;
    return value.length === 0;
  });
}
let dictionaryOffset = 0;
const dictionaryPageSize = 1000;
while (true) {
  const words = dictionaryEntries.slice(dictionaryOffset, dictionaryOffset + dictionaryPageSize);
  for (const entry of words) {
    if (!entry.word) continue;
    const wordId = String(entry.id ?? `${entry.language || "word"}-${entry.word}`);
    const wordSlug = `${slugify(entry.word)}-${slugify(wordId)}`;
    const wordUrl = `${SITE_URL}/dictionary/${wordSlug}/`;
    const wordFolder = path.join(OUT, "dictionary", wordSlug);
    const word = String(entry.word);
    const translation = String(entry.translation || "");
    const meaning = String(entry.meaning || "");
    const example = String(entry.example || "");
    const wordKeywords = extractKeywords(word, `${translation} ${meaning} ${example}`, "");
    const cleanWordKeywords = [...new Set([word, translation, ...wordKeywords].filter(Boolean))].slice(0, 12);
    const wordDescription = shortDescription(`${word}. ${meaning || translation || "Explore this word in the GyanBhoomi dictionary."} ${translation}`, word);
    await fs.mkdir(wordFolder, { recursive: true });
    const termLd = { "@context": "https://schema.org", "@type": "DefinedTerm", name: word, description: meaning || translation || wordDescription, inDefinedTermSet: `${SITE_URL}/#dictionary`, url: wordUrl, inLanguage: entry.language || "en" };
    const wordHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(word)} — Meaning &amp; Translation | GyanBhoomi</title><meta name="description" content="${esc(wordDescription)}"><meta name="keywords" content="${esc([word,translation,...wordKeywords].filter(Boolean).join(", "))}"><meta name="robots" content="${isIndexableDictionaryEntry(entry) ? "index,follow" : "noindex,follow"}"><link rel="canonical" href="${esc(wordUrl)}"><meta property="og:site_name" content="GyanBhoomi"><meta property="og:title" content="${esc(word)} — GyanBhoomi Dictionary"><meta property="og:description" content="${esc(wordDescription)}"><script type="application/ld+json">${JSON.stringify(termLd).replace(/</g,"\\u003c")}</script><style>*{box-sizing:border-box}body{margin:0;background:#f3f1e7;color:#183d35;font:17px/1.75 system-ui,Arial,sans-serif}.top{background:linear-gradient(120deg,#0d332e,#155447);color:#f8e8bd;padding:22px}.wrap{max-width:850px;margin:auto}main{max-width:850px;margin:32px auto;padding:0 16px}.panel{background:#fffdf6;border:1px solid #d8bd78;border-radius:20px;padding:clamp(22px,5vw,42px)}h1{font-size:clamp(32px,6vw,48px);margin:6px 0;color:#17483d}.eyebrow{color:#a67b2f;font-weight:800;letter-spacing:.12em}.translation{font-size:25px;color:#9a7027;font-weight:700}.back{display:inline-block;margin-top:22px;padding:10px 16px;border:1px solid #d8bd78;border-radius:999px;color:#17483d;text-decoration:none;font-weight:700}footer{text-align:center;padding:28px;color:#63766c;font-size:13px}</style></head><body><header class="top"><div class="wrap"><strong>GyanBhoomi · Universal Dictionary</strong></div></header><main><article class="panel"><div class="eyebrow">GYANBHOOMI WORD LIBRARY</div><h1>${esc(word)}</h1>${entry.part_of_speech ? `<p><b>${esc(entry.part_of_speech)}</b></p>` : ""}${translation ? `<p class="translation">${esc(translation)}</p>` : ""}${meaning ? `<h2>Meaning</h2><p>${esc(meaning)}</p>` : ""}${example ? `<h2>Example</h2><p>${esc(example)}</p>` : ""}${entry.pronunciation ? `<p><b>Pronunciation:</b> ${esc(entry.pronunciation)}</p>` : ""}<a class="back" href="${SITE_URL}/#dictionary">Explore more words in GyanBhoomi</a></article></main><footer>© ${new Date().getFullYear()} GyanBhoomi · ज्ञान सबके लिए</footer></body></html>`;
    await fs.writeFile(path.join(wordFolder, "index.html"), wordHtml, "utf8");
    const missingFields = missingDictionaryFields(entry);
    if (missingFields.length === 0) indexableDictionaryUrls.add(wordUrl);
    else dictionaryReviewQueue.push({ id: entry.id ?? null, word, language: entry.language || "", missing_fields: missingFields, review_status: "needs_editorial_completion" });
    dictionaryIndex.push({ word, language: entry.language || "", translation, meaning, url: wordUrl, keywords: cleanWordKeywords });
  }
  if (words.length < dictionaryPageSize) break;
  dictionaryOffset += dictionaryPageSize;
}

// Publish fresh searchable indexes on every build; only approved articles and published dictionary rows are included.
const keywordIndex = articleIndex.map(item => ({ title: item.title, url: item.url, category: item.category, keywords: item.keywords }));
await fs.mkdir(path.join(OUT, "admin"), { recursive: true });
await fs.writeFile(path.join(OUT, "admin", "dictionary-quality-queue.json"), JSON.stringify({
  generatedAt: new Date().toISOString(),
  totalEntries: dictionaryEntries.length,
  eligibleForSitemap: indexableDictionaryUrls.size,
  awaitingEditorialCompletion: dictionaryReviewQueue.length,
  requiredFields: dictionaryRequiredFields,
  optionalFields: ["synonyms", "antonyms", "origin", "audio_pronunciation"],
  queue: dictionaryReviewQueue
}, null, 2), "utf8");
console.log(`Dictionary quality gate: ${indexableDictionaryUrls.size} eligible; ${dictionaryReviewQueue.length} awaiting editorial completion.`);
await fs.writeFile(path.join(OUT, "keyword-index.json"), JSON.stringify({ generatedAt: new Date().toISOString(), articleCount: keywordIndex.length, articles: keywordIndex, dictionaryCount: dictionaryIndex.length, dictionary: dictionaryIndex }, null, 2), "utf8");
for (const entry of dictionaryIndex) if (indexableDictionaryUrls.has(entry.url)) urls.push(entry.url);

// Add every standalone public HTML page copied into the build, not only generated articles.
const excludedPath = /(?:^|\/)(?:admin(?:\.html)?|login|logout|private|drafts|preview|_site|node_modules)(?:\/|$)/i;
const duplicateExportPath = /^downloads\/sleep-science-(?:contribute-ready|original)\.html$/i;
async function addPublicHtmlPages(directory, relative = "") {
  const children = await fs.readdir(directory, { withFileTypes: true });
  for (const child of children) {
    const rel = relative ? path.posix.join(relative, child.name) : child.name;
    if (excludedPath.test(rel) || child.name.startsWith(".")) continue;
    const absolute = path.join(directory, child.name);
    if (child.isDirectory()) { await addPublicHtmlPages(absolute, rel); continue; }
    if (!child.isFile() || !/\.html?$/i.test(child.name) || /^404\.html?$/i.test(child.name)) continue;
    const normalized = rel.split(path.sep).join("/");
    // Dictionary pages are added separately, and only when they pass the full quality gate.
    if (normalized.startsWith("dictionary/")) continue;
    // Every directory index file has one clean public URL: /section/page/.
    // Never expose /index.html variants in the sitemap (including dictionary pages).
    const publicPath = normalized.endsWith("/index.html")
      ? normalized.slice(0, -"index.html".length)
      : normalized === "index.html"
        ? ""
        : normalized;
    const url = publicPath ? `${SITE_URL}/${publicPath}` : `${SITE_URL}/`;

    let html = await fs.readFile(absolute, "utf8");
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1];
    if (!head) continue;

    // Redirect-only aliases are not canonical landing pages. Keep them out of
    // the sitemap and mark them noindex so they cannot compete with destinations.
    const isRedirect = /<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?/i.test(head)
      || /(?:window\.)?location\.(?:replace|assign)\s*\(/i.test(head)
      || /(?:window\.)?location\.href\s*=/i.test(head);
    const robotsTag = head.match(/<meta\b(?=[^>]*\bname\s*=\s*["']robots["'])[^>]*>/i)
      || head.match(/<meta\b(?=[^>]*\bcontent\s*=)[^>]*\bname\s*=\s*["']robots["'][^>]*>/i);
    const robotsContent = robotsTag?.[0].match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1] || "";
    if (isRedirect) {
      if (!/noindex/i.test(robotsContent)) {
        const updatedHead = head.replace(/<\/head\s*>/i, '<meta name="robots" content="noindex,follow">\n</head>');
        html = html.replace(head, updatedHead);
        await fs.writeFile(absolute, html, "utf8");
      }
      continue;
    }

    // Download/export copies are useful files, but should not compete with the
    // canonical article pages in Search.
    if (duplicateExportPath.test(normalized)) {
      if (!/noindex/i.test(robotsContent)) {
        html = html.replace(/<\/head\s*>/i, '<meta name="robots" content="noindex,follow">\n</head>');
        await fs.writeFile(absolute, html, "utf8");
      }
      continue;
    }

    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      || html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      || "GyanBhoomi Knowledge Library";
    const canonicalTag = head.match(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/i);
    const canonicalHref = canonicalTag?.[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    let canonicalUrl = url;
    if (canonicalHref) {
      try { canonicalUrl = new URL(canonicalHref, SITE_URL).href; }
      catch { continue; } // malformed canonical: do not publish this URL in the sitemap
    }
    const normalizeComparable = value => {
      try {
        const parsed = new URL(value);
        parsed.hash = "";
        if (parsed.pathname !== "/" && !/\.[a-z0-9]{1,8}$/i.test(parsed.pathname)) parsed.pathname = parsed.pathname.replace(/\/?$/, "/");
        return parsed.origin + parsed.pathname + parsed.search;
      } catch { return ""; }
    };

    // Only list pages whose canonical is this exact clean public URL.
    // Do not silently rewrite a deliberate canonical pointing elsewhere.
    if (normalizeComparable(canonicalUrl) !== normalizeComparable(url)) continue;

    const tags = [];
    if (!canonicalTag) tags.push(`<link rel="canonical" href="${esc(url)}">`);
    if (!robotsTag) tags.push('<meta name="robots" content="index,follow,max-image-preview:large">');
    if (!/<meta\b[^>]*name=["']description["']/i.test(head)) {
      const description = shortDescription(html, title);
      tags.push(`<meta name="description" content="${esc(description)}">`);
    }
    if (!/<title\b/i.test(head)) tags.push(`<title>${esc(title)} | GyanBhoomi</title>`);
    if (tags.length) {
      html = html.replace(/<\/head\s*>/i, tags.join("\n") + "\n</head>");
      await fs.writeFile(absolute, html, "utf8");
    }
    if (/noindex/i.test(robotsContent)) continue;
    urls.push(url);
  }
}
await addPublicHtmlPages(OUT);
// Normalize every source (articles, dictionary, contributors and copied HTML)
 // before deduplication, so no alternate index.html form can leak into the sitemap.
const normalizeSitemapUrl = value => {
  try {
    const parsed = new URL(String(value));
    if (parsed.origin !== new URL(SITE_URL).origin) return null;
    parsed.search = "";
    parsed.hash = "";
    parsed.pathname = parsed.pathname.replace(/\/index\.html$/i, "/");
    if (parsed.pathname === "/index.html") parsed.pathname = "/";
    if (parsed.pathname !== "/" && !/\.[a-z0-9]{1,8}$/i.test(parsed.pathname)) {
      parsed.pathname = parsed.pathname.replace(/\/?$/, "/");
    }
    return parsed.origin + parsed.pathname;
  } catch {
    return null;
  }
};
const publicUrls = [...new Set(urls.map(normalizeSitemapUrl).filter(Boolean))];

// Keep the sitemap restricted to real, publicly indexable URLs. Generated article
// and dictionary pages already receive their own canonical and index directives.
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  publicUrls.map(url => `  <url><loc>${esc(url)}</loc></url>`).join("\n") +
  `\n</urlset>\n`;
await fs.writeFile(path.join(OUT, "sitemap.xml"), xml, "utf8");

// Add homepage discovery metadata to the generated copy without changing the source homepage.
const homePath = path.join(OUT, "index.html");
let home = await fs.readFile(homePath, "utf8");
const homeDescription = "Explore GyanBhoomi's educational knowledge library: articles, science, technology, history, culture and English-Hindi learning resources.";
if (!home.includes('name="description"')) home = home.replace("<title>GyanBhoomi</title>", `<title>GyanBhoomi | ज्ञान की धरती, दुनिया की धरोहर</title>\n<meta name="description" content="${esc(homeDescription)}">`);
if (!home.includes('rel="canonical"')) home = home.replace("</head>", `<link rel="canonical" href="${SITE_URL}/">\n</head>`);
if (!home.includes('name="robots"')) home = home.replace("</head>", '<meta name="robots" content="index,follow,max-image-preview:large">\n</head>');
if (!home.includes('sitemap.xml')) home = home.replace("</head>", `<link rel="sitemap" type="application/xml" href="${SITE_URL}/sitemap.xml">\n</head>`);
await fs.writeFile(homePath, home, "utf8");

// Build a static legacy article-ID router so old Google-indexed
// article.html?id=<uuid> URLs resolve without depending on a live Supabase request.
const legacyArticleMap = Object.fromEntries(articleIndex.map(item => [String(item.id), item.url]));
const legacyRouterHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Article moved — GyanBhoomi</title><script>const routes=${JSON.stringify(legacyArticleMap)};const id=new URLSearchParams(location.search).get("id");const target=id&&routes[id];if(target){location.replace(target)}else{document.addEventListener("DOMContentLoaded",()=>{document.getElementById("status").textContent="This article link could not be matched. Please use the GyanBhoomi Knowledge Library."})}</script></head><body><main><h1>Opening GyanBhoomi article…</h1><p id="status">Finding the current article page.</p><a href="/">Return to GyanBhoomi</a></main></body></html>`;
await fs.writeFile(path.join(OUT, "article.html"), legacyRouterHtml, "utf8");


console.log(`Generated ${articleIndex.length} approved article pages and ${dictionaryIndex.length} dictionary pages (${indexableDictionaryUrls.size} eligible for indexing); sitemap contains ${publicUrls.length} URLs.`);

// Rebuild trigger: restore pre-Health-article rendering and publish Sleep Science with image elements.

// Rebuild trigger: publish photographic article media and matching image captions.

// Rebuild trigger: publish the expanded BRICS article with 100+ country photographs, GIFs and short clips.

// Article pages use English as the source language; translation is opt-in.

// Rebuild Venus after adding Mercury-standard planetary characteristics and opening chapters.

// Rebuild trigger: approve and publish the completed Jupiter article with 9,000+ words and 45 distinct credited visuals.

// Rebuild trigger: publish the corrected Jupiter TOC, cover sizing, data tables and astronomy/astrology sections.

// Rebuild trigger: publish astronomy and astrology supplements for Mercury, Venus, Earth and Mars.

// Rebuild trigger: polish mobile article presentation, remove repeated metadata and cache NASA inline imagery locally.

// Rebuild trigger: enrich the ISRO chapter with planetary-style hierarchy, comparison tables and three original inline infographics.

// Rebuild trigger: refresh the ISRO article with 9,000+ words, 33 distributed educational visuals and 13 data tables.

// Rebuild trigger: restore the 9,000+ word ISRO chapter and its 50 credited photographs.

// Rebuild trigger: publish the Saturn planetary encyclopedia in the Venus reference layout.

// Rebuild trigger: Saturn encyclopedia expanded to 10,000+ words, 42 NASA image assets, GIF and video.

// Rebuild trigger: Saturn imagery now uses NASA Science CDN source files for local materialization.

// Rebuild trigger: publish Uranus ice-giant encyclopedia with NASA media assets.
