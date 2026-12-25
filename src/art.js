const Art=(()=>{
 const paths={
  write:'M13 5l6 6M4 20l5-1L21 7l-5-5L4 14l-1 7zM13 21h8',
  archive:'M5 4h14v16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17h16M8 8h7M8 11h4',
  map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
  users:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0M16 4a3 3 0 0 1 0 6M17 14q5 0 5 6',
  time:'M12 7v5l3 2M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0M15 15l6 6',
  copy:'M8 8h12v13H8zM15 5V3H3v13h2',
  down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',back:'M15 6l-6 6 6 6',
  plus:'M5 12h14M12 5v14', close:'M5 5l14 14M5 19L19 5',
  more:'M4 12h1M11.5 12h1M19 12h1', save:'M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5',
  pin:'M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4z',
  focus:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  check:'M4 13l5 5L20 6', calendar:'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16',
  pos:'M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  marks:'M4 7h16M6 12h12M10 17h4', text:'M2 18l6-13 6 13M5 13h6M16 12q5-3 5 1v5m0-3q-6-1-5 2t5 0',
  menu:'M3 5h18M3 12h18M3 19h18',ext:'M14 4h6v6M20 4L10 14M10 5H4v15h15v-6',
  upload:'M3 15v5h18v-5M12 16V3M7 8l5-5 5 5',warn:'M12 3L2 21h20zM12 9v5m0 3v.2',
  tag:'M4 4h9l8 8-9 9-8-8zM8 8h.2', layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'
 };
 const i=(key,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key==='more'?3:1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
 const seal='<svg width="34" height="35" viewBox="0 0 40 40" aria-hidden="true"><path fill="#a64232" d="M2 3L36 2L38 36L4 38Z"/><g fill="none" stroke="#fff6db" stroke-width="1.7"><path d="M8 11v10h24V10M19 6v15M8 27q7-5 13 0t11-1M9 32q6-5 12 0t11-1"/></g></svg>';
 function rand(start){return ()=>((start=(start*16807)%2147483647)/2147483647)}
 function peaks(seed,w,h,color,n){
   let R=rand(seed),svg='';
   for(let k=0;k<n;k++){
    const x=R()*w,y=R()*h,r=4+R()*12;
    svg+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r/10).toFixed(2)})" stroke="${color}" stroke-width=".8" fill="none"><path d="M-15 6l4-2 3-4 2 1 5-7 2-1L4-1 6-3 10 3 15 6 M-8 6l6-8-2 6M1-6L4 3 8 5M6 0l3 4"/></g>`;
   }return svg
 }
 function landscape(){
   let ink='',R=rand(983);
   for(let k=0;k<5;k++){
     let line='M-4 168 ',shade='',alt=36+16*k;
     for(let x=-4;x<=274;x+=2){
       let y=alt+10*Math.sin(x/26+k*2)+4*Math.sin(x/7)+3*R()+Math.pow(Math.abs(x-199+20*k)/80,1.3)*22;
       if(k>2)y=alt+22+12*Math.sin(x/42+k*2)+3*Math.sin(x/15)+R()*3;
       line+='L'+x+' '+y.toFixed(1);shade+=`M${x} ${y.toFixed(1)}l${Math.round(Math.sin(x/28)*6)} ${3+Math.round(21*R())}`;
     }
     ink+=`<path d="${line}V170Z" fill="${['#d2d6bd','#afc3ac','#89a597','#60887d','#315f55'][k]}"/><path d="${shade}" stroke="#1f473e" opacity=".16" stroke-width=".85"/>`;
   }
   let tower='';
   for(let a=0;a<5;a++)tower+=`<g transform="translate(176 ${97-a*8}) scale(${1-a*.122})"><path d="M-9 8v-8h-10q9-2 15-8h8q5 6 15 8H9v8z" fill="#25493e"/><path stroke="#f0dab0" d="M-5 1v4M0 1v4M5 1v4"/></g>`;
   return `<svg viewBox="0 0 260 154" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="silk" x2=".15" y2="1"><stop stop-color="#eee8d2"/><stop offset="1" stop-color="#c8d5bc"/></linearGradient></defs><path fill="url(#silk)" d="M0 0h260v154H0z"/><circle cx="215" cy="37" r="16" fill="#bf6349"/>${ink}<path fill="#22493e" d="M141 116q18-16 35-14t56 38h-94z"/>${tower}<path d="M176 54V66M117 38q5 0 8 4 3-5 8-6M134 50q4 0 6 3 2-3 6-4" fill="none" stroke="#22493e"/><path d="M0 120Q59 96 130 129T260 121V155H0" fill="#24574e"/><path d="M0 133Q56 113 125 139T260 136V155H0" fill="#173f39"/></svg>`
 }
 function base(){
   let m=peaks(984,745,53,'#b9b59a',115),q=peaks(532,448,40,'#acae8e',84);
   return `<svg class="geography" viewBox="0 0 800 520" preserveAspectRatio="none" aria-hidden="true">
   <defs><pattern id="mesh" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#a2966c" opacity=".22"/></pattern></defs>
   <path fill="#efebd9" d="M0 0h800v520H0z"/>
   <path fill="#d8dfc9" d="M0 0h550l-43 34-133 62-80-7-102 60-76-13L0 206zM0 280l90 15 46-13 93 21 86-12 147 30 130 3 130 47 78-10v159H0z"/>
   <path fill="#e7dfc2" d="M600 0h200v165l-43-12-50-47-66 1zM0 400l190 3 221 33-53 20-169 7L0 450z"/>
   <path fill="url(#mesh)" d="M0 0h800v520H0z"/>
   <g opacity=".74"><g transform="translate(10 28) rotate(-8)">${q}</g><g transform="translate(0 315) rotate(4)">${m}</g><g transform="translate(430 459)">${q}</g></g>
   <g fill="none" stroke="#89aeaa" stroke-linecap="round"><path stroke-width="6" d="M703 -10q-25 50-18 90T664 146Q638 209 687 229T811 238"/><path stroke-width="4" d="M-10 242Q58 260 106 241T200 229Q230 224 276 245T396 248 520 233 612 221L679 224"/>
   <path stroke-width="3" d="M50 -12Q100 27 138 67T225 90Q275 96 300 134T383 172Q406 197 428 239M0 436Q99 456 158 436T290 445 417 444Q500 446 560 516M530 -5Q536 63 563 113T602 157Q633 173 624 220"/></g>
   <g fill="#526957" opacity=".75" font-size="18" font-family="serif" letter-spacing="9"><text x="280" y="365">秦 岭</text><text x="88" y="254" fill="#3c777a">渭水</text><text x="703" y="98" fill="#3c777a" writing-mode="tb">黄河</text><text x="332" y="103">北 山</text><text x="480" y="399">商 山</text></g>
   <g transform="translate(747 46)" fill="#4b6255"><path d="M0 -18L-9 10 0 5 9 10Z"/><text y="-24" text-anchor="middle" font-size="16">北</text></g></svg>`;
 }
 return {i,seal,landscape:landscape(),base:base()};
})();
