// v0.47.3.1: people without a paper-cut recipe (the blue goblins) get their own small picture when you arrive, not the human placeholder
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), i = w.indexOf('this.pumpFallbacks = '), body = w.slice(i, i + 1100);
assert.ok(i > 0 && !/!n\.lazyArt\) continue/.test(body), 'the fallback pump no longer skips people without a recipe'); assert.ok(body.includes('this.v6[n.id]'), 'it skips only people who already have detailed art'); assert.ok(body.includes("'npc_generic'"), 'and swaps the placeholder for the finished picture');
const N = JSON.parse(fs.readFileSync(new URL('../data/npcs.json', import.meta.url), 'utf8')).npcs.filter(n => n.goblin); assert.equal(N.length, 11); assert.ok(N.every(n => n.hat && n.cloak && n.skin), 'every goblin has hat, cloak and skin for their picture');
console.log('Goblin art tests passed: 11 goblins, fallback pump covers them.');
