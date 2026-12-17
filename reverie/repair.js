(() => {
 'use strict';
 const figure=document.getElementById('dr');
 const photo=figure.querySelector('img');
 const scene=figure.closest('.ex');
 const labels=[...figure.querySelectorAll('span')];
 const dots=[...figure.querySelectorAll('.dot')];
 const keys=[...scene.nextElementSibling.querySelectorAll('li:not(.x)')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const W=1460,H=1980, paper='#f4f4f4', red='#7a231c';
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>v*v*(3-2*v);
 const phase=(ms,start,duration)=>ease(clamp((ms-start)/duration));
 const surface=(w,h)=>{
  const c=document.createElement('canvas');
  c.width=w;c.height=h;return c;
 };
 const canvas=surface(W,H), ctx=canvas.getContext('2d');
 if(!ctx)return;
 canvas.setAttribute('aria-hidden','true');
 const replay=document.createElement('button');
 replay.type='button';replay.className='repair-replay';
 replay.innerHTML='<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3V7H6M2.2 7A6 6 0 1 1 3.8 12.3" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/></svg>Replay';
 // Leader positions in the original JPEG, with one group per existing label.
 const leaders=[
  [[694,501,694,473]], [[991,799,1141,799]], [[992,1123,1141,1123],[992,1153,1141,1153]],
  [[1072,1270,1141,1270]], [[526,1436,1141,1436]], [[1017,1511,1136,1511]],
  [[753,1735,862,1735]], [[753,1788,862,1788]]
 ];
 const layers=[];
 // All cutting is done once. The only visible image at rest is the original.
 function cutParts(){
  const source=surface(W,H), s=source.getContext('2d');
  s.drawImage(photo,0,0);
  for(const group of leaders.slice(1))for(const [x,y,end] of group){
   s.drawImage(photo,x-2,y-4,end-x+4,1,x-2,y-2,end-x+4,4);
  }
  function layer(group,bounds,path,travel,lift,delay,prepare,hit=path){
   const [x,y,w,h]=bounds;
   const sprite=surface(w,h), g=sprite.getContext('2d');
   g.translate(-x,-y);
   const mask=new Path2D(path);
   if(prepare)prepare(g,source);
   g.save();g.clip(mask);
   g.drawImage(source,x,y,w,h,x,y,w,h);
   g.restore();
   layers.push({group,sprite,x,y,travel,lift,delay,hit:new Path2D(hit)});
  }
  // Terminal, gasket and the three fasteners come out beneath the enclosure.
  const gasket='M532 1703Q451 1711 475 1737Q491 1758 615 1765Q756 1764 742 1736Q737 1722 687 1712L687 1733Q684 1750 624 1750Q531 1751 524 1731Z';
  layer(7,[450,1678,300,200],
   'M524 1731Q524 1710 548 1691Q597 1681 669 1699Q688 1704 688 1713L688 1758Q738 1763 742 1783Q743 1810 627 1816L638 1871L592 1875L584 1857L537 1858L541 1810Q463 1801 471 1769Q473 1754 525 1752Z',
   [0,-101],[0,13],75);
  layer(6,[456,1698,294,72],gasket,[0,-103],[0,-6],75);
  layer(7,[484,1835,240,70],
   'M489 1837h18v35h-18Z M599 1869h19v34h-19Z M700 1841h22v33h-22Z',
   [0,-144],[0,23],0);
  const board='M422 1439L531 1422L705 1454L668 1461L666 1481L606 1486L601 1499L565 1496L532 1493L529 1479L495 1483L489 1469L471 1473L468 1449Z';
  const seam='M560 1370Q724 1385 886 1395L947 1373';
  // Preserve the PCB in the cavity. Continue the narrow rear rim behind the lid.
  layer(5,[68,1366,1036,307],seam+'L1101 1375V1671H72V1371Z',
   [0,0],[0,0],0,(g,img)=>{
    g.save();g.clip(new Path2D(seam+'Q751 1364 560 1370Z'));
    g.drawImage(img,560,1396,390,25,560,1368,390,29);g.restore();
   },'M80 1385Q1196 1325 1090 1441L947 1535L924 1622Q865 1684 449 1653L318 1494Z');
  // The PCB is part of the stationary image and needs a separate focus mask only.
  layer(4,[413,1416,302,90],board,[0,0],[0,0],0);
  const cover='M110 1227L570 1214Q700 1223 896 1231L897 1219L884 1214L885 1195Q972 1198 980 1212L981 1223Q1061 1232 1063 1250L1061 1282L1050 1292C1095 1320 999 1359 886 1395C596 1369 274 1355 110 1277L182 1275L110 1249Z';
  layer(3,[101,1186,975,218],cover,[0,70],[0,-12],195,(g,img)=>{
   // The missing strip of cherrywood under the front casting shares its grain.
   g.save();g.clip(new Path2D('M562 1240L570 1213Q616 1190 881 1195L924 1203V1242Z'));
   g.drawImage(img,570,1233,328,24,560,1195,356,44);
   g.fillStyle='#674632';g.beginPath();g.ellipse(766,1209,173,14,0,0,Math.PI*2);g.fill();
   g.restore();
  });
  // Rebuild the obscured half from the exposed rim. The casting crosses the
  // centerline below the cone, so neither half contains the bottom center.
  const woofer='M784 1081Q863 1081 905 1090Q932 1094 936 1101Q982 1105 982 1113V1123Q982 1129 928 1133L926 1137Q983 1142 982 1151Q980 1161 914 1164L901 1187Q894 1193 839 1196L784 1198Z';
  layer(2,[583,1074,405,141],woofer,[0,94],[0,-14],300,(g,img)=>{
   g.save();g.translate(1568,0);g.scale(-1,1);
   g.clip(new Path2D(woofer));
   g.drawImage(img,784,1077,200,132,784,1077,200,132);g.restore();
  });
  const unit=layers.at(-1);
  unit.hit.addPath(new Path2D(woofer),new DOMMatrix([-1,0,0,1,1568,0]));
  const driver=unit.sprite.getContext('2d');
  driver.save();
  driver.setTransform(1,0,0,1,-583,-1074);
  driver.drawImage(source,776,1084,8,30,776,1084,8,30);
  const metal=driver.createLinearGradient(682,0,886,0);
  for(const [offset,color] of [[0,'#51443d'],[.12,'#bebcba'],[.29,'#837d77'],[.53,'#615e59'],[.78,'#89827d'],[.9,'#d7d7d6'],[1,'#78706a']])metal.addColorStop(offset,color);
  driver.fillStyle=metal;
  driver.fill(new Path2D('M683 1192Q784 1200 885 1192V1202Q876 1210 784 1210Q692 1210 683 1202Z'));
  const cone=driver.createLinearGradient(0,1171,0,1198);
  cone.addColorStop(0,'#392b1e');cone.addColorStop(1,'#281c13');
  driver.fillStyle=cone;
  driver.fill(new Path2D('M723 1195L745 1181L776 1171H792L823 1181L845 1195Q784 1200 723 1195Z'));
  driver.restore();
  layer(2,[748,1050,231,64],
   'M753 1054H769V1082H753Z M955 1068H976V1099H955Z M781 1087Q786 1081 792 1087V1111H781Z',
   [0,120],[0,-27],100);
  const back='M856 0H1008C1123 270 1282 219 1240 378C1206 485 1068 598 996 668C932 744 904 869 1318 978L1321 1002Q1304 1015 1165 1036L1165 1024L1055 979L636 981L642 828Q780 749 800 596C814 496 808 401 834 307Q864 219 856 0Z M331 967Q470 928 571 873Q584 938 571 982L337 985Z';
  layer(1,[319,0,1010,1040],back,[-103,61],[13,0],400,(g,img)=>{
   g.save();g.clip(new Path2D('M564 878Q620 851 649 823L653 980L564 982Z'));
   g.drawImage(img,649,825,37,157,560,823,98,160);g.restore();
  });
  layer(0,[628,506,134,200],
   'M635 605C630 526 674 483 720 530C763 566 770 697 706 699Q674 700 650 655Z',
   [-8,114],[10,0],475);
  layer(0,[725,488,55,183],
   'M729 496L754 489L756 506L730 510Z M749 654L773 648L776 664L750 668Z',
   [-47,123],[19,-2],550);
  const front='M558 0H595C588 278 588 460 603 522C611 561 641 595 651 659C665 731 639 776 636 943C635 1006 637 1062 644 1086C658 1128 751 1165 897 1220L896 1231C665 1218 157 1184 84 1141L85 1131C483 1094 574 1081 576 946C584 822 492 726 493 642C493 579 539 557 549 380Q558 223 558 0Z';
  layer(1,[77,0,824,1236],front,[113,115],[-13,0],400);
 }
 // Playback and focus both use rigid translations of the same cutouts.
 const end=1950;
 let elapsed=0,prev=0,raf=0,visible=false,ready=false,started=false,selected=-1,pinned=-1;
 const focus=leaders.map(()=>0);
 const groups=leaders.map((_,i)=>[labels[i],dots[i],keys[i]]);
 function render(){
  const opening=elapsed<end;
  const amount=Math.max(...focus);
  const active=opening||amount>.001;
  figure.classList.toggle('show-parts',active);
  if(!active)return;
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
  function draw(l){
   const t=clamp((elapsed-l.delay)/975);
   const closed=1-t*t*(3-2*t);
   const k=reduced.matches?0:ease(focus[l.group]);
   const x=l.x+l.travel[0]*closed+l.lift[0]*k;
   const y=l.y+l.travel[1]*closed+l.lift[1]*k;
   // The original is cropped across the two tips. Continue only that top edge.
   if(!l.y&&y>0)ctx.drawImage(l.sprite,0,0,l.sprite.width,2,x,0,l.sprite.width,y+3);
   ctx.drawImage(l.sprite,x,y);
  }
  layers.forEach(draw);
  if(amount>0){
   ctx.fillStyle='rgba(244,244,244,'+(.72*amount)+')';
   ctx.fillRect(0,0,W,H);
   for(const l of layers)if(focus[l.group]>0){
    ctx.globalAlpha=ease(focus[l.group]);draw(l);
   }
   ctx.globalAlpha=1;
  }
  leaders.forEach((lines,i)=>{
   const start=1160+i*54;
   const p=phase(elapsed,start,290);
   const a=focus[i];
   const dim=1-.58*Math.max(0,amount-a);
   const opacity=phase(elapsed,start+130,265)*dim;
   labels[i].style.opacity=opacity;
   dots[i].style.opacity=opacity;
   if(!p)return;
   ctx.strokeStyle=a>.05?red:'#585858';
   ctx.lineWidth=(a>.05?1.45:.8)*W/canvas.width;
   ctx.globalAlpha=(i===0?a:dim)*p;
   for(const [x,y,x2,y2] of lines){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x2-x)*p,y+(y2-y)*p);ctx.stroke();
   }
  });
  ctx.globalAlpha=1;
  labels[8].style.opacity=phase(elapsed,1660,280)*(1-.58*amount);
 }
 function schedule(){
  if(ready&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);
 }
 function tick(now){
  raf=0;
  const dt=prev?Math.min(64,now-prev):0;prev=now;
  elapsed=Math.min(end,elapsed+dt);
  let moving=false;
  focus.forEach((v,i)=>{
   const target=Number(i===selected);
   const step=reduced.matches?1:dt/185;
   focus[i]=v<target?Math.min(target,v+step):Math.max(target,v-step);
   moving ||= focus[i]!==target;
  });
  render();
  if(elapsed<end||moving)schedule();
  else{
   prev=0;
   if(selected<0)for(const label of [...labels,...dots])label.style.removeProperty('opacity');
   scene.classList.remove('unfolding');
  }
 }
 function choose(i){
  selected=i;
  groups.forEach((g,n)=>g.forEach(el=>{
   el.classList.toggle('chosen',n===i);
   el.setAttribute('aria-pressed',String(n===pinned));
  }));
  if(i!==-1){elapsed=end;started=visible=true}
  schedule();
 }
 function toggle(i){pinned=pinned===i?-1:i;choose(pinned)}
 function replayMotion(){
  pinned=-1;choose(-1);focus.fill(0);elapsed=0;prev=0;started=visible=true;
  scene.classList.add('unfolding');render();schedule();
 }
 function bind(){
  groups.forEach((g,i)=>g.forEach(el=>{
   el.setAttribute('role','button');el.tabIndex=el===dots[i]?-1:0;
   el.setAttribute('aria-label',labels[i].textContent.replace(/\n/g,' '));
   el.setAttribute('aria-pressed','false');
   el.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&elapsed===end)choose(i);
   });
   el.addEventListener('pointerleave',()=>{if(elapsed===end)choose(pinned)});
   el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))choose(i)});
   el.addEventListener('blur',()=>{if(elapsed===end)choose(pinned)});
   el.onclick=()=>toggle(i);
   el.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(i)}
   };
  }));
  // Direct selection also works on narrow screens with numbered callouts.
  function partAt(e){
   const box=figure.getBoundingClientRect();
   const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
   ctx.resetTransform();
   for(let n=layers.length-1;n>=0;n--){
    const l=layers[n];
    if(ctx.isPointInPath(l.hit,x,y))return l.group;
   }
   return -1;
  }
  figure.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||elapsed<end||e.target!==photo)return;
   const i=partAt(e);
   photo.style.cursor=i<0?'':'pointer';
   const next=i<0?pinned:i;
   if(next!==selected)choose(next);
  });
  figure.addEventListener('pointerleave',()=>{if(elapsed===end)choose(pinned)});
  photo.onclick=e=>{if(elapsed===end)toggle(partAt(e))};
  document.addEventListener('pointerdown',e=>{
   if(pinned!==-1&&!scene.contains(e.target)&&!scene.nextElementSibling.contains(e.target)){
    pinned=-1;choose(-1);
   }
  });
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&selected!==-1){pinned=-1;choose(-1)}
  });
  replay.onclick=replayMotion;
  document.addEventListener('visibilitychange',()=>{prev=0;schedule()});
  reduced.addEventListener('change',()=>{elapsed=end;prev=0;schedule()});
 }
 function init(){
  try{cutParts()}catch{return}
  figure.prepend(canvas);figure.append(replay);
  ready=true;
  if(reduced.matches)elapsed=end;
  else scene.classList.add('unfolding');
  function fit(){
   const scale=Math.min(1,figure.clientWidth*(devicePixelRatio||1)/W);
   canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);render();
  }
  fit();bind();
  new ResizeObserver(fit).observe(figure);
  // Wait for the assembly to enter before starting. Once started, a small
  // scroll must not freeze the ending or prevent a manual replay.
  new IntersectionObserver(([entry])=>{
   if(entry.intersectionRatio>=.62||elapsed===end)started=true;
   visible=entry.isIntersecting&&started;
   prev=0;schedule();
  },{threshold:[0,.62],rootMargin:'-56px 0px 0px'}).observe(figure);
 }
 const loader=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  loader.disconnect();photo.loading='eager';photo.decode().then(init).catch(()=>{});
 },{rootMargin:'650px 0px'});
 loader.observe(figure);
})();
