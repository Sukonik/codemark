export const OUTFIT_PRESETS=Object.freeze([
  {id:'jade',name:'Jade',color:'#42634f'}, {id:'lilac',name:'Lilac',color:'#b497c5'}, {id:'yuzu',name:'Yuzu',color:'#ebc654'}
]);
export const validColor=color=>typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color);
export function outfitColor(recipe,color){
  if(!['npc','male','female'].includes(recipe?.category)||!validColor(color))return recipe;
  // Only the editable textile palette. Never tint a flattened image or identity layers.
  const next={...recipe,primary:color.toLowerCase()};
  if(recipe.outfit==='custom'&&recipe.costume?.col)next.costume={...recipe.costume,col:{...recipe.costume.col,top:next.primary}};
  return next;
}
export function wardrobeKey(recipe){return recipe?.preset?.preset_name||recipe?.variant||recipe?.name||'';}
export function selectedWardrobe(presets,stored,fallback='jade'){
  return presets.some(p=>p.id===stored)?stored:presets.some(p=>p.id===fallback)?fallback:presets[0]?.id??null;
}
