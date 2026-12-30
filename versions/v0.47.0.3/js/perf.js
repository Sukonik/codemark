// v0.46.36.10: records every main-thread task longer than 50 ms (the Long Tasks API), with a label for where in the game it happened.
// CODEMARK_PERF.report() gives the list and a summary; the loading harness in tools/loading/ reads it. Nothing is sent anywhere.
const log = [], marks = [[0, 'boot']];
export const mark = l => { marks.push([performance.now(), l]); if (marks.length > 2000) marks.splice(0, 1000); };
const whereAt = t => { for (let i = marks.length - 1; i >= 0; i--) if (marks[i][0] <= t) return marks[i][1]; return 'boot'; };   // the label in force when the task STARTED
try {
  new PerformanceObserver(list => { for (const e of list.getEntries()) { log.push({ at: Math.round(e.startTime), ms: Math.round(e.duration), where: whereAt(e.startTime) }); if (log.length > 300) log.shift(); } }).observe({ entryTypes: ['longtask'] });
} catch { /* the browser has no Long Tasks API (Safari): the report says so */ }
export const supported = () => typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes || []).includes('longtask');
export function report(sinceMs = 0) {
  const l = log.filter(x => x.at >= sinceMs), max = l.reduce((m, x) => Math.max(m, x.ms), 0), by = {};
  for (const x of l) by[x.where] = (by[x.where] || 0) + 1;
  return { supported: supported(), threshold: 50, count: l.length, maxMs: max, byWhere: by, tasks: l };
}
const up = { n: 0, max: 0, over16: 0, over50: 0, worst: [] };   // time spent in the game's own update() each frame, apart from the engine's drawing
export const updateMs = (ms, where) => { up.n++; if (ms > up.max) up.max = ms; if (ms > 16) up.over16++; if (ms > 50) { up.over50++; up.worst.push([Math.round(ms), where || label()]); if (up.worst.length > 20) up.worst.shift(); } };
const label = () => marks[marks.length - 1][1];
export const updates = () => ({ ...up, max: Math.round(up.max) });
export const reset = () => { log.length = 0; up.n = up.max = up.over16 = up.over50 = 0; up.worst = []; };
window.CODEMARK_PERF = { report, reset, mark, log, updateMs, updates };
