(function(){
"use strict";
const root=document.querySelector("#encyclopedia")||document.querySelector("main article")||document.querySelector("article");
if(!root||document.getElementById("gb-country-framework"))return;
const h2s=[...root.querySelectorAll("h2")].filter(h=>h.textContent.trim()&&!h.closest("nav"));
if(!h2s.length)return;
const rules=[
["Country overview & identity",/overview|identity|at-a-glance|key facts|basic country profile|national symbols/i],
["Location & territory",/location|territor|neighbour|border|extent|position/i],
["Physical geography",/physical geography|geography|landform|mountain|river|lake|coast|terrain|watershed/i],
["Climate & weather",/climate|weather|season|rainfall|temperature/i],
["Environment & biodiversity",/environment|biodiversity|ecosystem|wildlife|forest|conservation|natural resource/i],
["Population & settlement",/population|demograph|people|urban|settlement|migration|language/i],
["History & timeline",/history|historical|timeline|prehistory|civilisation|dynasty|empire|independence|revolution/i],
["Government & constitution",/government|constitution|politic|parliament|president|judiciar|legal|administration|election/i],
["Administrative divisions & regions",/states|provinces|regions|territories|administrative|federal subject|district/i],
["Cities & human settlements",/cities|city|urban centre|towns|capital|metropolitan/i],
["Economy & development",/economy|economic|development|gdp|trade|finance|banking/i],
["Agriculture & food systems",/agriculture|farming|crops|food system|livestock|fisheries/i],
["Industry, energy & resources",/industry|industrial|energy|mineral|oil|gas|manufactur|resources/i],
["Transport & infrastructure",/transport|infrastructure|rail|road|aviation|port|communication|telecom/i],
["People & society",/society|social|communities|ethnic|demographic|diaspora|gender/i],
["Languages & literature",/language|literature|writing|script|oral tradition/i],
["Culture & everyday life",/culture|arts|food|festival|custom|heritage|tradition|music|dance/i],
["Religion & belief",/religion|belief|faith|philosoph/i],
["Education, science & technology",/education|science|technology|research|space|university|innovation/i],
["Health & wellbeing",/health|medicine|healthcare|wellbeing|public health/i],
["Defence & security",/defence|defense|military|armed forces|security|emergency/i],
["Foreign policy & diplomacy",/foreign|international relation|diplom|geopolit|treaty/i],
["Tourism & heritage",/tourism|unesco|monument|attraction|travel|heritage site/i],
["Sports & recreation",/sport|recreation|olympic|athlete/i],
["Media & communication",/media|press|broadcast|journalism|communication/i],
["Law, rights & justice",/law|rights|justice|court|legal system|human rights/i],
["Milestones & global significance",/achievement|milestone|record|global significance|notable/i],
["Contemporary issues & future",/contemporary|current affairs|future|challenges|outlook|prospects/i],
["Facts, glossary & learning",/general knowledge|\\bgk\\b|facts|glossary|frequently asked|quick reference/i],
["Quiz & assessment",/quiz|questions|assessment|flashcard/i],
["Sources & methodology",/source|reference|bibliograph|methodology|annex|appendix|update policy/i]
];
function slug(s){return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"chapter";}
h2s.forEach((h,i)=>{if(!h.id)h.id="gb-country-"+slug(h.textContent)+"-"+i;});
const matched=new Map();
rules.forEach(([label,re])=>{
 const hits=h2s.filter(h=>re.test(h.textContent));
 if(hits.length)matched.set(label,hits);
});
const host=document.createElement("section");host.id="gb-country-framework";host.setAttribute("aria-label","Country encyclopedia chapter navigator");
host.innerHTML='<div class="gbcf-head"><div><span class="gbcf-kicker">COUNTRY KNOWLEDGE LIBRARY</span><h2>Explore this country</h2><p>Find a chapter, topic or subject in this encyclopedia.</p></div><div class="gbcf-count"><b>'+matched.size+'</b><span>of 31 topic areas represented by headings</span></div></div><label class="gbcf-search-label" for="gbcf-search">Search chapters</label><input id="gbcf-search" type="search" placeholder="Try history, rivers, economy, culture…" autocomplete="off"><div class="gbcf-groups" id="gbcf-groups"></div><p class="gbcf-note">Topic coverage reflects headings currently present on this page; it does not certify that every topic is fully researched or complete.</p>';
const style=document.createElement("style");
style.textContent='#gb-country-framework{margin:18px 0 22px;padding:18px;border:1px solid #dce6dc;border-radius:16px;background:linear-gradient(145deg,#fff,#f6faf5);scroll-margin-top:90px}#gb-country-framework .gbcf-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}#gb-country-framework .gbcf-kicker{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#a8792b}#gb-country-framework h2{font:700 24px/1.2 Georgia,serif;color:#123b35;border:0;padding:0;margin:4px 0 5px}#gb-country-framework p{margin:0;color:#66736d;font-size:13px}#gb-country-framework .gbcf-count{display:flex;align-items:center;gap:8px;padding:8px 11px;border:1px solid #e7d8b5;background:#fffaf0;border-radius:12px;color:#66501f;font-size:11px;max-width:190px}#gb-country-framework .gbcf-count b{font:700 22px Georgia,serif;color:#123b35}#gb-country-framework .gbcf-search-label{display:block;margin:16px 0 5px;color:#174b40;font-size:12px;font-weight:800}#gbcf-search{width:100%;padding:12px 14px;border:1px solid #cfded1;border-radius:10px;background:#fff;color:#20312b;font:inherit;font-size:14px;outline-offset:2px}#gbcf-search:focus{border-color:#b58b42;outline:2px solid #e8b65b55}#gb-country-framework .gbcf-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}#gb-country-framework .gbcf-item{display:block;min-width:0;padding:10px 11px;border:1px solid #e1e9e0;border-radius:10px;background:#fff;text-decoration:none;color:#174b40;font-size:12px;font-weight:700}#gb-country-framework .gbcf-item:hover{border-color:#c9a15a;background:#fffaf0}#gb-country-framework .gbcf-item small{display:block;margin-top:3px;color:#77827b;font-size:10px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gb-country-framework .gbcf-empty{grid-column:1/-1;padding:12px;color:#66736d;font-size:13px}#gb-country-framework .gbcf-note{margin-top:12px;font-size:10px}@media(max-width:620px){#gb-country-framework{padding:14px}#gb-country-framework .gbcf-groups{grid-template-columns:1fr}#gb-country-framework .gbcf-count{max-width:none}}';
document.head.appendChild(style);
const groups=host.querySelector("#gbcf-groups");
function render(q){
 const query=(q||"").trim().toLowerCase();groups.replaceChildren();let count=0;
 matched.forEach((hits,label)=>{
  const filtered=hits.filter(h=>(label+" "+h.textContent).toLowerCase().includes(query));
  if(query&&!label.toLowerCase().includes(query)&&!filtered.length)return;
  const chosen=filtered.length?filtered:hits;
  chosen.forEach(h=>{
   const a=document.createElement("a");a.className="gbcf-item";a.href="#"+h.id;
   const title=document.createElement("span");title.textContent=label;
   const sub=document.createElement("small");sub.textContent=h.textContent.trim();
   a.append(title,sub);groups.append(a);count++;
  });
 });
 if(!count){const empty=document.createElement("div");empty.className="gbcf-empty";empty.textContent="No matching chapter found. Try another keyword.";groups.append(empty);}
}
render("");host.querySelector("#gbcf-search").addEventListener("input",e=>render(e.target.value));
const tabs=document.querySelector(".tabs");
if(tabs)tabs.insertAdjacentElement("afterend",host);else root.insertAdjacentElement("beforebegin",host);
})();