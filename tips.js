/* Small things that make the pages easy to use. The same file is used by both websites (madrassa + finance).
   1 a grey button says what is missing   2 a page you come back to stands where you left it   3 faults in plain words
   4 big enough for a finger, readable lines   5 a done job answers with a beat   6 the page behind a question steps back */
(function(){
  'use strict';
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ur(){ try{ return (typeof lang!=='undefined'?lang:localStorage.getItem('hud_lang'))==='ur'; }catch(e){ return false; } }
  function T(en,u){ return ur()?u:en; }

  var css=document.createElement('style'); css.id='hud-tips';
  css.textContent=
   'button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--gold,#c9a24b);outline-offset:2px}'+
   '.btn:disabled,button:disabled{cursor:not-allowed}.btn:disabled:not(.fxbusy){opacity:.5;box-shadow:none}'+
   '.tpread{max-width:70ch;line-height:1.65}'+
   '@media (pointer:coarse){.btn.small{padding:11px 15px}input:not([type=checkbox]):not([type=radio]):not([type=color]),select,textarea{font-size:16px;min-height:44px}input[type=checkbox],input[type=radio]{min-width:22px;min-height:22px}summary{min-height:44px;display:flex;align-items:center}}'+
   '@supports (interpolate-size:allow-keywords){:root{interpolate-size:allow-keywords}details::details-content{height:0;overflow:clip;transition:height .28s ease,content-visibility .28s allow-discrete}details[open]::details-content{height:auto}}'+
   '@media (prefers-reduced-motion:no-preference){.tpok{animation:tpBeat .42s cubic-bezier(.3,1.5,.5,1)}@keyframes tpBeat{0%{transform:none}35%{transform:scale(1.09)}100%{transform:none}}'+
   '.tpno{animation:tpNo .32s}@keyframes tpNo{25%{transform:translateX(-5px)}60%{transform:translateX(4px)}100%{transform:none}}}'+
   '@media print{.tpread{max-width:none}}';
  document.head.appendChild(css);

  // ---- 3 faults in plain words: the server's short English answers never stand alone ----
  function plain(m){
    var s=String(m==null?'':m);
    if(/Failed to fetch|NetworkError|Load failed|ERR_INTERNET|network ?error/i.test(s)) return T('No internet. Switch on Wi-Fi or data and try again.','انٹرنیٹ نہیں ہے۔ وائی فائی یا ڈیٹا آن کر کے دوبارہ کوشش کریں۔');
    if(!/^[A-Za-z0-9_ .:'"()\-]{3,140}$/.test(s)) return null;                       // already a sentence of ours, or Urdu
    if(/\blocked\b/.test(s)) return T('Too many wrong tries. Try again in 15 minutes.','بہت دفعہ غلط کوشش ہوئی۔ 15 منٹ بعد دوبارہ کوشش کریں۔');
    if(/\bunauthorized\b/.test(s)) return T('This login has ended. Log out and log in again.','لاگ ان پرانا ہو گیا۔ لاگ آؤٹ کر کے دوبارہ لاگ ان کریں۔');
    if(/admin_only/.test(s)) return T('Only an admin can do this.','یہ کام صرف ایڈمن کر سکتا ہے۔');
    if(/\bforbidden\b|not_allowed|permission denied/.test(s)) return T('This account is not allowed to do that. Ask the admin.','اس اکاؤنٹ کو اجازت نہیں۔ ایڈمن سے کہیں۔');
    if(/invalid_amount/.test(s)) return T('Check the amount: only a number, more than 0.','رقم دیکھیں: صرف نمبر، 0 سے زیادہ۔');
    if(/invalid_date/.test(s)) return T('Check the date.','تاریخ دیکھیں۔');
    if(/invalid_|invalid input/.test(s)) return T('Something is empty or not written correctly. Check the boxes and try again.','کچھ خالی ہے یا ٹھیک نہیں لکھا۔ خانے دیکھ کر دوبارہ کوشش کریں۔');
    if(/not_found/.test(s)) return T('This is no longer here. Open the page again.','یہ اب یہاں نہیں ہے۔ صفحہ دوبارہ کھولیں۔');
    if(/^[a-z]+(_[a-z0-9]+)+$/.test(s)||/duplicate key|violates|statement timeout|HTTP \d/.test(s)) return T('It did not work. Try again in a minute.','نہیں ہوا۔ 1 منٹ بعد دوبارہ کوشش کریں۔')+' ('+s.slice(0,60)+')';
    return null;
  }
  window.hudPlain=function(m){ return plain(m)||String(m); };
  var _alert=window.alert; window.alert=function(m){ return _alert.call(window,plain(m)||m); };
  if(typeof window.toast==='function'){ var _toast=window.toast; window.toast=function(m,k){ var r=_toast.call(this,k==='err'?(plain(m)||m):m,k); if(k!=='err') beat(); return r; }; }
  if(typeof window.showDebugError==='function'){ var _dbg=window.showDebugError; window.showDebugError=function(m){ var r=_dbg.call(this,m), p=plain(m), b=document.getElementById('debugBanner'); if(p&&b){ var t=b.querySelector('b'); if(t) t.textContent=p; } return r; }; }

  // ---- 5 the button that did the job answers once ----
  var last=null;
  function beat(){ if(calm||!last) return; var b=last.isConnected?last:(last.id?document.getElementById(last.id):null); if(!b) return; b.classList.remove('tpok'); void b.offsetWidth; b.classList.add('tpok'); setTimeout(function(){ b.classList.remove('tpok'); },500); }

  // ---- 1 a grey button says what is missing ----
  function named(f){ var l=f.id&&document.querySelector('label[for="'+(window.CSS&&CSS.escape?CSS.escape(f.id):f.id)+'"]'); if(!l) l=f.closest('label'); if(!l){ var p=f.previousElementSibling; while(p&&p.tagName!=='LABEL') p=p.previousElementSibling; l=p; }
    var s=l?l.textContent:(f.getAttribute('aria-label')||f.placeholder||''); return s.replace(/[*:]/g,'').replace(/\s+/g,' ').trim().slice(0,60); }
  function free(f){ return /optional|اختیاری|ضروری نہیں/i.test(named(f)+' '+(f.placeholder||'')); }
  function missing(b){
    if(b.dataset.why) return b.dataset.why;
    if(b.classList.contains('fxbusy')) return T('One moment, this is still being done.','ذرا رکیں، یہ کام ہو رہا ہے۔');
    var box=b.closest('form,[role=dialog],.xmodal,.modal,.card')||b.parentElement; if(!box) return '';
    var fs=[].slice.call(box.querySelectorAll('input,select,textarea')).filter(function(f){ return f.offsetParent&&!f.disabled&&!/checkbox|radio|hidden|file|search/.test(f.type)&&!String(f.value).trim()&&!free(f); });
    if(fs.length){ var must=fs.filter(function(f){ return f.required||/\*/.test((f.previousElementSibling||{}).textContent||''); }), f0=must[0]||fs[0]; try{ f0.focus({preventScroll:false}); }catch(e){} var n=named(f0); return n?(must.length?T('Fill this first: ','پہلے یہ لکھیں: '):T('Check this box first: ','پہلے یہ خانہ دیکھیں: '))+n:T('A box above is still empty.','اوپر کا ایک خانہ ابھی خالی ہے۔'); }
    var tick=[].slice.call(box.querySelectorAll('input[type=checkbox]')).filter(function(f){ return f.offsetParent; });
    if(tick.length>2&&!tick.some(function(f){ return f.checked; })) return T('Tick at least one first.','پہلے کم سے کم ایک پر ٹک لگائیں۔');
    return '';
  }
  document.addEventListener('pointerup',function(e){
    var b=(document.elementsFromPoint?document.elementsFromPoint(e.clientX,e.clientY):[e.target]).find(function(n){ return n.tagName==='BUTTON'; });
    if(!b||!b.disabled) return; var w=missing(b); if(!w) return;
    if(!calm){ b.classList.remove('tpno'); void b.offsetWidth; b.classList.add('tpno'); setTimeout(function(){ b.classList.remove('tpno'); },400); }
    if(typeof window.toast==='function') window.toast(w,'err');
  },true);

  // ---- 2 a page you come back to stands where you left it; side-scrolling rows keep their place when the page is drawn again ----
  var spots={}, cur=null, byNav=false, want=null;
  function key(){ return (typeof page!=='undefined'?page:'')+'|'+(typeof financeView!=='undefined'?financeView:''); }
  document.addEventListener('click',function(e){ var t=e.target; if(!t||!t.closest) return; var b=t.closest('button,.btn'); if(b) last=b; byNav=!!t.closest('#navList,nav,.tab,.tabs,.mobile-menu,#mobileNav'); },true);
  function stop(){ want=null; } ['wheel','touchmove','keydown'].forEach(function(n){ addEventListener(n,stop,{passive:true}); });
  function rows(root){ var o={}, c={}; if(root) [].forEach.call(root.querySelectorAll('div,ul,section'),function(n){ if(n.scrollLeft||n.scrollTop){ o[path(n,root)]=[n.scrollLeft,n.scrollTop]; } }); return o; }
  function path(n,root){ var p=[]; while(n&&n!==root){ if(n.id){ p.unshift('#'+n.id); break; } p.unshift([].indexOf.call(n.parentNode.children,n)); n=n.parentNode; } return p.join('/'); }
  function find(p,root){ var n=root; p.split('/').forEach(function(s){ if(!n) return; n=s[0]==='#'?document.getElementById(s.slice(1)):n.children[+s]; }); return n; }
  function back(y){ want=y; var t0=Date.now(); (function go(){ if(want===null) return; var max=document.documentElement.scrollHeight-innerHeight; if(max>=want-4&&Date.now()-t0>90){ scrollTo({top:want,behavior:'instant'}); if(Date.now()-t0>700) want=null; } if(want!==null&&Date.now()-t0<5000) setTimeout(go,80); else want=null; })(); }
  if(typeof window.render==='function'){
    var _render=window.render;
    window.render=function(){
      var root=document.getElementById('pageRoot'), old=cur, y=window.scrollY, side=rows(root);
      if(old!==null&&want===null) spots[old]={y:y,at:Date.now()};
      var r=_render.apply(this,arguments), now=key(); cur=now;
      if(now===old){ for(var p in side){ var n=find(p,document.getElementById('pageRoot')); if(n&&!n.scrollLeft&&!n.scrollTop){ n.scrollLeft=side[p][0]; n.scrollTop=side[p][1]; } } }
      else { stop(); var s=spots[now]; scrollTo({top:0,behavior:"instant"}); if(byNav&&s&&s.y>150&&Date.now()-s.at<9e5) back(s.y); byNav=false; }
      return r;
    };
    cur=key();
  }

  // ---- 4 + 6 long lines stay readable on a wide screen, chosen buttons are announced, the page behind a question steps back ----
  function look(root){
    if(!root.querySelectorAll) return;
    if(innerWidth>900) [].forEach.call(root.querySelectorAll('p,li'),function(n){ if(n.textContent.length>140&&!n.classList.contains('tpread')&&!n.closest('table,.slip,.sanad3,[class*=pap],.no-tips')&&getComputedStyle(n).textAlign!=='center') n.classList.add('tpread'); });
    [].forEach.call(root.querySelectorAll('#navList button,.tab'),function(n){ var on=/(^| )(active|on)( |$)/.test(n.className); if(on) n.setAttribute('aria-current','page'); else n.removeAttribute('aria-current'); });
  }
  var strong=matchMedia('(pointer:fine)').matches&&(navigator.deviceMemory||8)>=8;
  new MutationObserver(function(ms){ var seen=false; ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType!==1) return; seen=true; if(strong&&n.style&&n.style.position==='fixed'&&/rgba\(0, ?0, ?0/.test(n.style.background||n.style.backgroundColor||'')) n.style.backdropFilter='blur(4px)'; }); }); if(seen&&!look.q){ look.q=setTimeout(function(){ look.q=0; look(document); },150); } }).observe(document.body,{childList:true,subtree:true});
  look(document);
})();
