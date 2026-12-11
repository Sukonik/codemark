// Age bands are original CODEMARK draft lore, not universal fantasy canon.
export const HUMAN_AGES=[['Late teen',18,21],['Adult',22,27],['Working adult',28,44],['Executive adult',45,60],['Senior',61,74],['Elderly',75,106]];
export const ELF_AGES=[['Young adult',20,79],['Adult',80,219],['Elder',220,499],['Ancient',500,1000]];
export const DWARF_AGES=[['Young adult',20,39],['Adult',40,119],['Elder',120,219],['Ancient',220,400]];
export const SPECIES=['human','elf','dwarf','catfolk','tigerfolk','dogfolk','wolffolk','raccoonfolk','tanukifolk','lion','avian','beastfolk','spirit'];
export const REGIONS=[
{number:8,name:'Eldertree',kind:'Hidden kingdom',people:'Elves',magic:'Ancient tree and nature magic',palette:['#417e6c','#c5e2b2'],lore:'A living forest citadel hidden behind root gates and moonlit bridges. Its welcoming cities host dwarven artisans and beastfolk traders; outsiders enter by invitation and mutual respect.'},
{number:9,name:'Runestone',kind:'Forgotten kingdom',people:'Dwarves',magic:'Historic rune and earth magic',palette:['#72677e','#d8b16c'],lore:'A lost mountain realm beyond the known Hammerdeep passages. Ancient rune gates preserve forgotten engineering, and its craft guilds welcome elves and beastfolk. Its rediscovery is a proposed story arc, not a replacement for Hammerdeep.'},
{number:10,name:'Tigrin',kind:'Hidden kingdom',people:'Catfolk and tigerfolk',magic:'Wild heraldry and guardian magic',palette:['#a45b39','#e8c57d'],lore:'A court of cat and tiger houses, with elevated jungle halls and hunter traditions. Tigrin governs the two culturally distinct nearby towns of Houndwatch and Maskwood. Its ports and markets welcome elves and dwarves.'},
{number:11,name:'Houndwatch',kind:'Town under Tigrin',people:'Dogfolk and wolffolk',magic:'Tracking and protective wards',palette:['#496a88','#c2d6d2'],lore:'A frontier town of trackers, patrol captains and innkeepers. It protects the routes to Tigrin and welcomes visiting elven and dwarven guilds.'},
{number:12,name:'Maskwood',kind:'Town under Tigrin',people:'Raccoonfolk and tanukifolk',magic:'Illusion and craft magic',palette:['#89585a','#e6cba1'],lore:'A lantern-lit trade town with mask makers, brewers and clever woodland artisans. Its cosmopolitan markets welcome elves and dwarves alongside beastfolk.'}];
export function bands(species){return species==='elf'?ELF_AGES:species==='dwarf'?DWARF_AGES:HUMAN_AGES;}
export function ageOf(species,age){const b=bands(species),n=Math.max(b[0][1],Math.min(b.at(-1)[2],Math.round(Number(age)||b[1][1])));return {age:n,age_group:b.find(x=>n>=x[1]&&n<=x[2])[0]};}
export function maturity(species,age){const b=bands(species),g=ageOf(species,age).age_group,i=b.findIndex(x=>x[0]===g);return b.length===6?i:[0,2,4,5][i];}
export const PROPOSED=[
['Eldertree','Aelira Leafsong','elf','female',124,'Moon shrine keeper','robe','staff','long'],
['Eldertree','Theron Ashbough','elf','male',245,'Rootgate warden','armor','bow','swept'],
['Eldertree','Sylva Dawnbranch','elf','female',54,'Botanical apprentice','leather','herb','braid'],
['Eldertree','Borin Stoneleaf','dwarf','male',102,'Visiting bridgewright','apron','hammer','buzz'],
['Runestone','Dagna Runevein','dwarf','female',90,'Rune smith','apron','hammer','braid'],
['Runestone','Torvik Deepmark','dwarf','male',178,'Gate archivist','coat','book','swept'],
['Runestone','Eira Flintforge','dwarf','female',31,'Forge apprentice','leather','hammer','ponytail'],
['Runestone','Althir Silverroot','elf','male',330,'Visiting rune scholar','robe','book','long'],
['Tigrin','Raiya Amberclaw','tigerfolk','female',27,'Royal guardian','armor','sword','waves'],
['Tigrin','Kael Goldmane','tigerfolk','male',48,'Crown marshal','armor','spear','swept'],
['Tigrin','Miri Softstep','catfolk','female',23,'Court messenger','coat','satchel','bob'],
['Tigrin','Neril Brightbough','elf','male',96,'Resident envoy','robe','scroll','long'],
['Houndwatch','Fen Graytrail','wolffolk','male',34,'Patrol captain','leather','bow','swept'],
['Houndwatch','Luma Hearthpaw','dogfolk','female',41,'Innkeeper','apron','tankard','waves'],
['Houndwatch','Rook Watchfang','dogfolk','male',19,'Scout trainee','leather','none','spiky'],
['Houndwatch','Sera Moonpath','elf','female',110,'Resident healer','robe','herb','braid'],
['Maskwood','Tami Lanternmask','tanukifolk','female',26,'Mask artisan','coat','satchel','bob'],
['Maskwood','Renn Copperband','raccoonfolk','male',39,'Market steward','coat','book','swept'],
['Maskwood','Moku Reedcup','tanukifolk','male',66,'Retired brewer','apron','tankard','buzz'],
['Maskwood','Ilyra Mothlight','elf','female',180,'Resident illusion scholar','robe','staff','long']];
