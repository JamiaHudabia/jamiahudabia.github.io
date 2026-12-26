/* Liquid glass, as in the apps (the same file in both websites): the question that divides into "no" and "yes", the PIN tiles that melt together,
   the camera with its line of light, the wave while somebody speaks, stars for a grade, and the tab that stretches while it runs.
   Everything also works without the effects: with "reduce motion" switched on nothing moves. */
(function(){
  'use strict';
  var calm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  function ur(){ try{ return (typeof lang!=='undefined'?lang:localStorage.getItem('hud_lang'))==='ur'; }catch(e){ return false; } }
  function T(en,u){ return ur()?u:en; }
  var GLASS='linear-gradient(180deg,#46544f,#222e2a 48%,#121a17)', RIM='inset 0 1px 0 rgba(255,255,255,.5),inset 0 0 0 1px rgba(255,255,255,.15),inset 0 -1px 0 rgba(255,255,255,.22)', GREEN='linear-gradient(180deg,#14b987,#05805c)', RED='linear-gradient(180deg,#f2545b,#b3132f)';

  var css=document.createElement('style'); css.id='hud-glass';
  css.textContent=
  /* question */
  '.hgask{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(3,14,12,.66)}'+
  '.hgcard{width:min(430px,100%);box-sizing:border-box;border-radius:26px;padding:22px 18px 18px;background:linear-gradient(180deg,#2c3a36,#131c19);color:#f1f6f3;border:1px solid rgba(255,255,255,.2);box-shadow:0 26px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.28)}'+
  '.hgcard p{margin:2px 6px 20px;font-size:16.5px;line-height:1.55;white-space:pre-line;text-align:center;font-weight:600;overflow-wrap:anywhere}.hgask[dir=rtl] .hgcard{font-family:"Noto Nastaliq Urdu","Work Sans",sans-serif}.hgask[dir=rtl] .hgcard p{line-height:2.1}'+
  '.hgsplit{display:flex;gap:12px;min-height:54px}.hgsplit button{all:unset;box-sizing:border-box;flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;text-align:center;min-height:54px;padding:6px 12px;border-radius:27px;font-weight:800;font-size:16px;cursor:pointer;color:#fff;background:'+GLASS+';box-shadow:'+RIM+',0 8px 18px rgba(0,0,0,.35)}'+
  '.hgsplit .y{background:'+GREEN+'}.hgsplit.bad .y{background:'+RED+'}.hgsplit button:focus-visible{outline:3px solid #e8c872;outline-offset:2px}'+
  /* PIN */
  '.hgpin{position:relative;display:flex;gap:7px;direction:ltr;max-width:330px;height:56px;margin:8px auto 6px;transition:gap .5s cubic-bezier(.6,0,.2,1),padding .5s cubic-bezier(.6,0,.2,1)}.hgpin input{position:absolute!important;inset:0;width:100%!important;height:100%!important;margin:0!important;opacity:0;z-index:2;font-size:16px}'+
  '.hgpin b{flex:1;border-radius:14px;background:'+GLASS+';box-shadow:'+RIM+';display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:800;transition:border-radius .5s,background .5s}.hgpin b.f:empty::after{content:"";width:12px;height:12px;border-radius:50%;background:#fff}.hgpin b.c{box-shadow:'+RIM+',0 0 0 2px #e8c872}'+
  '.hgpin.ok{gap:0;padding:0 52px}.hgpin.ok b{border-radius:4px;background:'+GREEN+';box-shadow:none}.hgpin.ok b:first-of-type{border-radius:28px 4px 4px 28px}.hgpin.ok b:last-of-type{border-radius:4px 28px 28px 4px}.hgpin.ok b::after{display:none}.hgpin s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-decoration:none;color:#fff;font-weight:800;font-size:18px;opacity:0;transition:opacity .3s .45s;pointer-events:none}.hgpin.ok s{opacity:1}'+
  '.hgpin.no b{box-shadow:'+RIM+',0 0 0 2px #f2545b}'+
  /* camera */
  '.hglens{position:absolute;inset:0;pointer-events:none;display:flex;align-items:center;justify-content:center;overflow:hidden;z-index:1}.hglens .q{position:relative;width:min(74%,320px);aspect-ratio:1;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}.hglens svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.hglens .k{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;transition:stroke .25s}'+
  '.hglens .l{position:absolute;left:2%;right:2%;top:0;height:100%;transform:translateY(50%)}.hglens .l::before{content:"";position:absolute;left:0;right:0;top:-34px;height:68px;background:linear-gradient(180deg,transparent,rgba(56,189,248,.5),transparent)}.hglens .l::after{content:"";position:absolute;left:0;right:0;top:-1px;height:2.5px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff,#fff,transparent)}'+
  '.hglens .t{position:absolute;inset:0;margin:auto;width:76px;height:76px;border-radius:50%;background:'+GREEN+';box-shadow:0 0 44px rgba(20,185,135,.75);transform:scale(0);opacity:0;transition:transform .35s cubic-bezier(.3,1.6,.5,1),opacity .2s;display:flex;align-items:center;justify-content:center}.hglens .t svg{position:static;width:44px;height:44px}.hglens .t path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'+
  '.hglens.hit .q{transform:scale(.86)}.hglens.hit .k{stroke:#5be8b6}.hglens.hit .l{opacity:0}.hglens.hit .t{transform:scale(1);opacity:1}'+
  /* voice */
  '.hgvoice{position:relative;display:flex;align-items:center;gap:10px;max-width:360px;margin:0 auto;direction:ltr}.hgvoice canvas{flex:1;min-width:0;height:60px;border-radius:30px;background:'+GLASS+';box-shadow:'+RIM+',0 8px 18px rgba(0,0,0,.3)}.hgvoice button{width:60px!important;height:60px!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;background:#c22e44!important;color:#fff!important;font-size:22px!important;flex:none;box-shadow:'+RIM+',0 8px 18px rgba(0,0,0,.3)}'+
  /* stars */
  '.hgstars{direction:ltr;display:flex;justify-content:space-between;max-width:330px;margin:4px auto 0;padding:9px 14px;border-radius:32px;background:'+GLASS+';box-shadow:'+RIM+',0 8px 18px rgba(0,0,0,.3);touch-action:pan-y}.hgstars button{all:unset;cursor:pointer;width:44px;height:44px;display:flex;align-items:center;justify-content:center;transition:transform .22s cubic-bezier(.3,1.6,.5,1)}.hgstars svg{width:32px;height:32px;fill:none;stroke:#8ca0a8;stroke-width:1.7;stroke-linejoin:round;transition:fill .15s,stroke .15s,filter .15s}.hgstars .on svg{fill:#ffc22e;stroke:#ffd76a;filter:drop-shadow(0 0 7px rgba(255,194,46,.65))}.hgstars button:focus-visible svg{outline:2px solid #e8c872;border-radius:8px}.hgword{text-align:center;font-weight:800;min-height:1.5em;color:var(--gold,#c9a24b)}'+
  /* one tap answers */
  '.hgdock{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:12px 0 2px}.hgdock button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font-size:11.5px;line-height:1.25;font-weight:600;padding:2px}[dir=rtl] .hgdock button{line-height:1.9}.hgdock i{display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;margin:0 auto 6px;background:'+GLASS+';box-shadow:'+RIM+',0 6px 14px rgba(0,0,0,.3);font:800 22px/1 system-ui,sans-serif;transition:transform .22s cubic-bezier(.3,1.6,.5,1)}.hgdock button:not(:disabled):hover i,.hgdock button:not(:disabled):active i{transform:translateY(-7px) scale(1.24)}.hgdock button:disabled{opacity:.45;cursor:not-allowed}.hgdock button:focus-visible i{outline:3px solid #e8c872}'+
  /* the floating tab bar */
  '.tabbar{background:linear-gradient(180deg,rgba(38,62,55,.93),rgba(12,28,24,.95) 55%,rgba(7,17,14,.96))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset 0 -1px 0 rgba(255,255,255,.16),0 14px 34px rgba(0,0,0,.45)!important}.tabbar .ind{background:linear-gradient(180deg,#f9e8b4,#e8c872 45%,#c9a24b)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 4px 10px rgba(0,0,0,.35)}'+
  '@media (prefers-reduced-motion:no-preference){.hgask{animation:hgIn .16s}.hgask.out{opacity:0;transition:opacity .16s}.hgcard{animation:hgPop .3s cubic-bezier(.2,1.35,.4,1)}@keyframes hgIn{from{opacity:0}}@keyframes hgPop{from{transform:scale(.86);opacity:0}}'+
  '.hgsplit.go{filter:url(#hgGoo)}.hgsplit button{transition:transform .15s}.hgsplit button:active{transform:scale(.95)}.hgsplit .n{animation:hgL .62s cubic-bezier(.3,1.45,.5,1) both}.hgsplit .y{animation:hgR .62s cubic-bezier(.3,1.45,.5,1) both}[dir=rtl] .hgsplit .n{animation-name:hgR}[dir=rtl] .hgsplit .y{animation-name:hgL}@keyframes hgL{from{transform:translateX(50%)}}@keyframes hgR{from{transform:translateX(-50%)}}'+
  '.hgpin.ok{filter:url(#hgGoo)}.hgpin.no{animation:hgNo .42s}@keyframes hgNo{15%{transform:translateX(-11px)}32%{transform:translateX(10px)}50%{transform:translateX(-7px)}70%{transform:translateX(5px)}}'+
  '.hglens .l{animation:hgScan 1.7s ease-in-out infinite alternate}@keyframes hgScan{from{transform:translateY(5%)}to{transform:translateY(95%)}}.hgvoice{animation:hgPop .35s cubic-bezier(.2,1.35,.4,1)}}'+
  '@media print{.hgask{display:none!important}}';
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="hgGoo" x="-6%" y="-30%" width="112%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 21 -8" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></svg>');

  // ---- a question: one piece of glass that divides. Gives true or false (use: if(!await hudAsk('...')) return;)
  function ask(text,o){
    o=o||{}; text=String(text); if(ur()&&typeof urText==='function'){ var u=urText(text); if(u!=null) text=String(u).trim(); }
    var bad=o.danger!=null?o.danger:/\b(delete|remove|erase|cancel|undo|unlink|withdraw|take this|stops?|ends|penalt)/i.test(text)||/حذف|مٹا|ہٹا|منسوخ|ختم|واپس لیں|سزا/.test(text);
    return new Promise(function(done){
      var back=document.activeElement, w=document.createElement('div'); w.className='hgask'; w.dir=ur()?'rtl':'ltr'; w.setAttribute('role','alertdialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-describedby','hgAskP');
      w.innerHTML='<div class="hgcard"><p id="hgAskP"></p><div class="hgsplit go'+(bad?' bad':'')+'"><button type="button" class="n"></button><button type="button" class="y"></button></div></div>';
      var n=w.querySelector('.n'), y=w.querySelector('.y'), over=false; w.querySelector('p').textContent=text; n.textContent=o.no||T('No','نہیں'); y.textContent=o.yes||T('Yes','ہاں');
      function end(v){ if(over) return; over=true; document.removeEventListener('keydown',key,true); w.classList.add('out'); setTimeout(function(){ w.remove(); },calm?0:170); try{ if(back&&back.focus) back.focus({preventScroll:true}); }catch(e){} done(v); }
      function key(e){ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); end(false); } else if(e.key==='Tab'){ e.preventDefault(); (document.activeElement===y?n:y).focus(); } }
      n.onclick=function(){ end(false); }; y.onclick=function(){ end(true); }; w.addEventListener('pointerdown',function(e){ if(e.target===w) end(false); });
      document.addEventListener('keydown',key,true); document.body.appendChild(w); (bad?n:y).focus({preventScroll:true}); setTimeout(function(){ w.querySelector('.hgsplit').classList.remove('go'); },680);      // the letters are sharp again as soon as the two pieces stand apart
    });
  }

  // ---- PIN: six tiles over the field
  function pin(i){
    if(!i||i.__hg) return; i.__hg=1; i.setAttribute('data-eye','1'); var w=document.createElement('div'), peek=-1, tm=0; w.className='hgpin'; i.parentNode.insertBefore(w,i); w.appendChild(i); w.insertAdjacentHTML('beforeend','<b></b><b></b><b></b><b></b><b></b><b></b><s></s>'); w.lastChild.textContent='✓ '+T('Open','کھل گیا');
    var b=w.querySelectorAll('b'), had=0;
    function draw(){ var v=i.value.replace(/\D/g,'').slice(0,6); if(v!==i.value) i.value=v; b.forEach(function(x,n){ x.className=(n<v.length?'f':'')+(document.activeElement===i&&n===Math.min(v.length,5)?' c':''); x.textContent=n===peek&&n<v.length?v[n]:''; }); }
    i.addEventListener('input',function(){ w.classList.remove('no'); var v=i.value.replace(/\D/g,''); peek=v.length>had?v.length-1:-1; had=v.length; clearTimeout(tm); tm=setTimeout(function(){ peek=-1; draw(); },900); draw(); });
    i.addEventListener('focus',draw); i.addEventListener('blur',draw); draw();
  }
  /** Right: the tiles melt into one green piece; goes on when they have. Wrong: they shake and are empty again. */
  function pinOk(i){ var w=i&&i.closest('.hgpin'); if(!w||calm) return Promise.resolve(); w.querySelectorAll('b').forEach(function(x){ x.className=''; x.textContent=''; }); w.classList.add('ok'); return new Promise(function(r){ setTimeout(r,1050); }); }
  function pinNo(i){ var w=i&&i.closest('.hgpin'); if(!w) return; i.value=''; i.dispatchEvent(new Event('input')); w.classList.remove('no'); void w.offsetWidth; w.classList.add('no'); }

  // ---- camera
  function lens(){ return '<div class="hglens" aria-hidden="true"><div class="q"><svg viewBox="0 0 100 100"><path class="k" d="M2 23V15A13 13 0 0 1 15 2h8M77 2h8a13 13 0 0 1 13 13v8M98 77v8a13 13 0 0 1-13 13h-8M23 98h-8A13 13 0 0 1 2 85v-8"/></svg><div class="l"></div><div class="t"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div></div></div>'; }
  function hit(){ document.querySelectorAll('.hglens').forEach(function(l){ l.classList.add('hit'); clearTimeout(l.__t); l.__t=setTimeout(function(){ l.classList.remove('hit'); },1100); }); }

  // ---- voice: the round mic moves to the end of a glass strip with a live wave; still() puts it back
  var V=null;
  function wave(mic,stream){
    still(); if(!mic||!mic.parentNode) return; var w=document.createElement('div'), c=document.createElement('canvas'), A=window.AudioContext||window.webkitAudioContext, bars=[]; w.className='hgvoice'; mic.parentNode.insertBefore(w,mic); w.appendChild(c); w.appendChild(mic);
    V={w:w,mic:mic,go:true}; var me=V, an=null, buf=null; try{ me.ac=new A(); me.src=me.ac.createMediaStreamSource(stream); an=me.ac.createAnalyser(); an.fftSize=512; me.src.connect(an); buf=new Uint8Array(an.fftSize); }catch(e){ an=null; }
    for(var i=0;i<22;i++) bars.push(.06);
    (function step(){ if(!me.go) return; if(!w.isConnected){ still(); return; }
      var v=.06; if(an){ an.getByteTimeDomainData(buf); var s=0; for(var i=0;i<buf.length;i++){ var d=(buf[i]-128)/128; s+=d*d; } v=Math.max(.06,Math.min(1,Math.sqrt(s/buf.length)*4.2)); } bars.shift(); bars.push(v);
      var k=Math.min(2,window.devicePixelRatio||1), W=c.clientWidth*k, H=c.clientHeight*k; if(c.width!==Math.round(W)||c.height!==Math.round(H)){ c.width=Math.round(W); c.height=Math.round(H); } var g=c.getContext('2d'); g.clearRect(0,0,W,H); g.lineCap='round'; var L=34*k, st=(W-L-18*k)/bars.length;
      g.fillStyle='#14b987'; g.beginPath(); g.arc(18*k,H/2,4.5*k,0,7); g.fill();
      [[8,'rgba(20,185,135,.28)'],[3.4,'#3de0ae']].forEach(function(p){ g.lineWidth=p[0]*k; g.strokeStyle=p[1]; g.beginPath(); bars.forEach(function(b,i){ var x=L+st*(i+.5), h=Math.max(1,b*H*.62); g.moveTo(x,H/2-h/2); g.lineTo(x,H/2+h/2); }); g.stroke(); });
      setTimeout(step,calm?400:75); })();
  }
  function still(){ var v=V; V=null; if(!v) return; v.go=false; try{ v.src&&v.src.disconnect(); v.ac&&v.ac.close(); }catch(e){} if(v.w.parentNode){ v.w.parentNode.insertBefore(v.mic,v.w); v.w.remove(); } }

  // ---- stars instead of a list: the first real choice of the list is five stars
  function stars(sel){
    if(!sel||sel.__hg) return; sel.__hg=1; var op=[].slice.call(sel.options).filter(function(o){ return o.value&&o.value!=='—'; }); if(op.length!==5) return;
    var word=document.createElement('div'), w=document.createElement('div'); word.className='hgword'; w.className='hgstars'; for(var i=0;i<5;i++) w.insertAdjacentHTML('beforeend','<button type="button"><svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg></button>');
    sel.style.display='none'; sel.parentNode.insertBefore(word,sel); sel.parentNode.insertBefore(w,sel); var b=[].slice.call(w.children);
    function now(){ var i=op.findIndex(function(o){ return o.selected; }); return i<0?0:5-i; }
    function draw(){ var n=now(); b.forEach(function(x,i){ x.classList.toggle('on',i<n); x.setAttribute('aria-label',op[4-i].text); x.setAttribute('aria-pressed',i<n); }); word.textContent=n?op[5-n].text:T('Tap the stars','ستارے دبائیں'); }
    function rise(x){ b.forEach(function(s){ var r=s.getBoundingClientRect(), d=x==null?1e3:x-(r.left+r.width/2), u=calm?0:Math.exp(-d*d/1100); s.style.transform=u<.02?'':'translateY('+(-7*u)+'px) scale('+(1+.3*u)+')'; }); }
    b.forEach(function(x,i){ x.onclick=function(){ var n=now()===i+1?0:i+1; if(n) op[5-n].selected=true; else sel.selectedIndex=0; sel.dispatchEvent(new Event('change',{bubbles:true})); draw(); }; });
    w.addEventListener('pointermove',function(e){ rise(e.clientX); }); w.addEventListener('pointerdown',function(e){ rise(e.clientX); }); ['pointerup','pointerleave','pointercancel'].forEach(function(k){ w.addEventListener(k,function(){ rise(null); }); }); draw();
  }

  // ---- the golden tab stretches while it runs to its new place
  var tb=document.getElementById('tabbar');
  if(tb&&!calm&&window.MutationObserver&&tb.animate){ var last=null; new MutationObserver(function(){ var i=tb.querySelector('.ind'); if(!i) return; var l=i.style.left; if(l===last) return; var first=last===null; last=l; if(!first) i.animate([{transform:'none'},{transform:'scale(1.3,.8)',offset:.34},{transform:'scale(.94,1.07)',offset:.7},{transform:'none'}],{duration:540,easing:'ease-out'}); }).observe(tb,{attributes:true,attributeFilter:['style'],subtree:true,childList:true}); }

  window.hudGlass={ask:ask,pin:pin,pinOk:pinOk,pinNo:pinNo,lens:lens,hit:hit,wave:wave,still:still,stars:stars};
})();
