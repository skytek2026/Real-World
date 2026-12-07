/* ---------------------------------------------------------------------------
   Map controls, Skytek DS "Full screen" + "Map type selection" (DS v4.8.0).
   Every map page has its own full-screen button and Layers menu; this module
   brings all of them to the one DS behaviour without rewriting each page:

   Full screen button
     • label + tooltip "Full screen" / "Exit full screen", aria-pressed
     • Lucide maximize-2 / minimize-2 at 16px
     • focus stays on the button (also when the page re-renders it)
     • polite announcement "Full screen. Press Esc to exit."
     • pages without shared/map-chrome.js get the same keys: H hides / shows the
       map controls (with the 4s hint), Esc closes an open menu first, then
       leaves full screen
   Map type menu (the menu holding Satellite / Street View / Dark Mode / Light Mode)
     • trigger: label "Map type", aria-haspopup="menu", aria-expanded
     • menu role="menu", options role="menuitemradio" + aria-checked
     • selected option: brand-600 label at 600 (the page keeps its check)
     • opening focuses the selected option; ↑ ↓ (wrapping), Home / End,
       Enter / Space choose, Esc closes and returns focus to the trigger, Tab closes
     • polite announcement "<type> map" after a change; gap-fill background
   --------------------------------------------------------------------------- */
