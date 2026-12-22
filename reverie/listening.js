(() => {
 'use strict';
 const root = document.querySelector('#chart');
 const $ = q => root.querySelector(q);
 const room = $('.listen-room'), plot = $('.listen-plot');
 const play = $('.listen-play'), tabs = [...root.querySelectorAll('[data-view]')];
 const readings = [...root.querySelectorAll('.listen-values p span')];
 const angleText = $('.listen-angle'), sourceText = $('.listen-source');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const attr = (el,key,val) => el.setAttribute(key,val);
 const place = (el,x,y) => attr(el,'transform',`translate(${x} ${y})`);
 const fade = (el,v) => attr(el,'opacity',v);
 const clamp = (n,min=0,max=1) => Math.max(min,Math.min(max,n));
 const ease = t => t*t*(3-2*t);
 const phase = (t,a,b) => ease(clamp((t-a)/(b-a)));
 const rad = Math.PI/180;
 // Only the original test positions are samples. Columns: angle, Rêverie, Genelec.
 const tests = [
  [[0,0,0],[90,-2,-11]],
  [[0,0,0],[30,-1,-5],[60,-1,-8]]
 ];
 const R = 174, centers = [[180,86],[180,213]];
 const colors = ['var(--wine)','var(--reference)'];
 const modes = ['Horizontal','Vertical'];
 // The two architectural drawings share one scale on screen. Only the probe
 // follows the measurement arc. Furniture and poses are illustrative.
 room.innerHTML = `
 <defs>
  <linearGradient id="rev-margin">
   <stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/>
   <stop offset=".86" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
  </linearGradient>
  <mask id="rev-cut"><rect width="540" height="340" fill="url(#rev-margin)"/></mask>
  <g id="rev-head">
   <path d="M-5 20L-6 12Q-13 15 -14 10L-14 6L-17 5L-14 -1Q-15 -14 -6 -17C6 -22 16 -12 13 -1L9 8L12 19"/>
   <path fill="#d4d2cf" d="M-14 -6Q-18 -11 -13 -16C-11 -21 1 -21 6 -18Q18 -13 14 -2L10 8L4 6L3 1Q3 -4 -1 -2L-4 3L-6 -5Q-10 -4 -14 -6Z"/>
   <path class="fold" d="M-2 -1Q2 -5 2 0L-1 4M-6 12L-3 10"/>
  </g>
  <g id="rev-foot"><path d="M-9 -10Q-13 -6 -24 -5Q-30 -4 -28 0H2L1 -10Z"/><path class="fold" d="M-28 -2H1M-14 -6L-11 -4"/></g>
  <g id="rev-cushion"><rect x="0" y="0" width="68" height="57" rx="9"/><path class="fine" d="M4 43Q1 22 5 6Q36 1 63 6Q67 25 63 50Q32 55 6 51Z"/></g>
  <g id="rev-plan-armchair">
   <rect width="89" height="92" rx="15"/>
   <rect x="4" y="4" width="81" height="84" rx="12" class="fine"/>
   <use href="#rev-cushion" x="10" y="9"/>
   <rect x="9" y="66" width="71" height="18" rx="7"/>
   <path class="fine" d="M15 71Q44 68 74 71M15 79Q47 82 74 79"/>
  </g>
 </defs>

 <g class="room-ink" id="rev-plan" mask="url(#rev-cut)">
  <g class="fine">
   <path d="M0 20H107V10H280V20H540M0 26H112V16H275V26H540M112 20H275"/>
   <path d="M90 121H393V300H90ZM96 127H387V294H96Z" opacity=".64"/>
   <path d="M0 181H90M393 181H540M0 262H90M393 262H540" opacity=".33"/>
  </g>
  <rect x="60" y="42" width="228" height="68" rx="2"/>
  <path class="fine" d="M63 45H285V107H63ZM65 103H283M127 103V107M231 103V107"/>
  <g transform="translate(89 72) rotate(-10)">
   <rect x="-14" y="-20" width="29" height="40"/><rect x="-17" y="-18" width="29" height="39" transform="rotate(16)"/>
   <path class="fine" d="M-9 -20L-20 15M-3 -13L9 -10M-4 -10L5 -8"/>
  </g>
  <!-- Plan: rounded back, two swept corners and a split front lip. -->
  <g class="speaker" transform="translate(180 82)">
   <path d="M-24 16C-17 -3 -11 -21 0 -21S17 -3 24 16Q0 29 -24 16Z" fill="#d6c5af"/>
   <path d="M-24 14C-17 -4 -11 -22 0 -22S17 -4 24 14Q0 26 -24 14Z" fill="#eeece8"/>
   <path d="M-24 14Q-8 14 -4 4C-2 -2 4 -2 5 4Q10 14 24 14Q0 26 -24 14Z" fill="#fff" stroke-width=".85"/>
   <path d="M-12 -10Q0 -18 12 -10C9 -7 5 -5 3 2L-1 6L-4 1Q-5 -5 -12 -10Z" fill="#bbb4aa" stroke-width=".9"/>
   <path d="M-12 -10Q-2 -9 0 4Q3 -9 12 -10M0 5Q-3 12 0 19" fill="none" stroke-width=".9"/>
  </g>
  <g transform="translate(57 225)">
   <rect width="246" height="91" rx="11"/>
   <rect x="4" y="4" width="238" height="83" rx="9" class="fine"/>
   <use href="#rev-cushion" x="21" y="7"/><use href="#rev-cushion" x="89" y="7"/><use href="#rev-cushion" x="157" y="7"/>
   <rect x="7" y="6" width="14" height="74" rx="6"/><rect x="225" y="6" width="14" height="74" rx="6"/>
   <rect x="21" y="64" width="100" height="18" rx="6"/><rect x="122" y="64" width="103" height="18" rx="6"/>
   <path class="fine" d="M27 69Q72 65 114 69M129 69Q166 65 219 69M27 77H114M129 77H219"/>
   <path d="M236 37Q214 47 207 70L175 43Q196 32 204 15Z" stroke="#a19e98"/>
   <path class="fine" d="M185 42L191 42M203 23L205 29M207 63L206 56M226 38L218 39"/>
  </g>
  <use href="#rev-plan-armchair" transform="translate(321 130.5) rotate(-90)"/>
  <g transform="translate(389 265)">
   <circle r="45"/><circle r="41.5" class="fine"/>
   <g transform="rotate(26)"><rect x="-27" y="-15" width="27" height="34"/><path class="fine" d="M-24 -15V19M-19 -9H-7M-19 -6H-10"/></g>
   <circle cx="13" cy="15" r="9"/><circle cx="13" cy="15" r="6" class="fine"/>
   <path d="M22 13Q30 16 22 18" fill="none"/>
  </g>
  <g transform="translate(470 84)" stroke="#a4a29d">
   <circle r="20"/><circle r="16" class="fine"/>
   <path d="M0 0Q-34 -7 -30 -28Q-5 -29 0 0Q-11 -31 14 -42Q29 -23 0 0Q21 -23 40 -9Q30 6 0 0Q32 5 27 30Q5 31 0 0Q4 29 -17 35Q-23 15 0 0Q-34 21 -39 4Q-26 -9 0 0Z"/>
   <path class="fine" d="M-25 -24L0 0L12 -35M33 -8L0 0L21 24M-15 29L0 0L-32 5"/>
  </g>
 </g>

 <g id="rev-elevation" opacity="0">
  <g class="room-ink" mask="url(#rev-cut)">
   <path d="M0 317H540M0 321H540"/>
   <path class="fine" d="M0 305H540M40 17V304M45 17V304M453 25V305M458 25V305M469 25V305M470 240H540M469 45H540"/>
   <rect x="18" y="242" width="214" height="61" rx="1"/>
   <path d="M18 246H232M18 299H232M83 246V299M155 246V299M211 303L215 317H219L217 303M53 303L50 317H46L47 303"/>
   <path class="fine" d="M90 252H148V293H90ZM162 252H225V293H162Z"/>
   <g transform="translate(62 231)"><rect width="36" height="11"/><path class="fine" d="M0 3H36M0 8H36"/><rect x="3" y="-5" width="37" height="5"/></g>
   <!-- Elevation traced in the hero render's coordinates. The slim stem
        and the curved reflector meet at the top and overlap above the base. -->
   <g class="speaker" transform="translate(180 242) scale(-.13 .13) translate(-181 -659)" style="stroke-width:7">
    <path d="M96 602L121 651Q124 662 310 651L326 602Z" fill="#bca68d"/>
    <path d="M36 564L388 572V581Q342 605 322 611Q218 630 100 609Q54 598 36 580Z" fill="#e0d3c1"/>
    <path d="M36 564Q117 529 165 469L185 443C207 402 239 338 228 301Q185 177 166 27H179C204 161 228 229 269 270C308 305 320 349 279 397Q262 420 222 453L170 524L182 600Q93 593 36 578Z" fill="#e4e0da"/>
    <path d="M174 30C212 221 245 270 285 310Q306 328 304 352C313 307 266 269 251 250Q209 189 179 28Z" stroke="none" fill="#fff"/>
    <path d="M36 564Q130 554 174 519L165 469Q119 529 36 564Z" stroke="none" fill="#c4bcb0"/>
    <path d="M155 27H168C167 136 159 310 171 368C178 394 188 422 187 486L171 503C171 464 138 430 136 404C132 379 154 367 155 290Z" fill="#fdfcf9" stroke-width="6"/>
    <path d="M162 343Q160 390 181 476Q150 420 151 397Z" stroke="none" fill="#b4aba0"/>
    <path d="M229 450C210 503 228 535 388 572V580Q304 594 182 605C115 535 158 507 229 450Z" fill="#f7f5f1"/>
    <path d="M225 462C209 516 257 545 378 571Q198 520 163 513Z" fill="#d1cbc2" stroke="none"/>
    <path d="M36 578Q80 595 182 605L388 580M174 29C212 221 245 270 285 310Q306 328 304 352" fill="none" stroke-width="4"/>
   </g>
  </g>
  <g id="rev-low">
   <g class="room-ink">
    <path d="M307 272L308 317H312L316 283H386L399 317H403L394 274M392 273L418 216L426 219L399 281H312L305 275Z"/>
    <path d="M304 274Q302 267 311 265H383L410 218Q414 211 419 218L395 275Z"/>
    <path class="fine" d="M312 270H391L415 222"/>
   </g>
   <g class="person" transform="translate(354 213)">
    <use href="#rev-foot" x="-73" y="104"/>
    <path d="M17 42L-48 41Q-55 41 -58 47L-82 94L-66 98L-41 57L18 59"/>
    <use href="#rev-foot" x="-46" y="104"/>
    <path d="M16 39L-36 45Q-45 45 -47 52L-56 94L-39 96L-24 61Q2 62 27 59Q36 57 35 49L31 41Z"/>
    <path class="fold" d="M-44 53L-30 52M-25 60L-13 54M-54 90L-40 93"/>
    <use href="#rev-head" transform="rotate(-13) scale(.88)"/>
    <path d="M-3 15L13 10Q22 13 28 27L38 49Q24 51 12 53L1 33Z"/>
    <path d="M5 29L5 38L-25 41L-35 39Q-39 40 -44 45L-31 47L10 48Q15 47 17 43L18 31"/>
    <path d="M1 20Q7 13 14 18L22 34L4 37L0 25" />
    <path class="fold" d="M15 43L9 42M17 14L18 19M-2 17L12 13"/>
   </g>
  </g>
  <g id="rev-stool">
   <g class="room-ink">
    <path d="M309 219L301 317H305L315 219M357 219L370 317H374L363 219M305 273H364V277H304Z"/>
    <rect x="296" y="212" width="78" height="9" rx="3"/>
    <path class="fine" d="M298 218H372M335 222V317"/>
   </g>
   <g class="person" transform="translate(330.69 126)">
    <use href="#rev-foot" x="-26" y="147"/>
    <path d="M-3 64L-53 68Q-61 71 -58 81L-34 138L-17 139L-35 86L18 86L19 65Z"/>
    <use href="#rev-foot" x="-4" y="147"/>
    <path d="M-4 63L-44 70Q-53 73 -49 82L-13 139L3 138L-25 88L14 89Q27 89 27 74L23 61Z"/>
    <path class="fold" d="M-45 79L-34 79M-25 88L-16 83M-15 135L0 133"/>
    <use href="#rev-head"/>
    <path d="M-6 16Q5 13 11 12L24 21Q29 26 25 48L28 73Q14 69 -6 73L-9 56L-14 35Q-16 21 -6 16Z"/>
    <path d="M3 36L0 52L-26 62L-36 63L-43 70L-30 69L8 61Q16 60 16 54L20 39"/>
    <path d="M0 33Q0 20 9 20Q22 20 22 34L21 43L0 42Z"/>
    <path class="fold" d="M-12 21L-2 21L13 15M7 54L13 53M-6 61L-9 50M17 66L26 62"/>
   </g>
  </g>
  <g id="rev-standing" class="person" transform="translate(267 62.31)">
   <use href="#rev-foot" x="-3" y="254.69"/>
   <path d="M-8 119Q-13 145 -14 181L-15 245L2 246L11 185L22 130Z"/>
   <use href="#rev-foot" x="29" y="254.69"/>
   <path d="M3 126Q0 150 6 182L18 245L37 245L30 181Q36 150 27 109L-8 109L-12 135"/>
   <path class="fold" d="M26 121Q13 131 9 133M14 136L22 183L30 240M14 185L26 181M18 239L36 239M-14 240L3 240"/>
   <use href="#rev-head" transform="scale(1.08)"/>
   <path d="M-7 16L10 12L28 22Q35 26 32 46L28 81L32 117Q19 114 -14 118L-11 87L-16 46Q-17 27 -7 16Z"/>
   <path d="M3 53L4 88L0 125Q-2 137 5 144L9 145L11 131L20 93L22 54Z"/>
   <path d="M1 43Q-1 27 10 24Q26 23 26 46L25 62L1 61Z"/>
   <path class="fold" d="M-10 22Q0 24 15 15M6 91L15 89M2 55L25 56M1 130L5 135M-13 112L0 111M21 102L30 99"/>
  </g>
 </g>
 <g id="rev-field" fill="none">
  <g id="rev-waves" stroke="var(--wine)" stroke-width="1.1"></g>
  <path id="rev-track" stroke="#8c8985" stroke-width="1.2" stroke-dasharray="2.5 5"/>
  <g id="rev-marks"></g>
  <path id="rev-trail" stroke="var(--wine)" stroke-width="1.4"/>
  <path id="rev-ray" stroke="var(--wine)" stroke-width="1.25"/>
  <circle r="3" fill="var(--wine)"/>
  <g id="rev-probe">
   <g id="rev-overhead" class="person">
    <path d="M-12 -12L-16 -39Q-16 -46 -8 -46L-3 -44L0 -17L3 -44Q8 -48 15 -43L14 -12Z"/>
    <path d="M-26 -11L-27 -29L-21 -37L-16 -35L-18 -28L-14 -9M26 -11L27 -29L21 -37L16 -35L18 -28L14 -9"/>
    <path d="M-25 -18L-15 -20Q0 -15 15 -20L25 -18L26 -1Q24 11 10 13H-10Q-24 11 -26 -1Z"/>
    <path d="M-11 2Q-12 -12 -3 -13L0 -17L3 -13Q12 -12 11 2Q11 12 0 12Q-11 12 -11 2Z" fill="#d4d2cf"/>
   </g>
   <circle r="14" stroke="var(--wine)" stroke-opacity=".58"/>
   <circle r="6.4" stroke="#f4f4f4" stroke-width="2.5" fill="var(--wine)"/>
   <circle r="25" fill="transparent" style="touch-action:none"/>
  </g>
 </g>`;

 const plan=$('#rev-plan'), elevation=$('#rev-elevation'), field=$('#rev-field');
 const poses=[$('#rev-low'),$('#rev-stool'),$('#rev-standing')];
 const overhead=$('#rev-overhead'), probe=$('#rev-probe'), ray=$('#rev-ray'), trail=$('#rev-trail');
 const waves=$('#rev-waves');
 waves.innerHTML='<path/>'.repeat(3);
 const results=$('.listen-results');
 let view=-1, angle=0, max=90, graph, measured;
 const point=(a,r=R)=>[Math.cos((view?0:90)*rad-a*rad)*r,Math.sin((view?0:90)*rad-a*rad)*r];
 const arc=(a,r=R)=>`M${point(0,r)} A${r} ${r} 0 0 0 ${point(a,r)}`;

 function makeGraph(){
  const w=plot.clientWidth, h=plot.clientHeight;
  if(!w||!h)return;
  const samples=tests[view], x=a=>32+(w-49)*a/max, y=v=>9-v*(h-38)/12;
  const ticks=view?[0,30,60]:[0,30,60,90];
  attr(plot,'viewBox',`0 0 ${w} ${h}`);
  attr(plot,'aria-label',modes[view]+' test. Rêverie and Genelec 8010 in dB. '+
    samples.map(([a,v,g])=>a+' degrees: '+v+' and '+g).join('. '));
  plot.innerHTML=`
   <g fill="#6e6e6e" stroke="none">
    ${[0,-3,-6,-9,-12].map(v=>`
      <path d="M32 ${y(v)}H${x(max)}" stroke="#d8d8d8" stroke-width=".8"/>
      <text x="23" y="${y(v)+4}" text-anchor="end">${v?'−'+(-v):0}</text>`).join('')}
    ${ticks.map(a=>`<text x="${x(a)}" y="${h-5}" text-anchor="middle">${a}°</text>`).join('')}
   </g>
   <path class="listen-cursor" stroke="#b5b5b5" stroke-dasharray="2 3"/>
   ${[1,0].map(i=>`<g stroke="${colors[i]}" fill="none">
     <path class="listen-line" d="M${samples.map(s=>x(s[0])+','+y(s[i+1])).join('L')}" stroke-width="1.7" stroke-linejoin="round"/>
     ${samples.map(s=>`<circle cx="${x(s[0])}" cy="${y(s[i+1])}" r="3.25" fill="var(--bg)" stroke-width="1.4"/>`).join('')}
     <circle class="listen-marker" r="${i?5.8:4.5}" stroke="var(--bg)" stroke-width="1.6" fill="${colors[i]}"/>
   </g>`).join('')}`;
  const lines=[...plot.querySelectorAll('.listen-line')].reverse();
  graph={x,y,w,lines,markers:[...plot.querySelectorAll('.listen-marker')].reverse(),cursor:$('.listen-cursor')};
 }
 function direction(n){
  if(view===n)return;
  view=n;
  max=tests[view].at(-1)[0];
  attr(room,'aria-valuemax',max);
  tabs.forEach((tab,i)=>attr(tab,'aria-pressed',i===view));
  fade(plan,1-view);fade(elevation,view);fade(overhead,1-view);
  place(field,...centers[view]);
  attr($('#rev-track'),'d',arc(max));
  $('#rev-marks').innerHTML=tests[view].map(([a])=>{
   const [x,y]=point(a);
   const [tx,ty]=point(a,R+(view?39:a===0?66:72));
   return `<circle cx="${x}" cy="${y}" r="3.4" fill="var(--bg)" stroke="#777"/>
   <text class="ring-text" x="${tx}" y="${ty+5}" text-anchor="middle">${a}°</text>`;
  }).join('');
  makeGraph();
 }
 function paint(a){
  angle=clamp(a,0,max);
  const samples=tests[view];
  const j=Math.max(1,samples.findIndex(s=>s[0]>=angle));
  const lo=samples[j-1],hi=samples[j];
  const t=(angle-lo[0])/(hi[0]-lo[0]);
  measured=t===0||t===1;
  const level=[1,2].map(k=>lo[k]+t*(hi[k]-lo[k]));
  const display=level.map(v=>Math.abs(v)<.05?'0':'−'+(measured?-v:(-v).toFixed(1)));
  const label=measured?'Measured':'Interpolated';
  const degrees=Math.round(angle);
  angleText.textContent=degrees+'°';
  sourceText.textContent=label;
  attr(room,'aria-valuenow',degrees);
  attr(room,'aria-valuetext',`${modes[view]} ${degrees}°, ${label}. Rêverie ${display[0]} dB, Genelec ${display[1]} dB.`);
  readings.forEach((el,i)=>el.textContent=display[i]);
  const [px,py]=point(angle);
  place(probe,px,py);
  attr(overhead,'transform',`rotate(${-angle})`);
  attr(trail,'d',arc(angle));
  attr(ray,'d',`M0 0L${px} ${py}`);
  if(view){
   const up=phase(angle,7,23),stand=phase(angle,37,53);
   [1-up,up-stand,stand].forEach((v,i)=>fade(poses[i],v));
  }
  if(!graph)return;
  const {x,y,lines,markers,cursor}=graph;
  attr(cursor,'d',`M${x(angle)} 9V${y(-12)}`);
  level.forEach((v,i)=>{
   const past=samples.slice(0,j).map(s=>x(s[0])+','+y(s[i+1]));
   attr(lines[i],'d','M'+past.join('L')+'L'+x(angle)+','+y(v));
   place(markers[i],x(angle),y(v));
   attr(markers[i],'fill',measured?colors[i]:'var(--bg)');
   attr(markers[i],'stroke',measured?'var(--bg)':colors[i]);
  });
 }

 // A single pass pauses at each measured angle and returns to the side comparison.
 const horizontalEnd=1800, verticalStart=2500, verticalEnd=5850;
 const fadeMs=250, end=6250;
 let elapsed=0,until=end,state='playing',visible=false,frame=0,previous=0;
 const icons={
  playing:['Pause','M5 3V13M11 3V13'],
  paused:['Resume','M4 2.5L13 8L4 13.5Z'],
  idle:['Replay','M2 3V7H6M2.2 7A6 6 0 1 1 3.8 12.3']
 };
 function setState(next){
  state=next;
  const [label,d]=icons[next];
  attr(play.querySelector('path'),'d',d);
  play.querySelector('span').textContent=label;
  attr(play,'aria-label',label+' off-axis demonstration');
 }
 function transition(v){
  room.style.opacity=v;
  results.style.opacity=v;
 }
 function renderTime(ms){
  const vertical=ms>=verticalStart && ms<verticalEnd;
  const distance=Math.min(Math.abs(ms-verticalStart),Math.abs(ms-verticalEnd));
  transition(phase(distance,0,fadeMs));
  direction(vertical?1:0);
  const a=vertical?30*(phase(ms,2900,3650)+phase(ms,3950,4700)):90*phase(ms,150,horizontalEnd);
  paint(a);
  // Faint schematic pulses, unrelated to the level readings.
  [...waves.children].forEach((path,i)=>{
   const u=(ms/2950+i/3)%1;
   attr(path,'d',arc(max,32+u*135));
   fade(path,.22*Math.sin(Math.PI*u)*phase(ms,0,540)*(1-phase(ms,until-400,until)));
  });
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;previous=0;
 }
 function schedule(){
  if(!frame && state==='playing' && visible && !document.hidden)frame=requestAnimationFrame(tick);
 }
 function tick(now){
  frame=0;
  if(previous)elapsed=Math.min(until,elapsed+Math.min(now-previous,80));
  previous=now;
  renderTime(elapsed);
  if(elapsed>=until){previous=0;fade(waves,0);setState('idle')}
  else schedule();
 }
 function choose(n,a){
  stop();setState('idle');transition(1);fade(waves,0);
  direction(n);paint(a);
 }
 function restart(single){
  stop();
  elapsed=single===1?verticalStart+fadeMs:0;
  until=single===1?verticalEnd-fadeMs:single===0?verticalStart:end;
  setState('playing');fade(waves,1);renderTime(elapsed);schedule();
 }
 play.onclick=()=>{
  if(state==='playing'){
   stop();setState('paused');transition(1);
  }else if(state==='paused'){
   setState('playing');schedule();
  }else restart();
 };
 tabs.forEach((button,i)=>button.onclick=()=>reduced.matches?choose(i,i?60:90):restart(i));

 // Use SVG coordinates so the same hit targets work at every display size.
 function pick(event){
  const el=event.currentTarget;
  if(el===plot && graph){
   const x=event.clientX-plot.getBoundingClientRect().left;
   return (x-32)*max/(graph.w-49);
  }
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(room.getScreenCTM().inverse());
  const [cx,cy]=centers[view];
  const x=p.x-cx,y=p.y-cy;
  if(Math.hypot(x,y)<20)return angle;
  return (view?0:90)-Math.atan2(y,x)/rad;
 }
 for(const el of [room,plot]){
  let drag=null;
  function move(event){
   const raw=clamp(pick(event),0,max);
   const near=tests[view].find(s=>Math.abs(s[0]-raw)<2.5);
   choose(view,near?near[0]:Math.round(raw));
  }
  el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   if(el===room){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(room.getScreenCTM().inverse());
    const [cx,cy]=centers[view];
    const d=Math.hypot(p.x-cx,p.y-cy);
    if(d<R-45||d>R+92)return;
   }
   drag=e.pointerId;el.setPointerCapture(drag);move(e);
  });
  el.addEventListener('pointermove',e=>{if(e.pointerId===drag)move(e)});
  el.addEventListener('lostpointercapture',()=>{drag=null});
 }
 room.addEventListener('keydown',e=>{
  const keys={ArrowLeft:angle-1,ArrowDown:angle-1,ArrowRight:angle+1,ArrowUp:angle+1,Home:0,End:max,PageUp:angle+30,PageDown:angle-30};
  if(!Object.hasOwn(keys,e.key))return;
  e.preventDefault();choose(view,Math.round(keys[e.key]));
 });
 const reset=()=>reduced.matches?choose(0,90):restart();
 reset();
 reduced.addEventListener('change',reset);
 new ResizeObserver(()=>{makeGraph();paint(angle)}).observe(plot);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():schedule());
 // Observe the drawing itself, not the copy below it on narrow screens.
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.7;
  if(visible)schedule();else stop();
 },{threshold:[0,.7],rootMargin:'-56px 0px 0px'});
 observer.observe(room);
})();
