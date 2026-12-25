// Opens from the phone's own copy at once; the new version is fetched meanwhile and the page is told when something really changed.
const C='hm-v3',FONTS='hud-fonts-1';
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'Jamia Hudabia',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Jamia Hudabia',{body:d.body||'',icon:'./madrassa-icon-192.png',badge:'./madrassa-icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return self.clients.openWindow(u)}))});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(["./","./madrassa-manifest.webmanifest","./madrassa-icon-192.png","./vendor-supabase.js","./vendor-qrcode.js","./quran-lib.js"].map(u=>c.add(new Request(u,{cache:'no-cache'})).catch(()=>{})))))});
// both websites share one store: only this site's own old copies are removed
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hm-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});

const ok=r=>r&&r.ok&&!r.redirected&&r.type!=='opaque';
// pages that open from the copy; every other page asks the internet first (screen, downloads, payments must be of today)
const quick=p=>p==='/'||p==='/quran.html';
const pathOf=u=>new URL(u).pathname.replace(/index\.html$/,'');
const own=(c,key)=>c.match(key);

/** Asks for the newest page; stores it and tells the open windows only when its text is different (the server's tag changes with every upload). */
async function renew(key){
  const c=await caches.open(C),old=await own(c,key),res=await fetch(key,{cache:'no-cache'});
  if(!ok(res)) return;
  const a=await res.clone().text(),b=old?await old.text():null;
  if(a===b) return;
  await c.put(key,res);
  if(b!==null) for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true})) if(pathOf(w.url)===key) w.postMessage({t:'new-page'});
}
async function page(e,key){
  const hit=await own(await caches.open(C),key);
  if(hit){ e.waitUntil(renew(key).catch(()=>{})); return hit; }
  const res=await fetch(e.request); if(ok(res)){ const cp=res.clone(); e.waitUntil(caches.open(C).then(c=>c.put(key,cp))); } return res;
}
/** Newest first, the copy only without internet. */
async function fresh(e){
  try{ const res=await fetch(e.request); if(ok(res)&&e.request.mode==='navigate'||ok(res)&&/\.json$/.test(new URL(e.request.url).pathname)){ const cp=res.clone(); e.waitUntil(caches.open(C).then(c=>c.put(pathOf(e.request.url),cp))); } return res; }
  catch(x){ const hit=await own(await caches.open(C),pathOf(e.request.url)); if(hit) return hit; throw x; }
}
/** Scripts and pictures: the copy at once. With ?v=N it never changes; without it the newer one is fetched for the next visit. */
async function part(e,name,req){
  const c=await caches.open(name),u=new URL(e.request.url),hit=await c.match(e.request.url);
  const get=async()=>{ const res=await fetch(req||e.request); if(ok(res)){ const cp=res.clone(); if(u.searchParams.has('v')) for(const k of await c.keys()) if(new URL(k.url).pathname===u.pathname&&k.url!==u.href) await c.delete(k); await c.put(u.href,cp); } return res; };
  if(!hit) return get();
  if(!u.searchParams.has('v')&&u.hostname!=='fonts.gstatic.com') e.waitUntil(get().catch(()=>{}));
  return hit;
}
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||r.headers.has('range')) return;
  const u=new URL(r.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){ e.respondWith(part(e,FONTS,new Request(r.url,{mode:'cors',credentials:'omit'})).catch(()=>fetch(r))); return; }
  if(u.origin!==location.origin) return;
  const p=pathOf(r.url);
  if(/^\/(apk|quran)\//.test(p)) return;                       // app files and Quran pages: the page itself looks after them
  if(r.mode==='navigate'){ e.respondWith(quick(p)?page(e,p):fresh(e)); return; }
  if(/\.(js|css|png|jpe?g|webp|svg|woff2?|ttf|webmanifest)$/.test(p)) e.respondWith(part(e,C)); else e.respondWith(fresh(e));
});
