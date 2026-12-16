(() => {
 const run=document.querySelector('.run'), stage=run.querySelector('.stage'), map=run.querySelector('.map');
 const motion=matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px), (prefers-reduced-motion: no-preference) and (min-width:600px) and (min-height:380px)');
 const items=[...run.querySelectorAll('li')], labels=items.map(li=>li.textContent);
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>x*x*(3-2*x);
 const phase=(t,a,b)=>ease(clamp((t-a)/(b-a)));
 const routes=[
  'M341 339 Q420 343 505 378',
  'M505 378 Q515 427 548 465',
  'M548 465 C540 407 610 385 671 406',
  'M671 406 C639 380 513 403 557 505',
  'M557 505 Q699 488 758 344',
  'M758 344 Q647 261 558 327'
 ];
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1060 795');
 svg.setAttribute('role','img');
 svg.setAttribute('aria-label','Team China’s robot on the Hydrogen Horizons field. Scroll or select a step to follow its route.');
 svg.innerHTML=`
 <defs>
  <clipPath id="bin"><path d="M568 453L580 435L590 433L616 441L620 448L617 500L605 521L597 521L568 512Z"/></clipPath>
  <radialGradient id="floor"><stop stop-color="#ddd"/><stop offset=".72" stop-color="#dadada"/><stop offset="1" stop-color="#d9d9d9" stop-opacity="0"/></radialGradient>
  <radialGradient id="shadow"><stop stop-opacity=".35"/><stop offset="1" stop-opacity="0"/></radialGradient>
  <radialGradient id="small" cx=".3" cy=".25" r=".8"><stop stop-color="#e5f7bd"/><stop offset="1" stop-color="#669737"/></radialGradient>
  <radialGradient id="large" cx=".3" cy=".25" r=".8"><stop stop-color="#c7f5f4"/><stop offset="1" stop-color="#278d93"/></radialGradient>
  <image id="arena" href="img/field.webp" width="1060" height="795" preserveAspectRatio="none"/>
 </defs>
 <use href="#arena"/>
 <g id="vacant"><ellipse cx="593" cy="478" rx="67" ry="84" fill="url(#floor)"/><path d="M577 490L560 514L601 527" stroke="#e8333d" stroke-width="3" fill="none"/></g>
 <g fill="#e8333d"><rect x="279" y="376" width="20" height="20" rx="3"/><rect x="373" y="272" width="20" height="20" rx="3"/></g>
 <g fill="#4a54c7"><rect x="702" y="494" width="20" height="20" rx="3"/><rect x="727" y="441" width="20" height="20" rx="3"/><rect x="750" y="388" width="20" height="20" rx="3"/></g>
 <g fill="none" stroke="#e8333d" stroke-width="2.5" stroke-linecap="round" id="trails">${routes.map(d=>'<path d="'+d+'"/>').join('')}</g>
 <path id="repeat" d="M671 406Q631 296 505 378" fill="none" stroke="#e8333d" stroke-width="2" stroke-dasharray="7 8"/>
 <g id="crate"><ellipse cx="591" cy="507" rx="50" ry="26" fill="url(#shadow)"/><use href="#arena" clip-path="url(#bin)"/></g>
 <ellipse id="shade" rx="20" ry="10" fill="url(#shadow)"/>
 <g id="player"><rect x="-14" y="-14" width="28" height="28" rx="4" fill="#e8333d" stroke="#fff" stroke-width="3"/></g>
 <g id="balls"><circle r="6" fill="url(#small)"/><circle r="6" fill="url(#small)"/><circle r="9" fill="url(#large)"/></g>
 <path id="arc" fill="none" stroke="#278d93" stroke-width="2" stroke-dasharray="4 6"/>
 <circle id="shot" r="10" fill="url(#large)"/>`;
 const find=id=>svg.querySelector('#'+id);
 const trails=[...find('trails').children], lengths=trails.map(p=>p.getTotalLength());
 const balls=[...find('balls').children];
 const attr=(el,k,v)=>el.setAttribute(k,v);
 const fade=(el,v)=>attr(el,'opacity',v);
 const place=(el,x,y,scale=1)=>attr(el,'transform',`translate(${x} ${y}) scale(${scale})`);
 const buttons=labels.map((label,i)=>{
  const b=document.createElement('button');
  b.type='button';b.innerHTML='<span>0'+(i+1)+'</span>'+label;
  b.onclick=()=>{
   const range=run.offsetHeight-stage.offsetHeight;
   const top=parseFloat(getComputedStyle(stage).top);
   const end=[.96,.95,.87,.96,.97][i];
   // Pin at the chosen step. A fresh scroll cancels playback immediately.
   window.scrollBy({top:run.getBoundingClientRect().top-top+range*(i+end)/5,behavior:'instant'});
   play={i,end,start:performance.now(),anchor:window.scrollY};
   update();
   if(!frame)frame=requestAnimationFrame(tick);
  };
  return b;
 });
 function paint(t){
  const index=Math.min(4,Math.floor(t));
  buttons.forEach((b,i)=>{
   b.style.setProperty('--fill',clamp(t-i));
   if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  const progress=[phase(t,.05,.66),phase(t,1.03,1.54),phase(t,2,2.4),phase(t,3,3.36),phase(t,3.36,3.9),phase(t,4,4.68)];
  const leg=index<3?index:t<3.36?3:index+1;
  trails.forEach((p,i)=>{
   attr(p,'stroke-dasharray',lengths[i]+' '+(lengths[i]+1));
   attr(p,'stroke-dashoffset',lengths[i]*(1-progress[i]));
   fade(p,i===leg?.96:i===leg-1?.32:.1);
  });
  const {x,y}=trails[leg].getPointAtLength(progress[leg]*lengths[leg]);
  const lift=phase(t,4.68,4.92);
  place(find('player'),x,y-24*lift);place(find('shade'),x,y+14,1-.35*lift);
  const push=progress[4];
  fade(find('vacant'),phase(t,3.30,3.36));
  const binX=leg===4?x+36-10*push:593+191*push;
  const binY=leg===4?y+4-18*push:509-179*push;
  attr(find('crate'),'transform',`translate(${binX} ${binY}) scale(${1-.19*push}) translate(-593 -509)`);
  balls.forEach((ball,i)=>{
   const collect=phase(t,.53+i*.06,.8+i*.06),drop=i<2?phase(t,1.54+i*.09,1.8+i*.09):0;
   const bx=x+(i-1)*9, by=y-20;
   place(ball,(522+i*10)*(1-collect)+bx*collect+(594-bx)*drop,(392-i*10)*(1-collect)+by*collect+(449-by)*drop-32*4*drop*(1-drop));
   fade(ball,i===2?1-phase(t,2.39,2.43):1-phase(drop,.84,1));
  });
  const flight=phase(t,2.4,2.84);
  const shotX=671+146*flight,shotY=386-162*flight-95*4*flight*(1-flight);
  place(find('shot'),shotX,shotY,1-.28*flight);
  fade(find('shot'),phase(t,2.39,2.43)*(1-phase(t,2.84,2.91)));
  attr(find('arc'),'d',`M671 386 Q${671+73*flight} ${386-271*flight} ${shotX} ${shotY}`);
  fade(find('arc'),1-phase(t,2.85,3.06));
  fade(find('repeat'),phase(t,2.74,2.89)*(1-phase(t,3,3.16)));
 }
 let frame=0,current=0,target=0,play=null,previous=0;
 function tick(now){
  const dt=Math.min(48,now-previous);
  previous=now;
  if(play){
   const u=clamp((now-play.start)/1850);
   current=play.i+play.end*u;
   if(u===1)play=null;
  }else current+=(1-Math.exp(-dt/78))*(target-current);
  if(Math.abs(current-target)<.001)current=target;
  paint(current);
  frame=!play&&current===target?0:requestAnimationFrame(tick);
 }
 function update(){
  if(!motion.matches)return;
  if(play&&Math.abs(window.scrollY-play.anchor)>1)play=null;
  target=5*clamp((parseFloat(getComputedStyle(stage).top)-run.getBoundingClientRect().top)/(run.offsetHeight-stage.offsetHeight));
  if(!frame&&current!==target)frame=requestAnimationFrame(tick);
 }
 function setup(){
  play=null;
  run.classList.toggle('active',motion.matches);
  items.forEach((li,i)=>li.replaceChildren(motion.matches?buttons[i]:labels[i]));
  if(motion.matches){map.append(svg);paint(current);update()}else svg.remove();
 }
 motion.addEventListener('change',setup);
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',update);
 setup();
})();
