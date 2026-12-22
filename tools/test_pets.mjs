// v0.18.0 companion pets: names, counts, call/wait/camp, dungeon preference, the 4-pet cap, nearest shop.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as G from '../js/state.js';
const rd = f => JSON.parse(fs.readFileSync(new URL('../data/' + f + '.json', import.meta.url), 'utf8'));
const files = fs.readdirSync(new URL('../data/', import.meta.url)).filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
G.setData(Object.fromEntries(files.map(f => [f === 'businesses' ? 'biz' : f, rd(f)])));
globalThis.localStorage = { setItem() {}, getItem() { return null; } };
const crest = { shape: 'heater', division: 'plain', c1: '#2453a6', c2: '#d9a933', charge: 'hammer', marks: [] };
G.setState(G.newState('T', 'H', crest)); const S = G.S;
assert.equal(S.pets.dungeon, 'wait'); assert.deepEqual(S.pets.cats, []); assert.deepEqual(S.pets.buttons, { dog: true, cat: false, eagle: false, fish: false }, 'cat and eagle buttons are off by default');
// old save without pets still loads
const old = JSON.parse(JSON.stringify(S)); delete old.pets; const m = G.migrate(old); assert.equal(m.pets.dungeon, 'wait');
// counts and cap
assert.equal(G.PET_CAP, 8); assert.equal(G.HORSE_CAP(), 10); assert.equal(G.petsOwned(), 0);
S.gold = 99999; for (const id of ['collie', 'beagle', 'labrador', 'husky']) assert.ok(G.dogBuy(id, true).ok, id);
assert.equal(G.petsOwned(), 4); assert.ok(G.dogBuy('akita', true).ok); G.petRelease('akita'); assert.ok(G.petBuy('cat', 'cat_bengal').ok && G.petBuy('eagle', 'eagle_bald').ok, 'other kinds have their own cap'); G.petRelease('cat_bengal'); G.petRelease('eagle_bald');
// names
assert.equal(G.dogName('collie'), 'Collie'); assert.ok(G.renameDog('collie', '  Rex ')); assert.equal(G.dogName('collie'), 'Rex'); assert.ok(!G.renameDog('akita', 'x'), 'not owned'); assert.ok(!G.renameDog('collie', ''));
// call, wait, camp
assert.equal(S.castle.dog, 'collie'); assert.equal(G.dogState('collie'), 'with you');
assert.ok(G.dogWait(100.4, 200.6)); assert.equal(S.castle.dog, null); assert.deepEqual(G.dogSpot('collie'), { x: 100, y: 201, auto: false }); assert.equal(G.dogState('collie'), 'waiting'); assert.equal(G.dogsWaiting().length, 1);
assert.ok(G.dogCall('collie')); assert.equal(S.castle.dog, 'collie'); assert.equal(G.dogSpot('collie'), null);
G.dogWait(5, 5); assert.ok(G.dogCall('beagle'), 'calling another dog works'); assert.equal(S.castle.dog, 'beagle'); assert.equal(G.dogState('collie'), 'waiting');
assert.ok(G.dogCamp()); assert.equal(S.castle.dog, null); assert.equal(G.dogState('beagle'), 'at camp'); assert.ok(G.dogCall('collie')); assert.equal(G.dogActive(), 'collie');
// houses
S.land.plots.al_wardwood_cabin = { bp: 'wardwood_cabin', done: true }; G.dogCall('husky'); assert.ok(G.homesOwned().length >= 1, 'a house to send to'); const hid = G.homesOwned()[0].id;
assert.ok(G.dogSend('husky', hid)); assert.equal(G.dogState('husky'), 'at a house'); assert.ok(G.dogCall('husky'), 'calling pulls it from the house'); assert.equal(G.dogHome('husky'), null);
// dungeon preference
G.setDungeonPref('along'); assert.equal(S.pets.dungeon, 'along'); G.setDungeonPref('nonsense'); assert.equal(S.pets.dungeon, 'wait');
// nearest shop and ranch
S.pos.x = 70 * 32; S.pos.y = 170 * 32; const n = G.nearestPlace('dog_shop'); assert.ok(n && n.name === 'Dog Shop' && n.tiles > 0 && n.dir.includes('north'), JSON.stringify(n)); assert.ok(G.nearestPlace('hartfield_barn').name);
// horse names
S.mounts.horse = { name: 'Biscuit', bond: 0, fed: { day: 0, n: 0 } }; assert.ok(G.renameHorseAt(0, 'Ember')); assert.equal(G.horse().name, 'Ember');

