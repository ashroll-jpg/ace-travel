/* Ace Travel v2: plan first, then Next up.
   Trips use the same shape and the same Firebase documents as the classic app, so both stay in step. */
'use strict';
const BUILD='Build 2026.12.19 · v2.20';

/* ---------------- small helpers ---------------- */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>(s==null?'':''+s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SJ=x=>JSON.stringify(x===undefined?null:x);
const sclone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const DAY=864e5;
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MON3=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ls={get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
          set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }};
const getKey=()=>{ try{ return localStorage.getItem('trip_api_key')||''; }catch(e){ return ''; } };
const isStandalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
const SVG=(p,extra)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(extra||'')+'>'+p+'</svg>';
const IC={
  back:SVG('<path d="M15 18l-6-6 6-6"/>'),
  locate:SVG('<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="8"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>'),
  cam:SVG('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>'),
  book:SVG('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7M8 11h5"/>'),
  bus:SVG('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M8.5 13.5h.01M15.5 13.5h.01M8 17l-1.5 3M16 17l1.5 3"/>'),
  plane:SVG('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'),
  more:SVG('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'),
  ask:SVG('<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/>'),
  mail:SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  file:SVG('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>'),
  paste:SVG('<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/>'),
  idea:SVG('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),
  cal:SVG('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  map:SVG('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
  list:SVG('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
  pin:SVG('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
};
const TYPES={
  flight:{label:'Flight',color:'#3E6E8C',icon:'<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'},
  hotel:{label:'Stay',color:'#8a6d3b',icon:'<path d="M3 21V7l9-4 9 4v14M3 21h18M9 21v-5h6v5"/>'},
  restaurant:{label:'Food',color:'#b0592f',icon:'<path d="M5 2v7a3 3 0 0 0 6 0V2M8 9v13M17 2c-1.5 0-3 1.5-3 5s1.5 4 3 4v11"/>'},
  coffee:{label:'Café',color:'#7a5230',icon:'<path d="M4 8h13v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 9h2a2 2 0 0 1 0 4h-2"/>'},
  event:{label:'Event',color:'#7a4fb0',icon:'<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4z"/>'},
  museum:{label:'Sights',color:'#9a7b3c',icon:'<path d="M3 9l9-5 9 5M4 9h16M6 9v8m4-8v8m4-8v8m4-8v8M3 21h18"/>'},
  spa:{label:'Spa',color:'#4f9e8a',icon:'<path d="M12 21c-4-3-7-6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 4-3 7-7 10z"/>'},
  pub:{label:'Pub & bar',color:'#b0761a',icon:'<path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M5 8a3 3 0 0 1 3-4 3 3 0 0 1 5 0 2.5 2.5 0 0 1 2 4M9 12v5"/>'},
  shopping:{label:'Shopping',color:'#a44f7a',icon:'<path d="M6 2 4 6v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6l-2-4zM4 6h16"/>'},
  train:{label:'Train',color:'#356b6b',icon:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l1.5-2m6.5 2-1.5-2"/>'},
  car:{label:'Car',color:'#5a6b4a',icon:'<path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13M4 13h16v3H4zM7 16v2m10-2v2"/>'},
  activity:{label:'Activity',color:'#6b7355',icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>'},
  plan:{label:'Plan',color:'#646B4E',icon:'<path d="M4 6h16M4 12h10M4 18h7"/>'},
  booking:{label:'Booking',color:'#6b7355',icon:'<path d="M5 4h14a1 1 0 0 1 1 1v15l-4-2-4 2-4-2-4 2V5a1 1 0 0 1 1-1z"/>'},
};
const typeOf=b=>TYPES[(b&&b.cat||'').toLowerCase()]||(b&&b.kind==='Flight'?TYPES.flight:TYPES.booking);
const icon=(cat,size)=>{ const t=TYPES[cat]||TYPES.booking; return '<svg class="ric" viewBox="0 0 24 24" fill="none" stroke="'+t.color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+t.label+'"'+(size?' style="width:'+size+'px;height:'+size+'px"':'')+'>'+t.icon+'</svg>'; };

/* ---------------- dates (same rules as the classic app) ---------------- */
const MONTHS={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
const WEEKDAY_RE=/\b(sun|sunday|mon|monday|tue|tues|tuesday|wed|weds|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday)\b/;
const WEEKDAY_N={sun:0,mon:1,tue:2,wed:3,thu:4,fri:5,sat:6};
function parseLoose(s){
  if(!s)return null; s=(''+s).toLowerCase();
  const iso=s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if(iso)return {mon:+iso[2]-1,day:+iso[3],isoYear:+iso[1]};
  const num=s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if(num){ let y=num[3]?+num[3]:null; if(y&&y<100)y+=2000; return {mon:+num[1]-1,day:+num[2],year:y}; }
  let mon=null; for(const k in MONTHS){ if(s.includes(k)){ mon=MONTHS[k]; break; } }
  if(mon===null)return null;
  const dm=s.match(/\b(\d{1,2})\b/), yr=s.match(/\b(20\d{2})\b/), wd=s.match(WEEKDAY_RE);
  const out={mon,day:dm?+dm[1]:1}; if(yr)out.year=+yr[1]; if(wd)out.dow=WEEKDAY_N[wd[1].slice(0,3)];
  return out;
}
function tripDateStrings(T){ const out=[];
  (T.bookings||[]).forEach(b=>['when','date','depDate','arrDate','checkIn','checkOut'].forEach(k=>b[k]&&out.push(b[k])));
  (T.days||[]).forEach(d=>d.date&&out.push(d.date)); (T.lodging||[]).forEach(L=>{ L.checkIn&&out.push(L.checkIn); L.checkOut&&out.push(L.checkOut); });
  if(T.dates)out.push(T.dates); return out; }
function weekdayYear(p){ const y0=new Date().getFullYear(); let best=null;
  for(let y=y0-3;y<=y0+3;y++){ const t=new Date(y,p.mon,p.day); if(t.getDay()!==p.dow)continue; if(best==null||Math.abs(t-Date.now())<Math.abs(best-Date.now()))best=t.getTime(); }
  return best; }
function tripAnchor(T){
  if(!T)return Date.now();
  if(T.anchor&&T.anchorV===2)return T.anchor;
  if(T.start){ const s=isoKey(T.start); if(s)return s; }
  const ps=tripDateStrings(T).map(parseLoose).filter(Boolean);
  const written=ps.filter(p=>p.year).map(p=>new Date(p.year,p.mon,p.day).getTime());
  if(written.length)return Math.min(...written);
  const votes=ps.filter(p=>p.dow!=null).map(weekdayYear).filter(Boolean);
  if(votes.length){ const byYear={}; votes.forEach(t=>{ const y=new Date(t).getFullYear(); (byYear[y]=byYear[y]||[]).push(t); });
    const top=Object.values(byYear).sort((a,b)=>b.length-a.length)[0]; return Math.min(...top); }
  const picked=ps.filter(p=>p.isoYear).map(p=>new Date(p.isoYear,p.mon,p.day).getTime());
  if(picked.length&&!T.anchor)return Math.min(...picked);
  return T.anchor||Date.now();
}
function stampAnchor(T){ if(T&&!(T.anchor&&T.anchorV===2)){ T.anchor=tripAnchor(Object.assign({},T,{anchor:T.anchor,anchorV:0})); T.anchorV=2; return true; } return false; }
function toSortable(p,a){
  if(p.year)return new Date(p.year,p.mon,p.day).getTime();
  const from=(a>3000?a:Date.now())-61*DAY, y=new Date(from).getFullYear();
  let t=new Date(y,p.mon,p.day).getTime(); if(t<from)t=new Date(y+1,p.mon,p.day).getTime();
  if(p.dow!=null&&new Date(t).getDay()!==p.dow){
    const Y=new Date(t).getFullYear();
    for(const y2 of [Y+1,Y-1,Y+2,Y-2]){ const t2=new Date(y2,p.mon,p.day); if(t2.getDay()===p.dow){ t=t2.getTime(); break; } }
  }
  return t;
}
function normDay(ts){ const d=new Date(ts); return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(); }
function keyOf(str,T){ const p=parseLoose(str); return p?normDay(toSortable(p,tripAnchor(T||D))):null; }
function isoKey(iso){ const m=(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?new Date(+m[1],+m[2]-1,+m[3]).getTime():null; }
function keyIso(k){ const d=new Date(k); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
// how dates are written into the trip: "Sat, 26 Dec 2026" (the classic app reads these too)
function storeDate(k){ const d=new Date(k); return DOW[d.getDay()]+', '+d.getDate()+' '+MON3[d.getMonth()]+' '+d.getFullYear(); }
const shortDay=k=>{ const d=new Date(k); return MON3[d.getMonth()]+' '+d.getDate(); };
const longDay=k=>{ const d=new Date(k); return DOW[d.getDay()]+' '+d.getDate()+' '+MON3[d.getMonth()]; };
function timeToMin(s){
  if(!s)return 9999;
  let m=(''+s).match(/(\d{1,2}):(\d{2})\s*(am|pm)/i)||(''+s).match(/\b(\d{1,2})\s*(am|pm)/i);
  if(m){ let hh=+m[1]; const mm=m[2]&&/^\d+$/.test(m[2])?+m[2]:0; const ap=(m[3]||m[2]||'').toLowerCase();
    if(ap==='pm'&&hh<12)hh+=12; if(ap==='am'&&hh===12)hh=0; return hh*60+mm; }
  m=(''+s).match(/\b(\d{1,2}):(\d{2})\b/); if(m)return (+m[1])*60+(+m[2]);
  return 9999;
}
function fmtClock(min){ if(min==null||min>=9999)return ''; let h=Math.floor(min/60), m=min%60; const ap=h>=12?'pm':'am'; h=h%12||12; return h+(m?':'+String(m).padStart(2,'0'):'')+ap; }
function minToHHMM(min){ return min>=9999?'':String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0'); }
const today0=()=>normDay(Date.now());
const nowMin=()=>{ const d=new Date(); return d.getHours()*60+d.getMinutes(); };
function untilText(ms){
  const m=Math.round(ms/60000); if(m<1)return 'now'; if(m<60)return 'in '+m+' min';
  const h=Math.floor(m/60), r=m%60; if(h<24)return 'in '+h+' hr'+(r?' '+r+' min':'');
  const d=Math.round(ms/DAY); return 'in '+d+' day'+(d===1?'':'s');
}

/* ---------------- storage ---------------- */
const STORE_KEY='ace2_store', BASE_KEY='ace2_base', ME_KEY='ace-me';
function fresh(name){ return {id:uid(),created:Date.now(),anchor:Date.now(),anchorV:2,name:name||'',dates:'',cur:'€',cover:'',days:[],lodging:[],bookings:[],wishlist:[],packing:[],phrases:[],numbers:[],addresses:[],budget:[],docs:[]}; }
let STORE=ls.get(STORE_KEY,null);
if(!STORE||!Array.isArray(STORE.trips)){
  // first open on this phone: start from the classic app's trips if it has any here
  const old=ls.get('ace_trips_v1',null);
  STORE={trips:(old&&Array.isArray(old.trips))?old.trips.map(t=>{ const c=sclone(t); delete c.docs; c.docs=[]; return c; }):[]};
  ls.set(STORE_KEY,STORE);
}
let D=null;          // the open trip
let VIEW='plan';     // plan | ideas | bookings | next
let saveT=0;
function save(){ clearTimeout(saveT); saveT=setTimeout(persist,120); }
function persist(){ clearTimeout(saveT); ls.set(STORE_KEY,STORE); scheduleCloud(); }
function commit(){ persist(); render(); }
const getMe=()=>Object.assign({name:'',color:'#C2432A'},ls.get(ME_KEY,{})||{});
function initialsOf(n){ const w=(n||'').trim().split(/\s+/).filter(Boolean); return w.length?(w[0][0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase():''; }
function meStamp(){ const m=getMe(), i=initialsOf(m.name); return i?{i,c:m.color}:undefined; }

/* ---------------- what's on each day ---------------- */
const bookingDate=b=>b.cat==='flight'?(b.depDate||b.date||''):(b.date||b.when||'');
const bookingTime=b=>b.cat==='flight'?(b.depTime||b.time||''):(b.time||b.when||'');
const cityOf=s=>(s||'').split(',')[0].trim();
function bookingLabel(b){
  if(b.cat==='flight'){ const to=cityOf(b.toCity)||b.destCity||b.toCode; return (b.flightNo?b.flightNo+' ':'Flight ')+(to?'to '+to:''); }
  return b.title||typeOf(b).label;
}
// lodging + the hotel booking it was imported with
function stays(T){ T=T||D; return (T.lodging||[]).map(L=>{ const ci=keyOf(L.checkIn,T), co=keyOf(L.checkOut,T); return {L,ci,co:co||(ci!=null?ci+DAY:null)}; }).filter(s=>s.ci!=null); }
function hotelBookingFor(L,T){ T=T||D; const n=(L.name||'').toLowerCase().trim(); return (T.bookings||[]).find(b=>b.cat==='hotel'&&(b.title||'').toLowerCase().trim()===n); }
function isStayDup(b,T){ T=T||D; if(b.cat!=='hotel')return false; const n=(b.title||'').toLowerCase().trim(); return (T.lodging||[]).some(L=>(L.name||'').toLowerCase().trim()===n); }
// every dated thing, as {key,min,kind,label,sub,cat,ref,tentative}
function dayItems(T){
  T=T||D; const out=[];
  (T.bookings||[]).forEach(b=>{
    if(b.cat==='hotel'&&isStayDup(b,T))return;
    if(b.cat==='hotel'){ const k=keyOf(b.checkIn||bookingDate(b),T); if(k!=null)out.push({key:k,min:9998,kind:'booking',label:'Check in · '+(b.title||'Hotel'),sub:b.address||'',cat:'hotel',ref:b}); return; }
    const k=keyOf(bookingDate(b),T); if(k==null)return;
    const min=timeToMin(bookingTime(b));
    if(b.cat==='flight'){
      const from=cityOf(b.fromCity)||b.fromCode||'';
      out.push({key:k,min,kind:'booking',label:'Fly to '+(cityOf(b.toCity)||b.destCity||b.toCode||'?'),sub:[b.flightNo,fmtClock(min),from&&'from '+from].filter(Boolean).join(' · '),cat:'flight',ref:b});
      const ak=b.arrDate?keyOf(b.arrDate,T):null;
      if(ak!=null&&ak!==k)out.push({key:ak,min:timeToMin(b.arrTime),kind:'arrive',label:'Land in '+(cityOf(b.toCity)||b.toCode||'?'),sub:[b.flightNo,b.toCode].filter(Boolean).join(' · '),cat:'flight',ref:b});
      return;
    }
    out.push({key:k,min,kind:'booking',label:b.title||typeOf(b).label,sub:[min<9999?fmtClock(min):'',b.tentative?'Idea':typeOf(b).label,b.address&&cityOf(b.address)].filter(Boolean).join(' · '),cat:(b.cat||'booking'),ref:b,tentative:!!b.tentative});
  });
  stays(T).forEach(s=>{
    out.push({key:s.ci,min:timeToMin(s.L.checkInTime)||9997,kind:'checkin',label:'Check in · '+(s.L.name||'Stay'),sub:s.L.address||'',cat:'hotel',ref:s.L});
    if(s.co!=null)out.push({key:s.co,min:timeToMin(s.L.checkOutTime)<9999?timeToMin(s.L.checkOutTime):600,kind:'checkout',label:'Check out · '+(s.L.name||'Stay'),sub:'',cat:'hotel',ref:s.L});
  });
  const flightDays=new Set(out.filter(x=>x.cat==='flight').map(x=>x.key));
  (T.days||[]).forEach(d=>{
    if(!(d.title||d.plan))return;
    const k=keyOf(d.date,T); if(k==null)return;
    if(/^fly to\b/i.test(d.title||'')&&flightDays.has(k))return;   // the classic app's copy of a flight
    out.push({key:k,min:timeToMin(d.time)<9999?timeToMin(d.time):9990,kind:'plan',label:d.title||'Plan',sub:(d.plan||'').split('\n')[0],cat:'plan',ref:d});
  });
  return out.sort((a,b)=>a.key-b.key||a.min-b.min);
}
function span(T){
  T=T||D; const ks=dayItems(T).map(x=>x.key);
  stays(T).forEach(s=>{ ks.push(s.ci); if(s.co!=null)ks.push(s.co); });
  const s0=isoKey(T.start), e0=isoKey(T.end);
  if(s0!=null)ks.push(s0); if(e0!=null)ks.push(e0);
  if(!ks.length)return null;
  return {start:s0!=null?s0:Math.min(...ks), end:Math.max(e0!=null?e0:-Infinity,...ks)};
}
function spanLabel(sp){ if(!sp)return ''; const n=Math.round((sp.end-sp.start)/DAY)+1;
  const a=new Date(sp.start), b=new Date(sp.end);
  return (sp.start===sp.end?shortDay(sp.start):shortDay(sp.start)+' – '+(a.getMonth()===b.getMonth()?b.getDate():shortDay(sp.end)))+' · '+n+' day'+(n===1?'':'s'); }
function statusOf(T){
  const sp=span(T); if(!sp)return {kind:'nodates'};
  const t=today0(), n=Math.round((sp.end-sp.start)/DAY)+1;
  if(t<sp.start){ const d=Math.round((sp.start-t)/DAY); return {kind:'before',sp,days:d,text:d===1?'Tomorrow':'In '+d+' days'}; }
  if(t<=sp.end)return {kind:'during',sp,text:'Day '+(Math.round((t-sp.start)/DAY)+1)+' of '+n};
  return {kind:'after',sp,text:'Done'};
}
// where you sleep on a given night
function stayOn(k){ return stays().find(s=>k>=s.ci&&k<s.co); }

/* ---------------- render ---------------- */
function render(){
  const app=$('#app');
  $('#navTrips').classList.toggle('on',!D);
  if(!D){ app.innerHTML=homeHTML(); bindHome(); return; }
  const st=statusOf(D);
  const showNext=st.kind==='during'||(st.kind==='before'&&st.days<=1);
  if(VIEW==='next'&&!showNext)VIEW='plan';
  const ideaN=(D.wishlist||[]).length;
  const showJ=st.kind==='during'||st.kind==='after';
  if(VIEW==='journal'&&!showJ)VIEW='plan';
  const tabs=[showNext&&['next','Next up'],['plan','Plan'],['ideas','Ideas'+(ideaN&&!(showNext&&showJ)?' · '+ideaN:'')],['bookings','Bookings'],showJ&&['journal','Journal']].filter(Boolean);
  app.innerHTML=
    '<div class="topbar"><button class="circ" aria-label="All trips" onclick="goHome()">'+IC.back+'</button>'+
    '<div class="grp"><button class="circ" aria-label="Trip options" onclick="openTripMenu()">'+IC.more+'</button><button class="circ" aria-label="Map" onclick="openMapPicker()">'+IC.map+'</button>'+(transitCities().length?'<button class="circ" aria-label="Getting around" onclick="openTransit()">'+IC.bus+'</button>':'')+'<button class="circ ask" aria-label="Ask about this trip" onclick="openAsk()">'+IC.ask+'</button></div></div>'+
    '<div class="title"><h1>'+esc(D.name||'Untitled trip')+'</h1><div class="sub"><span>'+esc(st.sp?spanLabel(st.sp):'No dates yet')+'</span>'+(st.text&&st.kind!=='after'?'<span class="chip'+(st.kind==='during'?' olive':'')+'">'+esc(st.text)+'</span>':'')+'</div></div>'+
    '<div class="tabs" role="tablist">'+tabs.map(t=>'<button role="tab" aria-selected="'+(VIEW===t[0])+'" onclick="setView(\''+t[0]+'\')">'+esc(t[1])+'</button>').join('')+'</div>'+
    '<section class="view" id="view"></section>';
  const v=$('#view');
  if(VIEW==='plan')renderPlan(v,st);
  else if(VIEW==='ideas')renderIdeas(v);
  else if(VIEW==='bookings')renderBookings(v);
  else if(VIEW==='journal')renderJournal(v);
  else renderNext(v);
}
function setView(v){ VIEW=v; render(); window.scrollTo(0,0); }

/* ---- home: all trips ---- */
function homeHTML(){
  const list=STORE.trips.map(T=>({T,st:statusOf(T)}));
  const order={during:0,before:1,nodates:2,after:3};
  list.sort((a,b)=>order[a.st.kind]-order[b.st.kind]||((a.st.sp&&a.st.sp.start)||0)-((b.st.sp&&b.st.sp.start)||0));
  const now=list.filter(x=>x.st.kind!=='after'), past=list.filter(x=>x.st.kind==='after').reverse();
  const card=({T,st})=>{
    let next='';
    if(st.kind!=='after'){ const t=today0(); const it=dayItems(T).find(x=>x.key>=t&&x.kind!=='checkout'); if(it)next='<div class="tx">'+icon(it.cat,16)+'<span>'+esc(it.label)+' · '+esc(it.key===t?'today':shortDay(it.key))+'</span></div>'; }
    return '<button class="trip" data-id="'+esc(T.id)+'"><div class="tn">'+esc(T.name||'Untitled trip')+'</div><div class="td"><span>'+esc(st.sp?spanLabel(st.sp):'No dates yet')+'</span>'+(st.text&&st.kind!=='after'?'<span class="chip'+(st.kind==='during'?' olive':'')+'">'+esc(st.text)+'</span>':'')+'</div>'+next+'</button>';
  };
  return '<div class="topbar"><div class="lockup"><svg><use href="#ace"/></svg>Ace Travel</div><button class="circ" aria-label="You" onclick="openYou()">'+SVG('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>')+'</button></div>'+
    '<div class="view">'+cloudBanner()+
    (now.length?'<div class="sec-h"><h2>Your trips</h2></div>'+now.map(card).join(''):'<div class="empty">No trips yet.<br>Tap <b>+</b> to start one.</div>')+
    (past.length?'<div class="label">Past trips</div>'+past.map(card).join(''):'')+'</div>';
}
function cloudBanner(){
  if(fbUser&&fbUser.emailVerified)return '';
  if(!fbReady)return '';
  return '<button class="banner" onclick="openYou()"><span class="bi">'+SVG('<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 7.9H7z"/>')+'</span><span style="flex:1"><div class="bt">Sign in to see your shared trips</div><div class="bs">Same account as the classic app</div></span><span class="pill gold">Sign in</span></button>';
}
function bindHome(){ document.querySelectorAll('.trip').forEach(b=>b.onclick=()=>openTrip(b.dataset.id)); }
function openTrip(id){
  D=STORE.trips.find(t=>t.id===id)||null; if(!D)return;
  if(stampAnchor(D))save();
  const st=statusOf(D); VIEW=st.kind==='during'?'next':'plan';
  ls.set('ace2_open',id); render(); window.scrollTo(0,0); refreshInbox();
}
function goHome(){ closeMap(); D=null; ls.set('ace2_open',null); closeSheet(); render(); window.scrollTo(0,0); }

/* ---- plan ---- */
function renderPlan(v,st){
  let h=inboxBanner();
  if(!st.sp){
    h+='<div class="empty">When are you going?<br><br><button class="btn" style="max-width:240px" onclick="openTripEdit()">Set the dates</button></div>';
    h+='<div class="note" style="text-align:center">Or tap <b>+</b> to add a booking and the dates fill in.</div>';
    v.innerHTML=h; return;
  }
  const items=dayItems(), byDay={};
  items.forEach(x=>(byDay[x.key]=byDay[x.key]||[]).push(x));
  const days=[]; for(let k=st.sp.start;k<=st.sp.end;k=normDay(k+DAY*1.5))days.push(k);
  const planned=days.filter(k=>(byDay[k]||[]).length).length;
  h+='<div class="sec-h"><h2>Your days</h2><span>'+planned+' planned · '+(days.length-planned)+' open</span></div>';
  const t=today0();
  days.forEach(k=>{
    const its=byDay[k]||[], d=new Date(k);
    const main=its.find(x=>x.kind!=='checkout')||its[0];
    const stay=stayOn(k);
    const cls='row'+(its.length?'':' open')+(k<t?' past':'')+(k===t?' today':'');
    let mid, right='';
    if(its.length){
      const others=its.filter(x=>x!==main).map(x=>x.label);
      mid='<div class="rt">'+esc(main.label)+'</div><div class="rs">'+esc([main.sub,...others].filter(Boolean).join(' · ')||(stay?'Staying at '+stay.L.name:''))+'</div>';
      right=its.some(x=>x.tentative)?'<span class="tag">Idea</span>':icon(main.cat);
    }else{
      mid='<div class="rt">Open day</div><div class="rs">'+esc(stay?'Staying at '+(stay.L.name||'your stay'):'Nothing planned yet')+'</div>';
      right='<span class="pill">Plan</span>';
    }
    h+='<button class="'+cls+'" onclick="openDay('+k+')"><div class="dnum"><div class="w">'+DOW[d.getDay()]+'</div><div class="n">'+d.getDate()+'</div></div><div class="rmid">'+mid+'</div>'+right+'</button>';
  });
  v.innerHTML=h;
  if(st.kind==='during')setTimeout(()=>{ const e=v.querySelector('.row.today'); if(e)e.scrollIntoView({block:'center'}); },50);
}

/* ---- one day ---- */
function openDay(k){
  const its=dayItems().filter(x=>x.key===k);
  const stay=stayOn(k);
  const ideas=(D.wishlist||[]);
  let h='<div class="sh"><h2>'+esc(longDay(k))+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
  if(stay)h+='<div class="note">'+IC.pin.replace('<svg','<svg style="width:14px;height:14px;vertical-align:-2px"')+' Staying at <b>'+esc(stay.L.name||'')+'</b></div>';
  if(its.length)its.forEach((x,i)=>{ h+='<button class="row" data-i="'+i+'"><span class="time">'+esc(x.min<9000?fmtClock(x.min):'')+'</span><div class="rmid"><div class="rt">'+esc(x.label)+'</div><div class="rs">'+esc(x.sub||'')+'</div></div>'+(x.tentative?'<span class="tag">Idea</span>':icon(x.cat))+'</button>'; });
  else h+='<div class="empty">Nothing planned yet.</div>';
  h+='<div class="label">Add to this day</div>'+
    '<button class="opt" id="dPlan"><span class="oi">'+TYPES.plan.icon.replace(/^/,'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">')+'</svg></span><span><div class="ot">Write a plan</div><div class="os">“Walk the South Bank, then the Tate”</div></span></button>'+
    (ideas.length?'<button class="opt" id="dIdea"><span class="oi">'+IC.idea+'</span><span><div class="ot">Pick from your ideas</div><div class="os">'+ideas.length+' idea'+(ideas.length===1?'':'s')+' not on a day yet</div></span></button>':'')+
    (k<=today0()?'<button class="opt" id="dJ"><span class="oi">'+IC.book+'</span><span><div class="ot">'+(jHas(k)?'Read the journal':'Write in the journal')+'</div><div class="os">The day’s memories and photos</div></span></button>':'')+
    '<button class="opt" id="dBook"><span class="oi">'+IC.file+'</span><span><div class="ot">Add a booking</div><div class="os">From an email, PDF or screenshot</div></span></button>';
  openSheet(h,s=>{
    s.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>openItem(its[+b.dataset.i]));
    s.querySelector('#dPlan').onclick=()=>editPlan(null,k);
    const di=s.querySelector('#dIdea'); if(di)di.onclick=()=>pickIdeaFor(k);
    const dj=s.querySelector('#dJ'); if(dj)dj.onclick=()=>openJournal(k);
    s.querySelector('#dBook').onclick=()=>openAdd();
  });
}
function openItem(x){
  if(x.kind==='plan')return editPlan(x.ref);
  if(x.cat==='hotel'&&D.lodging.includes(x.ref))return openStay(x.ref);
  openBooking(x.ref);
}
function editPlan(d,k){
  const isNew=!d; d=d||{id:uid(),date:storeDate(k),title:'',plan:'',by:meStamp()};
  const key=k!=null?k:keyOf(d.date);
  const h='<div class="sh"><h2>'+(isNew?'Plan for ':'')+esc(key!=null?longDay(key):'a day')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<label class="f">What<input type="text" id="pT" value="'+esc(d.title)+'" placeholder="e.g. Borough Market, then the Tate"></label>'+
    '<div class="f2"><label class="f">Day<input type="date" id="pD" value="'+(key!=null?keyIso(key):'')+'"></label><label class="f">Time (optional)<input type="time" id="pM" value="'+esc(minToHHMM(timeToMin(d.time)))+'"></label></div>'+
    '<label class="f">Notes<textarea id="pN" placeholder="Anything to remember">'+esc(d.plan)+'</textarea></label>'+
    '<button class="btn" id="pS">'+(isNew?'Add to the day':'Save')+'</button>'+(isNew?'':'<button class="btn danger" id="pX">Remove</button>');
  openSheet(h,s=>{
    if(isNew)setTimeout(()=>s.querySelector('#pT').focus(),250);
    s.querySelector('#pS').onclick=()=>{
      const t=s.querySelector('#pT').value.trim(), n=s.querySelector('#pN').value.trim(), dk=isoKey(s.querySelector('#pD').value), tm=s.querySelector('#pM').value;
      if(!t&&!n)return toast('Write what you’re planning first');
      d.title=t; d.plan=n; if(dk!=null)d.date=storeDate(dk); d.time=tm?fmtClock(timeToMin(tm)):'';
      if(isNew)D.days.push(d);
      closeSheet(); commit(); toast(isNew?'Added to '+shortDay(dk!=null?dk:key):'Saved');
    };
    const x=s.querySelector('#pX'); if(x)x.onclick=()=>{ closeSheet(); removeWithUndo(D.days,d,'Plan'); };
  });
}

/* ---- ideas ---- */
let ideaFilter='';
function ideaCat(w){ return w.cat||'activity'; }
function renderIdeas(v){
  const list=D.wishlist||[];
  const pencilled=(D.bookings||[]).filter(b=>b.tentative);
  const cats=[...new Set(list.map(ideaCat))];
  if(ideaFilter&&!cats.includes(ideaFilter))ideaFilter='';
  let h='<div class="ideas-tools"><form class="inline-add" id="ideaForm"><input type="text" id="ideaIn" placeholder="Add an idea or paste a link" autocomplete="off" enterkeyhint="done"><button class="pill dark" style="height:46px">Add</button></form>'+
    '<div class="btns"><button class="pill gold" style="flex:1;height:40px" onclick="openPlaceFinder()">'+IC.pin.replace('<svg','<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:4px"')+'Save a place</button><button class="pill" style="flex:1;height:40px" onclick="suggestIdeas()">'+IC.ask.replace('<svg','<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:4px"')+'Suggest</button><button class="pill" style="flex:1;height:40px" onclick="ideaFromScreenshot()">Screenshot</button></div></div>';
  if(cats.length>1)h+='<div class="chips"><button aria-pressed="'+(!ideaFilter)+'" data-c="">All · '+list.length+'</button>'+cats.map(c=>'<button aria-pressed="'+(ideaFilter===c)+'" data-c="'+c+'">'+esc((TYPES[c]||TYPES.activity).label)+'</button>').join('')+'</div>';
  const shown=list.filter(w=>!ideaFilter||ideaCat(w)===ideaFilter);
  if(!list.length)h+='<div class="empty">Restaurants, pubs, shops, sights, anything you might want to do.<br>Add them here, or tap a place on the map to save it.</div>';
  shown.forEach(w=>{
    if(w.place){ h+='<div class="row" data-w="'+esc(w.id)+'">'+icon(ideaCat(w))+'<div class="rmid"><div class="rt">'+esc(w.text)+' <span class="star">★</span></div><div class="rs">'+esc([(TYPES[ideaCat(w)]||TYPES.activity).label,w.note||shortAddr(w.place.addr)].filter(Boolean).join(' · '))+(w.place.url?' · <a class="link" href="'+esc(w.place.url)+'" target="_blank" rel="noopener">map</a>':'')+'</div></div><button class="pill" data-day="'+esc(w.id)+'">Add to a day</button></div>'; return; }
    const url=(w.text||'').match(/https?:\/\/\S+/), label=(w.text||'').replace(/https?:\/\/\S+/,'').trim()||(url?url[0].replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'Idea');
    h+='<div class="row" data-w="'+esc(w.id)+'">'+icon(ideaCat(w))+'<div class="rmid"><div class="rt">'+esc(label)+'</div><div class="rs">'+esc([(TYPES[ideaCat(w)]||TYPES.activity).label,w.note].filter(Boolean).join(' · '))+(url?' · <a class="link" href="'+esc(url[0])+'" target="_blank" rel="noopener">link</a>':'')+'</div></div><button class="pill" data-day="'+esc(w.id)+'">Add to a day</button></div>';
  });
  if(pencilled.length){
    h+='<div class="label">On a day</div>';
    pencilled.forEach(b=>{ const k=keyOf(bookingDate(b)); h+='<button class="row" data-b="'+esc(b.id)+'">'+icon(b.cat)+'<div class="rmid"><div class="rt">'+esc(b.title)+'</div><div class="rs">'+esc(typeOf(b).label)+'</div></div><span class="tag">'+esc(k!=null?shortDay(k):'?')+'</span></button>'; });
  }
  v.innerHTML=h;
  $('#ideaForm').onsubmit=e=>{ e.preventDefault(); const i=$('#ideaIn'); const t=i.value.trim(); if(!t)return;
    if(isMapsLink(t)&&mapsKeyAny()){ i.value=''; return openPlaceFinder(t); }
    D.wishlist.push({id:uid(),text:t,cat:guessCat(t),note:'',by:meStamp()}); i.value=''; commit(); setTimeout(()=>{ const n=$('#ideaIn'); n&&n.focus(); },30); };
  v.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{ ideaFilter=b.dataset.c; render(); });
  v.querySelectorAll('[data-day]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); pickDayFor(D.wishlist.find(w=>w.id===b.dataset.day)); });
  v.querySelectorAll('[data-w]').forEach(r=>r.onclick=e=>{ if(e.target.closest('a,button'))return; openIdea(D.wishlist.find(w=>w.id===r.dataset.w)); });
  v.querySelectorAll('[data-b]').forEach(r=>r.onclick=()=>openBooking(D.bookings.find(b=>b.id===r.dataset.b)));
}
function guessCat(t){ t=t.toLowerCase();
  if(/\b(pub|bar|cocktails?|wine bar|brewery|taproom)\b/.test(t))return 'pub';
  if(/restaurant|dinner|lunch|brunch|breakfast|roast|bistro|trattoria|pizza|sushi|food|eat|market/.test(t))return 'restaurant';
  if(/coffee|caf[eé]|bakery/.test(t))return 'coffee';
  if(/museum|gallery|tower|palace|abbey|cathedral|church|castle|bridge|tour|sight/.test(t))return 'museum';
  if(/show|theatre|theater|concert|match|game|ticket|opera|musical|west end/.test(t))return 'event';
  if(/spa|massage|sauna|hammam/.test(t))return 'spa';
  if(/shop|boutique|store/.test(t))return 'shopping';
  return 'activity'; }
function tripDays(){ const sp=span(); if(!sp)return []; const out=[]; for(let k=sp.start;k<=sp.end;k=normDay(k+DAY*1.5))out.push(k); return out; }
function pickDayFor(w){
  if(!w)return;
  const days=tripDays();
  if(!days.length){ toast('Set the trip dates first'); return openTripEdit(); }
  const t=today0();
  let h='<div class="sh"><h2>Which day?</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><div class="note">'+esc(w.text)+'</div>';
  const byDay={}; dayItems().forEach(x=>(byDay[x.key]=byDay[x.key]||[]).push(x));
  days.forEach(k=>{ const d=new Date(k), its=byDay[k]||[]; h+='<button class="row'+(k<t?' past':'')+'" data-k="'+k+'"><div class="dnum"><div class="w">'+DOW[d.getDay()]+'</div><div class="n">'+d.getDate()+'</div></div><div class="rmid"><div class="rt">'+esc(its.length?its[0].label:'Open day')+'</div><div class="rs">'+esc(its.length>1?'+'+(its.length-1)+' more':'')+'</div></div></button>'; });
  openSheet(h,s=>s.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ ideaToDay(w,+b.dataset.k); }));
}
function pickIdeaFor(k){
  const list=D.wishlist||[];
  let h='<div class="sh"><h2>Ideas for '+esc(longDay(k))+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
  list.forEach(w=>{ h+='<button class="row" data-w="'+esc(w.id)+'">'+icon(ideaCat(w))+'<div class="rmid"><div class="rt">'+esc(w.text)+'</div><div class="rs">'+esc((TYPES[ideaCat(w)]||TYPES.activity).label)+'</div></div><span class="pill">Add</span></button>'; });
  openSheet(h,s=>s.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>ideaToDay(list.find(w=>w.id===b.dataset.w),k)));
}
// an idea on a day is a pencilled-in booking (same as the classic app), and leaves the ideas list
function ideaToDay(w,k){
  const lbl=storeDate(k);
  D.bookings.push({id:uid(),kind:(TYPES[ideaCat(w)]||TYPES.activity).label,cat:ideaCat(w),title:w.text,date:lbl,when:lbl,time:'',details:w.note||'',tentative:true,by:w.by||meStamp(),ideaId:w.id,...(w.place?{address:w.place.addr||'',place:w.place,geo:w.geo&&{...w.geo,q:w.place.addr||w.text}}:{})});
  D.wishlist=D.wishlist.filter(x=>x.id!==w.id);
  closeSheet(); commit(); toast('Pencilled in for '+shortDay(k));
}
function openIdea(w){
  if(!w)return;
  const h='<div class="sh"><h2>'+(w.place?'Saved place':'Idea')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<label class="f">Idea<input type="text" id="iT" value="'+esc(w.text)+'"></label>'+
    '<label class="f">Kind<select id="iC">'+['restaurant','coffee','pub','museum','event','activity','shopping','spa'].map(c=>'<option value="'+c+'"'+(ideaCat(w)===c?' selected':'')+'>'+TYPES[c].label+'</option>').join('')+'</select></label>'+
    '<label class="f">Notes<textarea id="iN" placeholder="Why, where, who recommended it">'+esc(w.note||'')+'</textarea></label>'+
    (w.place?'<div class="note">★ Saved place'+(w.place.addr?' · '+esc(w.place.addr):'')+'</div>'+(w.place.url?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+esc(w.place.url)+'" target="_blank" rel="noopener">Open in Google Maps</a>':'')+'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+esc(transitUrl(w.text+(w.place.addr?', '+w.place.addr:'')))+'" target="_blank" rel="noopener">Get there</a>':'')+
    '<button class="btn gold" id="iD">Add to a day</button><button class="btn" id="iS">Save</button><button class="btn danger" id="iX">Remove idea</button>';
  openSheet(h,s=>{
    const keep=()=>{ w.text=s.querySelector('#iT').value.trim()||w.text; w.cat=s.querySelector('#iC').value; w.note=s.querySelector('#iN').value.trim(); };
    s.querySelector('#iS').onclick=()=>{ keep(); closeSheet(); commit(); };
    s.querySelector('#iD').onclick=()=>{ keep(); save(); pickDayFor(w); };
    s.querySelector('#iX').onclick=()=>{ closeSheet(); removeWithUndo(D.wishlist,w,'Idea'); };
  });
}

/* ---- bookings ---- */
function renderBookings(v){
  const t=today0();
  const sts=stays().sort((a,b)=>a.ci-b.ci);
  const bks=(D.bookings||[]).filter(b=>!b.tentative&&!isStayDup(b)).map(b=>({b,k:keyOf(b.cat==='hotel'?(b.checkIn||bookingDate(b)):bookingDate(b)),m:timeToMin(bookingTime(b))})).sort((a,b)=>(a.k==null?1e15:a.k)-(b.k==null?1e15:b.k)||a.m-b.m);
  const flights=bks.filter(x=>x.b.cat==='flight'), other=bks.filter(x=>x.b.cat!=='flight');
  let h='';
  if(!sts.length&&!bks.length){ v.innerHTML=inboxBanner()+'<div class="empty">No bookings yet.<br>Tap <b>+</b> to add one from an email, a PDF or a screenshot.</div>'; return; }
  h+=inboxBanner();
  const row=(attr,cat,title,sub,k,past)=>'<button class="row'+(past?' past':'')+'" '+attr+'>'+icon(cat)+'<div class="rmid"><div class="rt">'+esc(title)+'</div><div class="rs">'+esc(sub)+'</div></div>'+(k!=null?'<span class="tag">'+esc(shortDay(k))+'</span>':'')+'</button>';
  if(flights.length){ h+='<div class="label">Flights</div>'; flights.forEach(({b,k,m})=>{ h+=row('data-b="'+esc(b.id)+'"','flight',bookingLabel(b),[(b.fromCode||cityOf(b.fromCity))&&(b.fromCode||cityOf(b.fromCity))+' → '+(b.toCode||cityOf(b.toCity)),fmtClock(m),b.confirmation&&'Conf '+b.confirmation].filter(Boolean).join(' · '),k,k!=null&&k<t); }); }
  if(sts.length){ h+='<div class="label">Stays</div>'; sts.forEach(s=>{ const n=Math.round((s.co-s.ci)/DAY); h+=row('data-l="'+esc(s.L.id)+'"','hotel',s.L.name||'Stay',[n+' night'+(n===1?'':'s'),cityOf(s.L.address)].filter(Boolean).join(' · '),s.ci,s.co<t); }); }
  if(other.length){ h+='<div class="label">Everything else</div>'; other.forEach(({b,k,m})=>{ h+=row('data-b="'+esc(b.id)+'"',b.cat||'booking',bookingLabel(b),[typeOf(b).label,fmtClock(m),b.confirmation&&'Conf '+b.confirmation].filter(Boolean).join(' · '),k,k!=null&&k<t); }); }
  v.innerHTML=h;
  v.querySelectorAll('[data-b]').forEach(r=>r.onclick=()=>openBooking(D.bookings.find(b=>b.id===r.dataset.b)));
  v.querySelectorAll('[data-l]').forEach(r=>r.onclick=()=>openStay(D.lodging.find(L=>L.id===r.dataset.l)));
}
const FIELD_LABELS={flightNo:'Flight',confirmation:'Confirmation',fromCode:'From',toCode:'To',fromCity:'From city',toCity:'To city',depDate:'Departs',depTime:'Departure time',arrDate:'Arrives',arrTime:'Arrival time',
  fromTerminal:'Terminal',toTerminal:'Arrival terminal',seats:'Seats',cabin:'Cabin',aircraft:'Aircraft',duration:'Duration',title:'Name',date:'Date',time:'Time',when:'When',checkIn:'Check in',checkOut:'Check out',
  address:'Address',phone:'Phone',party:'Party',room:'Room',roomType:'Room',details:'Details',name:'Name'};
function kvHTML(obj,keys){
  const rows=keys.filter(k=>obj[k]&&(''+obj[k]).trim()).map(k=>{
    const v=''+obj[k]; let val=esc(v);
    if(k==='phone')val='<a href="tel:'+esc(v.replace(/[^\d+]/g,''))+'">'+esc(v)+'</a>';
    else if(k==='address')val='<a href="'+mapsUrl(v)+'" target="_blank" rel="noopener">'+esc(v)+'</a>';
    else if(k==='confirmation')val='<span class="copy" data-copy="'+esc(v)+'">'+esc(v)+'</span>';
    return '<div><span class="k">'+esc(FIELD_LABELS[k]||k)+'</span><span class="v'+(k==='confirmation'?' copy':'')+'"'+(k==='confirmation'?' data-copy="'+esc(v)+'"':'')+'>'+val+'</span></div>';
  });
  return rows.length?'<div class="kv">'+rows.join('')+'</div>':'';
}
const mapsUrl=q=>'https://maps.apple.com/?q='+encodeURIComponent(q);
function bindCopy(s){ s.querySelectorAll('[data-copy]').forEach(e=>e.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); navigator.clipboard&&navigator.clipboard.writeText(e.dataset.copy).then(()=>toast('Copied '+e.dataset.copy),()=>{}); }); }
function emailLink(o){ return o&&o.email&&o.email.threadId?'https://mail.google.com/mail/u/0/#all/'+encodeURIComponent(o.email.threadId):''; }
function openBooking(b){
  if(!b)return;
  const k=keyOf(bookingDate(b));
  const keys=b.cat==='flight'?['flightNo','confirmation','depDate','depTime','fromCode','fromCity','fromTerminal','arrDate','arrTime','toCode','toCity','toTerminal','seats','cabin','duration','aircraft','phone','details']
    :['confirmation','date','time','checkIn','checkOut','address','phone','party','seats','details'];
  const shown=Object.assign({},b); if(b.cat!=='flight'&&!b.date)shown.date=b.when;
  const link=emailLink(b);
  const h='<div class="sh"><h2>'+esc(bookingLabel(b))+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="note">'+esc(typeOf(b).label)+(k!=null?' · '+esc(longDay(k)):'')+(b.tentative?' · <b>pencilled in</b>':'')+'</div>'+
    kvHTML(shown,keys)+
    '<div class="btns">'+((b.address||b.title)&&b.cat!=='flight'?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+esc(transitUrl(b.address||b.title))+'" target="_blank" rel="noopener">Get there</a>':'')+(link?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+link+'" target="_blank" rel="noopener">Original email</a>':'')+'</div>'+
    (b.tentative?'<button class="btn gold" id="bC">It’s booked</button><button class="btn ghost" id="bI">Back to ideas</button>':'')+
    '<button class="btn ghost" id="bE">Edit</button><button class="btn danger" id="bX">Delete</button>';
  openSheet(h,s=>{
    bindCopy(s);
    s.querySelector('#bE').onclick=()=>editBooking(b);
    s.querySelector('#bX').onclick=()=>{ closeSheet(); removeWithUndo(D.bookings,b,bookingLabel(b)); };
    const c=s.querySelector('#bC'); if(c)c.onclick=()=>{ b.tentative=false; closeSheet(); commit(); toast('Marked as booked'); };
    const i=s.querySelector('#bI'); if(i)i.onclick=()=>{ D.wishlist.push({id:b.ideaId||uid(),text:b.title,cat:b.cat,note:b.details||'',by:b.by,...(b.place?{place:b.place,geo:b.geo&&{...b.geo,q:b.title}}:{})}); D.bookings=D.bookings.filter(x=>x!==b); closeSheet(); commit(); toast('Moved back to ideas'); };
  });
}
function editBooking(b){
  const flight=b.cat==='flight';
  const dateK=keyOf(bookingDate(b)), arrK=flight&&b.arrDate?keyOf(b.arrDate):null;
  const tx=(id,lbl,val,ph)=>'<label class="f">'+lbl+'<input type="text" id="'+id+'" value="'+esc(val||'')+'" placeholder="'+esc(ph||'')+'"></label>';
  let h='<div class="sh"><h2>Edit</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
  if(flight)h+='<div class="f2">'+tx('eFn','Flight',b.flightNo,'DL16')+tx('eCf','Confirmation',b.confirmation)+'</div>'+
    '<div class="f2">'+tx('eFc','From',b.fromCode,'DTW')+tx('eTc','To',b.toCode,'LHR')+'</div>'+
    '<div class="f2"><label class="f">Departs<input type="date" id="eD" value="'+(dateK!=null?keyIso(dateK):'')+'"></label><label class="f">Time<input type="time" id="eT" value="'+minToHHMM(timeToMin(b.depTime))+'"></label></div>'+
    '<div class="f2"><label class="f">Arrives<input type="date" id="eAD" value="'+(arrK!=null?keyIso(arrK):'')+'"></label><label class="f">Time<input type="time" id="eAT" value="'+minToHHMM(timeToMin(b.arrTime))+'"></label></div>'+
    '<div class="f2">'+tx('eTerm','Terminal',b.fromTerminal)+tx('eSeat','Seats',b.seats)+'</div>'+tx('eTo','Arrival city',b.toCity);
  else h+=tx('eTi','Name',b.title)+
    '<div class="f2"><label class="f">Date<input type="date" id="eD" value="'+(dateK!=null?keyIso(dateK):'')+'"></label><label class="f">Time<input type="time" id="eT" value="'+minToHHMM(timeToMin(bookingTime(b)))+'"></label></div>'+
    tx('eCf','Confirmation',b.confirmation)+tx('eAd','Address',b.address)+
    '<label class="f">Kind<select id="eK">'+['restaurant','coffee','museum','event','activity','train','car','shopping','spa','hotel','booking'].map(c=>'<option value="'+c+'"'+((b.cat||'booking')===c?' selected':'')+'>'+TYPES[c].label+'</option>').join('')+'</select></label>';
  h+='<label class="f">Details<textarea id="eDt">'+esc(b.details||'')+'</textarea></label><button class="btn" id="eS">Save</button>';
  openSheet(h,s=>{
    const val=id=>{ const e=s.querySelector('#'+id); return e?e.value.trim():undefined; };
    s.querySelector('#eS').onclick=()=>{
      const dk=isoKey(val('eD')), tm=val('eT');
      if(flight){
        Object.assign(b,{flightNo:val('eFn'),confirmation:val('eCf'),fromCode:val('eFc').toUpperCase(),toCode:val('eTc').toUpperCase(),fromTerminal:val('eTerm'),seats:val('eSeat'),toCity:val('eTo')});
        if(dk!=null)b.depDate=storeDate(dk); b.depTime=tm?fmtClock(timeToMin(tm)):'';
        const ak=isoKey(val('eAD')); b.arrDate=ak!=null&&ak!==dk?storeDate(ak):''; const at=val('eAT'); b.arrTime=at?fmtClock(timeToMin(at)):'';
      }else{
        b.title=val('eTi'); b.confirmation=val('eCf'); b.address=val('eAd'); b.cat=val('eK'); b.kind=typeOf(b).label;
        if(dk!=null){ b.date=storeDate(dk); b.when=b.date; } b.time=tm?fmtClock(timeToMin(tm)):'';
      }
      b.details=val('eDt'); closeSheet(); commit(); toast('Saved');
    };
  });
}
function openStay(L){
  if(!L)return;
  const hb=hotelBookingFor(L)||{};
  const shown=Object.assign({},L); ['confirmation','address','phone'].forEach(k=>{ if(!shown[k]&&hb[k])shown[k]=hb[k]; }); if(!shown.details&&hb.details)shown.details=hb.details;
  const link=emailLink(L)||emailLink(hb);
  const ci=keyOf(L.checkIn), co=keyOf(L.checkOut);
  const h='<div class="sh"><h2>'+esc(L.name||'Stay')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    kvHTML(shown,['checkIn','checkOut','confirmation','address','phone','roomType','room','details'])+
    '<div class="btns">'+(shown.address||L.name?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+esc(transitUrl(shown.address||L.name))+'" target="_blank" rel="noopener">Get there</a>':'')+(link?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+link+'" target="_blank" rel="noopener">Original email</a>':'')+'</div>'+
    '<div class="label">Edit</div><label class="f">Name<input type="text" id="sN" value="'+esc(L.name||'')+'"></label>'+
    '<div class="f2"><label class="f">Check in<input type="date" id="sI" value="'+(ci!=null?keyIso(ci):'')+'"></label><label class="f">Check out<input type="date" id="sO" value="'+(co!=null?keyIso(co):'')+'"></label></div>'+
    '<label class="f">Address<input type="text" id="sA" value="'+esc(shown.address||'')+'"></label><label class="f">Confirmation<input type="text" id="sC" value="'+esc(shown.confirmation||'')+'"></label>'+
    '<button class="btn" id="sS">Save</button><button class="btn danger" id="sX">Delete stay</button>';
  openSheet(h,s=>{
    bindCopy(s);
    s.querySelector('#sS').onclick=()=>{
      const oldName=L.name; L.name=s.querySelector('#sN').value.trim()||L.name;
      const i=isoKey(s.querySelector('#sI').value), o=isoKey(s.querySelector('#sO').value);
      if(i!=null)L.checkIn=storeDate(i); if(o!=null)L.checkOut=storeDate(o);
      L.address=s.querySelector('#sA').value.trim(); L.confirmation=s.querySelector('#sC').value.trim();
      if(hb.id){ hb.title=L.name; hb.address=L.address; hb.confirmation=L.confirmation; hb.when=[L.checkIn,L.checkOut].filter(Boolean).join(' → '); }
      void oldName; closeSheet(); commit(); toast('Saved');
    };
    s.querySelector('#sX').onclick=()=>{ closeSheet(); if(hb.id)D.bookings=D.bookings.filter(x=>x!==hb); removeWithUndo(D.lodging,L,L.name||'Stay'); };
  });
}

/* ---- getting around: public transport guides (beta: London, Copenhagen, Paris) ---- */
const transitUrl=(dest,from)=>'https://www.google.com/maps/dir/?api=1&travelmode=transit&destination='+encodeURIComponent(dest)+(from?'&origin='+encodeURIComponent(from):'');
const TRANSIT={
  London:{
    match:/\b(london|heathrow|gatwick|stansted|luton|LHR|LGW|STN|LTN|LCY)\b/i,
    site:['tfl.gov.uk','https://tfl.gov.uk'],
    intro:'The Tube, buses and trains all take the same payment: tap your card or phone. Nothing to buy first.',
    sections:[
      ['How to pay',[
        'Tap a contactless card, or your phone with Apple Pay, on the yellow reader.',
        'Tube and trains: tap in <b>and</b> out with the <b>same</b> card or phone, or you’re charged the maximum fare. Buses: tap on only.',
        'You each need your own card or phone. One card can’t pay for two people.',
        'Spending stops at a daily cap (about £8–9 in central London), so there’s no pass to buy.',
        'Hold just one card to the reader. Two cards in a wallet can charge the wrong one.']],
      ['Rough fares',[
        'Tube in central London: about £3 a ride.',
        'Bus: £1.75, and any more buses within an hour are free.',
        'Heathrow to central London: about £6 on the Piccadilly line, £13 on the Elizabeth line, £25 or more on the Heathrow Express.']],
      ['Good to know',[
        'Stand on the right on escalators; people walk on the left.',
        'Let people off before you get on.',
        'The Night Tube runs Friday and Saturday nights on some lines. Night buses run every night.',
        '<b>Christmas:</b> nothing runs on Christmas Day. Boxing Day (Dec 26) has a much smaller service and some lines are closed, so check tfl.gov.uk before you land and before the match.',
        '<b>Tottenham Hotspur Stadium:</b> White Hart Lane station is closest. Seven Sisters (Victoria line) is about 20 minutes’ walk. Expect queues after the final whistle.']],
      ['Apps',['<b>Citymapper</b> is the best planner for London. <b>Google Maps</b> and <b>TfL Go</b> work well too.']],
    ],
    airports:[
      [/heathrow|LHR/i,'Heathrow','The <b>Elizabeth line</b> is the easy choice: direct to central London and the City (Liverpool Street) in about 45 minutes. The <b>Piccadilly line</b> is cheaper but slower. A taxi or Uber is about an hour and £70–110. On Boxing Day, check the Elizabeth line and Heathrow Express are running.'],
      [/gatwick|LGW/i,'Gatwick','<b>Thameslink</b> goes straight through central London (London Bridge, Farringdon). The <b>Gatwick Express</b> goes to Victoria. Both take about 30–45 minutes.'],
    ],
  },
  Copenhagen:{
    match:/\b(copenhagen|k[øo]benhavn|kastrup|CPH)\b/i,
    site:['dinoffentligetransport.dk','https://dinoffentligetransport.dk'],
    intro:'Clean, quick and simple. The metro runs every few minutes, all day and all night.',
    sections:[
      ['How to pay',[
        'There are no ticket gates, but inspectors check often. Riding without a ticket costs about <b>DKK 750 each</b>.',
        'Buy tickets in the <b>DOT Billetter</b> app (DOT Tickets) <b>before</b> you get on.',
        'Easiest: a <b>City Pass</b> in the app, for unlimited travel for 24 to 120 hours. Pick the one that covers zones 1–4 so the airport is included.',
        'A Copenhagen Card also includes all public transport.']],
      ['Getting around',[
        'The metro is driverless and runs 24/7. M1 and M2 cross the centre, and the M3 City Circle loops round it.',
        'S-trains, buses and harbour buses (boats) use the same tickets.',
        'A single ticket is roughly DKK 25–40, depending on how many zones you cross.']],
      ['Good to know',[
        '<b>Bike lanes are busy and fast.</b> Don’t stand or walk in them, and look both ways before you cross one.',
        'Stand on the right on escalators.',
        'Want to cycle? Bycyklen city bikes and Donkey Republic rent by the hour.']],
      ['Apps',['<b>DOT Billetter</b> for tickets. <b>Rejseplanen</b> or <b>Google Maps</b> for routes.']],
    ],
    airports:[
      [/copenhagen|kastrup|CPH/i,'Copenhagen Airport','Take the <b>metro (M2)</b> from Lufthavnen station, right by arrivals. It reaches the city centre (Kongens Nytorv) in about 15 minutes, every few minutes, day and night. The train to Copenhagen Central is about 15 minutes too. The airport is in zone 4, so your ticket must cover it (a 1–4 zone City Pass does). A taxi is about 20 minutes.'],
    ],
  },
  Paris:{
    match:/\b(paris|charles de gaulle|orly|beauvais|CDG|ORY|BVA)\b/i,
    site:['ratp.fr','https://www.ratp.fr/en'],
    intro:'The metro is the fastest way around. Paper tickets are gone, so set up your phone or a card first.',
    sections:[
      ['How to pay',[
        'On your iPhone: buy tickets in the <b>Bonjour RATP</b> or <b>Île-de-France Mobilités</b> app and add them to Apple Wallet. Then tap your phone on the purple reader.',
        'Or buy a <b>Navigo Easy</b> card (€2) at a station and load tickets onto it.',
        'You each need your own phone or card.',
        'Keep your ticket until you’ve left the station. Inspectors fine on the spot.']],
      ['Rough fares',[
        'Metro, RER or train ride: €2.50, anywhere in the Paris region except the airports.',
        'Bus or tram ride: €2.',
        'Airport ticket (to or from Charles de Gaulle or Orly): about €13.']],
      ['Good to know',[
        '<b>Watch for pickpockets</b>, especially on line 1, the RER B and around big sights. Keep phones out of back pockets.',
        'On older trains the doors don’t open by themselves: press the button or lift the latch.',
        'The metro runs from about 5:30am to 1:15am (about 2:15am on Friday and Saturday nights). Noctilien night buses run after that.',
        '<b>New Year’s Eve:</b> service runs late, but stations near the Champs-Élysées close and it gets very crowded. Check ratp.fr that evening.']],
      ['Apps',['<b>Bonjour RATP</b> for tickets and routes. <b>Citymapper</b> and <b>Google Maps</b> also work well.']],
    ],
    airports:[
      [/charles de gaulle|CDG/i,'Charles de Gaulle','Take the <b>RER B</b> into the centre (Gare du Nord or Châtelet–Les Halles), about 35–45 minutes, with the airport ticket. For the Marais, change at Châtelet to metro line 1. Taxis charge a flat fare, about €56 to the Right Bank (which includes the Marais).'],
      [/orly|ORY/i,'Orly','<b>Metro line 14</b> now runs from Orly straight into central Paris (Châtelet) in about 25 minutes. Taxis charge a flat fare, about €40 to central Paris.'],
    ],
  },
};
function transitCity(s){ if(!s)return ''; return Object.keys(TRANSIT).find(c=>TRANSIT[c].match.test(s))||''; }
function transitCities(T){ T=T||D; const out=new Set();
  tripPlaces(T).forEach(p=>{ const c=transitCity(p); if(c)out.add(c); });
  (T.bookings||[]).forEach(b=>{ const c=transitCity([b.toCity,b.toCode,b.destCity].join(' ')); if(c)out.add(c); });
  stays(T).forEach(s=>{ const c=transitCity(s.L.address||''); if(c)out.add(c); });
  return Object.keys(TRANSIT).filter(c=>out.has(c)); }
// flights landing in a guide city, with the stay you're heading to
function arrivals(T){ T=T||D; const out=[];
  (T.bookings||[]).forEach(b=>{ if(b.cat!=='flight'&&b.cat!=='train')return;
    const to=[b.toCity,b.toCode,b.destCity].filter(Boolean).join(' '), city=transitCity(to); if(!city)return;
    let k=keyOf(b.arrDate||bookingDate(b),T); if(k==null)return;
    // an overnight flight with no arrival date: lands the next day
    if(!b.arrDate&&b.arrTime&&b.depTime&&timeToMin(b.arrTime)<timeToMin(b.depTime))k=normDay(k+DAY*1.5);
    const st=stays(T).filter(s=>s.ci<=k+DAY&&s.co>k&&transitCity((s.L.address||'')+' '+(hotelBookingFor(s.L,T)||{}).address)===city)[0]||null;
    const ap=(TRANSIT[city].airports||[]).find(a=>a[0].test(to))||null;
    out.push({b,k,city,stay:st,ap,from:ap?ap[1]+(ap[1].includes('Airport')?'':' Airport'):(cityOf(b.toCity)||b.toCode||city)}); });
  return out.sort((a,b)=>a.k-b.k); }
function hotelAddr(st){ return st?(st.L.address||(hotelBookingFor(st.L)||{}).address||st.L.name||''):''; }
function openTransit(city){
  const cs=transitCities(); const all=cs.length?cs:Object.keys(TRANSIT);
  city=city&&TRANSIT[city]?city:all[0];
  const G=TRANSIT[city];
  const arr=arrivals().filter(a=>a.city===city);
  let h='<div class="sh"><h2>Getting around</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    (all.length>1?'<div class="chips">'+all.map(c=>'<button aria-pressed="'+(c===city)+'" data-c="'+c+'">'+c+'</button>').join('')+'</div>':'')+
    '<div class="tr-intro">'+esc(G.intro)+'</div>';
  arr.forEach(a=>{ const ad=hotelAddr(a.stay);
    h+='<div class="tr-card"><div class="tr-h">'+IC.plane+'Arriving '+esc(shortDay(a.k))+(a.ap?' · '+esc(a.ap[1]):'')+'</div>'+(a.ap?'<div class="tr-p">'+a.ap[2]+'</div>':'')+
      (ad?'<a class="pill gold" href="'+esc(transitUrl(ad,a.from))+'" target="_blank" rel="noopener">Route to '+esc(a.stay.L.name||'your hotel')+'</a>':'<div class="tr-p"><i>Add your hotel to get a route from the airport.</i></div>')+'</div>'; });
  if(!arr.length)(G.airports||[]).forEach(a=>{ h+='<div class="tr-sec"><div class="label">From '+esc(a[1])+'</div><div class="tr-p">'+a[2]+'</div></div>'; });
  G.sections.forEach(([t,items])=>{ h+='<div class="tr-sec"><div class="label">'+esc(t)+'</div><ul class="tr-ul">'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>'; });
  h+='<div class="note">Fares are approximate and holiday timetables change. For the latest, see <a class="link" href="'+G.site[1]+'" target="_blank" rel="noopener">'+G.site[0]+'</a>.</div>';
  const s=openSheet(h,sh=>sh.querySelectorAll('.chips [data-c]').forEach(b=>b.onclick=()=>openTransit(b.dataset.c)));
  void s;
}
// the Next up card when you're landing somewhere: how to get to the hotel
function arrivalCard(next){
  const t=today0();
  const a=arrivals().find(a=>a.k===t||(next&&next.ref===a.b)); if(!a)return '';
  const ad=hotelAddr(a.stay);
  return '<div class="tr-card"><div class="tr-h">'+IC.bus+'Arriving in '+esc(a.city)+(a.k!==t?' · '+esc(shortDay(a.k)):'')+'</div>'+
    (a.ap?'<div class="tr-p">'+a.ap[2]+'</div>':'')+
    '<div class="btns">'+(ad?'<a class="pill gold" style="flex:1" href="'+esc(transitUrl(ad,a.from))+'" target="_blank" rel="noopener">Route to hotel</a>':'')+'<button class="pill" style="flex:1" data-guide="'+esc(a.city)+'">'+esc(a.city)+' guide</button></div></div>';
}

/* ---- journal: one shared entry per day, with photos ---- */
function jEntry(k){ return (D.journal||[]).find(j=>j.day===keyIso(k)); }
function jHas(k){ const j=jEntry(k), n=(thumbsFor(k)||[]).length; return !!(j&&((j.hi||'').trim()||(j.text||'').trim()))||n>0; }
function jDays(){ const sp=span(); if(!sp)return []; const t=today0(), out=[]; for(let k=sp.start;k<=Math.min(sp.end,t);k=normDay(k+DAY*1.5))out.push(k); return out.reverse(); }
// photos live in Firestore next to the trip: small thumbs to list, full photos on tap
const jThumbs={}; let jLoading=null, jSetupNeeded=false;
function thumbsFor(k){ const a=jThumbs[D&&D.id]; return a?a.filter(p=>p.day===keyIso(k)):null; }
function tripRef(){ return fbDb.collection('trips').doc(D.id); }
async function loadThumbs(force){
  if(!D||!cloudOn())return; const id=D.id;
  if(jThumbs[id]&&!force)return; if(jLoading)return jLoading;
  jLoading=(async()=>{ try{ const snap=await tripRef().collection('thumbs').get();
      const a=[]; snap.forEach(d=>{ const x=d.data(); a.push({id:d.id,day:x.day,t:x.t,by:x.by,created:x.created||0}); });
      jThumbs[id]=a.sort((x,y)=>x.created-y.created); jSetupNeeded=false;
    }catch(e){ if(/permission|insufficient/i.test(e.message||''))jSetupNeeded=true; jThumbs[id]=jThumbs[id]||[]; }
    finally{ jLoading=null; } })();
  return jLoading;
}
// shrink a photo to a JPEG data URL that fits a size budget
function shrinkPhoto(file,maxSide,quality,maxChars){
  return new Promise((res,rej)=>{ const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ URL.revokeObjectURL(url); let side=maxSide, q=quality, out='';
      for(let i=0;i<8;i++){ const sc=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight)); const c=document.createElement('canvas');
        c.width=Math.round(img.naturalWidth*sc); c.height=Math.round(img.naturalHeight*sc); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        out=c.toDataURL('image/jpeg',q); if(out.length<=maxChars)return res(out); q=Math.max(.4,q-.1); side=Math.round(side*.85); }
      res(out); };
    img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('Couldn’t read that photo')); };
    img.src=url; });
}
async function addPhotos(files,k,onEach){
  if(!cloudOn()){ toast('Sign in to add photos'); return; }
  await loadThumbs(); const id=D.id; let n=0;
  for(const f of files){
    try{
      const full=await shrinkPhoto(f,1600,.75,900000), t=await shrinkPhoto(f,360,.6,50000), pid=uid(), by=meStamp()||null, created=Date.now();
      await tripRef().collection('photos').doc(pid).set({d:full,by});
      await tripRef().collection('thumbs').doc(pid).set({t,day:keyIso(k),by,created});
      (jThumbs[id]=jThumbs[id]||[]).push({id:pid,day:keyIso(k),t,by,created}); n++; onEach&&onEach(n);
    }catch(e){
      if(/permission|insufficient/i.test(e.message||'')){ jSetupNeeded=true; openPhotoSetup(); return; }
      toast(e.message||'Couldn’t add a photo'); }
  }
  if(n)toast('Added '+n+' photo'+(n===1?'':'s'));
}
async function deletePhoto(p){
  try{ await tripRef().collection('thumbs').doc(p.id).delete(); await tripRef().collection('photos').doc(p.id).delete(); }catch(e){ toast('Couldn’t delete it'); return false; }
  const a=jThumbs[D.id]; if(a){ const i=a.indexOf(p); if(i>=0)a.splice(i,1); } return true;
}
function openPhoto(p,after){
  const ov=document.createElement('div'); ov.className='ph-view';
  ov.innerHTML='<img src="'+p.t+'" alt=""><div class="ph-bar"><button class="pill" data-x>Close</button><button class="pill" data-del style="color:var(--red)">Delete</button></div>';
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.querySelector('[data-x]').onclick=close; ov.onclick=e=>{ if(e.target===ov)close(); };
  ov.querySelector('[data-del]').onclick=async()=>{ if(!confirm('Delete this photo for both of you?'))return; if(await deletePhoto(p)){ close(); after&&after(); } };
  tripRef().collection('photos').doc(p.id).get().then(d=>{ const x=d.data(); if(x&&x.d)ov.querySelector('img').src=x.d; }).catch(()=>{});
}
function openPhotoSetup(){
  const h='<div class="sh"><h2>Turn on journal photos</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="note">Photos are kept in your Firebase database next to the trip. It needs one change to its rules, done once on a computer:</div>'+
    '<ol class="note" style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px">'+
    '<li>Go to <b>console.firebase.google.com</b> and open <b>ace-travel</b>.</li>'+
    '<li>Open <b>Firestore Database → Rules</b>.</li>'+
    '<li>Replace everything there with the new rules (copy below), then click <b>Publish</b>.</li></ol>'+
    '<button class="btn gold" id="psC">Copy the new rules</button><a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="../firestore.rules" target="_blank" rel="noopener">View the rules</a>'+
    '<div class="note">Only the trip’s members (you two) can see its photos. Your wife doesn’t need to do anything.</div>';
  openSheet(h,s=>{ s.querySelector('#psC').onclick=async()=>{ try{ const r=await fetch('../firestore.rules',{cache:'no-store'}); await navigator.clipboard.writeText(await r.text()); toast('Rules copied'); }catch(e){ toast('Couldn’t copy. Use View the rules instead.'); } }; });
}
function thumbsHTML(arr,big){ return (arr||[]).map((p,i)=>'<button class="ph'+(big?' big':'')+'" data-p="'+i+'"><img src="'+p.t+'" alt="" loading="lazy"></button>').join(''); }
function renderJournal(v){
  const days=jDays();
  if(!days.length){ v.innerHTML='<div class="empty">Your journal starts on the first day of the trip.</div>'; return; }
  let h='';
  if(jSetupNeeded)h+='<button class="row" id="jSet">'+IC.cam+'<div class="rmid"><div class="rt">Turn on photos</div><div class="rs">One quick change in Firebase</div></div></button>';
  const sp=span();
  days.forEach(k=>{ const j=jEntry(k), ph=thumbsFor(k)||[], n=Math.round((k-sp.start)/DAY)+1, has=jHas(k);
    h+='<div class="jday'+(has?'':' blank')+'" data-k="'+k+'"><div class="jh"><div><div class="jd">'+esc(longDay(k))+'</div><div class="jn">Day '+n+(stayOn(k)?' · '+esc(transitCity(stayOn(k).L.address||'')||stayOn(k).L.name||''):'')+'</div></div>'+(j&&j.by&&j.by.i?'<span class="who" style="background:'+esc(j.by.c||'var(--olive)')+'">'+esc(j.by.i)+'</span>':'')+'</div>'+
      (j&&j.hi?'<div class="jhi">“'+esc(j.hi)+'”</div>':'')+(j&&j.text?'<div class="jtx">'+esc(j.text)+'</div>':'')+
      (ph.length?'<div class="phs">'+thumbsHTML(ph.slice(0,6))+(ph.length>6?'<span class="more">+'+(ph.length-6)+'</span>':'')+'</div>':'')+
      (has?'':'<div class="jw">'+(k===today0()?'How was today?':'How was it?')+' <b>Write about it</b></div>')+'</div>'; });
  v.innerHTML=h;
  const js=$('#jSet'); if(js)js.onclick=openPhotoSetup;
  v.querySelectorAll('.jday').forEach(el=>el.onclick=e=>{ if(e.target.closest('.ph'))return; openJournal(+el.dataset.k); });
  v.querySelectorAll('.jday .ph').forEach(b=>b.onclick=()=>{ const k=+b.closest('.jday').dataset.k; openPhoto((thumbsFor(k)||[])[+b.dataset.p],()=>render()); });
  if(!jThumbs[D.id]&&cloudOn())loadThumbs().then(()=>{ if(VIEW==='journal'&&!sheetEl)render(); });
}
function openJournal(k){
  D.journal=D.journal||[];
  const j=jEntry(k)||{};
  const its=dayItems().filter(x=>x.key===k&&x.kind!=='checkout');
  const h='<div class="sh"><h2>'+esc(longDay(k))+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    (its.length?'<div class="jmem">'+its.slice(0,6).map(x=>'<span>'+esc(x.label.replace(/^Check in · /,'Arrived at '))+'</span>').join('')+'</div>':'')+
    '<label class="f">Best moment<input type="text" id="jHi" placeholder="The one thing you’ll remember" value="'+esc(j.hi||'')+'"></label>'+
    '<label class="f">The day<textarea id="jTx" class="jarea" placeholder="Where you went, what you ate, what made you laugh…">'+esc(j.text||'')+'</textarea></label>'+
    '<div class="label">Photos</div><div class="phs" id="jPh"></div>'+
    '<label class="btn ghost jadd"><input type="file" accept="image/*" multiple hidden id="jF">'+IC.cam+'<span id="jFl">Add photos</span></label>'+
    '<button class="btn" id="jS">Save</button>'+(j.at?'<div class="note" style="text-align:center">Last written '+esc(new Date(j.at).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))+'</div>':'');
  openSheet(h,s=>{
    const drawPh=()=>{ const el=s.querySelector('#jPh'); const ph=thumbsFor(k)||[]; el.innerHTML=thumbsHTML(ph,true);
      el.querySelectorAll('.ph').forEach(b=>b.onclick=()=>openPhoto(ph[+b.dataset.p],drawPh)); };
    drawPh(); if(!jThumbs[D.id]&&cloudOn())loadThumbs().then(drawPh);
    const keep=()=>{ const hi=s.querySelector('#jHi').value.trim(), tx=s.querySelector('#jTx').value.trim();
      let e=jEntry(k);
      if(!hi&&!tx){ if(e)D.journal=D.journal.filter(x=>x!==e); return; }
      if(!e){ e={id:'j'+keyIso(k),day:keyIso(k)}; D.journal.push(e); }
      if(e.hi!==hi||e.text!==tx){ e.hi=hi; e.text=tx; e.by=meStamp()||null; e.at=Date.now(); } };
    s.querySelector('#jF').onchange=async ev=>{ const fs=[...ev.target.files]; ev.target.value=''; if(!fs.length)return;
      keep(); save(); const lb=s.querySelector('#jFl'); lb.innerHTML='<span class="spin"></span>Adding 0 of '+fs.length+'…';
      await addPhotos(fs,k,n=>{ lb.innerHTML='<span class="spin"></span>Adding '+n+' of '+fs.length+'…'; drawPh(); });
      lb.textContent='Add photos'; drawPh(); };
    s.querySelector('#jS').onclick=()=>{ keep(); closeSheet(); commit(); toast('Saved to your journal'); };
  });
}
// Next up: from 6pm, ask about today; until noon, about yesterday
function journalNudge(){
  const sp=span(); if(!sp)return ''; const t=today0(), hr=new Date().getHours();
  const yk=normDay(t-DAY*.5); let k=null; if(hr>=18&&t>=sp.start&&t<=sp.end)k=t; else if(hr<12&&yk>=sp.start&&yk<=sp.end)k=yk;
  if(k==null||jHas(k))return '';
  return '<button class="row jnudge" data-jk="'+k+'">'+IC.book+'<div class="rmid"><div class="rt">How was '+(k===t?'today':'yesterday')+'?</div><div class="rs">Write a few lines and add photos for the memories</div></div><span class="pill gold">Write</span></button>';
}

/* ---- next up (during the trip) ---- */
function itemTime(x){ return x.key+(x.min<9000?x.min:0)*60000; }
function renderNext(v){
  const now=Date.now(), t=today0();
  const all=dayItems();
  // the next thing with a time (or today's untimed things), skipping what's already happened
  const up=all.filter(x=>x.key>t||(x.key===t&&(x.min>=9000||itemTime(x)>=now-30*60000)));
  const next=up[0];
  let h='';
  const stay=stayOn(t);
  if(next){
    const b=next.ref, isB=next.kind==='booking'||next.kind==='arrive';
    const when=next.min<9000?itemTime(next)-now:null;
    let tiles=[];
    if(next.cat==='flight'&&isB){
      tiles=[['Confirmation',b.confirmation,true],['Seats',b.seats],['Terminal',next.kind==='arrive'?b.toTerminal:b.fromTerminal],next.kind==='arrive'?['From',b.fromCode||cityOf(b.fromCity)]:['Lands',[b.arrDate&&keyOf(b.arrDate)!==next.key?shortDay(keyOf(b.arrDate)):'',b.arrTime].filter(Boolean).join(' ')]];
    }else if(next.cat==='hotel'){
      const L=next.ref, hb=D.lodging.includes(L)?(hotelBookingFor(L)||{}):{};
      tiles=[['Confirmation',L.confirmation||hb.confirmation,true],['Nights',L.checkOut?Math.round((keyOf(L.checkOut)-keyOf(L.checkIn))/DAY):''],['Phone',L.phone||hb.phone]];
    }else if(b){
      tiles=[['Confirmation',b.confirmation,true],['Time',next.min<9000?fmtClock(next.min):''],['Party',b.party],['Seats',b.seats]];
    }
    tiles=tiles.filter(x=>x[1]);
    const addr=b&&(b.address||(next.cat==='hotel'?(hotelBookingFor(b)||{}).address:''));
    const link=emailLink(b)||(next.cat==='hotel'?emailLink(hotelBookingFor(b)):'');
    const sub=next.cat==='flight'&&b?[(next.key===t?'Today':longDay(next.key))+' '+fmtClock(next.kind==='arrive'?timeToMin(b.arrTime):next.min),(b.fromCode||cityOf(b.fromCity))&&((b.fromCode||cityOf(b.fromCity))+' → '+(b.toCode||cityOf(b.toCity)))].filter(Boolean).join(' · ')
      :[...new Set([(next.key===t?'Today':longDay(next.key)),next.min<9000?fmtClock(next.min):'',...(next.sub||'').split(' · ')])].filter(Boolean).join(' · ');
    h+='<div class="next"><div class="nh"><span class="nk">Next · '+esc((TYPES[next.cat]||TYPES.booking).label)+'</span>'+(when!=null&&when>-30*60000?'<span class="chip">'+esc(when<0?'now':untilText(when))+'</span>':'')+'</div>'+
      '<div><div class="nt">'+esc(next.kind==='booking'&&next.cat==='flight'?bookingLabel(b):next.label)+'</div><div class="ns">'+esc(sub)+'</div></div>'+
      (tiles.length?'<div class="tiles">'+tiles.map(x=>'<div class="tile"'+(x[2]?' data-copy="'+esc(x[1])+'"':'')+'><div class="tl">'+esc(x[0])+'</div><div class="tv">'+esc(x[1])+'</div></div>').join('')+'</div>':'')+
      '<div class="btns">'+(next.cat!=='flight'&&(addr||next.label)?'<a class="pill gold" style="display:grid;place-items:center;text-decoration:none;height:42px;flex:1" href="'+esc(transitUrl(addr||next.label.replace(/^Check (in|out) · /,'')))+'" target="_blank" rel="noopener">Get there</a>':'')+
      (link?'<a class="pill ghost" style="display:grid;place-items:center;text-decoration:none;height:42px;flex:1" href="'+link+'" target="_blank" rel="noopener">Original email</a>':'')+
      '<button class="pill ghost" id="nD">Details</button></div></div>';
  }else{
    h+='<div class="empty">Nothing else booked. Enjoy it.</div>';
  }
  h+=journalNudge()+arrivalCard(next);
  if(stay)h+='<button class="row" id="nStay">'+icon('hotel')+'<div class="rmid"><div class="rt">Tonight: '+esc(stay.L.name||'your stay')+'</div><div class="rs">'+esc(stay.L.address||'Tap for the address')+'</div></div></button>';
  const rest=up.filter(x=>x!==next);
  const later=rest.filter(x=>x.key===t), tom=rest.filter(x=>x.key===t+DAY||x.key===normDay(t+DAY*1.5));
  const list=(lbl,arr)=>{ if(!arr.length)return ''; let s='<div class="label">'+lbl+'</div>'; arr.forEach(x=>{ s+='<button class="row" data-x="'+all.indexOf(x)+'"><span class="time">'+esc(x.min<9000?fmtClock(x.min):'')+'</span><div class="rmid"><div class="rt">'+esc(x.label)+'</div><div class="rs">'+esc(x.sub||'')+'</div></div>'+(x.tentative?'<span class="tag">Idea</span>':icon(x.cat))+'</button>'; }); return s; };
  h+=list('Later today',later);
  const tk=normDay(t+DAY*1.5);
  h+=list('Tomorrow · '+longDay(tk),tom);
  if(!later.length&&!tom.length&&next)h+='<div class="note" style="text-align:center">Tomorrow is open. <a href="#" id="nPlan">Plan something</a></div>';
  v.innerHTML=h;
  bindCopy(v);
  const nd=$('#nD'); if(nd)nd.onclick=()=>openItem(next);
  const ns=$('#nStay'); if(ns)ns.onclick=()=>openStay(stay.L);
  v.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>openTransit(b.dataset.guide));
  v.querySelectorAll('[data-jk]').forEach(b=>b.onclick=()=>openJournal(+b.dataset.jk));
  if(cloudOn()&&!jThumbs[D.id]&&journalNudge())loadThumbs().then(()=>{ if(VIEW==='next'&&!sheetEl)render(); });
  const np=$('#nPlan'); if(np)np.onclick=e=>{ e.preventDefault(); openDay(tk); };
  v.querySelectorAll('[data-x]').forEach(r=>r.onclick=()=>openItem(all[+r.dataset.x]));
}

/* ---------------- sheets, toasts, undo ---------------- */
let sheetEl=null;
function openSheet(html,bind){
  closeSheet(true);
  const bg=document.createElement('div'); bg.className='sheet-bg';
  bg.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>'+html+'</div>';
  bg.onclick=e=>{ if(e.target===bg)closeSheet(); };
  document.body.appendChild(bg); sheetEl=bg; document.body.style.overflow='hidden';
  requestAnimationFrame(()=>bg.classList.add('show'));
  if(bind)bind(bg.querySelector('.sheet'));
  return bg.querySelector('.sheet');
}
function closeSheet(instant){
  if(!sheetEl)return; const el=sheetEl; sheetEl=null; document.body.style.overflow='';
  if(instant){ el.remove(); return; }
  el.classList.remove('show'); setTimeout(()=>el.remove(),200);
}
document.addEventListener('keydown',e=>{ if(e.key==='Escape')closeSheet(); });
/* iPhone: with the keyboard up, the first tap on a button only closes the keyboard, the sheet moves,
   and the tap misses. Act on the tap itself instead, before anything moves. */
let tapStart=null;
const TAPPABLE='button,a.btn,a.pill,label.row,.opt';
document.addEventListener('touchstart',e=>{ const t=e.touches[0]; tapStart=t?{x:t.clientX,y:t.clientY,el:e.target.closest(TAPPABLE)}:null; },{passive:true,capture:true});
document.addEventListener('touchend',e=>{
  const ae=document.activeElement, st=tapStart; tapStart=null;
  if(!st||!st.el||!ae||!/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;
  const t=e.changedTouches[0]; if(!t||Math.abs(t.clientX-st.x)>10||Math.abs(t.clientY-st.y)>10)return;
  const el=e.target.closest(TAPPABLE); if(el!==st.el||el.disabled||el.contains(ae))return;
  e.preventDefault(); el.click();
},{capture:true,passive:false});
let toastT=0;
function toast(msg,action,fn){
  let t=$('.toast'); if(t)t.remove();
  t=document.createElement('div'); t.className='toast'; t.setAttribute('role','status');
  t.innerHTML='<span>'+esc(msg)+'</span>'+(action?'<button>'+esc(action)+'</button>':'');
  if(action)t.querySelector('button').onclick=()=>{ t.remove(); fn(); };
  document.body.appendChild(t); clearTimeout(toastT); toastT=setTimeout(()=>t.remove(),action?5000:2600);
}
function removeWithUndo(arr,item,label){
  const i=arr.indexOf(item); if(i<0)return; arr.splice(i,1); commit();
  toast((label||'Item')+' removed','Undo',()=>{ arr.splice(Math.min(i,arr.length),0,item); commit(); });
}

/* ---------------- trip menu ---------------- */
function openTripMenu(){
  const R=fbRemote[D.id];
  const h='<div class="sh"><h2>'+esc(D.name||'Trip')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<button class="opt" id="mE"><span class="oi">'+IC.cal+'</span><span><div class="ot">Name and dates</div><div class="os">'+esc(spanLabel(span())||'Not set')+'</div></span></button>'+
    '<button class="opt" id="mS"><span class="oi">'+SVG('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M17 11v6m-3-3h6"/>')+'</span><span><div class="ot">Share</div><div class="os">'+esc(R?R.memberEmails.join(', '):(cloudOn()?'Saving to your account…':'Sign in to share'))+'</div></span></button>'+
    '<button class="opt" id="mG"><span class="oi">'+IC.map+'</span><span><div class="ot">Google Maps list</div><div class="os">'+(D.gmapsList?'Linked · tap to change':'Link a shared list')+'</div></span></button>'+
    '<button class="btn danger" id="mX">Delete trip</button>';
  openSheet(h,s=>{
    s.querySelector('#mE').onclick=openTripEdit;
    s.querySelector('#mS').onclick=openShare;
    s.querySelector('#mG').onclick=()=>openGmapsList(true);
    s.querySelector('#mX').onclick=async()=>{
      const R2=fbRemote[D.id], mine=!R2||(fbUser&&R2.owner===fbUser.uid);
      if(!confirm(mine?'Delete “'+(D.name||'this trip')+'” for everyone it’s shared with?':'Leave “'+(D.name||'this trip')+'”? It stays on the other phones.'))return;
      const id=D.id; STORE.trips=STORE.trips.filter(t=>t.id!==id); D=null; closeSheet(); persist(); render(); toast('Trip removed');
    };
  });
}
function openTripEdit(newTrip){
  const T=newTrip||D, sp=span(T);
  const h='<div class="sh"><h2>'+(newTrip?'New trip':'Name and dates')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<label class="f">Trip name<input type="text" id="tN" value="'+esc(T.name||'')+'" placeholder="e.g. Europe Trip"></label>'+
    '<div class="f2"><label class="f">First day<input type="date" id="tS" value="'+(T.start||(sp?keyIso(sp.start):''))+'"></label><label class="f">Last day<input type="date" id="tE" value="'+(T.end||(sp?keyIso(sp.end):''))+'"></label></div>'+
    '<div class="note">Bookings outside these dates still show; the trip grows to fit them.</div>'+
    '<button class="btn" id="tOk">'+(newTrip?'Create trip':'Save')+'</button>';
  openSheet(h,s=>{
    if(newTrip)setTimeout(()=>s.querySelector('#tN').focus(),250);
    s.querySelector('#tOk').onclick=()=>{
      const n=s.querySelector('#tN').value.trim(), a=s.querySelector('#tS').value, b=s.querySelector('#tE').value;
      if(!n){ toast('Give the trip a name'); return; }
      T.name=n; T.start=a||''; T.end=(b&&(!a||b>=a))?b:(a||'');
      if(a){ T.anchor=isoKey(a); T.anchorV=2; }
      const s2=span(T); if(s2&&!T.datesManual)T.dates=spanLabel(s2).split(' · ')[0];
      if(newTrip){ STORE.trips.push(T); closeSheet(); persist(); openTrip(T.id); }
      else{ closeSheet(); commit(); }
    };
  });
}
function openShare(){
  if(!cloudOn()){ closeSheet(); return openYou(); }
  const R=fbRemote[D.id];
  const people=R?R.memberEmails:[myEmail()];
  const h='<div class="sh"><h2>Share this trip</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="kv">'+people.map(e=>'<div><span class="v" style="text-align:left">'+esc(e)+(e===myEmail()?' (you)':'')+'</span>'+(e!==myEmail()&&R&&R.owner===fbUser.uid?'<button class="pill" data-rm="'+esc(e)+'">Remove</button>':'')+'</div>').join('')+'</div>'+
    '<label class="f">Add someone by the email they sign in with<input type="email" id="shE" placeholder="name@example.com" autocapitalize="off"></label><button class="btn" id="shA">Share</button>'+
    '<div class="note">They’ll see it in Ace Travel (either version) once they sign in with that email.</div>';
  openSheet(h,s=>{
    s.querySelector('#shA').onclick=async()=>{
      const e=s.querySelector('#shE').value.trim().toLowerCase(); if(!/^\S+@\S+\.\S+$/.test(e))return toast('That email doesn’t look right');
      try{ await cloudPush(); await fbDb.collection('trips').doc(D.id).update({memberEmails:firebase.firestore.FieldValue.arrayUnion(e)}); toast('Shared with '+e); setTimeout(openShare,600); }
      catch(err){ toast('Couldn’t share: '+(err.message||err)); }
    };
    s.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{ try{ await fbDb.collection('trips').doc(D.id).update({memberEmails:firebase.firestore.FieldValue.arrayRemove(b.dataset.rm)}); setTimeout(openShare,600); }catch(err){ toast('Couldn’t remove: '+(err.message||err)); } });
  });
}

/* ---------------- + : add anything ---------------- */
function openAdd(){
  if(!D){ return openTripEdit(fresh('')); }
  const h='<div class="sh"><h2>Add to '+esc(D.name||'this trip')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<button class="opt" id="aG"><span class="oi">'+IC.mail+'</span><span><div class="ot">From Gmail</div><div class="os">'+(inboxUrl()?'Confirmations and forwarded emails':'Set up once, then bookings show up here')+'</div></span></button>'+
    '<button class="opt" id="aF"><span class="oi">'+IC.file+'</span><span><div class="ot">PDF, ticket or screenshot</div><div class="os">Boarding passes, hotel PDFs, photos of tickets</div></span></button>'+
    '<button class="opt" id="aP"><span class="oi">'+IC.paste+'</span><span><div class="ot">Paste a confirmation</div><div class="os">Copy the text of an email and paste it</div></span></button>'+
    '<button class="opt" id="aI"><span class="oi">'+IC.idea+'</span><span><div class="ot">An idea</div><div class="os">Somewhere you might go</div></span></button>'+
    '<button class="opt" id="aD"><span class="oi">'+IC.cal+'</span><span><div class="ot">A plan for a day</div><div class="os">Write what you’ll do</div></span></button>'+
    '<button class="opt" id="aT"><span class="oi">'+SVG('<path d="M12 5v14M5 12h14"/>')+'</span><span><div class="ot">A new trip</div><div class="os">Start planning somewhere else</div></span></button>';
  openSheet(h,s=>{
    s.querySelector('#aG').onclick=()=>inboxUrl()?openInbox():openInboxSetup();
    s.querySelector('#aF').onclick=()=>{ if(!needKey())return; closeSheet(); const f=$('#fileIn'); f.onchange=()=>importFiles([...f.files]).finally(()=>{ f.value=''; }); f.click(); };
    s.querySelector('#aP').onclick=openPaste;
    s.querySelector('#aI').onclick=()=>{ closeSheet(); setView('ideas'); setTimeout(()=>{ const i=$('#ideaIn'); i&&i.focus(); },60); };
    s.querySelector('#aD').onclick=()=>{ const days=tripDays(); if(!days.length){ return openTripEdit(); } const t=today0(); editPlan(null,days.find(k=>k>=t)||days[0]); };
    s.querySelector('#aT').onclick=()=>openTripEdit(fresh(''));
  });
}
function needKey(){
  if(getKey())return true;
  openSheet('<div class="sh"><h2>Add your Claude key first</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><div class="note">Reading emails, PDFs and screenshots, suggestions and Ask all use Claude. Paste your Anthropic API key once on this phone.</div>'+keyFieldHTML()+'<button class="btn" onclick="closeSheet()">Done</button>',bindKeyField);
  return false;
}
function openPaste(){
  if(!needKey())return;
  openSheet('<div class="sh"><h2>Paste a confirmation</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><textarea id="pTx" style="min-height:200px" placeholder="Paste the email text here"></textarea><button class="btn" id="pGo">Read it</button>',s=>{
    setTimeout(()=>s.querySelector('#pTx').focus(),250);
    s.querySelector('#pGo').onclick=()=>{ const t=s.querySelector('#pTx').value.trim(); if(!t)return; readAndReview([{type:'text',text:t}],null); };
  });
}
async function toB64(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res((''+r.result).split(',')[1]); r.onerror=rej; r.readAsDataURL(file); }); }
function fileBlock(name,type,b64){
  if(type==='application/pdf'||/\.pdf$/i.test(name||''))return {type:'document',source:{type:'base64',media_type:'application/pdf',data:b64}};
  return {type:'image',source:{type:'base64',media_type:type||'image/jpeg',data:b64}};
}
async function importFiles(files){
  if(!files.length)return;
  const blocks=[]; for(const f of files)blocks.push(fileBlock(f.name,f.type,await toB64(f)));
  readAndReview(blocks,null);
}

