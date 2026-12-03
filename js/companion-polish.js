// Pure rules shared by the scene and test runner. All authored content lives in JSON.
export function followerLines(def,bond) {
  const d=def?.dialogue || {};
  return [...(d.party||[]), ...(bond==='kinship'||bond==='romance'?d.kinship||[]:[]), ...(bond==='romance'?d.romance||[]:[])];
}
export function followerDamage(def,rng=Math.random) {
  const low=def.damageMin??def.hit??1, high=def.damageMax??low;
  const base=low+Math.min(high-low,Math.floor(rng()*(high-low+1)));
  return rng()<(def.critChance||0)?base*2:base;
}
export function lightRadius(familiar,discovered,cfg) {
  const base=cfg.forms[familiar.form]?.light||120;
  return Math.max(base,...(cfg.lightSkills||[]).filter(s=>discovered.includes(s.place)).map(s=>s.radius));
}
export function trailTarget(trail,idx,pos,free) {
  // Stable follow positions, spread out on first join or after teleport.
  const p=trail[trail.length-1-(idx+1)*6];
  if(p&&free(p.x,p.y))return p;
  const offsets=[[-28,24],[28,24],[-40,48],[40,48]];
  const [dx,dy]=offsets[idx%offsets.length];
  for(const [x,y] of [[pos.x+dx,pos.y+dy],[pos.x-dx,pos.y+dy],[pos.x+dx,pos.y-dy]])if(free(x,y))return {x,y};
  return {x:pos.x,y:pos.y};
}
