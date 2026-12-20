(()=>{'use strict';
const cfg={
 china:{name:'China',view:[35.8,103.5],zoom:4},
 india:{name:'India',view:[22.8,79],zoom:4},
 pakistan:{name:'Pakistan',view:[29.5,69.5],zoom:5},
 russia:{name:'Russia',view:[61,95],zoom:3},
 'united-states':{name:'United States',view:[39,-98],zoom:4},
 'north-korea':{name:'North Korea',view:[40.1,127.2],zoom:7}
};
const slug=location.pathname.split('/').filter(Boolean).slice(-1)[0],country=cfg[slug];
if(!country||document.getElementById('gb-country-map-atlas'))return;
const section=document.createElement('section');section.id='gb-country-map-atlas';section.setAttribute('aria-label',country.name+' thematic map atlas');
const css=document.createElement('style');css.textContent=`
#gb-country-map-atlas{margin:26px 0 28px;padding:clamp(15px,2.4vw,25px);background:#fff;border:1px solid #e1e7df;border-radius:18px;box-shadow:0 9px 25px #123b350c;position:relative;z-index:1}
#gb-country-map-atlas .gb-map-head{margin-bottom:13px}
#gb-country-map-atlas .gb-map-kicker{font-size:10px;letter-spacing:1.7px;font-weight:850;color:#a8792b}
#gb-country-map-atlas h2{font:700 clamp(23px,3vw,31px)/1.2 Georgia,serif;color:#123b35;margin:4px 0}
#gb-country-map-atlas p{font-size:13px;color:#66736d;margin:0}
#gb-country-map-atlas .gb-map-tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0 10px}
#gb-country-map-atlas button{border:1px solid #d7e1d7;border-radius:999px;padding:8px 12px;background:#f8faf6;color:#17483f;font-size:12px;font-weight:750;cursor:pointer}
#gb-country-map-atlas button[aria-pressed=true]{background:#17483f;color:#fff;border-color:#17483f}
#gb-country-map-atlas .gb-map-layout{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:12px}
#gb-country-map-atlas #gb-country-map{height:490px;min-height:340px;width:100%;border:1px solid #dfe6df;border-radius:13px;overflow:hidden;background:#edf1ea;z-index:0}
#gb-country-map-atlas .gb-map-side{background:#f8faf6;border:1px solid #e5ebe3;border-radius:12px;padding:13px}
#gb-country-map-atlas .gb-map-side strong{display:block;color:#17483f;font-size:13px;margin-bottom:7px}
#gb-country-map-atlas .gb-map-side ul{margin:0;padding-left:17px;color:#66736d;font-size:12px;line-height:1.6}
#gb-country-map-atlas .gb-map-status{font-size:11px;color:#66736d;margin-top:9px;min-height:30px}
#gb-country-map-atlas .gb-map-legend{font-size:11px;color:#66736d;margin-top:9px}
#gb-country-map-atlas .leaflet-container{font:12px system-ui,sans-serif}
@media(max-width:760px){#gb-country-map-atlas .gb-map-layout{grid-template-columns:1fr}#gb-country-map-atlas #gb-country-map{height:390px;min-height:320px}#gb-country-map-atlas .gb-map-side{padding:10px}}
`;document.head.append(css);
section.innerHTML=`<div class="gb-map-head"><span class="gb-map-kicker">INTERACTIVE GEOGRAPHIC ATLAS</span><h2>${country.name} · Maps by theme</h2><p>Explore administrative boundaries, transport, waterways, forests, terrain and satellite imagery. Zoom and pan to inspect the map.</p></div>
<div class="gb-map-tabs" role="group" aria-label="Map themes">
<button type="button" data-theme="states" aria-pressed="true">States & boundaries</button><button type="button" data-theme="roads" aria-pressed="false">Roads & transport</button><button type="button" data-theme="rivers" aria-pressed="false">Waterways (map detail)</button><button type="button" data-theme="forests" aria-pressed="false">Land cover context</button><button type="button" data-theme="terrain" aria-pressed="false">Terrain</button><button type="button" data-theme="satellite" aria-pressed="false">Satellite</button>
</div><div class="gb-map-layout"><div><div id="gb-country-map" role="application" aria-label="Interactive map of ${country.name}"></div><div class="gb-map-status" role="status" aria-live="polite">Preparing map…</div></div>
<aside class="gb-map-side"><strong id="gb-map-theme-title">States & administrative boundaries</strong><ul id="gb-map-theme-info"><li>Country and regional boundaries</li><li>Zoom and pan to explore</li><li>Switch themes using the controls above</li></ul><div class="gb-map-legend">Map tiles © Esri and OpenStreetMap contributors. Coverage and detail vary by region. Boundaries are for geographic reference and do not determine legal or disputed claims.</div></aside></div>`;
const hero=document.querySelector('.hero,header.hero');const facts=document.querySelector('.facts'),article=document.querySelector('main article,article.content,main');
if(hero)hero.insertAdjacentElement('afterend',section);else if(facts)facts.insertAdjacentElement('afterend',section);else if(article){const h=article.querySelector('h1');(h||article.firstElementChild||article).insertAdjacentElement('afterend',section);}else(document.querySelector('main')||document.body).prepend(section);
function loadLeaflet(){return new Promise((resolve,reject)=>{if(window.L)return resolve();if(document.querySelector('script[data-gb-leaflet]')){const wait=()=>window.L?resolve():setTimeout(wait,100);wait();return;}const cssLink=document.createElement('link');cssLink.rel='stylesheet';cssLink.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(cssLink);const s=document.createElement('script');s.dataset.gbLeaflet='true';s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=()=>reject(Error('Leaflet library could not be loaded'));document.head.append(s);});}
const OSM='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ESRI='https://server.arcgisonline.com/ArcGIS/rest/services/';
const themes={
 states:{title:'Administrative boundary context',desc:['Country borders and administrative boundary context','Regional labels and place names where available','Not a country-specific official state or district boundary dataset'],base:OSM,overlays:[ESRI+'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}']},
 roads:{title:'Roads & transport networks',desc:['Major roads, highways and transport corridors','Railways and transport connections where mapped','Not a live traffic or navigation layer'],base:OSM,overlays:[ESRI+'Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}']},
 rivers:{title:'Waterways · OpenStreetMap map detail',desc:['Waterways visible in the OpenStreetMap base map','River and lake labels depend on local map coverage','This is not a dedicated hydrography dataset or flood-risk layer'],base:OSM,overlays:[]},
 forests:{title:'Land-cover context · Esri topographic map',desc:['General topographic map with vegetation and green-space context','Not a dedicated forest inventory or classified land-cover dataset','Coverage and map styling vary by country and zoom level'],base:ESRI+'World_Topo_Map/MapServer/tile/{z}/{y}/{x}',overlays:[]},
 terrain:{title:'Terrain & physical geography',desc:['Shaded relief, elevation and physical landscape','Mountains, plateaus, plains and coastal forms','Global terrain context; regional detail varies'],base:ESRI+'World_Terrain_Base/MapServer/tile/{z}/{y}/{x}',overlays:[ESRI+'Reference/World_Reference_Overlay/MapServer/tile/{z}/{y}/{x}']},
 satellite:{title:'Satellite imagery',desc:['Satellite and aerial imagery','Coastlines, settlements and landscape patterns','Imagery dates and resolution vary by location'],base:ESRI+'World_Imagery/MapServer/tile/{z}/{y}/{x}',overlays:[ESRI+'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}']}
};
(async()=>{const status=section.querySelector('.gb-map-status'),title=section.querySelector('#gb-map-theme-title'),info=section.querySelector('#gb-map-theme-info');try{await loadLeaflet();const map=L.map('gb-country-map',{scrollWheelZoom:false,preferCanvas:true,worldCopyJump:true}).setView(country.view,country.zoom);let activeLayers=[];let selection=0;
function clear(){activeLayers.forEach(layer=>{if(map.hasLayer(layer))map.removeLayer(layer);});activeLayers=[];}
function setTheme(key){const t=themes[key];if(!t)return;const id=++selection;clear();title.textContent=t.title;info.innerHTML=t.desc.map(x=>'<li>'+x+'</li>').join('');section.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===key)));status.textContent='Loading '+t.title.toLowerCase()+'…';
const base=L.tileLayer(t.base,{maxZoom:19,maxNativeZoom:18,attribution:t.base===OSM?'© OpenStreetMap contributors':'Tiles © Esri',crossOrigin:true,keepBuffer:2});
activeLayers.push(base);base.addTo(map);
let loaded=0,failed=0;const onload=()=>{if(id!==selection)return;loaded++;status.textContent=t.title+' map loaded. Zoom in and pan to explore.';};const onerror=()=>{if(id!==selection)return;failed++;if(loaded===0&&failed>=3)status.textContent='Map tiles are not responding. Check your connection or choose another map theme.';};
base.on('tileload',onload);base.on('tileerror',onerror);
(t.overlays||[]).forEach(url=>{const layer=L.tileLayer(url,{maxZoom:19,maxNativeZoom:18,opacity:0.92,attribution:'Tiles © Esri',crossOrigin:true,keepBuffer:2});activeLayers.push(layer);layer.addTo(map);layer.on('tileerror',()=>{if(id!==selection)return;failed++;if(loaded===0&&failed>=4)status.textContent='Some map details are unavailable; the base map remains visible.';});});
setTimeout(()=>{if(id===selection&&loaded===0)status.textContent='Map is visible; detailed tiles are still loading or may be limited at this zoom level.';map.invalidateSize();},1800);
}
section.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));
setTheme('states');setTimeout(()=>map.invalidateSize(),300);window.addEventListener('resize',()=>map.invalidateSize());
}catch(e){status.textContent='The map library could not load. Check your internet connection and refresh this page.';console.error('[GyanBhoomi map atlas]',e);}})();
})();