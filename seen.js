/* Who uses the apps and the websites (the same file in both websites).
   1 ping: tells our own server that this page is open. A random number made here, which website, the kind of phone or computer; the name only while somebody is logged in.
     Never the place, an address or what somebody does on the page. Not sent when the browser asks not to be counted.
   2 page: the numbers for the admins, the same as "App users" in the staff and finance app. */
(function(){
  'use strict';
  function ur(){ try{ return (typeof lang!=='undefined'?lang:localStorage.getItem('hud_lang'))==='ur'; }catch(e){ return false; } }
  function T(en,u){ return ur()?u:en; }
  function E(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
  var here=document.currentScript&&document.currentScript.dataset.app||'web-madrassa';

  // ---------- 1 ping
  var no=navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||navigator.webdriver||/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent)||!/^https:$/.test(location.protocol), refused='', facts=null;
  try{ if(localStorage.getItem('hud_nocount')) no=true; }catch(e){}      // a browser that is only used for testing
  function id(){ var k='hud_seen', v=null; try{ v=localStorage.getItem(k); if(!/^[A-Za-z0-9_-]{24}$/.test(v||'')){ var b=new Uint8Array(18); crypto.getRandomValues(b); v=btoa(String.fromCharCode.apply(null,b)).replace(/\+/g,'-').replace(/\//g,'_'); localStorage.setItem(k,v); } }catch(e){ v=null; } return v; }
  async function what(){ if(facts) return facts; var u=navigator.userAgent, m, os='', model=''; if((m=/Android ([\d.]+)/.exec(u))) os='Android '+m[1].split('.')[0]; else if((m=/(iPhone|iPad).*? OS (\d+)/.exec(u))){ os='iOS '+m[2]; model=m[1]; } else if(/Windows/.test(u)){ os='Windows'; model='Computer'; } else if(/Mac OS X/.test(u)) os='Mac'; else if(/Linux/.test(u)) os='Linux';
    try{ var h=await navigator.userAgentData.getHighEntropyValues(['model','platformVersion']); if(h.model) model=h.model; if(/^Android/.test(os)&&h.platformVersion) os='Android '+h.platformVersion.split('.')[0]; }catch(e){}
    return facts={os:os.slice(0,30),model:String(model||'').slice(0,40)}; }
  function who(){ var o={}, k=null; try{ if(typeof FSENV!=='undefined'&&FSENV.user()&&FSENV.pass()){ o.p_username=FSENV.user(); o.p_password=FSENV.pass(); k=o.p_username+o.p_password; } else if(here==='web-madrassa'&&typeof page!=='undefined'&&page==='child'){ var t=localStorage.getItem('hud_pa'); if(t){ o.p_token=t; k=t; } } }catch(e){} return k&&k===refused?{o:{},k:null}:{o:o,k:k}; }
  async function ping(){ if(no||document.visibilityState!=='visible') return; var i=id(); if(!i) return; var f=await what(), w=who();
    try{ var r=await sb.rpc('app_ping',Object.assign({p_id:i,p_app:here,p_os:f.os,p_model:f.model},w.o)); if(w.k&&r&&r.data&&r.data.ok&&!r.data.who) refused=w.k; }catch(e){} }      // a login the server does not know is not sent again
  if(!no){ setTimeout(ping,5000); setInterval(ping,90000); document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') setTimeout(ping,1500); }); }

  // ---------- 2 the page
  var APP={parent:['Parent app','والدین کی ایپ'],staff:['Staff app','اسٹاف ایپ'],finance:['Finance app','فنانس ایپ'],'web-madrassa':['Madrassa website','مدرسہ کی ویب سائٹ'],'web-finance':['Finance website','فنانس ویب سائٹ']}, ROLE={admin:['Admin','ایڈمن'],teacher:['Teacher','استاد'],finance:['Finance admin','فنانس ایڈمن'],collector:['Collector','وصولی کرنے والا']};
  function w(o,k){ return o[k]?T(o[k][0],o[k][1]):(k||''); }
  function ago(at){ var m=Math.max(0,Math.floor((Date.now()-new Date(at).getTime())/60000)); return isNaN(m)?'':m<1?T('now','ابھی'):m<60?T(m+' min ago',m+' منٹ پہلے'):m<2880?T(Math.floor(m/60)+' h ago',Math.floor(m/60)+' گھنٹے پہلے'):T(Math.floor(m/1440)+' days ago',Math.floor(m/1440)+' دن پہلے'); }
  function land(c){ try{ return new Intl.DisplayNames([ur()?'ur':'en'],{type:'region'}).of(c); }catch(e){ return c; } }
  var MUTED='color:var(--muted)', ROW='display:flex;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line,rgba(128,128,128,.25))';
  function dot(on){ return '<span style="flex:none;width:10px;height:10px;border-radius:50%;background:'+(on?'#1fb67f':'rgba(128,128,128,.5)')+'"></span>'; }
  function fig(n,l,c){ return '<div class="stat"><div class="num"'+(c?' style="color:'+c+'"':'')+'>'+(+n||0)+'</div><div class="lbl">'+l+'</div></div>'; }
  function bar(name,n,top,note){ return '<div style="margin:9px 0"><div style="display:flex;gap:8px"><span style="flex:1">'+name+'</span>'+(note?'<small style="color:var(--bad)">'+note+'</small>':'')+'<b>'+(+n||0)+'</b></div><div style="height:6px;border-radius:3px;background:rgba(128,128,128,.22);overflow:hidden"><div style="height:6px;border-radius:3px;width:'+Math.max(3,100*n/Math.max(1,top))+'%;background:var(--gold,#c9a24b)"></div></div></div>'; }
  function row(x,live){ var kid=x.kind==='child', sex=x.gender==='m'?T('Man','مرد'):x.gender==='f'?T('Woman','عورت'):'';
    return '<div style="'+ROW+'">'+dot(live||x.here)+'<div style="flex:1;min-width:0"><b>'+(x.name?E(kid?T('Family of '+x.name,x.name+' کے گھر والے'):x.name):T('No name (not logged in)','نام نہیں (لاگ اِن نہیں کیا)'))+'</b><br><small>'+[E(w(APP,x.app)),x.name?E(kid?x.sub:w(ROLE,x.sub)):'',sex].filter(Boolean).join(' · ')+'</small>'+
      '<br><small style="'+MUTED+'">'+[E(x.city||(x.country?land(x.country):'')),x.model==='Computer'?T('Computer','کمپیوٹر'):E(x.model),live&&x.since?ago(x.since):''].filter(Boolean).join(' · ')+'</small>'+(x.old?'<br><small style="color:var(--bad)">'+T('Uses an old version','پرانی ایپ چل رہی ہے')+'</small>':'')+'</div>'+(live?'':'<small style="'+(x.here?'color:var(--ok)':MUTED)+'">'+(x.here?T('now','ابھی'):ago(x.last))+'</small>')+'</div>'; }
  function html(d){
    var g=d.gender||{}, a=d.apps||{}, keys=Object.keys(APP).filter(function(k){ return a[k]; }), top=Math.max.apply(null,[1].concat(keys.map(function(k){ return a[k].total; }))), ct=d.cities||[], c1=ct.length?ct[0].n:1, ch=d.children, now=d.now||[], known=d.known||[], never=d.never||[];
    function card(t,h){ return '<div class="card">'+(t?'<h3 style="margin-top:0">'+t+'</h3>':'')+h+'</div>'; }
    return '<div class="stat-row">'+fig(d.online,T('Online now','ابھی آن لائن'),'#1fb67f')+fig(d.today,T('Today','آج'))+fig(d.week,T('This week','اس ہفتے'))+fig(d.total,T('In all','کل'))+'</div>'+
      card(T('Using it right now','اس وقت کون چلا رہا ہے'),now.length?now.map(function(x){ return row(x,true); }).join(''):'<p style="'+MUTED+'">'+T('Nobody at the moment.','اس وقت کوئی نہیں۔')+'</p>')+
      card(T('Men and women (parents’ app and website)','مرد اور عورتیں (والدین کی ایپ اور ویب سائٹ)'),'<div class="stat-row">'+fig(g.m,T('Men','مرد'),'#4f9be8')+fig(g.f,T('Women','عورتیں'),'#d8609a')+fig(g.none,T('Not told','نہیں بتایا'))+'</div><p>'+T('Age','عمر')+': '+[['u18',T('under 18','18 سے کم')],['18-30','18-30'],['31-50','31-50'],['50+',T('over 50','50 سے زیادہ')]].map(function(k){ return '<bdi>'+k[1]+'</bdi> <b>'+(+((d.ages||{})[k[0]])||0)+'</b>'; }).join(' · ')+'</p><small style="'+MUTED+'">'+T('The app asks this only once and nobody has to answer. The website does not ask.','ایپ یہ سوال صرف ایک دفعہ پوچھتی ہے اور جواب دینا ضروری نہیں۔ ویب سائٹ نہیں پوچھتی۔')+'</small>')+
      card(T('From where','کہاں سے'),(ct.length?ct.map(function(x){ return bar(E(x.city),x.n,c1); }).join(''):'<p style="'+MUTED+'">'+T('Nobody has told a city yet.','ابھی کسی نے اپنا شہر نہیں بتایا۔')+'</p>')+((d.countries||[]).length?'<small style="'+MUTED+'">'+T('Country','ملک')+': '+d.countries.map(function(x){ return E(land(x.c))+' '+(+x.n); }).join(' · ')+'</small>':''))+
      card(T('How many in each','کس میں کتنے'),keys.map(function(k){ return bar(E(w(APP,k)),a[k].total,top,a[k].old>0?T(a[k].old+' on an old version',a[k].old+' پرانی ایپ پر'):''); }).join('')+(ch?'<p style="margin-bottom:0">'+T('Children of the madrassa','مدرسہ کے بچے')+': <b>'+(+ch.all)+'</b> · '+T('Boys','لڑکے')+' <b>'+(+ch.boys)+'</b> · '+T('Girls','لڑکیاں')+' <b>'+(+ch.girls)+'</b></p>':''))+
      (known.length||never.length?card(T('People with a login: last seen','لاگ اِن والے: آخری بار کب آئے'),known.map(function(x){ return row(x,false); }).join('')+(never.length?'<p style="'+MUTED+'">'+T('Not seen yet','ابھی نہیں آئے')+': '+never.map(function(x){ return E(x.name); }).join(T(', ','، '))+'</p>':'')):'')+
      '<p style="'+MUTED+'"><small>'+T('Phones with the new version of the apps and visitors of the websites are counted. A name is shown only for people who are logged in; nobody’s exact place.','گنتی ان فونوں کی ہے جن میں نئی ایپ ہے، اور ویب سائٹ پر آنے والوں کی۔ نام صرف لاگ اِن والے کا نظر آتا ہے، ٹھیک جگہ کسی کی نہیں۔')+'</small></p>'; }
  var last=null, tm=0;
  async function load(){ clearTimeout(tm); var b=document.getElementById('seenBox'); if(!b) return;
    try{ var r=await fsCall('app_users_board',{}); if(r.error) throw r.error; last=r.data; b=document.getElementById('seenBox'); if(b) b.innerHTML=html(last); }catch(e){ b=document.getElementById('seenBox'); if(b&&!last) b.innerHTML='<div class="card" style="color:var(--bad)">'+E(/forbidden|unauthorized/.test(e&&e.message)?T('Only an admin can see this.','یہ صرف ایڈمن دیکھ سکتا ہے۔'):T('No internet. Try again.','انٹرنیٹ نہیں ہے۔ دوبارہ کوشش کریں۔'))+'</div>'; }
    if(document.getElementById('seenBox')) tm=setTimeout(function(){ if(document.visibilityState==='visible') load(); else tm=setTimeout(load,15000); },15000); }
  window.hudSeen={page:function(){ setTimeout(load,0); return '<div id="seenBox">'+(last?html(last):'<div class="card">…</div>')+'</div>'; },html:html,ping:ping};
})();
