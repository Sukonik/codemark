import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as G from '../js/state.js';
const dir=new URL('../data/',import.meta.url);
G.setData(Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>[f==='businesses.json'?'biz':f.slice(0,-5),JSON.parse(fs.readFileSync(new URL(f,dir),'utf8'))])));
globalThis.localStorage={setItem(){},getItem(){return null;}};
const fresh=()=>G.setState(G.newState('Shop','Tester',{shape:'heater',division:'plain',c1:'#2453a6',c2:'#d9a933',charge:'hammer',marks:[]}));
const shop='cl_lyceria_cloth',cfg=G.D.biz.shops[shop];
const ui=fs.readFileSync(new URL('../js/ui.js',import.meta.url),'utf8');
const fitSource=ui.slice(ui.indexOf('function fitRoomData('),ui.indexOf('// v0.44.6: the Wardrobe is a fitting room.'));
let notices=[],renders=0;
const ctx={G,shopTry:{style:null,person:'you'},esc:s=>String(s),wdDrawTo(){},toast:m=>notices.push(m),refreshHud(){},renderSheet(){renders++;}};
vm.createContext(ctx);vm.runInContext(fitSource,ctx);
const bindSource=ui.slice(ui.indexOf('function bindShopTrade('),ui.indexOf('export function openShop(kind)'));
vm.runInContext(bindSource,ctx);
fresh();G.S.gold=1000;
for(const id of [...G.D.wardrobe.shops.clothing,...G.D.wardrobe.shops.swimshop]){
 const stock=G.D.biz.shops[id],fit=ctx.fitRoomData(stock);
 assert.ok(fit?.offers.length,id+' has mirror offers');
 const ids=fit.offers.map(x=>x.st.id);assert.equal(new Set(ids).size,ids.length,id+' unique styles');
 assert.ok(fit.offers.every(x=>Object.keys(x.o.give).length===1),id+' bundles excluded from mirror');
 for(const entry of fit.offers)assert.ok(ctx.fitRoomHtml(id,fit).includes('data-buy='),id+' direct buy controls');
}
assert.equal(ctx.fitRoomData(cfg).offers.filter(x=>x.st.id==='casual_tee').length,1,'tee appears once');
// The actual shop renderer lists the capsule by its own name and contents.
ctx.openSheet=(_title,tabs)=>{ctx.tabs=tabs;};
vm.runInContext(ui.slice(ui.indexOf('export function openShop(kind)'),ui.indexOf('// v0.40.9.4: the Inside tab')).replace('export function','function'),ctx);
ctx.openShop(shop);
const html=ctx.tabs.find(t=>t.id==='shop').render();
assert.match(html,/Casual capsule: all five everyday looks/);
assert.match(html,/Includes: Jeans and tee/);
assert.match(html,/Sell spare outfits/);
assert.match(html,/Your gold: 1,000/);

const body={querySelector(){return null;},querySelectorAll(){return[];}};
ctx.bindShopTrade(body,shop,cfg);
const click=dataset=>body.onclick({target:{closest(sel){if(sel==='button')return {disabled:false};const key=({'[data-buy]':'buy','[data-clothes-sell]':'clothesSell','[data-try]':'try'})[sel];return key&&key in dataset?{dataset}:null;}}});
const p=G.stallDeal(40,shop),before=G.S.gold;
click({buy:'buy_wd_casual_tee'});
assert.equal(G.S.gold,before-p,'actual click deducts quoted price');assert.equal(G.S.inv.wd_casual_tee,1,'actual click grants outfit');
assert.match(notices.at(-1),/Bought/);assert.ok(renders>0);
click({buy:'buy_wd_casual_tee'});assert.equal(G.S.gold,before-p,'owned outfit not charged again');
G.S.gold=0;click({buy:'buy_wd_casual_flannel'});assert.equal(G.S.inv.wd_casual_flannel,undefined);assert.match(notices.at(-1),/more gold/);
assert.equal(G.shopPurchase(shop,'missing').ok,false);
// Bundle is explicitly purchased under its own ID and grants all five looks.
G.S.gold=1000;const gold=G.S.gold;click({buy:'bundle_casual'});
assert.equal(G.S.gold,gold-G.stallDeal(190,shop));assert.equal(G.S.inv.wd_casual_tee,2);
for(const id of Object.keys(cfg.sells.find(o=>o.id==='bundle_casual').give))assert.ok(G.S.inv[id]>0,id);
const g=G.S.gold;assert.equal(G.shopPurchase(shop,'bundle_casual').ok,false);assert.equal(G.S.gold,g);
G.setOutfit('you','casual','casual_tee');
const r=G.clothingResale(shop).find(r=>r.id==='wd_casual_tee');assert.equal(r.count,1);assert.equal(r.price,10);
click({clothesSell:'wd_casual_tee',n:'all'});assert.equal(G.S.inv.wd_casual_tee,1);assert.equal(G.S.gold,g+10);assert.equal(G.outfitChoice('you').style.id,'casual_tee');
assert.equal(G.sellClothing(shop,'wd_casual_tee',1).ok,false,'last copy retained');
assert.equal(G.sellClothing(shop,'wd_casual_tee',-1).ok,false);assert.equal(G.sellClothing(shop,'wd_casual_tee',NaN).ok,false);
G.S.inv.wd_swim_kou_blue=3;assert.ok(!G.clothingResale(shop).some(x=>x.id==='wd_swim_kou_blue'),'exclusive gift excluded');
// Observers see the inventory and payment together, never a half-finished purchase.
fresh();G.S.gold=100;let observed=false;
const off=G.on(type=>{if(type==='gold'){observed=true;assert.equal(G.S.inv.wd_casual_tee,1);assert.equal(G.S.gold,100-G.stallDeal(40,shop));}});
assert.equal(G.shopPurchase(shop,'buy_wd_casual_tee').ok,true);off();assert.ok(observed);
console.log('Clothing trade: unique mirror stock, real click purchases, bundles, affordability, atomic updates and safe resale passed.');
// v0.46.36.3: goods that are not in items.json (Applewick's apples) can still be bought
{fresh();G.S.gold=100;const r=G.shopPurchase('applewick_market','am_apple');assert.equal(r.ok,true,r.msg);assert.equal(G.S.inv.apple,3);}
