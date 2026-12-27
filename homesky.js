/* The new top of the Home page (27 Dec 2026): how long until the jamaat, the masjid in the light of this hour, the times on glass.
   Same picture and same rules as the parents' app (Sky.kt + Home.kt). index.html: renderHome() calls hudSky.html(). */
(function(){
'use strict';
const MASJID="M0 150V130H34V52H36V40C34 40 34 40 34 40C34 32 41 26 41 16C41 26 48 32 48 40H46V52H48V130H70V112H88V104H90C82 90 96 78 107.4 65V56H108.6V65C120 78 134 90 126 104H128V112H152V98H156C140 72 168 52 199.2 22V12H200.8V22C232 52 260 72 244 98H248V112H272V104H274C266 90 280 78 291.4 65V56H292.6V65C304 78 318 90 310 104H312V112H330V130H352V52H354V40H352C352 32 359 26 359 16C359 26 366 32 366 40H364V52H366V130H400V150ZM30 84H52V89H30ZM30 55H52V59H30ZM348 84H370V89H348ZM348 55H370V59H348ZM195.6 1.2A5.6 5.6 0 1 0 204.4 1.2A5 5 0 1 1 195.6 1.2Z";
const LAMPS=[104,132,160,240,268,296];
// c = sky from top to horizon; numbers: sun x% y% on, moon, stars, clouds, lamps
const S={night:{c:['#050b1f','#0c1c3f','#17325e','#2c4f80'],g:'#04080f',w:'#ffcf70',l:'#5f8fd0',n:[55,115,0,1,1,0,1]},
 dawn:{c:['#0b1d4a','#27508f','#6f8fb8','#f0b98c'],g:'#0c1a33',w:'#ffd98a',l:'#f4a877',n:[55,115,0,1,.7,0,.95]},
 day:{c:['#1766a8','#3d92cf','#8cc6ea','#dff1fb'],g:'#1f5f56',w:'#cfeee4',l:'#fff6cf',n:[80,20,1,0,0,1,.55]},
 dusk:{c:['#33205e','#8a3a72','#e0703f','#ffc766'],g:'#2a1226',w:'#ffe0a0',l:'#ffcf6b',n:[64,84,1,0,0,0,.95]}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mc=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const mix=(a,b,t)=>({c:a.c.map((x,i)=>mc(x,b.c[i],t)),g:mc(a.g,b.g,t),w:mc(a.w,b.w,t),l:mc(a.l,b.l,t),n:a.n.map((x,i)=>x+(b.n[i]-x)*t)});
const min=t=>{const m=/(\d{1,2}):(\d{2})\s*([ap])/i.exec(t||'');return m?(m[1]%12+(/p/i.test(m[3])?12:0))*60+ +m[2]:null};
let P=[],ur=false;
// where the sun really is over the masjid (same sum as sunAt() in Sky.kt): x part of the way across, y part of the way down to the horizon
function sun(ms){const d=new Date(ms),R=Math.PI/180,day=Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5),b=2*Math.PI*(day-81)/365,q=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),dc=-23.44*R*Math.cos(2*Math.PI/365*(day+10)),la=32.1877*R;
 let h=(d.getUTCHours()*60+d.getUTCMinutes()+q)/4+74.1945-180;while(h>180)h-=360;while(h<-180)h+=360;const up=Math.asin(Math.sin(la)*Math.sin(dc)+Math.cos(la)*Math.cos(dc)*Math.cos(h*R)),half=Math.acos(-Math.tan(la)*Math.tan(dc))/R;
 return [.08+.84*Math.min(1,Math.max(0,(h+half)/(2*half))),Math.min(1.25,1-(up>0?.55:1.6)*Math.sin(up))]}
// the clock of the masjid, wherever the reader is
const clock=()=>{const d=new Date((window.HUD_NOW||Date.now())+5*36e5);return {s:d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds(),fri:d.getUTCDay()===5}};
function light(m){const at=(n,o)=>{const p=P.find(p=>p.name===n),v=p&&min(p.entry);return v==null?o:v};const f=at('Fajr',330),g=at('Maghrib',1080),i=at('Isha',g+85);
 const k=[[f-15,S.night],[f,S.dawn],[f+60,S.dawn],[f+105,S.day],[g-75,S.day],[g-45,S.dusk],[g+20,S.dusk],[Math.max(g+40,Math.min(i,g+75)),S.night]];
 if(m<=k[0][0])return S.night;for(let j=1;j<k.length;j++)if(m<k[j][0])return mix(k[j-1][1],k[j][1],(m-k[j-1][0])/(k[j][0]-k[j-1][0]));return S.night}
function next(){const c=clock(),jum=P.some(p=>p.name==='Jummah');const d=P.filter(p=>c.fri?!(jum&&p.name==='Dhuhr'):p.name!=='Jummah').map(p=>({p,t:p.jam||p.entry,m:min(p.jam||p.entry)})).filter(x=>x.m!=null).sort((a,b)=>a.m-b.m);
 if(!d.length)return null;const n=d.find(x=>x.m*60>c.s)||d[0];return {p:n.p,t:n.t,left:(n.m*60-c.s+86400)%86400}}
const UR={Fajr:'فجر',Dhuhr:'ظہر',Asr:'عصر',Maghrib:'مغرب',Isha:'عشاء',Jummah:'جمعہ'},nm=n=>ur?UR[n]||n:n==='Jummah'?"Jumu'ah":n;
const e=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),num=t=>e((t||'').replace(/[^0-9:]/g,''));
let R=77;const r=()=>(R=R*16807%2147483647)/2147483647,STARS=Array.from({length:60},()=>`<i style="left:${(r()*100).toFixed(1)}%;top:${(r()*62).toFixed(1)}%;opacity:${(.35+r()*.65).toFixed(2)};width:${(1+r()*2).toFixed(1)}px"></i>`).join('');
function html(prayers,o){P=prayers;ur=o.lang==='ur';const c=clock(),n=next(),j=P.find(p=>p.name==='Jummah');
 const row=P.filter(p=>p.name!=='Jummah').map(p=>c.fri&&j&&p.name==='Dhuhr'?j:p);
 return `<div class="hsky" id="hsky" dir="${ur?'rtl':'ltr'}"><div class="st">${STARS}</div><b class="gl"></b><b class="sun"></b><svg class="mo" viewBox="0 0 48 48"><mask id="hskm"><rect width="48" height="48" fill="#fff"/><circle cx="15" cy="18" r="22" fill="#000"/></mask><circle cx="24" cy="24" r="24" fill="#fbe9b7" mask="url(#hskm)"/></svg>${[[120,.16,56,1],[240,.78,63,.85],[80,.48,49,.6],[120,.92,70,.5]].map(c=>`<svg class="cl" viewBox="-64 -34 128 54" style="--d:${c[0]}s;--o:-${(c[0]*c[1]).toFixed(0)}s;top:calc((100% - var(--h))*${c[2]/76});width:${128*c[3]}px"><path d="M-62 6a62 11 0 0 0 124 0c0-4-6-7-13-8a20 12 0 0 0-17-11a28 20 0 0 0-46 0a24 14 0 0 0-29 11c-12 1-19 4-19 8z"/></svg>`).join('')}
<svg class="hi" viewBox="0 90 402 60" preserveAspectRatio="none"><path d="M0 118Q60 96 130 112T270 104T402 116V170H0Z"/></svg>
<svg class="ma" viewBox="0 -5 400 155"><path class="bd" d="${MASJID}"/><defs><radialGradient id="hskl"><stop stop-color="var(--w)" stop-opacity=".6"/><stop offset="1" stop-color="var(--w)" stop-opacity="0"/></radialGradient></defs><g class="lp">${LAMPS.map(x=>`<circle cx="${x}" cy="128" r="16" fill="url(#hskl)"/><path d="M${x-5} 138v-10a5 6 0 0 1 10 0v10z"/>`).join('')}<path d="M191 148v-18a9 11 0 0 1 18 0v18z"/></g></svg><b class="gr"></b>
<div class="tx"><h1 class="hsflip" role="button" tabindex="0" title="${ur?"تھیم بدلیں":"Change the look"}">${e(o.title)}</h1>${n?`<p class="w"></p><div class="n" dir="ltr"><span></span><u></u></div><div class="t" dir="ltr"></div>`:''}</div>
${n?`<div class="gs">${row.map(p=>`<div data-p="${e(p.name)}"><span>${e(nm(p.name))}</span><b>${num(p.jam||p.entry)}</b><small>${p.jam&&p.name!=='Jummah'?num(p.entry):'&nbsp;'}</small></div>`).join('')}<em>${ur?'اوپر جماعت، نیچے اذان کا وقت':'Top: jamaat, below: azan'}${j&&!c.fri?` &nbsp;·&nbsp; ${e(nm('Jummah'))} <bdi dir="ltr">${e(j.jam||j.entry)}</bdi>`:''}</em></div>`:''}</div>`}
function tick(){const b=document.getElementById('hsky');if(!b)return;const n=next(),q=s=>b.querySelector(s),c=clock();
 const m=Math.floor(c.s/60);if(b._m!==m){b._m=m;const s=light(m),v=s.n,y=b.style;s.c.forEach((x,i)=>y.setProperty('--c'+i,x));y.setProperty('--g',s.g);y.setProperty('--w',s.w);y.setProperty('--l',s.l);
  const z=sun(window.HUD_NOW||Date.now()),H=b.clientHeight||600,sk=(H-184)/H*100,li=Math.min(1,Math.max(0,(1-v[4])/.3));y.setProperty('--sx',z[0]*100+'%');y.setProperty('--sy',z[1]*sk+'%');y.setProperty('--lx',50+(z[0]*100-50)*li+'%');['--sun','--moon','--stars','--cl','--lp'].forEach((k,i)=>y.setProperty(k,v[i+2].toFixed(2)));y.setProperty('--sun',z[1]<1.2?1:0);y.setProperty('--ly',(.95+(Math.min(z[1],.95)-.95)*li)*sk+'%');y.setProperty('--ca',(.12+.68*Math.max(v[5],.45*(1-v[4]))).toFixed(2))}
 if(!n||!q('.w'))return;const jam=n.p.jam&&n.p.name!=='Jummah',mm=Math.ceil(n.left/60),N=nm(n.p.name);
 const set=(s,t)=>{const x=q(s);if(x&&x.textContent!==t)x.textContent=t};
 set('.w',jam?(ur?N+' کی جماعت میں باقی':'Time left to '+N+' jamaat'):(ur?N+' میں باقی':'Time left to '+N));
 set('.n span',n.left<60?String(n.left):mm<60?String(mm):Math.floor(mm/60)+':'+String(mm%60).padStart(2,'0'));set('.n u',n.left<60?(ur?'سیکنڈ':'seconds'):mm<60?(ur?'منٹ':'minutes'):(ur?'گھنٹے':'hours'));set('.t',n.t);
 b.querySelectorAll('.gs div').forEach(d=>d.classList.toggle('on',d.dataset.p===n.p.name))}
