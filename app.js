const $=s=>document.querySelector(s), A=ATLAS, LH=2900, TOP=1700;
function layout(items,maxU){
  const lines=[[]];let x=0,words=[[]];
  for(const it of items){ if(it.sp==='nl'){words.push('nl');words.push([]);} else if(it.sp){words.push([]);} else words[words.length-1].push(it); }
  const wd=w=>w.reduce((a,i)=>a+A.base[i.g].adv+120,0);
  for(const w of words){
    if(w==='nl'){lines.push([]);x=0;continue;}
    if(!w.length) continue;
    const ww=wd(w); if(x>0&&x+ww>maxU){lines.push([]);x=0;}
    for(const it of w){lines[lines.length-1].push({it,x});x+=A.base[it.g].adv+120;}
    x+=900;
  }
  return lines.filter(l=>l.length);
}
function svg(lines,o){
  o=o||{}; const W=Math.max(1,...lines.map(l=>{const e=l[l.length-1];return e.x+A.base[e.it.g].adv;}))+200;
  const H=Math.max(1,lines.length)*LH; let b='';
  lines.forEach((l,r)=>l.forEach(({it,x})=>{
    const g=A.base[it.g]; b+=`<g transform="translate(${x+100} ${r*LH+TOP}) scale(1 -1)"><path d="${g.d}"/>`;
    for(const m of it.m) b+=`<path transform="translate(${g.cx-A.ring[0]} 0)" d="${A.teh[m]}"/>`;
    b+='</g>';}));
  const sz=o.px?` width="${o.px[0]}" height="${o.px[1]}"`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${sz} fill="${o.fill||'currentColor'}">${o.bg?`<rect width="100%" height="100%" fill="${o.bg}"/>`:''}${b}</svg>`;
}
const opts=()=>({mode:document.querySelector('input[name=m]:checked').value,voicing:$('#vo').checked,place:$('#pl').value});
function run(){
  const o=opts(); $('#vo').disabled=o.mode!=='phonetic';
  const r=HT.transcribe($('#in').value,o); window._r=r;
  const lines=layout(r.items,15000);
  $('#tw').innerHTML=lines.length?svg(lines):'';
  $('#pr').textContent=o.mode==='phonetic'?'발음 표기: '+r.pron:'';
}
function dl(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
$('#svgb').onclick=()=>{const l=layout(window._r.items,15000);dl('tengwar.svg',new Blob([svg(l,{fill:'#000',bg:'#fff'})],{type:'image/svg+xml'}));};
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;});
$('#pdfb').onclick=async()=>{
  const btn=$('#pdfb'); btn.disabled=true; btn.textContent='만드는 중…';
  try{
    const mm=Math.min(60,Math.max(6,+$('#sz').value||15)), k=mm/2048, P=12; // 1mm = 12px (약 300dpi)
    const lines=layout(window._r.items,170/k), per=Math.max(1,Math.floor(230/(LH*k)));
    const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'mm',format:'a4'});
    for(let p=0;p*per<lines.length;p++){
      if(p) doc.addPage();
      const ch=lines.slice(p*per,(p+1)*per).map(l=>l.map(e=>e)); const w=Math.max(...ch.map(l=>{const e=l[l.length-1];return e.x+A.base[e.it.g].adv;}))+200;
      const wm=w*k, hm=ch.length*LH*k;
      const img=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(ch,{fill:'#000',bg:'#fff',px:[Math.round(wm*P),Math.round(hm*P)]})));
      const c=document.createElement('canvas');c.width=Math.round(wm*P);c.height=Math.round(hm*P);
      const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      doc.addImage(c.toDataURL('image/png'),'PNG',20,20,wm,hm);
      if(p===0){const t=document.createElement('canvas');t.width=170*P;t.height=24*P;const y=t.getContext('2d');
        y.fillStyle='#fff';y.fillRect(0,0,t.width,t.height);y.fillStyle='#333';y.font=`${3.6*P}px "Gowun Batang",serif`;
        y.fillText('원문: '+$('#in').value.replace(/\s+/g,' ').slice(0,60),0,6*P);
        if(window._r.pron!==$('#in').value) y.fillText('발음 표기: '+window._r.pron.replace(/\s+/g,' ').slice(0,60),0,13*P);
        y.fillText('한국어 탱과르어 전사기 · '+(opts().mode==='phonetic'?'발음 모드':'철자 모드'),0,20*P);
        doc.addImage(t.toDataURL('image/png'),'PNG',20,262,170,24);}
    }
    doc.save('tengwar.pdf');
  }catch(e){alert('PDF를 만들지 못했습니다. 글자 수를 줄이거나 크기를 줄여 보세요.');}
  btn.disabled=false; btn.textContent='PDF 저장';
};
['#in','#vo','#pl'].forEach(s=>$(s).addEventListener('input',run));
document.querySelectorAll('input[name=m]').forEach(e=>e.addEventListener('change',run));
// 결과 절의 예시표
const ex=['한국어','학교','같이','좋아','읽다','독립','신라','값','의사','국물'];
$('#ex').innerHTML=ex.map(w=>{const p=HT.transcribe(w,{mode:'phonetic',place:'pos'}),q=HT.transcribe(w,{mode:'orthographic',place:'pos'});
  const f=r=>svg(layout(r.items,40000));
  return `<tr><td>${w}</td><td>${p.pron}</td><td class="sv">${f(p)}</td><td class="sv">${f(q)}</td></tr>`;}).join('');
run();

// 테마(낮/밤)
const SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2L17 7M7 17l-1.8 1.8"/></svg>';
const MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
function paintTheme(){const d=document.documentElement.dataset.theme==='dark';$('#th').innerHTML=d?SUN:MOON;$('#th').setAttribute('aria-label',d?'낮 모드로':'밤 모드로');}
$('#th').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('th',t)}catch(e){}paintTheme();};
paintTheme();
// 머리글의 탱과르 제목, 목차
$('#mast').innerHTML=svg(layout(HT.transcribe('한국어 탱과르어 전사기',{mode:'phonetic',place:'pos'}).items,60000));
$('#toc').innerHTML='<a href="#tool">전사기</a>'+[...document.querySelectorAll('main h2')].map((h,i)=>{h.id=h.id||'s'+i;return `<a href="#${h.id}">${h.dataset.t||h.textContent}</a>`;}).join('');
