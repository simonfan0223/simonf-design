'use strict';
const gallery=document.querySelector('main'), cards=[...gallery.children], bio=document.querySelector('dialog');
const desktop=matchMedia('(min-width:521px) and (hover:hover)');
const phone=matchMedia('(max-width:520px),(max-width:800px) and (hover:none)');
const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
const turns=document.querySelector('.turn-controls');
const buttons=cards.map((card,i)=>{
 const button=document.createElement('button');
 const title=card.querySelector('.name').textContent;
 const number=card.querySelector('.num').textContent;
 button.type='button';
 button.textContent=number;
 button.setAttribute('aria-label',number+' '+title);
 button.appendChild(document.createElement('span')).textContent=title;
 button.onclick=()=>goTo(i);
 turns.appendChild(button);
 card.setAttribute('aria-label',title);
 return button;
});
const links=[...document.querySelectorAll('.index a')];
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const weights=cards.map(()=>25), velocities=cards.map(()=>0);
let selected=-1, frame=0, last=0, locked=false, active=0;
function advance(now,instant=false){
 const dt=Math.max(0,Math.min(.064,(now-last)/1000));
 last=now;
 const omega=19, decay=Math.exp(-omega*dt);
 let moving=false;
 cards.forEach((card,i)=>{
  const target=selected<0?25:i===selected?39:61/3;
  const delta=weights[i]-target, speed=velocities[i];
  const b=speed+omega*delta;
  weights[i]=target+(delta+b*dt)*decay;
  velocities[i]=(speed-omega*b*dt)*decay;
  if(instant||reduceMotion.matches||(Math.abs(weights[i]-target)<.004&&Math.abs(velocities[i])<.08)){
   weights[i]=target;velocities[i]=0;
  }else moving=true;
  card.style.flexGrow=desktop.matches?weights[i]:'';
 });
 frame=moving?requestAnimationFrame(advance):0;
}
function select(i,instant=false){
 if(!desktop.matches)i=-1;
 if(selected===i&&!instant)return;
 selected=i;
 gallery.toggleAttribute('data-active',i>=0);
 cards.forEach((card,j)=>{
  card.classList.toggle('active',j===i);
  links[j].classList.toggle('active',j===i);
 });
 if(instant||reduceMotion.matches){
  cancelAnimationFrame(frame);advance(performance.now(),true);
 }else if(!frame){
  last=performance.now();frame=requestAnimationFrame(advance);
 }
}
function reset(){locked=false;select(-1)}
// A stationary cursor must not select the cover moving under it.
document.addEventListener('pointermove',e=>{
 if(!desktop.matches||e.pointerType==='touch'||bio.open)return;
 if(locked&&!e.movementX&&!e.movementY)return;
 locked=false;
 const target=e.target.closest('a');
 const i=cards.indexOf(target), j=links.indexOf(target);
 if(i>=0||j>=0&&j<4)select(i>=0?i:j);
 else if(!gallery.contains(e.target)&&!e.target.closest('.index')||j>=4)select(-1);
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{if(!locked)select(-1)});
const stops=[];
let syncFrame=0,drag=null,suppressClick=false;
function measure(){
 const width=gallery.clientWidth, max=gallery.scrollWidth-width;
 cards.forEach((card,i)=>{
  stops[i]=i===0?0:i===cards.length-1?max:card.offsetLeft+(card.offsetWidth-width)/2;
 });
}
function sync(){
 syncFrame=0;
 if(!phone.matches)return;
 const x=gallery.scrollLeft;
 let best=0;
 stops.forEach((s,i)=>{if(Math.abs(s-x)<Math.abs(stops[best]-x))best=i});
 active=best;
 buttons.forEach((button,i)=>{
  const distance=x-stops[i];
  const neighbor=stops[i+Math.sign(distance)];
  const t=distance===0?1:neighbor===undefined?1:clamp(1-Math.abs(distance/(neighbor-stops[i])),0,1);
  button.style.flexGrow=1+2.55*t;
  button.style.setProperty('--exposure',t);
  if(i===active)button.setAttribute('aria-current','true');
  else button.removeAttribute('aria-current');
 });
}
function goTo(i,instant=false){
 active=clamp(i,0,cards.length-1);
 if(!phone.matches)return;
 gallery.scrollTo({left:stops[active],behavior:instant||reduceMotion.matches?'instant':'smooth'});
 if(instant||reduceMotion.matches)sync();
}
function layout(){
 if(phone.matches){measure();goTo(active,true)}
 else select(selected,true);
}
gallery.addEventListener('scroll',()=>{if(!syncFrame)syncFrame=requestAnimationFrame(sync)},{passive:true});
addEventListener('resize',layout);
phone.addEventListener('change',layout);
desktop.addEventListener('change',layout);
reduceMotion.addEventListener('change',layout);
// Keep touch and trackpad momentum on the native scroll layer.
// Mouse drags use the same snap points, projecting recent velocity on release.
gallery.addEventListener('dragstart',e=>{if(phone.matches)e.preventDefault()});
gallery.addEventListener('pointerdown',e=>{
 suppressClick=false;
 if(!phone.matches||e.pointerType!=='mouse'||e.button!==0)return;
 drag={start:gallery.scrollLeft,origin:e.clientX,x:e.clientX,t:e.timeStamp,v:0};
});
gallery.addEventListener('pointermove',e=>{
 if(!drag||e.pointerType!=='mouse'||!e.buttons)return;
 const dx=drag.origin-e.clientX;
 if(!suppressClick&&Math.abs(dx)<4)return;
 if(!suppressClick){
  suppressClick=true;gallery.classList.add('drag');gallery.setPointerCapture(e.pointerId);
 }
 const dt=e.timeStamp-drag.t;
 if(dt>0)drag.v=.35*drag.v+.65*(drag.x-e.clientX)/dt;
 drag.x=e.clientX;drag.t=e.timeStamp;
 gallery.scrollLeft=drag.start+dx;
});
function endDrag(e){
 if(!drag)return;
 const d=drag;drag=null;
 if(!suppressClick)return;
 const x=gallery.scrollLeft+(e.timeStamp-d.t<95?clamp(d.v,-2,2)*145:0);
 gallery.classList.remove('drag');
 goTo(stops.reduce((best,s,i)=>Math.abs(x-s)<Math.abs(x-stops[best])?i:best,0));
}
gallery.addEventListener('pointerup',endDrag);
gallery.addEventListener('pointercancel',endDrag);
gallery.addEventListener('click',e=>{
 if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation();suppressClick=false}
},true);
cards.forEach((card,i)=>{
 for(const target of [card,links[i],buttons[i]]){
  target.addEventListener('focus',()=>{
   if(!locked&&target.matches(':focus-visible')){
    if(desktop.matches)select(i);
    else if(target===card)goTo(i);
   }
  });
  target.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const n=({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:3})[e.key];
   if(n===undefined)return;
   e.preventDefault();locked=false;
   const j=clamp(n,0,3);
   (target===card?cards:target===buttons[i]?buttons:links)[j].focus({preventScroll:true});
   if(phone.matches)goTo(j);else select(j);
  });
  if(target!==buttons[i])target.addEventListener('click',e=>{
   if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   history.replaceState({...history.state,portfolioIndex:i},'');
  });
 }
});
document.addEventListener('focusin',e=>{
 if(!locked&&desktop.matches&&!cards.includes(e.target)&&!links.slice(0,4).includes(e.target))select(-1);
});
function restore(){
 let source=window.navigation?.activation?.from?.url||document.referrer;
 const i=cards.findIndex(c=>source&&new URL(source).pathname.replace(/index\.html$/,'')===c.pathname);
 const saved=history.state?.portfolioIndex;
 const n=performance.getEntriesByType('navigation')[0]?.type==='back_forward' && Number.isInteger(saved)?saved:i>=0?i:saved;
 if(Number.isInteger(n)&&cards[n]){
  active=n;locked=true;select(n,true);
 }
 layout();
}
restore();
addEventListener('pageshow',restore);
document.querySelector('#brand').onclick=document.querySelector('#projects').onclick=()=>{
 reset();goTo(0);
};
const fitPic=()=>{const w=document.querySelector('.ab-brand').getBoundingClientRect().width;if(w)bio.style.setProperty('--bw',w+'px')};
addEventListener('resize',()=>{if(bio.open)fitPic()});
document.querySelector('#about').onclick=()=>{reset();bio.showModal();fitPic();document.fonts&&document.fonts.ready.then(fitPic)};
document.querySelector('#close').onclick=()=>bio.close();