const css=document.createElement('style');css.textContent=`.hsky{--h:184px;position:relative;height:640px;border-radius:24px;overflow:hidden;margin-bottom:24px;color:#fff;font-family:'Work Sans',sans-serif;background:linear-gradient(180deg,var(--c0,#17325e),var(--c1,#27508f) 25%,var(--c2,#6f8fb8) 50%,var(--c3,#f0b98c) 71%);box-shadow:0 12px 32px rgba(0,0,0,.28);isolation:isolate}
.hsky[dir=rtl]{font-family:'Noto Nastaliq Urdu',serif}.hsky>b,.hsky>svg,.hsky .st{position:absolute;display:block}.hsky .st{inset:0;opacity:var(--stars,0)}.hsky .st i{position:absolute;aspect-ratio:1;border-radius:50%;background:#fff}
.hsky .gl{left:var(--lx,50%);top:var(--ly,64%);width:460px;height:460px;transform:translate(-50%,-50%);background:radial-gradient(closest-side,var(--l),transparent);opacity:.75}.hsky .sun{left:var(--sx,55%);top:var(--sy,80%);width:64px;height:64px;border-radius:50%;transform:translate(-50%,-50%);background:#fff1b4;opacity:var(--sun,0)}
.hsky .mo{right:7%;top:48px;width:44px;height:44px;opacity:var(--moon,0)}.hsky .cl{left:-140px;fill:#fff;opacity:var(--ca,0);animation:hsdrift var(--d) linear var(--o) infinite}@keyframes hsdrift{to{transform:translateX(calc(100vw + 280px))}}@media(prefers-reduced-motion:reduce){.hsky .cl{animation-play-state:paused}}
.hsky .hi{bottom:var(--h);left:0;width:100%;height:58px;fill:var(--g);opacity:.55}.hsky .ma{bottom:calc(var(--h) - 3px);left:50%;width:min(100%,440px);transform:translateX(-50%)}.hsky .bd{fill:var(--g)}.hsky .lp{fill:var(--w);opacity:var(--lp,1)}.hsky .gr{left:0;right:0;bottom:0;height:var(--h);background:radial-gradient(60% 26px at 50% 4px,color-mix(in srgb,var(--l) 42%,transparent),transparent),var(--g)}
.hsky .tx{position:absolute;inset:24px 16px auto;text-align:center;text-shadow:0 2px 14px rgba(0,0,0,.38)}.hsflip{cursor:pointer}.hsky h1{font:600 16px/32px 'Work Sans',sans-serif;color:#fff;margin:0 0 16px;-webkit-text-fill-color:#fff;background:none;letter-spacing:0;text-shadow:inherit}.hsky[dir=rtl] h1{font-family:'Noto Nastaliq Urdu',serif;line-height:44px}.hsky p{margin:0;font-size:16px;line-height:40px}
.hsky .n{display:flex;justify-content:center;align-items:center;gap:12px}.hsky .n span{font:700 72px/80px 'Work Sans',sans-serif;letter-spacing:-2px;font-variant-numeric:tabular-nums}.hsky .n u{text-decoration:none;font-weight:700;font-size:24px}.hsky .t{font:600 24px/32px 'Work Sans',sans-serif}
.hsky .gs{position:absolute;left:50%;transform:translateX(-50%);bottom:16px;width:min(100% - 24px,560px);display:grid;grid-template-columns:repeat(5,1fr);padding:8px;border-radius:24px;text-align:center;background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(255,255,255,.1));border:1px solid rgba(255,255,255,.34);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 8px 24px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.4)}
.hsky .gs div{border-radius:16px;padding:8px 0}.hsky .gs span{display:block;font-weight:600;font-size:14px;line-height:24px}.hsky[dir=rtl] .gs div{padding-top:0}.hsky[dir=rtl] .gs span{font-size:16px;line-height:40px}.hsky .gs b{display:block;font:700 16px/24px 'Work Sans',sans-serif;color:inherit}.hsky .gs small{display:block;font:500 12px/16px 'Work Sans',sans-serif;opacity:.82;color:inherit}.hsky .gs .on{background:#f4d58a;color:#33220a;box-shadow:0 4px 16px rgba(255,210,120,.4)}
.hsky .gs em{grid-column:1/-1;font-style:normal;font-size:12px;line-height:24px;opacity:.85}@media(min-width:800px){.hsky{height:600px}}@media print{.hsky{display:none}}`;
document.head.appendChild(css);
// a tap on the name (new look) or on the photo (older look) changes between the two: the new one opens as a circle from the finger to the far corner
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.hsflip');if(!t)return;const x=ev.clientX||innerWidth/2,y=ev.clientY||80;
 const go=()=>{try{localStorage.setItem('hud_home',hudSky.old()?'new':'old')}catch(_){}render()};
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return go();
 const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),v=document.startViewTransition(()=>{go();tick()});
 v.ready.then(()=>document.documentElement.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle('+r+'px at '+x+'px '+y+'px)']},{duration:1100,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})});
document.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('hsflip')){ev.preventDefault();ev.target.click()}});setInterval(tick,1000);
window.hudSky={old:()=>{try{return localStorage.getItem('hud_home')==='old'}catch(_){return false}},html:(p,o)=>{const h=html(p,o);setTimeout(tick,0);return h},tick};
})();
