const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 fs.mkdirSync('captures',{recursive:true});
 const browser=await chromium.launch({channel:'chrome'});
 let errors=0;
 for(const [width,height] of [[320,668],[390,844],[768,1024],[1440,900],[1920,1080]]){
 const mobile=width<=768,viewport={width,height};
 const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,...([390,1440].includes(width)?{recordVideo:{dir:'captures',size:viewport}}:{})});
 const p=await ctx.newPage();
 p.on('pageerror',e=>{console.log('error',e.message);errors++});
 p.setDefaultTimeout(4800);
 const pause=ms=>p.waitForTimeout(ms);
 const check=(val,label)=>{console.log(width,label,val);if(!val)errors++};
 const shot=async label=>{await p.screenshot({path:'captures/'+width+'-'+label+'.png'});check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' fits')};
 try{
 for(const port of [8001,8000]){
 await p.goto('http://127.0.0.1:'+port+'/');await pause(300);await shot(port===8001?'old':'new')
 }
 const active=()=>p.evaluate(()=>document.querySelector('.turn-controls [aria-current]')?.textContent||'');
 if(mobile){
 const c=await ctx.newCDPSession(p);
 for(let i=0;i<=15;i++){
 await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:width*(.8-i*.041),y:height*.46}]});await pause(16)
 }
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await pause(700);check((await active()).startsWith('02'),'swipe');
 }else{
 for(const n of [0,2,3,0,1]){
 const box=await p.locator('main figure').nth(n).boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+80);await pause(65);
 }
 await pause(520);
 check(await p.evaluate(()=>document.querySelectorAll('main figure')[1].clientWidth/document.querySelector('main').clientWidth>.37),'rapid hover')
 }
 await shot('second');
 await p.locator('main figure').nth(1).click({force:true});await p.waitForURL('**/lighthouse/');
 await pause(190);await shot('transition');await pause(680);await shot('hero');
 await p.goBack();await pause(870);await shot('return');
 check(mobile?(await active()).startsWith('02'):await p.locator('main a.active').getAttribute('href')==='lighthouse/','restored');
 if(width===1440){
 for(let i of [0,2,3]){
 const item=p.locator('main a').nth(i);await item.hover({force:true});await pause(450);await item.click({force:true});await pause(800);await shot('hero-'+i);
 await p.locator('.nav .home').first().click();await pause(900);
 }
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.locator('main a').first().focus();await p.keyboard.press('ArrowRight');check(await p.evaluate(()=>document.activeElement.getAttribute('href')==='lighthouse/'),'keyboard');
 }
 }catch(e){console.log(width,e.message);errors++}
 await ctx.close();
 if(p.video())fs.renameSync(await p.video().path(),'captures/'+width+'.webm')
 }
 await browser.close();process.exitCode=errors?1:0
})()