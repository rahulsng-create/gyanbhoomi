import fs from 'node:fs/promises';

const base = new URL('../world-knowledge/', import.meta.url);
const status = JSON.parse(await fs.readFile(new URL('directory-status.json', base), 'utf8'));
const countries = JSON.parse(await fs.readFile(new URL('countries.json', base), 'utf8'));
const published = new Set(status.published || []);
const targets = countries.filter(c => published.has(c.slug));
const categories = [
  'government OR election OR parliament OR president OR law OR court',
  'economy OR inflation OR central bank OR trade OR employment OR budget',
  'diplomacy OR treaty OR border OR conflict OR security OR sanctions',
  'climate OR environment OR earthquake OR flood OR disaster OR energy',
  'health OR education OR science OR technology OR infrastructure OR culture'
];
const all = [];
const errors = [];
for (const country of targets) {
  const countryItems = [];
  for (const topic of categories) {
    const query = `"${country.name}" (${topic})`;
    const url = new URL('https://api.gdeltproject.org/api/v2/doc/doc');
    url.search = new URLSearchParams({query, mode:'ArtList', format:'json', timespan:'7d', maxrecords:'12', sort:'DateDesc'});
    try {
      const response = await fetch(url, {headers:{'User-Agent':'GyanBhoomi-Country-Update-Monitor/1.0 (educational research)'}});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = response.headers.get('content-type') || '';
      if (!type.includes('json')) throw new Error('API did not return JSON');
      const data = await response.json();
      for (const item of data.articles || []) {
        if (!item.url || !item.title) continue;
        countryItems.push({
          country: country.name, slug: country.slug, topic,
          title: item.title, url: item.url, domain: item.domain || '',
          published_at: item.seendate || '', language: item.language || '',
          source_country: item.sourcecountry || '',
          status: 'unverified_candidate',
          review_note: 'Verify against a primary or authoritative source before drafting an encyclopedia change.'
        });
      }
    } catch (error) {
      errors.push({country:country.name, topic, error:String(error)});
    }
    // GDELT requests are deliberately spaced to respect its published throttling guidance.
    await new Promise(resolve => setTimeout(resolve, 6000));
  }
  const seen = new Set();
  for (const item of countryItems) {
    if (!seen.has(item.url)) { seen.add(item.url); all.push(item); }
  }
}
const now = new Date().toISOString();
const payload = {
  generated_at: now,
  monitoring_window: '7 days',
  country_count: targets.length,
  candidate_count: all.length,
  policy: 'No encyclopedia page is edited automatically. All candidates require source verification, editorial review and explicit admin approval.',
  candidates: all,
  collection_errors: errors
};
const out = new URL('../world-knowledge/updates/', import.meta.url);
await fs.mkdir(out, {recursive:true});
await fs.writeFile(new URL('candidates.json', out), JSON.stringify(payload, null, 2) + '\n');
const esc = value => String(value || '').replaceAll('|','\\|').replaceAll('\n',' ');
const lines = [
  '# Country intelligence — admin review queue',
  '',
  `Generated: ${now}`,
  `Countries monitored: ${targets.length}`,
  `Unverified candidate reports: ${all.length}`,
  '',
  '> **NOT PUBLISHED.** These are discovery leads from GDELT news monitoring, not verified facts. Confirm dates and claims with official records or other authoritative primary sources. Do not copy headlines as encyclopedia facts.',
  '',
  '## Review checklist',
  '- [ ] Confirm event and dates from an official / primary source',
  '- [ ] Corroborate consequential claims independently',
  '- [ ] Assess country impact and affected encyclopedia section',
  '- [ ] Draft neutral, dated, sourced encyclopedia text',
  '- [ ] Check for duplicate, outdated or misleading coverage',
  '- [ ] Admin approval before merging/publishing',
  '',
  '## Candidate reports',
  ''
];
for (const country of targets) {
  const items = all.filter(x => x.slug === country.slug);
  lines.push(`### ${country.name} (${items.length})`, '');
  for (const item of items) lines.push(`- **[${esc(item.title)}](${item.url})** — ${esc(item.domain)} · ${esc(item.published_at)} · ${esc(item.language)}. Topic scan: ${esc(item.topic)}.`);
  if (!items.length) lines.push('- No candidate reports returned in this scan.');
  lines.push('');
}
if (errors.length) {
  lines.push('## Collection errors', '');
  for (const e of errors) lines.push(`- ${esc(e.country)} — ${esc(e.topic)}: ${esc(e.error)}`);
  lines.push('');
}
lines.push('Data discovery: [GDELT Project](https://www.gdeltproject.org/). GDELT coverage is not exhaustive and does not establish truth.');
await fs.writeFile(new URL('review-queue.md', out), lines.join('\n') + '\n');
console.log(`Prepared ${all.length} unverified candidates for ${targets.length} published countries; ${errors.length} collection errors.`);
