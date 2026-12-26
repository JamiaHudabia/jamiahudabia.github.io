/* "Install app" = the real Android app, not a bookmark of the website (his order, 2026-12-26). The same file stands in both websites: raise ?v= when it changes.
   Everything with data-getapp="parent|staff|finance" starts the download and shows the three steps; the newest file is asked from the version table on the server. */
(function(){
  var SELF=document.currentScript, BASE=(SELF&&SELF.getAttribute('data-app'))||'parent', PILL=!(SELF&&SELF.hasAttribute('data-nopill'));
  var HOME='https://jamiahudabia.github.io/', RPC='https://upoegzpuuwrgmcyfgtez.supabase.co/rest/v1/rpc/get_app_version', KEY='sb_publishable_mJNXmVJV90NIFJUNVW_Dig_2wPCQcE_';
  var UA=navigator.userAgent, IOS=/iphone|ipad|ipod/i.test(UA)||(/macintosh/i.test(UA)&&navigator.maxTouchPoints>1), DROID=/android/i.test(UA), INNER=/FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(UA);
  var NAME={parent:'Jamia Hudabia',staff:'Hudabia Staff',finance:'Hudabia Finance'};
  var dp=null, box=null, got={};
  function ur(){ try{ if(typeof lang!=='undefined') return lang==='ur'; }catch(e){} return document.documentElement.lang==='ur'; }
  function L(en,u){ return ur()?u:en; }
  function standalone(){ return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true; }
  /* a teacher or admin who is logged in on the madrassa website gets the staff app */
  function which(a){ if(a&&NAME[a]) return a; try{ if(BASE==='parent'&&typeof adminOK!=='undefined'&&adminOK) return 'staff'; }catch(e){} return BASE; }
  function page(a){ return HOME+(a==='parent'?'app.html':'apps.html'); }

  /** {url, version, mb} of the newest file, or null without an answer. */
  function newest(a){
    if(!got[a]) got[a]=fetch(RPC,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify({p_app:a})})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(d){ if(!d||String(d.url||'').indexOf(HOME+'apk/')!==0) throw 0; return {url:d.url,version:String(d.latest_name||'')}; })
      .catch(function(){ delete got[a]; return null; });
    return got[a];
  }

  function css(){
    if(document.getElementById('getappcss')) return;
    var s=document.createElement('style'); s.id='getappcss';
    s.textContent='.ga-back{position:fixed;inset:0;z-index:9999;background:rgba(4,20,15,.72);display:flex;align-items:flex-end;justify-content:center;padding:12px}@media(min-width:700px){.ga-back{align-items:center}}'
      +'.ga{background:#fffdf6;color:#17261f;border-radius:22px;width:100%;max-width:430px;max-height:calc(100dvh - 24px);overflow:auto;padding:20px 18px 18px;font:500 16px/1.55 "Work Sans",system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.45)}'
      +'.ga[dir=rtl]{font-family:"Noto Nastaliq Urdu","Work Sans",serif;line-height:2.1}.ga *{box-sizing:border-box}'
      +'.ga-h{display:flex;gap:12px;align-items:center;margin-bottom:12px}.ga-h img{width:56px;height:56px;border-radius:14px}.ga-h b{display:block;font-size:1.15em;line-height:1.6}.ga-h small{color:#56675f;font-size:.86em}'
      +'.ga ol{list-style:none;margin:0;padding:0;counter-reset:n}.ga li{counter-increment:n;display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:1px solid #ebe4cf}.ga li:before{content:counter(n);flex:none;width:30px;height:30px;border-radius:50%;background:#0b4a35;color:#fff;font:700 15px/30px "Work Sans",sans-serif;text-align:center;margin-top:1px}.ga li span{flex:1;min-width:0}.ga li b{color:#0b4a35}'
      +'.ga-b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:#0b4a35;color:#fff!important;font:inherit;font-weight:700;text-decoration:none!important;cursor:pointer;padding:4px 14px}.ga-b.x{background:transparent;color:#0b4a35!important;border:1px solid #b9c9bf}.ga-n{background:#fff3cf;color:#6d4a00;border-radius:12px;padding:9px 12px;font-size:.88em;margin-top:12px}.ga-q{display:block;width:210px;max-width:70%;margin:6px auto 10px;background:#fff;border:1px solid #ebe4cf;border-radius:14px;padding:10px}.ga-b:focus-visible{outline:3px solid #c9a24a;outline-offset:2px}';
    document.head.appendChild(s);
  }
  function sheet(a,html){
    css(); var old=document.getElementById('gaSheet'); if(old) old.remove();
    var back=document.createElement('div'); back.className='ga-back'; back.id='gaSheet';
    back.innerHTML='<div class="ga" role="dialog" aria-modal="true" aria-label="'+NAME[a]+'" dir="'+(ur()?'rtl':'ltr')+'"><div class="ga-h"><img src="/app-icon.png" alt="" width="56" height="56"'+(a==='parent'?'':' hidden')+'><span><b dir="auto">'+NAME[a]+'</b><small id="gaSay" role="status"></small></span></div>'+html+'<button type="button" class="ga-b x" data-gaclose>'+L('Close','بند کریں')+'</button></div>';
    function esc(e){ if(e.key==='Escape') shut(); }
    function shut(){ back.remove(); document.removeEventListener('keydown',esc); }
    back.addEventListener('click',function(e){ if(e.target===back||e.target.closest('[data-gaclose]')) shut(); });
    document.addEventListener('keydown',esc); document.body.appendChild(back);
    var f=back.querySelector('.ga-b'); if(f) try{ f.focus({preventScroll:true}); }catch(e){}
    return back;
  }
  function say(t){ var e=document.getElementById('gaSay'); if(e) e.textContent=t; }

  function steps(a){
    return '<ol>'
      +'<li><span>'+L('Wait for the download to finish, then tap <b>Open</b>. (If Chrome asks: <b>Download anyway</b>.)','ڈاؤن لوڈ پوری ہونے دیں، پھر <b>Open</b> دبائیں۔ (کروم پوچھے تو <b>Download anyway</b> دبائیں۔)')+'</span></li>'
      +'<li><span>'+L('The first time the phone asks for permission: tap <b>Settings</b>, switch on <b>Allow from this source</b>, go back.','پہلی دفعہ فون اجازت مانگے گا: <b>Settings</b> دبا کر <b>Allow from this source</b> آن کریں اور واپس آئیں۔')+'</span></li>'
      +'<li><span>'+L('Tap <b>Install</b>. Later updates come by themselves.','<b>Install</b> دبائیں۔ اس کے بعد نئی اپڈیٹ خود آتی رہے گی۔')+'</span></li></ol>'
      +(INNER?'<div class="ga-n">'+L('If nothing downloads here, open this page in Chrome.','اگر یہاں ڈاؤن لوڈ نہ ہو تو یہ صفحہ کروم میں کھولیں۔')+' <a href="intent://'+page(a).slice(8)+'#Intent;scheme=https;package=com.android.chrome;end">Chrome</a></div>':'')
      +'<a class="ga-b" id="gaGo" data-getapp="'+a+'" href="'+page(a)+'">'+L('Download again','دوبارہ ڈاؤن لوڈ کریں')+'</a>'
      +(a==='parent'?'<div class="ga-n">'+L('"App not installed"? Remove the old Jamia Hudabia app first, then tap Install again.','اگر "App not installed" آئے تو پہلے پرانی Jamia Hudabia ایپ ہٹائیں، پھر دوبارہ Install دبائیں۔')+'</div>':'');
  }
  function start(url){ var l=document.createElement('a'); l.href=url; l.download=''; document.body.appendChild(l); l.click(); l.remove(); }

  function install(a){
    a=which(a);
    if(IOS){
      sheet(a,'<p style="margin:0 0 6px">'+L('This app is for Android phones. On an iPhone put the website on your Home Screen, it then opens like an app:','یہ ایپ اینڈرائیڈ فون کے لیے ہے۔ آئی فون پر ویب سائٹ کو ہوم اسکرین پر لگا لیں، وہ ایپ کی طرح کھلے گی:')+'</p><ol><li><span>'+L('Tap the <b>Share</b> button in Safari.','Safari میں <b>Share</b> بٹن دبائیں۔')+'</span></li><li><span>'+L('Choose <b>Add to Home Screen</b>.','<b>Add to Home Screen</b> چنیں۔')+'</span></li></ol>');
      say(L('Android only','صرف اینڈرائیڈ')); return;
    }
    if(!DROID){
      var b=sheet(a,'<p style="margin:0;text-align:center">'+L('Scan this with your Android phone:','اپنے اینڈرائیڈ فون سے یہ اسکین کریں:')+'</p><img class="ga-q" src="/'+(a==='parent'?'app-qr.svg':'apps-qr.svg')+'" alt="'+page(a)+'"><a class="ga-b" id="gaGo" href="'+page(a)+'">'+L('Download the file on this computer','فائل اس کمپیوٹر پر ڈاؤن لوڈ کریں')+'</a>'+(dp?'<button type="button" class="ga-b x" id="gaWeb">'+L('Put the website on this computer','ویب سائٹ اس کمپیوٹر پر لگائیں')+'</button>':''));
      var w=b.querySelector('#gaWeb'); if(w) w.onclick=function(){ dp.prompt(); dp.userChoice.then(function(){ dp=null; b.remove(); }); };
      newest(a).then(function(n){ var g=b.querySelector('#gaGo'); if(n&&g){ g.href=n.url; g.setAttribute('download',''); say('Android · '+n.version); } }); return;
    }
    var s=sheet(a,steps(a)); say(L('Getting the newest version ...','نیا ورژن لایا جا رہا ہے ...'));
    newest(a).then(function(n){
      if(!n){ say(L('No answer from the internet. Tap the button to try again.','انٹرنیٹ سے جواب نہیں آیا۔ بٹن دبا کر دوبارہ کوشش کریں۔')); return; }
      var g=s.querySelector('#gaGo'); g.removeAttribute('data-getapp'); g.href=n.url; g.setAttribute('download','');
      start(n.url); say(L('Download started','ڈاؤن لوڈ شروع ہو گئی')+' · '+n.version);
      try{ localStorage.setItem('hud_got_'+a,Date.now()); }catch(e){} hide();
      fetch(n.url,{method:'HEAD'}).then(function(r){ var mb=Math.round((+r.headers.get('content-length')||0)/1048576); if(mb) say(L('Download started','ڈاؤن لوڈ شروع ہو گئی')+' · '+n.version+' · '+mb+' MB'); }).catch(function(){});
    });
  }
  window.hudGetApp=install; window.pwaInstall=function(){ install(); };
  document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-getapp]'); if(!t) return; e.preventDefault(); install(t.getAttribute('data-getapp')); });

  /* the small button in the corner */
  function hide(){ if(box){ box.remove(); box=null; } }
  function show(){
    if(!PILL||standalone()||box) return;
    try{ if(sessionStorage.getItem('pwa_x')==='1'||Date.now()-(+localStorage.getItem('hud_got_'+which())||0)<60*864e5) return; }catch(e){}
    box=document.createElement('div'); box.id='pwaBtn';
    box.style.cssText='position:fixed;z-index:60;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);display:flex;align-items:center;background:#e8c872;color:#0E332C;border-radius:999px;font:700 14px/1.6 "Work Sans","Noto Nastaliq Urdu",system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35)';
    if(innerWidth>860) box.style.bottom='18px';
    /* finance website: on the login page the floating button lay on top of the login button, so there it stands under the page */
    if(BASE==='finance') box.style.cssText=box.style.cssText.replace(/position:[^;]+;/,'')+';position:relative;left:auto;bottom:auto;width:max-content;margin:6px auto 110px';
    var st='border:0;background:none;color:inherit;font:inherit;cursor:pointer;min-height:44px;';
    box.innerHTML='<button type="button" id="pwaGo" style="'+st+'padding:0 6px 0 16px">📲 '+L('Install app','ایپ انسٹال کریں')+'</button><button type="button" id="pwaX" aria-label="'+L('Close','بند کریں')+'" style="'+st+'padding:0 14px 0 8px;opacity:.65;font-size:18px">×</button>';
    document.body.appendChild(box);
    document.getElementById('pwaGo').onclick=function(){ install(); };
    document.getElementById('pwaX').onclick=function(){ try{ sessionStorage.setItem('pwa_x','1'); }catch(e){} hide(); };
  }
  addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); dp=e; });
  setTimeout(show,2500);
})();