/* ---- reading bookings with Claude ---- */
const PARSE_PROMPT=`Read this travel content — a booking confirmation, ticket, reservation, itinerary or address, given as an image, a PDF or text — and list every distinct item in it: each flight leg, each hotel stay, each reservation or ticket. A round trip is two flights; a confirmation email with a flight and a hotel is two items. If it is a forwarded email, read the forwarded booking. If it is not a booking at all (a newsletter, an ad, a receipt for something that isn't travel), return no items.

Fill only what the content shows and use "" for anything absent. Write dates like "Fri, 25 Dec 2026" (include the year if you can tell it) and times like "7:15pm".
- type "flight": flight legs. If arrival is a later day than departure, fill arrDate, otherwise leave it "". Seats shown as "--" are unassigned: use "". destCity is a short arrival-city name, e.g. "London".
- type "booking": anything else booked. Pick cat by what it is: a match/concert/show/game ticket = event; a table booking = restaurant; a massage or treatment = spa; a rental car = car; a rail or coach ticket = train; a gallery, tour or exhibit = museum; a café = coffee; a store = shopping; anything else = activity; a place to stay = hotel. For hotels always fill checkIn and checkOut (dates) and put check-in time in "when" if shown. For everything else put the date in "when" and the start time in "time". title is a short label, e.g. "Montcalm Royal", "Dinner at Dishoom", "Hamilton". details holds anything else useful, newline-separated.`;
const PARSE_FIELDS=['flightNo','confirmation','fromCode','fromCity','toCode','toCity','depDate','depTime','arrDate','arrTime','fromTerminal','toTerminal','seats','cabin','duration','destCity','title','when','time','checkIn','checkOut','room','address','phone','party','details'];
const PARSE_SCHEMA={type:'object',additionalProperties:false,required:['items'],properties:{items:{type:'array',items:{type:'object',additionalProperties:false,required:['type','cat'].concat(PARSE_FIELDS),
  properties:Object.assign({type:{type:'string',enum:['flight','booking']},cat:{type:'string',enum:['','hotel','restaurant','event','spa','car','train','museum','coffee','shopping','activity']}},Object.fromEntries(PARSE_FIELDS.map(k=>[k,{type:'string'}])))}}}};
