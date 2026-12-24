// Cosmetic wardrobe choices for recipe-backed people. No gameplay fields are touched.
export const WARDROBE_PRESETS = Object.freeze([
  Object.freeze({id:'jade',name:'Jade',color:'#42634f'}),
  Object.freeze({id:'lilac',name:'Lilac',color:'#b497c5'}),
  Object.freeze({id:'yuzu',name:'Yuzu',color:'#ebc654'})
]);
export const validWardrobeColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
export function wardrobeChoice(value) {
  if (!value || typeof value !== 'object') return null;
  const preset = WARDROBE_PRESETS.find(p => p.id === value.id);
  if (preset) return {id:preset.id,color:preset.color};
  return value.id === 'custom' && validWardrobeColor(value.color) ? {id:'custom',color:value.color.toLowerCase()} : null;
}
export function wardrobeRecipe(recipe,choice) {
  const picked = wardrobeChoice(choice);
  if (!picked || !recipe || !['npc','male','female'].includes(recipe.category)) return recipe;
  const next = {...recipe,primary:picked.color};
  if (recipe.outfit === 'custom' && recipe.costume?.col) next.costume = {...recipe.costume,col:{...recipe.costume.col,top:picked.color}};
  return next;
}
export function cleanWardrobe(value) {
  const result = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
  for (const [id,choice] of Object.entries(value)) {
    if (!/^[a-z0-9_]+$/.test(id) || ['constructor','prototype','__proto__'].includes(id)) continue;
    const picked = wardrobeChoice(choice); if (picked) result[id] = picked;
  }
  return result;
}