// ---- cats and eagles (v0.18.4)
const P = G.PETS(); assert.ok(P.cats.filter(c => !c.wild).length >= 10 && P.cats.filter(c => !c.wild).length <= 12 && P.eagles.length === 13);
const want = ['bengal', 'maine_coon', 'siamese', 'abyssinian', 'savannah', 'american_shorthair', 'siberian', 'russian_blue'].map(x => 'cat_' + x); for (const w of want) assert.ok(P.cats.find(c => c.id === w), w);
for (const w of ['golden', 'bonelli', 'steppe', 'tawny', 'eastern_imperial', 'spanish_imperial', 'bald', 'white_tailed', 'philippine', 'harpy', 'stellers_sea', 'martial', 'wedge_tailed']) assert.ok(P.eagles.find(c => c.id === 'eagle_' + w), w);
for (const d of [...P.cats.filter(c => !c.wild), ...P.eagles]) { assert.ok(D_sprites(d.id), d.id + ' sprite'); assert.ok(d.price > 0 && d.blurb); }
function D_sprites(id) { return G.D.sprites.animals[id]?.recipe?.variant === id; }
assert.ok(P.aggro.dog === 1 && P.aggro.eagle === 0.6 && P.aggro.cat === 0.2);
G.setState(G.newState('T', 'H', crest)); const T2 = G.S; T2.gold = 99999;
assert.ok(G.petBuy('cat', 'cat_bengal').ok && T2.pets.out.cat === 'cat_bengal' && G.petKind('cat_bengal') === 'cat');
assert.ok(G.petBuy('eagle', 'eagle_bald').ok && G.petBuy('cat', 'cat_siamese').ok && G.dogBuy('collie', true).ok);
assert.equal(G.petsOwned(), 4); assert.equal(G.petsOwned('cat'), 2); assert.ok(G.petBuy('eagle', 'eagle_golden').ok && G.petBuy('cat', 'cat_persian').ok && G.dogBuy('beagle', true).ok, 'each kind has its own cap of 4'); G.petRelease('eagle_golden'); G.petRelease('cat_persian'); G.petRelease('beagle');
assert.ok(G.renamePet('eagle_bald', 'Liberty') && G.petName('eagle_bald') === 'Liberty');
G.petWait('eagle', 50, 60); assert.equal(G.petState('eagle_bald'), 'waiting'); assert.equal(G.petsWaiting().length, 1); G.petCall('eagle_bald'); assert.equal(G.petOutId('eagle'), 'eagle_bald');
G.petCamp('cat_bengal'); assert.equal(G.petState('cat_bengal'), 'at camp'); assert.equal(G.petOutId('dog'), 'collie');
// the eagle fishes near water, with a cooldown
assert.ok(!G.eagleFish(false).ok); const f1 = G.eagleFish(true); assert.ok(f1.ok && T2.inv[P.fish] >= 1); assert.ok(!G.eagleFish(true).ok, 'cooldown');
T2.time.day += 1; assert.ok(G.eagleFish(true).ok); assert.equal(G.eagleSurveyReady(), ''); G.eagleSurveyDone(); assert.ok(G.eagleSurveyReady());
// strays and house cats
G.petRelease('cat_bengal'); G.petRelease('cat_siamese'); assert.equal(G.petsOwned(), 2);
const st = P.strays[0], hc = P.houseCats[0]; assert.ok(G.strays().length === P.strays.length + P.wildCats.length);
let r = G.catAdopt(hc, true); assert.ok(!r.ok && /not used to you/.test(r.msg), 'house cats need trust and the owner'); for (let i = 0; i < P.petNeed; i++) G.catPet(hc);
r = G.catAdopt(hc, true); assert.ok(r.ok && G.petHas(hc.breed) && G.petName(hc.breed) === hc.name && G.houseCats().length === P.houseCats.length - 1);
r = G.catAdopt(st, false); assert.ok(r.ok && G.petHas(st.breed)); assert.equal(G.petsOwned('cat'), 2); for (const id of ['cat_bengal', 'cat_siamese']) G.petBuy('cat', id); assert.equal(G.petsOwned('cat'), 4); assert.ok(G.petsOwned('cat') < G.PET_CAP, 'four cats are no longer full');
// shops exist, owners are proposed NPCs, spots are on open ground
for (const [id, kind] of [['cat_shop', 'cat'], ['bird_shop', 'eagle']]) { const b = G.D.world.buildings.find(x => x.id === id); assert.ok(b && G.D.biz.shops[id].pets === kind); assert.ok('.P'.includes(G.D.world.rows[b.door[1]][b.door[0]]), id + ' door'); for (const o of G.D.world.buildings) if (o.id !== id) assert.ok(b.x + b.w < o.x || o.x + o.w < b.x || b.y + b.h < o.y || o.y + o.h < b.y, id + ' overlaps ' + o.id); }
for (const c of [...P.strays, ...P.houseCats]) assert.ok('.Pn'.includes(G.D.world.rows[c.y][c.x]), c.id + ' stands on open ground');
for (const c of P.houseCats) { const o = G.D.npcs.npcs.find(n => n.id === c.owner); assert.ok(o && (o.proposed || /darius_kane|ama_owusu/.test(o.id)), 'owner is a proposed npc'); }
console.log('pets ok');

