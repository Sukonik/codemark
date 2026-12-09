// Run: node tools/audit_quests.mjs. Non-zero exit for missing or invalid quest targets.
import { readFileSync } from 'node:fs';
import { audit, objectives, mapFor, mapSvg } from '../js/quest-compass.js';
import assert from 'node:assert/strict';
const D=Object.fromEntries(['world','maps','quests','npcs','rescues','bases','followers','races','sea','land','applewick'].map(k=>[k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url),'utf8'))]));
const issues=audit(D);for(const i of issues)console.log(i.severity.toUpperCase(),i.id,i.message);
const S={pos:{x:12*32,y:19*32},quests:{mark_remembers:{step:1}},rescues:{millers_apprentice:{state:'active',kills:0}},followers:{party:[],quests:{}},discovered:['emberwell']};
let rows=objectives(D,S);assert.equal(rows.length,2);assert.equal(rows.find(r=>r.type==='rescue').points[0].x,67);assert.equal(rows.find(r=>r.type==='quest').points[0].x,58);
S.quests.mark_remembers.step=2;assert.equal(objectives(D,S).find(r=>r.type==='quest').points[0].x,12);
S.rescues.millers_apprentice.state='done';assert.equal(objectives(D,S).filter(r=>r.type==='rescue').length,0);
S.quests.mark_remembers.done=true;assert.equal(objectives(D,S).length,0);
S.quests.far_chart={step:1};rows=objectives(D,S);assert.equal(rows[0].points.length,6);const view=mapFor(D,rows[0].points[0]);assert.ok(mapSvg(D,S,view,rows,rows[0].id).includes('quest map'));
console.log('Quest Compass smoke tests passed; '+issues.length+' audit findings.');
process.exitCode=issues.some(i=>i.severity==='error')?1:0;
