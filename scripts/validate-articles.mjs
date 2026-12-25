import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const articlesRoot = path.join(root, "_site", "reader", "articles");
const standardPath = "docs/GYANBHOOMI-ARTICLE-STANDARD.md";

async function walk(dir) {
  let entries;
  try { entries = await fs.readdir(dir, { withFileTypes: true }); }
  catch { return []; }
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.name === "index.html") files.push(full);
  }
  return files;
}

const files = await walk(articlesRoot);
let warnings = 0;
for (const file of files) {
  const html = await fs.readFile(file, "utf8");
  // Redirect aliases are not article content and should not enter editorial QA counts.
  if (/noindex\\s*,\\s*follow/i.test(html)) continue;
  const body = html.match(/<div class="body">([\s\S]*?)<\/div>\s*<\/article>/i)?.[1] || html;
  const text = body.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, " and ").replace(/\s+/g, " ").trim();
  const words = text.split(" ").filter(Boolean).length;
  const images = (body.match(/<img\b/gi) || []).length;
  const h2 = (body.match(/<h2\b/gi) || []).length;
  const refs = /<(?:h2|h3)[^>]*>[^<]*(?:references|sources|further reading|bibliography)/i.test(body);
  const flags = [];
  if (words < 2500) flags.push("under 2,500 words");
  if (images < 10) flags.push("under 10 inline images");
  if (h2 < 6) flags.push("under 6 main sections");
  if (!refs) flags.push("references/further reading not detected");
  if (flags.length) {
    warnings++;
    console.warn("[EDITORIAL REVIEW] " + path.relative(root, file) + ": " + flags.join("; "));
  }
}
console.log("[EDITORIAL REVIEW] Checked " + files.length + " article pages; " + warnings + " need editorial review. Standard: " + standardPath);