G.setState(G.newState('T','H',crest));G.S.gold=999999;
const dogs=G.petDefs('dog');for(const d of dogs.slice(0,8))assert.ok(G.dogBuy(d.id,true).ok);
assert.equal(G.petsOwned('dog'),8);assert.equal(G.dogBuy(dogs[8].id,true).ok,false);
assert.ok(G.petRelease(dogs[0].id));assert.ok(G.dogBuy(dogs[8].id,true).ok);
for(let i=0;i<10;i++)assert.ok(G.horseBuy(G.horseCoats()[0].id).ok);
assert.equal(G.horseBuy(G.horseCoats()[0].id).ok,false);assert.ok(G.horseRelease(0));assert.equal(G.stableHorses().length,9);

// regional adoption and gifting lifecycle
G.setState(G.newState('T','H',crest));G.S.gold=99999;
for(const c of G.regionalPets()){assert.ok(G.petDef(c.breed),c.breed);assert.ok(G.npcInfo(c.owner));const rows=c.y<0?G.D.world.north.rows:G.D.world.rows;assert.ok('.P:,'.includes(rows[c.y<0?rows.length+c.y:c.y][c.x]),c.id);}
const regional=G.regionalPets()[0];G.S.pos={x:regional.x*32+16,y:regional.y*32+24};assert.equal(G.regionalAdopt(regional.id).ok,false);for(let i=0;i<3;i++)G.catPet(regional);assert.ok(G.regionalAdopt(regional.id).ok);assert.equal(G.petName(regional.breed),regional.name);assert.equal(G.regionalAdopt(regional.id).ok,false);
G.meet('cass_tidelove');G.S.followers.party.push('cass_tidelove');assert.ok(G.giftCompanion('dog',regional.breed,'cass_tidelove').ok);const gifted=G.giftedCompanions()[0];assert.equal(gifted.custom_name,regional.name);assert.ok(!G.petHas(regional.breed));const home=G.companionHome(gifted);G.S.pos={x:home.x*32+16,y:home.y*32+16};assert.ok(G.reclaimCompanion(gifted.id).ok);assert.equal(G.petName(regional.breed),regional.name);