const CLAUDE_MODEL='claude-opus-5-5';
async function claude(body){
  let r;
  try{
    r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':getKey(),'anthropic-version':'2023-06-01',
      'anthropic-beta':'server-side-fallback-2026-07-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify(Object.assign({model:CLAUDE_MODEL,max_tokens:16000,fallbacks:'default'},body))});
  }catch(e){ throw new Error(navigator.onLine?'Couldn’t reach Claude':'You’re offline'); }
  if(!r.ok){ let m='HTTP '+r.status; try{ const e=await r.json(); if(e.error&&e.error.message)m=e.error.message; }catch(_){}
    if(r.status===401)m='Your Claude key was rejected. Check it on the You page.'; throw new Error(m); }
  return r.json();
}
async function claudeJSON(content,schema){
  const res=await claude({output_config:{effort:'low',format:{type:'json_schema',schema}},messages:[{role:'user',content}]});
  if(res.stop_reason==='refusal')throw new Error('Claude declined to read this');
  const txt=(res.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
  try{ return JSON.parse(txt); }catch(e){ throw new Error('Got a reply but couldn’t read it'); }
}
async function readAndReview(blocks,email){
  const s=openSheet('<div class="sh"><h2>Reading…</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><div class="note"><span class="spin"></span>Claude is pulling out the details. This takes a few seconds.</div>');
  let items;
  try{ const r=await claudeJSON(blocks.concat([{type:'text',text:PARSE_PROMPT}]),PARSE_SCHEMA); items=(r.items||[]).filter(x=>x&&x.type); }
  catch(e){ if(sheetEl&&sheetEl.contains(s))s.querySelector('.note').innerHTML='<span class="err">'+esc(e.message||e)+'</span>'; return; }
  if(!sheetEl||!sheetEl.contains(s))return;   // closed while reading
  if(!items.length){ s.querySelector('h2').textContent='Nothing to add'; s.querySelector('.note').textContent='That doesn’t look like a booking.'; if(email)markInbox(email.id,'skip'); return; }
  reviewItems(items,email);
}
function itemSummary(r){
  if(r.type==='flight')return {cat:'flight',t:(r.flightNo?r.flightNo+' ':'Flight ')+'to '+(r.destCity||cityOf(r.toCity)||r.toCode||'?'),s:[r.depDate,r.depTime,(r.fromCode||r.fromCity)&&((r.fromCode||cityOf(r.fromCity))+' → '+(r.toCode||cityOf(r.toCity)))].filter(Boolean).join(' · ')};
  if(r.cat==='hotel')return {cat:'hotel',t:r.title||'Hotel',s:[r.checkIn,r.checkOut].filter(Boolean).join(' → ')};
  return {cat:r.cat||'booking',t:r.title||'Booking',s:[r.when,r.time].filter(Boolean).join(' · ')};
}
function reviewItems(items,email){
  let h='<div class="sh"><h2>Found '+items.length+' booking'+(items.length===1?'':'s')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
  items.forEach((r,i)=>{ const x=itemSummary(r); h+='<label class="row"><input type="checkbox" checked data-i="'+i+'" style="width:20px;height:20px;accent-color:#2F3A22">'+icon(x.cat)+'<div class="rmid"><div class="rt">'+esc(x.t)+'</div><div class="rs">'+esc(x.s)+'</div></div></label>'; });
  if(STORE.trips.length>1)h+='<label class="f">Add to<select id="rT">'+STORE.trips.map(T=>'<option value="'+esc(T.id)+'"'+(D&&T.id===D.id?' selected':'')+'>'+esc(T.name||'Untitled trip')+'</option>').join('')+'</select></label>';
  h+='<button class="btn" id="rOk">Add to trip</button>';
  openSheet(h,s=>{
    s.querySelector('#rOk').onclick=()=>{
      const pick=[...s.querySelectorAll('[data-i]')].filter(c=>c.checked).map(c=>items[+c.dataset.i]);
      const sel=s.querySelector('#rT'); const T=sel?STORE.trips.find(t=>t.id===sel.value):D;
      if(!T)return toast('Open a trip first');
      pick.forEach(r=>applyResult(T,r,email));
      if(email)markInbox(email.id,'added');
      closeSheet(); if(D!==T){ D=T; } persist(); VIEW=VIEW==='ideas'?'plan':VIEW; render();
      toast('Added '+pick.length+' to '+(T.name||'the trip'));
    };
  });
}
function applyResult(T,r,email){
  const src=email?{email:{id:email.id,threadId:email.threadId,subject:email.subject||''}}:{};
  const by=meStamp();
  if(r.type==='flight'){
    const dest=r.destCity||cityOf(r.toCity)||r.toCode||'there';
    let when=(r.depDate||'')+(r.depTime?' · '+r.depTime:''); if(r.arrTime){ when+=' → '+r.arrTime; if(r.arrDate)when+=' ('+r.arrDate+')'; }
    T.bookings.push(Object.assign({id:uid(),kind:'Flight',cat:'flight',title:'Flight to '+dest+' ('+(r.fromCode||'?')+'→'+(r.toCode||'?')+')',when,
      flightNo:r.flightNo,confirmation:r.confirmation,seats:r.seats,cabin:r.cabin,fromCode:r.fromCode,toCode:r.toCode,fromCity:r.fromCity,toCity:r.toCity||dest,
      fromTerminal:r.fromTerminal,toTerminal:r.toTerminal,depDate:r.depDate,depTime:r.depTime,arrDate:r.arrDate,arrTime:r.arrTime,duration:r.duration,phone:r.phone,address:r.address,details:r.details,by},src));
    return;
  }
  if(r.cat==='hotel'){
    T.lodging.push(Object.assign({id:uid(),name:r.title||'Hotel',checkIn:r.checkIn||r.when||'',checkOut:r.checkOut||'',checkInTime:r.time||'',room:'',roomType:r.room||'',confirmation:r.confirmation,address:r.address,phone:r.phone,details:r.details},src));
    T.bookings.push(Object.assign({id:uid(),kind:'Hotel',cat:'hotel',title:r.title||'Hotel',when:[r.checkIn,r.checkOut].filter(Boolean).join(' → ')||r.when||'',confirmation:r.confirmation,address:r.address,phone:r.phone,details:r.room?'Room: '+r.room:'',by},src));
    return;
  }
  const cat=r.cat||'booking';
  T.bookings.push(Object.assign({id:uid(),kind:(TYPES[cat]||TYPES.booking).label,cat,title:r.title,when:r.when,date:r.when,time:r.time||r.when,confirmation:r.confirmation,seats:r.seats,address:r.address,phone:r.phone,party:r.party,details:r.details,by},src));
}

/* ---- ideas with Claude ---- */
const WISH_SCHEMA={type:'object',additionalProperties:false,required:['items'],properties:{items:{type:'array',items:{type:'object',additionalProperties:false,required:['text','cat','note'],
  properties:{text:{type:'string'},cat:{type:'string',enum:['restaurant','coffee','event','museum','spa','shopping','activity']},note:{type:'string'}}}}}};
function ideaFromScreenshot(){
  if(!needKey())return;
  const f=$('#fileIn'); f.onchange=async()=>{
    const files=[...f.files]; f.value=''; if(!files.length)return;
    toast('Reading…');
    try{ const blocks=[]; for(const x of files)blocks.push(fileBlock(x.name,x.type,await toB64(x)));
      const r=await claudeJSON(blocks.concat([{type:'text',text:'List the places and activities in this image as travel ideas (it may be a screenshot of a restaurant, a social post, a list of recommendations or a map pin). text is a short name; note is a few words on what it is or where.'}]),WISH_SCHEMA);
      (r.items||[]).forEach(it=>it.text&&D.wishlist.push({id:uid(),text:it.text,cat:it.cat,note:it.note||'',by:meStamp()}));
      commit(); toast('Added '+(r.items||[]).length+' idea'+((r.items||[]).length===1?'':'s'));
    }catch(e){ toast('Couldn’t read that: '+(e.message||e)); }
  };
  f.click();
}
async function suggestIdeas(){
  if(!needKey())return;
  const where=stays().map(s=>s.L.name+(s.L.address?' ('+s.L.address+')':'')+' '+shortDay(s.ci)+'–'+shortDay(s.co)).join('; ');
  const s=openSheet('<div class="sh"><h2>Ideas for '+esc(D.name||'this trip')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<label class="f">Anything in particular? (optional)<input type="text" id="sgQ" placeholder="e.g. cosy pubs, a good Sunday roast, museums for a rainy day"></label><button class="btn gold" id="sgGo">Suggest</button><div id="sgOut"></div>');
  s.querySelector('#sgGo').onclick=async()=>{
    const q=s.querySelector('#sgQ').value.trim(), out=s.querySelector('#sgOut');
    out.innerHTML='<div class="note"><span class="spin"></span>Looking around…</div>';
    try{
      const ctx='Trip: '+(D.name||'')+'. Dates: '+spanLabel(span())+'. Staying at: '+(where||'unknown')+'. Already planned or booked: '+dayItems().map(x=>x.label).slice(0,40).join('; ')+'. Existing ideas: '+(D.wishlist||[]).map(w=>w.text).join('; ')+'.';
      const res=await claude({max_tokens:6000,output_config:{effort:'low',format:{type:'json_schema',schema:WISH_SCHEMA}},
        tools:[{type:'web_search_20260209',name:'web_search',max_uses:3}],
        messages:[{role:'user',content:ctx+'\n\nSuggest 6 specific, well-reviewed things for two adults to do or eat near where they are staying'+(q?', focused on: '+q:'')+'. Prefer places open on their dates (check for holiday closures). No duplicates of existing ideas. text = the place name; note = one short line on why and roughly where.'}]});
      const txt=(res.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
      const items=(JSON.parse(txt).items||[]);
      out.innerHTML=items.map((it,i)=>'<label class="row"><input type="checkbox" data-i="'+i+'" style="width:20px;height:20px;accent-color:#2F3A22">'+icon(it.cat)+'<div class="rmid"><div class="rt">'+esc(it.text)+'</div><div class="rs" style="white-space:normal">'+esc(it.note)+'</div></div></label>').join('')+'<button class="btn" id="sgAdd" style="margin-top:8px">Add to ideas</button>';
      out.querySelector('#sgAdd').onclick=()=>{ const pick=[...out.querySelectorAll('[data-i]')].filter(c=>c.checked).map(c=>items[+c.dataset.i]);
        pick.forEach(it=>D.wishlist.push({id:uid(),text:it.text,cat:it.cat,note:it.note,by:meStamp()})); closeSheet(); commit(); toast('Added '+pick.length+' idea'+(pick.length===1?'':'s')); };
    }catch(e){ out.innerHTML='<div class="note err">'+esc(e.message||e)+'</div>'; }
  };
}

/* ---------------- Gmail inbox (Apps Script in your Gmail) ---------------- */
const inboxUrl=()=>ls.get('ace2_inbox_url','');
let inboxCache=null, inboxErr='', inboxBusy=false;   // inboxCache: {tid, q, list} for the open trip
const inboxDone=()=>ls.get('ace2_inbox_done',{});
function markInbox(id,how){ const d=inboxDone(); d[id]=how; ls.set('ace2_inbox_done',d); if(!sheetEl)render(); }
// emails already added to this trip don't need reviewing again
function importedIds(T){ const out=new Set(); ['bookings','lodging'].forEach(k=>(T[k]||[]).forEach(x=>{ if(x&&x.email&&x.email.id)out.add(x.email.id); })); return out; }
const inboxNew=()=>{ if(!D||!inboxCache||inboxCache.tid!==D.id)return []; const done=inboxDone(), had=importedIds(D); return inboxCache.list.filter(m=>!done[m.id]&&!had.has(m.id)); };

/* What counts as this trip's email: forwards from the people it's shared with, travel companies,
   the Travel label, and booking emails that mention a place on the trip. Searched since the trip began. */
const TRAVEL_SENDERS=['delta.com','united.com','aa.com','jetblue.com','southwest.com','alaskaair.com','britishairways.com','ba.com','virginatlantic.com','aerlingus.com','icelandair.com','klm.com','airfrance.com','airfrance.fr','lufthansa.com','swiss.com','flysas.com','sas.se','sas.dk','norwegian.com','easyjet.com','ryanair.com','vueling.com','iberia.com','tap.pt','finnair.com','expedia.com','booking.com','hotels.com','airbnb.com','vrbo.com','priceline.com','kayak.com','hopper.com','tripadvisor.com','marriott.com','hilton.com','ihg.com','hyatt.com','accor.com','accorhotels.com','bestwestern.com','choicehotels.com','wyndhamhotels.com','montcalm.co.uk','eurostar.com','trainline.com','thetrainline.com','nationalrail.co.uk','lner.co.uk','gwr.com','sncf-connect.com','sncf.com','dsb.dk','raileurope.com','omio.com','flixbus.com','opentable.com','resy.com','thefork.com','sevenrooms.com','tock.com','ticketmaster.com','ticketmaster.co.uk','ticketmaster.dk','ticketmaster.fr','seetickets.com','todaytix.com','atgtickets.com','eventbrite.com','axs.com','tottenhamhotspur.com','getyourguide.com','viator.com','klook.com','tiqets.com','hertz.com','avis.com','enterprise.com','sixt.com','europcar.com','travel.capitalone.com','chasetravel.com','amextravel.com'];
const BOOKING_WORDS='{confirmation confirmed booking booked reservation itinerary ticket tickets e-ticket "your stay" "your trip" "boarding pass" "check-in"}';
function autoPlaces(T){
  const out=[], add=x=>{ x=(x||'').replace(/[^A-Za-zÀ-ÿ' -]/g,' ').replace(/\s+/g,' ').trim(); if(x.length>=3&&!out.some(o=>o.toLowerCase()===x.toLowerCase()))out.push(x); };
  const flights=(T.bookings||[]).filter(b=>b.cat==='flight').map(b=>({b,k:keyOf(bookingDate(b),T)})).sort((a,b)=>(a.k||0)-(b.k||0));
  const home=flights.length?cityOf(flights[0].b.fromCity).split(/[-(]/)[0].trim().toLowerCase():'';
  flights.forEach(({b})=>add((b.destCity||cityOf(b.toCity)).split(/[-(]/)[0]));
  (T.lodging||[]).forEach(L=>{ const parts=(L.address||'').split(','); for(let i=1;i<parts.length;i++){ const w=parts[i].split(/\s+/).filter(t=>t&&!/\d/.test(t)&&!/^[A-Z]{1,3}$/.test(t)).join(' '); if(w){ add(w); break; } } });
  (T.bookings||[]).forEach(b=>{ const m=(b.title||'').match(/\bto ([A-Z][A-Za-zÀ-ÿ]+(?: [A-Z][A-Za-zÀ-ÿ]+)?)/); if(m)add(m[1]); });
  return out.filter(x=>x.toLowerCase()!==home).slice(0,8);
}
const tripPlaces=T=>Array.isArray(T.gmailPlaces)?T.gmailPlaces:autoPlaces(T);
function tripSince(T){
  if(T.gmailSince)return T.gmailSince;
  if(T.created)return keyIso(normDay(T.created));
  const sp=span(T); return keyIso(normDay((sp?sp.start:Date.now())-182*DAY));   // made before the app kept a date: about six months before the trip
}
function tripPartners(T){ const R=fbRemote[T.id]; return R?R.memberEmails.filter(e=>e&&e!==myEmail()):[]; }
function gmailQuery(T){
  const or=[];
  const partners=tripPartners(T); if(partners.length)or.push('from:('+partners.join(' OR ')+')');
  or.push('from:('+TRAVEL_SENDERS.join(' OR ')+')');
  or.push('label:travel');
  const places=tripPlaces(T); if(places.length)or.push('(('+places.map(p=>/\s/.test(p)?'"'+p+'"':p).join(' OR ')+') '+BOOKING_WORDS+')');
  return 'after:'+tripSince(T).replace(/-/g,'/')+' -in:chats -in:sent -category:promotions -category:social {'+or.join(' ')+'}';
}
async function refreshInbox(force){
  const url=inboxUrl(); if(!url||inboxBusy||!D)return;
  const T=D, q=gmailQuery(T);
  if(!force&&inboxCache&&inboxCache.tid===T.id&&inboxCache.q===q&&Date.now()-inboxCache.at<5*60000)return;
  inboxBusy=true;
  try{ const r=await fetch(url+(url.includes('?')?'&':'?')+'action=list&q='+encodeURIComponent(q),{cache:'no-store'}); const j=await r.json();
    if(j.error)throw new Error(j.error); inboxCache={tid:T.id,q,list:j.messages||[],at:Date.now()}; inboxErr=''; }
  catch(e){ inboxErr=e.message||String(e); }
  finally{ inboxBusy=false; if(!sheetEl)render(); }
}
function inboxBanner(){
  const n=inboxNew().length; if(!n)return '';
  const subj=inboxNew().slice(0,2).map(m=>m.subject).join(' · ');
  return '<button class="banner" onclick="openInbox()"><span class="bi">'+IC.mail+'</span><span style="flex:1;min-width:0"><div class="bt">'+n+' new email'+(n===1?'':'s')+' in Gmail</div><div class="bs" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(subj)+'</div></span><span class="pill gold">Review</span></button>';
}
function openInbox(){
  const draw=s=>{
    const list=inboxNew();
    let h='<div class="sh"><h2>From Gmail</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
    if(inboxBusy&&!inboxCache)h+='<div class="note"><span class="spin"></span>Checking Gmail…</div>';
    else if(inboxErr)h+='<div class="note err">Couldn’t check Gmail: '+esc(inboxErr)+'</div>';
    else if(!list.length)h+='<div class="empty">Nothing new for this trip.</div>';
    list.forEach(m=>{ const d=new Date(m.date); h+='<div class="row" style="align-items:flex-start"><div class="rmid"><div class="rt" style="white-space:normal">'+esc(m.subject||'(no subject)')+'</div><div class="rs">'+esc((m.from||'').replace(/<.*>/,'').trim())+' · '+esc(isNaN(d)?'':shortDay(normDay(d.getTime())))+(m.files?' · '+m.files+' PDF':'')+'</div></div><div style="display:flex;flex-direction:column;gap:6px"><button class="pill dark" data-add="'+esc(m.id)+'">Add</button><button class="pill" data-skip="'+esc(m.id)+'">Skip</button></div></div>'; });
    h+='<button class="btn ghost" id="ibR">Check again</button><button class="pill" id="ibS" style="align-self:center">What it looks for</button>';
    s.innerHTML='<div class="grab"></div>'+h;
    s.querySelector('#ibS').onclick=openInboxSetup;
    s.querySelector('#ibR').onclick=async()=>{ s.querySelector('#ibR').innerHTML='<span class="spin"></span>Checking…'; await refreshInbox(true); draw(s); };
    s.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>{ markInbox(b.dataset.skip,'skip'); draw(s); });
    s.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>readInboxMessage(list.find(m=>m.id===b.dataset.add)));
  };
  const s=openSheet(''); draw(s);
  if(!inboxCache||inboxCache.tid!==D.id){ refreshInbox(true).then(()=>{ if(sheetEl&&sheetEl.contains(s))draw(s); }); }
}
async function readInboxMessage(m){
  if(!m||!needKey())return;
  const s=openSheet('<div class="sh"><h2>Reading…</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><div class="note"><span class="spin"></span>Getting the email.</div>');
  try{
    const url=inboxUrl(); const r=await fetch(url+(url.includes('?')?'&':'?')+'action=get&id='+encodeURIComponent(m.id),{cache:'no-store'}); const j=await r.json();
    if(j.error)throw new Error(j.error);
    const msg=j.message||{};
    const blocks=[{type:'text',text:'Email subject: '+(msg.subject||m.subject||'')+'\nFrom: '+(msg.from||'')+'\nDate: '+(msg.date||'')+'\n\n'+(msg.body||'').slice(0,60000)}];
    (msg.files||[]).forEach(f=>blocks.push(fileBlock(f.name,f.type,f.data)));
    readAndReview(blocks,{id:m.id,threadId:msg.threadId||m.threadId,subject:msg.subject||m.subject});
  }catch(e){ if(sheetEl&&sheetEl.contains(s))s.querySelector('.note').innerHTML='<span class="err">'+esc(e.message||e)+'</span>'; }
}
function openInboxSetup(){
  const h='<div class="sh"><h2>Connect Gmail</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="note">A small script runs in <b>your</b> Gmail and lets this app see booking emails, including ones your wife forwards to you. Nothing else is shared. Set it up once on a computer:</div>'+
    '<ol class="note" style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px">'+
    '<li>Go to <b>script.google.com</b> and click <b>New project</b>.</li>'+
    '<li>Delete what’s there, paste the script below, and change <b>SECRET</b> to a long random word.</li>'+
    '<li>Click <b>Deploy → New deployment</b>, choose <b>Web app</b>, set <b>Execute as: Me</b> and <b>Who has access: Anyone</b>, then <b>Deploy</b> and allow access.</li>'+
    '<li>Copy the <b>Web app URL</b>, add <b>?k=</b> and your secret to the end, and paste it below.</li></ol>'+
    '<button class="btn ghost" id="gsC">Copy the script</button>'+
    '<label class="f">Web app link<input type="url" id="gsU" value="'+esc(inboxUrl())+'" placeholder="https://script.google.com/macros/s/…/exec?k=…" autocapitalize="off"></label>'+
    (D?'<div class="label">What it looks for in '+esc(D.name||'this trip')+'</div>'+
      '<div class="note">Emails from '+(tripPartners(D).length?'<b>'+esc(tripPartners(D).join(', '))+'</b> (forwards), ':'')+'<b>airlines, hotels, trains, restaurants and ticket sites</b>, anything you label <b>Travel</b> in Gmail, and booking emails that mention a place below.</div>'+
      '<label class="f">Places on this trip<input type="text" id="gsP" value="'+esc(tripPlaces(D).join(', '))+'" placeholder="London, Copenhagen, Paris"></label>'+
      '<label class="f">Look back to<input type="date" id="gsD" value="'+esc(tripSince(D))+'"></label>':'')+
    '<button class="btn" id="gsS">Save and check</button><div id="gsM" class="note"></div>';
  openSheet(h,s=>{
    s.querySelector('#gsC').onclick=async()=>{ try{ const t=await (await fetch('gmail-inbox.gs',{cache:'no-store'})).text(); await navigator.clipboard.writeText(t); toast('Script copied'); }catch(e){ window.open('gmail-inbox.gs','_blank'); } };
    s.querySelector('#gsS').onclick=async()=>{
      const u=s.querySelector('#gsU').value.trim(), m=s.querySelector('#gsM');
      if(u&&!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)){ m.innerHTML='<span class="err">That should start with https://script.google.com/</span>'; return; }
      if(u&&!/[?&]k=./.test(u)){ m.innerHTML='<span class="err">The link needs <b>?k=</b> and your secret on the end.</span>'; return; }
      ls.set('ace2_inbox_url',u); inboxCache=null; if(!u){ m.textContent='Removed.'; return; }
      if(D&&s.querySelector('#gsP')){
        const pl=s.querySelector('#gsP').value.split(',').map(x=>x.trim()).filter(Boolean), auto=autoPlaces(D);
        if(SJ(pl)!==SJ(tripPlaces(D)))D.gmailPlaces=SJ(pl)===SJ(auto)?undefined:pl;
        const since=s.querySelector('#gsD').value; if(since&&since!==tripSince(D))D.gmailSince=since;
        persist();
      }
      if(!D){ m.textContent='Saved. Open a trip to see its emails.'; return; }
      m.innerHTML='<span class="spin"></span>Checking…'; await refreshInbox(true);
      m.innerHTML=inboxErr?'<span class="err">'+esc(inboxErr)+'</span>':'Connected. '+inboxNew().length+' email'+(inboxNew().length===1?'':'s')+' to review for this trip.';
    };
  });
}

/* ---------------- Map: stays, bookings and ideas, by city ---------------- */
const GEO_KEY='ace2_geo';
let geoCache=ls.get(GEO_KEY,{})||{};
const kmBetween=(a,b)=>{ const R=6371, dLa=(b.lat-a.lat)*Math.PI/180, dLo=(b.lon-a.lon)*Math.PI/180;
  const x=Math.sin(dLa/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(x)); };
// one place lookup (Photon, OpenStreetMap data), cached on this phone
async function geo(q,near){
  const key=q.toLowerCase().trim()+(near?'|'+near.lat.toFixed(2)+','+near.lon.toFixed(2):'');
  if(key in geoCache)return geoCache[key];
  let out=null;
  try{
    const r=await fetch('https://photon.komoot.io/api/?limit=1&q='+encodeURIComponent(q)+(near?'&lat='+near.lat+'&lon='+near.lon+'&zoom=12&location_bias_scale=0.5':''));
    if(!r.ok)throw new Error('lookup '+r.status);
    const f=((await r.json()).features||[])[0];
    if(f)out={lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]};
  }catch(e){ return undefined; }   // offline or busy: try again next time
  geoCache[key]=out; ls.set(GEO_KEY,geoCache); return out;
}
function mapSpots(){
  const out=[];
  stays().forEach(s=>{ const hb=hotelBookingFor(s.L)||{}; const addr=s.L.address||hb.address||'';
    out.push({name:s.L.name||'Stay',cat:'hotel',sub:'Stay · '+shortDay(s.ci)+(s.co?' – '+shortDay(s.co):''),addr,q:addr||s.L.name,ref:s.L,ci:s.ci,co:s.co,open:()=>openStay(s.L)}); });
  (D.bookings||[]).forEach(b=>{
    if(b.cat==='flight'||isStayDup(b))return;
    const k=keyOf(bookingDate(b)), name=b.title||typeOf(b).label;
    if(!b.address&&b.cat==='train')return;    // a train is a journey, not a spot
    const m=timeToMin(bookingTime(b));
    out.push({name,cat:b.cat||'booking',sub:[b.tentative?'Idea':typeOf(b).label,k!=null&&shortDay(k),m<9999&&fmtClock(m)].filter(Boolean).join(' · '),addr:b.address||'',q:b.address||name,idea:!!b.tentative,ref:b,open:()=>openBooking(b)});
  });
  (D.wishlist||[]).forEach(w=>{ const s=ideaSpot(w); if(s)out.push(s); });
  return out;
}
function ideaSpot(w){ const name=(w.text||'').replace(/https?:\/\/\S+/,'').trim(); if(!name)return null;
  if(w.place)return {name,cat:ideaCat(w),sub:(TYPES[ideaCat(w)]||TYPES.activity).label+' · Saved'+(w.note?' · '+w.note:''),addr:w.place.addr||'',q:name,idea:true,saved:true,ref:w,open:()=>openIdea(w)};
  return {name,cat:ideaCat(w),sub:'Idea'+(w.note?' · '+w.note:''),addr:'',q:name,idea:true,ref:w,open:()=>openIdea(w)}; }
// transit links for a map spot: from where you are, and from your hotel in that city
function getThere(s){
  const dest=s.addr?s.name+', '+s.addr:(s.pt?s.pt.lat+','+s.pt.lon:s.name);
  const h=s.city&&cityHotel(window.__spots||[],s.city);
  return '<div class="pop-row"><a class="pill" href="'+esc(transitUrl(dest))+'" target="_blank" rel="noopener">Get there</a>'+(h?'<a class="pill" href="'+esc(transitUrl(dest,h.addr||h.name))+'" target="_blank" rel="noopener">From hotel</a>':'')+'</div>';
}
// the hotel to centre a city on: tonight's, else the next one, else the first
function cityHotel(spots,c){
  const hs=spots.filter(s=>s.pt&&s.cat==='hotel'&&s.ci!=null&&s.city===c).sort((a,b)=>a.ci-b.ci); if(!hs.length)return null;
  const t=today0(); return hs.find(s=>t>=s.ci&&t<(s.co||s.ci+DAY))||hs.find(s=>s.ci>=t)||hs[0];
}
function openMapPicker(){
  const places=tripPlaces(D);
  let h='<div class="sh"><h2>Which city?</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<button class="opt" data-c=""><span class="oi">'+IC.map+'</span><span><div class="ot">All of '+esc(D.name||'the trip')+'</div><div class="os">Everything on one map</div></span></button>';
  places.forEach(p=>{ h+='<button class="opt" data-c="'+esc(p)+'"><span class="oi">'+IC.pin+'</span><span><div class="ot">'+esc(p)+'</div></span></button>'; });
  if(!places.length)h+='<div class="note">Add a hotel or a flight and its city shows up here.</div>';
  openSheet(h,s=>s.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ closeSheet(true); openMap(b.dataset.c); }));
}
function loadCss(href){ return new Promise(res=>{ const l=document.createElement('link'); l.rel='stylesheet'; l.href=href; l.onload=res; l.onerror=res; document.head.appendChild(l); }); }
let mapObj=null, mapLayer=null, mapRun=0;
async function openMap(city){
  if(mapsKey())return openGMap(city);
  closeMap();
  const T=D, places=tripPlaces(T);
  const wrap=document.createElement('div'); wrap.className='map-wrap'; wrap.id='mapWrap';
  wrap.innerHTML='<div class="map-top"><button class="circ" aria-label="Close map" id="mapX">'+IC.back+'</button><div class="chips">'+
    ['',...places].map(p=>'<button aria-pressed="'+(p===city)+'" data-c="'+esc(p)+'">'+esc(p||'All')+'</button>').join('')+'</div></div><div id="map"></div><div class="map-status" id="mapStatus"><span class="spin"></span>Finding places…</div><div class="map-bot"><button class="btn ghost" id="mapList">'+IC.map.replace('<svg','<svg class="bi"')+'Google bookmarks</button></div><button class="pill gold map-upgrade" id="mapUp">Use Google Maps</button>';
  document.body.appendChild(wrap); document.body.style.overflow='hidden';
  wrap.querySelector('#mapX').onclick=closeMap;
  wrap.querySelector('#mapList').onclick=()=>openGmapsList();
  wrap.querySelector('#mapUp').onclick=()=>{ closeMap(); openMapsKeySetup(); };
  wrap.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ wrap.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b)); showCity(b.dataset.c); });
  const status=t=>{ const e=$('#mapStatus'); if(e){ e.innerHTML=t; e.hidden=!t; } };
  try{
    if(!window.L){ await loadCss('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'); await loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'); }
  }catch(e){ status('The map needs a connection the first time.'); return; }
  if(!$('#mapWrap'))return;
  mapObj=L.map('map',{zoomControl:false,attributionControl:true}).setView([51.5,-0.12],4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(mapObj);
  mapLayer=L.layerGroup().addTo(mapObj);
  const run=++mapRun;
  // city centres: saved on the trip once found, so both phones have them
  const centres={}; T.placeGeo=T.placeGeo||{}; let changed=false;
  await Promise.all(places.map(async p=>{ const sv=T.placeGeo[p]; if(sv){ centres[p]=sv; return; } const g=await geo(p); if(g){ centres[p]={lat:+g.lat.toFixed(5),lon:+g.lon.toFixed(5)}; T.placeGeo[p]=centres[p]; changed=true; } }));
  const spots=mapSpots(); let missing=0;
  const cityOfPoint=pt=>{ let best='',d=1e9; Object.keys(centres).forEach(c=>{ const k=kmBetween(pt,centres[c]); if(k<d){ d=k; best=c; } }); return d<60?best:''; };
  // spots found before (on either phone) go straight on the map
  window.__spots=spots;
  spots.forEach(s=>{ const g=s.ref&&s.ref.geo; if(g&&g.q===s.q&&g.lat!=null){ s.pt={lat:g.lat,lon:g.lon}; s.city=cityOfPoint(s.pt); } });
  let current=city;
  function showCity(c,fit){
    current=c; if(!mapObj)return;
    mapLayer.clearLayers();
    const shown=spots.filter(s=>s.pt&&(!c||s.city===c));
    spots.filter(s=>s.pt).forEach(s=>{
      const t=TYPES[s.cat]||TYPES.booking;
      const icon=L.divIcon({className:'pin'+(s.saved?' saved':s.idea?' idea':''),html:'<span style="--c:'+t.color+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</svg></span>',iconSize:[34,34],iconAnchor:[17,17],popupAnchor:[0,-16]});
      const m=L.marker([s.pt.lat,s.pt.lon],{icon,title:s.name}).addTo(mapLayer);
      const gq=encodeURIComponent(s.name+(s.addr?', '+s.addr:(s.city?', '+s.city:'')));
      m.bindPopup(()=>{
        const div=document.createElement('div'); div.className='pop';
        div.innerHTML='<div class="pt">'+esc(s.name)+'</div><div class="ps">'+esc(s.sub)+'</div>'+(s.addr?'<div class="ps">'+esc(s.addr)+'</div>':'')+
          '<a class="pill gold" href="https://www.google.com/maps/search/?api=1&query='+gq+'" target="_blank" rel="noopener">Open in Google Maps</a>'+(s.cat!=='hotel'?getThere(s):'')+'<button class="pill" data-d>Details</button>';
        div.querySelector('[data-d]').onclick=()=>s.open();
        return div;
      },{closeButton:false,minWidth:200});
    });
    if(fit===false)return;
    const h=c&&cityHotel(spots,c);
    if(h){ mapObj.setView([h.pt.lat,h.pt.lon],14); return; }
    if(shown.length)mapObj.fitBounds(L.latLngBounds(shown.map(s=>[s.pt.lat,s.pt.lon])).pad(0.25),{maxZoom:15});
    else if(c&&centres[c])mapObj.setView([centres[c].lat,centres[c].lon],13);
    else if(Object.keys(centres).length)mapObj.fitBounds(L.latLngBounds(Object.values(centres).map(g=>[g.lat,g.lon])).pad(0.3));
  }
  showCity(current);
  // the rest: several lookups at once
  const need=spots.filter(s=>!s.pt); let done=0;
  if(need.length)status('<span class="spin"></span>Finding '+need.length+' place'+(need.length===1?'':'s')+'…');
  async function locate(s){
    let pt=s.addr?await geo(s.addr):null;
    if(!pt){ // a name without an address: look near each city at once, keep the nearest match
      const cs=Object.keys(centres);
      const hits=await Promise.all(cs.map(c=>geo(s.q,centres[c]).then(g=>g?{g,d:kmBetween(g,centres[c]),c}:null)));
      const ok=hits.filter(h=>h&&h.d<40).sort((x,y)=>(x.c===current?-1:0)-(y.c===current?-1:0)||x.d-y.d);
      if(ok.length)pt=ok[0].g; else if(!cs.length)pt=await geo(s.q);
    }
    if(run!==mapRun)return;
    if(pt){ s.pt=pt; s.city=cityOfPoint(pt); if(s.ref){ s.ref.geo={lat:+pt.lat.toFixed(5),lon:+pt.lon.toFixed(5),q:s.q}; changed=true; } } else missing++;
    done++; status('<span class="spin"></span>Finding places… '+done+' of '+need.length);
    showCity(current,false);
  }
  const queue=need.slice();
  await Promise.all(Array.from({length:Math.min(6,queue.length)},async()=>{ while(queue.length&&run===mapRun){ const s=queue.shift(); try{ await locate(s); }catch(e){ missing++; } } }));
  if(run!==mapRun)return;
  if(need.length)showCity(current);
  if(changed)persist();
  const n=spots.filter(s=>s.pt).length;
  status(missing?n+' on the map · '+missing+' couldn’t be found (add an address to place them)':'');
  if(missing)setTimeout(()=>{ if(run===mapRun)status(''); },6000);
}
/* ---------------- Google Maps (when a key is set) ---------------- */
const mapsKey=()=>mapsKeyAny();
function mapsMapId(){ let k=''; try{ k=localStorage.getItem('ace2_gmaps_mapid')||''; }catch(e){} return k||(D&&D.mapsMapId)||((STORE.trips.find(t=>t.mapsMapId)||{}).mapsMapId)||''; }
function mapsKeyAny(){ let k=''; try{ k=localStorage.getItem('ace2_gmaps_key')||''; }catch(e){} return k||(D&&D.mapsKey)||((STORE.trips.find(t=>t.mapsKey)||{}).mapsKey)||''; }
const ACE_MAP_STYLE=[{"elementType":"geometry","stylers":[{"color":"#f6f1e4"}]},{"elementType":"labels.text.fill","stylers":[{"color":"#646b4e"}]},{"elementType":"labels.text.stroke","stylers":[{"color":"#fdf9f0"},{"weight":3}]},{"featureType":"administrative","elementType":"geometry.stroke","stylers":[{"color":"#d9cfb6"}]},{"featureType":"administrative.locality","elementType":"labels.text.fill","stylers":[{"color":"#2f3a22"}]},{"featureType":"administrative.neighborhood","elementType":"labels.text.fill","stylers":[{"color":"#8a8f72"}]},{"featureType":"landscape.man_made","elementType":"geometry","stylers":[{"color":"#efe8d6"}]},{"featureType":"landscape.natural","elementType":"geometry","stylers":[{"color":"#f1ebdb"}]},{"featureType":"poi","elementType":"geometry","stylers":[{"color":"#ece4cf"}]},{"featureType":"poi","elementType":"labels.icon","stylers":[{"saturation":-60},{"lightness":20}]},{"featureType":"poi","elementType":"labels.text.fill","stylers":[{"color":"#8a8f72"}]},{"featureType":"poi.medical","stylers":[{"visibility":"off"}]},{"featureType":"poi.school","stylers":[{"visibility":"off"}]},{"featureType":"poi.place_of_worship","elementType":"labels","stylers":[{"visibility":"off"}]},{"featureType":"poi.park","elementType":"geometry","stylers":[{"color":"#dde5c6"}]},{"featureType":"poi.park","elementType":"labels.text.fill","stylers":[{"color":"#5f7146"}]},{"featureType":"road","elementType":"geometry","stylers":[{"color":"#fffdf7"}]},{"featureType":"road","elementType":"geometry.stroke","stylers":[{"color":"#e8e0cc"}]},{"featureType":"road","elementType":"labels.icon","stylers":[{"visibility":"off"}]},{"featureType":"road.arterial","elementType":"labels.text.fill","stylers":[{"color":"#7d8266"}]},{"featureType":"road.highway","elementType":"geometry","stylers":[{"color":"#f3e6c4"}]},{"featureType":"road.highway","elementType":"geometry.stroke","stylers":[{"color":"#e3cf96"}]},{"featureType":"road.highway","elementType":"labels.text.fill","stylers":[{"color":"#6b4a08"}]},{"featureType":"road.local","elementType":"labels.text.fill","stylers":[{"color":"#9a9d84"}]},{"featureType":"transit.line","elementType":"geometry","stylers":[{"color":"#d9cfb6"}]},{"featureType":"transit.station","elementType":"labels.icon","stylers":[{"saturation":-40}]},{"featureType":"transit.station","elementType":"labels.text.fill","stylers":[{"color":"#3e6e8c"}]},{"featureType":"water","elementType":"geometry","stylers":[{"color":"#c4d9df"}]},{"featureType":"water","elementType":"labels.text.fill","stylers":[{"color":"#5e7f8a"}]}];
let gmapsLoading=null, gmapsFailed='';
window.gm_authFailure=()=>{ gmapsFailed='Google rejected the Maps key. Check it’s allowed for this site and that Maps JavaScript API and Places API (New) are turned on.'; const e=$('#mapStatus'); if(e){ e.hidden=false; e.textContent=gmapsFailed; } };
function loadGoogleMaps(key){
  if(window.google&&google.maps&&google.maps.importLibrary)return Promise.resolve();
  if(gmapsLoading)return gmapsLoading;
  gmapsLoading=new Promise((res,rej)=>{
    window.__aceMapsReady=()=>res();
    const sc=document.createElement('script');
    sc.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(key)+'&v=weekly&loading=async&libraries=marker,places&callback=__aceMapsReady';
    sc.async=true; sc.onerror=()=>{ gmapsLoading=null; rej(new Error('Couldn’t load Google Maps. Check your connection.')); };
    document.head.appendChild(sc);
  });
  return gmapsLoading;
}
// Google place search, remembered on this phone
async function gfind(q,near,Place){
  const key='g|'+q.toLowerCase().trim()+(near?'|'+near.lat.toFixed(2)+','+near.lon.toFixed(2):'');
  if(key in geoCache)return geoCache[key];
  let out=null;
  try{
    const req={textQuery:q,fields:['displayName','location','formattedAddress','googleMapsURI'],maxResultCount:1};
    if(near)req.locationBias={center:{lat:near.lat,lng:near.lon},radius:30000};
    const {places}=await Promise.race([Place.searchByText(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),5000))]);
    const p=places&&places[0];
    if(p&&p.location)out={lat:+p.location.lat().toFixed(5),lon:+p.location.lng().toFixed(5),url:p.googleMapsURI||'',addr:p.formattedAddress||''};
  }catch(e){ if(/denied|not authorized|api key|billing/i.test(e.message||''))gmapsFailed='Google Maps: '+e.message; return undefined; }
  geoCache[key]=out; ls.set(GEO_KEY,geoCache); return out;
}
async function openGMap(city){
  closeMap();
  const T=D, places=tripPlaces(T), key=mapsKeyAny();
  const wrap=document.createElement('div'); wrap.className='map-wrap'; wrap.id='mapWrap';
  wrap.innerHTML='<div class="map-top"><button class="circ" aria-label="Close map" id="mapX">'+IC.back+'</button><div class="chips">'+
    ['',...places].map(p=>'<button aria-pressed="'+(p===city)+'" data-c="'+esc(p)+'">'+esc(p||'All')+'</button>').join('')+'</div></div><div class="map-cats"><div class="chips" id="mapCats"></div></div><div id="map"></div><div class="map-status" id="mapStatus" hidden></div><button class="map-me" id="mapMe" aria-label="Show where I am">'+IC.locate+'</button><div class="map-bot"><button class="btn gold" id="mapShow">'+IC.list.replace('<svg','<svg class="bi"')+'List of places</button><button class="btn ghost" id="mapList">'+IC.map.replace('<svg','<svg class="bi"')+'Google bookmarks</button></div>';
  document.body.appendChild(wrap); document.body.style.overflow='hidden';
  wrap.querySelector('#mapX').onclick=closeMap;
  wrap.querySelector('#mapList').onclick=()=>openGmapsList();
  wrap.querySelector('#mapShow').onclick=()=>showList();
  const status=t=>{ const e=$('#mapStatus'); if(e){ e.innerHTML=t; e.hidden=!t; } };
  const run=++mapRun;
  let Map,AdvancedMarkerElement,Marker,Place,InfoWindow,LatLngBounds,Size,Point,Circle;
  const cloudStyle=!!mapsMapId();   // a Map ID from Google Cloud; otherwise the app styles the map itself
  try{
    await loadGoogleMaps(key);
    ({Map,InfoWindow,LatLngBounds,Circle}=await google.maps.importLibrary('maps'));
    ({AdvancedMarkerElement,Marker}=await google.maps.importLibrary('marker'));
    ({Size,Point}=await google.maps.importLibrary('core'));
    ({Place}=await google.maps.importLibrary('places'));
  }catch(e){ status(esc(e.message||'Couldn’t load Google Maps')); return; }
  if(run!==mapRun)return;
  // where to start: a saved city centre, so the map shows straight away
  T.placeGeo=T.placeGeo||{};
  const start=(city&&T.placeGeo[city])||Object.values(T.placeGeo)[0]||{lat:51.507,lon:-0.127};
  const map=new Map(document.getElementById('map'),{center:{lat:start.lat,lng:start.lon},zoom:city?13:5,...(cloudStyle?{mapId:mapsMapId()}:{styles:ACE_MAP_STYLE}),disableDefaultUI:true,zoomControl:false,clickableIcons:true,gestureHandling:'greedy'});
  mapObj={remove(){}};
  const info=new InfoWindow({headerDisabled:true});
  // where you are: a blue dot, kept up to date while the map is open
  let me=null, meMk=null, meRing=null, follow=false;
  function showMe(){
    if(!me)return; const pos={lat:me.lat,lng:me.lon};
    if(!meMk){
      if(cloudStyle){ const el=document.createElement('div'); el.className='me-dot'; meMk=new AdvancedMarkerElement({map,position:pos,content:el,title:'You',zIndex:999}); }
      else meMk=new Marker({map,position:pos,title:'You',zIndex:999,clickable:false,icon:{url:'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#fff"/><circle cx="12" cy="12" r="7" fill="#2f7de1"/></svg>'),scaledSize:new Size(24,24),anchor:new Point(12,12)}});
      if(Circle)meRing=new Circle({map,center:pos,radius:me.acc,strokeOpacity:0,fillColor:'#2f7de1',fillOpacity:.12,clickable:false});
    }else{ if(meMk.setPosition)meMk.setPosition(pos); else meMk.position=pos; if(meRing){ meRing.setCenter(pos); meRing.setRadius(me.acc); } }
    if(follow){ follow=false; map.setCenter(pos); map.setZoom(16); status(''); }
    wrap.querySelector('#mapMe').classList.add('on');
  }
  function watchMe(){
    if(mapWatch!=null||!navigator.geolocation)return;
    mapWatch=navigator.geolocation.watchPosition(p=>{ if(run!==mapRun)return; me={lat:p.coords.latitude,lon:p.coords.longitude,acc:Math.min(p.coords.accuracy||30,500)}; try{ localStorage.setItem('ace2_loc','1'); }catch(e){} showMe(); },
      e=>{ if(run!==mapRun)return; if(e.code===1){ try{ localStorage.removeItem('ace2_loc'); }catch(x){} status('Location is off for Ace Travel. Turn it on in Settings › Privacy &amp; Security › Location Services › Safari Websites.'); setTimeout(()=>{ if(run===mapRun)status(''); },8000); }
        else if(follow){ follow=false; status('Couldn’t find you right now. Try again in a moment.'); setTimeout(()=>{ if(run===mapRun)status(''); },5000); } },
      {enableHighAccuracy:true,maximumAge:15000,timeout:20000});
  }
  wrap.querySelector('#mapMe').onclick=()=>{ if(me){ map.setCenter({lat:me.lat,lng:me.lon}); map.setZoom(16); return; } follow=true; status('<span class="spin"></span>Finding you…'); watchMe(); };
  // once you've allowed it, the dot shows straight away next time
  try{ if(localStorage.getItem('ace2_loc'))watchMe(); }catch(e){}
  // tap any shop, pub or sight on the map to save it
  map.addListener('click',async e=>{ info.close(); status('');
    if(!e.placeId)return; if(e.stop)e.stop();
    const div=document.createElement('div'); div.className='pop'; div.innerHTML='<div class="ps"><span class="spin"></span>Loading…</div>';
    info.setContent(div); info.setPosition(e.latLng); info.open({map});
    let pl; try{ const gp=new Place({id:e.placeId}); await gp.fetchFields({fields:PLACE_FIELDS}); pl=placeFromG(gp); }catch(err){ div.innerHTML='<div class="ps">Couldn’t load this place.</div>'; return; }
    info.setContent(placePop(pl,w=>{ info.close(); const s=ideaSpot(w); if(s&&w.geo){ s.pt={lat:w.geo.lat,lon:w.geo.lon}; s.url=w.geo.url||''; s.city=cityOfPoint(s.pt); spots.push(s); draw(false); } }));
  });
  // city centres (saved on the trip once found)
  const centres={}; let changed=false;
  await Promise.all(places.map(async p=>{ const sv=T.placeGeo[p]; if(sv){ centres[p]=sv; return; } const g=await gfind(p,null,Place); if(g){ centres[p]={lat:g.lat,lon:g.lon}; T.placeGeo[p]=centres[p]; changed=true; } }));
  const spots=mapSpots(); let missing=0;
  const cityOfPoint=pt=>{ let best='',d=1e9; Object.keys(centres).forEach(c=>{ const k=kmBetween(pt,centres[c]); if(k<d){ d=k; best=c; } }); return d<60?best:''; };
  // found before by Google (on either phone): straight on the map
  window.__spots=spots;
  spots.forEach(s=>{ const g=s.ref&&s.ref.geo; if(g&&g.q===s.q&&g.g&&g.lat!=null){ s.pt={lat:g.lat,lon:g.lon}; s.url=g.url||''; s.city=cityOfPoint(s.pt); } });
  let current=city, markers=[], catF='';
  // hotels always stay on the map, whatever the filter
  const fits=s=>s.cat==='hotel'||!catF||s.cat===catF;
  function cats(){
    const n={}; spots.forEach(s=>{ if(s.cat!=='hotel'&&s.pt)n[s.cat]=(n[s.cat]||0)+1; });
    const ks=Object.keys(n).sort((a,b)=>n[b]-n[a]); if(catF&&!ks.includes(catF))catF='';
    const el=wrap.querySelector('#mapCats');
    el.innerHTML=ks.length>1?['',...ks].map(k=>{ const t=TYPES[k]||TYPES.booking; return '<button aria-pressed="'+(k===catF)+'" data-k="'+k+'"'+(k?' style="--c:'+t.color+'"':'')+'>'+(k?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</svg>':'')+esc(k?t.label:'Everything')+'</button>'; }).join(''):'';
    el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ catF=b.dataset.k; el.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===b)); info.close(); draw(); });
  }
  const walk=km=>km<2.5?Math.max(1,Math.round(km*13))+' min walk':(km<10?km.toFixed(1):Math.round(km))+' km';
  function showList(){
    const inCity=s=>!current||s.city===current;
    const near=me&&spots.some(s=>s.pt&&inCity(s)&&kmBetween(s.pt,me)<30);
    const list=spots.filter(s=>s.pt&&s.cat!=='hotel'&&fits(s)&&inCity(s)).map(s=>{ const h=near?me:cityHotel(spots,s.city); return {s,d:h?kmBetween(s.pt,h.pt||h):null}; })
      .sort((a,b)=>(a.d==null)-(b.d==null)||(a.d||0)-(b.d||0)||a.s.name.localeCompare(b.s.name));
    const ttl=(catF?(TYPES[catF]||TYPES.booking).label:'Places')+(current?' in '+current:'');
    let h='<div class="sh"><h2>'+esc(ttl)+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>';
    if(!list.length)h+='<div class="note">Nothing here yet. Tap a place on the map to save it.</div>';
    else if(list.some(x=>x.d!=null))h+='<div class="note">Closest to '+(near?'you':'your hotel')+' first.</div>';
    list.forEach((x,i)=>{ h+='<button class="row" data-i="'+i+'">'+icon(x.s.cat)+'<div class="rmid"><div class="rt">'+esc(x.s.name)+(x.s.saved?' <span class="star">★</span>':'')+'</div><div class="rs">'+esc([x.s.sub,x.d!=null&&walk(x.d)+(near?' from you':' from hotel')].filter(Boolean).join(' · '))+'</div></div>'+IC.pin.replace('<svg','<svg style="width:20px;height:20px;color:var(--muted);flex-shrink:0"')+'</button>'; });
    openSheet(h,sh=>sh.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ const s=list[+b.dataset.i].s; closeSheet();
      map.setCenter({lat:s.pt.lat,lng:s.pt.lon}); map.setZoom(16); if(s.m){ info.setContent(popup(s)); info.open({map,anchor:s.m}); } }));
  }
  function pinSvg(s){ const t=TYPES[s.cat]||TYPES.booking;
    if(s.saved){ const svg='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="18" cy="22" r="15" fill="#fff" stroke="'+t.color+'" stroke-width="2.5"/><g transform="translate(9.5 13.5) scale(.71)" fill="none" stroke="'+t.color+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</g><circle cx="31" cy="9" r="8" fill="#E3B24C" stroke="#fff" stroke-width="1.5"/><path d="M31 4.2l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z" fill="#fff"/></svg>';
      return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg); }
    const ring=s.idea?'<circle cx="18" cy="18" r="15" fill="#fff" stroke="'+t.color+'" stroke-width="2.5" stroke-dasharray="4 3"/>':'<circle cx="18" cy="18" r="15.5" fill="'+t.color+'" stroke="#fff" stroke-width="2.5"/>';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">'+ring+'<g transform="translate(9.5 9.5) scale(.71)" fill="none" stroke="'+(s.idea?t.color:'#fff')+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</g></svg>';
    return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg); }
  function pinEl(s){ const t=TYPES[s.cat]||TYPES.booking; const el=document.createElement('div'); el.className='pin'+(s.saved?' saved':s.idea?' idea':'');
    el.innerHTML='<span style="--c:'+t.color+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+t.icon+'</svg></span>'; return el; }
  function popup(s){
    const gq=encodeURIComponent(s.name+(s.addr?', '+s.addr:(s.city?', '+s.city:'')));
    const href=s.url||'https://www.google.com/maps/search/?api=1&query='+gq;
    const div=document.createElement('div'); div.className='pop';
    div.innerHTML='<div class="pt">'+esc(s.name)+'</div><div class="ps">'+esc(s.sub)+'</div>'+(s.addr?'<div class="ps">'+esc(s.addr)+'</div>':'')+
      '<a class="pill gold" href="'+esc(href)+'" target="_blank" rel="noopener">Open in Google Maps</a>'+(s.cat!=='hotel'?getThere(s):'')+'<button class="pill" data-d>Details</button>';
    div.querySelector('[data-d]').onclick=()=>{ info.close(); s.open(); };
    return div;
  }
  function draw(fit){
    markers.forEach(m=>{ if(m.setMap)m.setMap(null); else m.map=null; }); markers=[];
    cats();
    spots.forEach(s=>{ s.m=null; });
    spots.filter(s=>s.pt&&fits(s)).forEach(s=>{
      const m=cloudStyle?new AdvancedMarkerElement({map,position:{lat:s.pt.lat,lng:s.pt.lon},content:pinEl(s),title:s.name,gmpClickable:true})
        :new Marker({map,position:{lat:s.pt.lat,lng:s.pt.lon},title:s.name,icon:s.saved?{url:pinSvg(s),scaledSize:new Size(40,40),anchor:new Point(18,22)}:{url:pinSvg(s),scaledSize:new Size(36,36),anchor:new Point(18,18)},optimized:false});
      m.addListener('click',()=>{ info.setContent(popup(s)); info.open({map,anchor:m}); });
      s.m=m; markers.push(m);
    });
    if(fit===false)return;
    const h=current&&cityHotel(spots,current);
    // filtering in a city: fit the hotel plus the matches
    if(h&&catF){ const ms=spots.filter(s=>s.pt&&s.city===current&&s.cat===catF);
      if(ms.length){ const b=new LatLngBounds(); [h,...ms].forEach(s=>b.extend({lat:s.pt.lat,lng:s.pt.lon})); map.fitBounds(b,70); return; } }
    if(h){ map.setCenter({lat:h.pt.lat,lng:h.pt.lon}); map.setZoom(14); return; }
    const shown=spots.filter(s=>s.pt&&fits(s)&&(!current||s.city===current));
    if(shown.length>1){ const b=new LatLngBounds(); shown.forEach(s=>b.extend({lat:s.pt.lat,lng:s.pt.lon})); map.fitBounds(b,60); }
    else if(shown.length===1){ map.setCenter({lat:shown[0].pt.lat,lng:shown[0].pt.lon}); map.setZoom(15); }
    else if(current&&centres[current]){ map.setCenter({lat:centres[current].lat,lng:centres[current].lon}); map.setZoom(13); }
    else if(Object.keys(centres).length>1){ const b=new LatLngBounds(); Object.values(centres).forEach(g=>b.extend({lat:g.lat,lng:g.lon})); map.fitBounds(b,60); }
  }
  wrap.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ wrap.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b)); current=b.dataset.c; info.close(); draw(); });
  draw();
  const need=spots.filter(s=>!s.pt); let done=0;
  if(need.length)status('<span class="spin"></span>Finding '+need.length+' place'+(need.length===1?'':'s')+'…');
  async function locate(s){
    let g=null;
    if(s.addr)g=await gfind(s.name+', '+s.addr,null,Place);
    if(!g){
      const cs=Object.keys(centres);
      const hits=await Promise.all(cs.map(c=>gfind(s.q,centres[c],Place).then(h=>h?{h,d:kmBetween(h,centres[c]),c}:null)));
      const ok=hits.filter(x=>x&&x.d<40).sort((x,y)=>(x.c===current?-1:0)-(y.c===current?-1:0)||x.d-y.d);
      if(ok.length)g=ok[0].h; else if(!cs.length)g=await gfind(s.q,null,Place);
    }
    if(run!==mapRun)return;
    if(g){ s.pt={lat:g.lat,lon:g.lon}; s.url=g.url; if(!s.addr&&g.addr)s.addr=g.addr; s.city=cityOfPoint(s.pt);
      if(s.ref){ s.ref.geo={lat:g.lat,lon:g.lon,q:s.q,url:g.url||'',g:1}; changed=true; } }
    else missing++;
    done++; status('<span class="spin"></span>Finding places… '+done+' of '+need.length);
    draw(false);
  }
  const queue=need.slice();
  try{
    await Promise.all(Array.from({length:Math.min(6,queue.length)},async()=>{ while(queue.length&&run===mapRun){ const s=queue.shift(); try{ await locate(s); }catch(e){ missing++; } } }));
    if(run!==mapRun)return;
    if(need.length)draw();
    if(changed)persist();
  }finally{
    if(run===mapRun){
      status(gmapsFailed?esc(gmapsFailed):missing?missing+' couldn’t be found. Add an address to place them.':'');
      if(!gmapsFailed&&missing)setTimeout(()=>{ if(run===mapRun)status(''); },6000);
    }
  }
}
/* ---- saved places (Google) ---- */
const PLACE_FIELDS=['id','displayName','formattedAddress','location','googleMapsURI','types','primaryType'];
function catFromTypes(ts){ ts=' '+(ts||[]).filter(Boolean).join(' ')+' ';
  if(/[\s_](bar|pub|brewpub|brewery|night_club)\s/.test(ts))return 'pub';
  if(/\s(cafe|coffee_shop|bakery|tea_house|cafeteria)\s/.test(ts))return 'coffee';
  if(/restaurant|food|meal_|diner|bistro|steak_house|pizza/.test(ts))return 'restaurant';
  if(/store|shop\b|shopping|market|boutique/.test(ts))return 'shopping';
  if(/spa|sauna|massage|wellness/.test(ts))return 'spa';
  if(/theater|theatre|stadium|concert|movie|arena|event_venue|opera/.test(ts))return 'event';
  if(/museum|gallery|tourist_attraction|church|cathedral|monument|landmark|park|castle|palace|historical|zoo|aquarium|bridge|garden/.test(ts))return 'museum';
  return 'activity'; }
