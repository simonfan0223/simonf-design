// Scroll through the year on the two original photographs.
(() => {
  const cal = document.querySelector('#calendar');
  const track = cal.querySelector('.track');
  const stage = track.querySelector('.g3');
  const lamp = stage.querySelector('.split');
  const phone = stage.querySelector('.ph');
  const [off, on] = lamp.querySelectorAll('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const months = 'January February March April May June July August September October November December'.split(' ');
  const colors = ['#9fb3e2','#c1a5d9','#eeb7ca','#f4c9a3','#fae6a4','#bce0c6',
                  '#8ed0d4','#81abe9','#af91d4','#da9cbf','#f2b5a6','#d4dae8'];
  const clamp = x => Math.max(0, Math.min(x, 1));
  const smooth = x => x*x*(3-2*x);

  // The ring, labels and controls share phone.jpg's original pixel coordinates.
  function makeDisplay(lights) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1200 1628');
    svg.setAttribute('aria-hidden','true');
    function add(tag, attrs) {
      const node = document.createElementNS(svg.namespaceURI,tag);
      for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
      svg.append(node);
      return node;
    }
    function label(x,y,size,fill,anchor='middle') {
      return add('text',{x,y,'text-anchor':anchor,fill,'font-size':size,
        'font-family':'Helvetica Neue, Helvetica, Arial, sans-serif','font-weight':300});
    }
    add('rect',{x:174,y:236,width:512,height:940,fill:'#070604'});
    add('circle',{cx:430,cy:458,r:5,fill:'#fff'});
    const dial = months.map((_,i) => add('rect',{
      x:420,y:258,width:20,height:82,transform:'rotate('+i*30+' 430 458)'
    }));
    const title = label(430,791,42,'#fafafa');
    const counter = label(430,1150,18,'#a09da0');
    add('rect',{x:195,y:845,width:470,height:96,rx:48,fill:'#201f1d'});
    const active = add('rect',{class:'mode-selection',x:201,y:851,width:229,height:84,rx:42,fill:'#41403e'});
    const labels = [label(315,905,34,'#fff'),label(544,905,34,'#fff')];
    label(195,1018,24,'#bbb8b4','start').textContent='Brightness';
    const percent=label(665,1018,24,'#bbb8b4','end');
    add('rect',{x:195,y:1053,width:470,height:5,rx:2.5,fill:'#575554'});
    const level=add('rect',{x:195,y:1053,width:470,height:5,rx:2.5,fill:'#fff'});
    const thumb=add('circle',{class:'slider-handle',cy:1055.5,r:17,fill:'#fff'});
    const modes=document.createElement('div');
    modes.className='modes';
    modes.setAttribute('role','group');
    modes.setAttribute('aria-label','Lamp mode');
    let warm=false, current=-1;
    let manual=false, armed=false, demoTimer;

    function setWarm(value) {
      warm=value;
      lights.classList.toggle('warm',warm);
      paint();
    }
    // A deliberate choice always wins, including dragging the slider while
    // the automatic warm-light preview is on screen.
    function takeControl() {
      manual=true;
      clearTimeout(demoTimer);
      lights.classList.remove('demo');
    }
    function preview(time,inView) {
      if(manual)return;
      if(!inView || time<12) {
        clearTimeout(demoTimer);
        if(warm)setWarm(false);
        lights.classList.remove('demo');
        if(time<11)armed=true;
        else if(!inView)armed=false;
      } else if(armed && time>=12.5) {
        armed=false;
        lights.classList.add('demo');
        // Briefly show the complete ring before switching. No scroll events
        // are intercepted, and the return also works if scrolling stops.
        demoTimer=setTimeout(()=>{
          setWarm(true);
          demoTimer=setTimeout(()=>setWarm(false),1500);
        },180);
      }
    }
    const buttons=['Calendar','Warm'].map((name,i)=>{
      labels[i].textContent=name;
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-label',name);
      button.addEventListener('click',()=>{
        takeControl();
        setWarm(i===1);
      });
      modes.append(button);
      return button;
    });
    function paint() {
      const index=Math.max(0,current-1);
      title.textContent=warm?'Warm light':months[index];
      counter.textContent=warm?'':current+' of 12 months recorded';
      dial.forEach((tick,i)=>{
        tick.setAttribute('fill',warm?'#ffe3bb':i<current?colors[i]:'none');
        tick.setAttribute('stroke',warm?'none':i===index?'#fafafa':i>=current?'#676568':'none');
        tick.setAttribute('stroke-width',i===index?4:1.6);
      });
      active.setAttribute('x',warm?430:201);
      active.setAttribute('fill',warm?'#584533':'#41403e');
      buttons.forEach((button,i)=>{
        const selected=i===Number(warm);
        button.setAttribute('aria-pressed',String(selected));
        labels[i].setAttribute('fill',selected?'#fff':'#bcbab8');
      });
    }

    const slider=document.createElement('input');
    slider.type='range';
    slider.min=0;
    slider.max=100;
    slider.value=100;
    slider.setAttribute('aria-label','Lamp brightness');
    function brightness() {
      const fraction=Number(slider.value)/100;
      // Blend against the actual unlit image so the metal stays visible.
      lights.style.opacity=fraction;
      level.setAttribute('width',470*fraction);
      thumb.setAttribute('cx',195+470*fraction);
      percent.textContent=slider.value+'%';
      slider.setAttribute('aria-valuetext',percent.textContent);
    }
    modes.addEventListener('pointerdown',takeControl);
    slider.addEventListener('pointerdown',takeControl);
    slider.addEventListener('input',()=>{takeControl();brightness()});
    brightness();
    phone.append(svg,modes,slider);
    phone.querySelector('img').alt='The Lighthouse app showing the months of the year.';
    return (time,inView)=>{
      preview(time,inView);
      const count=Math.min(12,Math.ceil(time-.1));
      if(count===current)return;
      current=count;
      if(!warm)paint();
    };
  }

  // Only these six front faces emit light. The unlit photograph supplies
  // the metal edges and the whole rear assembly, regardless of the mode.
  const faces = [
    [718,785,'M718 710 L784 678 V1810 H718Z'],
    [574,717,'M575 647 L716 626 V1810 H574Z'],
    [395,571,'M396 546 L570 555 V1810 H395Z'],
    [223,388,'M224 410 L387 451 V1810 H223Z'],
    [120,211,'M121 244 L210 315 V1810 H120Z'],
    [72,143,'M72 77 L116 74 L91 152 V1810 H72Z M106 154 L142 77 V241 L120 244 L118 1810 H106Z']
  ];

  // Filter only the glass, before the brightness blend. Each face gets a
  // separate mip pyramid so a bright panel can't bleed across a metal edge.
  const rearGlass = [
    [72,215,'M72 0 H214 V304 L146 239 L143 241 V75 L116 73 L72 76Z'],
    [214,344,'M215 0 H343 V429 L225 400 V312 L215 304Z']
  ];
  // Average residual flecks on the reduced texture. Weight by coverage so
  // sloping tops stay sharp and samples outside the glass contribute nothing.
  function soften(level,rx,ry) {
    const ctx=level.getContext('2d');
    const {width:w,height:h}=level;
    const pixels=ctx.getImageData(0,0,w,h);
    const src=pixels.data;
    const out=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(!src[i+3])continue;
      let r=0,g=0,b=0,sum=0;
      for(let v=Math.max(0,y-ry);v<=Math.min(y+ry,h-1);v++){
        const wy=ry+1-Math.abs(v-y);
        for(let u=Math.max(0,x-rx);u<=Math.min(x+rx,w-1);u++){
          const j=(v*w+u)*4;
          const weight=src[j+3]*wy*(rx+1-Math.abs(u-x));
          r+=src[j]*weight;
          g+=src[j+1]*weight;
          b+=src[j+2]*weight;
          sum+=weight;
        }
      }
      out.data[i]=r/sum;
      out.data[i+1]=g/sum;
      out.data[i+2]=b/sum;
      out.data[i+3]=src[i+3];
    }
    ctx.putImageData(out,0,0);
  }

  function glassTexture(source,unlit) {
    const W=source.naturalWidth, H=source.naturalHeight;
    function surface(width,height) {
      const c=document.createElement('canvas');
      c.width=width;
      c.height=height;
      return c.getContext('2d',{willReadFrequently:true});
    }
    const result=surface(W,H);
    result.drawImage(source,0,0);
    for (const [left,right,outline] of (unlit ? faces.concat(rearGlass) : faces)) {
      const width=right-left;
      const path=new Path2D(outline);
      const sheet=surface(width,H);
      sheet.save();
      sheet.translate(-left,0);
      sheet.clip(path);
      sheet.drawImage(source,0,0);
      sheet.restore();

      // Halving in steps averages even isolated bright flecks. Sample farther
      // along the long axis of the blade to retain narrow vertical highlights.
      let level=sheet.canvas;
      const passes=unlit ? 5 : 4;
      for(let i=0;i<passes;i++) {
        const w=i<passes-2 ? Math.ceil(level.width/2) : level.width;
        const h=Math.ceil(level.height/2);
        const next=surface(w,h);
        next.drawImage(level,0,0,w,h);
        level=next.canvas;
      }
      // The broad central blade has the strongest grain when unlit.
      if(left===395) soften(level,unlit?5:2,unlit?3:2);
      else if(left===72 && right===215) soften(level,2,1);
      sheet.clearRect(0,0,width,H);
      sheet.drawImage(level,0,0,width,H);
      // Resolve the mask after upsampling. Canvas stores premultiplied
      // colors, so the recovered RGB already excludes out-of-face samples.
      const pixels=sheet.getImageData(0,0,width,H);
      for(let i=3;i<pixels.data.length;i+=4) {
        if(pixels.data[i]) pixels.data[i]=255;
      }
      sheet.putImageData(pixels,0,0);
      result.save();
      result.clip(path);
      result.globalAlpha=unlit ? .975 : .95;
      result.drawImage(sheet.canvas,left,0);
      result.restore();
    }
    return result.canvas;
  }

  // Fade only the narrow reflection to the left of the top bevel. Follow
  // its diagonal so the metal edge and the rear panel stay crisp.
  function featherReflection(resting,glowing) {
    const x0=72,y0=42,w=44,h=126;
    const glass=resting.getContext('2d'), light=glowing.getContext('2d');
    const unlit=glass.getImageData(x0,y0,w,h);
    const lit=light.getImageData(x0,y0,w,h);
    for(let y=0;y<h;y++) {
      const row=y+y0;
      const edge=Math.max(91,116-25*Math.max(0,row-74)/78);
      for(let x=0;x<w;x++) {
        if(x+x0>=edge)continue;
        const i=(y*w+x)*4;
        // Bridge the thin highlight in the unlit plate, then ease in the
        // reflection above it. Both light modes use this same alpha.
        const fade=smooth(clamp((row-77+x*.07)/86));
        lit.data[i+3]*=fade;
        if(row>=119)continue;
        const mix=smooth(y/(119-y0));
        const falloff=smooth(clamp((w-x)/7))*(1-smooth(clamp((row-92)/27)));
        for(let c=0;c<3;c++) {
          const back=unlit.data[x*4+c];
          const face=unlit.data[((119-y0)*w+Math.min(x,17))*4+c];
          unlit.data[i+c]+=falloff*(back+(face-back)*mix-unlit.data[i+c]);
        }
      }
    }
    glass.putImageData(unlit,x0,y0);
    light.putImageData(lit,x0,y0);
  }

  function makeLight() {
    const resting=glassTexture(off,true);
    const glowing=glassTexture(on,false);
    featherReflection(resting,glowing);
    resting.className='unlit-glass';
    resting.setAttribute('aria-hidden','true');
    const W=on.naturalWidth, H=on.naturalHeight;
    const lights=document.createElement('div');
    lights.className='lighting';
    lights.setAttribute('aria-hidden','true');
    const colorsLayer=document.createElement('div');
    colorsLayer.className='lit-colors';
    const warm=document.createElement('canvas');
    warm.width=W;
    warm.height=H;
    warm.style.width='100%';
    const base=warm.getContext('2d');
    const mask=new Path2D();
    // Both modes use the same cleaned texture. The calendar keeps the
    // original colors, while the warm layer below uses its luminance.
    const beams=faces.map(([left,right,outline])=>{
      const path=new Path2D(outline);
      mask.addPath(path);
      const canvas=document.createElement('canvas');
      canvas.className='beam';
      canvas.width=right-left;
      canvas.height=H;
      canvas.style.left=left/W*100+'%';
      canvas.style.width=canvas.width/W*100+'%';
      const ctx=canvas.getContext('2d');
      ctx.translate(-left,0);
      ctx.clip(path);
      ctx.drawImage(glowing,0,0);
      colorsLayer.append(canvas);
      return canvas;
    });
    // Neutral warm light is the resting layer beneath the original colors.
    base.clip(mask);
    base.drawImage(glowing,0,0);
    const pixels=base.getImageData(0,0,W,H);
    const data=pixels.data;
    // Estimate a neutral light field from the KeyShot render. Peak channel
    // and RMS retain bright blue and pink areas that grayscale underweights.
    // Only this warm canvas is changed; the colored beams above use the source.
    const lightAt=i=>{
      const r=data[i],g=data[i+1],b=data[i+2];
      return .65*Math.max(r,g,b)+.35*Math.sqrt((r*r+g*g+b*b)/3);
    };
    for(const [left,right] of faces) {
      const wide=left===faces[1][0] || left===faces[2][0];
      const profile=new Float32Array(right-left);
      let total=0, columns=0;
      for(let x=left;x<right;x++) {
        let sum=0, samples=0;
        for(let i=x*4;i<data.length;i+=W*4) {
          if(data[i+3]<250)continue;
          sum+=lightAt(i);
          samples++;
        }
        if(!samples)continue;
        profile[x-left]=sum/samples;
        total+=sum/samples;
        columns++;
      }
      if(!columns)continue;
      // Keep the full cross-panel falloff. On the two broad faces, blend
      // only a little of the vertical average to soften color-band changes.
      const mean=total/columns;
      const lift=wide ? .65*(184-mean) : 0;
      for(let x=left;x<right;x++) {
        const column=profile[x-left]||mean;
        for(let i=x*4;i<data.length;i+=W*4) {
          if(!data[i+3])continue;
          const raw=lightAt(i);
          const l=Math.min(255,raw+(wide ? .32 : 0)*(column-raw)+lift);
          const white=l+.045*l*clamp((255-l)/65);
          const warmth=l*(1-.52*clamp((l-185)/65));
          // Roll off the red channel smoothly instead of clipping the hot edge.
          const red=white+warmth*.205;
          data[i]=red<=235 ? red : 255-20*Math.exp((235-red)/20);
          data[i+1]=white-warmth*.014;
          data[i+2]=white-warmth*.28;
        }
      }
    }
    base.putImageData(pixels,0,0);
    lights.append(warm,colorsLayer);
    lamp.append(resting,lights);
    lamp.classList.add('enhanced');
    off.alt='The Lighthouse panels glowing in warm white or in the colors of the year.';
    const previous=[];
    const reveal=time=>{
      // Spread the six visible faces over the twelve ticks on the phone.
      const progress=time*faces.length/12;
      beams.forEach((beam,i)=>{
        const t=smooth(clamp((progress-i)/.94));
        if(previous[i]===t)return;
        previous[i]=t;
        beam.style.opacity=String(clamp(t*3));
        beam.style.maskPosition='0 '+t*100+'%';
      });
    };
    return {lights,reveal};
  }

  function start() {
    let illuminate, display;
    let pin=0, distance=0, hold=0, frame=0, clock, last;
    function draw(t) {
      frame=0;
      const offset=pin-track.getBoundingClientRect().top;
      const target = distance ? clamp(offset/distance)*12.55 : 6.99;
      if (clock===undefined || !distance) clock=target;
      else clock+=(target-clock)*(1-Math.exp(-Math.min(48,t-last)/68));
      last=t;
      if (Math.abs(clock-target)<.002) clock=target;
      if (display) {
        display(clock, distance>0 && offset<=distance+hold);
        illuminate(clock);
      }
      if (clock!==target) request();
    }
    function request() { if (!frame) frame=requestAnimationFrame(draw); }
    function layout() {
      const nav = document.querySelector('.nav').offsetHeight;
      const active = !reduced.matches && innerHeight>450;
      track.classList.toggle('pinned',active);
      const imageHeight = Math.max(lamp.offsetTop+lamp.offsetHeight,phone.offsetTop+phone.offsetHeight);
      pin = Math.max(nav+8, Math.round((innerHeight + nav - imageHeight)/2));
      distance = active ? Math.max(1450,Math.min(innerHeight*2.45,2600)) : 0;
      // Keep the existing month-by-month pace, then leave the controls
      // pinned a little longer for the demo and the visitor's own input.
      hold=active ? Math.round(innerHeight*1.3) : 0;
      track.style.setProperty('--pin',pin+'px');
      track.style.setProperty('--length',(stage.offsetHeight+distance+hold)+'px');
      request();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(stage);
    addEventListener('resize',layout);
    reduced.addEventListener('change',layout);
    addEventListener('scroll',request,{passive:true});
    // Reserve the scroll distance before anchor navigation. Prepare the
    // light textures just once, as the photographs approach the viewport.
    layout();
    const prepare = new IntersectionObserver(entries=>{
      if (!entries.some(e=>e.isIntersecting)) return;
      prepare.disconnect();
      off.loading=on.loading='eager';
      Promise.all([off.decode(),on.decode()]).then(()=>{
        const {lights,reveal} = makeLight();
        illuminate = reveal;
        display = makeDisplay(lights);
        request();
      }).catch(()=>{
        track.classList.remove('pinned');
        observer.disconnect();
        removeEventListener('resize',layout);
        removeEventListener('scroll',request);
        reduced.removeEventListener('change',layout);
      });
    },{rootMargin:'1200px 0px'});
    prepare.observe(cal);
  }
  start();
})();