// Companion Trails: data, availability, consent route, trust, caps and persistence.
G.setState(G.newState('T','H',crest));G.S.gold=99999;
const roster=G.regionalPets();assert.equal(roster.length,40);assert.equal(new Set(roster.map(c=>c.id)).size,40);assert.equal(new Set(roster.map(c=>c.x+','+c.y)).size,40);
assert.equal(roster.filter(c=>G.petKind(c.breed)==='dog').length,19);assert.equal(roster.filter(c=>G.petKind(c.breed)==='eagle').length,17);
assert.equal(new Set(roster.filter(c=>G.petKind(c.breed)==='eagle').map(c=>c.breed)).size,13);
for(const c of roster){assert.ok(G.regionalPetsOf(c.owner).includes(c));assert.ok(G.D.sprites.animals[c.breed],c.breed);assert.ok(!G.D.world.buildings.some(b=>c.x>=b.x&&c.x<b.x+b.w&&c.y>=b.y&&c.y<b.y+b.h),c.id+' inside building');}
const trail=roster.find(c=>c.owner==='mara'),owner=G.npcInfo(trail.owner);G.S.pos={x:owner.x*32+16,y:owner.y*32+24};assert.deepEqual(G.regionalPetTrust(trail),{count:0,need:3});assert.match(G.regionalAdoptionWhy(trail.id,owner.id),/0\/3/);
for(let i=0;i<3;i++)G.catPet(trail);assert.equal(G.regionalAdoptionWhy(trail.id,'edric').includes('caretaker'),true);
assert.equal(G.regionalAdoptionWhy(trail.id,owner.id),null);assert.ok(G.regionalAdopt(trail.id,owner.id).ok);assert.equal(G.petName(trail.breed),'Maple');assert.equal(G.regionalPetsOf(owner.id).length,0);
const trailSave=G.migrate(JSON.parse(JSON.stringify(G.S)));assert.equal(trailSave.pets.adopted[trail.id],true);assert.equal(trailSave.pets.names[trail.breed],'Maple');
const bird=roster.find(c=>c.owner==='tamsin');for(let i=0;i<3;i++)G.catPet(bird);G.S.pos={x:0,y:0};assert.match(G.regionalAdoptionWhy(bird.id,bird.owner),/Visit/);G.S.pos={x:bird.x*32+16,y:bird.y*32+24};for(const d of G.petDefs('eagle').slice(0,G.PET_CAP))assert.ok(G.petBuy('eagle',d.id).ok);assert.equal(G.petBuy('eagle','eagle_harpy').ok,false);assert.ok(G.regionalAdoptionWhy(bird.id,bird.owner));assert.ok(G.petRelease(bird.breed));assert.ok(G.regionalAdopt(bird.id,bird.owner).ok);assert.equal(G.petName(bird.breed),bird.name);

// New eagle companions: adoption does not require purchasing, preserves name and uses the same cap.
for (const id of ['philippine','harpy','stellers_sea','martial','wedge_tailed']) {
 const c=roster.find(c=>c.breed==='eagle_'+id);assert.ok(c,id);
 G.setState(G.newState('T','H',crest));G.S.pos={x:c.x*32+16,y:c.y*32+24};
 assert.equal(G.regionalAdopt(c.id,c.owner).ok,false);
 for(let i=0;i<3;i++)G.catPet(c);
 assert.ok(G.regionalAdopt(c.id,c.owner).ok,c.id);assert.equal(G.petName(c.breed),c.name);
 assert.equal(G.migrate(JSON.parse(JSON.stringify(G.S))).pets.names[c.breed],c.name);
}

// Canine Court: all 14 new breeds, single specialty, bounded mechanics and seven adoptions.
const newBreeds=[["bloodhound","fetchRange",1.3],["great_pyrenees","homeGold",3],["saint_bernard","fetchRange",1.2],["irish_wolfhound","huntRange",1.15],["komondor","homeGold",2],["briard","followSpeed",1.12],["borzoi","chaseSpeed",1.15],["airedale_terrier","fetchSpeed",1.1],["australian_shepherd","fetchSpeed",1.15],["chow_chow","followGap",0.8],["belgian_tervuren","followSpeed",1.15],["giant_schnauzer","interval",0.92],["rhodesian_ridgeback","huntRange",1.2],["bernese_mountain_dog","homeGold",1]];
assert.equal(G.petDefs('dog').length,23);
const baseline=G.dogBehavior('shepherd');
assert.deepEqual(baseline,{hit:4,everyMs:1100,fetchRange:260,huntRange:170,followSpeed:1.25,chaseSpeed:1.7,fetchSpeed:1.7,followGap:1,homeGold:0});
for(const [id,kind,value] of newBreeds){
 const b=G.breedDef(id),a=G.D.sprites.animals[id];
 assert.ok(b.price>0&&b.breedBonus.label&&a.recipe.variant==='dog_'+id,id);
 assert.equal(b.breedBonus.kind,kind);assert.equal(b.breedBonus.value,value);
 const k=kind==='interval'?'everyMs':kind;
 const cfg=G.dogBehavior(id);assert.equal(cfg.hit,baseline.hit);
 for(const prop of Object.keys(baseline))assert.equal(cfg[prop],prop===k?(kind==='homeGold'?value:kind==='interval'?Math.round(baseline[prop]*value):baseline[prop]*value):baseline[prop],id+' '+prop);
}
const newOwned=roster.filter(c=>newBreeds.some(([id])=>id===c.breed));
assert.equal(newOwned.length,7);
for(const c of newOwned){G.setState(G.newState('T','H',crest));G.S.pos={x:c.x*32+16,y:c.y*32+24};assert.equal(G.regionalAdopt(c.id,c.owner).ok,false);
 for(let i=0;i<3;i++)G.catPet(c);assert.ok(G.regionalAdopt(c.id,c.owner).ok,c.id);assert.equal(G.petName(c.breed),c.name);
 assert.equal(G.migrate(JSON.parse(JSON.stringify(G.S))).pets.names[c.breed],c.name);}
