// Entourage progression. Uses existing skill XP and MarkBook relationship records.
export const ENTOURAGE_ID = 'the-entourage';
export const ENTOURAGE_TIERS = [{ cap: 6, levels: 0 }, { cap: 8, levels: 40 }, { cap: 10, levels: 90 }, { cap: 12, levels: 140 }];
export function entourageProgress(skills, levelOf) {
  const levels = skills.reduce((n, id) => n + Math.max(0, levelOf(id) - 1), 0);
  const tier = ENTOURAGE_TIERS.filter(t => levels >= t.levels).at(-1);
  return { levels, cap: tier.cap, next: ENTOURAGE_TIERS.find(t => t.levels > levels) || null };
}
const count = n => Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
// Gift credit stops at the existing ceremony threshold: maxBond can grant synthetic days.
export function relationshipCredit(m) {
  const t = m?.travel || {}, b = m?.bond || {}, days = count(t.actualDays);
  return {
    kinship: days * 10 + Math.min(10, count(t.kinshipGiftDays)) * 5 + (b.kinship ? 100 : 0),
    romance: days * 5 + Math.min(20, count(t.romanceGiftDays)) * 8 + (b.romance ? 200 : 0)
  };
}
export function relationshipDelta(m, before) {
  const after = relationshipCredit(m);
  return { kinship: Math.max(0, after.kinship - before.kinship), romance: Math.max(0, after.romance - before.romance) };
}
// One-time migration: existing XP (e.g. household activities) is preserved.
// No relationship flags, affection, party membership or travel counters are changed.
export function backfillRelationshipXp(s) {
  s.skills ||= {};
  for (const m of Object.values(s.markbook?.met || {})) {
    const c = relationshipCredit(m);
    for (const k of ['kinship', 'romance']) s.skills[k] = (s.skills[k] || 0) + c[k];
  }
}
