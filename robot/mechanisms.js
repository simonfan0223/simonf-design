(() => {
 'use strict';
 const $ = (sel,root=document) => root.querySelector(sel);
 const $$ = (sel,root=document) => [...root.querySelectorAll(sel)];
 const set = (el,name,v) => el.setAttribute(name,v);
 const clamp = v => Math.max(0,Math.min(1,v));
 const smooth = v => v*v*(3-2*v);
 const phase = (t,a,b) => smooth(clamp((t-a)/(b-a)));
 const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
 const less = matchMedia('(prefers-reduced-motion: reduce)');
 const assembly = $('.drawing');
 const parts = $$('.part',assembly);
 let pinned=null;
 function highlight(part){
  assembly.classList.toggle('inspect',!!part);
  for(const p of parts){
   p.classList.toggle('lit',p===part);
   set(p,'aria-pressed',p===pinned);
  }
 }
 for(const p of parts){
  p.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')highlight(p)});
  p.addEventListener('pointerleave',()=>highlight(pinned));
  p.onfocus=()=>highlight(p);
  p.onblur=()=>highlight(pinned);
  p.onclick=()=>{pinned=pinned===p?null:p;highlight(pinned)};
  p.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();p.onclick()}
   if(e.key==='Escape'){pinned=null;highlight(null)}
  };
 }
 assembly.addEventListener('click',e=>{if(!e.target.closest('.part')){pinned=null;highlight(null)}});

 // Section geometry. Distances are in drawing units, with a common floor at y=392.
 const sorting=$('#sorting'), diagram=$('.section-view svg');
 const channels=$$('.channels button'), play=$('.motion-control',sorting);
 const bearings=(r,n,size)=>repeat(n,i=>`<circle transform="rotate(${360*i/n})" cx="${r}" r="${size}"/>`);
 const bolts=(x,y,n,step)=>repeat(n,i=>`<circle cx="${x+i*step}" cy="${y}" r="2"/>`);
 const hub=(r,n)=>`<circle r="${r}" fill="#18182f"/><circle r="${r-4}"/>
  ${bearings(r*.66,n,r*.09)}<circle r="${r*.43}"/><circle r="${r*.3}"/>
  <path d="M-6 0L-3 -5H3L6 0L3 5H-3Z"/>`;
 const large='M136 338H250Q288 338 288 300V296A54 54 0 0 1 342 242H413';
 const small='M38 362H522C562 362 558 334 602 334H674';
 diagram.innerHTML=`
 <defs>
  <radialGradient id="oxygen" cx=".29" cy=".23" r=".81"><stop stop-color="#c7f5f4"/><stop offset=".62" stop-color="#71c4c7"/><stop offset="1" stop-color="#278d93"/></radialGradient>
  <radialGradient id="hydrogen" cx=".29" cy=".23" r=".81"><stop stop-color="#e5f7bd"/><stop offset=".62" stop-color="#accf79"/><stop offset="1" stop-color="#669737"/></radialGradient>
  <linearGradient id="floor-line"><stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/><stop offset=".88" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
  <g id="tire"><circle r="65"/><circle r="61"/><circle r="55"/>${bearings(58,18,2.5)}
    ${repeat(8,i=>`<path d="M-7 -23L-14 -49Q0 -54 14 -49L7 -23Z" transform="rotate(${i*45})"/>`)}
    ${hub(20,8)}</g>
  <g id="upright"><path d="M0 0V264H16V0ZM3 0V264M6 0V264M10 0V264M13 0V264"/><rect y="38" x="-4" width="24" height="60" rx="2"/>${repeat(4,i=>`<circle cx="8" cy="${46+i*14}" r="3"/>`)}</g>
 </defs>
 <g fill="none" stroke="#d6d8e6" stroke-width="1.2" stroke-linejoin="round">
  <path d="M0 392H774" stroke="url(#floor-line)" opacity=".52"/>
  <g opacity=".19">
   <use href="#tire" x="236" y="326"/><use href="#tire" x="636" y="326"/>
   <path d="M182 299H710V337H182ZM182 303H710M182 333H710"/>
   ${bolts(190,309,43,12)}${bolts(190,327,43,12)}
   ${repeat(22,i=>`<circle cx="${193+i*24}" cy="318" r="6"/>`)}
   <use href="#upright" x="310" y="48"/><use href="#upright" x="459" y="48"/>
   <path d="M182 251L307 134H321V157L206 266ZM200 248L309 147M182 217L241 217L312 143M491 305V170H512V250L556 303M498 301V194M504 302V194"/>
   <path d="M311 43H475V58H311ZM312 47H475M312 53H475"/>
   <path d="M570 353V219H722V367H610M574 348V224H718V362H609M594 357L688 226M604 357L698 226"/>
   <path d="M480 178H568V328H480ZM485 183H562V323H485Z"/>
  </g>
  <g opacity=".54">
   <path d="M338 83V164L324 183M345 83V164L331 183M472 81V294H368M466 86V288H368"/>
   <path d="M325 62H482V76H325ZM325 66H482M325 72H482"/>
   <path d="M325 74V134L340 148H458L485 125V76M340 155H463M340 160H463M350 294H469"/>
   <g transform="translate(401 110)">${hub(43,12)}<circle r="39" stroke-dasharray="2 3" stroke-width="4"/></g>
   <path d="M549 277L572 253H707V364H599M553 283L576 259H701V358H600M512 392H520C565 392 565 364 609 364M528 397C570 394 568 371 611 371H709"/>
   <rect x="493" y="273" width="40" height="50" rx="6"/>
   <path d="M173 215V199H218V281H173V264M189 218H215M189 261H215"/>
  </g>
  <g fill="#24243c" stroke="#f0f1fa" stroke-width="1.5">
   <rect x="342" y="296" width="26" height="26" rx="1"/>
   <circle cx="355" cy="309" r="3.4"/>
   ${repeat(4,i=>`<path d="M352 296V299H349L353 303H357L361 299H358V296" transform="rotate(${i*90} 355 309)" stroke-width="1"/>`)}
  </g>
  <g stroke-dasharray="4 6" stroke-width="1.65">
   <path id="large-track" stroke="#8edada" d="${large}"/>
   <path id="small-track" stroke="#c0df92" d="${small}"/>
  </g>
  <g opacity=".76" stroke-width="1">
   <path d="M42 115H126L173 162M441 92L506 27H601M538 264L595 199H711M355 323V423H244"/>
   <circle cx="355" cy="324" r="2" fill="#f4f4f4"/>
  </g>
  <text x="42" y="106">Intake</text><text x="601" y="19" text-anchor="end">Launcher</text>
  <text x="711" y="190" text-anchor="end">Rear roller</text><text x="244" y="445">Aluminum rail</text>
  <circle id="big-ball" r="54" stroke="none" fill="url(#oxygen)"/>
  <circle id="little-ball" r="30" stroke="none" fill="url(#hydrogen)"/>
  <g transform="translate(190 238)">
   <g id="fingers" stroke="#f39a41" stroke-width="7" stroke-linecap="round">
    ${repeat(6,()=>'<path/>')}
   </g>
   <g id="rotor">${hub(29,12)}<circle r="30" stroke-width="3" stroke-dasharray="2 2"/></g>
  </g>
  <g transform="translate(512 300)"><g id="rear">${hub(32,10)}<circle r="29" stroke="#ed9135" stroke-width="4" stroke-dasharray="39 7"/></g></g>
 </g>`;
 const paths=[$('#large-track'),$('#small-track')];
 const balls=[$('#big-ball'),$('#little-ball')];
 const lengths=paths.map(p=>p.getTotalLength());
 const fingers=$$('#fingers path'),rotor=$('#rotor'),rear=$('#rear');
 const comparison=$('.comparisons'),driveButton=$('#driving .motion-control');

 // Plan view. Both attempts start 40 units to the right of the vehicle axis.
 const rigs=$$('svg',comparison).map((svg,i)=>{
  const shape=i?'M-140 -54H-112L-37 -2H37L112 -54H140V-42H116L41 10H-41L-116 -42H-140Z':'M-140 0H140V12H-140Z';
  svg.innerHTML=`
   <defs>
    <linearGradient id="fade${i}" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".19" stop-color="white"/><stop offset=".82" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <mask id="view${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="510" height="390"><rect width="510" height="390" fill="url(#fade${i})"/></mask>
   </defs>
   <g mask="url(#view${i})" fill="none" stroke="#d6d8e6" stroke-width="1.2" stroke-linejoin="round">
    <path d="M255 0V390" stroke-dasharray="10 5 2 5" opacity=".46"/>
    <g class="tank">
     <path d="M-77 -308H77V-7L70 0H-70L-77 -7Z" fill="#25253b"/>
     <g opacity=".55">
      <path d="M-72 -308V-11L-66 -5H66L72 -11V-308M-77 -30H77M-77 -36H77M-62 -308V-36M62 -308V-36M0 -298V-42" stroke-dasharray="none"/>
      ${repeat(2,j=>`<g transform="scale(${j?1:-1} 1)"><rect x="46" y="-97" width="36" height="47" rx="4" fill="#19192e"/><rect x="50" y="-91" width="26" height="35" rx="3"/>${repeat(4,k=>`<path d="M52 ${-61-k*8}h22"/>`)}</g>`)}
      ${repeat(8,j=>`<rect x="${-60+j*16}" y="-25" width="8" height="15" rx="3"/>`)}
     </g>
     <rect x="-10" y="-28" width="20" height="27" rx="3" fill="#101025" stroke-width="1.8"/>
    </g>
    <g class="rig">
     <g opacity=".55">
      ${repeat(2,j=>`<g transform="scale(${j?1:-1} 1)">
       <path d="M112 ${i?-42:12}V105H135V${i?-42:12}ZM117 ${i?-42:12}V104M129 ${i?-42:12}V104"/>
       <rect x="99" y="54" width="48" height="78" rx="4" fill="#191930"/>
       <rect x="104" y="60" width="37" height="43" rx="3"/>
       <circle cx="123" cy="81" r="15"/><circle cx="123" cy="81" r="6"/>${bolts(110,117,3,13)}
       <path d="M129 133V286H154V105H147M137 133V286M145 133V286"/>
       <rect x="155" y="137" width="32" height="78" rx="5"/>
       ${repeat(10,k=>`<path d="M157 ${142+k*7}l28 5"/>`)}
       <path d="M36 171L121 256M50 171L126 247"/>
      </g>`)}
      <path d="M-129 145H129V171H-129ZM-129 150H129M-129 166H129"/>
      ${bolts(-119,158,18,14)}
     </g>
     <path d="${shape}" stroke="#f4f4f4" fill="#333348" stroke-width="1.7"/>
     <path d="${i?'M-138 -48H-114L-39 4H39L114 -48H138':'M-138 6H138'}" opacity=".6"/>
     ${i?`<g class="latch" stroke="#f39a41" stroke-width="2">
       <rect x="-10" y="6" width="20" height="21" rx="3" fill="#101025"/>
       <path class="hook" d="M-5 15V-46H5V15Z" fill="#b46a29"/><circle cy="16" r="4" fill="#101025"/>
      </g>`:''}
    </g>
   </g>`;
  return {tank:$('.tank',svg),body:$('.rig',svg),hook:$('.hook',svg)};
 });
 function drawDrive(t){
  const approach=phase(t,.04,.47),back=phase(t,.57,.87);
  for(const [i,rig] of rigs.entries()){
   const seat=i?30:0;
   const y=268-(136+20-seat)*approach+103*back;
   const center=clamp((187-y+103*back)/25);
   const tx=295-(i?40*center:0);
   const ty=i?Math.min(132,y-103*back-30)+103*back:Math.min(132,y-103*back);
   set(rig.tank,'transform',`translate(${tx} ${ty})`);
   set(rig.body,'transform',`translate(255 ${y})`);
   if(i)set(rig.hook,'transform',`translate(0 ${16*(1-phase(t,.35,.41))}) scale(1 ${.35+.65*phase(t,.35,.41)})`);
  }
 }

 // Step selection and automatic playback share one set of trajectories.
 const motion={visible:false,mode:'loop',clock:0};
 const drive={visible:false,paused:false,time:0};
 const angleToRad=Math.PI/180;
 function drawSort(a,b,angle,active,opacity=[1,1]){
  const pos=paths.map((path,i)=>{
   const t=i?b:a;
   const point=path.getPointAtLength(lengths[i]*t);
   set(balls[i],'cx',point.x);
   set(balls[i],'cy',point.y);
   set(balls[i],'opacity',opacity[i]);
   set(path,'opacity',active===i||active===2?.68:.22);
   const ch=channels[i];
   ch.style.setProperty('--progress',active===2?1:t);
   if(i===active||active===2)set(ch,'aria-current','step');
   else ch.removeAttribute('aria-current');
   return point;
  });
  set(rotor,'transform',`rotate(${-angle})`);
  set(rear,'transform',`rotate(${-angle*1.7})`);
  // Flexible intake fingers give way at the surface of the large ball.
  const dx=pos[0].x-190,dy=pos[0].y-238;
  fingers.forEach((f,i)=>{
   const rad=(i*60-angle)*angleToRad;
   const u=Math.cos(rad),v=Math.sin(rad);
   const along=dx*u+dy*v,normal=dy*u-dx*v;
   const hit=along>0&&Math.abs(normal)<57?along-Math.sqrt(57*57-normal*normal):64;
   const length=Math.min(64,hit);
   const bend=(64-length)*1.14;
   set(f,'d',`M${23*u} ${23*v} Q${42*u} ${42*v} ${u*length-v*bend} ${v*length+u*bend}`);
  });
 }
 function control(btn,running,label){
  btn.classList.toggle('playing',running);
  const name=running?'Pause':label;
  if(btn.textContent!==name)btn.textContent=name;
  set(btn,'aria-label',name+(btn===play?' · Sorting by size':' · Designed for driving'));
 }
 function loopStart(){
  motion.mode='loop';motion.clock=0;control(play,true);
 }
 function sortFrame(dt){
  const m=motion;
  if(m.mode==='paused')return false;
  if(m.mode==='loop'){
   m.clock+=dt;
   // Start the second ball only after the first clears the shared entrance.
   const elapsed=m.clock;
   const times=[elapsed,elapsed-2800];
   const steps=times.map(t=>clamp((t%5600)/4050));
   const opacity=times.map((t,i)=>{
    const enter=t<5600?1:phase(t%5600,0,230);
    return enter*(1-phase(steps[i],.91,1));
   });
   drawSort(steps[0],steps[1],elapsed*360/2800,2,opacity);
   return true;
  }
  if(m.mode==='step'){
   m.clock+=dt;
   const t=phase(m.clock,0,2650);
   drawSort(m.step===0?t:1,m.step===1?t:0,540*t,m.step);
   if(t===1){m.mode='paused';control(play,false,'Play both')}
   return t!==1;
  }
  return false;
 }
 let raf=0,last=0;
 function frame(now){
  raf=0;
  if(less.matches||document.hidden)return;
  const dt=Math.min(48,now-last);
  last=now;
  let run=false;
  if(motion.visible)run=sortFrame(dt);
  if(drive.visible&&!drive.paused){
   drive.time+=dt;
   drawDrive(Math.min(1,drive.time/4800));
   if(drive.time>=4800){drive.paused=true;control(driveButton,false,'Replay')}
   else run=true;
  }
  if(run)wake();
 }
 function wake(){
  if(!raf&&!document.hidden&&!less.matches)raf=requestAnimationFrame(frame);
 }
 channels.forEach((ch,i)=>ch.onclick=()=>{
  if(less.matches)return;
  motion.step=i;motion.clock=0;motion.mode='step';control(play,true);wake();
 });
 play.onclick=()=>{
  if(motion.mode==='loop'||motion.mode==='step'){
   motion.resume=motion.mode;motion.mode='paused';control(play,false,'Resume');
  }else if(motion.mode==='paused'&&play.textContent==='Resume'){
   motion.mode=motion.resume;control(play,true);
  }else loopStart();
  wake();
 };
 driveButton.onclick=()=>{
  if(drive.time>=4800)drive.time=0;
  drive.paused=!drive.paused;control(driveButton,!drive.paused,'Resume');wake();
 };
 function reset(){
  loopStart();
  drive.time=0;drive.paused=false;
  channels.forEach(c=>c.disabled=less.matches);
  control(driveButton,true);
  if(less.matches){
   drawSort(1,1,0,2);drawDrive(1);
  }else{
   drawSort(0,0,0,2);drawDrive(0);wake();
  }
 }
 const seen=new IntersectionObserver(entries=>{
  for(const e of entries){
   const state=e.target===diagram?motion:drive;
   state.visible=e.isIntersecting && e.intersectionRatio >= (state===motion ? .55 : .62);
   if(state.visible)wake();
  }
 },{threshold:[0,.55,.62]});
 seen.observe(diagram);seen.observe(comparison);
 document.addEventListener('visibilitychange',wake);
 less.addEventListener('change',reset);
 reset();
})();
