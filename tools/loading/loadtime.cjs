// node loadtime.cjs <file> <desktop|phone> [shotprefix]  : imports a save through the title screen and reports stage timings
const {chromium}=require('playwright');const f=process.argv[2],mode=process.argv[3]||'desktop',shot=process.argv[4];
(async()=>{const b=await chromium.launch();const vp=mode==='phone'?{width:390,height:780}:{width:1280,height:800};const p=await b.newPage({viewport:vp,deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const BASE=process.env.BASE||'http://localhost:8000';if(process.env.THROTTLE){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:+process.env.THROTTLE})}
await p.goto(mode==='phone'?BASE+'/m/':BASE+'/?desktop');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('#tImport');
await p.evaluate(()=>{window.__lt=[];window.__gap=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']});let last=performance.now();const tick=()=>{const n=performance.now();window.__gap=Math.max(window.__gap,n-last);last=n;requestAnimationFrame(tick)};requestAnimationFrame(tick)});
await p.evaluate(()=>{window.__seen=[];window.__tOpen=null;const t0=performance.now();setInterval(()=>{const e=document.getElementById('loadScreen');if(!e||e.hidden)return;if(window.__tOpen==null)window.__tOpen=Math.round(performance.now()-t0);const a=e.querySelector('li.active span')?.textContent||(e.classList.contains('failed')?'FAILED':'');const d=document.getElementById('loadDetail').textContent;const w=e.querySelector('.loadBar b').style.width;const last=window.__seen[window.__seen.length-1];if(!last||last[0]!==a)window.__seen.push([a,Math.round(performance.now()-t0),d,w])},30)});
const t0=Date.now();await p.setInputFiles('#importFile',f);
if(shot){await p.waitForTimeout(120);await p.screenshot({path:shot+'-120ms.png'});}
const r=await p.waitForFunction(()=>{const g=CODEMARK_GAME&&CODEMARK_GAME();const sc=g&&g.scene.getScene('world');return sc&&sc.sys.isActive()&&(sc.ready===undefined?!!sc.player:sc.ready)&&window.CODEMARK.S?{ok:1}:false},null,{timeout:90000,polling:50}).catch(e=>null);
const total=Date.now()-t0;await p.waitForTimeout(800);
const o=await p.evaluate(()=>({lt:window.__lt,maxGap:Math.round(window.__gap),stats:window.CODEMARK_LOADSTATS||null,dd:window.__d,perf:window.CODEMARK_PERF?window.CODEMARK_PERF.report():null,seen:window.__seen,tOpen:window.__tOpen,logN:CODEMARK.S.log.length,flags:Object.keys(CODEMARK.S.flags).length}));
if(shot){await p.screenshot({path:shot+'-done.png'})}
console.log(JSON.stringify({file:f.split('/').pop(),mode,total,...o,errs:errs.slice(0,2)}));await b.close()})();
