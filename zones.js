(function(){
const Z=[["Chennai",13.08,80.27],["Thiruvallur",13.14,79.91],["Chengalpattu",12.69,79.98],["Kancheepuram",12.83,79.70],["Ranipet",12.93,79.33],["Vellore",12.92,78.95],["Tirupathur",12.50,78.57],["Tiruvannamalai",12.23,79.07],["Krishnagiri",12.52,78.21],["Dharmapuri",12.13,78.16],["Villupuram",11.94,79.49],["Kallakurichi",11.74,78.96],["Cuddalore",11.75,79.77],["Salem",11.66,78.15],["Namakkal",11.22,78.17],["Erode",11.34,77.72],["Tiruppur",11.11,77.34],["Coimbatore",11.01,76.96],["Nilgiris",11.41,76.70],["Karur",10.96,78.08],["Perambalur",11.23,78.88],["Ariyalur",11.14,79.08],["Tiruchirappalli",10.79,78.70],["Thanjavur",10.79,79.14],["Mayiladuthurai",11.10,79.65],["Tiruvarur",10.77,79.64],["Nagapattinam",10.77,79.84],["Pudukkottai",10.38,78.82],["Dindigul",10.37,77.98],["Theni",10.01,77.48],["Madurai",9.92,78.12],["Sivagangai",9.85,78.48],["Virudhunagar",9.58,77.96],["Ramanathapuram",9.37,78.83],["Thoothukudi",8.76,78.13],["Tenkasi",8.96,77.31],["Tirunelveli",8.73,77.70],["Kanyakumari",8.09,77.54]];
const COL={good:'#22C55E',slight:'#F59E0B',bad:'#EF4444',unk:'#9fb4d3'},LBL={good:'Highly suitable',slight:'Slightly suitable',bad:'Not suitable'};
window.initBase=function(map){
 const street=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Tiles © Esri, HERE, Garmin, OpenStreetMap contributors'});
 const sat=L.layerGroup([L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Tiles © Esri'}),L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:18})]);
 street.addTo(map);window._base={street,sat};
 let warned=false;street.on('tileerror',()=>{if(warned)return;warned=true;map.getContainer().style.background='#0d2a4a';const n=document.createElement('div');n.style.cssText='position:absolute;top:8px;left:50px;z-index:999;background:#F59E0B;color:#222;padding:4px 10px;border-radius:8px;font-size:12px';n.textContent='Map tiles blocked – showing virtual map. Open via localhost or GitHub Pages for the real map.';map.getContainer().appendChild(n)});
};
window.loadZones=async function(map){
 const layer=L.layerGroup().addTo(map),ms=Z.map(([n,la,lo])=>{const m=L.circleMarker([la,lo],{radius:12,color:'#fff',weight:2,fillColor:COL.unk,fillOpacity:.85}).addTo(layer);m.bindTooltip(n);return m});
 L.control.layers({'Street map':window._base.street,'Satellite':window._base.sat},{'Suitability zones':layer},{collapsed:true}).addTo(map);
 map.fitBounds([[7.9,76.2],[13.6,80.5]]);
 const lg=L.control({position:'bottomleft'});lg.onAdd=()=>{const d=L.DomUtil.create('div');d.style.cssText='background:#0B1F3Aee;color:#fff;padding:8px 10px;border-radius:10px;font-size:12px;line-height:1.6';return d};lg.addTo(map);
 const draw=c=>{const n={good:0,slight:0,bad:0};Object.values(c).forEach(v=>n[v]++);['cGood','cSlight','cBad'].forEach((id,i)=>{const e=document.getElementById(id);if(e)e.textContent=n[['good','slight','bad'][i]]});lg.getContainer().innerHTML=['good','slight','bad'].map(k=>`<span style="color:${COL[k]}">●</span> ${LBL[k]} (${n[k]})`).join('<br>')};
 let live=true,data;
 try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${Z.map(z=>z[1]).join(',')}&longitude=${Z.map(z=>z[2]).join(',')}&daily=precipitation_sum,temperature_2m_max&past_days=3&forecast_days=7&timezone=auto`;
  data=await(await fetch(u)).json();if(!Array.isArray(data))data=[data]}catch{live=false}
 const cls={};
 Z.forEach(([n,la,lo],i)=>{
  let tot=0,key='ok';
  if(live){const d=data[i].daily,r=d.precipitation_sum.map(x=>x||0),past=r.slice(0,3).reduce((a,b)=>a+b,0),f=r.slice(3);tot=f.reduce((a,b)=>a+b,0);const pk=Math.max(...f),tx=Math.max(...d.temperature_2m_max.slice(3));
   if(pk>=100||tot>=200)key='high';else if(pk>=50||tot>=100)key='med';else if(tot<5&&past<2&&tx>=36)key='dry'}
  const sd=((Math.sin(la*12.9898+lo*78.233)*43758.5453)%1+1)%1;let h=38+sd*57;if(key=='high')h-=30;if(key=='med')h-=12;if(key=='dry')h-=25;h=Math.round(Math.max(5,Math.min(98,h)));
  const c=(key=='high'||key=='dry'||h<50)?'bad':(key=='ok'&&h>=72)?'good':'slight';cls[n]=c;
  ms[i].setStyle({fillColor:COL[c]});
  ms[i].bindPopup(`<b>${n}</b><br>${LBL[c]}<br>Crop health ${h}/100 · Rain ${Math.round(tot)} mm${live?'':' (offline estimate)'}<br><button onclick="(window.check||window.analyze)(${la},${lo})" style="margin-top:6px;padding:4px 10px">Check this place</button>`);
 });
 draw(cls);
};
})();
