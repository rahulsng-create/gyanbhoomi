(function(){
"use strict";
const root=document.querySelector("#encyclopedia")||document.querySelector("#article")||document.querySelector("main article")||document.querySelector("main");
if(!root||document.getElementById("gb-country-framework"))return;
const headings=[...root.querySelectorAll("h2,h3,h4")].filter(h=>h.textContent.trim()&&!h.closest("nav"));
if(!headings.length)return;
function slug(s){return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"chapter";}
headings.forEach((h,i)=>{if(!h.id)h.id="gb-country-"+slug(h.textContent)+"-"+i;});
const standards=[
["Country overview, identity & quick facts",/\b(country overview|overview and identity|basic country profile|at[- ]a[- ]glance|key facts|national symbols|country profile|state identity)\b/i],
["Location, territory & borders",/\b(location|territor(y|ies)|neighbou?r(ing)? states?|borders?|boundary|extent|geographic position|maritime|exclusive economic zone|eez)\b/i],
["Physical geography & landscapes",/\b(geography|physical regions?|landforms?|mountains?|highlands?|plateaus?|plains|rivers?|drainage basins?|lakes?|coasts?|terrain|watersheds?|water systems?)\b/i],
["Climate, weather & seasons",/\b(climate|weather|seasons?|rainfall|temperature|monsoon|precipitation|drought|climate risk)\b/i],
["Environment, ecosystems & biodiversity",/\b(environment|biodiversity|ecosystems?|biomes?|wildlife|forests?|conservation|protected areas?|national parks|ecological|climate change)\b/i],
["Population, demography & settlement",/\b(population|demograph(y|ic)|urbanisation|urbanization|settlements?|migration|density|census|age structure)\b/i],
["History, eras & timeline",/\b(history|historical|timeline|prehistory|civilisations?|civilizations?|dynast(y|ies)|empires?|independence|revolution|colonial|ancient|medieval|postwar|chronology)\b/i],
["Government, constitution & politics",/\b(government|constitution(al)?|politic(s|al)?|parliament|president|judiciar(y|ies)|administration|elections?|executive|legislature|public institutions|party system)\b/i],
["Administrative divisions & regions",/\b(administrative divisions?|states and territories|states, territories|provinces|federal subjects|regions|districts|counties|municipalities|regional geography|local government)\b/i],
["Cities, towns & human settlements",/\b(cities|city|towns|capital city|metropolitan|urban centres?|urban centers?|major settlements|historic cities|selected major cities)\b/i],
["Economy, trade & development",/\b(econom(y|ic)|trade|gdp|finance|banking|public finance|markets?|economic development|exports?|imports?|currency)\b/i],
["Agriculture & food systems",/\b(agriculture|farming|crops|food systems?|livestock|fisheries|aquaculture|food security|rural economy|rural livelihoods)\b/i],
["Industry, energy & natural resources",/\b(industr(y|ial)|energy|minerals?|oil|gas|manufactur(e|ing)|natural resources|electricity|mining|power systems?)\b/i],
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
["General knowledge, facts & glossary",/\b(general knowledge|gk|facts|glossary|quick reference|essential facts|statistical reference|at a glance)\b/i],
["Quiz, assessment & learning resources",/\b(quiz|questions|assessment|flashcards?|study guide|knowledge check|learning resources|revision)\b/i],
["Sources, methodology & annexures",/\b(sources?|references?|bibliograph(y|ies)|methodolog(y|ies)|annex(ure)?s?|appendi(x|ces)|update policy|further reading|research method)\b/i]
];
const host=document.createElement("section");
host.id="gb-country-framework";
host.setAttribute("aria-label","Standard country encyclopedia chapter framework");
host.innerHTML='<div class="gbcf-head"><div><span class="gbcf-kicker">GYANBHOOMI · STANDARD COUNTRY STRUCTURE</span><h2>Explore this country</h2><p>Browse the 31-part country framework and jump to matching chapters or subtopics.</p></div><div class="gbcf-count"><b id="gbcf-present">0</b><span>of 31 topic areas have matching headings</span></div></div><label class="gbcf-search-label" for="gbcf-search">Find a chapter or subtopic</label><input id="gbcf-search" type="search" placeholder="Search geography, rivers, history, economy…" autocomplete="off"><div class="gbcf-summary" id="gbcf-summary"></div><div class="gbcf-groups" id="gbcf-groups"></div><p class="gbcf-note">A matching heading confirms navigation coverage only. It does not certify that the chapter is complete, accurate or sufficiently researched. Topics without a heading remain visible as gaps; review the content depth separately.</p>';
const style=document.createElement("style");
style.textContent='#gb-country-framework{margin:18px 0 24px;padding:clamp(14px,2.2vw,22px);border:1px solid #d8e4d9;border-radius:18px;background:linear-gradient(145deg,#fff,#f3f8f3);color:#20312b;scroll-margin-top:90px}#gb-country-framework .gbcf-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}#gb-country-framework .gbcf-kicker{font-size:10px;letter-spacing:1.5px;font-weight:850;color:#a8792b}#gb-country-framework h2{font:700 clamp(22px,3vw,27px)/1.2 Georgia,serif;color:#123b35;border:0;padding:0;margin:5px 0 6px}#gb-country-framework .gbcf-head p{margin:0;color:#66736d;font-size:13px}#gb-country-framework .gbcf-count{display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid #e4d6b4;background:#fffaf0;border-radius:12px;color:#66501f;font-size:11px;max-width:205px}#gb-country-framework .gbcf-count b{font:700 24px Georgia,serif;color:#123b35}#gb-country-framework .gbcf-search-label{display:block;margin:16px 0 5px;color:#174b40;font-size:12px;font-weight:800}#gbcf-search{width:100%;padding:12px 14px;border:1px solid #cbdccf;border-radius:11px;background:#fff;color:#20312b;font:inherit;font-size:14px;outline-offset:2px}#gbcf-search:focus{border-color:#b58b42;outline:2px solid #e8b65b55}#gb-country-framework .gbcf-summary{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}#gb-country-framework .gbcf-summary span{font-size:10px;padding:5px 9px;border-radius:99px;background:#e8f1e9;color:#174b40}#gb-country-framework .gbcf-summary span.pending{background:#f6f0e3;color:#806127}#gb-country-framework .gbcf-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:10px}#gb-country-framework .gbcf-card{min-width:0;padding:11px 12px;border:1px solid #dfe8df;border-radius:12px;background:#fff}#gb-country-framework .gbcf-card.pending{background:#fbfaf6;border-style:dashed;border-color:#d8c9a8}#gb-country-framework .gbcf-cardtop{display:flex;align-items:flex-start;gap:8px;justify-content:space-between}#gb-country-framework .gbcf-card strong{font-size:12px;line-height:1.35;color:#174b40}#gb-country-framework .gbcf-status{flex:none;font-size:9px;font-weight:800;letter-spacing:.2px;color:#216b47;background:#e7f4e9;padding:4px 6px;border-radius:99px}#gb-country-framework .pending .gbcf-status{color:#85652c;background:#f4ead4}#gb-country-framework .gbcf-links{display:grid;gap:4px;margin-top:8px}#gb-country-framework .gbcf-links a{display:block;color:#465c52;font-size:11px;line-height:1.4;text-decoration:none;padding:4px 0;border-top:1px solid #edf1ed}#gb-country-framework .gbcf-links a:hover{color:#9a702a;text-decoration:underline}#gb-country-framework .gbcf-empty{grid-column:1/-1;padding:14px;color:#66736d;font-size:13px}#gb-country-framework .gbcf-note{margin-top:13px;font-size:10px;line-height:1.5;color:#66736d}@media(max-width:640px){#gb-country-framework .gbcf-groups{grid-template-columns:1fr}#gb-country-framework .gbcf-count{max-width:none}}';
document.head.appendChild(style);
const groups=host.querySelector("#gbcf-groups"),summary=host.querySelector("#gbcf-summary");
const records=standards.map(([label,re])=>({label,hits:headings.filter(h=>re.test(h.textContent.trim()))}));
const present=records.filter(x=>x.hits.length).length;
host.querySelector("#gbcf-present").textContent=present;
summary.innerHTML='<span>'+present+' topic areas with heading coverage</span><span class="pending">'+(31-present)+' topics without a matching heading</span><span>'+headings.length+' headings and subheadings indexed</span>';
function render(query){
 const q=(query||"").trim().toLowerCase();groups.replaceChildren();let shown=0;
 records.forEach(rec=>{
  const hits=rec.hits.filter(h=>(rec.label+" "+h.textContent).toLowerCase().includes(q));
  if(q&&!hits.length&&!rec.label.toLowerCase().includes(q))return;
  const card=document.createElement("section");card.className="gbcf-card"+(rec.hits.length?"":" pending");
  const top=document.createElement("div");top.className="gbcf-cardtop";
  const title=document.createElement("strong");title.textContent=rec.label;
  const status=document.createElement("span");status.className="gbcf-status";status.textContent=rec.hits.length?"HEADING FOUND":"ADD CHAPTER";
  top.append(title,status);card.append(top);
  const links=document.createElement("div");links.className="gbcf-links";
  if(rec.hits.length){
   const visible=q?hits:rec.hits;
   visible.slice(0,8).forEach(h=>{const a=document.createElement("a");a.href="#"+h.id;a.textContent=(h.tagName==="H3"||h.tagName==="H4"?"↳ ":"")+h.textContent.trim();links.append(a);});
   if(!q&&rec.hits.length>8){const more=document.createElement("span");more.style.cssText="font-size:10px;color:#66736d";more.textContent="+"+(rec.hits.length-8)+" more matching headings";links.append(more);}
  }else{
   const note=document.createElement("span");note.style.cssText="font-size:11px;color:#7b776b;margin-top:7px";note.textContent="No matching heading detected in this country page.";links.append(note);
  }
  card.append(links);groups.append(card);shown++;
 });
 if(!shown){const empty=document.createElement("div");empty.className="gbcf-empty";empty.textContent="No matching chapter or subtopic. Try a broader keyword.";groups.append(empty);}
}
render("");
host.querySelector("#gbcf-search").addEventListener("input",e=>render(e.target.value));
const tabs=document.querySelector(".tabs");
if(tabs)tabs.insertAdjacentElement("afterend",host);else root.insertAdjacentElement("beforebegin",host);
})();