G.setState(G.newState('T','H',crest));G.S.gold=999999;G.S.land.plots.al_wardwood_cabin={bp:'wardwood_cabin',done:true};
assert.ok(G.dogBuy('great_pyrenees',true).ok);assert.ok(G.dogSend('great_pyrenees','al_wardwood_cabin'));let before=G.S.gold;G.dogHomeGives();assert.equal(G.S.gold-before,9);

// Jewels of the Sea: roster identity, bounded abilities, water-only gifts, cap and persistence.
G.setState(G.newState('T','H',crest));G.S.gold=999999;
assert.equal(G.petDefs('fish').length,25);assert.equal(new Set(G.petDefs('fish').map(f=>f.id)).size,25);
assert.equal(G.fishBehavior('fish_tiger_shark').reach,156);assert.equal(G.fishBehavior('fish_dusky_shark').attackMs,1656);
assert.equal(G.fishBehavior('fish_bignose_unicornfish').findMs,76500);
assert.ok(G.fishBehavior('fish_silky_shark').follow>.08);
for(const h of G.fishSeaHomes())assert.ok(G.fishWaterAt(h.x*32+16,h.y*32+16),h.id);
for(const f of G.petDefs('fish').slice(0,8))assert.ok(G.petBuy('fish',f.id).ok);
assert.equal(G.petBuy('fish','fish_tiger_shark').ok,false);assert.ok(G.petRelease('fish_clownfish'));assert.ok(G.petBuy('fish','fish_tiger_shark').ok);
G.meet('cass_tidelove');G.S.followers.party.push('cass_tidelove');G.renamePet('fish_tiger_shark','Fin');
assert.equal(G.giftCompanion('fish','fish_tiger_shark','cass_tidelove','').ok,false);
const ocean=G.fishSeaHomes().find(h=>h.id==='sea:sz_reef');assert.ok(G.giftCompanion('fish','fish_tiger_shark','cass_tidelove',ocean.id).ok);
const marine=G.giftedCompanions()[0];assert.equal(marine.custom_name,'Fin');assert.equal(G.companionHome(marine).id,ocean.id);
assert.equal(G.reclaimCompanion(marine.id).ok,false);G.S.pos={x:ocean.x*32+16,y:ocean.y*32+16};assert.ok(G.reclaimCompanion(marine.id).ok);assert.equal(G.petName('fish_tiger_shark'),'Fin');
assert.ok(!G.fishAquariumEligible('fish_tiger_shark'));assert.ok(G.fishAquariumEligible('fish_pufferfish'));
assert.equal(G.fishAquarium('fish_pufferfish','not-owned').ok,false);

const estate=G.estateList().find(e=>G.homeOfDest('estate:'+e.id));
assert.ok(estate,'eligible estate exists');G.S.estates.owned[estate.id]=true;
const tankDest='estate:'+estate.id;assert.ok(G.fishAquariumPlaces().some(p=>p.id===tankDest));
assert.ok(G.fishAquarium('fish_pufferfish',tankDest).ok);
assert.equal(G.fishAquariumOccupant(tankDest),'fish_pufferfish');
assert.equal(G.fishAquarium('fish_blue_tang',tankDest).ok,false);
assert.ok(G.petCall('fish_pufferfish'));assert.equal(G.fishAquariumOccupant(tankDest),null);
