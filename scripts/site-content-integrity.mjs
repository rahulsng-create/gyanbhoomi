import fs from 'node:fs/promises';

const origin = 'https://rahulsng-create.github.io/gyanbhoomi/';
const sitemapUrl = new URL('sitemap.xml', origin);
const response = await fetch(sitemapUrl, {headers:{'User-Agent':'GyanBhoomi-Content-Integrity/1.0'}});
if (!response.ok) throw new Error(`Sitemap request failed: HTTP ${response.status}`);
const xml = await response.text();
const urls = [...xml.matchAll(/<loc>(.*?)<\\/loc>/g)].map(m=>m[1].trim()).filter(Boolean);
if (!urls.length) throw new Error('No URLs found in sitemap.');

const clean = s => String(s||'').replace(/<script[\\s\\S]*?<\\/script>/gi,' ').replace(/<style[\\s\\S]*?<\\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/\\s+/g,' ').trim();
const pick = (html, re) => clean(html.match(re)?.[1]||'');
const now = new Date().toISOString();
const pages=[], errors=[];
for (const raw of urls) {
  try {
    const u = new URL(raw);
    if (u.origin !== new URL(origin).origin) throw new Error('URL outside GyanBhoomi origin');
    const r = await fetch(u,{redirect:'follow',headers:{'User-Agent':'GyanBhoomi-Content-Integrity/1.0'}});
    const html = await r.text();
    const title = pick(html,/<title[^>]*>([\\s\\S]*?)<\\/title>/i);
    const description = pick(html,/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || pick(html,/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const headings = [...html.matchAll(/<h1[^>]*>([\\s\\S]*?)<\\/h1>/gi)].map(m=>clean(m[1])).filter(Boolean);
    const body = clean(html);
    const words = body ? body.split(/\\s+/).length : 0;
    const links = [...html.matchAll(/<a[^>]+href=["']([^"']+)["']/gi)].map(m=>m[1]).filter(x=>/^https?:/i.test(x));
    const sources = [...new Set(links.filter(x=>/(\.gov|\.gov\.|un\.org|worldbank\.org|imf\.org|who\.int|unesco\.org|oecd\.org|data\.europa\.eu|europa\.eu)/i.test(new URL(x).hostname)))];
    const flags=[];
    if(!r.ok)flags.push('http_error');
    if(!title)flags.push('missing_title');
    if(!headings.length)flags.push('missing_h1');
    if(words<250)flags.push('short_or_unrendered_content');
    if(!description)flags.push('missing_meta_description');
    if(!sources.length)flags.push('no_detected_authoritative_outbound_source_links');
    pages.push({url:u.href,status:r.status,title,description,headings,word_count:words,internal_source_links:sources.slice(0,30),external_link_count:links.length,flags,checked_at:now,review_status:'automated_integrity_scan_only'});
  } catch(e) { errors.push({url:raw,error:String(e)}); }
  await new Promise(resolve=>setTimeout(resolve,180));
}
const payload={generated_at:now,scope:'Every URL listed in the GyanBhoomi sitemap',pages_scanned:pages.length,errors:errors.length,policy:'Automated scans identify availability, structural, metadata and source-link signals. They do not prove factual accuracy, freshness or completeness. No article text is automatically rewritten. Factual changes require authoritative source verification and administrator-approved review.',pages,collection_errors:errors};
const dir=new URL('../reports/content-integrity/',import.meta.url);
await fs.mkdir(dir,{recursive:true});
await fs.writeFile(new URL('latest.json',dir),JSON.stringify(payload,null,2)+'\\n');
const lines=['# GyanBhoomi — site-wide content integrity scan','',`Generated: ${now}`,`Pages scanned: ${pages.length}`,`Fetch errors: ${errors.length}`,'','> This is an automated integrity and source-discovery report, not a fact-check certificate. A missing source link does not mean a claim is false. A page with no flags is not guaranteed factually current.','', '## Priority review queue',''];
const priority=pages.filter(p=>p.flags.length).sort((a,b)=>b.flags.length-a.flags.length);
for(const p of priority) lines.push(`- **[${p.title||p.url}](${p.url})** — ${p.flags.join(', ')}; ${p.word_count} words.`);
if(!priority.length)lines.push('- No structural flags detected.');
lines.push('','## Pages scanned','');
for(const p of pages)lines.push(`- [${p.title||p.url}](${p.url}) — HTTP ${p.status}; ${p.word_count} words; ${p.internal_source_links.length} detected authoritative source links.`);
if(errors.length){lines.push('','## Fetch errors','');for(const e of errors)lines.push(`- ${e.url}: ${e.error}`);}
lines.push('','## Required editorial verification hierarchy','1. Official primary sources and national authorities.','2. Treaty organisations and intergovernmental datasets (UN, World Bank, IMF, WHO, UNESCO, FAO, etc.).','3. Peer-reviewed research and specialist datasets.','4. Reputable secondary reporting for discovery and corroboration.','5. Unverified sources are leads only.','', '## Publishing rule','No page is silently changed by this scan. Verified updates must be proposed with source URLs, publication and data-period dates, conflict notes, and administrator approval.');
await fs.writeFile(new URL('review.md',dir),lines.join('\\n')+'\\n');
console.log(`Scanned ${pages.length} sitemap URLs; ${priority.length} pages flagged; ${errors.length} fetch errors.`);
