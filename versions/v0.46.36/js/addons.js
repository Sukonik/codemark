// Declarative AddOn preferences. No optional gameplay is injected here.
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
export function normalizeAddons(value, catalog) {
  const state = record(value) ? value : {};
  if (!record(state.preferences)) state.preferences = {};
  if (!record(state.progress)) state.progress = {};
  for (const a of catalog.addons) {
    if (!own(state.preferences,a.id) || typeof state.preferences[a.id] !== 'boolean') {
      Object.defineProperty(state.preferences,a.id,{value:a.defaultEnabled === true,writable:true,enumerable:true,configurable:true});
    }
  }
  return state;
}
export function normalizeAudio(value) {
  const state = record(value) ? value : {};
  for (const k of ['soundtrack','performances']) if (typeof state[k] !== 'boolean') state[k] = true;
  return state;
}
export function addonStatus(catalog, state, id, visiting = new Set()) {
  const a = catalog.addons.find(x => x.id === id);
  const requested = !!(record(state?.preferences) && own(state.preferences,id) && state.preferences[id] === true);
  if (!a) return {requested,eligible:false,reason:'Unknown pack'};
  if (!a.implemented) return {requested,eligible:false,reason:'In development'};
  if (!requested) return {requested,eligible:false,reason:'Disabled'};
  if (visiting.has(id)) return {requested,eligible:false,reason:'Dependency cycle'};
  const next = new Set(visiting).add(id);
  for (const dep of a.dependencies || []) if (!addonStatus(catalog,state,dep,next).eligible) return {requested,eligible:false,reason:'Dependency unavailable: '+dep};
  const conflict = catalog.addons.find(b => b.id !== id && b.implemented && own(state.preferences,b.id) && state.preferences[b.id] === true && ((a.conflicts || []).includes(b.id) || (b.conflicts || []).includes(id)));
  if (conflict) return {requested,eligible:false,reason:'Conflict: '+conflict.id};
  return {requested,eligible:true,reason:'Eligible'};
}
export function setAddonPreference(catalog,state,id,requested) {
  if (typeof requested !== 'boolean' || !catalog.addons.some(a=>a.id===id)) return false;
  // Preference only: live lifecycle/region guards must be implemented before releasing a pack.
  Object.defineProperty(state.preferences,id,{value:requested,writable:true,enumerable:true,configurable:true});
  return true;
}