function placeFromG(p){ const loc=p.location;
  return {pid:p.id,name:(p.displayName&&p.displayName.text)||p.displayName||'Place',addr:p.formattedAddress||'',url:p.googleMapsURI||'',lat:loc?+loc.lat().toFixed(5):null,lon:loc?+loc.lng().toFixed(5):null,cat:catFromTypes([p.primaryType,...(p.types||[])])}; }
function savedFor(pid){ return pid&&((D.wishlist||[]).find(w=>w.place&&w.place.pid===pid)||(D.bookings||[]).find(b=>b.place&&b.place.pid===pid)); }
function shortAddr(a){ const p=(a||'').split(',').map(x=>x.trim()).filter(Boolean); return p.length>2?p.slice(-2,-1)[0].replace(/\b[A-Z]{1,2}\d[\dA-Z]?\s*\d[A-Z]{2}\b|\d{4,5}/g,'').trim():(p[0]||''); }
function savePlace(pl){
  const had=savedFor(pl.pid); if(had){ toast('Already saved'); return had; }
  const w={id:uid(),text:pl.name,cat:pl.cat,note:'',by:meStamp(),place:{pid:pl.pid,addr:pl.addr,url:pl.url}};
  if(pl.lat!=null)w.geo={lat:pl.lat,lon:pl.lon,q:pl.name,url:pl.url,g:1};
  D.wishlist=D.wishlist||[]; D.wishlist.push(w); commit(); toast('Saved '+pl.name+' to Ideas'); return w;
}
// the pop-up for a place you tapped or found
function placePop(pl,after){
  const div=document.createElement('div'); div.className='pop';
  const had=savedFor(pl.pid);
  div.innerHTML='<div class="pt">'+esc(pl.name)+'</div><div class="ps">'+esc((TYPES[pl.cat]||TYPES.activity).label)+'</div>'+(pl.addr?'<div class="ps">'+esc(pl.addr)+'</div>':'')+
    (had?'<div class="ps"><b>★ Saved in Ideas</b></div>':'<button class="pill gold" data-save>★ Save to Ideas</button>')+
    (pl.url?'<a class="pill" href="'+esc(pl.url)+'" target="_blank" rel="noopener">Open in Google Maps</a>':'');
  const b=div.querySelector('[data-save]'); if(b)b.onclick=()=>{ const w=savePlace(pl); after&&after(w); };
  return div;
}
function isMapsLink(t){ return /https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.|maps\.)?google\.[a-z.]+\/maps)/i.test(t); }
// a Google Maps link or shared text → what to search for
function parseMapsText(t){
  const u=(t.match(/https?:\/\/\S+/)||[])[0]||''; let q=t.replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim(), at=null;
  if(u){ try{ const x=new URL(u);
    const m=x.pathname.match(/\/place\/([^/]+)/); if(m&&!q)q=decodeURIComponent(m[1].replace(/\+/g,' '));
    const qq=x.searchParams.get('q')||x.searchParams.get('query'); if(qq&&!q)q=qq;
    const ll=(x.pathname+x.search).match(/@(-?\d+\.\d+),(-?\d+\.\d+)/); if(ll)at={lat:+ll[1],lon:+ll[2]};
  }catch(e){} }
  return {q,at,url:u};
}
async function openPlaceFinder(text){
  if(!D)return;
  if(!mapsKeyAny()){ toast('Add your Google Maps key first'); return openMapsKeySetup(); }
  const places=tripPlaces(D); let near=places[0]||'';
  const h='<div class="sh"><h2>Save a place</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<form class="inline-add" id="pfF"><input type="search" id="pfIn" placeholder="Name, or paste a Google Maps link" autocomplete="off" enterkeyhint="search" value="'+esc(text||'')+'"><button class="pill dark" style="height:46px">Find</button></form>'+
    (places.length?'<div class="chips" id="pfC">'+places.map(p=>'<button type="button" aria-pressed="'+(p===near)+'" data-c="'+esc(p)+'">'+esc(p)+'</button>').join('')+'</div>':'')+
    '<div id="pfR"><div class="note">Search for a shop, pub, restaurant or sight, or paste a link from Google Maps. You can also tap any place on the map to save it.</div></div>';
  openSheet(h,s=>{
    const res=s.querySelector('#pfR');
    const go=async()=>{
      const raw=s.querySelector('#pfIn').value.trim(); if(!raw)return;
      const {q,at,url}=parseMapsText(raw);
      if(!q){ res.innerHTML='<div class="note">That short link doesn’t include the place’s name. In Google Maps, tap <b>Share</b> and choose <b>Copy</b> or <b>Messages</b> so the name comes with it, or just type the name here.</div>'; return; }
      res.innerHTML='<div class="note"><span class="spin"></span>Searching…</div>';
      let found=[];
      try{
        await loadGoogleMaps(mapsKeyAny());
        const {Place}=await google.maps.importLibrary('places');
        const c=at||(near&&D.placeGeo&&D.placeGeo[near]);
        const req={textQuery:q+(!c&&near&&!url?', '+near:''),fields:PLACE_FIELDS,maxResultCount:url?3:6};
        if(c)req.locationBias={center:{lat:c.lat,lng:c.lon},radius:url?2000:20000};
        const {places:ps}=await Promise.race([Place.searchByText(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('Google didn’t answer. Try again.')),8000))]);
        found=(ps||[]).map(placeFromG);
      }catch(e){ res.innerHTML='<div class="note">'+esc(e.message||'Search failed')+'</div>'; return; }
      if(!found.length){ res.innerHTML='<div class="note">Nothing found. Try adding the area or street.</div>'; return; }
      res.innerHTML=found.map((pl,i)=>{ const had=savedFor(pl.pid);
        return '<div class="row">'+icon(pl.cat)+'<div class="rmid"><div class="rt">'+esc(pl.name)+'</div><div class="rs">'+esc([(TYPES[pl.cat]||TYPES.activity).label,pl.addr].filter(Boolean).join(' · '))+'</div></div>'+(had?'<span class="tag">Saved</span>':'<button class="pill gold" data-i="'+i+'">Save</button>')+'</div>'; }).join('');
      res.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ savePlace(found[+b.dataset.i]); b.outerHTML='<span class="tag">Saved</span>'; });
    };
    s.querySelector('#pfF').onsubmit=e=>{ e.preventDefault(); s.querySelector('#pfIn').blur(); go(); };
    s.querySelectorAll('#pfC [data-c]').forEach(b=>b.onclick=()=>{ near=b.dataset.c; s.querySelectorAll('#pfC [data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b)); if(s.querySelector('#pfIn').value.trim())go(); });
    if(text)go(); else setTimeout(()=>{ const i=s.querySelector('#pfIn'); i&&i.focus(); },50);
  });
}
function openMapsKeySetup(){
  const h='<div class="sh"><h2>Google Maps key</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="note">Turns on Google’s map and place search. Set it up once on a computer:</div>'+
    '<ol class="note" style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px">'+
    '<li>Go to <b>console.cloud.google.com</b>, create a project called <b>Ace Travel</b>, and add a billing account when asked (your use stays inside Google’s free monthly allowance).</li>'+
    '<li>In <b>APIs &amp; Services → Library</b>, turn on <b>Maps JavaScript API</b> and <b>Places API (New)</b>.</li>'+
    '<li>In <b>APIs &amp; Services → Credentials</b>, click <b>Create credentials → API key</b>.</li>'+
    '<li>Edit the key. Under <b>Application restrictions</b> choose <b>Websites</b> and add <b>https://ashroll-jpg.github.io/*</b>. Under <b>API restrictions</b> choose <b>Restrict key</b> and tick the two APIs above. Save.</li>'+
    '<li>Copy the key and paste it here.</li></ol>'+
    '<label class="f">Key<input type="text" id="mkIn" value="'+esc(mapsKeyAny())+'" placeholder="AIza…" autocapitalize="off" autocomplete="off" spellcheck="false"></label>'+
    '<div class="note">The map uses the Ace Travel look automatically. Only fill in a Map ID if you’ve made your own style in Google Cloud.</div>'+
    '<label class="f">Map ID<input type="text" id="mkM" value="'+esc(mapsMapId())+'" placeholder="Optional" autocapitalize="off" autocomplete="off" spellcheck="false"></label>'+
    '<button class="btn" id="mkS">Save</button>'+
    '<div class="note">It’s saved on this phone and on your trips, so your wife’s phone gets it too. Because it only works on this app’s web address, it’s safe to share that way.</div>';
  openSheet(h,s=>{
    s.querySelector('#mkS').onclick=()=>{
      const k=s.querySelector('#mkIn').value.trim(), mid=s.querySelector('#mkM').value.trim();
      if(mid&&!/^[A-Za-z0-9_-]{6,}$/.test(mid)){ toast('That doesn’t look like a Map ID'); return; }
      try{ if(mid)localStorage.setItem('ace2_gmaps_mapid',mid); else localStorage.removeItem('ace2_gmaps_mapid'); }catch(e){}
      STORE.trips.forEach(t=>{ if(mid)t.mapsMapId=mid; else delete t.mapsMapId; });
      if(k&&!/^AIza[\w-]{20,}$/.test(k)){ toast('That doesn’t look like a Google key (it starts with AIza)'); return; }
      try{ if(k)localStorage.setItem('ace2_gmaps_key',k); else localStorage.removeItem('ace2_gmaps_key'); }catch(e){}
      STORE.trips.forEach(t=>{ if(k)t.mapsKey=k; else delete t.mapsKey; });
      gmapsFailed=''; closeSheet(); persist(); toast(k?'Google Maps is on':'Key removed');
    };
  });
}

