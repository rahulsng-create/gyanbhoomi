(function(){
"use strict";
const root=document.querySelector("#encyclopedia")||document.querySelector("#article")||document.querySelector("main article")||document.querySelector("main");
if(!root||document.getElementById("gb-country-framework"))return;
const hs=[...root.querySelectorAll("h2,h3,h4")].filter(h=>h.textContent.trim()&&!h.closest("nav"));
const chapters=[];let current=null;
hs.forEach((h,i)=>{if(!h.id)h.id="gb-country-"+h.textContent.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,65)+"-"+i;
 if(h.tagName==="H2"){current={h,children:[]};chapters.push(current);}else if(current)current.children.push(h);});
if(!chapters.length)return;
const standards=[
["Country overview, identity & quick facts",/\b(country overview|overview and identity|basic country profile|at[- ]a[- ]glance|key facts|national symbols|country profile|state identity)\b/i],
["Location, territory & borders",/\b(location|territor(y|ies)|neighbou?r(ing)? (countries|states)|borders?|boundary|extent|geographic position|maritime|exclusive economic zone|eez)\b/i],
["Physical geography & landscapes",/\b(geography|physical regions?|landforms?|mountains?|highlands?|plateaus?|plains|rivers?|drainage basins?|lakes?|coasts?|terrain|watersheds?|water systems?)\b/i],
["Climate, weather & seasons",/\b(climate|weather|seasons?|rainfall|temperature|monsoon|precipitation|drought)\b/i],
["Environment, ecosystems & biodiversity",/\b(environment|biodiversity|ecosystems?|biomes?|wildlife|forests?|conservation|protected areas?|national parks|ecological)\b/i],
["Population, demography & settlement",/\b(population|demograph(y|ic)|urbanisation|urbanization|migration|density|census|age structure|major urban centres?|major urban centers?)\b/i],
["History, eras & timeline",/\b(history|historical|timeline|prehistory|civilisations?|civilizations?|dynast(y|ies)|empires?|independence|revolution|colonial|ancient|medieval|postwar|chronology)\b/i],
["Government, constitution & politics",/\b(government|constitution(al)?|politic(s|al)?|parliament|president|judiciar(y|ies)|administration|elections?|executive|legislature|public institutions|party system)\b/i],
["Administrative divisions & regions",/\b(administrative divisions?|states and territories|states, territories|provinces|federal subjects|regions|districts|counties|municipalities|regional geography|local government)\b/i],
["Cities, towns & human settlements",/\b(cities|city|towns|capital city|metropolitan|urban centres?|urban centers?|major settlements|historic cities|selected major cities)\b/i],
["Economy, trade & development",/\b(econom(y|ic)|trade|gdp|finance|banking|public finance|markets?|economic development|exports?|imports?|currency)\b/i],
["Agriculture & food systems",/\b(agriculture|farming|crops|food systems?|livestock|fisheries|aquaculture|food security|rural economy|rural livelihoods)\b/i],
["Industry, energy & natural resources",/\b(industr(y|ial)|energy|minerals?|oil|gas|manufactur(e|ing)|natural resources|mining|power systems?)\b/i],
["Transport, infrastructure & communications",/\b(transport|infrastructure|railways?|roads?|aviation|airports?|shipping|ports?|communications?|telecommunications|logistics|connectivity)\b/i],
["People, society & social structure",/\b(societ(y|ies)|social structure|social support|communities|ethnic|diaspora|gender|famil(y|ies)|labou?r|livelihoods|daily life|quality of life|indigenous nations)\b/i],
["Languages, literature & knowledge traditions",/\b(languages?|literature|writing systems?|scripts?|oral traditions?|knowledge traditions?|linguistic|literary)\b/i],
["Culture, arts & everyday life",/\b(culture|arts?|food|cuisine|festivals?|customs?|traditions?|music|dance|architecture|crafts?|performing arts|cultural heritage)\b/i],
["Religion, philosophy & belief",/\b(religion|religious|philosoph(y|ies)|belief(s)?|faith|spiritual)\b/i],
["Education, science & technology",/\b(education|science|technology|research|space|universit(y|ies)|innovation|scientific|engineering|digital systems)\b/i],
["Health, medicine & wellbeing",/\b(health|medicine|healthcare|wellbeing|well-being|public health|medical|sanitation|health system)\b/i],
["Defence, security & emergency management",/\b(defen[cs]e|military|armed forces|security|emergency|disaster management|civil protection|nuclear policy)\b/i],
["Foreign policy, diplomacy & international relations",/\b(foreign policy|international relations|diplomac(y|ies)|geopolitic(s)?|treaties|sanctions|international organisations|international organizations|regional order)\b/i],
["Tourism, heritage & travel",/\b(tourism|unesco|monuments?|attractions?|travel|heritage sites?|responsible travel|historic places|destinations?)\b/i],
["Sports, recreation & national pastimes",/\b(sports?|recreation|olympic|athletes?|pastimes?|leisure)\b/i],
["Media, communication & information",/\b(media|press|broadcast(ing)?|journalism|information access|news agencies|communication environment)\b/i],
["Law, rights & justice",/\b(law|rights|justice|courts?|legal system|human rights|rule of law|judicial)\b/i],
["National milestones, records & global significance",/\b(achievements?|milestones?|records?|global significance|notable achievements|national days|world records|major contributions)\b/i],
["Contemporary issues & future outlook",/\b(contemporary|current affairs|future|challenges|outlook|prospects|development priorities|current issues)\b/i],
["General knowledge, facts & glossary",/\b(general knowledge|gk|facts|glossary|quick reference|essential facts|statistical reference)\b/i],
["Quiz, assessment & learning resources",/\b(quiz|questions|assessment|flashcards?|study guide|knowledge check|learning resources|revision)\b/i],
["Sources, methodology & annexures",/\b(sources?|references?|bibliograph(y|ies)|methodolog(y|ies)|annex(ure)?s?|appendi(x|ces)|update policy|further reading|research method)\b/i]
];
const mediaNodes=[...root.querySelectorAll("img,picture,figure,video,iframe,audio,canvas,svg")].filter(el=>!el.closest("#gb-country-framework,[aria-hidden='true'],.icon,.fa,.fas,.far,.fab"));
function mediaBetween(start,end){return mediaNodes.filter(el=>{const after=!!(start.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING);const beforeEnd=!end||!!(end.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_PRECEDING);return after&&beforeEnd;});}
const records=standards.map(([label,re])=>{
 const matches=chapters.map((ch,i)=>({ch,children:ch.children.filter(h=>re.test(h.textContent.trim())),media:mediaBetween(ch.h,chapters[i+1]?.h)})).filter(x=>re.test(x.ch.h.textContent.trim())||x.children.length);
 return {label,matches,mediaCount:matches.reduce((n,x)=>n+x.media.length,0)};
});
const host=document.createElement("section");host.id="gb-country-framework";host.setAttribute("aria-label","Standard country encyclopedia chapter framework");
host.innerHTML='<div class="gbcf-head"><div class="gbcf-intro"><span class="gbcf-kicker">GYANBHOOMI · STANDARD COUNTRY STRUCTURE</span><h2>Explore this country</h2><p>Browse the 31-part country framework and jump directly to relevant chapters or subtopics.</p></div><div class="gbcf-count"><b id="gbcf-present">0</b><span>of 31 topic areas have matching headings</span></div></div><label class="gbcf-search-label" for="gbcf-search">Find a chapter or subtopic</label><input id="gbcf-search" type="search" placeholder="Search geography, rivers, history, economy…" autocomplete="off"><div class="gbcf-summary" id="gbcf-summary"></div><div class="gbcf-groups" id="gbcf-groups"></div><p class="gbcf-note">Topics are matched within their own chapter and subchapters, not against unrelated headings elsewhere. A heading match indicates navigation coverage only; it does not certify completeness, accuracy or research depth.</p>';
const style=document.createElement("style");
style.textContent='#gb-country-framework,#gb-country-framework *{box-sizing:border-box}#gb-country-framework{display:block;clear:both;width:100%;max-width:100%;min-width:0;overflow:hidden;margin:18px 0 24px;padding:clamp(14px,2.2vw,22px);border:1px solid #d8e4d9;border-radius:18px;background:linear-gradient(145deg,#fff,#f3f8f3);color:#20312b;scroll-margin-top:90px}#gb-country-framework .gbcf-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;min-width:0}#gb-country-framework .gbcf-intro{flex:1 1 240px;min-width:0}#gb-country-framework .gbcf-kicker{font-size:10px;letter-spacing:1.5px;font-weight:850;color:#a8792b}#gb-country-framework h2{font:700 clamp(22px,3vw,27px)/1.2 Georgia,serif;color:#123b35;border:0;padding:0;margin:5px 0 6px}#gb-country-framework .gbcf-head p{margin:0;color:#66736d;font-size:13px}#gb-country-framework .gbcf-count{display:flex;align-items:center;gap:8px;flex:0 1 205px;min-width:0;padding:9px 12px;border:1px solid #e4d6b4;background:#fffaf0;border-radius:12px;color:#66501f;font-size:11px}#gb-country-framework .gbcf-count b{font:700 24px Georgia,serif;color:#123b35}#gb-country-framework .gbcf-search-label{display:block;margin:16px 0 5px;color:#174b40;font-size:12px;font-weight:800}#gb-country-framework #gbcf-search{display:block;width:100%;max-width:100%;min-width:0;padding:12px 14px;border:1px solid #cbdccf;border-radius:11px;background:#fff;color:#20312b;font:inherit;font-size:14px;outline-offset:2px}#gb-country-framework #gbcf-search:focus{border-color:#b58b42;outline:2px solid #e8b65b55}#gb-country-framework .gbcf-summary{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}#gb-country-framework .gbcf-summary span{font-size:10px;padding:5px 9px;border-radius:99px;background:#e8f1e9;color:#174b40}#gb-country-framework .gbcf-summary span.pending{background:#f6f0e3;color:#806127}#gb-country-framework .gbcf-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:10px;width:100%;min-width:0}#gb-country-framework .gbcf-card{display:block;min-width:0;width:100%;padding:11px 12px;border:1px solid #dfe8df;border-radius:12px;background:#fff}#gb-country-framework .gbcf-card.pending{background:#fbfaf6;border-style:dashed;border-color:#d8c9a8}#gb-country-framework .gbcf-cardtop{display:flex;align-items:flex-start;gap:8px;justify-content:space-between;min-width:0}#gb-country-framework .gbcf-card strong{font-size:12px;line-height:1.35;color:#174b40;min-width:0;overflow-wrap:anywhere}#gb-country-framework .gbcf-status{flex:none;font-size:9px;font-weight:800;letter-spacing:.2px;color:#216b47;background:#e7f4e9;padding:4px 6px;border-radius:99px}#gb-country-framework .pending .gbcf-status{color:#85652c;background:#f4ead4}#gb-country-framework .gbcf-links{display:grid;gap:0;margin-top:8px;min-width:0}#gb-country-framework .gbcf-links a{display:block;min-width:0;max-width:100%;color:#465c52;font-size:11px;line-height:1.4;text-decoration:none;padding:6px 0;border-top:1px solid #edf1ed;overflow-wrap:anywhere;word-break:normal;white-space:normal}#gb-country-framework .gbcf-links a:hover{color:#9a702a;text-decoration:underline}#gb-country-framework .gbcf-empty{grid-column:1/-1;padding:14px;color:#66736d;font-size:13px}#gb-country-framework .gbcf-media{margin-top:8px;padding:5px 7px;border-radius:7px;font-size:9px;line-height:1.4}#gb-country-framework .gbcf-media.has-media{color:#216b47;background:#eaf4ec}#gb-country-framework .gbcf-media.no-media{color:#89662a;background:#f8f0df;border:1px dashed #dfc99c}#gb-country-framework .gbcf-note{margin-top:13px;font-size:10px;line-height:1.5;color:#66736d;overflow-wrap:anywhere}@media(max-width:900px),(hover:none) and (pointer:coarse){#gb-country-framework{padding:14px 12px}#gb-country-framework .gbcf-groups{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px;width:100%!important}#gb-country-framework .gbcf-card{width:100%!important;max-width:100%!important}#gb-country-framework .gbcf-head{display:block}#gb-country-framework .gbcf-count{margin-top:10px;max-width:100%;width:100%}#gb-country-framework .gbcf-card{padding:11px 12px}}';
document.head.appendChild(style);
const groups=host.querySelector("#gbcf-groups"),summary=host.querySelector("#gbcf-summary");
const present=records.filter(r=>r.matches.length).length;host.querySelector("#gbcf-present").textContent=present;
const mediaCovered=records.filter(r=>r.mediaCount>0).length,mediaTotal=records.reduce((n,r)=>n+r.mediaCount,0);summary.innerHTML='<span>'+present+' topic areas with heading coverage</span><span class="pending">'+(31-present)+' topics without a matching heading</span><span>'+hs.length+' headings and subheadings indexed</span><span class="'+(mediaCovered===31?'':'pending')+'">'+mediaCovered+' topic areas with media · '+mediaTotal+' media elements detected</span>';
function render(query){const q=(query||"").trim().toLowerCase();groups.replaceChildren();let shown=0;
 records.forEach(rec=>{const matched=rec.matches.filter(x=>(rec.label+" "+x.ch.h.textContent+" "+x.children.map(h=>h.textContent).join(" ")).toLowerCase().includes(q));if(q&&!matched.length)return;
 const card=document.createElement("section");card.className="gbcf-card"+(rec.matches.length?"":" pending");
 const top=document.createElement("div");top.className="gbcf-cardtop";const title=document.createElement("strong");title.textContent=rec.label;const status=document.createElement("span");status.className="gbcf-status";status.textContent=rec.matches.length?"HEADING FOUND":"ADD CHAPTER";top.append(title,status);card.append(top);
 const mediaBadge=document.createElement("div");mediaBadge.className="gbcf-media "+(rec.mediaCount?"has-media":"no-media");mediaBadge.textContent=rec.mediaCount?(rec.mediaCount+" media element(s) detected"):"MEDIA NEEDED · add relevant image, map, chart or illustration";card.append(mediaBadge);
 const links=document.createElement("div");links.className="gbcf-links";
 if(rec.matches.length){const visible=q?matched:rec.matches;visible.forEach(({ch,children})=>{const a=document.createElement("a");a.href="#"+ch.h.id;a.textContent=ch.h.textContent.trim();links.append(a);const sub=children.filter(h=>!q||h.textContent.toLowerCase().includes(q));sub.slice(0,10).forEach(h=>{const s=document.createElement("a");s.href="#"+h.id;s.textContent="↳ "+h.textContent.trim();links.append(s);});});}
 else{const note=document.createElement("span");note.style.cssText="font-size:11px;color:#7b776b;margin-top:7px";note.textContent="No matching heading detected in this country page.";links.append(note);}
 card.append(links);groups.append(card);shown++;});
 if(!shown){const empty=document.createElement("div");empty.className="gbcf-empty";empty.textContent="No matching chapter or subtopic. Try a broader keyword.";groups.append(empty);}
}
render("");host.querySelector("#gbcf-search").addEventListener("input",e=>render(e.target.value));
/* Add real, attributable chapter media from Wikimedia Commons where a section has none. */
const countrySlug=location.pathname.split("/").filter(Boolean).pop()||"";
const countryNames={"india":"India","russia":"Russia","pakistan":"Pakistan","united-states":"United States","north-korea":"North Korea"};
const countryName=countryNames[countrySlug]||document.querySelector("h1")?.textContent?.replace(/encyclopedia/i,"").trim()||"";
const mediaStyle=document.createElement("style");
mediaStyle.textContent='.gb-country-media{display:block;max-width:780px;margin:16px auto 20px;padding:0;border:1px solid #dce6dd;border-radius:14px;overflow:hidden;background:#f8faf7}.gb-country-media img{display:block;width:100%;max-height:430px;object-fit:cover;background:#e8eee9}.gb-country-media figcaption{padding:8px 11px;font-size:11px;line-height:1.5;color:#53655b}.gb-country-media a{color:#17604c;text-decoration:underline}.gb-country-media .gbcm-loading{padding:14px;color:#65766d;font-size:12px}.gb-country-media .gbcm-error{padding:12px;color:#806127;font-size:12px}';
document.head.appendChild(mediaStyle);
function sectionHasMedia(h,next){
 let el=h.nextElementSibling;
 while(el&&el!==next){if(el.matches("img,picture,figure,video,iframe,audio,canvas,svg")||el.querySelector?.("img,picture,figure,video,iframe,audio,canvas,svg"))return true;el=el.nextElementSibling;}
 return false;
}
function insertAfterFirstParagraph(h,fig,next){
 let el=h.nextElementSibling,last=h;
 while(el&&el!==next){if(el.tagName==="P"){last=el;break;}last=el;el=el.nextElementSibling;}
 last.insertAdjacentElement("afterend",fig);
}
function cleanTopic(s){return s.replace(/^\s*\d+(?:\.\d+)*[.)]?\s*/,"").replace(/[–—:]/g," ").replace(/\s+/g," ").trim().slice(0,90);}
function updateMediaCard(topic,caption){
 const card=[...host.querySelectorAll(".gbcf-card")].find(x=>x.querySelector(".gbcf-cardtop strong")?.textContent===topic);
 if(!card)return;
 let badge=card.querySelector(".gbcf-media");
 if(!badge){badge=document.createElement("div");badge.className="gbcf-media";card.insertBefore(badge,card.querySelector(".gbcf-links"));}
 badge.className="gbcf-media has-media";badge.textContent=caption||"1 relevant image added to chapter";
}
function loadCommonsMedia(h,topic,next){
 const title=cleanTopic(h.textContent);
 const figure=document.createElement("figure");figure.className="gb-country-media";figure.dataset.topic=topic;
 const loading=document.createElement("div");loading.className="gbcm-loading";loading.textContent="Finding a relevant, freely licensed visual…";figure.append(loading);
 insertAfterFirstParagraph(h,figure,next);
 const query=countryName+" "+title;
 const api="https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent("filetype:bitmap "+query)+"&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1100&format=json&origin=*";
 fetch(api).then(r=>{if(!r.ok)throw new Error("Commons search unavailable");return r.json();}).then(data=>{
  const pages=Object.values(data.query?.pages||{});const page=pages[0];const info=page?.imageinfo?.[0];
  if(!info||!info.thumburl)throw new Error("No suitable freely licensed image returned");
  const meta=info.extmetadata||{};
  const plain=x=>(x?.value||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
  const license=plain(meta.LicenseShortName)||"See file licence";
  const artist=plain(meta.Artist)||"Creator listed on source page";
  const description=plain(meta.ImageDescription)||page.title.replace(/^File:/,"").replace(/_/g," ");
  const img=document.createElement("img");img.loading="lazy";img.decoding="async";img.src=info.thumburl;img.alt=description+" — "+countryName;
  img.addEventListener("error",()=>{figure.remove();},{once:true});
  const caption=document.createElement("figcaption");
  const label=document.createTextNode(description+" · "+artist+" · "+license+" · ");
  const link=document.createElement("a");link.href=info.descriptionurl||("https://commons.wikimedia.org/wiki/"+encodeURIComponent(page.title.replace(/ /g,"_")));link.target="_blank";link.rel="noopener noreferrer";link.textContent="Source & licence";
  caption.append(label,link);figure.replaceChildren(img,caption);
  updateMediaCard(topic,"1 relevant image · "+license);
 }).catch(()=>{
  figure.remove();
 });
}
const mainH2=chapters.map(x=>x.h);
mainH2.forEach((h,i)=>{
 const next=mainH2[i+1]||null;
 if(!sectionHasMedia(h,next)){const topicRecord=records.find(r=>r.matches.some(m=>m.ch.h===h));loadCommonsMedia(h,topicRecord?.label||h.textContent.trim(),next);}
});
const tabs=document.querySelector(".tabs");if(tabs)tabs.insertAdjacentElement("afterend",host);else root.insertAdjacentElement("beforebegin",host);
})();