// writes big test saves into the scratchpad: node mksave.cjs
const {chromium}=require('playwright');const fs=require('fs');const SP=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8000/?desktop');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('#tNew');await p.click('#creatorForm .primary');await p.waitForTimeout(3500);
for(const [name,logN,flagN] of [['s351k',400,14000],['s1500k',400,64000],['s5000k',400,220000]]){
 const text=await p.evaluate(([logN,flagN])=>{const S=CODEMARK.S;S.log=[];for(let i=0;i<logN;i++)S.log.push({at:new Date(1.7e12+i*60000).toISOString(),day:1+(i>>5),text:'Sold '+(i%7)+' cabbage at Applewick, bought grain; met '+['Tsu','Mari','Tem','Henri'][i%4]+' near the old well and talked about the harvest (entry '+i+')'});for(let i=0;i<flagN;i++)S.flags['test_flag_'+i]=true;S.house='Saphir';return JSON.stringify(CODEMARK.toPacket())},[logN,flagN]);
 fs.writeFileSync(SP+'/'+name+'.json',text);console.log(name,Math.round(text.length/1024)+' KB')}
await b.close()})();