function openGmapsList(edit){
  const T=D; if(!T)return;
  if(T.gmapsList&&!edit){ window.open(T.gmapsList,'_blank','noopener'); return; }
  const h='<div class="sh"><h2>Your Google Maps list</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="note">Keep one shared list in Google Maps for this trip, and open it from here.</div>'+
    '<ol class="note" style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px">'+
    '<li>In the Google Maps app, tap <b>You</b> (or <b>Saved</b>), then <b>New list</b>. Name it, e.g. “'+esc(T.name||'Europe Trip')+'”.</li>'+
    '<li>Open the list, tap <b>Share</b>, turn on <b>Let others edit</b> if you want both of you adding to it, and <b>Copy link</b>.</li>'+
    '<li>Paste the link below. It’s saved on the trip, so it works on your wife’s phone too.</li></ol>'+
    '<label class="f">List link<input type="url" id="glU" value="'+esc(T.gmapsList||'')+'" placeholder="https://maps.app.goo.gl/…" autocapitalize="off"></label>'+
    '<button class="btn" id="glS">Save</button>'+(T.gmapsList?'<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="'+esc(T.gmapsList)+'" target="_blank" rel="noopener">Open the list</a>':'')+
    '<div class="note">To add a spot: tap its pin on the map, <b>Open in Google Maps</b>, then <b>Save</b> and pick this list.</div>';
  openSheet(h,s=>{
    s.querySelector('#glS').onclick=()=>{
      const u=s.querySelector('#glU').value.trim();
      if(u&&!/^https:\/\/([a-z0-9-]+\.)*(goo\.gl|google\.[a-z.]+)\//i.test(u)){ toast('That should be a Google Maps link'); return; }
      T.gmapsList=u||undefined; if(!u)delete T.gmapsList; closeSheet(); persist(); toast(u?'List linked for both of you':'List removed');
    };
  });
}
let mapWatch=null;
function closeMap(){ mapRun++; if(mapWatch!=null){ try{ navigator.geolocation.clearWatch(mapWatch); }catch(e){} mapWatch=null; } const w=$('#mapWrap'); if(w)w.remove(); if(mapObj){ if(mapObj.remove)mapObj.remove(); mapObj=null; } if(!sheetEl)document.body.style.overflow=''; }
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!sheetEl)closeMap(); });

