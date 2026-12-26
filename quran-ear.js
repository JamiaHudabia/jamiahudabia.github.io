/* The ear for recitations, the same as in the app (Fbank.java, Follow.java, Tilawat.java, Siyahi.java, Lafz.java of hudabia-apps; keep them equal,
   tools/recite/ear-parity.js compares both). As a script it brings QuranEar; as a worker it listens. The speech model is quran-asr-small by
   Abdou (MIT), run by onnxruntime-web (MIT) inside the browser: the voice never leaves the device. */
(function(root){
// ---- sound -> 80 log-mel values every 10 ms
const BINS=80, STEP=160, LEN=400, FFT=512, WIN=new Float64Array(LEN), COS=new Float64Array(256), SIN=new Float64Array(256), BANK=[];
for(let i=0;i<LEN;i++) WIN[i]=Math.pow(0.5-0.5*Math.cos(2*Math.PI*i/(LEN-1)),0.85); for(let i=0;i<256;i++){ COS[i]=Math.cos(2*Math.PI*i/FFT); SIN[i]=-Math.sin(2*Math.PI*i/FFT); }
{ const mel=f=>1127*Math.log(1+f/700), lo=mel(20), d=(mel(7600)-lo)/(BINS+1); for(let b=0;b<BINS;b++){ const l=lo+b*d, c=l+d, r=c+d, w=[]; for(let i=0;i<256;i++){ const m=mel(16000/FFT*i); if(m>l&&m<r) w.push([i,Math.fround(m<=c?(m-l)/(c-l):(r-m)/(r-c))]); } BANK.push(w); } }
const re=new Float64Array(FFT), im=new Float64Array(FFT);
/** Frame t of a sound: get(k) = sample k as -32768..32767. */
function frame(get,t,out,at){ const o=t*STEP+STEP/2-LEN/2; let sum=0; for(let i=0;i<LEN;i++){ let k=o+i; if(k<0) k=-k-1; re[i]=get(k)/32768; sum+=re[i]; }
  const mean=sum/LEN; let before=re[0]-mean; for(let i=0;i<LEN;i++){ const v=re[i]-mean; re[i]=(v-0.97*before)*WIN[i]; before=v; } re.fill(0,LEN); im.fill(0);
  for(let i=1,j=0;i<FFT;i++){ let bit=FFT>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ const x=re[i]; re[i]=re[j]; re[j]=x; } }
  for(let len=2;len<=FFT;len<<=1) for(let i=0,st=FFT/len;i<FFT;i+=len) for(let k=0;k<len/2;k++){ const a=i+k, b=a+len/2, c=COS[k*st], s=SIN[k*st], x=re[b]*c-im[b]*s, y=re[b]*s+im[b]*c; re[b]=re[a]-x; im[b]=im[a]-y; re[a]+=x; im[a]+=y; }
  for(let b=0;b<BINS;b++){ let e=0; for(const [k,w] of BANK[b]) e+=w*(re[k]*re[k]+im[k]*im[k]); out[at+b]=Math.log(Math.max(e,1.1920929e-7)); } }

// ---- the model's letters against the words of the Quran
const NEW=0, SAID=1, SLIP=2, WRONG=3, MISSED=4, SOON=5, ELSE=6, SEP=30, CAP=5, TALK=2.2, FAR=28, AGAIN=6, LETTERS='ءابتثجحخدذرزسشصضطظعغفقكلمنهوي', SAME={'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ئ':'ي','ی':'ي','ؤ':'و','ة':'ه','ک':'ك'};
function letters(t){ const b=[]; for(const c of t){ const k=LETTERS.indexOf(SAME[c]||c); if(k>=0) b.push(k+1); } return b; }
const letter=k=>k>0&&k<SEP?LETTERS[k-1]:'';
const best=p=>{ let m=0; for(let k=1;k<31;k++) if(p[k]>p[m]) m=k; return m; };
const MILD=Array.from({length:31},(_,k)=>[k]); for(const s of ['تط','ثسص','حه','دض','ذزظ','قك','ءعا']){ const g=[...s].map(c=>LETTERS.indexOf(c)+1); g.forEach(k=>MILD[k]=g); }
function text(p,from,to){ let b='', last=0; for(let t=from;t<to;t++){ const m=best(p[t]); if(m!==last&&m>0) b+=m===SEP?' ':LETTERS[m-1]; last=m; } return b; }
function near(a,b){ const n=a.length, m=b.length; if(Math.abs(n-m)>1) return false; let i=0,j=0; while(i<n&&i<m&&a[i]===b[i]) i++; while(j<n-i&&j<m-i&&a[n-1-j]===b[m-1-j]) j++; const left=Math.max(n,m)-i-j; return left===0||left===1&&Math.max(n,m)>=4; }
class Follow{
  constructor(txt){ const words=this.words=[], first=this.first=new Int32Array(6237); let a=0; for(const l of txt.split(/\r?\n/)){ if(!/^\d/.test(l)) continue; const p=l.indexOf('|'), q=l.indexOf('|',p+1), open=l.slice(p+1,q)==='1'&&!l.startsWith('1|')&&!l.startsWith('9|'); first[a++]=words.length; let n=0; for(const w of l.slice(q+1).split(' ')){ const b=letters(w); if(b.length&&!(open&&n++<4)) words.push(b); } }
    if(a!==6236) throw new Error('ayahs '+a); first[a]=words.length; const y=this.ayah=new Int32Array(words.length); for(let i=0;i<6236;i++) y.fill(i,first[i],first[i+1]); }
  // the places of the Quran that go on after the same two words
  alike(w){ if(w<2) return []; if(!this.pairs){ const m=this.pairs=new Map(), W=this.words; for(let i=2;i<W.length;i++){ const k=W[i-2].join()+'|'+W[i-1].join(), l=m.get(k); if(l) l.push(i); else m.set(k,[i]); } } const l=this.pairs.get(this.words[w-2].join()+'|'+this.words[w-1].join())||[]; return l.filter(x=>x!==w).slice(0,64); }
  ayahOf(w){ return this.ayah[Math.max(0,Math.min(this.words.length-1,w))]; }
  path(p,from,to,at,lo,hi,mild){ const T=to-from, K=hi-lo+1, words=this.words, base=new Int32Array(K+1); if(T<1) return []; for(let k=0;k<K;k++) base[k+1]=base[k]+2*words[lo+k].length;
    const n=base[K]+1, skip=new Int32Array(K+1), INF=1e9; for(let k=0;k<K;k++) skip[k+1]=skip[k]+15+22*Math.min(5,words[lo+k].length);
    let prev=new Float32Array(n), cur=new Float32Array(n); const exit=new Float32Array(K+1), loss=new Float32Array(31), back=new Int32Array(T*n); let lastBest=0; const fromS=k=>k>0&&prev[base[k]-1]<prev[base[k]]?base[k]-1:base[k];
    for(let t=0;t<T;t++){ const q=p[from+t], m=best(q), top=q[m], b=t*n; for(let k=0;k<31;k++) loss[k]=Math.min(CAP,top-q[k]);
      const between=Math.min(loss[0],loss[SEP],m===0||m===SEP?0:m===lastBest?0.5:TALK), inside=Math.min(loss[0],loss[SEP]+0.5); lastBest=m;
      if(t===0){ exit.fill(INF); prev.fill(INF); if(at<0) for(let k=0;k<=K;k++) exit[k]=prev[base[k]]=k*0.05; else { exit[at-lo]=0; prev[base[at-lo]]=0; } } else for(let k=0;k<=K;k++) exit[k]=Math.min(prev[base[k]],k>0?prev[base[k]-1]:INF);
      let ahead=INF, any=INF, aK=-1, yK=-1;
      for(let k=0;k<=K;k++){ const s=base[k]; let v=prev[s], w=s; if(k>0&&prev[s-1]<v){ v=prev[s-1]; w=s-1; } if(aK>=0&&ahead+5+skip[k]/10<v){ v=ahead+5+skip[k]/10; w=fromS(aK); } cur[s]=v+between; back[b+s]=w;
        if(yK>=0&&any+FAR+between<cur[s]){ cur[s]=any+FAR+between; back[b+s]=fromS(yK); } if(exit[k]-skip[k]/10<ahead){ ahead=exit[k]-skip[k]/10; aK=k; } if(exit[k]<any){ any=exit[k]; yK=k; } }
      let behind=INF, bK=-1; for(let k=K;k>=0;k--){ const s=base[k]; if(bK>=0&&behind+AGAIN-k*0.12+between<cur[s]){ cur[s]=behind+AGAIN-k*0.12+between; back[b+s]=fromS(bK); } if(exit[k]+k*0.12<behind){ behind=exit[k]+k*0.12; bK=k; } }
      for(let k=0;k<K;k++){ const w=words[lo+k]; for(let i=0;i<w.length;i++){ const s=base[k]+1+2*i; let c=loss[w[i]]; if(mild) for(const g of MILD[w[i]]) c=Math.min(c,loss[g]+0.4);
          let v=prev[s], f=s; if(prev[s-1]<v){ v=prev[s-1]; f=s-1; } if(i>0){ if(w[i]!==w[i-1]&&prev[s-2]<v){ v=prev[s-2]; f=s-2; } } else if(k>0&&prev[s-2]<v&&w[0]!==words[lo+k-1][words[lo+k-1].length-1]){ v=prev[s-2]; f=s-2; }
          cur[s]=v+c; back[b+s]=f; if(i<w.length-1){ let x=prev[s+1], g=s+1; if(prev[s]<x){ x=prev[s]; g=s; } cur[s+1]=x+inside; back[b+s+1]=g; } } }
      const x=prev; prev=cur; cur=x; }
    let s=0; for(let i=1;i<n;i++) if(prev[i]<prev[s]) s=i; const st=new Int32Array(T); for(let t=T-1;t>=0;t--){ st[t]=s; s=back[t*n+s]; }
    const out=[]; let now=null, k=0, talk=0, lastWord=-1, was=0, lLoss=0, li=-1, lFrom=0;
    const close=t=>{ if(li<0||lLoss<2.5||now.slip>=0) return; now.slip=li; let h=0, v=-1e9; for(let i=lFrom;i<t;i++){ const m=best(p[from+i]); if(m!==0&&m!==SEP&&p[from+i][m]>v){ v=p[from+i][m]; h=m; } } now.heard=h; };
    for(let t=0;t<T;t++){ const z=st[t]; while(k>0&&base[k]>z) k--; while(k<K&&base[k+1]<=z) k++; const q=p[from+t], m=best(q);
      if(z===base[k]){ if(now){ close(t); now.to=from+t; lastWord=now.word; now=null; li=-1; } if(m!==0&&m!==SEP&&m!==was) talk++; was=m; continue; }
      const i=(z-base[k]-1)>>1, on=(z-base[k]-1)%2===0; if(!now||now.word!==lo+k||(i===0&&on&&li>0)){ if(now){ close(t); now.to=from+t; lastWord=now.word; } now={word:lo+k,from:from+t,to:0,loss:0,slip:-1,heard:0,whole:false,letters:0,talk,before:lastWord}; talk=0; li=-1; out.push(now); }
      if(on&&i!==li){ close(t); li=i; lFrom=t; lLoss=0; } let c; const w=words[now.word]; if(on){ c=Math.min(CAP,q[m]-q[w[i]]); if(mild) for(const g of MILD[w[i]]) c=Math.min(c,Math.min(CAP,q[m]-q[g])+0.4); lLoss=t===lFrom?c:Math.min(lLoss,c); now.letters=Math.max(now.letters,i+1); if(i===w.length-1) now.whole=true; } else c=Math.min(CAP,q[m]-Math.max(q[0],q[SEP]));
      now.loss+=c; now.to=from+t+1; was=m; }
    if(now) close(T); return out; }
  judge(s){ const n=this.words[s.word].length, bad=s.loss/CAP; if(bad<0.7) return SAID; if(n<=2) return bad<1.6?SAID:bad<2.3?SLIP:WRONG; return bad/n<0.3?(s.slip>=0?SLIP:SAID):bad/n<0.5?SLIP:WRONG; }
}

// ---- the follower
const LEAD=120, PAUSE=45, BACK=60, AHEAD=40, AWAY=6, f32=Math.fround;
const opening=t=>/شيطان|رجيم|بسم|رحمن/.test(t.replace(/ /g,''));      // "I seek refuge...", "In the name of Allah..." before a test
class Tilawat{
  constructor(f,search,at,nearA){ Object.assign(this,{f,search,at,near:nearA,mild:true,state:new Map(),fresh:true,lost:'',have:0,voiced:-1,floor:1e9,peak:0,begin:0,cut:0,speaking:false,same:'',sameSince:0,past:'',doubts:[],stay:true,lock:false,low:0,high:1e9,run:0,soonW:-1,strayed:false,gone:-1,awayNext:-1,awayGood:0}); }
  sound(rms){ this.floor=Math.min(this.floor*1.0006+1e-7,Math.max(rms,2e-4)); this.peak=Math.max(this.peak*0.9985,rms);
    if(rms>this.floor*1.8+0.13*Math.max(0,this.peak-this.floor)&&rms>1.5e-3){ if(!this.speaking){ this.speaking=true; this.begin=Math.max(this.have-45,this.voiced<0?0:this.voiced+5); this.cut=this.begin; } this.voiced=this.have; } this.have++; }
  window(){ const d=this.doubts[0]; if(d) return [Math.max(0,d.from-35),Math.min(this.have,d.to+25),2]; if(!this.speaking||this.voiced-this.begin<15){ if(this.speaking&&this.have-this.voiced>PAUSE) this.speaking=false; return null; }
    const from=Math.max(this.begin,this.cut-LEAD); if(this.have-this.voiced>=PAUSE) return [from,Math.min(this.have,this.voiced+18),1]; return this.have-from<30?null:[from,this.have,0]; }
  tell(out,word,s,slip,heard){ const old=this.state.get(word); if(old!==undefined&&(old===s||old===SAID)) return; this.state.set(word,s); this.fresh=false; if(s===SAID){ this.run++; this.strayed=false; this.awayNext=-1; } out.push({word,state:s,slip,heard,from:0,to:0}); }
  seek(w){ this.doubts=[]; this.run=0; this.strayed=false; this.awayNext=-1; this.at=w; this.near=this.f.ayahOf(w); this.fresh=true; this.lost=''; this.cut=Math.max(this.cut,this.begin); }
  // a test: only the words low..high count, and nothing said elsewhere in the Quran moves the place
  held(){ return this.lock?!this.fresh:this.stay&&this.run>=3; }
  jump(w,low,high){ this.seek(w); Object.assign(this,{low,high,lock:true,soonW:-1,gone:-1,past:'',same:'',speaking:false}); this.state.clear(); this.voiced=this.begin=this.cut=this.have; }
  hear(p,w){ const out=[], f=this.f; if(w[2]===2){ this.again(p,this.doubts.shift(),out); return out; } let end=w[2]===1; const T=p.length, from=Math.max(0,Math.min(T,Math.trunc((this.cut-w[0])/4))); if(end) this.speaking=false;
    if(this.at<0&&!this.find(p,from,end,out)) return out; const run=()=>f.path(p,from,T,this.at,Math.max(this.lock?this.low:0,this.at-BACK),Math.min(this.lock?this.high:f.words.length-1,this.at+AHEAD),this.mild); if(this.lock&&(this.at>this.high||this.at+AHEAD<this.low)){ this.begin=this.cut=Math.max(this.cut,w[1]-30); return out; } let path=run();
    let stray=0, away=this.strayed?this.gone:-1; for(let t=from,k=-1;t<T;t++){ const m=best(p[t]); if(m!==k&&m>0&&m<30) stray++; k=m; } for(const s of path) if(f.judge(s)<WRONG) stray-=f.words[s.word].length;
    if(stray>=12&&(end||T-from>75)){ const heard=text(p,from,T), here=f.ayahOf(this.at), hits=this.search.find(heard,here); if(root.QuranLib.sure(hits,heard)&&(hits[0].ayah<here-1||hits[0].ayah>here+1)){ const there=this.place(p,from,hits[0]); if(this.lock){ if(away<0&&!this.fresh) away=there; } else if(this.stay&&this.run>=3&&!this.alike(there,this.at,this.run)){ if(away<0) away=there; } else { this.at=-1; this.near=hits[0].ayah; this.run=0; if(!this.find(p,from,end,out)) return out; path=run(); } } }
    const all=text(p,from,T); if(all!==this.same){ this.same=all; this.sameSince=w[1]; } const stuck=!end&&w[1]-this.sameSince>=100&&path.length>0&&path[path.length-1].whole; if(stuck) end=true;
    const earlier=this.past.trim().split(/ +/); if(end) this.past=this.past.length>300?all:this.past+' '+all; let sure=-1, next=this.at, seen=w[0], stop=from;
    for(let i=0;i<path.length;i++){ const s=path[i], last=i===path.length-1; let due=s.before>=0?s.before+1:this.at; if(!s.whole&&!(end&&last&&s.letters>=3&&s.letters===f.words[s.word].length-1)){ if(last&&!end&&s.word===due&&away<0) this.soon(out,s); break; } const after=T-s.to; if(last&&after<4&&!end){ if(s.word===due&&away<0) this.soon(out,s); break; }
      const v=f.judge(s), settled=end||!last&&after>=12; if(away>=0&&(s.word!==due||v!==SAID)) break; const goesOn=this.held()&&s.word!==due;
      if(s.word<due){ const g=this.good(path,i); if(goesOn&&due-s.word>2&&f.first[f.ayahOf(s.word)]!==s.word&&this.alike(s.word,due,1)&&!this.alike(s.word,due,this.run)){ if(g>=3||end&&g>=2) away=s.word; break; } if(!end&&path.length-i<4) break; if(goesOn&&s.word<this.low&&g<6) break; }
      else if(goesOn&&!this.fresh&&(s.word-due>AWAY||s.word-due>=2&&this.alike(s.word,due,1))){ if(!settled) break; const g=this.good(path,i), z=path[path.length-1].word;
        if(this.alike(s.word,due,this.run)){ for(let x=s.word-this.run;x<s.word;x++) this.tell(out,x,SAID,-1,0); s.before=s.word-1; due=s.word; this.run=0; }
        else { const sum=(this.awayNext>=0&&Math.abs(s.word-this.awayNext)<=3?this.awayGood:0)+g; if(sum<14||s.word<this.low||z>this.high){ if(g>=3||end&&g>=2){ away=s.word; if(end){ this.awayNext=z+1; this.awayGood=sum; } } break; } } }
      if(s.word>due&&this.fresh){ if(!settled&&v!==SAID) break; } else if(s.word>due){ if(!settled){ if(v===SAID) this.tell(out,s.word,v,-1,0); break; } this.doubt(w,path,i,due,s.word-1-this.known(earlier,due,s.word-1,out),s.talk>=3?WRONG:MISSED,-1,0); }
      if(v===SAID) this.tell(out,s.word,v,-1,0); else if(settled) this.doubt(w,path,i,s.word,s.word,v,s.slip,s.heard); else break; if(v!==SAID||s.word>=next){ next=s.word+1; seen=w[0]+s.to*4; if(v===SAID) stop=s.to; } if(settled) sure=i; }
    if(this.held()&&away<0&&!this.strayed&&T-stop>=12) away=this.drift(p,stop,T,next);
    if((this.held()||this.lock&&!opening(all))&&away<0&&end&&!stuck&&stray>=10&&next===this.at&&!this.state.has(next)) this.doubts.push({first:next,last:next,v:WRONG,slip:-1,heard:0,from:Math.max(this.begin,w[1]-1000),to:w[1]});
    if(away>=0&&!this.strayed){ this.strayed=true; this.gone=away; const n=out.length; this.tell(out,next,WRONG,-1,0); if(out.length>n){ out[n].from=seen; out[n].to=this.have; } out.push({word:away,state:ELSE,slip:-1,heard:0,from:0,to:0}); } if(end) this.strayed=false;
    if(sure>=0){ const s=path[sure]; if(end){ this.at=Math.min(f.words.length-1,s.word+1); if(stuck){ this.begin=this.cut=Math.max(this.cut,w[1]-25); this.same=''; } } else { this.at=s.word; this.cut=w[0]+s.from*4; } }
    else if(stuck){ this.begin=this.cut=Math.max(this.cut,w[1]-25); this.same=''; }
    if(!end&&this.have-this.cut>1100) this.cut=this.have-700; return out; }
  soon(out,s){ const n=this.f.words[s.word].length; if(this.soonW===s.word||this.state.has(s.word)||s.talk>1||s.letters<Math.min(n,Math.max(2,(n+1)>>1))||s.loss>2) return; this.soonW=s.word; out.push({word:s.word,state:SOON,slip:-1,heard:0,from:0,to:0}); }
  drift(p,a,T,due){ const c=this.f.alike(due); if(!c.length) return -1; let b=-1, most=this.went(p,a,T,due)+1; for(const x of c){ const g=this.went(p,a,T,x); if(g>most||g===most&&b>=0&&Math.abs(x-due)<Math.abs(b-due)){ most=g; b=x; } } return b; }
  went(p,a,T,x){ const f=this.f; let n=0, l=0; for(const s of f.path(p,a,T,x,x,Math.min(f.words.length-1,x+7),this.mild)){ if(s.word!==x+n||!s.whole||s.talk>1||f.judge(s)!==SAID) break; n++; l+=f.words[s.word].length; } return n>=2&&l>=6?l:n===1&&l>=5?1:0; }
  alike(a,b,n){ const W=this.f.words; for(let j=1;j<=n;j++) if(a-j<0||b-j<0||!near(W[a-j],W[b-j])) return false; return true; }
  good(path,i){ let n=0; for(let j=i;j<path.length&&path[j].whole&&(j===i||path[j].word===path[j-1].word+1);j++) if(this.f.judge(path[j])===SAID) n++; return n; }
  place(p,from,h){ const f=this.f, a=f.first[h.ayah], z=Math.min(f.words.length-1,f.first[Math.min(6236,h.end+1)]+3), q=f.path(p,from,p.length,-1,a,Math.max(z,Math.min(f.words.length-1,a+12)),true); return q.length?q[0].word:a; }
  known(heard,first,last,out){ let n=0; if(last-first>=3) for(let i=heard.length-1;i>=0&&last-n>=first&&near(letters(heard[i]),this.f.words[last-n]);i--) n++; if(n<2) return 0; for(let x=last-n+1;x<=last;x++) this.tell(out,x,SAID,-1,0); return n; }
  doubt(w,path,i,first,last,v,slip,heard){ for(let x=first;x<=last;x++){ const old=this.state.get(x); if(old!==undefined&&(old===SAID||old===v)&&first===last) return; } if(last<first) return; const a=path[Math.max(0,i-1)], z=path[Math.min(path.length-1,i+(first===path[i].word?1:0))]; this.doubts.push({first,last,v,slip,heard,from:last-first<3?w[0]+a.from*4:Math.max(this.begin,w[1]-1000),to:w[0]+z.to*4}); }
  again(p,d,out){ const f=this.f, got={}; for(const s of f.path(p,0,p.length,-1,Math.max(0,d.first-4),Math.min(f.words.length-1,d.last+4),this.mild)) if(s.word>=d.first&&s.word<=d.last&&s.whole) got[s.word]=f.judge(s);
    for(let x=d.first;x<=d.last;x++){ const g=got[x]||0, n=out.length; if(g===SAID) this.tell(out,x,g,-1,0); else this.tell(out,x,g===SLIP?g:d.v,d.slip,d.heard); if(out.length>n){ out[n].from=d.from; out[n].to=d.to; } } }
  find(p,from,end,out){ const f=this.f, now=text(p,from,p.length), heard=this.lost+' '+now, hits=this.search.find(heard,this.near); let b=null; if(hits.length){ b=hits.find(h=>h.score>=hits[0].score-0.08&&Math.abs(h.ayah-this.near)<=12)||hits[0]; const close=b.score>=0.85&&Math.abs(b.ayah-this.near)<=12; if(!close&&!root.QuranLib.sure(hits,heard)) b=null; }
    if(!b){ if(end) this.lost=heard.length>160?now:heard; return false; } const a=f.first[b.ayah], z=Math.min(f.words.length-1,f.first[Math.min(6236,b.end+1)]+3), path=f.path(p,from,p.length,-1,a,Math.max(z,Math.min(f.words.length-1,a+12)),true); if(!path.length) return false;
    this.at=path[0].word; this.near=b.ayah; this.run=0; out.push({word:this.at,state:NEW,slip:-1,heard:0,from:0,to:0}); if(this.lost) for(let x=a;x<this.at;x++) this.tell(out,x,SAID,-1,0); this.lost=''; return true; }
}

// ---- where the words stand, and their ink
const W=1080, H=1640;
class Lafz{ constructor(txt){ this.first=[]; this.ayah=new Int32Array(6237); this.pages=[]; let word=0; for(const l of txt.split(/\r?\n/)){ if(!l||l[0]==='#') continue; if(l[0]==='@'){ l.slice(1).trim().split(' ').forEach((c,a)=>this.ayah[a+1]=this.ayah[a]+ +c); continue; } const r=l.split('|'), n=+r[0], out=[]; this.first[n]=word; for(let i=1;i<r.length;i++) for(const t of r[i].trim().split(' ')){ if(!t) continue; const m=/^(\d+)([-<])(-?\d+)$/.exec(t); out.push([word,i-1,+m[3],+m[1]]); if(m[2]==='-') word++; } this.pages[n]=out; } this.first[550]=word; if(word!==77433||this.ayah[6236]!==word) throw new Error('words '+word); }
  ayahOf(w){ let a=0,z=6235; while(a<z){ const m=(a+z+1)>>1; if(this.ayah[m]<=w) a=m; else z=m-1; } return a; } pageOf(w){ let a=2,z=549; while(a<z){ const m=(a+z+1)>>1; if(this.first[m]<=w) a=m; else z=m-1; } return a; } }
const rowOf=(n,y)=>{ const r=n<4?(y<698?(y>604?0:-1):1+Math.trunc((y-698)/94)):Math.floor((y-38)/94.2); return r<(n<4?6:16)?r:-1; }, rule=(n,y)=>{ const at=n<4?(y-698)/94:(y-38)/94.2, off=(at-Math.round(at))*94; return off>-3.5&&off<5.5; };
/** px = RGBA of the page picture (1080 x 1640) -> [{word,x,y,w,h,paper:[r,g,b],cover,ink,line}]. The same as Siyahi.java of the app. line = the ruled line behind the cover, to be drawn again on top of it (null = none). */
const circle=(size,w,h)=>size>=100&&w>=22&&w<=33&&h>=20&&h<=29, median=v=>v.sort((a,b)=>a-b)[v.length>>1];
function readInk(px,n,words,places){ const lo=i=>Math.min(px[4*i],px[4*i+1],px[4*i+2]), hi=i=>Math.max(px[4*i],px[4*i+1],px[4*i+2]), dark=i=>{ const a=lo(i); return a<95||a<170&&hi(i)-a>70; };
  const ry=[], ra=[], rb=[], par=[], root_=i=>{ while(par[i]!==i) i=par[i]=par[par[i]]; return i; }; let lineFrom=0; const xa=n<4?0:59, xz=n<4?W:1024, ya=n<4?0:41, yz=n<4?H:1545, num=new Map();
  for(let y=ya;y<yz;y++){ const f=ry.length, o=y*W; for(let x=xa;x<xz;){ if(!dark(o+x)){ x++; continue; } const a=x; while(x<xz&&dark(o+x)) x++; if(x-a>120&&n>3&&rule(n,y)) continue; par.push(ry.length); ry.push(y); ra.push(a); rb.push(x); }
    for(let i=lineFrom,j=f;i<f&&j<ry.length;){ if(ry[i]===y-1&&ra[i]<=rb[j]&&ra[j]<=rb[i]){ const a=root_(i), b=root_(j); if(a!==b) par[Math.max(a,b)]=Math.min(a,b); } if(rb[i]<rb[j]) i++; else j++; } lineFrom=f; }
  const N=ry.length, x0=new Int32Array(N).fill(W), x1=new Int32Array(N), y0=new Int32Array(N).fill(H), y1=new Int32Array(N), size=new Int32Array(N), own=new Int32Array(N).fill(-1), oth=new Int32Array(N).fill(-1), cut=new Int32Array(N);
  for(let i=0;i<N;i++){ const k=root_(i); x0[k]=Math.min(x0[k],ra[i]); x1[k]=Math.max(x1[k],rb[i]-1); y0[k]=Math.min(y0[k],ry[i]); y1[k]=Math.max(y1[k],ry[i]); size[k]+=rb[i]-ra[i]; }
  const rim=n<4?24:2, ring=(r,cx)=>{ let d=9999; for(let a=Math.max(0,places.first[n]-1);a<=places.last[n];a++) if(places.page[a]===n&&places.row[a]===r) d=Math.min(d,Math.abs(places.x[a]-cx)); return d; }, topOf=r=>n<4?698+(r-1)*94:Math.trunc(38+r*94.2);
  const nearest=(r,cx)=>{ let a=-1,d=9999; for(let i=Math.max(0,places.first[n]-1);i<=places.last[n];i++) if(places.page[i]===n&&places.row[i]===r&&Math.abs(places.x[i]-cx)<d){ d=Math.abs(places.x[i]-cx); a=i; } return a; };
  const beside=(r,x)=>{ let b=-1,g=9999; for(let j=0;j<words.length;j++) if(words[j][1]===r){ const d=Math.max(0,words[j][2]-x,x-words[j][3]); if(d<g){ g=d; b=j; } } return b; };
  const nearInk=(x,y)=>{ const o=Math.round(y)*W+Math.round(x); return o>W&&o<W*H-W-1&&(dark(o)||dark(o-1)||dark(o+1)||dark(o-W)||dark(o+W)); };
  const seek=(rx,from,to)=>{ let at=-1,most=0; for(let y=from;y<=to;y++) for(let d=-2;d<=2;d++){ let hit=0; for(let i=0;i<40;i++){ const t=i*Math.PI/20; if(nearInk(rx+d+14*Math.cos(t),y+12.5*Math.sin(t))) hit++; } if(hit>most){ most=hit; at=y; } } return most<30?-1:at; };
  const rings=new Map(); for(let k=0;k<N;k++){ if(par[k]!==k||!circle(size[k],x1[k]-x0[k],y1[k]-y0[k])) continue; const cy=(y0[k]+y1[k])>>1, r=rowOf(n,cy), cx=(x0[k]+x1[k])>>1; if(r<0||ring(r,cx)>4) continue; const a=nearest(r,cx); rings.set(a,Math.max(rings.has(a)?rings.get(a):-9999,cy-topOf(r))); }
  for(let k=0;k<N;k++){ if(par[k]!==k||size[k]<3||x0[k]<places.left(n)-rim||x1[k]>places.right(n)+rim+4||y1[k]-y0[k]>125||x1[k]-x0[k]>700||(y1[k]-y0[k]<3&&x1[k]-x0[k]>40)) continue; const r=rowOf(n,(y0[k]+y1[k])>>1), cx=(x0[k]+x1[k])>>1; if(r<0) continue; const off=ring(r,cx), low=((y0[k]+y1[k])>>1)-topOf(r); let under=false; if(off<19&&!circle(size[k],x1[k]-x0[k],y1[k]-y0[k])){ const z=rings.get(nearest(r,cx)); under=z!==undefined&&low>=z+(z<=33?14:30); }
    if(off<19&&!under&&(low<46||off<7||off<14&&size[k]<100&&low<73)){ if(low>=46&&low<73&&size[k]<130&&x1[k]-x0[k]<24){ const a=nearest(r,cx), b=num.get(a)||[H,0]; b[0]=Math.min(b[0],y0[k]); b[1]=Math.max(b[1],y1[k]); num.set(a,b); } continue; } let b=-1, sc=-1e9;
    words.forEach((w,i)=>{ if(w[1]!==r) return; const over=Math.min(x1[k],w[3])-Math.max(x0[k],w[2]); let s=over>=0?over:over*3; const mid=Math.abs(cx-(w[2]+w[3])/2); if(size[k]<150) s=-(cx<w[2]?w[2]-cx:cx>w[3]?cx-w[3]:0)-mid*0.02; else s-=mid*0.05; if(s>sc){ sc=s; b=i; } }); if(b<0) continue; own[k]=b;
    if(size[k]>=150) for(let i=Math.max(0,b-1);i<=Math.min(words.length-1,b+1);i++){ if(i===b||words[i][1]!==r) continue; const w=words[i], c=words[b], over=Math.min(x1[k],w[3])-Math.max(x0[k],w[2]), alone=i<b?w[3]-Math.max(c[3],w[2]):Math.min(c[2],w[3])-w[2]; if(over>12&&over>(w[3]-w[2])*0.45&&alone>(w[3]-w[2])*0.5&&x1[k]-x0[k]>(c[3]-c[2])*0.8&&(i<b?x1[k]>c[3]+10:x0[k]<c[2]-10)){ oth[k]=i; cut[k]=(i<b?w[2]+c[3]:c[2]+w[3])>>1; } } }
  let who=new Int16Array(W*H); for(let i=0;i<N;i++){ const k=root_(i), o=ry[i]*W; if(own[k]<0){ if(size[k]>=3) who.fill(-1,o+ra[i],o+rb[i]); continue; } for(let x=ra[i];x<rb[i];x++) who[o+x]=(oth[k]>=0&&(oth[k]<own[k]?x>cut[k]:x<cut[k])?oth[k]:own[k])+1; }
  // a letter that grew together with a ring: the ring stays, the letter goes with its word
  for(let k=0;k<N;k++){ const w=x1[k]-x0[k], h=y1[k]-y0[k]; if(par[k]!==k||own[k]>=0||size[k]<180||(w<35&&h<32)||w>200||h>90) continue; const cy=(y0[k]+y1[k])>>1, r=rowOf(n,cy), cx=(x0[k]+x1[k])>>1; if(r<0) continue; const a=nearest(r,cx); if(a<0||Math.abs(places.x[a]-cx)>=19) continue; const rx=places.x[a], at=seek(rx,y0[k]+9,y1[k]-9); if(at<0) continue;
    for(let i=0;i<N;i++) if(root_(i)===k) for(let x=ra[i],y=ry[i];x<rb[i];x++){ const dx=(x-rx)/17.5, dy=(y-at)/15.5; if(dx*dx+dy*dy<=1||(y<at-12&&Math.abs(x-rx)<17)) continue; const b=beside(r,x); if(b>=0) who[y*W+x]=b+1; } }
  // a ring that touches a letter stays all the same
  const found=new Set(rings.keys()), disc=(rx,cy)=>{ for(let y=-16;y<=16;y++) for(let x=-18;x<=18;x++) if(x*x/324+y*y/256<=1&&rx+x>0&&rx+x<W){ const o=(cy+y)*W+rx+x; if(dark(o)) who[o]=-1; } };
  for(let a=Math.max(0,places.first[n]-1);a<=places.last[n];a++){ if(places.page[a]!==n||rings.has(a)) continue; const t=topOf(places.row[a]), cy=seek(places.x[a],t+14,t+76); if(cy<0) continue; found.add(a); disc(places.x[a],cy); }
  num.forEach((b,a)=>{ if(found.has(a)) return; const rx=places.x[a], cy=(b[0]+b[1])>>1; for(let y=-16;y<=16;y++) for(let x=-18;x<=18;x++) if(x*x/324+y*y/256<=1&&rx+x>0&&rx+x<W){ const o=(cy+y)*W+rx+x; if(dark(o)) who[o]=-1; } });
  // the lines between the rows: the usual darkness of every height that belongs to one
  const line=new Uint8Array(H); for(let r=0;r<=16;r++){ if(n<4?r>6:r===0||r===16) continue; const at=Math.round(n<4?698+r*94:38+r*94.2), v=[]; for(let i=0;i<13;i++){ const q=[]; for(let x=n<4?240:64;x<(n<4?830:1016)&&q.length<240;x+=4) q.push(lo((at-5+i)*W+x)); v.push(median(q)); } const d=v.filter(x=>x<244).length; if(v[0]<248||v[1]<244||v[11]<244||v[12]<248||d<1||d>6) continue; v.forEach((x,i)=>{ if(x<244) line[at-5+i]=Math.max(1,x); }); }
  const fa=n<4?1:58, fz=n<4?W-1:1023, ga=n<4?1:41, gz=n<4?H-1:1545;            // the frame is never touched
  for(let st=0;st<5;st++){ const to=who.slice(); for(let y=ga;y<gz;y++){ const ru=!line[y]&&rule(n,y); for(let o=y*W+fa,e=y*W+fz;o<e;o++){ if(who[o]!==0) continue; const v=who[o-1]>0?who[o-1]:who[o+1]>0?who[o+1]:who[o-W]>0?who[o-W]:who[o+W]; if(v>0){ const a=lo(o); if((st>2||a<253)&&!(ru&&hi(o)-a<14)) to[o]=v; } } } who=to; }
  if(n>3){
    // pale crumbs that belong to no letter go with the nearest word: on an empty page they would be seen
    for(let r=0;r<16;r++){ const t=Math.round(38+r*94.2), v=[]; for(let y=t+8;y<t+90&&v.length<2000;y+=4) for(let x=70;x<1010&&v.length<2000;x+=10) v.push(lo(y*W+x)); v.sort((a,b)=>a-b); if(v[Math.trunc(v.length*4/5)]<250) continue;
      for(let y=Math.max(44,t);y<Math.min(1543,t+95);y++) for(let x=62;x<1019;x++){ const o=y*W+x; if(who[o]!==0||lo(o)>=(line[y]?line[y]-22:236)) continue; let sign=false; for(let b=-4;b<=4&&!sign;b++) for(let a=-4;a<=4;a++) if(who[o+b*W+a]===-1){ sign=true; break; } if(sign) continue; const w=beside(r,x); if(w<0) continue; for(let b=-1;b<=1;b++) for(let a=-1;a<=1;a++) if(who[o+b*W+a]===0) who[o+b*W+a]=w+1; } }
    // where a shaded row meets a white one: the line stays, and what reaches over it gets the paper of the side it lies on
    for(let r=1;r<16;r++){ const at=Math.round(38+r*94.2), v=[]; for(let i=0;i<25;i++){ const q=[]; for(let x=64;x<1016&&q.length<240;x+=4) q.push(lo((at-12+i)*W+x)); q.sort((a,b)=>a-b); v.push(q[Math.trunc(q.length*3/4)]); } if(Math.abs(v[1]-v[23])<15||Math.min(v[1],v[23])<150) continue; const d=Math.min(v[1],v[23])-25; let a=-1,z=-1; for(let i=7;i<19;i++) if(v[i]<d){ if(a<0) a=i; z=i; } if(a<0||z-a>5) continue;
      for(let i=0;i<25;i++) for(let x=58,o=(at-12+i)*W+58;x<1023;x++,o++){ if(who[o]<=0) continue; if(i>=a&&i<=z){ who[o]=0; continue; } const side=i<a?r-1:r; if(words[who[o]-1][1]!==side) who[o]=beside(side,x)+1; } }
  }
  const ax=words.map(()=>W), bx=words.map(()=>-1), ay=words.map(()=>H), by=words.map(()=>-1); for(let y=0,o=0;y<H;y++) for(let x=0;x<W;x++,o++){ const k=who[o]-1; if(k>=0){ if(x<ax[k]) ax[k]=x; if(x>bx[k]) bx[k]=x; if(y<ay[k]) ay[k]=y; if(y>by[k]) by[k]=y; } }
  return words.map((w,i)=>{ if(bx[i]<0) return {word:w[0],x:w[2],y:0,w:0,h:0}; const p={word:w[0],x:ax[i],y:ay[i],w:bx[i]-ax[i]+1,h:by[i]-ay[i]+1}; p.cover=new Uint8Array(p.w*p.h); p.ink=new Uint8Array(p.w*p.h); let r=0,g=0,b=0,c=0; for(let y=0;y<p.h;y++){ const ru=rule(n,p.y+y); for(let x=0;x<p.w;x++){ const o=(p.y+y)*W+p.x+x; if(who[o]===i+1){ if(line[p.y+y]) (p.line=p.line||new Uint8Array(p.w*p.h))[y*p.w+x]=255-line[p.y+y]; p.cover[y*p.w+x]=255; p.ink[y*p.w+x]=Math.max(0,Math.min(255,(250-lo(o))*1.25)); } else if(who[o]===0&&lo(o)>150&&!ru){ r+=px[4*o]; g+=px[4*o+1]; b+=px[4*o+2]; c++; } } } p.paper=c?[r/c|0,g/c|0,b/c|0]:[255,255,255]; return p; }); }

root.QuranEar={frame,Follow,Tilawat,Lafz,readInk,letter,letters,NEW,SAID,SLIP,WRONG,MISSED,SOON,ELSE};
if(typeof importScripts!=='function'||typeof document!=='undefined') return;

// ---- worker: hears, asks the model, tells the page
importScripts('quran-lib.js','quran/ear/ort/ort.wasm.min.js');
const SIZE=36081762, SHA='88f9df290d57b8890275d79187b77515aeeb12626a42bc76cbd0f8bfcaff00f0', FILE='quran/ear/1/quran-asr-small.int8.onnx', SEC=32;
let follow=null, search=null, session=null, til=null, busy=false, on=false, lastRun=0, lastTo=0, bounds=[0,1e9]; const snd=new Int16Array(16000*SEC), feats=new Float32Array(100*SEC*BINS); let got=0, fr=0, rate=16000, pos=0, tail=[], fir=null;
async function model(){ let c=null; try{ c=await caches.open('quran-ear-1'); const h=await c.match(FILE); if(h){ const b=await h.arrayBuffer(); if(b.byteLength===SIZE) return b; } }catch(e){}
  const r=await fetch(FILE); if(!r.ok) throw new Error('HTTP '+r.status); const rd=r.body.getReader(), all=new Uint8Array(SIZE); let n=0; for(;;){ const {done,value}=await rd.read(); if(done) break; if(n+value.length>SIZE) throw new Error('size'); all.set(value,n); n+=value.length; postMessage({t:'progress',p:n/SIZE}); }
  const d=[...new Uint8Array(await crypto.subtle.digest('SHA-256',all))].map(x=>x.toString(16).padStart(2,'0')).join(''); if(n!==SIZE||d!==SHA) throw new Error('not the file we expect'); if(c) try{ await c.put(FILE,new Response(all.slice().buffer)); }catch(e){} return all.buffer; }
async function init(){ if(!follow){ const t=await (await fetch('quran/ayat/quran-uthmani.txt')).text(); follow=new Follow(t); search=new root.QuranLib.Recite(t); }
  if(!session){ ort.env.wasm.wasmPaths=new URL('quran/ear/ort/',location.href).href; ort.env.wasm.numThreads=Math.min(4,self.crossOriginIsolated?navigator.hardwareConcurrency||1:1); session=await ort.InferenceSession.create(await model(),{executionProviders:['wasm']}); } }
/** The browser's sound (-1..1, any rate) -> 16 kHz. */
function take(d){ if(rate===16000){ for(let i=0;i<d.length;i++) snd[(got+i)%snd.length]=Math.max(-32768,Math.min(32767,d[i]*32767)); got+=d.length; return; }
  if(!fir){ const n=31, fc=Math.min(0.5,7300/rate); fir=new Float32Array(2*n+1); let s=0; for(let i=-n;i<=n;i++){ const v=(i?Math.sin(2*Math.PI*fc*i)/(Math.PI*i):2*fc)*(0.5+0.5*Math.cos(Math.PI*i/(n+1))); fir[i+n]=v; s+=v; } fir=fir.map(v=>v/s); }
  const x=new Float32Array(tail.length+d.length); x.set(tail); x.set(d,tail.length); const st=rate/16000, L=fir.length, at=i=>{ let s=0; for(let k=0;k<L;k++) s+=x[i+k]*fir[k]; return s; };
  while(pos+L+1<x.length){ const i=Math.floor(pos), f=pos-i, v=at(i)*(1-f)+(f>1e-6?at(i+1)*f:0); snd[got%snd.length]=Math.max(-32768,Math.min(32767,v*32767)); got++; pos+=st; } const cutAt=Math.floor(pos); tail=x.slice(cutAt); pos-=cutAt; }
function frames(){ let loud=0; const get=k=>snd[k%snd.length]; while(fr*160+280<=got){ frame(get,fr,feats,(fr%(100*SEC))*BINS); let e=0; for(let i=fr*160;i<fr*160+160;i++){ const v=snd[i%snd.length]/32768; e+=v*v; } const rms=Math.sqrt(e/160); til.sound(rms); if(rms>loud) loud=rms; fr++; } return loud; }
async function look(){ if(busy||!on||!til) return; const w=til.window(); if(!w||(w[2]===0&&w[1]-lastTo<8)) return; lastTo=w[1]; busy=true; const my=til; try{ const n=w[1]-w[0], x=new Float32Array(n*BINS); for(let i=0;i<n;i++) x.set(feats.subarray(((w[0]+i)%(100*SEC))*BINS,((w[0]+i)%(100*SEC)+1)*BINS),i*BINS); lastRun=performance.now();
    const r=await session.run({x:new ort.Tensor('float32',x,[1,n,BINS]),x_lens:new ort.Tensor('int64',BigInt64Array.from([BigInt(n)]),[1])}); const o=r.log_probs, T=o.dims[1], p=[]; for(let t=0;t<T;t++) p.push(o.data.subarray(t*31,t*31+31)); if(on&&til===my){ const news=til.hear(p,w); if(news.length) postMessage({t:'news',news}); postMessage({t:'took',ms:performance.now()-lastRun,sec:n/100}); } }catch(e){ on=false; postMessage({t:'error',e:String(e&&e.message||e)}); } busy=false; if(on) soonLook(); }
/** First everything that was heard meanwhile is taken in, then one look: a slow device skips looks instead of falling behind the voice. */
let due=0; function soonLook(){ if(!due) due=setTimeout(()=>{ due=0; look(); },0); }
onmessage=async e=>{ const m=e.data; try{ if(m.t==='init'){ await init(); postMessage({t:'ready'}); } else if(m.t==='start'){ til=new Tilawat(follow,search,m.at,m.near); til.mild=!m.strict; [til.low,til.high]=bounds; if(m.test) til.jump(m.at,m.test[0],m.test[1]); lastTo=0; rate=m.rate; got=fr=pos=0; tail=[]; fir=null; lastRun=0; on=true; } else if(m.t==='pcm'){ if(!on) return; take(m.d); const l=frames(); postMessage({t:'level',l}); soonLook(); } else if(m.t==='seek'){ if(til) til.seek(m.at); } else if(m.t==='jump'){ if(til) til.jump(m.at,m.test[0],m.test[1]); } else if(m.t==='page'){ bounds=[m.a,m.z]; if(til&&!til.lock) [til.low,til.high]=bounds; } else if(m.t==='stop') on=false; }catch(x){ on=false; postMessage({t:'error',e:String(x&&x.message||x)}); } };
})(typeof window==='undefined'?(typeof importScripts==='function'?self:module.exports):window);
