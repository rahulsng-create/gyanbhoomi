const endpoint = 'https://opqgrhfweyppcxvzkttp.supabase.co/rest/v1/rpc/get_approved_country_intelligence_drafts';
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!key) throw new Error('Missing SUPABASE_PUBLISHABLE_KEY repository variable.');
const response = await fetch(endpoint, {method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:'{}'});
if (!response.ok) throw new Error('Supabase approved-draft export failed: HTTP '+response.status+' '+(await response.text()).slice(0,500));
const rows = await response.json();
if (!Array.isArray(rows)) throw new Error('Unexpected approved-draft response.');
const fs = await import('node:fs/promises');
const path = await import('node:path');
const root = 'world-knowledge/updates/approved-drafts';
await fs.rm(root,{recursive:true,force:true});
await fs.mkdir(root,{recursive:true});
const safe = s => String(s||'country').normalize('NFKD').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'country';
const esc = s => String(s||'').replaceAll('|','\\|').replaceAll('\n',' ');
const index = ['# Approved country encyclopedia drafts','','> These drafts were approved in the GyanBhoomi admin console. They are submitted for a final GitHub editorial review and are **not automatically applied to live encyclopedia pages**.',''];
for (const row of rows) {
  const slug=safe(row.slug||row.country);
  const hash=Buffer.from(row.source_url).toString('base64url').slice(0,12);
  const folder=path.join(root,slug);
  await fs.mkdir(folder,{recursive:true});
  const file=path.join(folder,hash+'.md');
  const content = [
    '# '+row.country+': '+row.title,'',
    '- **Country:** '+row.country,
    '- **Topic:** '+(row.topic||'Not specified'),
    '- **Discovery source:** '+(row.source_url||'Not supplied'),
    '- **Source domain:** '+(row.domain||'Not supplied'),
    '- **Published date:** '+(row.published_at||'Not supplied'),
    '- **Primary verification:** '+row.verification_url,
    '- **Admin review date:** '+(row.reviewed_at||'Not supplied'),
    '',
    '## Admin evidence notes','',
    row.notes||'No notes supplied.',
    '',
    '## Proposed encyclopedia revision','',
    row.draft||'',
    '',
    '> Editorial status: Admin-approved draft. Verify citations and determine the exact insertion point before merging.'
  ].join('\n')+'\n';
  await fs.writeFile(file,content);
  index.push('- **'+esc(row.country)+' — '+esc(row.title)+'**: [Review draft](./'+slug+'/'+hash+'.md) · [Original report]('+row.source_url+') · [Verification]('+row.verification_url+')');
}
if (!rows.length) index.push('No approved drafts are currently ready for editorial review.');
await fs.writeFile(path.join(root,'README.md'),index.join('\n')+'\n');
console.log('Exported '+rows.length+' admin-approved draft(s) into '+root+'.');