/* ---------------- Ask ---------------- */
const askHist={};
let askBusy=false;
function openAsk(){
  if(!D)return;
  const s=openSheet('<div class="sh"><h2>Ask about '+esc(D.name||'this trip')+'</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div><div class="ask-log" id="askLog"></div><form class="inline-add" id="askF"><input type="text" id="askIn" placeholder="What’s our plan tomorrow?" autocomplete="off" enterkeyhint="send"><button class="pill dark" style="height:46px">Ask</button></form>');
  drawAsk(s);
  s.querySelector('#askF').onsubmit=e=>{ e.preventDefault(); sendAsk(s); };
}
function askHTML(t){ return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(https?:\/\/[^\s<)]+)/g,'<a href="$1" target="_blank" rel="noopener">link</a>').replace(/\n/g,'<br>'); }
function drawAsk(s){
  const log=s.querySelector('#askLog'), h=askHist[D.id]||[];
  const shown=h.filter(m=>m.role==='user'&&typeof m.content==='string'||m.role==='assistant'&&m.shown);
  log.innerHTML=shown.length?'':'<div class="msg ai">Ask anything about this trip: plans, timing, what’s nearby. I can see everything saved here.'+(getKey()?'':' <b>Add your Claude key on the You page first.</b>')+'</div>'+
    ['What’s our plan tomorrow?','When should we leave for the airport?','Good dinner near our hotel?'].map(q=>'<button class="pill" style="align-self:flex-start" data-q="'+esc(q)+'">'+esc(q)+'</button>').join('');
  shown.forEach(m=>{ const d=document.createElement('div'); d.className='msg '+(m.role==='user'?'me':'ai'); d.innerHTML=m.role==='user'?esc(m.content):askHTML(m.shown); log.appendChild(d); });
  if(askBusy){ const d=document.createElement('div'); d.className='msg ai wait'; d.innerHTML='<span class="spin"></span>Looking into it…'; log.appendChild(d); }
  log.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ s.querySelector('#askIn').value=b.dataset.q; sendAsk(s); });
  s.scrollTop=s.scrollHeight;
}
async function sendAsk(s){
  const inp=s.querySelector('#askIn'), q=inp.value.trim(); if(!q||askBusy)return;
  if(!needKey())return;
  const T=D, h=askHist[T.id]=askHist[T.id]||[];
  h.push({role:'user',content:q}); inp.value=''; askBusy=true; drawAsk(s);
  try{
    const trip=JSON.parse(JSON.stringify(T,(k,v)=>(k==='docs'||k.charAt(0)==='_'||k==='email')?undefined:v));
    const res=await claude({max_tokens:8000,output_config:{effort:'low'},
      system:[{type:'text',text:'You are the travel assistant inside Ace Travel, a trip-planning app for a couple. Answer from the saved trip data below, and search the web when a question needs outside information (restaurants, opening hours, transit, events). Be brief and practical; this is read on a phone. Plain text with short lines; **bold** is fine, no tables or headings. Times in the trip are local to where each thing happens. If something isn’t in the trip data, say so rather than guessing.'},
              {type:'text',text:'Right now it is '+new Date().toLocaleString()+' on this phone.\n\nThe trip (JSON):\n'+JSON.stringify(trip),cache_control:{type:'ephemeral'}}],
      tools:[{type:'web_search_20260209',name:'web_search',max_uses:4}],messages:h.map(m=>({role:m.role,content:m.content}))});
    const text=(res.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('').trim();
    h.push({role:'assistant',content:res.content,shown:text||'(no answer)'});
  }catch(e){ h.pop(); toast(e.message||String(e)); inp.value=q; }
  finally{ askBusy=false; if(sheetEl&&sheetEl.contains(s))drawAsk(s); }
}

/* ---------------- You ---------------- */
function keyFieldHTML(){ return '<label class="f">Claude API key<input type="password" id="kIn" value="'+esc(getKey())+'" placeholder="sk-ant-…" autocomplete="off"></label><div class="note">Used for reading bookings, ideas and Ask. Stored only on this phone and sent only to Anthropic.</div>'; }
function bindKeyField(s){ const k=s.querySelector('#kIn'); if(k)k.onchange=()=>{ try{ localStorage.setItem('trip_api_key',k.value.trim()); }catch(e){} toast(k.value.trim()?'Key saved':'Key removed'); }; }
function openYou(){
  const me=getMe();
  let acct;
  if(!fbReady)acct='<div class="note"><span class="spin"></span>Connecting…</div>';
  else if(!fbAuth)acct='<div class="note err">Couldn’t load the sign-in service. Check your connection.</div><button class="btn ghost" id="aRetry">Try again</button>';
  else if(!fbUser)acct='<div class="note">Use the same email and password as the classic app.</div><label class="f">Email<input type="email" id="aE" autocomplete="email" autocapitalize="off"></label><label class="f">Password<input type="password" id="aP" autocomplete="current-password"></label>'+
    '<div class="btns"><button class="btn" id="aIn">Sign in</button><button class="btn ghost" id="aNew">Create account</button></div>'+(isStandalone()?'':'<button class="btn ghost" id="aG">Sign in with Google</button>')+'<button class="pill" id="aR" style="align-self:flex-start">Forgot password?</button><div class="note" id="aM"></div>';
  else if(!fbUser.emailVerified)acct='<div class="note">Confirm your email: we sent a link to <b>'+esc(fbUser.email)+'</b>.</div><div class="btns"><button class="btn" id="aV">I’ve confirmed it</button><button class="btn ghost" id="aOut">Sign out</button></div><div class="note" id="aM"></div>';
  else acct='<div class="kv"><div><span class="k">Signed in</span><span class="v">'+esc(fbUser.email)+'</span></div><div><span class="k">Sync</span><span class="v">'+esc(fbStatus==='error'?'Couldn’t sync: '+fbErr:fbStatus==='ok'?'Up to date':navigator.onLine?'Syncing…':'Offline')+'</span></div></div><button class="btn ghost" id="aOut">Sign out</button>';
  const h='<div class="sh"><h2>You</h2><button class="x" onclick="closeSheet()" aria-label="Close">×</button></div>'+
    '<div class="label">Account</div>'+acct+
    '<div class="label">Your name</div><label class="f">Shown on things you add<input type="text" id="mN" value="'+esc(me.name)+'" placeholder="e.g. Andrew Shroll"></label>'+
    '<div class="label">Claude</div>'+keyFieldHTML()+
    '<div class="label">Map</div><button class="opt" id="yM"><span class="oi">'+IC.map+'</span><span><div class="ot">'+(mapsKeyAny()?'Google Maps is on':'Turn on Google Maps')+'</div><div class="os">'+(mapsKeyAny()?'Change or remove the key':'A better map and place search')+'</div></span></button>'+
    '<div class="label">Gmail</div><button class="opt" id="yG"><span class="oi">'+IC.mail+'</span><span><div class="ot">'+(inboxUrl()?'Gmail is connected':'Connect Gmail')+'</div><div class="os">'+(inboxUrl()?'Change or remove the link':'Bookings from your email show up in the app')+'</div></span></button>'+
    '<a class="btn ghost" style="display:grid;place-items:center;text-decoration:none" href="../">Open the classic app</a>'+
    '<div class="build">'+esc(BUILD)+'</div>';
  openSheet(h,s=>{
    bindKeyField(s);
    s.querySelector('#mN').onchange=e=>{ ls.set(ME_KEY,Object.assign(getMe(),{name:e.target.value.trim()})); toast('Saved'); };
    s.querySelector('#yG').onclick=openInboxSetup;
    s.querySelector('#yM').onclick=openMapsKeySetup;
    const msg=t=>{ const m=s.querySelector('#aM'); if(m)m.textContent=t; if(t)toast(t); };
    const pw=s.querySelector('#aP'); if(pw){ pw.setAttribute('enterkeyhint','go'); pw.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); const b=s.querySelector('#aIn'); if(b&&!b.disabled)b.click(); } }; }
    const on=(id,fn)=>{ const b=s.querySelector('#'+id); if(b)b.onclick=fn; };
    // every account button says what it's doing, and the page updates when it's done
    const act=(id,busyText,fn)=>on(id,async()=>{
      const btn=s.querySelector('#'+id), label=btn.innerHTML;
      if(!fbAuth){ msg('Connecting to the sign-in service… try again in a moment.'); initCloud(); return; }
      s.querySelectorAll('button').forEach(b=>b.disabled=true); btn.innerHTML='<span class="spin"></span>'+busyText; msg('');
      try{ await fn(); if(youOpen())openYou(); }
      catch(e){ msg(authError(e)); }
      finally{ if(btn.isConnected){ btn.innerHTML=label; s.querySelectorAll('button').forEach(b=>b.disabled=false); } }
    });
    const creds=()=>{ const e=s.querySelector('#aE').value.trim(), p=s.querySelector('#aP').value;
      if(!e||!p)throw {message:'Enter your email and password first.'}; return [e,p]; };
    act('aIn','Signing in…',async()=>{ const [e,p]=creds(); await fbAuth.signInWithEmailAndPassword(e,p); fbUser=fbAuth.currentUser; toast('Signed in'); });
    act('aNew','Creating…',async()=>{ const [e,p]=creds(); const c=await fbAuth.createUserWithEmailAndPassword(e,p); fbUser=c.user; await c.user.sendEmailVerification(); toast('Check your email for a link'); });
    act('aG','Opening Google…',async()=>{ await fbAuth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); fbUser=fbAuth.currentUser; toast('Signed in'); });
    on('aRetry',()=>{ fbReady=false; fbStatus=''; openYou(); initCloud(); });
    on('aR',async()=>{ const e=s.querySelector('#aE').value.trim(); if(!e)return msg('Type your email first.'); try{ await fbAuth.sendPasswordResetEmail(e); msg('Check your email for a reset link.'); }catch(err){ msg(authError(err)); } });
    on('aV',async()=>{ try{ await fbUser.reload(); fbUser=fbAuth.currentUser; await fbUser.getIdToken(true); if(fbUser.emailVerified){ startCloud(); openYou(); } else msg('Not confirmed yet. Tap the link in the email (check spam).'); }catch(e){ msg(authError(e)); } });
    on('aOut',async()=>{ if(!confirm('Sign out? Trips stay on this phone.'))return; stopCloud(); fbBase={}; ls.set(BASE_KEY,{}); await fbAuth.signOut(); openYou(); });
  });
}
const youOpen=()=>!!(sheetEl&&sheetEl.querySelector('#mN'));
const authError=e=>(e&&!e.code&&e.message&&!/firebase/i.test(e.message))?e.message:({'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong email or password.','auth/invalid-login-credentials':'Wrong email or password.','auth/user-not-found':'No account with that email yet.','auth/too-many-requests':'Too many tries. Wait a minute.','auth/network-request-failed':'Couldn’t reach the sign-in service.','auth/email-already-in-use':'There’s already an account with that email. Sign in instead.','auth/weak-password':'Use at least 6 characters.','auth/invalid-email':'That email doesn’t look right.'}[e&&e.code]||('Couldn’t do that ('+((e&&(e.code||e.message))||'error')+')'));