(function () {
  if (window.__mapDS) return; window.__mapDS = true;
  const LABELS = ['Satellite', 'Street View', 'Dark Mode', 'Light Mode'];
  const GAP = { 'Satellite': '#0b1e2e', 'Street View': '#e2e8f0', 'Dark Mode': '#0b0f1a', 'Light Mode': '#f1f5f9' };
  const ICO_MAX = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg>';
  const ICO_MIN = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 10 7-7"/><path d="M20 10h-6V4"/><path d="m3 21 7-7"/><path d="M4 14h6v6"/></svg>';

  const css = document.createElement('style');
  css.textContent =
    '.mds-opt-on, .mds-opt-on *:not(svg):not(path):not(polyline) { color:#1485c5 !important; font-weight:600 !important; }' +
    '.mds-opt:focus-visible { outline:0 !important; box-shadow:inset 0 0 0 2px #1a92d1 !important; }' +
    '.mds-live { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }' +
    '[data-mds-h] { display:none !important; }' +
    '.mds-hidden .leaflet-control-container { display:none !important; }' +
    '.mds-hint { position:absolute; top:16px; left:50%; transform:translateX(-50%); z-index:1100; padding:8px 14px; border-radius:8px; background:rgba(15,23,42,.82); color:#fff; font:500 13px/18px Inter,sans-serif; pointer-events:none; opacity:0; transition:opacity 200ms cubic-bezier(.16,1,.3,1); white-space:nowrap; }' +
    '.mds-hint.is-on { opacity:1; }' +
    ".mds-hint kbd { display:inline-block; min-width:20px; padding:0 6px; margin:0 2px; border:1px solid rgba(255,255,255,.45); border-radius:4px; font:600 12px/18px 'JetBrains Mono',ui-monospace,monospace; text-align:center; background:transparent; color:#fff; }";
  document.head.appendChild(css);

  let live = null;
  const announce = (msg) => {
    if (!live || !live.isConnected) { live = Object.assign(document.createElement('span'), { className: 'mds-live' }); live.setAttribute('aria-live', 'polite'); document.body.appendChild(live); }
    live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 40);
  };
  const visible = (el) => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const label = (b) => ((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('title') || '')).toLowerCase();

  /* ── Full screen ─────────────────────────────────────────────────────── */
  const isFsBtn = (b) => /full ?screen/.test(label(b)) || b.dataset.mdsFs === '1' || /fullscreen|(^|[-_\s])fs([-_\s]|$)/i.test((b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + Object.keys(b.dataset).join(' ').replace(/([A-Z])/g, '-$1'));
  // the element that covers the viewport while a map is full screen (null when not)
  function fsCard(btn) {
    let el = btn;
    while (el && el !== document.body) {
      if (el.querySelector && el.querySelector('.leaflet-container')) {
        // climb to the fixed, viewport-sized ancestor if there is one
        let a = el;
        while (a && a !== document.body) {
          const cs = getComputedStyle(a);
          if (cs.position === 'fixed') { const r = a.getBoundingClientRect(); if (r.width >= innerWidth - 4 && r.height >= innerHeight - 4) return a; }
          a = a.parentElement;
        }
        return null;
      }
      el = el.parentElement;
    }
    return null;
  }
  function syncFsBtn(b) {
    b.dataset.mdsFs = '1';
    const fs = !!fsCard(b);
    const lab = fs ? 'Exit full screen' : 'Full screen';
    if (b.getAttribute('aria-label') !== lab) b.setAttribute('aria-label', lab);
    if (b.title !== lab) b.title = lab;
    if (b.getAttribute('aria-pressed') !== String(fs)) b.setAttribute('aria-pressed', String(fs));
    if (!b.textContent.trim()) {                       // icon-only button: DS Lucide glyph
      const want = fs ? 'minimize' : 'maximize';
      if (b.dataset.mdsIco !== want) { b.innerHTML = fs ? ICO_MIN : ICO_MAX; b.dataset.mdsIco = want; }
    }
    return fs;
  }
  const fsButtons = () => [...document.querySelectorAll('button')].filter(isFsBtn);

  /* H toggle / Esc for pages that do not use shared/map-chrome.js */
  let gen = null;   // { card, btn, hint, t }
  function hideControls(card, hide) {
    card.classList.toggle('mds-hidden', hide);
    if (!hide) { card.querySelectorAll('[data-mds-h]').forEach(e => e.removeAttribute('data-mds-h')); return; }
    const map = card.querySelector('.leaflet-container'); if (!map) return;
    let a = map;
    while (a && a !== card) {
      [...(a.parentElement ? a.parentElement.children : [])].forEach(s => {
        if (s === a || s.classList.contains('mds-live')) return;
        const p = getComputedStyle(s).position;
        if (p === 'absolute' || p === 'fixed') s.setAttribute('data-mds-h', '');
      });
      a = a.parentElement;
    }
    const f = document.activeElement;
    if (f && card.contains(f) && !visible(f)) { if (!map.hasAttribute('tabindex')) map.setAttribute('tabindex', '0'); map.focus(); }
  }
  function enterGeneric(card, btn) {
    if (card.classList.contains('mc-card')) return;        // the page already uses MapChrome
    const map = card.querySelector('.leaflet-container'); if (!map) return;
    const stage = map.parentElement;
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    const hint = document.createElement('div'); hint.className = 'mds-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = 'Press <kbd>H</kbd> to hide/show map controls'; stage.appendChild(hint);
    requestAnimationFrame(() => hint.classList.add('is-on'));
    gen = { card, btn, hint, t: setTimeout(() => hint.classList.remove('is-on'), 4000) };
  }
  function leaveGeneric() {
    if (!gen) return; clearTimeout(gen.t); gen.hint.remove(); hideControls(gen.card, false); gen = null;
  }
  const openMenus = (root) => [...(root || document).querySelectorAll('[data-mds-menu][data-mds-own="1"]')].filter(visible);
  const somethingOpen = (card) => !!card.querySelector('[aria-expanded="true"]:not([data-mds-trigger]), .is-open, [role="dialog"]') && [...card.querySelectorAll('[aria-expanded="true"]:not([data-mds-trigger]), .is-open, [role="dialog"]')].some(visible);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (!b || !isFsBtn(b)) return;
    const all = fsButtons(), idx = all.indexOf(b);
    setTimeout(() => {                                   // after the page has toggled (and maybe re-rendered)
      const now = fsButtons(), nb = b.isConnected ? b : (now[idx] || now[0]); if (!nb) return;
      const fs = syncFsBtn(nb);
      if (fs) { announce('Full screen. Press Esc to exit.'); leaveGeneric(); enterGeneric(fsCard(nb), nb); }
      else leaveGeneric();
      nb.focus({ preventScroll: true });
    }, 60);
  }, true);   // capture: pages stop propagation on their own map buttons

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented) return;
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    // map type menu keyboard
    const menu = t && t.closest && t.closest('[data-mds-menu][data-mds-own="1"]');
    if (menu) {
      const items = [...menu.querySelectorAll('[data-mds-opt]')], i = items.indexOf(t.closest('[data-mds-opt]')), n = items.length;
      const go = (j) => { e.preventDefault(); items[(j + n) % n].focus(); };
      if (e.key === 'ArrowDown') return go(i + 1);
      if (e.key === 'ArrowUp') return go(i - 1);
      if (e.key === 'Home') return go(0);
      if (e.key === 'End') return go(n - 1);
      if ((e.key === ' ' || (e.key === 'Enter' && items[i] && items[i].tagName !== 'BUTTON')) && i >= 0) { e.preventDefault(); items[i].click(); return; }
      if (e.key === 'Tab') { closeMenu(menu, false); return; }
    }
    if (e.key === 'Escape') {
      const open = openMenus();
      if (open.length) { e.preventDefault(); e.stopPropagation(); open.forEach(m => closeMenu(m, true)); return; }
      if (gen && gen.card.isConnected && fsCard(gen.btn)) {
        if (somethingOpen(gen.card)) return;              // let the page close its drawer / picker first
        e.preventDefault(); e.stopPropagation();
        const b = gen.btn.isConnected ? gen.btn : fsButtons()[0]; if (b) b.click();
      }
      return;
    }
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing && gen && gen.card.isConnected && fsCard(gen.btn)) {
      e.preventDefault();
      const hide = !gen.card.classList.contains('mds-hidden');
      clearTimeout(gen.t); gen.hint.classList.remove('is-on');
      if (hide) openMenus(gen.card).forEach(m => closeMenu(m, false));
      hideControls(gen.card, hide);
      announce(hide ? 'Map controls hidden. Press H to show them.' : 'Map controls shown.');
    }
  }, true);

  /* ── Map type menu ───────────────────────────────────────────────────── */
  const optText = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  function findMenus() {
    const out = new Set();
    // cheap: only start from text nodes that read exactly "Satellite"
    const xs = document.evaluate("//body//text()[normalize-space()='Satellite']", document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
    for (let q = 0; q < xs.snapshotLength; q++) {
      const el = xs.snapshotItem(q).parentElement; if (!el || el.closest('[data-mds-skip]')) continue;
      let m = el.parentElement;
      for (let k = 0; k < 4 && m; k++, m = m.parentElement) {
        const opts = [...m.querySelectorAll('button, [role="menuitemradio"], [role="option"], li, label, div, a')].filter(o => LABELS.includes(optText(o)));
        const names = new Set(opts.map(optText));
        if (names.size === 4) { out.add(m); break; }
      }
    }
    return [...out];
  }
  function selectedOf(opts, own) {
    // aria-checked is only the page's own signal on menus the page built; on the others it is ours, so ignore it
    const attr = opts.find(o => (own ? ['aria-pressed', 'aria-selected'] : ['aria-checked', 'aria-pressed', 'aria-selected']).some(a => o.getAttribute(a) === 'true'));
    if (attr) return attr;
    const radio = opts.find(o => o.querySelector('input[type="radio"]:checked') || (o.matches && o.matches('input:checked')));
    if (radio) return radio;
    const cls = opts.find(o => /(^|\s)(active|is-on|is-active|selected|on)(\s|$)/.test(o.className && o.className.baseVal === undefined ? o.className : ''));
    if (cls) return cls;
    const shown = (el, root) => { for (let a = el; a && a !== root.parentElement; a = a.parentElement) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden' || parseFloat(c.opacity) < 0.5) return false; } return true; };
    const marks = opts.map(o => [...o.querySelectorAll('svg, [data-check]')].some(x => shown(x, o)));
    const chk = marks.filter(Boolean).length === 1 ? opts[marks.indexOf(true)] : null;
    if (chk) return chk;
    const bold = opts.filter(o => parseInt(getComputedStyle(o).fontWeight, 10) >= 600 || [...o.querySelectorAll('*')].some(x => parseInt(getComputedStyle(x).fontWeight, 10) >= 600));
    if (bold.length === 1) return bold[0];
    // the page shows no selection: remember the last choice (DS default Satellite)
    const want = (opts[0] && opts[0].closest('[data-mds-menu]') || {}).__mdsPick || window.__mdsPick || 'Satellite';
    return opts.find(o => optText(o) === want) || null;
  }
  function triggerOf(menu) {
    if (menu.__mdsTrig && menu.__mdsTrig.isConnected) return menu.__mdsTrig;
    let p = menu;
    for (let k = 0; k < 3 && p; k++, p = p.parentElement) {
      const sib = [...(p.parentElement ? p.parentElement.children : [])].find(s => s !== p && s.tagName === 'BUTTON');
      if (sib) return (menu.__mdsTrig = sib);
      const inner = p.parentElement && [...p.parentElement.querySelectorAll(':scope > button, :scope > * > button')].find(x => !menu.contains(x) && /layer|map type|basemap/.test(label(x)));
      if (inner) return (menu.__mdsTrig = inner);
    }
    return null;
  }
  function closeMenu(menu, refocus) {
    const trig = triggerOf(menu);
    if (visible(menu) && trig) trig.click();             // pages toggle their own state from the trigger
    if (visible(menu)) { menu.classList.add('hidden'); menu.style.display = 'none'; }
    if (trig) { trig.setAttribute('aria-expanded', 'false'); if (refocus) trig.focus({ preventScroll: true }); }
  }
  function syncMenu(menu) {
    const opts = [...menu.querySelectorAll('button, [role="menuitemradio"], [role="option"], li, label, div, a')].filter(o => LABELS.includes(optText(o)));
    // keep only the outermost element per label
    const uniq = []; opts.forEach(o => { if (!uniq.some(u => u.contains(o)) ) { for (let i = uniq.length - 1; i >= 0; i--) if (o.contains(uniq[i])) uniq.splice(i, 1); uniq.push(o); } });
    if (!menu.dataset.mdsMenu) menu.dataset.mdsOwn = (menu.getAttribute('role') === 'menu' && menu.querySelector('[role="menuitemradio"]')) ? '0' : '1';   // pages that already built a DS menu keep their own keys
    menu.dataset.mdsMenu = '1';
    if (menu.getAttribute('role') !== 'menu') menu.setAttribute('role', 'menu');
    if (!menu.getAttribute('aria-label')) menu.setAttribute('aria-label', 'Map type');
    uniq.forEach(o => o.classList.remove('mds-opt-on'));   // read the page's own styling, not ours (same frame: no flash)
    const sel = selectedOf(uniq, menu.dataset.mdsOwn === '1');
    uniq.forEach(o => {
      o.dataset.mdsOpt = '1'; o.classList.add('mds-opt');
      if (o.getAttribute('role') !== 'menuitemradio') o.setAttribute('role', 'menuitemradio');
      if (o.tagName !== 'BUTTON' && !o.hasAttribute('tabindex')) o.tabIndex = -1;
      const on = o === sel;
      if (o.getAttribute('aria-checked') !== String(on)) o.setAttribute('aria-checked', String(on));
      o.classList.toggle('mds-opt-on', on);
      const ck = menu.dataset.mdsOwn === '1' && o.querySelector('[data-check]');   // the check follows the selection (some pages never primed it)
      if (ck && ck.style.opacity !== (on ? '1' : '0')) ck.style.opacity = on ? '1' : '0';
    });
    const trig = triggerOf(menu);
    if (trig) {
      trig.dataset.mdsTrigger = '1';
      if (trig.getAttribute('aria-haspopup') !== 'menu') trig.setAttribute('aria-haspopup', 'menu');
      if (trig.getAttribute('aria-label') !== 'Map type') trig.setAttribute('aria-label', 'Map type');
      if (trig.title !== 'Map type') trig.title = 'Map type';
      const ex = String(visible(menu));
      if (trig.getAttribute('aria-expanded') !== ex) trig.setAttribute('aria-expanded', ex);
    }
    return { opts: uniq, sel, trig };
  }

  // open → focus the selected option; choose → announce + gap-fill
  document.addEventListener('click', (e) => {
    const opt = e.target.closest && e.target.closest('[data-mds-opt]');
    if (opt) {
      const name = optText(opt), menu = opt.closest('[data-mds-menu]');
      if (menu) menu.__mdsPick = name; window.__mdsPick = name;
      const was = menu && menu.querySelector('[data-mds-opt][aria-checked="true"]');
      setTimeout(() => {
        if (!was || optText(was) !== name) announce(name + ' map');
        const card = (menu && menu.isConnected ? menu : opt).closest('.card, [class*="card"], [class*="map"], section, div');
        let m = null, a = menu && menu.isConnected ? menu : null;
        while (a && !m) { m = a.querySelector && a.querySelector('.leaflet-container'); a = a.parentElement; }
        if (m && GAP[name]) m.style.background = GAP[name];
        refresh();
      }, 60);
      return;
    }
    const b = e.target.closest && e.target.closest('button');
    if (!b) return;
    setTimeout(() => {
      refresh();
      const menu = findMenus().find(m => triggerOf(m) === b);
      if (menu && menu.dataset.mdsOwn === '1' && visible(menu)) {
        const s = menu.querySelector('[data-mds-opt][aria-checked="true"]') || menu.querySelector('[data-mds-opt]');
        if (s) s.focus({ preventScroll: true });
      }
    }, 30);
  }, true);

  let queued = false;
  // DS: zoom sits 4px under the full-screen button, left-aligned with it (top-left stack)
  function placeZoom(b) {
    if (!b.getClientRects().length) return;
    let m = b; while (m && !(m.querySelector && m.querySelector('.leaflet-container'))) m = m.parentElement;
    const lc = m && m.querySelector('.leaflet-container'); if (!lc) return;
    const tl = lc.querySelector('.leaflet-top.leaflet-left'), z = tl && tl.querySelector('.leaflet-control-zoom'); if (!z) return;
    const L = lc.getBoundingClientRect(), B = b.getBoundingClientRect();
    if (B.left - L.left > 24 || B.top - L.top > 24) return;            // the button is not in the top-left stack
    const top = Math.round(B.bottom - L.top + 4);
    tl.style.setProperty('top', '0px', 'important'); tl.style.setProperty('left', '0px', 'important');
    const Z = z.getBoundingClientRect();                                // correct for any offset the page added
    const mt = (parseFloat(getComputedStyle(z).marginTop) || 0) + (L.top + top - Z.top);
    const ml = (parseFloat(getComputedStyle(z).marginLeft) || 0) + (B.left - Z.left);
    if (Math.abs(L.top + top - Z.top) > 0.5) z.style.setProperty('margin-top', Math.round(mt) + 'px', 'important');
    if (Math.abs(B.left - Z.left) > 0.5) z.style.setProperty('margin-left', Math.round(ml) + 'px', 'important');
  }
  function refresh() {
    queued = false;
    fsButtons().forEach(b => { syncFsBtn(b); placeZoom(b); });
    findMenus().forEach(syncMenu);
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(refresh); } };
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', queue); else queue();
  window.addEventListener('load', () => setTimeout(queue, 300));
})();
