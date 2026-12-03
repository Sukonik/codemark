// Lighting is a device preference; learned radii derive from existing discovered towns.
// No save-shape changes in this slice. The player's familiar remains visible when the lamp is off.
import * as G from './state.js';
import {lightRadius} from './companion-polish.js';
const key=()=>G.SAVE_KEY+'.lumen-light';
let enabled=true;
export const lightOn=()=>enabled;
export const radius=()=>lightRadius(G.S.familiar,G.S.discovered||[],G.D.familiar);
function render(){const b=document.getElementById('lumenToggle');if(b){b.textContent=enabled?'☀':'☾';b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Turn Lumen light off':'Turn Lumen light on');b.title=enabled?'Lumen light on':'Lumen light off';}}
export function bindLight(){try{enabled=localStorage.getItem(key())!=='off';}catch{enabled=true;}const b=document.getElementById('lumenToggle');if(b)b.onclick=()=>{enabled=!enabled;try{localStorage.setItem(key(),enabled?'on':'off');}catch{}render();};render();}