/* ---------------- Firebase sync (same documents and merge as the classic app) ---------------- */
const FB_CFG={apiKey:'AIzaSyCUVxOUnq4P3nYbW2FctcOY4vtarAhklxo',authDomain:'ace-travel-35504.firebaseapp.com',projectId:'ace-travel-35504',
  storageBucket:'ace-travel-35504.firebasestorage.app',messagingSenderId:'540437165046',appId:'1:540437165046:web:aa3f75d01bd7658033cdd7'};
const FB_VER='10.12.2';
let fbAuth=null, fbDb=null, fbUser=null, fbUnsub=null, fbRemote={}, fbReady=false, fbStatus='', fbErr='';
let fbBusy=false, fbAgain=false, fbTimer=0;
let fbBase=ls.get(BASE_KEY,{})||{};
const myEmail=()=>((fbUser&&fbUser.email)||'').toLowerCase();
const cloudOn=()=>!!(fbDb&&fbUser&&fbUser.emailVerified);
function loadScript(src){ return new Promise((res,rej)=>{ const el=document.createElement('script'); el.src=src; el.onload=res; el.onerror=()=>rej(new Error('Couldn’t load '+src)); document.head.appendChild(el); }); }
let fbLoading=null;
function initCloud(){ if(fbAuth)return Promise.resolve(); return fbLoading||(fbLoading=initCloud2().finally(()=>{ fbLoading=null; })); }
async function initCloud2(){
  if(fbAuth)return;
  try{
    const b='https://www.gstatic.com/firebasejs/'+FB_VER+'/';
    if(!window.firebase)await loadScript(b+'firebase-app-compat.js');
    if(!firebase.auth)await loadScript(b+'firebase-auth-compat.js');
    if(!firebase.firestore)await loadScript(b+'firebase-firestore-compat.js');
    if(!firebase.apps.length)firebase.initializeApp(FB_CFG);
    fbAuth=firebase.auth(); fbDb=firebase.firestore();
    fbAuth.onAuthStateChanged(u=>{ fbUser=u; fbReady=true; if(cloudOn())startCloud(); else stopCloud(); if(!sheetEl)render(); else if(youOpen())openYou(); });
  }catch(e){ fbStatus='nosdk'; fbReady=true; fbAuth=null; if(youOpen())openYou(); }
}
window.addEventListener('online',()=>{ if(!fbAuth)initCloud(); else scheduleCloud(300); refreshInbox(); });
const syncTrip=t=>JSON.parse(JSON.stringify(t,(k,v)=>(k==='docs'||k.charAt(0)==='_')?undefined:v));
const isIdList=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x==='object'&&x.id!=null);
function pick3(l,r,b){ if(SJ(l)===SJ(r))return {v:l}; if(SJ(l)===SJ(b))return {v:r}; if(SJ(r)===SJ(b))return {v:l}; return null; }
function mergeList(L,R,B,ctx){
  const by=a=>{ const m={}; (a||[]).forEach(x=>{ if(x&&x.id!=null)m[x.id]=x; }); return m; };
  const l=by(L), r=by(R), b=by(B), out=[], seen=new Set();
  const one=id=>{ const m=pick3(l[id],r[id],b[id]); if(m)return m.v; ctx.conflicts++; return l[id]!==undefined?l[id]:r[id]; };
  (L||[]).forEach(x=>{ if(!x||x.id==null)return; seen.add(x.id); const v=one(x.id); if(v!=null)out.push(v); });
  (R||[]).forEach(x=>{ if(!x||x.id==null||seen.has(x.id))return; const v=one(x.id); if(v!=null)out.push(v); });
  return out;
}
function mergeTrip(L,R,B,ctx){
  const M={};
  new Set([...Object.keys(L),...Object.keys(R)]).forEach(k=>{
    if(isIdList(L[k])||isIdList(R[k])||isIdList(B[k])){ M[k]=mergeList(L[k],R[k],B[k],ctx); return; }
    const m=pick3(L[k],R[k],B[k]);
    if(m){ if(m.v!==undefined)M[k]=sclone(m.v); } else { ctx.conflicts++; M[k]=sclone(L[k]!==undefined?L[k]:R[k]); }
  });
  return M;
}
function withLocal(t){
  const n=sclone(t); n.docs=[];
  ['days','lodging','bookings','wishlist','packing','phrases','numbers','addresses','budget'].forEach(k=>{ if(!Array.isArray(n[k]))n[k]=[]; });
  return n;
}
function cloudReplace(trips){
  const openId=D&&D.id;
  STORE.trips=trips.map(withLocal);
  D=openId?STORE.trips.find(t=>t.id===openId)||null:null;
  ls.set(STORE_KEY,STORE);
  if(!sheetEl)render();
}
function startCloud(){
  if(fbUnsub||!cloudOn())return;
  fbStatus='syncing';
  fbUnsub=fbDb.collection('trips').where('memberEmails','array-contains',myEmail()).onSnapshot(gotTrips,err=>{ fbStatus='error'; fbErr=err.message||String(err); });
}
function gotTrips(snap){
  const r={}; snap.forEach(d=>{ const x=d.data(); try{ r[d.id]={trip:JSON.parse(x.json),memberEmails:x.memberEmails||[],owner:x.owner}; }catch(e){} });
  fbRemote=r; fbStatus='ok'; applyRemote(); scheduleCloud(300);
}
function stopCloud(){ if(fbUnsub){ fbUnsub(); fbUnsub=null; } fbRemote={}; }
function applyRemote(){
  if(!cloudOn())return;
  let changed=false; const next=[], local=new Set(), ctx={conflicts:0};
  STORE.trips.forEach(t=>{
    local.add(t.id); const R=fbRemote[t.id], B=fbBase[t.id];
    if(!R){ if(B){ changed=true; return; } next.push(t); return; }
    const L=syncTrip(t);
    if(SJ(L)!==SJ(R.trip)){ const M=mergeTrip(L,R.trip,B||{},ctx); if(SJ(M)!==SJ(L)){ changed=true; next.push(M); } else next.push(t); }
    else next.push(t);
    fbBase[t.id]=R.trip;
  });
  Object.keys(fbRemote).forEach(id=>{ if(local.has(id)||fbBase[id])return; next.push(fbRemote[id].trip); fbBase[id]=fbRemote[id].trip; changed=true; });
  ls.set(BASE_KEY,fbBase);
  if(changed)cloudReplace(next);
}
function scheduleCloud(ms){ if(!cloudOn())return; clearTimeout(fbTimer); fbTimer=setTimeout(cloudPush,ms==null?1200:ms); }
async function cloudPush(){
  if(!cloudOn())return;
  if(fbBusy){ fbAgain=true; return; }
  if(!navigator.onLine){ fbStatus='offline'; return; }
  fbBusy=true;
  try{
    const me=myEmail(), uidv=fbUser.uid, col=fbDb.collection('trips');
    for(const t of STORE.trips.slice()){
      const L=syncTrip(t), R=fbRemote[t.id], B=fbBase[t.id];
      if(!R&&!B){ await col.doc(t.id).set({json:JSON.stringify(L),memberEmails:[me],owner:uidv,updatedBy:me,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),v:1}); fbBase[t.id]=L; continue; }
      if(!R||(B&&SJ(L)===SJ(B)))continue;
      let merged=null;
      await fbDb.runTransaction(async tx=>{
        const ref=col.doc(t.id), snap=await tx.get(ref); merged=null; if(!snap.exists)return;
        const cur=JSON.parse(snap.data().json); merged=mergeTrip(L,cur,B||{},{conflicts:0});
        if(SJ(merged)!==SJ(cur))tx.update(ref,{json:JSON.stringify(merged),updatedBy:me,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
      });
      if(merged){ fbBase[t.id]=merged; if(SJ(merged)!==SJ(L))cloudReplace(STORE.trips.map(x=>x.id===t.id?merged:x)); }
    }
    for(const id of Object.keys(fbBase)){
      if(STORE.trips.some(t=>t.id===id))continue;
      const R=fbRemote[id];
      if(R){ if(R.owner===uidv)await col.doc(id).delete(); else await col.doc(id).update({memberEmails:firebase.firestore.FieldValue.arrayRemove(me)}); }
      delete fbBase[id];
    }
    ls.set(BASE_KEY,fbBase); fbStatus='ok';
  }catch(e){ fbStatus='error'; fbErr=e.message||String(e); scheduleCloud(15000); }
  finally{ fbBusy=false; if(fbAgain){ fbAgain=false; scheduleCloud(300); } }
}

/* ---------------- start ---------------- */
(function start(){
  const open=ls.get('ace2_open',null);
  if(open&&STORE.trips.some(t=>t.id===open))openTrip(open); else render();
  initCloud(); refreshInbox();
  // keep "Next up" honest as time passes, and pick up new emails
  setInterval(()=>{ if(D&&VIEW==='next'&&!sheetEl)render(); },60000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ if(!sheetEl)render(); refreshInbox(); checkUpdate(); } });
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{});
})();
// a new version: reload when nothing is open
let lastTag=null;
async function checkUpdate(){
  try{ const r=await fetch('index.html',{method:'HEAD',cache:'no-store'}); const tag=r.headers.get('etag')||r.headers.get('last-modified');
    if(lastTag&&tag&&tag!==lastTag&&!sheetEl)location.reload(); lastTag=tag||lastTag; }catch(e){}
}
checkUpdate();

