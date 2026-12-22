// Inventory display categories are independent of quest and economic behavior.
export const CATS = [['food','Food and drink'],['fruit','Fruit'],['veg','Vegetables'],['grain','Grain'],['meat','Meat'],['hide','Hides and fur'],['fish','Fish'],['animal','Farm goods'],['crop','Crops'],['material','Materials'],['treasure','Treasures'],['trade','Trade goods'],['gift','Gifts'],['keepsake','Keepsakes'],['tool','Tools'],['tech','Tech'],['quest','Quest items'],['other','Other']];
const valid = new Set(CATS.map(([id]) => id));
const display = {mango:'fruit',mangoes:'fruit',coconuts:'fruit',coconut:'fruit',passion_fruit:'fruit',mandarin:'fruit',asian_pear:'fruit',cabbage:'veg',soybeans:'veg',long_beans:'veg',rice:'grain',beeswax:'material',floral_honey:'animal',hibiscus_honey:'animal',tropical_blossom_honey:'animal',butter:'animal',premium_milk:'animal'};
export const catOf = it => {
  const c = display[it.id] || (it.cat === 'drink' ? 'food' : it.cat) || (it.quest ? 'quest' : it.use ? 'food' : 'material');
  return valid.has(c) ? c : 'other';
};
export function inventoryGroups(inv, lookup) {
  const by = {};
  for (const [id,n] of Object.entries(inv || {})) {
    if (!(n > 0)) continue;
    const it = lookup(id);
    // Keep even unrecognized legacy IDs visible; do not mutate the save.
    const entry = it || {id,name:'Unknown item: ' + id,cat:'other',unknown:true};
    (by[catOf(entry)] ||= []).push([entry,n]);
  }
  return by;
}
// Equivalent quest materials retain their separate economic and healing definitions.
export const questItemIds = id => id === 'coconut' || id === 'coconuts' ? ['coconut','coconuts'] : id === 'mango' || id === 'mangoes' ? ['mango','mangoes'] : [id];
export const questItemCount = (inv,id) => questItemIds(id).reduce((sum,k)=>sum+Math.max(0,Number(inv?.[k])||0),0);
export function questRequirements(data, state) {
  const out = new Map();
  const add = (id,n,q) => { const a=out.get(id)||[]; if (!a.some(x=>x.quest===q)) a.push({quest:q,count:n}); out.set(id,a); };
  const quests = new Map((data.quests?.quests || []).map(q=>[q.id,q]));
  for (const npc of data.npcs?.npcs || []) for (const stage of npc.stages || []) {
    const [id,step] = stage.atQuest || [], st=state.quests?.[id];
    if (!st || st.done || st.step!==step || (stage.unless||[]).some(f=>state.flags?.[f]) || !(stage.if||[]).every(f=>state.flags?.[f])) continue;
    for (const [k,n] of Object.entries(stage.has || stage.take || {})) for (const alias of questItemIds(k)) add(alias,n,quests.get(id)?.title || id);
  }
  return out;
}
export const essentialItem = it => ['dry_folio','lamplit_folio','bank_deed','banknote_stack','jumpdrive','compass','inn_transporter'].includes(it.id);
export function itemTags(it, requirements) {
  const tags = [];
  if (it.quest || requirements?.length || essentialItem(it)) tags.push('Quest item');
  if (essentialItem(it) || requirements?.length) tags.push('Essential');
  if (it.use && catOf(it)!=='food') tags.push('Food / drink');
  return tags;
}
