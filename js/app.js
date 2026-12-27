// Extracted from index.html by tools/maintain.py; loaded in original order.
function go(id,btn){
 document.querySelectorAll('.sec').forEach(s=>s.classList.remove('on'));
 document.getElementById('s-'+id).classList.add('on');
 document.querySelectorAll('nav.bottom button').forEach(b=>b.classList.remove('on'));
 if(btn)btn.classList.add('on'); window.scrollTo(0,0);
 if(id==='quran'&&!surahsLoaded)loadSurahs();
 if(id==='prayer'&&!prayerLoaded)initPrayer();
 if(id==='names'&&!namesLoaded)renderNames();
 if(id==='duas'&&!duasLoaded)renderDuas();
 if(id==='learn'&&!artsLoaded)renderArts();
 if(id==='hadith'&&!hadithLoaded)renderHBooks();
 if(id==='calendar'&&!calLoaded)loadCalendar();
 if(id==='fiqh'&&!fiqhLoaded)renderFiqh();
 if(id==='history'&&!histLoaded)renderHistory();
 if(id==='tools')loadRamadan();
 if(id==='prayer'){renderAlertToggle();if(alertsOn)startAlertChecker();}
}
/* ---------- QURAN ---------- */
let surahsLoaded=false,curSurah=1,allSurahs=[],showEn=true,showUr=true;
let arFont=+(localStorage.getItem('quranFont')||26);
function esc(t){const d=document.createElement('div');d.textContent=t;return d.innerHTML;}
async function loadSurahs(){
 renderLastRead();
 try{
  const r=await fetch('https://api.alquran.cloud/v1/surah');
  const j=await r.json();allSurahs=j.data;renderSurahList(allSurahs);
  surahsLoaded=true;
 }catch(e){document.getElementById('surah-list').innerHTML='<div class="err">Could not load surahs. Check internet and reopen Quran.</div>';}
}
function renderSurahList(list){
 const el=document.getElementById('surah-list');el.innerHTML='';
 if(!list.length){el.innerHTML='<div class="loading">No surah matches your search.</div>';return;}
 list.forEach(s=>{
  const d=document.createElement('div');d.className='row';
  d.innerHTML=`<div><b>${s.number}. ${esc(s.englishName)}</b><br><small>${esc(s.englishNameTranslation)} • ${s.numberOfAyahs} ayahs • ${s.revelationType}</small></div><div class="ar">${esc(s.name)}</div>`;
  d.onclick=()=>{curSurah=s.number;loadSurah(s.number);};
  el.appendChild(d);
 });
}
function filterSurahs(q){
 q=q.trim().toLowerCase();
 if(!q){renderSurahList(allSurahs);return;}
 renderSurahList(allSurahs.filter(s=>String(s.number)===q||s.englishName.toLowerCase().includes(q)||s.englishNameTranslation.toLowerCase().includes(q)||s.name.includes(q)));
}
function renderLastRead(){
 const box=document.getElementById('last-read');if(!box)return;
 try{
  const lr=JSON.parse(localStorage.getItem('quranLastRead')||'null');
  if(lr&&lr.surah){
   box.innerHTML=`<div class="lastread" onclick="curSurah=${lr.surah};loadSurah(${lr.surah},${lr.ayah||1})">🔖 <b>Continue reading:</b> ${esc(lr.name||('Surah '+lr.surah))} — Ayah ${lr.ayah||1} ›</div>`;
   return;
  }
 }catch(e){}
 box.innerHTML='';
}
function showSurahList(){
 stopAyahAudio();
 document.getElementById('surah-view').style.display='none';
 document.getElementById('quran-home').style.display='block';
 renderLastRead();window.scrollTo(0,0);
}
function toggleTr(which){
 if(which==='en'){showEn=!showEn;document.getElementById('tg-en').classList.toggle('on',showEn);}
 else{showUr=!showUr;document.getElementById('tg-ur').classList.toggle('on',showUr);}
 document.querySelectorAll('.ayah .en').forEach(e=>e.style.display=showEn?'block':'none');
 document.querySelectorAll('.ayah .ur').forEach(e=>e.style.display=showUr?'block':'none');
}
function fontStep(d){
 arFont=Math.min(44,Math.max(18,arFont+d));
 localStorage.setItem('quranFont',arFont);
 document.querySelectorAll('.ayah .ar').forEach(e=>e.style.fontSize=arFont+'px');
}
function navSurah(d){
 const n=curSurah+d;if(n<1||n>114)return;
 curSurah=n;loadSurah(n);
}
let curAyahData=[];
async function loadSurah(n,scrollAyah){
 curSurah=n;
 document.getElementById('quran-home').style.display='none';
 const v=document.getElementById('surah-view');v.style.display='block';
 document.getElementById('ayahs').innerHTML='<div class="loading">Loading surah…</div>';
 window.scrollTo(0,0);
 const qari=document.getElementById('qari-sel').value;
 try{
  const r=await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.sahih,ur.jalandhry,${qari}`);
  const j=await r.json();
  const [ar,en,ur,aud]=j.data;
  surahAudioData=aud;
  document.getElementById('sv-title').textContent=`${n}. ${ar.englishName} (${ar.name})`;
  document.getElementById('prev-surah').style.visibility=n>1?'visible':'hidden';
  document.getElementById('next-surah').style.visibility=n<114?'visible':'hidden';
  const el=document.getElementById('ayahs');el.innerHTML='';curAyahData=[];
  ar.ayahs.forEach((a,i)=>{
   const enT=en.ayahs[i]?en.ayahs[i].text:'';
   const urT=ur.ayahs[i]?ur.ayahs[i].text:'';
   const audio=aud.ayahs[i]?aud.ayahs[i].audio:'';
   curAyahData.push({n:a.numberInSurah,ar:a.text,en:enT,ur:urT,audio});
   const d=document.createElement('div');d.className='ayah';d.id='ayah-'+a.numberInSurah;
   d.innerHTML=`<span class="num">${a.numberInSurah}</span>
   <div class="ar" style="font-size:${arFont}px">${esc(a.text)}</div>
   <div class="en" style="display:${showEn?'block':'none'}">${esc(enT)}</div>
   <div class="ur" style="display:${showUr?'block':'none'}">${esc(urT)}</div>
   <div class="acts">
   <button onclick="playAyah(${i},this)">▶ Listen</button>
   <button onclick="copyAyah(${i})">📋 Copy</button>
   <button onclick="shareAyah(${i})">↗ Share</button>
   <button onclick="bookmarkAyah(${a.numberInSurah})">🔖 Bookmark</button>
   </div>`;
   el.appendChild(d);
  });
  localStorage.setItem('quranLastRead',JSON.stringify({surah:n,ayah:scrollAyah||1,name:ar.englishName}));
  if(scrollAyah&&scrollAyah>1){
   const t=document.getElementById('ayah-'+scrollAyah);
   if(t)setTimeout(()=>t.scrollIntoView({behavior:'smooth',block:'center'}),300);
  }
 }catch(e){document.getElementById('ayahs').innerHTML='<div class="err">Could not load this surah. Check internet and try again.</div>';}
}
let ayahPlayer=new Audio(),playingIdx=-1;
function stopAyahAudio(){ayahPlayer.pause();playingIdx=-1;document.querySelectorAll('.ayah.playing').forEach(e=>e.classList.remove('playing'));}
function playAyah(i,btn){
 if(playingIdx===i){stopAyahAudio();if(btn)btn.textContent='▶ Listen';return;}
 const a=curAyahData[i];if(!a||!a.audio)return;
 stopAyahAudio();
 document.querySelectorAll('.ayah .acts button:first-child').forEach(b=>b.textContent='▶ Listen');
 ayahPlayer.src=a.audio;ayahPlayer.play();playingIdx=i;
 const card=document.getElementById('ayah-'+a.n);if(card)card.classList.add('playing');
 if(btn)btn.textContent='⏸ Pause';
 ayahPlayer.onended=()=>{stopAyahAudio();if(btn)btn.textContent='▶ Listen';};
}
function ayahText(i){
 const a=curAyahData[i];
 return `${a.ar}\n\n${a.en}\n${a.ur}\n— Quran ${curSurah}:${a.n}`;
}
async function copyAyah(i){
 try{await navigator.clipboard.writeText(ayahText(i));alert('Ayah copied ✅');}
 catch(e){alert(ayahText(i));}
}
async function shareAyah(i){
 const t=ayahText(i);
 if(navigator.share){try{await navigator.share({title:'Quran '+curSurah+':'+curAyahData[i].n,text:t});}catch(e){}}
 else copyAyah(i);
}
function bookmarkAyah(ayah){
 const name=(allSurahs.find(s=>s.number===curSurah)||{}).englishName||('Surah '+curSurah);
 localStorage.setItem('quranLastRead',JSON.stringify({surah:curSurah,ayah:ayah,name:name}));
 alert('🔖 Bookmarked: '+name+' — Ayah '+ayah);
}
/* ---------- PRAYER ---------- */
let prayerLoaded=false,lat=null,lng=null;
function initPrayer(){
 if(navigator.geolocation){
  navigator.geolocation.getCurrentPosition(p=>{
   lat=p.coords.latitude;lng=p.coords.longitude;loadPrayer();
  },()=>{document.getElementById('prayer-box').innerHTML='<div class="err">Location denied. Enter your city below.</div>';});
 }else loadPrayer();
}
async function prayerByCity(){
 const c=document.getElementById('city-in').value.trim();if(!c)return;
 document.getElementById('prayer-box').innerHTML='<div class="loading">Loading…</div>';
 try{
  const r=await fetch(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(c)}&country=Pakistan&method=1`);
  renderPrayer(await r.json());
 }catch(e){document.getElementById('prayer-box').innerHTML='<div class="err">Could not load.</div>';}
}
async function loadPrayer(){
 if(lat==null){document.getElementById('prayer-box').innerHTML='<div class="err">Enter your city below.</div>';return;}
 try{
  const r=await fetch(`https://api.aladhan.com/v1/timings/${Math.floor(Date.now()/1000)}?latitude=${lat}&longitude=${lng}&method=1`);
  renderPrayer(await r.json());
 }catch(e){document.getElementById('prayer-box').innerHTML='<div class="err">Could not load. Check internet.</div>';}
}
function renderPrayer(j){
 prayerLoaded=true;
 const t=j.data.timings,h=j.data.date.hijri;
 const hd=`${h.day} ${h.month.en} ${h.year} AH`;
 document.getElementById('hijri').textContent='🌙 '+hd;
 document.getElementById('hijri2').textContent='🌙 '+hd;
 const names=[['Fajr',t.Fajr],['Sunrise',t.Sunrise],['Dhuhr',t.Dhuhr],['Asr',t.Asr],['Maghrib',t.Maghrib],['Isha',t.Isha]];
 const now=new Date();let nextIdx=0;
 const mins=names.map(([n,tm])=>{const[a,b]=tm.split(':').map(Number);const d=new Date();d.setHours(a,b,0,0);return d;});
 for(let i=0;i<mins.length;i++){if(mins[i]>now){nextIdx=i;break;}nextIdx=0;}
 let htm='<div class="list">';
 names.forEach(([n,tm],i)=>{
  const t12=to12(tm);
  htm+=`<div class="ptime${i===nextIdx?' next':''}"><span>${n}${i===nextIdx?' ⭐':''}</span><b>${t12}</b></div>`;
 });
 htm+='</div>';
 document.getElementById('prayer-box').innerHTML=htm;
}
function to12(tm){let[a,b]=tm.split(':').map(Number);const ap=a>=12?'PM':'AM';a=a%12||12;return `${a}:${String(b).padStart(2,'0')} ${ap}`;}
/* ---------- QIBLA ---------- */
function qiblaDeg(la,lo){
 const kLa=21.4225*Math.PI/180,kLo=39.8262*Math.PI/180;
 const pLa=la*Math.PI/180,pLo=lo*Math.PI/180;
 const y=Math.sin(kLo-pLo);
 const x=Math.cos(pLa)*Math.tan(kLa)-Math.sin(pLa)*Math.cos(kLo-pLo);
 return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
function startQibla(){
 const show=q=>{
  document.getElementById('qibla-deg').textContent=`Qibla: ${q.toFixed(1)}° from North`;
  if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
   DeviceOrientationEvent.requestPermission().then(r=>{
    if(r==='granted')window.addEventListener('deviceorientation',e=>{
     const h=e.webkitCompassHeading||(360-e.alpha);
     document.getElementById('needle').style.transform=`rotate(${q-h}deg)`;
    });
   });
  }else{
   window.addEventListener('deviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation',e=>{
    const h=e.webkitCompassHeading||(360-(e.alpha||0));
    document.getElementById('needle').style.transform=`rotate(${q-h}deg)`;
   });
  }
 };
 if(lat!=null)show(qiblaDeg(lat,lng));
 else if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>{lat=p.coords.latitude;lng=p.coords.longitude;show(qiblaDeg(lat,lng));},
  ()=>{document.getElementById('qibla-deg').textContent='Location needed for Qibla.';});
 else document.getElementById('qibla-deg').textContent='Location not available.';
}
/* ---------- NAMES / DUAS / LEARN ---------- */
let namesLoaded=false;
function renderNames(){
 const g=document.getElementById('namegrid');g.innerHTML='';
 NAMES.forEach(([ar,tr,en],i)=>{
  const d=document.createElement('div');d.className='ncard';
  d.innerHTML=`<div style="color:var(--gold);font-size:12px">${i+1}</div><div class="ar">${ar}</div><b>${tr}</b><small>${en}</small>`;
  g.appendChild(d);
 });
 namesLoaded=true;
}
let duasLoaded=false;
function renderDuas(){
 const el=document.getElementById('dualist');el.innerHTML='';
 DUAS.forEach(d=>{
  const x=document.createElement('div');x.className='dua';
  x.innerHTML=`<h3>${d.title}</h3><div class="ar">${d.ar}</div><div class="tr">${d.tr}</div><p><b>EN:</b> ${d.en}</p><p><b>UR:</b> <span dir="rtl">${d.ur}</span></p>`;
  el.appendChild(x);
 });
 duasLoaded=true;
}
let artsLoaded=false;
function renderArts(){
 const el=document.getElementById('artlist');el.innerHTML='';
 ARTICLES.forEach((a,i)=>{
  const d=document.createElement('div');d.className='art';
  d.innerHTML=`<h3>${a.title}</h3><p>${a.body.substring(0,120)}…</p>`;
  d.onclick=()=>{document.getElementById('artlist').style.display='none';
   document.getElementById('artfull').style.display='block';
   document.getElementById('af-t').textContent=a.title;
   document.getElementById('af-b').textContent=a.body;};
  el.appendChild(d);
 });
 artsLoaded=true;
}
function showArtList(){document.getElementById('artfull').style.display='none';document.getElementById('artlist').style.display='block';}
/* ---------- HADITH LIBRARY ---------- */
let hadithLoaded=false,curHBook=null;
function renderHBooks(){
 const el=document.getElementById('hbooks');el.innerHTML='';
 HADITH_BOOKS.forEach(b=>{
  const d=document.createElement('div');d.className='row';
  d.innerHTML=`<div><b>${b.title}</b><br><small><span dir="rtl">${b.titleUr}</span> • ${b.count} hadith</small></div><div>›</div>`;
  d.onclick=()=>openHBook(b.id);
  el.appendChild(d);
 });
 hadithLoaded=true;
}
function showHBooks(){document.getElementById('hview').style.display='none';document.getElementById('hbooks').style.display='block';}
function openHBook(id){
 curHBook=id;
 const b=HADITH_BOOKS.find(x=>x.id===id);
 document.getElementById('hbooks').style.display='none';
 document.getElementById('hview').style.display='block';
 document.getElementById('hv-title').textContent=b.title;
 const el=document.getElementById('hlist');el.innerHTML='';
 HADITHS[id].forEach((h,i)=>{
  const d=document.createElement('div');d.className='ayah';
  d.innerHTML=`<span class="num">${i+1}</span><div class="ar">${h.ar}</div><div class="en">${h.en}</div><div class="tr" style="margin-top:6px" dir="rtl">${h.ur}</div><div class="tr" style="margin-top:6px;color:var(--gold)">📖 ${h.ref}</div>`;
  el.appendChild(d);
 });
}
/* ---------- QARI AUDIO ---------- */
let qariAudio=null,surahAudioData=null;
function changeQari(){ if(surahAudioData)loadSurahAudio(); }
async function loadSurahAudio(){
 const q=document.getElementById('qari-sel').value;
 const a=document.getElementById('surah-audio');
 a.src='';document.getElementById('play-surah-btn').textContent='⏳ Loading recitation…';
 try{
  const r=await fetch(`https://api.alquran.cloud/v1/surah/${curSurah}/${q}`);
  const j=await r.json();surahAudioData=j.data;
  // Build a playlist: play ayah by ayah
  a.src=j.data.ayahs[0].audio;
  document.getElementById('play-surah-btn').textContent='▶ Play Full Surah Recitation';
 }catch(e){document.getElementById('play-surah-btn').textContent='⚠️ Audio failed — try again';}
}
function toggleSurahAudio(){
 const a=document.getElementById('surah-audio');
 if(!a.src){loadSurahAudio().then(()=>a.play());return;}
 if(a.paused){a.play();}else{a.pause();}
}
// Auto-advance ayahs
document.addEventListener('DOMContentLoaded',()=>{
 const a=document.getElementById('surah-audio');
 let idx=0;
 a.addEventListener('ended',()=>{
  if(surahAudioData&&idx<surahAudioData.ayahs.length-1){
   idx++;a.src=surahAudioData.ayahs[idx].audio;a.play();
  }else{document.getElementById('play-surah-btn').textContent='▶ Play Full Surah Recitation';idx=0;}
 });
 a.addEventListener('play',()=>{document.getElementById('play-surah-btn').textContent='⏸ Pause Recitation';});
 a.addEventListener('pause',()=>{document.getElementById('play-surah-btn').textContent='▶ Play Full Surah Recitation';});
});
/* ---------- PRAYER ALERTS ---------- */
let alertsOn=localStorage.getItem('prayerAlerts')==='1';
let alertTimes={};
function renderAlertToggle(){
 const box=document.getElementById('alert-toggle-box');
 if(!box)return;
 box.innerHTML=`<label style="display:flex;align-items:center;gap:10px;padding:12px;background:var(--card);border-radius:12px;margin-bottom:12px;cursor:pointer">
 <input type="checkbox" id="alert-chk" ${alertsOn?'checked':''} style="width:22px;height:22px" onchange="toggleAlerts(this.checked)">
 <span><b>🔔 Prayer Time Alerts</b><br><small style="color:var(--muted)">Get notified at each prayer time</small></span></label>`;
}
async function toggleAlerts(on){
 alertsOn=on;localStorage.setItem('prayerAlerts',on?'1':'0');
 if(on){
  if('Notification' in window){
   const p=await Notification.requestPermission();
   if(p!=='granted'){alert('Please allow notifications for prayer alerts.');document.getElementById('alert-chk').checked=false;alertsOn=false;localStorage.setItem('prayerAlerts','0');return;}
  }
  startAlertChecker();
  alert('Prayer alerts ON — you will be notified at each prayer time. 🔔');
 }else{
  alert('Prayer alerts OFF.');
 }
}
function prayerAlertTone(){
 try{
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  [523,659,784].forEach((f,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.connect(g);g.connect(ctx.destination);o.frequency.value=f;
   const t=ctx.currentTime+i*0.35;
   g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.5,t+0.05);
   g.gain.exponentialRampToValueAtTime(0.0001,t+0.3);
   o.start(t);o.stop(t+0.35);
  });
 }catch(e){}
}
function startAlertChecker(){
 setInterval(()=>{
  if(!alertsOn||!prayerLoaded)return;
  const now=new Date();
  const key=now.toISOString().slice(0,16); // YYYY-MM-DDTHH:MM
  if(alertTimes[key])return;
  // check each prayer time
  document.querySelectorAll('#prayer-box .ptime').forEach(row=>{
   const name=row.querySelector('span').textContent.replace(' ⭐','');
   const t=row.querySelector('b').textContent;
   const m=t.match(/(\d+):(\d+)\s*(AM|PM)/);
   if(!m)return;
   let h=+m[1];if(m[3]==='PM'&&h!==12)h+=12;if(m[3]==='AM'&&h===12)h=0;
   const pt=new Date();pt.setHours(h,+m[2],0,0);
   const diff=(pt-now)/60000; // minutes
   if(diff>=-1&&diff<=1){
    alertTimes[key]=1;
    prayerAlertTone();
    if(navigator.vibrate)navigator.vibrate([300,200,300]);
    const msg=`🕌 ${name} time — it's time to pray!`;
    if('Notification' in window&&Notification.permission==='granted'){
     try{new Notification('Islam — Prayer Time',{body:msg,icon:'icon-192.png'});}catch(e){}
    }
    alert(msg);
   }
  });
 },30000);
 // render toggle if prayer section visible
}
/* ---------- TASBIH ---------- */
let tcount=+(localStorage.getItem('tasbih')||0);
document.getElementById('tcount').textContent=tcount;
function tapTasbih(){
 tcount++;document.getElementById('tcount').textContent=tcount;
 localStorage.setItem('tasbih',tcount);
 if(navigator.vibrate&&(tcount%33===0))navigator.vibrate(80);
}
function resetTasbih(){tcount=0;document.getElementById('tcount').textContent=0;localStorage.setItem('tasbih',0);}
/* ---------- FIQH ---------- */
let fiqhLoaded=false;
function renderFiqh(){
 // guides
 const gl=document.getElementById('guide-list');gl.innerHTML='';
 FIQH_GUIDES.forEach((g,i)=>{
  const d=document.createElement('div');d.className='art';
  d.innerHTML=`<h3>${g.title}</h3><p>${g.steps.length} steps ›</p>`;
  d.onclick=()=>openGuide(i);
  gl.appendChild(d);
 });
 const el=document.getElementById('imam-list');el.innerHTML='';
 FIQH_IMAMS.forEach((im,i)=>{
  const d=document.createElement('div');d.className='art';
  d.innerHTML=`<h3>${im.name} <span style="font-size:13px;color:var(--gold)">${im.madhhab}</span></h3><p>${im.title} • ${im.born}</p>`;
  d.onclick=()=>openImam(i);
  el.appendChild(d);
 });
 // topics table
 const te=document.getElementById('fiqh-topics');te.innerHTML='';
 FIQH_TOPICS.forEach(t=>{
  const d=document.createElement('div');d.className='artfull';d.style.marginBottom='12px';
  let h=`<h2 style="font-size:16px">${t.topic}</h2><div style="overflow-x:auto"><table style="width:100%;font-size:13px;border-collapse:collapse;min-width:480px">`;
  h+=`<tr style="background:var(--green);color:#fff"><th style="padding:8px;text-align:left">Ruling</th><th style="padding:8px">Hanafi</th><th style="padding:8px">Maliki</th><th style="padding:8px">Shafi'i</th><th style="padding:8px">Hanbali</th></tr>`;
  t.rows.forEach((r,ri)=>{
   h+=`<tr style="background:${ri%2?'#f9f7f2':'#fff'}"><td style="padding:8px;font-weight:600">${r[0]}</td><td style="padding:8px;text-align:center">${r[1]}</td><td style="padding:8px;text-align:center">${r[2]}</td><td style="padding:8px;text-align:center">${r[3]}</td><td style="padding:8px;text-align:center">${r[4]}</td></tr>`;
  });
  h+='</table></div><p style="font-size:12px;color:var(--muted);margin-top:8px">* Simplified — consult a scholar for details.</p>';
  d.innerHTML=h;te.appendChild(d);
 });
 fiqhLoaded=true;
}
function openImam(i){
 const im=FIQH_IMAMS[i];
 document.getElementById('imam-list').style.display='none';
 document.getElementById('fiqh-topics').style.display='none';
 document.getElementById('imam-view').style.display='block';
 document.getElementById('im-t').innerHTML=`${im.name}<br><small style="font-size:14px;color:var(--gold)">${im.madhhab} • <span dir="rtl">${im.nameUr}</span></small>`;
 let h=`<p><b>${im.title}</b></p><p><b>Born:</b> ${im.born}<br><b>Died:</b> ${im.died}</p><p>${im.bio}</p>`;
 h+=`<p><b>Methodology:</b> ${im.methodology}</p><p><b>Key rulings:</b></p><ul style="padding-left:20px;line-height:1.9;font-size:14px">`;
 im.keyPoints.forEach(k=>{h+=`<li>${k}</li>`;});
 h+='</ul>';
 document.getElementById('im-b').innerHTML=h;
}
function showImamList(){
 document.getElementById('imam-view').style.display='none';
 document.getElementById('guide-view').style.display='none';
 document.getElementById('guide-list').style.display='block';
 document.getElementById('imam-list').style.display='block';
 document.getElementById('fiqh-topics').style.display='block';
}
function openGuide(i){
 const g=FIQH_GUIDES[i];
 document.getElementById('guide-list').style.display='none';
 document.getElementById('imam-list').style.display='none';
 document.getElementById('fiqh-topics').style.display='none';
 document.getElementById('guide-view').style.display='block';
 document.getElementById('gu-t').textContent=g.title;
 let h='<ol style="padding-left:22px;line-height:1.9;font-size:15px">';
 g.steps.forEach(s=>{h+=`<li style="margin-bottom:8px">${s}</li>`;});
 h+=`</ol><p style="font-size:13px;color:var(--muted);margin-top:10px">📌 ${g.note}</p>`;
 document.getElementById('gu-b').innerHTML=h;
 window.scrollTo(0,0);
}
function showGuideList(){showImamList();}
/* ---------- HISTORY ---------- */
let histLoaded=false;
function renderHistory(){
 const el=document.getElementById('era-list');el.innerHTML='';
 HISTORY_ERAS.forEach((e,i)=>{
  const d=document.createElement('div');d.className='art';
  d.innerHTML=`<h3>${e.title}</h3><p><span dir="rtl">${e.titleUr}</span> • ${e.period} • ${e.events.length} key events ›</p>`;
  d.onclick=()=>openEra(i);
  el.appendChild(d);
 });
 const fl=document.getElementById('fig-list');fl.innerHTML='';
 HISTORY_FIGURES.forEach(f=>{
  const d=document.createElement('div');d.className='dua';
  d.innerHTML=`<h3>${f[0]} <span dir="rtl" style="font-size:14px;color:var(--gold)">${f[1]}</span></h3><p>${f[2]}</p>`;
  fl.appendChild(d);
 });
 histLoaded=true;
}
function openEra(i){
 const e=HISTORY_ERAS[i];
 document.getElementById('era-list').style.display='none';
 document.getElementById('fig-list').style.display='none';
 document.getElementById('era-view').style.display='block';
 document.getElementById('er-t').innerHTML=`${e.title}<br><small style="font-size:14px;color:var(--gold)"><span dir="rtl">${e.titleUr}</span> • ${e.period}</small>`;
 let h='<div style="position:relative;padding-left:22px">';
 e.events.forEach(ev=>{
  h+=`<div style="margin-bottom:16px;position:relative"><div style="position:absolute;left:-22px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--green)"></div><div style="position:absolute;left:-17px;top:16px;bottom:-16px;width:2px;background:#e0dccf"></div><b style="color:var(--green)">${ev[0]}</b><p style="font-size:14px;margin-top:4px;line-height:1.7">${ev[1]}</p></div>`;
 });
 h+='</div>';
 document.getElementById('er-b').innerHTML=h;
 window.scrollTo(0,0);
}
function showEraList(){
 document.getElementById('era-view').style.display='none';
 document.getElementById('era-list').style.display='block';
 document.getElementById('fig-list').style.display='block';
}
/* ---------- CALENDAR ---------- */
let calLoaded=false;
async function loadCalendar(){
 try{
  const d=new Date();
  const ds=String(d.getDate()).padStart(2,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+d.getFullYear();
  const r=await fetch('https://api.aladhan.com/v1/gToH/'+ds);
  const j=await r.json();const h=j.data.hijri;
  calLoaded=true;
  document.getElementById('cal-box').innerHTML=`<div class="list">
  <div class="ptime"><span>Hijri Date</span><b>${h.day} ${h.month.en} ${h.year} AH</b></div>
  <div class="ptime"><span>Gregorian</span><b>${j.data.gregorian.date}</b></div>
  <div class="ptime"><span>Weekday</span><b>${h.weekday.en}</b></div></div>
  <p style="margin-top:12px;font-size:14px;color:var(--muted)">Islamic months: Muharram, Safar, Rabi' al-Awwal, Rabi' al-Thani, Jumada al-Ula, Jumada al-Akhirah, Rajab, Sha'ban, Ramadan, Shawwal, Dhul-Qa'dah, Dhul-Hijjah.</p>`;
 }catch(e){document.getElementById('cal-box').innerHTML='<div class="err">Could not load.</div>';}
}

/* ---------- DAILY VERSE / COUNTDOWNS / TOOLS ---------- */
let dailyVerse=null;
async function loadDailyVerse(){
 const box=document.getElementById('daily-verse');if(!box)return;
 const dayNum=Math.floor(Date.now()/86400000);
 const ayahNo=(dayNum%6236)+1;
 try{
  const r=await fetch(`https://api.alquran.cloud/v1/ayah/${ayahNo}/editions/quran-uthmani,en.sahih,ur.jalandhry`);
  const j=await r.json();const[ar,en,ur]=j.data;
  dailyVerse={ar:ar.text,en:en.text,ur:ur.text,ref:`${ar.surah.englishName} ${ar.surah.number}:${ar.numberInSurah}`};
  box.innerHTML=`<small>📖 Verse of the Day — ${esc(dailyVerse.ref)}</small>
  <div class="ar">${esc(ar.text)}</div><div>${esc(en.text)}</div><div class="ur">${esc(ur.text)}</div>
  <small>Source: AlQuran Cloud (Saheeh International / Jalandhry)</small>
  <div class="acts"><button onclick="shareDaily()">↗ Share</button><button onclick="copyDaily()">📋 Copy</button><button onclick="go('quran')">📖 Read Quran</button></div>`;
 }catch(e){box.innerHTML='<small>📖 Verse of the Day</small><div>Could not load. Check internet.</div>';}
}
function dailyText(){return dailyVerse?`${dailyVerse.ar}\n\n${dailyVerse.en}\n${dailyVerse.ur}\n— Quran ${dailyVerse.ref}`:'';}
async function shareDaily(){const t=dailyText();if(navigator.share){try{await navigator.share({title:'Verse of the Day',text:t});}catch(e){}}else copyDaily();}
async function copyDaily(){try{await navigator.clipboard.writeText(dailyText());alert('Verse copied ✅');}catch(e){alert(dailyText());}}
let prayerSchedule=[];
function startPrayerCountdown(){
 setInterval(()=>{
  if(!prayerSchedule.length)return;
  const now=new Date();let nxt=null;
  for(const p of prayerSchedule){if(p.time>now){nxt=p;break;}}
  if(!nxt){const f=prayerSchedule[0];const t=new Date(f.time);t.setDate(t.getDate()+1);nxt={name:f.name+' (tomorrow)',time:t};}
  const diff=nxt.time-now;
  const h=Math.floor(diff/3600000),m=Math.floor(diff%3600000/60000),sec=Math.floor(diff%60000/1000);
  const cd=`${h}h ${String(m).padStart(2,'0')}m ${String(sec).padStart(2,'0')}s`;
  const np=document.getElementById('next-prayer'),nc=document.getElementById('next-count');
  if(np)np.textContent=nxt.name.replace(' (tomorrow)','');
  if(nc)nc.textContent='in '+cd;
  const pn=document.getElementById('p-count-name'),pt=document.getElementById('p-count-time');
  if(pn)pn.textContent=nxt.name;
  if(pt)pt.textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
 },1000);
}
async function homePrayerStrip(){
 try{
  const r=await fetch('https://api.aladhan.com/v1/timingsByCity?city=Islamabad&country=Pakistan&method=1');
  const j=await r.json();const t=j.data.timings,h=j.data.date.hijri;
  const hd=`${h.day} ${h.month.en} ${h.year} AH`;
  const hEl=document.getElementById('hijri');if(hEl&&!hEl.textContent)hEl.textContent='🌙 '+hd;
  setPrayerSchedule(t);
 }catch(e){}
}
function setPrayerSchedule(t){
 prayerSchedule=[['Fajr',t.Fajr],['Sunrise',t.Sunrise],['Dhuhr',t.Dhuhr],['Asr',t.Asr],['Maghrib',t.Maghrib],['Isha',t.Isha]].map(([n,tm])=>{
  const[a,b]=tm.split(':').map(Number);const d=new Date();d.setHours(a,b,0,0);return{name:n,time:d};});
}
let ramadanLoaded=false;
async function loadRamadan(){
 if(ramadanLoaded)return;
 const box=document.getElementById('ramadan-box');
 try{
  const today=new Date();
  const ds=String(today.getDate()).padStart(2,'0')+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+today.getFullYear();
  const r=await fetch('https://api.aladhan.com/v1/gToH/'+ds);const j=await r.json();
  const h=j.data.hijri;let year=+h.year;
  if(+h.month.number>9||(+h.month.number===9&&+h.day>1))year+=1;
  const r2=await fetch(`https://api.aladhan.com/v1/hToG/01-09-${year}`);const j2=await r2.json();
  const g=j2.data.gregorian;
  const target=new Date(+g.year,+g.month.number-1,+g.day);
  const days=Math.ceil((target-new Date(today.getFullYear(),today.getMonth(),today.getDate()))/86400000);
  const label=days<=0?'Ramadan has begun 🌙':days+' days to Ramadan';
  if(box)box.innerHTML=`<div style="text-align:center"><div style="font-size:34px;font-weight:800;color:var(--green)">${days<=0?'🌙':days}</div><div>${label}</div><small style="color:var(--muted)">1 Ramadan ${year} AH ≈ ${g.day} ${g.month.en} ${g.year} (subject to moon sighting)</small></div>`;
  const rd=document.getElementById('ramadan-days'),rdt=document.getElementById('ramadan-date');
  if(rd)rd.textContent=days<=0?'🌙 Now':days+' days';
  if(rdt)rdt.textContent=`1 Ramadan ≈ ${g.day} ${g.month.en} ${g.year}`;
  ramadanLoaded=true;
 }catch(e){if(box)box.innerHTML='<div class="err">Could not load Ramadan date.</div>';}
}
async function convGtoH(){
 const v=document.getElementById('conv-g').value;const out=document.getElementById('conv-g-out');
 if(!v){out.style.display='block';out.textContent='Pick a date first.';return;}
 const[y,m,d]=v.split('-');
 out.style.display='block';out.textContent='Converting…';
 try{
  const r=await fetch(`https://api.aladhan.com/v1/gToH/${d}-${m}-${y}`);const j=await r.json();const h=j.data.hijri;
  out.innerHTML=`🌙 <b>${h.day} ${h.month.en} ${h.year} AH</b> (${h.weekday.en})`;
 }catch(e){out.textContent='Could not convert. Check internet.';}
}
async function convHtoG(){
 const v=document.getElementById('conv-h').value.trim();const out=document.getElementById('conv-h-out');
 out.style.display='block';
 if(!/^\d{1,2}-\d{1,2}-\d{3,4}$/.test(v)){out.textContent='Enter Hijri date as DD-MM-YYYY, e.g. 01-09-1448.';return;}
 out.textContent='Converting…';
 try{
  const r=await fetch('https://api.aladhan.com/v1/hToG/'+v);const j=await r.json();const g=j.data.gregorian;
  out.innerHTML=`📅 <b>${g.day} ${g.month.en} ${g.year}</b> (${g.weekday.en})`;
 }catch(e){out.textContent='Could not convert. Check internet.';}
}
function calcZakat(){
 const v=id=>Math.max(0,parseFloat(document.getElementById(id).value)||0);
 const assets=v('zk-cash')+v('zk-gold')+v('zk-trade')+v('zk-owed');
 const net=Math.max(0,assets-v('zk-debt'));
 const nisab=v('zk-nisab');const out=document.getElementById('zk-out');out.style.display='block';
 const fmt=n=>n.toLocaleString(undefined,{maximumFractionDigits:2});
 if(nisab>0&&net<nisab){out.innerHTML=`Net zakatable wealth: <b>${fmt(net)}</b><br>Below nisab (${fmt(nisab)}) — no zakat due on this estimate.`;return;}
 out.innerHTML=`Net zakatable wealth: <b>${fmt(net)}</b><br>Zakat due (2.5%): <b style="color:var(--green);font-size:19px">${fmt(net*0.025)}</b>${nisab===0?'<br><small>Enter nisab value to check eligibility.</small>':''}`;
}
function filterNames(q){
 q=q.trim().toLowerCase();
 document.querySelectorAll('#namegrid .ncard').forEach(c=>{
  c.style.display=!q||c.textContent.toLowerCase().includes(q)?'block':'none';});
}
let tRounds=+(localStorage.getItem('tasbihRounds')||0);
function tasbihTarget(){updateTasbihUI();}
function updateTasbihUI(){
 const target=+(document.getElementById('t-target')||{}).value||100;
 const prog=document.getElementById('t-prog');
 if(prog)prog.style.width=Math.min(100,(tcount%target)/target*100)+'%';
 const rd=document.getElementById('t-rounds');
 if(rd)rd.textContent=`Rounds completed: ${tRounds} • target ${target} • vibrates every 33`;
}
const _tap=tapTasbih;
tapTasbih=function(){
 _tap();
 const target=+(document.getElementById('t-target')||{}).value||100;
 if(tcount>0&&tcount%target===0){tRounds++;localStorage.setItem('tasbihRounds',tRounds);if(navigator.vibrate)navigator.vibrate([120,60,120]);}
 updateTasbihUI();
};
const _reset=resetTasbih;
resetTasbih=function(){_reset();updateTasbihUI();};
const _renderPrayer=renderPrayer;
renderPrayer=function(j){_renderPrayer(j);try{setPrayerSchedule(j.data.timings);}catch(e){}};
document.addEventListener('DOMContentLoaded',()=>{loadDailyVerse();homePrayerStrip();loadRamadan();startPrayerCountdown();updateTasbihUI();});
function showPanel(id){document.querySelectorAll('.panel').forEach(p=>p.style.display='none');const el=document.getElementById('panel-'+id);if(el){el.style.display='block';el.scrollIntoView({behavior:'smooth',block:'nearest'});}}

/* ---------- DYNAMIC LIFE ---------- */
(function(){
 const reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* live clock + Hijri date */
 const clock=document.getElementById('live-clock');
 function tickClock(){
  if(!clock)return;const now=new Date();
  const time=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  let hijri='';try{const parts=new Intl.DateTimeFormat('en-u-ca-islamic',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(now);const g=t=>parts.find(x=>x.type===t).value;const months=['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani",'Jumada al-Ula','Jumada al-Akhirah','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhul-Qa'dah",'Dhul-Hijjah'];hijri=g('day')+' '+months[parseInt(g('month'),10)-1]+' '+g('year')+' AH';}catch(e){}
  const greg=now.toLocaleDateString([], {weekday:'short',day:'numeric',month:'short',year:'numeric'});
  clock.innerHTML='🕐 <b>'+time+'</b> • '+greg+(hijri?' • 🌙 '+hijri:'');
 }
 tickClock();setInterval(tickClock,1000);
 /* floating gold particles */
 const cv=document.getElementById('hero-stars');
 if(cv&&!reduced){
  const ctx=cv.getContext('2d');let W,H,parts=[];
  function size(){W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight;
   parts=Array.from({length:Math.min(55,Math.max(22,W/9))},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.5,s:Math.random()*.35+.08,ph:Math.random()*6.28}));}
  size();addEventListener('resize',size);
  (function draw(t){ctx.clearRect(0,0,W,H);
   for(const p of parts){p.y-=p.s;p.x+=Math.sin(t/1600+p.ph)*.18;if(p.y<-4){p.y=H+4;p.x=Math.random()*W;}
    const a=.35+.55*Math.abs(Math.sin(t/900+p.ph));
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);ctx.fillStyle='rgba(255,217,112,'+a+')';ctx.fill();}
   requestAnimationFrame(draw);})(0);
 }
 /* scroll reveal */
 const blocks=document.querySelectorAll('#s-home .countstrip,#s-home .daily,#s-home .grid,#s-home .hijri');
 if('IntersectionObserver' in window&&!reduced){
  blocks.forEach(b=>b.classList.add('reveal'));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08});
  blocks.forEach(b=>io.observe(b));
 }
 /* verse fade-in + refresh button */
 const verse=document.getElementById('daily-verse');
 if(verse){
  new MutationObserver(()=>{
   verse.classList.remove('verse-in');void verse.offsetWidth;verse.classList.add('verse-in');
   const acts=verse.querySelector('.acts');
   if(acts&&!acts.querySelector('.refresh-verse')){
    const b=document.createElement('button');b.className='refresh-verse';b.textContent='🔄 Refresh';
    b.onclick=()=>{b.classList.add('spinning');loadDailyVerse();setTimeout(()=>b.classList.remove('spinning'),900);};
    acts.appendChild(b);
   }
  }).observe(verse,{childList:true});
 }
 /* prayer countdown progress bar */
 setInterval(()=>{
  const bar=document.getElementById('prayer-bar');if(!bar||!prayerSchedule.length)return;
  const now=new Date();let nxt=null,prev=null;
  for(const p of prayerSchedule){if(p.time>now){nxt=p;break;}prev=p;}
  if(!nxt){const f=prayerSchedule[0];const t=new Date(f.time);t.setDate(t.getDate()+1);nxt={time:t};prev=prayerSchedule[prayerSchedule.length-1];}
  if(!prev){const l=prayerSchedule[prayerSchedule.length-1];const t=new Date(l.time);t.setDate(t.getDate()-1);prev={time:t};}
  const total=nxt.time-prev.time,elapsed=now-prev.time;
  bar.style.width=Math.max(0,Math.min(100,elapsed/total*100))+'%';
 },1000);
 /* tasbih ripple + count pulse */
 const tbtn=document.querySelector('.tbtn'),tc=document.getElementById('tcount');
 if(tbtn)tbtn.addEventListener('click',e=>{
  if(!reduced){const r=tbtn.getBoundingClientRect(),d=Math.max(r.width,r.height);
   const rip=document.createElement('span');rip.className='ripple';
   rip.style.width=rip.style.height=d+'px';
   rip.style.left=((e.clientX||r.left+r.width/2)-r.left-d/2)+'px';
   rip.style.top=((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';
   tbtn.appendChild(rip);setTimeout(()=>rip.remove(),600);}
  if(tc){tc.classList.remove('pulse');void tc.offsetWidth;tc.classList.add('pulse');}
 });
})();
