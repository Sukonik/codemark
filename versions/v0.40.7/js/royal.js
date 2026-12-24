// CodeMark Royal UI, behavior layer. Headless, accessible patterns in plain JS
// (the same ideas as Base UI: roving tab focus, focus trap, focus restore, press state).
// No dependency and no build step.

// Pressed state on pointerdown so touch screens react instantly (iOS delays :active).
export function initPress() {
  const clear = () => document.querySelectorAll('[data-pressed]').forEach(b => b.removeAttribute('data-pressed'));
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('button,[role=button],[role=tab]'); if (b && !b.disabled) b.setAttribute('data-pressed', ''); }, { passive: true });
  for (const t of ['pointerup', 'pointercancel', 'dragend']) document.addEventListener(t, clear, { passive: true });
  document.addEventListener('touchstart', () => {}, { passive: true });   // wakes :active on iOS Safari
}

// Tabs: role wiring, roving tabindex, arrow/Home/End keys. `activate(id)` switches the tab.
export function wireTabs(list, panel, activeId, activate) {
  list.setAttribute('role', 'tablist'); list.setAttribute('aria-orientation', 'horizontal');
  const tabs = [...list.querySelectorAll('[role=tab]')];
  tabs.forEach(t => {
    const on = t.dataset.t === activeId;
    t.id = 'tab-' + t.dataset.t; t.tabIndex = on ? 0 : -1; t.setAttribute('aria-controls', panel.id);
    if (on) panel.setAttribute('aria-labelledby', t.id);
  });
  panel.setAttribute('role', 'tabpanel'); panel.tabIndex = 0;
  list.onkeydown = e => {
    const i = tabs.findIndex(t => t === document.activeElement); if (i < 0) return;
    const to = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); activate(tabs[to].dataset.t, true);
  };
  const cur = tabs.find(t => t.dataset.t === activeId); cur?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

// Dialog: label it, keep Tab inside, and give focus back to where it came from.
let opener = null;
export function dialogOpen(sheetEl, cardEl, titleEl, firstFocus) {
  cardEl.setAttribute('role', 'dialog'); cardEl.setAttribute('aria-modal', 'true'); cardEl.setAttribute('aria-labelledby', titleEl.id);
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  sheetEl.onkeydown = e => {
    if (e.key !== 'Tab') return;
    const f = [...cardEl.querySelectorAll('button:not(:disabled),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };
  firstFocus?.focus({ preventScroll: true });
}
export function dialogClose() {
  if (opener && document.contains(opener) && !opener.closest('[hidden]')) opener.focus({ preventScroll: true });
  opener = null;
}
