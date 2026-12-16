// All distances use the original 1728 x 1050 illustration's coordinates.
(() => {
  const figure = document.querySelector('#separate .dia');
  const image = figure.querySelector('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !window.IntersectionObserver) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 1728;
  canvas.height = 1050;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.setAttribute('aria-hidden','true');
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(time,start,duration) {
    const t = Math.min(1,Math.max(0,(time-start)/duration));
    return t*t*t*(10+t*(-15+6*t));
  }
  function crop(x,y,w,h,dx=x,dy=y,dw=w,dh=h) {
    if (dw>0 && dh>0) ctx.drawImage(image,x,y,w,h,dx,dy,dw,dh);
  }
  function polygon(points) {
    ctx.beginPath();
    points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
  }
  const foldedX = [295,344.5,246,295];
  const bands = [[241,328],[369,457],[564,652],[850,1026]];
  const joints = [[328,343,353,369],[457,496,519,564],[652,724,768,850]];
  // A pull first separates the shoulders, then rolls the pinched seam open.
  // Each joint has its own travel. The last fold stays closed under the others.
  function pull(t) {
    const hinges = [[0,1080],[420,1350],[1120,1760]].map(([start,duration])=>{
      const travel=ease(t,start,duration);
      const angle=ease(t,start+duration*.22,duration*.78)*Math.PI/2;
      const aperture=1-Math.cos(angle);
      return {travel, aperture, align:Math.sin(angle)};
    });
    return hinges;
  }
  // Texture each triangular paper face separately. The shared crease vertices
  // act as hinges, so printed shading follows the paper all the way to its rim.
  function face(src,dst,shade) {
    const [[ax,ay],[bx,by],[cx,cy]]=src;
    const [[u,v],[w,z],[m,n]]=dst;
    const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    const a=((w-u)*(cy-ay)-(m-u)*(by-ay))/det;
    const b=((z-v)*(cy-ay)-(n-v)*(by-ay))/det;
    const c=((m-u)*(bx-ax)-(w-u)*(cx-ax))/det;
    const d=((n-v)*(bx-ax)-(z-v)*(cx-ax))/det;
    if(Math.abs(a*d-b*c)<.00001)return;
    ctx.save();
    polygon(dst);
    ctx.clip();
    ctx.save();
    ctx.transform(a,b,c,d,u-a*ax-c*ay,v-b*ax-d*ay);
    const y=Math.min(ay,by,cy);
    crop(1184,y,266,Math.max(ay,by,cy)-y);
    ctx.restore();
    if(shade){
      ctx.fillStyle=shade>0?'rgba(0,0,0,'+shade+')':'rgba(255,255,255,'+(-shade)+')';
      ctx.fill();
    }
    ctx.restore();
  }
  const vertices=(upper,lower,mid,r,a,b,c,d)=>[
    [upper-132,a],[upper+132,a],[mid+r,b],[mid+r,c],
    [lower+132,d],[lower-132,d],[mid-r,c],[mid-r,b],[mid,b],[mid,c]
  ];
  const panels=[[0,1,8],[0,8,7],[1,2,8],[7,8,6],[6,8,9],
                [8,2,3],[8,3,9],[5,6,9],[4,9,3],[5,9,4]];
  function body(t,hinges) {
    const scale=264/296;
    const x=foldedX.map((v,i)=>1317+(v-295)*scale*(1-(hinges[i]?.align??1)));
    const top=[],bottom=[];
    bottom[3]=1026;
    for(let i=3;i>=0;i--){
      const [a,b]=bands[i];
      top[i]=bottom[i]-(b-a);
      if(i)bottom[i-1]=top[i]-mix(8*scale,a-bands[i-1][1],hinges[i-1].travel);
    }
    joints.forEach(([a,b,c,d],i)=>{
      const {aperture,align}=hinges[i];
      const upper=x[i],lower=x[i+1],mid=(upper+lower)/2;
      const y=bottom[i],h=top[i+1]-y;
      const waist=(c-b)*aperture;
      const y1=y+(h-waist)*(b-a)/(b-a+d-c);
      const src=vertices(1317,1317,1317,110.5,a,b,c,d);
      const dst=vertices(upper,lower,mid,mix(2,110.5,aperture),y,y1,y1+waist,y+h);
      polygon(dst.slice(0,8));
      ctx.fillStyle='#aaa';ctx.fill();
      const shadow=(1-aperture);
      const tones=[.16,-.06,.33,.42,.42,.31,.31,.28,.09,.22];
      panels.forEach((ids,k)=>face(ids.map(j=>src[j]),ids.map(j=>dst[j]),tones[k]*shadow));
      // The two edges of a flattened seam only catch light until it opens.
      if(align<1){
        ctx.strokeStyle='rgba(245,245,245,'+(1-align)+')';
        ctx.lineWidth=1.7;
        for(const [first,last] of [[0,4],[1,5]]){
          ctx.beginPath();ctx.moveTo(...dst[first]);
          ctx.lineTo(mid,y1);ctx.lineTo(...dst[last]);ctx.stroke();
        }
      }
    });
    for(let i=0;i<4;i++){
      const [a,b]=bands[i];
      crop(1185,a,264,b-a,x[i]-132,top[i],264,b-a);
    }
    // The cap lifts clear of the neck before swinging away, as a rigid part.
    const lift=ease(t,1750,850), turn=ease(t,2180,1080);
    crop(1233,204,167,37,1233,top[0]-37*lift,167,37*lift);
    ctx.save();
    ctx.translate(1317-169.5*turn,top[0]-48-46*lift+5*turn);
    ctx.rotate(-.495*turn);
    ctx.scale(scale,scale);
    polygon([[-123,-49.5],[123,-49.5],[113.5,49.5],[-113.5,49.5]]);
    ctx.clip();
    crop(172,400,246,99,-123,-49.5);
    ctx.restore();
  }

  // Only cover the open shell. Both gold drawings stay in the original image.
  function frame(ms){
    ctx.clearRect(0,0,1728,1050);
    ctx.fillStyle='#0c0c0c';
    ctx.fillRect(1024,0,450,1050);
    const slide=ease(ms,630,1550), scale=mix(1,264/296,slide);
    const t=ms-2260;
    if(t>=0){
      const hinges=pull(t);
      ctx.save();
      // Leave room for the offset second tier until its crease straightens.
      ctx.translate(-20*(1-hinges[1].align),0);
      body(t,hinges);
      ctx.restore();
    }
    if(t<200 && ms>630){
      crop(0,0,530,1050);
      ctx.save();
      ctx.globalCompositeOperation="lighten";
      ctx.globalAlpha=(1-ease(t,0,200))*ease(ms,630,230);
      ctx.translate(mix(295,1297,slide),1026);
      ctx.scale(scale,scale);
      ctx.translate(-295,-1026);
      crop(80,380,430,665);
      ctx.restore();
      // The moving copy passes behind the fixed section and arrow.
      ctx.save();
      polygon([[584,393],[727,393],[721,498],[740,498],[740,591],
        [669,595],[690,616],[767,620],[767,700],[692,703],[650,725],
        [714,729],[714,810],[641,815],[664,835],[740,839],[740,1034],
        [569,1034],[569,839],[641,835],[621,815],[543,810],[543,728],
        [620,724],[655,703],[597,700],[597,620],[669,616],[647,595],
        [570,591],[570,498],[589,498]]);
      ctx.clip();
      ctx.clearRect(535,385,240,660);
      ctx.restore();
      ctx.clearRect(865,709,149,10);
      ctx.save();
      polygon([[986,694],[992,689],[1017,714],[992,739],[986,733],[1004,714]]);
      ctx.clip();
      ctx.clearRect(980,680,40,70);
      ctx.restore();
    }
    if(t>3250){
      ctx.globalAlpha=ease(t,3250,280);
      crop(1024,0,450,1050);
      ctx.globalAlpha=1;
    }
  }
  let raf=0, started=false;
  function play(){
    if(reduced.matches || !image.naturalWidth)return;
    started=true;
    cancelAnimationFrame(raf);
    const start=performance.now();
    figure.append(canvas);
    function draw(now){
      const elapsed=now-start;
      if(reduced.matches || elapsed>5800){canvas.remove();return}
      frame(elapsed);
      raf=requestAnimationFrame(draw);
    }
    draw(start);
  }
  figure.style.position='relative';
  figure.style.cursor='pointer';
  figure.tabIndex=0;
  figure.setAttribute('role','button');
  figure.setAttribute('aria-label',image.alt+'. Replay unfolding animation');
  figure.addEventListener('click',play);
  figure.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}
  });
  image.decode().then(()=>{
    if(started || reduced.matches)return;
    frame(0);
    figure.append(canvas);
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting && e.intersectionRatio>=.55))return;
      observer.disconnect();
      if(!started)play();
    },{threshold:.55});
    observer.observe(figure);
  }).catch(()=>canvas.remove());
})();
