const {chromium}=require('playwright');const fs=require('fs');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const out={};const errs=[];
for(const [name,vp,url] of [['desktop',{width:1280,height:800},'http://localhost:8000/?desktop'],['phone',{width:390,height:780},'http://localhost:8000/m/']]){
const p=await b.newPage({viewport:vp,deviceScaleFactor:name==='phone'?2:1});p.on('pageerror',e=>errs.push(name+': '+e.message));
await p.goto(url);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('#tImport');
const shot=async t=>p.screenshot({path:`docs/screenshots/v0.46.36.8/${t}-${name}.png`});
const visible=()=>p.evaluate(()=>{const o=document.getElementById('loadScreen');return !!o&&!o.hidden});
const ready=()=>p.waitForFunction(()=>{const sc=CODEMARK_GAME&&CODEMARK_GAME()&&CODEMARK_GAME().scene.getScene('world');return sc&&sc.ready&&document.getElementById('loadScreen').hidden},null,{timeout:60000,polling:50});
const ovText=()=>p.evaluate(()=>{const o=document.getElementById('loadScreen');return o.hidden?null:{title:o.querySelector('h2').textContent,active:o.querySelector('li.active span')?.textContent||(o.classList.contains('failed')?'FAILED':''),err:o.querySelector('.loadErrMsg').textContent,hint:o.querySelector('.loadErrHint').textContent,btns:[...o.querySelectorAll('[data-load]:not([hidden])')].map(b=>b.textContent)}});
// 1. a slow, real-progress read of a large file (350 KB served in 8 chunks)
await p.evaluate(()=>{window.__slow=async(text,chunks,delay)=>{const bytes=new TextEncoder().encode(text);const f=new File([bytes],'slow.json');f.stream=()=>{let i=0;const n=Math.ceil(bytes.length/chunks);return new ReadableStream({async pull(c){await new Promise(r=>setTimeout(r,delay));if(i>=bytes.length){c.close();return}c.enqueue(bytes.slice(i,i+n));i+=n}})};return f}});
const big=fs.readFileSync(SP+'/s351k.json','utf8');
await p.evaluate(async(t)=>{const U=await import('/js/ui.js');const f=await window.__slow(t,8,260);window.__ac=U.UI.handlers.onImport(f,{title:true})},big);
await p.waitForTimeout(700);await shot('stage-reading');const reading=await p.evaluate(()=>({detail:document.getElementById('loadDetail').textContent,w:document.querySelector('.loadBar b').style.width}));out[name+'_reading']=reading;
await p.waitForTimeout(1800);out[name+'_afterRead']=await ovText();
await p.waitForFunction(()=>{const o=document.getElementById('loadScreen');return !o.hidden&&o.querySelector('li.active span')?.textContent==='Building world'},null,{timeout:20000,polling:30}).catch(()=>{});
await p.waitForTimeout(500);await shot('stage-building');out[name+'_building']=await p.evaluate(()=>({detail:document.getElementById('loadDetail').textContent,w:document.querySelector('.loadBar b').style.width}));
await ready();out[name+'_done']=await p.evaluate(()=>({hero:CODEMARK.S.hero,flags:Object.keys(CODEMARK.S.flags).length}));await shot('ready');
// 2. errors leave the game alone
const bads=[['damaged','{"kind":"codemark-packet","state":{"crest":{}'],['wrong','{"hello":1}'],['empty',''],['badshape',JSON.stringify({kind:'codemark-packet',state:{crest:{shape:'heater'},pos:'north'}})],['truncatedcode','CMK1.H4sIAAAAAAAAA6tWykxRslLKTS0uTi0CAMoKr']];
out[name+'_errors']={};
for(const [k,txt] of bads){
 await p.evaluate(async t=>{const U=await import('/js/ui.js');U.UI.handlers.onImport(t||' ',{})},txt);
 await p.waitForFunction(()=>document.getElementById('loadScreen').classList.contains('failed'),null,{timeout:10000});
 out[name+'_errors'][k]=await ovText();if(k==='damaged')await shot('error');
 await p.click('[data-load="back"]');await p.waitForTimeout(200);out[name+'_errors'][k].closed=!(await visible());out[name+'_errors'][k].heroStill=await p.evaluate(()=>CODEMARK.S.hero)}
// 3. cancel while reading
await p.evaluate(async(t)=>{const U=await import('/js/ui.js');const f=await window.__slow(t,40,120);U.UI.handlers.onImport(f,{})},big);
await p.waitForTimeout(500);await p.click('[data-load="cancel"]');await p.waitForTimeout(300);out[name+'_cancel']={closed:!(await visible()),hero:await p.evaluate(()=>CODEMARK.S.hero)};
// 4. the world fails to build: Retry and Return to game
await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world');window.__orig=sc.buildFauna;sc.buildFauna=()=>{throw new Error('simulated build failure')}});
await p.evaluate(async t=>{const U=await import('/js/ui.js');U.UI.handlers.onImport(t,{})},big);
await p.waitForFunction(()=>document.getElementById('loadScreen').classList.contains('failed'),null,{timeout:30000});out[name+'_buildfail']=await ovText();await shot('error-build');
await p.evaluate(()=>{const sc=CODEMARK_GAME().scene.getScene('world');sc.buildFauna=window.__orig});
await p.click('[data-load="back"]');await ready();out[name+'_returned']=await p.evaluate(()=>({hero:CODEMARK.S.hero,ready:CODEMARK_GAME().scene.getScene('world').ready}));
await p.close()}
console.log(JSON.stringify(out,null,1));console.log('errors',errs.slice(0,3));await b.close()})();
