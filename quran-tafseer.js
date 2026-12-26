/* Translation and tafseer of an ayah out of the printed book "Aasan Tarjuma-e-Quran" (Mufti Muhammad Taqi Usmani, Maktaba Ma'ariful Quran, Karachi).
   Nothing is typed or changed: pieces of the printed pages are shown. The places come from quran/tafseer/aasan-1.txt; the rules here and in the app (Tafseer.kt, BookIndex) must stay equal. */
(function(g){ 'use strict';
function Index(text){
  const sheets=[], at=new Int32Array(6236).fill(-1), gaps=new Set();
  for(const l of text.split('\n')){ if(!l||l[0]==='#') continue; const p=l.split('|');
    if(p[0]==='!'){ for(let k=0;k<+p[2];k++){ gaps.add(+p[1]+k); at[+p[1]+k]=sheets.length-1; } continue; }
    const s={n:+p[0],k:p[1],first:+p[2],top:+p[3],r1:+p[4],r2:+p[5],end:+p[6],l:+p[7],r:+p[8],signs:p[9]&&p[9].trim()?p[9].trim().split(' ').map(x=>x.split(':').map(Number)):[]};
    if(s.k<='B') s.signs.forEach((_,i)=>{ at[s.first+i]=sheets.length; }); sheets.push(s); }
  /** The sign before ayah a on its page, -1 = none. Some signs stand for two ayahs together. */
  const before=(s,a)=>{ const i=a-s.first; if(!s.signs[i]) return -1; let j=i-1; while(j>=0&&s.signs[j][0]===s.signs[i][0]&&s.signs[j][1]===s.signs[i][1]) j--; return j; };
  const part=(s,y0,y1,light)=>({n:s.n,y0,y1,x0:s.l-16,x1:s.r+16,light:light||[]});
  /** The lines of the translation that belong to ayah a: from the sign before it to its own, right to left. */
  function lines(s,a){ const i=a-s.first, me=s.signs[i], h=33, l=s.l-8, r=s.r+8, j=before(s,a), was=j>=0?s.signs[j]:null, o=[];
    if(was&&Math.abs(was[1]-me[1])<30) return [[me[0]-44,me[1]-h,was[0]-46,me[1]+h]];
    let from=s.r1+8; if(was){ if(was[0]-46>l+40) o.push([l,was[1]-h,was[0]-46,was[1]+h]); from=was[1]+h; }
    if(me[1]-h>from) o.push([l,from,r,me[1]-h]); o.push([me[0]-44,me[1]-h,r,me[1]+h]); return o; }
  return { sheets, gaps, sheet:a=>sheets[at[a]],
    translation(a){ const i=at[a], s=sheets[i], gap=gaps.has(a), out=[];
      if(gap||before(s,a)<0){ let k=gap?i:i-1;
        while(k>=0&&(sheets[k].k==='C'||sheets[k].k==='N')){ const q=sheets[k--]; if(q.k==='C'){ const z=q.r2||q.end; out.unshift(part(q,q.r1+6,z-4,[[q.l-8,q.r1+8,q.r+8,z-8]])); } }
        if(k>=0&&sheets[k].k==='B'&&(gap||k<i)){ const q=sheets[k], z=q.signs[q.signs.length-1], end=q.r2?q.r2-4:q.end; out.unshift(part(q,z[1]-40,end,[[q.l-8,z[1]-33,z[0]-46,z[1]+33],[q.l-8,z[1]+33,q.r+8,end-4]])); } }
      if(!gap) out.push(part(s,s.r1+6,s.r2?s.r2-4:s.end,lines(s,a))); return out; },
    notes(a){ if(gaps.has(a)) return []; const i=at[a], s=sheets[i], out=[]; if(s.r2) out.push(part(s,s.r2+6,s.end)); for(let k=i+1;k<sheets.length&&sheets[k].k==='N';k++) out.push(part(sheets[k],sheets[k].top,sheets[k].end)); return out; },
    whole(n){ const s=sheets.find(x=>x.n===n); return [part(s,Math.max(0,s.top-70),s.end+10)]; },
    intro(a,number){ let k=at[a-number+1]-1; const out=[]; while(k>=0&&sheets[k].k==='I') { const q=sheets[k--]; out.unshift(part(q,q.top,q.end)); } return out; } };
}
let index=null;
/** ctx: {T, ur, name(a), number(a), night(), onAyah(a)} */
async function open(a,ctx){
  const T=ctx.T, box=document.getElementById('tbk')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'tbk'}));
  let tab=0, page=0, zoom=+(localStorage.getItem('hud_tzoom')||1);
  box.className='on'+(ctx.night()?' n':''); document.documentElement.style.overflow='hidden';
  const shut=()=>{ box.className=''; box.innerHTML=''; document.documentElement.style.overflow=''; removeEventListener('keydown',key,true); }, key=e=>{ if(e.key==='Escape'){ e.stopPropagation(); shut(); } };
  addEventListener('keydown',key,true);
  box.innerHTML='<div class="th"><b></b><span class="tm"></span><button data-z="-1" aria-label="'+T('Smaller letters','لکھائی چھوٹی')+'">A−</button><button data-z="1" aria-label="'+T('Bigger letters','لکھائی بڑی')+'">A+</button><button data-x aria-label="'+T('Close','بند')+'">✕</button></div><div class="tt"></div><div class="tw" dir="rtl"><p>…</p></div><div class="tf"></div>';
  box.querySelector('.tm').textContent=T('Aasan Tarjuma-e-Quran, Mufti Muhammad Taqi Usmani','آسان ترجمۂ قرآن، مفتی محمد تقی عثمانی');
  if(!index) try{ const r=await fetch('quran/tafseer/aasan-1.txt'); if(!r.ok) throw 0; index=Index(await r.text()); }catch(e){ box.querySelector('.tw').innerHTML='<p>'+T('No internet. Please try again.','انٹرنیٹ نہیں ہے۔ دوبارہ کوشش کریں۔')+'</p>'; box.querySelector('[data-x]').onclick=shut; return; }
  const draw=()=>{
    box.querySelector('b').textContent=ctx.name(a); const intro=index.intro(a,ctx.number(a));
    const tabs=[T('Translation','ترجمہ'),T('Tafseer','تفسیر'),T('Whole page','پورا صفحہ')].concat(intro.length?[T('About the surah','سورت کا تعارف')]:[]);
    box.querySelector('.tt').innerHTML=tabs.map((t,i)=>'<button data-t="'+i+'"'+(i===tab?' class="on"':'')+'>'+t+'</button>').join('');
    const P=tab===0?index.translation(a):tab===1?index.notes(a):tab===2?index.whole(page||(page=index.sheet(a).n)):intro;
    const w=box.querySelector('.tw'); w.innerHTML=(index.gaps.has(a)&&tab<2?'<p>'+T('The page with this ayah is missing in this copy of the printed book.','چھپی ہوئی کتاب کی اس کاپی میں اس آیت والا صفحہ موجود نہیں۔')+'</p>':'')+(P.length?P.map(p=>{ const W=p.x1-p.x0, H=p.y1-p.y0; return '<div class="tp" style="width:'+Math.round(zoom*100)+'%;aspect-ratio:'+W+'/'+H+'"><img src="quran/tafseer/p/'+p.n+'.webp" alt="" style="width:'+(1200/W*100)+'%;left:'+(-p.x0/W*100)+'%;top:'+(-p.y0/H*100)+'%">'+p.light.map(r=>'<i style="left:'+((r[0]-p.x0)/W*100)+'%;top:'+((r[1]-p.y0)/H*100)+'%;width:'+((r[2]-r[0])/W*100)+'%;height:'+((r[3]-r[1])/H*100)+'%"></i>').join('')+'</div>'; }).join(''):'<p>'+T('There is no separate note for this ayah here. See the translation or open the whole page.','اس صفحے پر اس آیت کی الگ تشریح نہیں لکھی۔ ترجمہ دیکھیں، یا پورا صفحہ کھولیں۔')+'</p>'); w.scrollTop=0;
    const k=index.sheets.findIndex(s=>s.n===page), f=box.querySelector('.tf'); f.innerHTML=tab===2?'<button data-g="-1"'+(k<1?' disabled':'')+'>'+T('Previous page','پچھلا صفحہ')+'</button><button data-g="1"'+(k>=index.sheets.length-1?' disabled':'')+'>'+T('Next page','اگلا صفحہ')+'</button>':'<button data-a="-1"'+(a<1?' disabled':'')+'>'+T('Previous ayah','پچھلی آیت')+'</button><button data-a="1"'+(a>=6235?' disabled':'')+'>'+T('Next ayah','اگلی آیت')+'</button>';
  };
  box.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
    if('x' in d) return shut(); if(d.z){ zoom=Math.min(2.2,Math.max(1,zoom+.3*d.z)); try{ localStorage.setItem('hud_tzoom',zoom.toFixed(1)); }catch(_){} }
    if(d.t){ tab=+d.t; if(tab===2) page=index.sheet(a).n; } if(d.a){ a+=+d.a; if(tab===3) tab=0; ctx.onAyah(a); } if(d.g) page=index.sheets[index.sheets.findIndex(s=>s.n===page)+(+d.g)].n; draw(); };
  draw();
}
const api={Index,open}; if(typeof module!=='undefined'&&module.exports) module.exports=api; else g.QuranTafseer=api;
})(typeof window!=='undefined'?window:globalThis);
