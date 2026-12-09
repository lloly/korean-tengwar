(function (root) {
'use strict';
const L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
const V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
const T=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

const SPLIT={ㄳ:['ㄱ','ㅅ'],ㄵ:['ㄴ','ㅈ'],ㄶ:['ㄴ','ㅎ'],ㄺ:['ㄹ','ㄱ'],ㄻ:['ㄹ','ㅁ'],ㄼ:['ㄹ','ㅂ'],ㄽ:['ㄹ','ㅅ'],ㄾ:['ㄹ','ㅌ'],ㄿ:['ㄹ','ㅍ'],ㅀ:['ㄹ','ㅎ'],ㅄ:['ㅂ','ㅅ']};
const REDUCE={ㄳ:'ㄱ',ㄵ:'ㄴ',ㄶ:'ㄴ',ㄺ:'ㄱ',ㄻ:'ㅁ',ㄼ:'ㄹ',ㄽ:'ㄹ',ㄾ:'ㄹ',ㄿ:'ㅂ',ㅀ:'ㄹ',ㅄ:'ㅂ'};
const NEUT={ㄲ:'ㄱ',ㅋ:'ㄱ',ㅅ:'ㄷ',ㅆ:'ㄷ',ㅈ:'ㄷ',ㅊ:'ㄷ',ㅌ:'ㄷ',ㅎ:'ㄷ',ㅍ:'ㅂ'};
const neut=t=>REDUCE[t]||NEUT[t]||t;
const TENSE={ㄱ:'ㄲ',ㄷ:'ㄸ',ㅂ:'ㅃ',ㅅ:'ㅆ',ㅈ:'ㅉ'};
const ASP={ㄱ:'ㅋ',ㄷ:'ㅌ',ㅂ:'ㅍ',ㅈ:'ㅊ'};

const ONSET={ㄱ:['calma'],ㄲ:['calma','bar'],ㄴ:['numen'],ㄷ:['tinco'],ㄸ:['tinco','bar'],ㄹ:['romen'],ㅁ:['malta'],
ㅂ:['parma'],ㅃ:['parma','bar'],ㅅ:['silme'],ㅆ:['silme','bar'],ㅈ:['quesse'],ㅉ:['quesse','bar'],ㅊ:['hwesta'],
ㅋ:['harma'],ㅌ:['thule'],ㅍ:['formen'],ㅎ:['hyarmen']};
const FINAL=Object.assign({},ONSET,{ㄹ:['lambe'],ㅇ:['noldo']});
const VOICED={ㄱ:'anga',ㄷ:'ando',ㅂ:'umbar',ㅈ:'ungwe'};
const VT={ㅏ:['a'],ㅐ:['ae'],ㅑ:['y','a'],ㅒ:['y','ae'],ㅓ:['eo'],ㅔ:['e'],ㅕ:['y','eo'],ㅖ:['y','e'],ㅗ:['o'],
ㅘ:['w','a'],ㅙ:['w','ae'],ㅚ:['w','e'],ㅛ:['y','o'],ㅜ:['u'],ㅝ:['w','eo'],ㅞ:['w','e'],ㅟ:['w','i'],ㅠ:['y','u'],
ㅡ:['eu'],ㅢ:['eu','Y'],ㅣ:['i']};

function parse(s){
  return [...s].map(ch=>{const c=ch.codePointAt(0);
    if(c>=0xAC00&&c<=0xD7A3){const n=c-0xAC00;return {l:L[Math.floor(n/588)],v:V[Math.floor(n%588/28)],t:T[n%28]};}
    return {raw:ch};});
}
const compose=s=>s.raw!==undefined?s.raw:String.fromCharCode(0xAC00+L.indexOf(s.l)*588+V.indexOf(s.v)*28+T.indexOf(s.t));

function pair(a,b){
  if(!a.t) return;
  if(b.l==='ㅇ'){                       // 연음 · 구개음화
    if(a.t==='ㅇ') return;
    const p=SPLIT[a.t]||[a.t], m=p[p.length-1];
    if(b.v==='ㅣ'&&(m==='ㄷ'||m==='ㅌ')) b.l=m==='ㄷ'?'ㅈ':'ㅊ';
    else b.l=m==='ㅎ'?'ㅇ':m;
    a.t=p.slice(0,-1).join(''); return;
  }
  if(a.t==='ㅎ'||a.t==='ㄶ'||a.t==='ㅀ'){  // 받침 ㅎ + 다음 자음
    const base=a.t==='ㅎ'?'':(a.t==='ㄶ'?'ㄴ':'ㄹ');
    if(b.l==='ㄱ'||b.l==='ㄷ'||b.l==='ㅈ'){b.l=ASP[b.l];a.t=base;}
    else if(b.l==='ㅅ'&&!base){b.l='ㅆ';a.t='';}
  }
  if(!a.t) return;
  let n=neut(a.t); a.t=n;
  if(b.l==='ㅎ'&&ASP[n]){b.l=ASP[n];a.t='';return;}   // 격음화
  if((n==='ㄴ'&&b.l==='ㄹ')||(n==='ㄹ'&&b.l==='ㄴ')){a.t='ㄹ';b.l='ㄹ';return;}
  if(n&&n!=='ㄹ'&&b.l==='ㄹ') b.l='ㄴ';                // ㄹ의 ㄴ화
  if(a.t&&'ㄱㄷㅂ'.includes(a.t)){
    if(b.l==='ㄴ'||b.l==='ㅁ') a.t={ㄱ:'ㅇ',ㄷ:'ㄴ',ㅂ:'ㅁ'}[a.t]; // 비음화
    else if(TENSE[b.l]) b.l=TENSE[b.l];                  // 경음화
  }
}
const PAL={ㅑ:'ㅏ',ㅕ:'ㅓ',ㅛ:'ㅗ',ㅠ:'ㅜ',ㅖ:'ㅔ',ㅒ:'ㅔ'};
function vnorm(s,first){
  if('ㅈㅉㅊ'.includes(s.l)&&PAL[s.v]) s.v=PAL[s.v];
  if(s.v==='ㅐ') s.v='ㅔ'; else if(s.v==='ㅒ') s.v='ㅖ';
  else if(s.v==='ㅙ'||s.v==='ㅚ') s.v='ㅞ';
  if(s.v==='ㅖ'&&s.l!=='ㅇ'&&s.l!=='ㄹ') s.v='ㅔ';
  if(s.v==='ㅢ'&&(s.l!=='ㅇ'||!first)) s.v='ㅣ';
}
const SW={calma:'quesse',quesse:'calma',harma:'hwesta',hwesta:'harma',anga:'ungwe',ungwe:'anga'};
function emit(s,f,out){
  const sw=n=>f.place==='conv'?n:(SW[n]||n);        // 기본: 조음위치 배치, conv: 일반 관례
  const add=n=>{const it={g:sw(n),m:[]};out.push(it);return it;};
  let last=null;
  const put=a=>{for(const n of a){if(n==='bar') last.m.push('bar'); else last=add(n);}};
  if(s.l==='ㄹ'&&f.lat) put(['lambe']);
  else if(f.voiced&&VOICED[s.l]) put([VOICED[s.l]]);
  else if(ONSET[s.l]) put(ONSET[s.l]);
  const tk=VT[s.v].slice();
  if(tk[0]==='y'||tk[0]==='w') put([tk.shift()==='y'?'yanta':'vilya']);
  else if(!last) put(['carrier']);
  for(const t of tk){ if(t==='Y') put(['yanta']); else last.m.push(t); }
  if(s.t){const js=f.split?(SPLIT[s.t]||[s.t]):[s.t]; for(const j of js) put(FINAL[j]||[]);}
}
function transcribe(text,opt){
  opt=opt||{}; const phon=(opt.mode||'phonetic')==='phonetic';
  const tk=parse(text.normalize('NFC')); const orig=tk.map(s=>s.raw===undefined?{...s}:s);
  if(phon){
    for(let i=0;i<tk.length-1;i++) if(tk[i].l&&tk[i+1].l) pair(tk[i],tk[i+1]);
    tk.forEach((s,i)=>{if(s.l){s.t=neut(s.t);vnorm(s,!(i&&tk[i-1].l));}});
  }
  const items=[];
  tk.forEach((s,i)=>{
    if(!s.l){items.push(/\s/.test(s.raw)?{sp:s.raw==='\n'?'nl':'sp'}:{sp:'sp'});return;}
    const p=i&&tk[i-1].l?tk[i-1]:null;
    emit(s,{split:!phon,place:opt.place,
      voiced:phon&&opt.voicing!==false&&!!p&&!!VOICED[s.l]&&['','ㄴ','ㅁ','ㅇ','ㄹ'].includes(p.t),
      lat:phon&&!!p&&p.t==='ㄹ'},items);
  });
  return {items,pron:phon?tk.map(compose).join(''):text};
}
const api={transcribe};
if(typeof module!=='undefined') module.exports=api; else root.HT=api;
})(this);
