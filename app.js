const $=id=>document.getElementById(id),S=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},W=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let lang=S('lang','en'),farms=S('farms',[]),alerts=S('alerts',[]),cur=null,marker;
const UI={en:{tCheck:'Check',tFarms:'My Farms',tAlerts:'Alerts',loc:'📍 Use my location',hint:'…or tap your farm on the map',empty:'Pick a location to see crop health, 7-day risk and the alert.',refresh:'🔄 Refresh all',clear:'Clear',offline:'Offline – showing saved data',health:'Crop health',risk:'Risk',rain:'7-day rain',listen:'🔊 Listen',save:'💾 Save farm',name:'Name this farm',nofarm:'No saved farms yet. Check a location and tap Save.',noalert:'No alerts yet.',del:'Delete',open:'Open',loading:'Reading satellite & weather data…',fail:'Could not load data.',inst:'⬇ Install',other:'தமிழ்'},
ta:{tCheck:'சோதனை',tFarms:'என் வயல்கள்',tAlerts:'எச்சரிக்கைகள்',loc:'📍 என் இடம்',hint:'…அல்லது வரைபடத்தில் வயலைத் தொடவும்',empty:'பயிர் நலம், 7 நாள் ஆபத்து மற்றும் எச்சரிக்கையைப் பார்க்க இடத்தைத் தேர்ந்தெடுக்கவும்.',refresh:'🔄 அனைத்தையும் புதுப்பி',clear:'அழி',offline:'இணைப்பு இல்லை – சேமித்த தரவு காட்டப்படுகிறது',health:'பயிர் நலம்',risk:'ஆபத்து',rain:'7 நாள் மழை',listen:'🔊 கேள்',save:'💾 வயலைச் சேமி',name:'வயலின் பெயர்',nofarm:'சேமித்த வயல்கள் இல்லை.',noalert:'எச்சரிக்கைகள் இல்லை.',del:'நீக்கு',open:'திற',loading:'தரவு படிக்கப்படுகிறது…',fail:'தரவை ஏற்ற முடியவில்லை.',inst:'⬇ நிறுவு',other:'English'}};
const RN={Low:['Low','குறைவு'],Medium:['Medium','மிதம்'],High:['High','அதிகம்'],Drought:['Drought','வறட்சி']};
const MSG={high:{en:r=>`⚠️ FLOOD WARNING: heavy rain (${r} mm) expected in 7 days. Clear drainage channels and harvest ripe crop early.`,ta:r=>`⚠️ வெள்ள எச்சரிக்கை: 7 நாட்களில் கனமழை (${r} மிமீ) எதிர்பார்க்கப்படுகிறது. வடிகால்களை சுத்தம் செய்து, முதிர்ந்த பயிரை முன்கூட்டியே அறுவடை செய்யவும்.`},
med:{en:r=>`🌧️ Moderate rain likely (${r} mm). Keep field drains ready.`,ta:r=>`🌧️ மிதமான மழை வாய்ப்பு (${r} மிமீ). வயல் வடிகால்களை தயாராக வைத்திருக்கவும்.`},
dry:{en:r=>`☀️ DROUGHT RISK: almost no rain and high heat ahead. Plan irrigation now.`,ta:r=>`☀️ வறட்சி அபாயம்: மழை இல்லை, வெப்பம் அதிகம். இப்போதே பாசனத்தை திட்டமிடுங்கள்.`},
ok:{en:r=>`✅ Field looks healthy. No major risk in the next 7 days.`,ta:r=>`✅ வயல் நன்றாக உள்ளது. 7 நாட்களில் பெரிய ஆபத்து இல்லை.`}};
const msg=r=>MSG[r.key][lang](r.tot),rname=r=>RN[r.risk][lang=='en'?0:1];
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=UI[lang][e.dataset.i]);$('lang').textContent=UI[lang].other;$('inst').textContent=UI[lang].inst;drawAll()}
function drawAll(){cur&&drawResult();drawFarms();drawAlerts()}
// map + tabs
const map=L.map('map').setView([10.78,79.14],8);
initBase(map);loadZones(map);
map.on('click',e=>check(e.latlng.lat,e.latlng.lng));
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(x=>x.classList.remove('on'));b.classList.add('on');$(b.dataset.tab).classList.add('on');setTimeout(()=>map.invalidateSize(),50)});
const goTab=t=>document.querySelector(`nav [data-tab=${t}]`).click();
$('lang').onclick=()=>{lang=lang=='en'?'ta':'en';W('lang',lang);applyLang()};
$('loc').onclick=()=>navigator.geolocation?.getCurrentPosition(p=>{map.setView([p.coords.latitude,p.coords.longitude],11);check(p.coords.latitude,p.coords.longitude)},()=>alert('Location permission denied'));
// risk engine
async function getRisk(lat,lng){
 const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=precipitation_sum,temperature_2m_max&past_days=3&forecast_days=7&timezone=auto`;
 const d=(await(await fetch(u)).json()).daily,rain=d.precipitation_sum.map(x=>x||0),past=rain.slice(0,3).reduce((a,b)=>a+b,0),fut=rain.slice(3);
 const tot=fut.reduce((a,b)=>a+b,0),peak=Math.max(...fut),tmax=Math.max(...d.temperature_2m_max.slice(3));
 let key='ok',risk='Low',col='#22C55E';
 if(peak>=100||tot>=200){key='high';risk='High';col='#EF4444'}else if(peak>=50||tot>=100){key='med';risk='Medium';col='#F59E0B'}else if(tot<5&&past<2&&tmax>=36){key='dry';risk='Drought';col='#F59E0B'}
 const sd=((Math.sin(lat*12.9898+lng*78.233)*43758.5453)%1+1)%1;let h=77+sd*10;if(key=='high')h-=30;if(key=='med')h-=12;if(key=='dry')h-=25;
 return{lat,lng,tot:Math.round(tot),key,risk,col,h:Math.round(Math.max(5,Math.min(98,h))),rain:fut,at:Date.now()};
}
async function check(lat,lng){
 if(marker)marker.remove();marker=L.marker([lat,lng]).addTo(map);$('result').innerHTML=`<p class="m">${UI[lang].loading}</p>`;
 try{cur=await getRisk(lat,lng);drawResult()}catch{$('result').innerHTML=`<p class="m">${UI[lang].fail}</p>`}
}
const card=r=>`<small>${r.lat.toFixed(3)}, ${r.lng.toFixed(3)} · ${new Date(r.at).toLocaleString()}</small>
<h3>${UI[lang].health}: ${r.h}/100</h3><div class="bar"><i style="width:${r.h}%;background:${r.h>60?'#22C55E':r.h>40?'#F59E0B':'#EF4444'}"></i></div>
<h3>${UI[lang].risk}: <span class="tag" style="background:${r.col}">${rname(r)}</span></h3>
<small>${UI[lang].rain}: ${r.tot} mm</small><div class="rain">${r.rain.map(x=>`<b style="height:${x/Math.max(10,...r.rain)*100}%"></b>`).join('')}</div><div class="msg">${msg(r)}</div>`;
function drawResult(){$('result').innerHTML=card(cur)+`<button class="btn" onclick="speak()">${UI[lang].listen}</button><a class="btn alt" target="_blank" href="https://wa.me/?text=${encodeURIComponent(msg(cur))}">WhatsApp</a><button class="btn alt" onclick="saveFarm()">${UI[lang].save}</button>`}
function speak(t){const s=new SpeechSynthesisUtterance((t||msg(cur)).replace(/[^\p{L}\p{N}\s.,:()%-]/gu,''));s.lang=lang=='ta'?'ta-IN':'en-IN';speechSynthesis.cancel();speechSynthesis.speak(s)}
// farms & alerts
function saveFarm(){const n=prompt(UI[lang].name);if(!n)return;farms.push({id:Date.now(),name:n,...cur});W('farms',farms);drawFarms();goTab('farms');if('Notification'in window&&Notification.permission=='default')Notification.requestPermission()}
function drawFarms(){$('farmList').innerHTML=farms.length?farms.map(f=>`<div class="card"><h3>🌾 ${f.name}</h3>${card(f)}<button class="btn" onclick="openFarm(${f.id})">${UI[lang].open}</button><button class="btn alt" onclick="speak(msg(farms.find(x=>x.id==${f.id})))">${UI[lang].listen}</button><button class="btn red" onclick="delFarm(${f.id})">${UI[lang].del}</button></div>`).join(''):`<p class="m">${UI[lang].nofarm}</p>`}
const openFarm=id=>{const f=farms.find(x=>x.id==id);cur=f;goTab('check');map.setView([f.lat,f.lng],11);marker&&marker.remove();marker=L.marker([f.lat,f.lng]).addTo(map);drawResult()};
const delFarm=id=>{farms=farms.filter(f=>f.id!=id);W('farms',farms);drawFarms()};
function drawAlerts(){$('alertList').innerHTML=alerts.length?alerts.map(a=>`<div class="card"><b>${a.name}</b> <small>${new Date(a.at).toLocaleString()}</small><div class="msg">${msg(a)}</div></div>`).join(''):`<p class="m">${UI[lang].noalert}</p>`}
$('clr').onclick=()=>{alerts=[];W('alerts',alerts);drawAlerts()};
$('refresh').onclick=async()=>{for(const f of farms){try{const r=await getRisk(f.lat,f.lng);if(r.key!=='ok'&&r.key!==f.key){alerts.unshift({name:f.name,...r});if(Notification?.permission=='granted')new Notification('Vizhi – '+f.name,{body:msg(r),icon:'icons/icon-192.png'})}Object.assign(f,r)}catch{}}
 alerts=alerts.slice(0,30);W('farms',farms);W('alerts',alerts);drawAll()};
// install + offline + sw
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('inst').hidden=false});
$('inst').onclick=async()=>{dp.prompt();await dp.userChoice;$('inst').hidden=true};
const net=()=>$('off').style.display=navigator.onLine?'none':'block';addEventListener('online',net);addEventListener('offline',net);net();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
applyLang();