/* ---- pull down to refresh: fresh trips from the cloud, and a new app version if there is one ---- */
async function refreshNow(){
  const t0=Date.now();
  try{
    if(cloudOn()){
      gotTrips(await fbDb.collection('trips').where('memberEmails','array-contains',myEmail()).get({source:'server'}));
      if(!fbUnsub)startCloud();
    }
    await checkUpdate();
    if(!sheetEl)render();
    toast('Up to date');
  }catch(e){ toast('Couldn’t refresh. Check your connection.'); }
  const wait=700-(Date.now()-t0); if(wait>0)await new Promise(r=>setTimeout(r,wait));
}
(function(){
  const ind=document.createElement('div'); ind.className='ptr'; ind.innerHTML='<span class="spin"></span>'; document.body.appendChild(ind);
  let y0=null, busy=false;
  const top0=()=>(document.scrollingElement||document.documentElement).scrollTop<=0;
  const can=()=>!busy&&!sheetEl&&!document.getElementById('mapWrap')&&top0();
  const place=(d,o)=>{ ind.style.transform='translate(-50%,'+d+'px)'; ind.style.opacity=o; };
  addEventListener('touchstart',e=>{ y0=can()&&e.touches.length===1?e.touches[0].clientY:null; },{passive:true});
  addEventListener('touchmove',e=>{ if(y0==null)return; const dy=e.touches[0].clientY-y0;
    if(dy<=0||!top0()){ place(0,0); ind.classList.remove('ready'); return; }
    const d=Math.min(96,dy*.5); place(d,Math.min(1,d/50)); ind.querySelector('.spin').style.transform='rotate('+(d*5)+'deg)'; ind.classList.toggle('ready',d>=64); },{passive:true});
  const end=()=>{ if(y0==null)return; y0=null; const go=ind.classList.contains('ready'); ind.classList.remove('ready');
    if(!go){ place(0,0); return; }
    busy=true; ind.classList.add('busy'); place(64,1);
    refreshNow().finally(()=>{ busy=false; ind.classList.remove('busy'); place(0,0); }); };
  addEventListener('touchend',end,{passive:true}); addEventListener('touchcancel',end,{passive:true});
})();
