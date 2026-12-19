(function(){
"use strict";
const root=document.querySelector("#encyclopedia")||document.querySelector("#article")||document.querySelector("main article")||document.querySelector("article");
if(!root||document.getElementById("gb-country-framework"))return;
const all=[...root.querySelectorAll("h2,h3")].filter(h=>h.textContent.trim()&&!h.closest("nav"));
const h2s=all.filter(h=>h.tagName==="H2");
if(!h2s.length)return;
function slug(s){return s.toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"chapter";}
h2s.forEach((h,i)=>{if(!h.id)h.id="gb-country-"+slug(h.textContent)+"-"+i;});
const standards=[
["Country overview, identity & quick facts",/overview|identity|at-a-glance|key facts|basic country profile|national symbols|country profile/i],
["Location, territory & borders",/location|territor|neighbour|neighbor|border|extent|position|maritime/i],
["Physical geography & landscapes",/physical geography|geography|landform|mountain|river|lake|coast|terrain|watershed|water system/i],
["Climate, weather & seasons",/climate|weather|season|rainfall|temperature|monsoon/i],
["Environment, ecosystems & biodiversity",/environment|biodiversity|ecosystem|wildlife|forest|conservation|natural resource|protected area/i],
["Population, demography & settlement",/population|demograph|people|urban|settlement|migration|density/i],
["History, eras & timeline",/history|historical|timeline|prehistory|civilisation|civilization|dynasty|empire|independence|revolution|colonial/i],
["Government, constitution & politics",/government|constitution|politic|parliament|president|judiciar|administration|election|state structure/i],
["Administrative divisions & regions",/states|provinces|regions|territories|administrative|federal subject|district|regional geography/i],
["Cities, towns & human settlements",/cities|city|urban centre|towns|capital|metropolitan|settlement/i],
["Economy, trade & development",/economy|economic|development|gdp|trade|finance|banking|industry|market/i],
["Agriculture & food systems",/agriculture|farming|crops|food system|livestock|fisheries|food security/i],
["Industry, energy & natural resources",/industry|industrial|energy|mineral|oil|gas|manufactur|resources|electricity/i],
["Transport, infrastructure & communications",/transport|infrastructure|rail|road|aviation|port|communication|telecom|logistics/i],
["People, society & social structure",/society|social|communities|ethnic|diaspora|gender|family|labour|livelihood/i],
["Languages, literature & knowledge traditions",/language|literature|writing|script|oral tradition|knowledge tradition/i],
["Culture, arts & everyday life",/culture|arts|food|festival|custom|heritage|tradition|music|dance|architecture/i],
["Religion, philosophy & belief",/religion|belief|faith|philosoph/i],
["Education, science & technology",/education|science|technology|research|space|university|innovation/i],
["Health, medicine & wellbeing",/health|medicine|healthcare|wellbeing|public health/i],
["Defence, security & emergency management",/defence|defense|military|armed forces|security|emergency|disaster management/i],
["Foreign policy, diplomacy & international relations",/foreign|international relation|diplom|geopolit|treaty|sanction/i],
["Tourism, heritage & travel",/tourism|unesco|monument|attraction|travel|heritage site/i],
["Sports, recreation & national pastimes",/sport|recreation|olympic|athlete/i],
["Media, communication & information",/media|press|broadcast|journalism|information access/i],
["Law, rights & justice",/law|rights|justice|court|legal system|human rights/i],
["National milestones, records & global significance",/achievement|milestone|record|global significance|notable|national identity/i],
["Contemporary issues & future outlook",/contemporary|current affairs|future|challenges|outlook|prospects/i],
["General knowledge, facts & glossary",/general knowledge|\\bgk\\b|facts|glossary|frequently asked|quick reference|statistical reference/i],
["Quiz, assessment & learning resources",/quiz|questions|assessment|flashcard|study guide|knowledge check/i],
["Sources, methodology & annexures",/source|reference|bibliograph|methodology|annex|appendix|update policy|further reading/i]
];
const host=document.createElement("section");
host.id="gb-country-framework";
host.setAttribute("aria-label","Standard country encyclopedia chapter framework");
host.innerHTML='<div class="gbcf-head"><div><span class="gbcf-kicker">GYANBHOOMI · STANDARD COUNTRY STRUCTURE</span><h2>Explore this country</h2><p>Browse the complete country framework and jump directly to available chapters.</p></div><div class="gbcf-count"><b id="gbcf-present">0</b><span>of 31 topic areas have a matching chapter heading</span></div></div><label class="gbcf-search-label" for="gbcf-search">Find a chapter or subtopic</label><input id="gbcf-search" type="search" placeholder="Search geography, rivers, history, economy…" autocomplete="off"><div class="gbcf-summary" id="gbcf-summary"></div><div class="gbcf-groups" id="gbcf-groups"></div><p class="gbcf-note">A topic is marked available when a matching heading exists. This is a navigation and coverage aid, not a quality score or proof that the topic is fully researched. Topics without a matching heading are identified as areas to develop.</p>';
const style=document.createElement("style");
style.textContent='#gb-country-framework{margin:18px 0 24px;padding:clamp(14px,2.2vw,22px);border:1px solid #d8e4d9;border-radius:18px;background:linear-gradient(145deg,#fff,#f3f8f3);color:#20312b;scroll-margin-top:90px}#gb-country-framework .gbcf-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}#gb-country-framework .gbcf-kicker{font-size:10px;letter-spacing:1.5px;font-weight:850;color:#a8792b}#gb-country-framework h2{font:700 clamp(22px,3vw,27px)/1.2 Georgia,serif;color:#123b35;border:0;padding:0;margin:5px 0 6px}#gb-country-framework .gbcf-head p{margin:0;color:#66736d;font-size:13px}#gb-country-framework .gbcf-count{display:flex;align-items:center;gap:8px;padding:9px 12px;border:1px solid #e4d6b4;background:#fffaf0;border-radius:12px;color:#66501f;font-size:11px;max-width:205px}#gb-country-framework .gbcf-count b{font:700 24px Georgia,serif;color:#123b35}#gb-country-framework .gbcf-search-label{display:block;margin:16px 0 5px;color:#174b40;font-size:12px;font-weight:800}#gbcf-search{width:100%;padding:12px 14px;border:1px solid #cbdccf;border-radius:11px;background:#fff;color:#20312b;font:inherit;font-size:14px;outline-offset:2px}#gbcf-search:focus{border-color:#b58b42;outline:2px solid #e8b65b55}#gb-country-framework .gbcf-summary{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}#gb-country-framework .gbcf-summary span{font-size:10px;padding:5px 9px;border-radius:99px;background:#e8f1e9;color:#174b40}#gb-country-framework .gbcf-summary span.pending{background:#f6f0e3;color:#806127}#gb-country-framework .gbcf-groups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:10px}#gb-country-framework .gbcf-card{min-width:0;padding:11px 12px;border:1px solid #dfe8df;border-radius:12px;background:#fff}#gb-country-framework .gbcf-card.pending{background:#fbfaf6;border-style:dashed;border-color:#d8c9a8}#gb-country-framework .gbcf-cardtop{display:flex;align-items:flex-start;gap:8px;justify-content:space-between}#gb-country-framework .gbcf-card strong{font-size:12px;line-height:1.35;color:#174b40}#gb-country-framework .gbcf-status{flex:none;font-size:9px;font-weight:800;letter-spacing:.2px;color:#216b47;background:#e7f4e9;padding:4px 6px;border-radius:99px}#gb-country-framework .pending .gbcf-status{color:#85652c;background:#f4ead4}#gb-country-framework .gbcf-links{display:grid;gap:4px;margin-top:8px}#gb-country-framework .gbcf-links a{display:block;color:#465c52;font-size:11px;line-height:1.4;text-decoration:none;padding:4px 0;border-top:1px solid #edf1ed}#gb-country-framework .gbcf-links a:hover{color:#9a702a;text-decoration:underline}#gb-country-framework .gbcf-empty{grid-column:1/-1;padding:14px;color:#66736d;font-size:13px}#gb-country-framework .gbcf-note{margin-top:13px;font-size:10px;line-height:1.5;color:#66736d}@media(max-width:640px){#gb-country-framework .gbcf-groups{grid-template-columns:1fr}#gb-country-framework .gbcf-count{max-width:none}}';
document.head.appendChild(style);
const groups=host.querySelector("#gbcf-groups"),summary=host.querySelector("#gbcf-summary");
const records=standards.map(([label,re])=>{
 const hits=h2s.filter(h=>re.test(h.textContent));
 const subs=hits.map(h=>{const start=all.indexOf(h),next=h2s[h2s.indexOf(h)+1],end=next?all.indexOf(next):all.length;return {h,children:all.slice(start+1,end).filter(x=>x.tagName==="H3")};});
 return {label,hits,subs};
});
const present=records.filter(x=>x.hits.length).length;
host.querySelector("#gbcf-present").textContent=present;
summary.innerHTML='<span>'+present+' topic areas represented</span><span class="pending">'+(31-present)+' areas to assess or develop</span><span>'+h2s.length+' chapter headings detected</span>';
function render(query){
 const q=(query||"").trim().toLowerCase();groups.replaceChildren();let shown=0;
 records.forEach(rec=>{
  const matches=rec.subs.filter(x=>(rec.label+" "+x.h.textContent+" "+x.children.map(y=>y.textContent).join(" ")).toLowerCase().includes(q));
  if(q&&!matches.length)return;
  if(!q&&!rec.hits.length||(!q&&rec.hits.length)){}
  const card=document.createElement("section");card.className="gbcf-card"+(rec.hits.length?"":" pending");
  const top=document.createElement("div");top.className="gbcf-cardtop";
  const title=document.createElement("strong");title.textContent=rec.label;
  const status=document.createElement("span");status.className="gbcf-status";status.textContent=rec.hits.length?"CHAPTER FOUND":"TO DEVELOP";
  top.append(title,status);card.append(top);
  const links=document.createElement("div");links.className="gbcf-links";
  if(rec.hits.length){
   const entries=q?matches:rec.subs;
   entries.forEach(({h,children})=>{
    const a=document.createElement("a");a.href="#"+h.id;a.textContent=h.textContent.trim();links.append(a);
    if(q){children.filter(x=>x.textContent.toLowerCase().includes(q)).forEach(ch=>{const sub=document.createElement("a");sub.href="#"+ch.id;if(!ch.id)ch.id="gb-country-"+slug(ch.textContent);sub.textContent="↳ "+ch.textContent.trim();links.append(sub);});}
   });
  }else{
   const note=document.createElement("span");note.style.cssText="font-size:11px;color:#7b776b;margin-top:7px";note.textContent="No dedicated matching heading found yet.";links.append(note);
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