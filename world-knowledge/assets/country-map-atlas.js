(()=>{'use strict';
const cfg={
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
#gb-country-map-atlas{margin:26px 0 28px;padding:clamp(15px,2.4vw,25px);background:#fff;border:1px solid #e1e7df;border-radius:18px;box-shadow:0 9px 25px #123b350c}
#gb-country-map-atlas .gb-map-head{margin-bottom:13px}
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
section.innerHTML=`<div class="gb-map-head"><span class="gb-map-kicker">INTERACTIVE GEOGRAPHIC ATLAS</span><h2>${country.name} · Maps by theme</h2><p>Switch between dedicated geographic map layers. Zoom and pan to explore regions, networks and landscapes.</p></div>
<div class="gb-map-tabs" role="group" aria-label="Map themes">
<button type="button" data-theme="states" aria-pressed="true">States & boundaries</button><button type="button" data-theme="roads" aria-pressed="false">Roads & transport</button><button type="button" data-theme="rivers" aria-pressed="false">Rivers & waterways</button><button type="button" data-theme="forests" aria-pressed="false">Forests & land cover</button><button type="button" data-theme="terrain" aria-pressed="false">Terrain</button><button type="button" data-theme="satellite" aria-pressed="false">Satellite</button>
</div><div class="gb-map-layout"><div><div id="gb-country-map" role="application" aria-label="Interactive map of ${country.name}"></div><div class="gb-map-status" role="status" aria-live="polite">Loading map…</div></div>
<aside class="gb-map-side"><strong id="gb-map-theme-title">States & administrative boundaries</strong><ul id="gb-map-theme-info"><li>Country and regional boundaries</li><li>Zoom and pan to explore</li><li>Switch themes using the controls above</li></ul><div class="gb-map-legend">Map imagery and geographic layers © Esri; map data © OpenStreetMap contributors where applicable. Boundaries are for reference and may not represent disputed claims.</div></aside></div>`;
const facts=document.querySelector('.facts');if(facts)facts.insertAdjacentElement('afterend',section);else(document.querySelector('main')||document.body).prepend(section);
const cssLink=document.createElement('link');cssLink.rel='stylesheet';cssLink.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(cssLink);
function loadLeaflet(){return new Promise((resolve,reject)=>{if(window.L)return resolve();const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=resolve;s.onerror=()=>reject(Error('Leaflet library could not be loaded'));document.head.append(s);});}
const themes={
 states:{title:'States & administrative boundaries',desc:['National and regional boundary lines','Place names and administrative context','For geographic reference, not legal determination'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'},
 roads:{title:'Roads & transport networks',desc:['Major roads, highways and transport corridors','Road hierarchy and settlement connections','Not a live traffic or navigation layer'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'},
 rivers:{title:'Rivers & waterways',desc:['Mapped rivers, lakes and waterways','Hydrographic features and drainage context','Not a flood forecast or hydrological survey'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Hydro_Reference/MapServer/tile/{z}/{y}/{x}'},
 forests:{title:'Forests & land cover',desc:['Land-cover patterns and vegetated areas','Forest and green-cover context where mapped','Not a real-time forest-loss monitoring product'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Land_Cover/MapServer/tile/{z}/{y}/{x}'},
 terrain:{title:'Terrain & physical geography',desc:['Relief, elevation and physical landscape','Mountains, plateaus, plains and valleys','Useful for understanding landforms'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}'},
 satellite:{title:'Satellite imagery',desc:['Satellite and aerial imagery','Visual landscape, coastlines and settlements','Imagery dates and resolution vary by location'],url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'}
};
(async()=>{const status=section.querySelector('.gb-map-status'),title=section.querySelector('#gb-map-theme-title'),info=section.querySelector('#gb-map-theme-info');try{await loadLeaflet();const map=L.map('gb-country-map',{scrollWheelZoom:false,preferCanvas:true}).setView(country.view,country.zoom);let active=null;
function setTheme(key){const t=themes[key];if(!t)return;title.textContent=t.title;info.innerHTML=t.desc.map(x=>'<li>'+x+'</li>').join('');section.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.theme===key)));if(active)map.removeLayer(active);active=L.tileLayer(t.url,{maxZoom:18,attribution:'Tiles © Esri',crossOrigin:true,tileSize:256}).addTo(map);status.textContent=t.title+' map selected. Loading map tiles…';let failed=0;active.on('tileerror',()=>{failed++;if(failed>=3)status.textContent='This map layer is temporarily unavailable. Try another map theme or refresh later.';});active.once('load',()=>{status.textContent=t.title+' map loaded. Zoom in and pan to explore.';});}
section.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));setTheme('states');setTimeout(()=>map.invalidateSize(),250);
}catch(e){status.textContent='The interactive map library could not load. Check your internet connection and refresh this page.';}})();
})();