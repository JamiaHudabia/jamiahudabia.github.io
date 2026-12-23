/* The same code as the app's Recite.java + Places.java + Surahs.java (keep them equal; tools/recite/parity.js in hudabia-apps compares both).
   Finds a recited ayah in the Tanzil text (tanzil.net, CC BY 3.0, unchanged). The text is only compared, never shown: the reader sees the printed page. */
(function(root){
const LENGTH=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const START=[0]; LENGTH.forEach((n,i)=>START.push(START[i]+n));
const surah=a=>{ let i=0; while(i<113&&START[i+1]<=a) i++; return i; }, number=a=>a-START[surah(a)]+1;
const CODE={}; ['بپ','تطٹ','ثسص','جچ','حهةہھۃ','خ','دضڈ','ذزظ','ر','ش','غ','ف','قكکگ','ل','م','نں'].forEach((s,i)=>{ for(const c of s) CODE[c]=i; });
function fold(t){ const b=[]; for(let i=0;i<t.length;i++){ const c=CODE[t[i]]; if(c!==undefined) b.push(c); } return Uint8Array.from(b); }
const BISMILLAH=fold('بسم الله الرحمن الرحيم'), AOUZU=fold('اعوذ بالله من الشيطان الرجيم');
const cat=(a,b)=>{ const o=new Uint8Array(a.length+b.length); o.set(a); o.set(b,a.length); return o; };

function place(q,m,b,lo,hi){ const w=hi-lo, cost=new Int32Array(w+1), begin=new Int32Array(w+1); for(let j=0;j<=w;j++) begin[j]=j;
  for(let i=1;i<=m;i++){ let diag=cost[0], dB=begin[0]; cost[0]=i;
    for(let j=1;j<=w;j++){ const up=cost[j], uB=begin[j]; let best=diag+(q[i-1]===b[lo+j-1]?0:1), from=dB;
      if(up+1<best){ best=up+1; from=uB; } if(cost[j-1]+1<best){ best=cost[j-1]+1; from=begin[j-1]; }
      cost[j]=best; begin[j]=from; diag=up; dB=uB; } }
  let e=0; for(let j=1;j<=w;j++) if(cost[j]<cost[e]) e=j; return [cost[e],lo+begin[e],lo+e]; }
function body(q){ for(const o of [AOUZU,BISMILLAH]){ if(q.length<o.length-1) continue; const r=place(o,o.length,q,0,Math.min(q.length,o.length+3)); if(r[0]<=3&&r[1]<=2) q=q.slice(r[2]); } return q; }

class Recite{
  constructor(text){ const from=this.from=new Int32Array(6237), all=new Uint8Array(420000); let n=0,a=0;
    for(const l of text.split(/\r?\n/)){ if(!/^\d/.test(l)) continue; const p=l.indexOf('|'), q=l.indexOf('|',p+1); let t=l.slice(q+1); const s=l.slice(0,p), v=l.slice(p+1,q);
      if(v==='1'&&s!=='1'&&s!=='9') for(let i=0,w=0;i<t.length;i++) if(t[i]===' '&&++w===4){ t=t.slice(i+1); break; }
      from[a++]=n; const f=fold(t); all.set(f,n); n+=f.length; }
    if(a!==6236) throw new Error('ayahs '+a); from[a]=n; const L=this.letters=all.slice(0,n);
    const head=this.head=new Int32Array(1<<16).fill(-1), next=this.next=new Int32Array(n);
    for(let i=n-4;i>=0;i--){ const k=this.gram(L,i); next[i]=head[k]; head[k]=i; } }
  gram(b,i){ return b[i]<<12|b[i+1]<<8|b[i+2]<<4|b[i+3]; }
  ayahAt(x){ const f=this.from; let lo=0,hi=6236; while(lo<hi){ const m=(lo+hi+1)>>1; if(f[m]<=x) lo=m; else hi=m-1; } return f[lo]===x&&lo===6236?6236:lo; }
  find(heard,near){ return this._find(fold(heard),near); }
  _find(whole,near,spread=0.12){ const out=[], q=body(whole), m=Math.min(q.length,70);
    if(m<6){ if(q.length<whole.length&&q.length===0) out.push({ayah:0,end:0,score:1}); return out; }
    const L=this.letters, from=this.from, n=L.length, shift=80, votes=new Int32Array(((n+2*shift)>>2)+2);
    for(let i=0;i+4<=m;i++) for(let p=this.head[this.gram(q,i)];p>=0;p=this.next[p]) votes[(p-i+shift)>>2]++;
    const top=[]; for(let v=0;v+1<votes.length;v++){ const s=votes[v]+votes[v+1]; if(s<1||(v>0&&votes[v-1]+votes[v]>s)) continue; const sc=t=>votes[t]+votes[t+1];
      if(top.length===40&&sc(top[39])>=s) continue; let i=Math.min(top.length,39); while(i>0&&sc(top[i-1])<s){ top[i]=top[i-1]; i--; } top[i]=v; }
    for(const t of top){ const lo=Math.max(0,t*4-shift-6), hi=Math.min(n,t*4-shift+m+14); if(hi-lo<4) continue;
      const r=place(q,m,L,lo,hi), score=1-r[0]/m; if(score<(m>=14?0.66:0.76)) continue;
      let a=this.ayahAt(Math.min(r[1],n-1)); if(a<6235&&from[a+1]-from[a]>3&&from[a+1]-r[1]<=2&&r[2]>from[a+1]+2) a++;
      let e=this.ayahAt(Math.max(r[1],r[2]-1)); if(e>a&&r[2]-from[e]<=2) e--;
      const k=out.findIndex(h=>h.ayah===a); if(k<0) out.push({ayah:a,end:e,score}); else if(out[k].score<score) out[k]={ayah:a,end:e,score}; }
    out.sort((x,y)=>y.score-x.score||Math.abs(x.ayah-near)-Math.abs(y.ayah-near));
    while(out.length&&out[out.length-1].score<out[0].score-spread) out.pop(); return out; }
  _follow(q,first,last,where){ const L=this.letters, from=this.from, N=last-first+1, state=new Array(N).fill(0); let m=q.length; const lo=from[first], w=Math.min(from[last+1]-lo,m*2+160);
    if(m<3||w<1) return state; if(m>700){ q=q.slice(0,700); m=700; }
    const W=w+1, way=new Int16Array((m+1)*W), h=new Int32Array(W); for(let j=1;j<=w;j++){ h[j]=-30-2*j; way[j]=3; }
    let bi=0,bj=0,top=0;
    for(let i=1;i<=m;i++){ let diag=h[0], gap=-1000000, since=0; h[0]=0;
      for(let j=1;j<=w;j++){ if(h[j-1]-32>gap-2){ gap=h[j-1]-32; since=j-1; } else gap-=2;
        let v=diag+(q[i-1]===L[lo+j-1]?20:-14), t=1; if(h[j]-10>v){ v=h[j]-10; t=2; } if(gap>v){ v=gap; t=3+since; }
        diag=h[j]; h[j]=v; way[i*W+j]=t; if(v>top){ top=v; bi=i; bj=j; } } }
    where[1]=bi; const z=()=>new Int32Array(N), got=z(), far=z(), used=z(), since=z();
    for(let i=bi,j=bj;i>0&&j>0;){ const t=way[i*W+j]; if(t===2){ i--; continue; } if(t>=3){ j=t-3; continue; }
      if(q[i-1]===L[lo+j-1]){ const k=this.ayahAt(lo+j-1)-first; got[k]++; since[k]=i; if(far[k]===0){ far[k]=lo+j; used[k]=i; } } i--; j--; }
    let later=0;
    for(let a=N-1;a>=0;a--){ const len=from[first+a+1]-from[first+a]; if(len===0){ state[a]=later>0?1:0; continue; }
      const end=from[first+a+1]-far[a]<=Math.max(1,Math.trunc(len/7)), span=Math.max(len,used[a]-since[a]+1);
      if(got[a]>=0.6*span&&(end||later>0)){ state[a]=1; if(later++===0) where[0]=used[a]; } else if(later>0) state[a]=got[a]>=0.5*span?1:-1; }
    return state; }
  track(at){ return new Track(this,at); }
}
const sureN=(h,m)=>h.length>0&&m>=9&&h[0].score>=0.8&&(h.length===1||h[1].score<h[0].score-0.07);
const sure=(h,heard)=>sureN(h,fold(heard).length);
class Track{
  constructor(r,at){ this.r=r; this.at=at; this.cut=-1; this.kept=new Uint8Array(0); }
  hear(now,last,near){ const out=[], r=this.r, q=cat(this.kept,fold(now));
    if(this.at<0){ const h=r._find(q,near), close=()=>h[0].score>=0.85&&Math.abs(h[0].ayah-near)<=3;
      if(!h.length||(!last&&!close()&&!(sureN(h,q.length)&&(q.length>17||Math.abs(h[0].ayah-near)<=40)))){ if(last) this.kept=q.length>90?q.slice(q.length-40):q; return out; }
      const best=h.find(x=>x.score>=h[0].score-0.08&&Math.abs(x.ayah-near)<=12)||h[0]; this.at=this.cut=best.ayah; out.push([this.at,0]); }
    const where=[0,0], s=r._follow(q,this.at,Math.min(6235,this.at+60),where); let done=-1;
    s.forEach((v,i)=>{ if(v!==0){ out.push([this.at+i,this.at+i===this.cut?1:v]); if(v===1) done=i; } });
    if(!last) return out;
    if(done>=0){ this.kept=q.slice(where[0]); this.at=Math.min(6235,this.at+done+1); where[1]-=where[0]; } else this.kept=q;
    if(this.kept.length-Math.max(0,where[1])>30){ const tail=this.kept.slice(Math.max(0,this.kept.length-40)), h=r._find(tail,this.at);
      if(sureN(h,tail.length)){ this.at=this.cut=h[0].ayah; this.kept=tail; out.push([this.at,0]); } else if(this.kept.length>600) this.kept=tail; }
    return out; }
}

const FIRST=2, LAST=549, RING=24;
class Places{
  constructor(text){ const z=n=>new Int32Array(n), page=this.page=z(6236), row=this.row=z(6236), x=this.x=z(6236), more=this.more=[], title=this.title=Array.from({length:LAST+1},()=>[]); this.begin=z(6236); const first=this.first=z(LAST+1), last=this.last=z(LAST+1); let a=0;
    for(const l of text.split(/\r?\n/)){ if(!l||l[0]==='#') continue; const p=l.split('|'), n=+p[0]; if(p[1]) p[1].split(',').forEach(t=>title[n][+t]=true); first[n]=a;
      if(p[2]) p[2].split(' ').forEach(r=>{ const m=/^(\d+):(\d+)(\+?)$/.exec(r); page[a]=n; row[a]=+m[1]; x[a]=+m[2]; more[a]=!!m[3]; a++; });
      last[n]=a-1; if(a<6236&&(a===first[n]||!this.lastRow(n,row[a-1])||more[a-1])) last[n]=a; }
    if(a!==6236) throw new Error('rings '+a); for(let n=LAST;n>=FIRST;n--) for(let i=first[n];i<=last[n];i++) this.begin[i]=n; }
  rows(n){ return n<4?6:16; } left(n){ return n<4?226:40; } right(n){ return n<4?842:1036; } top(n,r){ return n<4?698+(r-1)*94:38+r*94.2; }
  lastRow(n,r){ for(let i=r+1;i<this.rows(n);i++) if(!this.title[n][i]) return false; return true; }
  pieces(n,a){ const out=[]; if(n<FIRST||n>LAST||a<this.first[n]||a>this.last[n]) return out; let r=n<4?1:0, r1=this.rows(n)-1, from=this.right(n), to=this.left(n);
    if(a>0&&this.page[a-1]===n){ if(!this.more[a-1]) r=this.row[a-1]+1; else { r=this.row[a-1]; from=this.x[a-1]-RING; } } if(this.page[a]===n){ r1=this.row[a]; to=this.x[a]-RING; }
    for(let i=r;i<=r1;i++){ if(this.title[n][i]) continue; out.push([i===r1?to:this.left(n),this.top(n,i),i===r?from:this.right(n),this.top(n,i)+94]); } return out; }
  words(n,a){ const o=this.pieces(n,a); if(this.page[a]===n&&o.length){ const p=o[o.length-1]; p[0]=this.x[a]+RING; if(p[2]-p[0]<6) o.pop(); } return o; }
  at(n,px,py){ if(n<FIRST||n>LAST) return -1; for(let a=this.first[n];a<=this.last[n];a++) for(const p of this.pieces(n,a)) if(px>=p[0]&&px<=p[2]&&py>=p[1]&&py<=p[3]) return a; return -1; }
}
const NAMES_AR='الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه,الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر,فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة,الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس,التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات,القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'.split(',');
const NAMES='Al-Fatihah,Al-Baqarah,Aal-e-Imran,An-Nisa,Al-Maidah,Al-Anam,Al-Araf,Al-Anfal,At-Taubah,Yunus,Hud,Yusuf,Ar-Rad,Ibrahim,Al-Hijr,An-Nahl,Bani Israil,Al-Kahf,Maryam,Ta-Ha,Al-Anbiya,Al-Hajj,Al-Muminun,An-Nur,Al-Furqan,Ash-Shuara,An-Naml,Al-Qasas,Al-Ankabut,Ar-Rum,Luqman,As-Sajdah,Al-Ahzab,Saba,Fatir,Ya-Sin,As-Saffat,Sad,Az-Zumar,Al-Mumin,Ha-Meem Sajdah,Ash-Shura,Az-Zukhruf,Ad-Dukhan,Al-Jathiyah,Al-Ahqaf,Muhammad,Al-Fath,Al-Hujurat,Qaf,Az-Zariyat,At-Tur,An-Najm,Al-Qamar,Ar-Rahman,Al-Waqiah,Al-Hadid,Al-Mujadilah,Al-Hashr,Al-Mumtahanah,As-Saff,Al-Jumuah,Al-Munafiqun,At-Taghabun,At-Talaq,At-Tahrim,Al-Mulk,Al-Qalam,Al-Haqqah,Al-Maarij,Nuh,Al-Jinn,Al-Muzzammil,Al-Muddaththir,Al-Qiyamah,Ad-Dahr,Al-Mursalat,An-Naba,An-Naziat,Abasa,At-Takwir,Al-Infitar,Al-Mutaffifin,Al-Inshiqaq,Al-Buruj,At-Tariq,Al-Ala,Al-Ghashiyah,Al-Fajr,Al-Balad,Ash-Shams,Al-Lail,Ad-Duha,Alam Nashrah,At-Tin,Al-Alaq,Al-Qadr,Al-Bayyinah,Az-Zilzal,Al-Adiyat,Al-Qariah,At-Takathur,Al-Asr,Al-Humazah,Al-Fil,Quraish,Al-Maun,Al-Kauthar,Al-Kafirun,An-Nasr,Al-Lahab,Al-Ikhlas,Al-Falaq,An-Nas'.split(',');
const PARA=[3,21,39,57,75,93,111,129,147,165,183,201,219,237,255,273,291,309,327,345,363,381,399,417,435,453,471,489,509,529];
/** "Al-Baqarah 1 se 5" (as the server writes it) in the language of the page. */
function label(s,ur){ const m=/^(.+?) (\d+)(?: se (?:(\D.*?) )?(\d+))?$/.exec(s||''); if(!m) return s||''; const nm=x=>{ const i=NAMES.indexOf(x); return ur&&i>=0?NAMES_AR[i]:x; }; return nm(m[1])+' '+m[2]+(m[4]?(ur?' تا ':' to ')+(m[3]?nm(m[3])+' ':'')+m[4]:''); }
root.QuranLib={LENGTH,START,surah,number,fold,sure,Recite,Places,FIRST,LAST,NAMES,NAMES_AR,PARA,label};
})(typeof window!=='undefined'?window:typeof importScripts==='function'?self:module.exports);
