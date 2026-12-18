(()=>{'use strict';
const cfg={
 india:{name:'India',iso:'IN',view:[22.8,79.0],zoom:4},
 pakistan:{name:'Pakistan',iso:'PK',view:[29.5,69.5],zoom:5},
 russia:{name:'Russia',iso:'RU',view:[61,95],zoom:3},
 'united-states':{name:'United States',iso:'US',view:[39,-98],zoom:4},
 'north-korea':{name:'North Korea',iso:'KP',view:[40.1,127.2],zoom:7}
};
const slug=location.pathname.split('/').filter(Boolean).slice(-1)[0];
const country=cfg[slug];if(!country)return;
if(document.getElementById('gb-country-map-atlas'))return;
const style=document.createElement('link');style.rel='stylesheet';style.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(style);
const css=document.createElement('style');css.textContent=`
#gb-country-map-atlas{margin:26px 0 28px;padding:clamp(15px,2.4vw,25px);background:#fff;border:1px solid #e1e7df;border-radius:18px;box-shadow:0 9px 25px #123b350c}
#gb-country-map-atlas .gb-map-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:13px}
#gb-country-map-atlas .gb-map-kicker{font-size:10px;letter-spacing:1.7px;font-weight:850;color:#a8792b}
#gb-country-map-atlas h2{font:700 clamp(23px,3vw,31px)/1.2 Georgia,serif;color:#123b35;margin:4px 0}
#gb-country-map-atlas p{font-size:13px;color:#66736d;margin:0}
#gb-country-map-atlas .gb-map-tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0 10px}
#gb-country-map-atlas button{border:1px solid #d7e1d7;border-radius:999px;padding:8px 12px;background:#f8faf6;color:#17483f;font-size:12px;font-weight:750;cursor:pointer}
#gb-country-map-atlas button[aria-pressed=true]{background:#17483f;color:#fff;border-color:#17483f}
#gb-country-map-atlas .gb-map-layout{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:12px}
#gb-country-map-atlas #gb-country-map{height:490px;min-height:340px;border:1px solid #dfe6df;border-radius:13px;overflow:hidden;background:#edf1ea;z-index:0}
#gb-country-map-atlas .gb-map-side{background:#f8faf6;border:1px solid #e5ebe3;border-radius:12px;padding:13px}
#gb-country-map-atlas .gb-map-side strong{display:block;color:#17483f;font-size:13px;margin-bottom:7px}
#gb-country-map-atlas .gb-map-side ul{margin:0;padding-left:17px;color:#66736d;font-size:12px;line-height:1.6}
#gb-country-map-atlas .gb-map-status{font-size:11px;color:#66736d;margin-top:9px;min-height:30px}
#gb-country-map-atlas .gb-map-legend{font-size:11px;color:#66736d;margin-top:9px}
@media(max-width:760px){#gb-country-map-atlas .gb-map-layout{grid-template-columns:1fr}#gb-country-map-atlas #gb-country-map{height:390px}#gb-country-map-atlas .gb-map-side{padding:10px}}
`;document.head.append(css);
const section=document.createElement('section');section.id='gb-country-map-atlas';section.setAttribute('aria-label',country.name+' thematic map atlas');
section.innerHTML=`<div class="gb-map-head"><div><span class="gb-map-kicker">INTERACTIVE GEOGRAPHIC ATLAS</span><h2>${country.name} · Maps by theme</h2><p>Explore transport networks, rivers, forests, administrative divisions and physical geography. Select a theme to change the map layer.</p></div></div>
<div class="gb-map-tabs" role="group" aria-label="Map themes">
<button type="button" data-theme="states" aria-pressed="true">States & boundaries</button><button type="button" data-theme="roads" aria-pressed="false">Roads & transport</button><button type="button" data-theme="rivers" aria-pressed="false">Rivers & waterways</button><button type="button" data-theme="forests" aria-pressed="false">Forests & green cover</button><button type="button" data-theme="terrain" aria-pressed="false">Terrain</button><button type="button" data-theme="satellite" aria-pressed="false">Satellite</button>
</div><div class="gb-map-layout"><div><div id="gb-country-map" role="application" aria-label="Interactive map of ${country.name}"></div><div class="gb-map-status" role="status" aria-live="polite">Loading interactive map…</div></div>
<aside class="gb-map-side"><strong id="gb-map-theme-title">States & administrative boundaries</strong><ul id="gb-map-theme-info"><li>National outline and regional boundaries</li><li>Zoom and pan to explore the country</li><li>Use the layer buttons to switch map themes</li></ul><div class="gb-map-legend">Map data: OpenStreetMap contributors. Satellite and terrain imagery are provided by their respective tile providers. Boundaries are illustrative and may not represent disputed claims.</div></aside></div>`;
const facts=document.querySelector('.facts');if(facts)facts.insertAdjacentElement('afterend',section);else (document.querySelector('main')||document.body).prepend(section);
const themes={
 states:{title:'States & administrative boundaries',desc:['National outline and administrative divisions','State/province boundary lines where mapped','Boundaries are for geographic reference, not legal determination'],query:'way["boundary"="administrative"]["admin_level"="4"];'},
 roads:{title:'Roads & transport networks',desc:['Major roads and selected connecting routes','Primary, secondary and tertiary road classes','Not a live traffic or navigation service'],query:'way["highway"~"motorway|trunk|primary|secondary|tertiary"];'},
 rivers:{title:'Rivers & waterways',desc:['Mapped rivers, streams and canals','Major waterway networks and drainage corridors','Not a hydrological survey or flood map'],query:'way["waterway"~"river|canal|stream"];'},
 forests:{title:'Forests & green cover',desc:['Mapped forest land and natural woodland','Selected green-cover polygons','Not a real-time forest-loss or land-cover assessment'],query:'way["landuse"="forest"];way["natural"="wood"];'},
 terrain:{title:'Terrain & physical geography',desc:['Topographic basemap with relief shading','Mountains, valleys, plains and elevation context','Use the zoom controls for regional detail'],base:'terrain'},
 satellite:{title:'Satellite imagery',desc:['Satellite basemap for visual landscape context','Useful for coastlines, settlements and land patterns','Imagery date and resolution vary by provider'],base:'satellite'}
};
function loadLeaflet(){return new Promise((resolve,reject)=>{if(window.L)return resolve();const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=reject;document.head.append(s);});}
(async()=>{const status=section.querySelector('.gb-map-status'),title=section.querySelector('#gb-map-theme-title'),info=section.querySelector('#gb-map-theme-info');try{await loadLeaflet();const map=L.map('gb-country-map',{scrollWheelZoom:false}).setView(country.view,country.zoom);
const bases={
 streets:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}),
 terrain:L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap contributors · OpenTopoMap'}),
 satellite:L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Tiles © Esri'})
};let active=bases.streets.addTo(map),overlay=null,activeTheme='states';
const endpoints=['https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter'];
const cache=new Map();
async function fetchFeatures(theme){if(cache.has(theme))return cache.get(theme);const spec=themes[theme];const selectors=spec.query.replace(/;$/,'').split(';').map(x=>x+'(area.countryArea);').join('');const q='[out:json][timeout:25];area["ISO3166-1"="'+country.iso+'"]["admin_level"="2"]->.countryArea;('+selectors+');out geom;';let last;for(const endpoint of endpoints){try{const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent(q)});if(!res.ok)throw Error('Map data server returned '+res.status);const json=await res.json();const result=json.elements||[];cache.set(theme,result);return result;}catch(e){last=e;}}throw last||Error('Map data unavailable');}
function toLayer(elements,theme){const group=L.featureGroup();let count=0;for(const el of elements){if(!el.geometry||el.geometry.length<2)continue;const coords=el.geometry.map(p=>[p.lat,p.lon]);let layer;if(theme==='states'){layer=L.polyline(coords,{color:'#b17b2b',weight:2,opacity:.8});}else if(theme==='roads'){layer=L.polyline(coords,{color:el.tags?.highway==='motorway'?'#b54b36':'#d28b35',weight:el.tags?.highway==='motorway'?3:2,opacity:.85});}else if(theme==='rivers'){layer=L.polyline(coords,{color:'#2389bd',weight:el.tags?.waterway==='river'?3:2,opacity:.85});}else{layer=L.polygon(coords,{color:'#39764c',weight:1,fillColor:'#6d9b63',fillOpacity:.35});}if(layer){layer.bindTooltip((el.tags?.name||el.tags?.ref||themes[theme].title)+'');group.addLayer(layer);count++;}}return{group,count};}
async function setTheme(theme){activeTheme=theme;const spec=themes[theme];title.textContent=spec.title;info.innerHTML=spec.desc.map(x=>'<li>'+x+'</li>').join('');section.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===theme)));if(overlay){map.removeLayer(overlay);overlay=null;}const base=spec.base==='terrain'?bases.terrain:spec.base==='satellite'?bases.satellite:bases.streets;if(active!==base){map.removeLayer(active);active=base.addTo(map);}if(spec.query){status.textContent='Loading '+spec.title.toLowerCase()+' from OpenStreetMap…';try{const elements=await fetchFeatures(theme);const made=toLayer(elements,theme);overlay=made.group.addTo(map);status.textContent=made.count+' mapped features displayed. Zoom in for more detail.';}catch(e){status.textContent='This theme is temporarily unavailable from the map-data service. The base map remains available; please try again later.';}}else status.textContent=spec.title+' basemap loaded.';}
section.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));map.whenReady(()=>{setTimeout(()=>map.invalidateSize(),120);setTheme('states');});}catch(e){status.textContent='The interactive map could not load. Check your connection and refresh this country encyclopedia.';}})();
})();