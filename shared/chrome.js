/* Every Leaflet map: focusing the map container (Leaflet's keyboard handler does this on mousedown) must
   not scroll the page. When a map extends below the window, the browser scrolled the page up on mousedown,
   the marker moved before mouseup, and the click (popup) was lost. */
(function () {
  if (!window.L || !L.Map || L.Map.__mapFocusNoScroll) return;
  L.Map.__mapFocusNoScroll = true;
  L.Map.addInitHook(function () {
    const c = this._container, focus = c.focus;
    c.focus = function (opts) { return focus.call(this, Object.assign({ preventScroll: true }, opts || {})); };
  });
})();

/* Skytek Design System tokens, app-wide: canvas (#F5F7FA, light mode) and the Exo display font for headings.
   The brand ramp comes from the accent palette ('sky' = the DS ramp); greys are the DS slate scale. */
(function () {
  if (window.__rwDsTokens) return; window.__rwDsTokens = true;
  try {
    if (!document.querySelector('link[href*="family=Exo"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Exo:wght@500;600;700&display=swap';
      document.head.appendChild(l);
    }
    const st = document.createElement('style'); st.id = 'rw-ds-tokens';
    st.textContent = `
      :root { --bg-canvas:#F5F7FA; --font-display:"Exo","Inter",system-ui,-apple-system,"Segoe UI",sans-serif; }
      /* Sky (Future, Skytek DS) canvas; Light (Current Real World scheme) keeps its own canvas */
      .rw-canvas { background-color:var(--bg-canvas) !important; }   /* DS bg-canvas */
      /* Touch devices: form fields at 16px (iOS Safari zooms into anything smaller). Unlayered + !important
         so no utility or inline style can undo it; desktop keeps the dense sizes. */
      @media (pointer: coarse) {
        input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]), select, textarea { font-size: max(1rem, 16px) !important; }
        /* form controls cannot take an ::after tap area: give them a real minimum size on touch */
        input[type="checkbox"], input[type="radio"] { min-width: 24px; min-height: 24px; }
        select { min-height: 44px; }
      }
      /* DS type scale: 12px text on a 16px line (t-caption) */
      /* Skytek DS v4.1.0 */
      :focus-visible { outline: 2px solid #1485C5; outline-offset: 2px; }   /* DS --shadow-focus: brand-600 ring with a gap, 4.05:1 */
      :root .shadow-card { box-shadow: 0 2px 4px 0 rgba(15,23,42,.08), 0 1px 2px 0 rgba(15,23,42,.06) !important; }        /* card-shadow-rest */
      :root .shadow-card-hover { box-shadow: 0 6px 12px -2px rgba(15,23,42,.12), 0 3px 6px -3px rgba(15,23,42,.10) !important; } /* card-shadow-hover */
      /* DS Map popup header (Maps & geospatial → Popup header): one header on every map popup.
         Fill brand-600, or --pop-hd for status / hazard headers (sanctioned port, storm, NatCat event, cargo role). */
      .leaflet-popup .ds-pop-hd { background: var(--pop-hd, #1485c5) !important; color: #fff !important; padding: 12px 44px 12px 16px !important; display: block !important; margin: 0 !important; }
      .leaflet-popup .ds-pop-title { font-family: 'Exo', 'Inter', system-ui, sans-serif !important; font-size: 14px !important; line-height: 20px !important; font-weight: 700 !important; letter-spacing: .02em; color: #fff !important; display: flex !important; align-items: center; gap: 6px; flex: none !important; margin: 0 !important; white-space: normal !important; overflow-wrap: anywhere; }
      .leaflet-popup .ds-pop-sub { font-family: 'Inter', system-ui, sans-serif !important; font-size: 12px !important; line-height: 16px !important; font-weight: 400 !important; color: rgba(255,255,255,.85) !important; opacity: 1 !important; margin: 2px 0 0 !important; }
      /* A country named in the header shows its flag (16 × 12, radius 2) 4px before the name; built by rwFlagCountry() in shared/country-flags.js */
      .leaflet-popup .ds-pop-country { white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; vertical-align: top; }
      .leaflet-popup .ds-pop-flag { width: 16px; height: 12px; border-radius: 2px; object-fit: cover; flex: 0 0 auto; box-shadow: 0 0 0 1px rgba(255,255,255,.35); background: rgba(255,255,255,.25); }
      /* Header actions (DS): popups with their own buttons (Vessel Details track / events: Pin + Close) put them top-right in the band,
         same 24px style as the close button, 4px apart; the band keeps 72px on the right. Event popups lead with the event-type chip. */
      .leaflet-popup .ds-pop-hd { position: relative; }
      .leaflet-popup .ds-pop-hd.has-acts { padding-right: 72px !important; }
      .leaflet-popup .ds-pop-acts { position: absolute; top: 10px; right: 10px; display: flex; gap: 4px; }
      .leaflet-popup .ds-pop-act { width: 24px; height: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 4px; background: transparent; color: #fff; opacity: .9; cursor: pointer; font: 400 20px/1 'Inter', system-ui, sans-serif; transition: background-color 120ms ease, opacity 120ms ease; }
      .leaflet-popup .ds-pop-act > span { display: block; line-height: 1; transform: translateY(-1px); }
      .leaflet-popup .ds-pop-act svg { width: 14px; height: 14px; }
      .leaflet-popup .ds-pop-act:hover { background: rgba(255,255,255,.18); opacity: 1; }
      .leaflet-popup .ds-pop-act:active, .leaflet-popup .ds-pop-act[aria-pressed="true"] { background: rgba(255,255,255,.28); opacity: 1; }
      .leaflet-popup .ds-pop-act:focus { outline: none; }
      .leaflet-popup .ds-pop-act:focus-visible { outline: 2px solid #fff; outline-offset: 1px; opacity: 1; }
      .leaflet-popup .ds-pop-ic { width: 20px; height: 20px; border-radius: 50%; flex: 0 0 auto; box-shadow: 0 0 0 1.5px rgba(255,255,255,.6); }
      /* DS popup close: 24px, radius-sm, white glyph; hover / pressed tint; focus ring. Same on every map popup. */
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button { top: 10px !important; right: 10px !important; width: 24px !important; height: 24px !important; padding: 0 !important; display: flex !important; align-items: center; justify-content: center; border: 0 !important; border-radius: 4px !important; background: transparent !important; color: #fff !important; opacity: .9 !important; font: 400 20px/1 'Inter', system-ui, sans-serif !important; text-decoration: none !important; box-shadow: none !important; transition: background-color 120ms ease, opacity 120ms ease; }
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button span { display: block; line-height: 1; transform: translateY(-1px); }
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button:hover { background: rgba(255,255,255,.18) !important; color: #fff !important; opacity: 1 !important; }
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button:active { background: rgba(255,255,255,.28) !important; }
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button:focus { outline: none !important; }
      .leaflet-container .leaflet-popup:has(.ds-pop-hd) a.leaflet-popup-close-button:focus-visible { outline: 2px solid #fff !important; outline-offset: 1px !important; opacity: 1 !important; }
      /* DS Card frame (Skytek DS Card): one frame on every card in the app: 1px border-subtle (#ECEEF2) + card-shadow-rest. Light theme only (the dark theme sets its own);
         :where() keeps specificity low so each card's own :hover state (news, airport, extras tiles) still wins. Radius is left as each card has it (12px cards, 8px tiles). */
      html:not([data-theme="dark"]) :where(.shadow-card.border, .bg-white.border.rounded-xl:is(.border-ink-200,.border-gray-200):not([class*="shadow-"]), .ds-card, .card, .nt-card, .report-card, .news-card, .airport-card, .extra-card, .pgo-card, .va-card, .info-panel, .form-card, .mrd-pf-card, .ad-card, .wx-card, .sc-card, .sa-card, .ra-card, .insp-card, .hd-card, .decl-card, .cas-card, .ard-mcard, .ad-mcard, .sts-card:not(.sts-card--red):not(.sts-card--orange)) { border-color: #ECEEF2; box-shadow: 0 2px 4px 0 rgba(15,23,42,.08), 0 1px 2px 0 rgba(15,23,42,.06); }
      :root :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([class*="border-0"]):not([class*="border-none"]), textarea):not(:focus):not([aria-invalid="true"]):not([class*="invalid"]):not([class*="error"]) { border-color: #9CA3AF !important; }   /* DS border-control (beats !important class maps and inline borders; not focus / invalid) */
      .bg-ink-100.text-ink-500, .bg-ink-100 > .text-ink-500, [style*="background:#eff6ff"] [style*="color:#6b7280"], [style*="background:#eff6ff"] .text-ink-500 { color: #4B5563 !important; }   /* muted text on grey / tinted surfaces: ink-600 */
      .ds-btn { white-space: nowrap; }
      /* DS v4.4.0 Scrolling & overflow */
      :root { --scrollbar-size:6px; --scrollbar-thumb:#1a92d1; --scrollbar-thumb-hover:#1485c5; --scrollbar-track:#f3f4f6; --scroll-offset:72px; } /* DS v4.4.2: top bar 56px + 16px */
      html { scroll-padding-top: var(--scroll-offset); }
      .ds-scroll-y { overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain; scrollbar-gutter:stable; }
      .ds-scroll-x { overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; }
      .ds-scroll-y, .ds-scroll-x { scrollbar-width:thin; scrollbar-color:var(--scrollbar-thumb) var(--scrollbar-track); }
      .ds-scroll-y::-webkit-scrollbar, .ds-scroll-x::-webkit-scrollbar { width:var(--scrollbar-size); height:var(--scrollbar-size); }
      .ds-scroll-y::-webkit-scrollbar-track, .ds-scroll-x::-webkit-scrollbar-track { background:var(--scrollbar-track); border-radius:9999px; }
      .ds-scroll-y::-webkit-scrollbar-thumb, .ds-scroll-x::-webkit-scrollbar-thumb { background:var(--scrollbar-thumb); border-radius:9999px; }
      .ds-scroll-y::-webkit-scrollbar-thumb:hover, .ds-scroll-x::-webkit-scrollbar-thumb:hover { background:var(--scrollbar-thumb-hover); }
      .ds-scroll-y:focus-visible, .ds-scroll-x:focus-visible { outline:none; box-shadow:0 0 0 2px #FFFFFF, 0 0 0 4px #1485C5; }
      .ds-scroll-fade-x { -webkit-mask-image:linear-gradient(to right,transparent,#000 16px,#000 calc(100% - 16px),transparent); mask-image:linear-gradient(to right,transparent,#000 16px,#000 calc(100% - 16px),transparent); }
      .ds-scroll-fade-y { -webkit-mask-image:linear-gradient(to bottom,transparent,#000 16px,#000 calc(100% - 16px),transparent); mask-image:linear-gradient(to bottom,transparent,#000 16px,#000 calc(100% - 16px),transparent); }
      .ds-scroll-lock { overflow:hidden !important; scrollbar-gutter:stable; }
      /* DS type scale line heights: 11/14, 12/16, 13/18, 14/20, then +8px (16/24, 20/28, 24/32, 32/40).
         Zero specificity: replaces inherited line heights (Tailwind's base 1.5) but never a line height a
         component or page sets deliberately. */
      :where(body *) { line-height: calc(1em + min(8px, 1em - 8px)); }
      :root :is(.leading-normal, .leading-snug, .leading-relaxed, .leading-loose) { line-height: calc(1em + min(8px, 1em - 8px)) !important; }
      :root :is(button, input, select, textarea, .ds-badge, .ds-btn, .ds-card-title) { line-height: calc(1em + min(8px, 1em - 8px)); }   /* controls and DS components follow the type scale (they set no line height of their own) */
      :root select:not(:focus):not([class*="border-0"]):not([aria-invalid="true"]):not([class*="invalid"]):not([class*="error"]) { border-color: #9CA3AF !important; }   /* DS border-control (#9CA3AF, v4.6.2; accepted contrast exception DS2); beats page-level select borders, not focus styles */
      .font-mono { font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace !important; }   /* DS --font-mono */
      :is(.bg-brand-50,[class*="bg-[#eff6ff]"],[class*="bg-[#eff8fd]"],[style*="background:#eff6ff"],[style*="background:#eff8fd"],[style*="background: #eff6ff"],[style*="background: #eff8fd"],[class*="bg-blue-50"],[class*="bg-sky-50"]) .text-ink-500 { color: #4B5563 !important; }   /* muted labels on brand tints */
      /* Touch targets: small controls get an invisible 44x44 tap area (marked by markHitTargets) without moving the layout. */
      .rw-hit-rel { position: relative; }
      .rw-hit::after { content: ""; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }
      .rw-hit-b::before { content: ""; position: absolute; left: 50%; top: 50%; width: max(100%, 44px); height: max(100%, 44px); transform: translate(-50%, -50%); }   /* when ::after is already used */
      /* Library / browser defaults onto DS colours: Leaflet's loading background (#ddd) -> slate-100,
         the browser's select background (#efefef) -> white unless the page sets one */
      .leaflet-container { background: #F3F4F6; }
      select:not([class*="bg-"]) { background-color: #FFFFFF; }
      /* Leaflet defaults -> DS type: Inter, on-scale sizes, text-primary */
      .leaflet-container, .leaflet-container .leaflet-popup-content-wrapper, .leaflet-control-scale-line, .leaflet-tooltip { font-family:'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif; }
      .leaflet-container .leaflet-popup-content { font-size:14px; line-height:1.45; }
      .leaflet-container .leaflet-control-scale-line { font-size:12px; }
      .leaflet-bar a.leaflet-control-zoom-in, .leaflet-bar a.leaflet-control-zoom-out { font:600 20px/30px 'Inter', system-ui, sans-serif; }
      /* DS display font for headings in Sky and Dark; Light keeps each page's own heading fonts */
      :is(h1, h2, h3, h4, .t-display, .t-h1, .t-h2, .t-h3, .t-h4, .card-title, .ds-rcard-title, .ds-popover-title,
      .ds-fdrawer-head, .ds-vessel-label, .vp-title, .vp-port-code, .vp-cta, .asset-identity-name) { font-family:var(--font-display); }
    `;
    document.head.appendChild(st);
  } catch (e) {}
  // canvas: the element painting the page background in the DS muted grey (#F3F4F6) is the canvas
  const CANVAS_GREY = 'rgb(243, 244, 246)';
  function markCanvas() {
    const main = document.querySelector('main');
    [document.body, document.getElementById('app'), main && main.parentElement, main].forEach(el => {
      if (el && !el.classList.contains('rw-canvas') && getComputedStyle(el).backgroundColor === CANVAS_GREY) el.classList.add('rw-canvas');
    });
  }
  // Touch: give interactive elements smaller than 44x44 an invisible 44x44 tap area (WCAG 2.5.5 / Apple HIG).
  // Skips anything that already draws with ::after (switches, rings) or is absolutely/fixed positioned.
  const COARSE = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const HIT_SEL = 'a[href], button, [role="button"], [role="tab"], [role="switch"], [role="menuitem"], [role="option"], summary, label';
  function markHitTargets() {
    if (!COARSE) return;
    document.querySelectorAll(HIT_SEL).forEach(el => {
      if (el.classList.contains('rw-hit') || el.classList.contains('rw-hit-b') || el.closest('.leaflet-pane')) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || (r.width >= 44 && r.height >= 44)) return;
      if (el.tagName === 'LABEL' && !el.querySelector('input[type="checkbox"], input[type="radio"]')) return;
      const used = p => { const c = getComputedStyle(el, p).content; return c && c !== 'none' && c !== 'normal'; };
      const cls = !used('::after') ? 'rw-hit' : !used('::before') ? 'rw-hit-b' : null;   // a free pseudo-element for the tap area
      if (!cls) return;
      const pos = getComputedStyle(el).position;
      if (pos === 'static') el.classList.add('rw-hit-rel');
      el.classList.add(cls);
    });
  }
  let hitTimer = null;
  const scheduleHits = () => { clearTimeout(hitTimer); hitTimer = setTimeout(markHitTargets, 120); };
  if (COARSE) new MutationObserver(scheduleHits).observe(document.documentElement, { childList: true, subtree: true });
  const run = () => { markCanvas(); setTimeout(markCanvas, 400); setTimeout(markCanvas, 1500); scheduleHits(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Cache version: clears stale localStorage on first load of new version */
try {
  if (localStorage.getItem('rw_cv') !== '3') {
    localStorage.setItem('rw_theme', 'light');
    localStorage.setItem('rw_cv', '3');
  }
} catch {}

/* Inject Exo display font across all pages (per Skytek DS) */
(function injectGlobalFontStyle() {
  if (document.getElementById('rw-font-overrides')) return;
  const s = document.createElement('style');
  s.id = 'rw-font-overrides';
  s.textContent = `
    h1, h2, h3, h4, h5, h6,
    .font-display,
    .topbar-brand-link {
      font-family: 'Exo', 'Inter', system-ui, sans-serif;
      letter-spacing: -0.005em;
    }
  `;
  (document.head || document.documentElement).appendChild(s);
})();

/* Contain Leaflet's internal stacking context so its panes (z-400) and
   controls don't bleed above the sticky topbar (z-30) or the mobile
   sidebar drawer (z-2000). isolation:isolate creates a new stacking
   context that traps every descendant z-index inside the map card. */
(function injectLeafletStackingFix() {
  if (document.getElementById('rw-leaflet-stack')) return;
  const s = document.createElement('style');
  s.id = 'rw-leaflet-stack';
  s.textContent = `
    .leaflet-container{isolation:isolate;z-index:0}
    /* Defensive: in case a parent of the map sets z-index, keep header above */
    header.sticky{z-index:50}
    #sidebar{z-index:1050} /* above page content, below modals (--z-modal 1100) */
    @media(max-width:768px){
      #sidebar{z-index:2000}
      #sidebar-backdrop{z-index:1999}
    }
  `;
  (document.head || document.documentElement).appendChild(s);
})();

/* Apply persisted theme attribute ASAP to reduce flash-of-light on load */
(function applyThemeAttrEarly() {
  try {
    // One theme (Light, azure brand) until themes are introduced: reset any stored Dark / Sky choice.
    localStorage.setItem('rw_theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  } catch {}
})();

/* ------------------ SHARED CHROME (sidebar, topbar, tweaks, icons) ------------------ */
/* Expects: window.PAGE = { id, title, crumb } set before this script loads */

/* ------------------ DS sort indicator (shared) ------------------ */
/* Skytek Design System sortable-header glyph: muted chevrons-up-down by default,
   a solid brand arrow on the active column. Self-contained so any page can use it. */
(function(){
  const SI='m8 9 4-4 4 4M8 15l4 4 4-4', AU='m12 5 7 7m-7-7-7 7m7-7v14', AD='m12 19 7-7m-7 7-7-7m7 7V5';
  const svg=(p,color,op)=>`<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;margin-left:4px;flex-shrink:0;color:${color};opacity:${op}">${Array.isArray(p)?p.map(d=>`<path d="${d}"/>`).join(''):`<path d="${p}"/>`}</svg>`;
  window.dsSortInd = function(active, asc){
    if (!active) return svg(SI, 'currentColor', '.4');
    return svg(asc ? AU : AD, 'var(--brand-600,#2563eb)', '1');
  };
})();

/* ------------------ ICONS (Lucide) ------------------ */
const LUCIDE_NAMES = {
  menu:'Menu', grid:'LayoutGrid', shield:'ShieldCheck',
  building:'Building', building2Nav:'Warehouse', gem:'Gem', news:'Newspaper',
  plane:'Plane', bolt:'Zap', briefcase:'Briefcase', doc:'FileText',
  globe:'Globe', wave:'Waves', chart:'BarChart3', book:'BookOpen', earth:'Earth', landplot:'LandPlot', mapPinNav:'MapPin', mapPinned:'MapPinned',
  anchor:'Anchor', cloud:'Cloud', ship:'Ship', building2:'Building2',
  plane2:'Plane', bolt2:'Zap', bell:'Bell', help:'HelpCircle', settings2:'Settings2',
  anchor2:'Anchor', pin:'MapPin', cloudrain:'CloudRain', cloudicon:'Cloud',
  docs2:'FileText', search2:'Search', factory:'Factory', search:'Search',
  chev:'ChevronRight', chevDown:'ChevronDown', plus:'Plus', minus:'Minus', x:'X',
  arrowUp:'ArrowUp', arrowDown:'ArrowDown', filter:'Filter', layers:'Layers',
  compass:'Compass', maximize:'Maximize2', minimize:'Minimize2', alertTri:'AlertTriangle', lifeBuoy:'LifeBuoy',
  radio:'RadioTower', check:'Check', cargo:'Container', tag:'Tag',
  clipboard:'Clipboard', users:'Users', leaf:'Leaf', fileText:'FileText', clock:'Clock',
  office:'Building2', upload:'Upload', network:'Network', boxes:'Boxes', circlePile:'CirclePile', triangleAlert:'TriangleAlert', arrowRight:'ArrowRight', arrowLeft:'ArrowLeft',
};
const LUCIDE_SIZES = {
  ship:'h-10 w-10', building2:'h-10 w-10', plane2:'h-10 w-10', bolt2:'h-10 w-10',
  anchor2:'h-8 w-8', pin:'h-8 w-8', cloudrain:'h-8 w-8', cloudicon:'h-8 w-8',
  docs2:'h-8 w-8', search2:'h-8 w-8', factory:'h-8 w-8', cargo:'h-8 w-8',
  search:'h-4 w-4', chev:'h-4 w-4', chevDown:'h-4 w-4', plus:'h-4 w-4', minus:'h-4 w-4', x:'h-4 w-4',
  arrowUp:'h-3 w-3', arrowDown:'h-3 w-3', upload:'h-6 w-6',
};
function lucideIcon(alias) {
  const name = LUCIDE_NAMES[alias];
  const size = LUCIDE_SIZES[alias] || 'h-5 w-5';
  const data = (window.lucide && lucide.icons && lucide.icons[name]);
  if (!data) return `<span class="${size} inline-block"></span>`;
  const [tag, attrs, children] = data;
  const attrStr = Object.entries(attrs).map(([k,v]) => `${k}="${v}"`).join(' ');
  const inner = (children || []).map(([ctag, cattrs]) =>
    `<${ctag} ${Object.entries(cattrs).map(([k,v]) => `${k}="${v}"`).join(' ')}/>`
  ).join('');
  return `<${tag} ${attrStr} class="${size}">${inner}</${tag}>`;
}
const I = new Proxy({}, { get: (_t, prop) => lucideIcon(prop) });
/* Bell with a slash, for "notifications are off": the bell is masked under the slash so it reads on any background */
function bellOffIcon(cls) {
  const data = window.lucide && lucide.icons && lucide.icons.Bell; if (!data) return '';
  const inner = (data[2] || []).map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<svg viewBox="0 0 24 24" class="${cls || 'h-5 w-5'}" aria-hidden="true"><defs><mask id="rw-belloff-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><line x1="3" y1="3" x2="21" y2="21" stroke="#000" stroke-width="5" stroke-linecap="round"/></mask></defs><g mask="url(#rw-belloff-m)">${inner}</g><line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}
/* Notification settings live in localStorage (saved by the Configure notifications modal on Notifications.html) */
function notifsOff() { try { const v = JSON.parse(localStorage.getItem('rw-notif-config') || 'null'); return !!v && v.enabled === false; } catch (e) { return false; } }
function syncNotifState() {
  const off = notifsOff(), btn = document.getElementById('notif-btn'), bar = document.getElementById('notif-offbar');
  if (btn) { btn.classList.toggle('is-off', off); btn.title = off ? 'Notifications are off' : 'Notifications'; btn.setAttribute('aria-label', off ? 'Notifications (turned off)' : 'Notifications'); }
  if (bar) bar.hidden = !off;
}
window.rwSyncNotif = syncNotifState;

/* ------------------ MODULES ------------------ */
/* Aviation, Property, Offshore/Energy, Cargo & Nat Cat Events can be switched off on the Profile page (Modules). Saved in localStorage 'rw-modules';
   a module that is off is hidden from the sidebar and locked on the Dashboard. */
const RW_MODULE_IDS = ['aviation', 'property', 'energy', 'cargo', 'events'];
function rwModules() {
  let v = {}; try { v = JSON.parse(localStorage.getItem('rw-modules') || '{}') || {}; } catch (e) {}
  const out = {}; RW_MODULE_IDS.forEach(k => { out[k] = v[k] !== false; }); return out;
}
window.rwModules = rwModules;
window.rwSetModules = m => { try { localStorage.setItem('rw-modules', JSON.stringify(m)); } catch (e) {} };

/* ------------------ NAV ------------------ */
const NAV = [
  { id:'dash',       label:'Dashboard',       icon:'grid',         href:'Dashboard.html' },
  { id:'marine',     label:'Marine',          icon:'ship',         href:'MarineDashboard.html' },
  { id:'property',   label:'Property',        icon:'building',     href:'PropertyDashboard.html' },
  { id:'aviation',   label:'Aviation',        icon:'plane',        href:'AviationDashboard.html' },
  { id:'energy',     label:'Offshore/Energy', icon:'bolt',         href:'OffshoreDashboard.html' },
  { id:'cargo',      label:'Cargo',           icon:'cargo',        href:'CargoDashboard.html' },
  { id:'regions',    label:'Regions',         icon:'mapPinNav',    href:'Regions.html' },
  { id:'portfolios', label:'Portfolios',      icon:'briefcase',    href:'AllPortfolios.html' },
  { id:'reports',    label:'Reports',         icon:'doc',          href:'Reports.html' },
  { id:'companies',  label:'Companies',       icon:'office',       href:'Companies.html' },
  { id:'events',     label:'Nat Cat Events',  icon:'earth',        href:'NatCatEvents.html', badge:true },
  { id:'assets',     label:'Assets',          icon:'gem',          href:'AssetsSearch.html' },
  { id:'ports',      label:'Ports',           icon:'anchor',       href:'Ports.html' },
  { id:'weather',    label:'Weather',         icon:'cloud',        href:'Weather.html' },
  { id:'gsin',       label:'GSIN Tool',       icon:'mapPinned',    href:'GSINTool.html' },
];

// Inline SVGs for profile-menu leading icons (14×14, stroke=currentColor)
const SVG_USER   = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const SVG_HELP   = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const SVG_SHIELD = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
const SVG_BLDG   = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01M12 6h.01M12 10h.01M12 14h.01"/></svg>`;
const SVG_RULES  = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 7 5 9 9 5"/><polyline points="3 17 5 19 9 15"/><line x1="13" y1="7" x2="21" y2="7"/><line x1="13" y1="17" x2="21" y2="17"/></svg>`;
const SVG_EXTRAS = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/></svg>`;
const SVG_NEWS   = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/></svg>`;
const SVG_SIGNOUT= `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;

const PROFILE_LINKS = [
  { label:'Organisations', href:'Organisations.html', icon: SVG_BLDG },
  { label:'Rule Sets',     href:'RuleSets.html',      icon: SVG_RULES },
  { label:'Extras',        href:'Extras.html',        icon: SVG_EXTRAS },
  { label:'News',          href:'News.html',          icon: SVG_NEWS },
];

/* Notification types: Asset Count Threshold, Region Aggregation Threshold, Entry Alert, Exit Alert (sample items) */
const NOTIFS = [
  { t:'Asset Count Threshold',        sub:'Strait of Hormuz — 52 assets in the region, above your threshold of 50', time:'12m', tone:'rose',  icon:'triangleAlert' },
  { t:'Region Aggregation Threshold', sub:'Black Sea West — aggregated exposure $1.28bn, above your $1.2bn threshold', time:'1h', tone:'amber', icon:'chart' },
  { t:'Entry Alert',                  sub:'MINOAN DIGNITY entered Northern Gulf',                                       time:'3h', tone:'brand', icon:'arrowRight' },
  { t:'Exit Alert',                   sub:'GAS HUSKY left Black Sea West',                                              time:'1d', tone:'ink',   icon:'arrowLeft' },
  { t:'Asset Count Threshold',        sub:'Singapore Strait — 214 assets in the region, above your threshold of 200', time:'1d', tone:'rose',  icon:'triangleAlert' },
  { t:'Region Aggregation Threshold', sub:'Gulf of Mexico — aggregated exposure $3.4bn, above your $3bn threshold',    time:'2d', tone:'amber', icon:'chart' },
  { t:'Entry Alert',                  sub:'CHEM HELEN entered Bosphorus Approach',                                      time:'2d', tone:'brand', icon:'arrowRight' },
  { t:'Exit Alert',                   sub:'CONTSHIP ACE left Singapore Strait',                                         time:'3d', tone:'ink',   icon:'arrowLeft' },
];

function toneClasses(tone) {
  const m = {
    indigo:  { bg:'bg-[#eff8fd]',  text:'text-[#0f6aa0]',  ring:'ring-[#dceffb]' },   /* DS brand-050 / brand-700 (was old #eff6ff / #1d4ed8) */
    emerald: { bg:'bg-[#f0fdf4]', text:'text-[#15803d]', ring:'ring-emerald-100' },
    amber:   { bg:'bg-amber-50',   text:'text-amber-600',   ring:'ring-amber-100' },
    rose:    { bg:'bg-red-50',    text:'text-red-700',    ring:'ring-red-100' },
    brand:   { bg:'bg-brand-50',   text:'text-brand-700',   ring:'ring-brand-100' },
    ink:     { bg:'bg-ink-100',    text:'text-ink-700',     ring:'ring-ink-200' },
  };
  return m[tone] || m.brand;
}

function Sidebar() {
  const activeId = (window.PAGE && window.PAGE.id) || 'dash';
  return `
  <style>
    #sidebar[data-expanded="true"] .sidebar-logo { opacity:1 !important; pointer-events:auto !important; }
    #sidebar:not([data-expanded="true"]) .sidebar-logo { opacity:0 !important; pointer-events:none !important; width:0 !important; overflow:hidden !important; }
    #notif-btn .notif-ico-off{display:none} #notif-btn.is-off .notif-ico-on,#notif-btn.is-off .notif-dot{display:none} #notif-btn.is-off .notif-ico-off{display:inline-flex}
    #notif-btn .notif-ico-on,#notif-btn .notif-ico-off{line-height:0}
    .notif-offbar{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#f3f4f6;border-bottom:1px solid #e5e7eb;font-size:12px;color:#374151}
    .notif-offbar[hidden]{display:none}
    .notif-offbar svg{color:#6b7280}
    html[data-theme="dark"] .notif-offbar{background:#1e293b;border-color:#2a374d;color:#cbd5e1}
  </style>
  <div id="sidebar-backdrop" class="hidden md:!hidden fixed inset-0 bg-black/40 z-[1999]"></div>
  <aside id="sidebar" class="shrink-0 bg-white border-r border-ink-200 h-screen sticky top-0 flex flex-col transition-[width,transform] duration-200 max-md:fixed max-md:left-0 max-md:top-0 max-md:-translate-x-full" style="width:56px">
    <div class="h-14 flex items-center border-b border-ink-200 px-2 gap-2">
      <img src="${(window.__resources&&window.__resources.logoLandscape)||'images/skytek-realworld-landscape-color.png'}" alt="Real World" class="sidebar-logo" style="height:28px;object-fit:contain;opacity:0;pointer-events:none;transition:opacity 150ms;flex:1;min-width:0;" />
      <button id="collapse-btn" class="shrink-0 p-2 rounded-md hover:bg-ink-100 text-ink-700 ring-focus" title="Toggle menu" aria-label="Toggle menu">${I.menu}</button>
    </div>
    <nav class="flex-1 py-3 flex flex-col items-stretch gap-0.5 px-2 overflow-y-auto scroll-thin">
      ${(() => { const mods = rwModules(); return NAV.filter(item => mods[item.id] !== false); })().map(item => {
        const active = item.id === activeId;
        const tag = item.href ? 'a' : 'button';
        const hrefAttr = item.href ? `href="${item.href}"` : '';
        return `
        <${tag} ${hrefAttr} data-nav="${item.id}" class="nav-item group relative flex items-center gap-3 h-10 rounded-md px-2 text-ink-600 hover:text-ink-900 hover:bg-ink-100 ring-focus no-underline ${active ? 'is-nav-active' : ''}">
          <span class="shrink-0 flex items-center justify-center w-7 h-7 nav-ico">${I[item.icon]}</span>
          <span class="nav-label truncate hidden">${item.label}</span>
          ${item.badge?`<span class="absolute top-1.5 left-7 h-1.5 w-1.5 rounded-full bg-red-600 dot-pulse"></span>`:''}
          <span class="nav-tip pointer-events-none fixed whitespace-nowrap text-white transition-opacity" style="background:#111827; font-size:12px; font-weight:500; line-height:16px; padding:6px 8px; border-radius:4px; box-shadow:0 6px 12px -2px rgb(15 23 42 / .12), 0 3px 6px -3px rgb(15 23 42 / .10); z-index:99999; opacity:0; pointer-events:none;">
            ${item.label}
            <span aria-hidden="true" class="absolute top-1/2 -translate-y-1/2" style="left:-5px; width:0; height:0; border-top:6px solid transparent; border-bottom:6px solid transparent; border-right:6px solid #111827;"></span>
          </span>
        </${tag}>`;
      }).join('')}
    </nav>
    <div class="sidebar-logo sidebar-footer" style="border-top:1px solid var(--slate-200,#e5e7eb);padding:16px 16px;opacity:0;pointer-events:none;transition:opacity 150ms;display:flex;flex-direction:column;align-items:center;gap:8px">
      <a href="https://www.skytek.com" target="_blank" rel="noopener" title="skytek.com" style="display:block">
        <img src="${(window.__resources&&window.__resources.logoStacked)||'images/skytek-logo-stacked.png'}" alt="Skytek" style="width:76px;height:auto;display:block" />
      </a>
      <button type="button" id="sidebar-disclaimer-btn" style="background:none;border:0;color:var(--brand-700, #0F6AA0);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;text-decoration:underline;padding:0">Disclaimer</button>
    </div>
  </aside>`;
}

function Topbar() {
  const id    = (window.PAGE && window.PAGE.id) || 'dash';
  const title = (window.PAGE && window.PAGE.title) || 'Dashboard';
  const crumb = (window.PAGE && window.PAGE.crumb) || 'Overview';
  const navItem = NAV.find(n => n.id === id);
  const titleEl = navItem
    ? `<a href="${navItem.href}" class="topbar-brand-link text-xs font-bold tracking-micro uppercase no-underline">${title}</a>`
    : `<span class="text-xs font-bold tracking-micro text-ink-900 uppercase">${title}</span>`;
  return `
  <header class="h-14 shrink-0 bg-white border-b border-ink-200 flex items-center px-4 gap-3 sticky top-0 z-30">
    <button id="mobile-menu-btn" class="md:hidden h-9 w-9 rounded-lg text-ink-700 hover:bg-ink-100 flex items-center justify-center ring-focus" title="Menu">${I.menu}</button>
    <div class="flex items-center gap-3 min-w-0 flex-1">
      ${titleEl}
      <div class="flex items-center gap-1 text-xs text-ink-500 min-w-0">
        <span class="shrink-0">/</span><span class="truncate">${crumb}</span>
      </div>
    </div>
    <div class="flex items-center gap-1 shrink-0">
      <a href="ContactSupport.html?from=${encodeURIComponent(((window.PAGE && window.PAGE.title) || document.title.split(' — ')[0]) + '|' + location.pathname.split('/').pop())}" id="report-issue-btn" class="h-9 px-3 rounded-lg text-ink-600 hover:text-ink-900 hover:bg-ink-100 flex items-center gap-1 ring-focus no-underline text-xs font-semibold" title="Report an issue" aria-label="Report an issue"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg><span class="hidden lg:inline">Report issue</span></a>
      <button id="notif-btn" class="relative h-9 w-9 rounded-lg text-ink-500 hover:text-ink-800 hover:bg-ink-100 flex items-center justify-center ring-focus" title="Notifications">
        <span class="notif-ico-on">${I.bell}</span><span class="notif-ico-off">${bellOffIcon()}</span><span class="notif-dot absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-red-600 dot-pulse"></span>
      </button>
      <div class="w-px h-6 bg-ink-200 mx-2"></div>
      <button id="user-btn" class="flex items-center gap-2 h-9 pr-2 pl-2 rounded-lg hover:bg-ink-100 ring-focus">
        <div class="hidden md:block text-right leading-tight">
          <div class="text-xs font-semibold text-ink-900">Paul Kiernan</div>
          <div class="text-xs text-ink-500">Risk Manager</div>
        </div>
        <div class="h-8 w-8 rounded-full overflow-hidden ring-2 ring-white shadow-sm">
          <img src="${(window.__resources&&window.__resources.avatarPaul)||'images/avatar-paul-kiernan.avif'}" alt="Paul Kiernan" style="width:100%;height:100%;object-fit:cover" />
        </div>
      </button>
    </div>
    <div id="notif-pop" class="hidden fixed top-14 right-2 sm:right-16 left-2 sm:left-auto sm:w-[360px] max-w-[360px] sm:max-w-none mx-auto sm:mx-0 bg-white border border-ink-200 rounded-xl shadow-card-hover overflow-hidden pop-enter" style="z-index:9999">
      <div class="flex items-center justify-between px-4 py-3 border-b border-ink-100">
        <div class="text-sm font-semibold text-ink-900">Notifications</div>
      </div>
      <div id="notif-offbar" class="notif-offbar" role="status" hidden>
        ${bellOffIcon('h-4 w-4 shrink-0')}<span class="flex-1 min-w-0"><span class="font-semibold">Notifications are off.</span> You won’t get new alerts in the app or by email.</span>
        <button type="button" id="notif-turnon" class="text-xs font-medium text-brand-700 hover:underline bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap">Turn on</button>
      </div>
      <div class="max-h-[60vh] sm:max-h-[360px] overflow-y-auto scroll-thin divide-y divide-ink-100" role="list" aria-label="Recent notifications">
        ${NOTIFS.map(n => {
          const t = toneClasses(n.tone);
          return `<div class="flex items-start gap-3 p-3" role="listitem" style="cursor:text;user-select:text;-webkit-user-select:text">   <!-- read-only preview: no hover, not clickable; "View all notifications" is the only action -->
            <div class="mt-0.5 h-8 w-8 rounded-lg ${t.bg} ${t.text} flex items-center justify-center shrink-0" aria-hidden="true">${I[n.icon || 'bell']}</div>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-medium text-ink-900 truncate">${n.t}</div>
              <div class="text-xs text-ink-500 mt-0.5 line-clamp-2">${n.sub}</div>
            </div>
            <div class="text-xs text-ink-500 shrink-0">${n.time}</div>
          </div>`;
        }).join('')}
      </div>
      <div class="px-4 py-3 border-t border-ink-100 bg-ink-50/60 flex items-center justify-center gap-3">
        <a href="Notifications.html" class="text-xs font-medium text-brand-700 hover:underline">View all notifications</a>
        <span class="h-3 w-px bg-ink-200" aria-hidden="true"></span>
        <button type="button" id="notif-config" class="text-xs font-medium text-brand-700 hover:underline bg-transparent border-0 p-0 cursor-pointer">Configure Notifications</button>
      </div>
    </div>
    <div id="user-pop" class="hidden fixed top-14 right-2 w-56 bg-white border border-ink-200 rounded-xl shadow-card-hover overflow-hidden pop-enter" style="z-index:9999">
      <div class="p-3 border-b border-ink-100">
        <div class="text-sm font-semibold text-ink-900">Paul Kiernan</div>
        <div class="text-xs text-ink-500">paul.k@realworld.co</div>
      </div>
      <div class="py-1 text-sm">
        <a href="Profile.html" class="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-ink-100 text-ink-700 no-underline"><span class="text-ink-500">${SVG_USER}</span>My profile</a>
        <a href="ContactSupport.html" class="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-ink-100 text-ink-700 no-underline"><span class="text-ink-500">${SVG_HELP}</span>Support</a>
        <a href="Administration.html" class="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-ink-100 text-ink-700 no-underline"><span class="text-ink-500">${SVG_SHIELD}</span>Administration</a>
      </div>
      <div class="py-1 border-t border-ink-100 text-sm">
        ${PROFILE_LINKS.map(l => `<a href="${l.href}" class="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-ink-100 text-ink-700 no-underline"><span class="text-ink-500">${l.icon}</span>${l.label}</a>`).join('')}
      </div>
      <div class="py-1 border-t border-ink-100">
        <a href="index.html" class="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-ink-100 text-red-700 text-sm no-underline"><span>${SVG_SIGNOUT}</span>Sign out</a>
      </div>
    </div>
  </header>`;
}

/* Tweaks */
const TWEAK_DEFAULTS_SHARED = { density:'compact', accent:'blue', sidebarExpanded:false, showSparklines:true };
let TWEAKS = { ...TWEAK_DEFAULTS_SHARED, ...(window.TWEAK_DEFAULTS || {}) };
/* Sidebar open/closed is a cross-page runtime preference: a value saved to
   localStorage overrides whatever default is baked into this page's TWEAK_DEFAULTS,
   so collapsing it on one page keeps it collapsed everywhere. */
try {
  const savedSidebar = localStorage.getItem('rw_sidebar');
  if (savedSidebar !== null) TWEAKS.sidebarExpanded = savedSidebar === 'true';
} catch {}
let editMode = false;

function TweaksPanel() {
  if (!editMode) return '';
  return `
  <div class="hidden md:block fixed bottom-4 right-4 w-[280px] bg-white border border-ink-200 rounded-xl shadow-card-hover z-[10000] overflow-hidden">
    <div class="flex items-center justify-between px-3 py-2 border-b border-ink-100 bg-ink-50">
      <div class="text-xs font-bold tracking-micro uppercase text-ink-700">Tweaks</div>
    </div>
    <div class="p-3 space-y-3 text-sm">
      <label class="block">
        <div class="text-xs font-semibold text-ink-600 mb-1 uppercase tracking-micro">Density</div>
        <div class="grid grid-cols-2 gap-1 bg-ink-100 p-1 rounded-lg">
          ${['comfortable','compact'].map(v => `
            <button data-tweak-density="${v}" class="text-xs py-1 rounded-lg ${TWEAKS.density===v?'bg-white shadow-sm font-semibold text-ink-900':'text-ink-500'}">${v}</button>`).join('')}
        </div>
      </label>
      <label class="block">
        <div class="text-xs font-semibold text-ink-600 mb-1 uppercase tracking-micro">Accent</div>
        <div class="grid grid-cols-4 gap-2">
          ${[['blue','#2563eb'],['indigo','#1d4ed8'],['teal','#0891b2'],['rose','#dc2626']].map(([n,c]) => `
            <button data-tweak-accent="${n}" class="h-8 rounded-lg border ${TWEAKS.accent===n?'ring-2 ring-ink-900':'border-ink-200'}" style="background:${c}"></button>`).join('')}
        </div>
      </label>
      <label class="flex items-center justify-between gap-2">
        <span class="text-xs text-ink-700">Expanded sidebar</span>
        <button data-tweak-toggle="sidebarExpanded" class="relative h-5 w-9 rounded-full ${TWEAKS.sidebarExpanded?'bg-brand-500':'bg-ink-300'}">
          <span class="absolute top-0.5 ${TWEAKS.sidebarExpanded?'left-4':'left-0.5'} h-4 w-4 rounded-full bg-white shadow transition-all"></span>
        </button>
      </label>
      ${typeof window.pageTweaks === 'function' ? window.pageTweaks() : ''}
    </div>
  </div>`;
}

function getTheme() {
  return 'light';   // single theme (Skytek DS v4.0.0); themes come later
}
const THEME_ACCENT = { light:'azure' };   // Skytek DS brand: the azure ramp (#1485c5)
function setTheme() {
  // Themes are not offered yet: always Light.
  try { localStorage.setItem('rw_theme', 'light'); } catch {}
  TWEAKS.accent = THEME_ACCENT.light;
  applyTweaks();
}

/* ── Dark theme: retrofit surface/text/border remap over the whole app ──────
   The app is class-based (Tailwind ink/slate + .bg-white) with inline-hex
   accents on detail pages. We remap both under html[data-theme="dark"]. */
function buildDarkCss() {
  const bg      = '#0d1420';  // app background
  const surf    = '#161f2e';  // cards / bg-white
  const surf2   = '#1f2937';  // raised: bg-ink-50/100, table headers
  const surf3   = '#243044';  // hover raised
  const bd      = '#2a374d';  // borders
  const bdSoft  = '#212d40';  // subtle borders
  const tx      = '#e7ecf4';  // primary text
  const tx2     = '#c0c9d8';  // secondary text
  const tx3     = '#93a0b4';  // muted text
  const tx4     = '#6f7d93';  // faint text
  const D = 'html[data-theme="dark"]';
  return `
  ${D} {
    /* Light slate primitives → dark surfaces/borders (keep --white and dark
       slates 700-900 intact so inverse text + dark tooltips stay correct) */
    --slate-50:#1b2537; --slate-100:#202c40; --slate-150:#243044;
    --slate-200:#2a374d; --slate-300:#34435c;
    --slate-400:#7e8ca3; --slate-500:#93a0b4; --slate-600:#c0c9d8;
    /* Semantic tokens overridden directly (win over their var() defaults) */
    --bg-app:#0d1420; --bg-canvas:#0d1420; --bg-surface:${surf}; --bg-raised:${surf2};
    --bg-sunken:${surf2}; --bg-muted:#202c40;
    --border-subtle:${bdSoft}; --border-default:${bd}; --border-strong:#34435c;
    --text-primary:${tx}; --text-secondary:${tx2}; --text-muted:${tx3}; --text-disabled:${tx4};
    scrollbar-color:#3a4a66 transparent;
  }
  /* DS metric + table components */
  ${D} .ds-metric-value, ${D} .ds-metric-value--neutral { color:${tx} !important; }
  ${D} .ds-metric-label { color:${tx3} !important; }
  ${D} .ds-table th { background-color:${surf2} !important; color:${tx3} !important; border-color:${bd} !important; }
  ${D} .ds-table td { color:${tx2} !important; border-color:${bd} !important; }
  ${D} .porto-table th { background-color:${surf2} !important; }
  ${D} .porto-table th:first-child, ${D} .porto-table td:first-child { background-color:${surf} !important; box-shadow:1px 0 0 ${bd} !important; }
  ${D} .porto-table tr:hover td, ${D} .porto-table tbody tr:hover td:first-child { background-color:${surf3} !important; }

  /* Scrollbars — cover root (html/body), universal descendants, and the
     DS scrollbar classes; pages style these brand-blue in light mode. */
  ${D}::-webkit-scrollbar-thumb, ${D} body::-webkit-scrollbar-thumb, ${D} *::-webkit-scrollbar-thumb,
  ${D} .scroll-thin::-webkit-scrollbar-thumb, ${D} .ds-scroll::-webkit-scrollbar-thumb { background:var(--scrollbar-thumb,#1a92d1) !important; border-radius:999px; }
  ${D}::-webkit-scrollbar-thumb:hover, ${D} body::-webkit-scrollbar-thumb:hover, ${D} *::-webkit-scrollbar-thumb:hover,
  ${D} .scroll-thin::-webkit-scrollbar-thumb:hover, ${D} .ds-scroll::-webkit-scrollbar-thumb:hover { background:var(--scrollbar-thumb-hover,#1485c5) !important; }
  ${D}::-webkit-scrollbar-track, ${D} body::-webkit-scrollbar-track, ${D} *::-webkit-scrollbar-track,
  ${D} .scroll-thin::-webkit-scrollbar-track, ${D} .ds-scroll::-webkit-scrollbar-track { background:var(--scrollbar-track,#f3f4f6) !important; }
  ${D}, ${D} body, ${D} .scroll-thin, ${D} .ds-scroll { scrollbar-color:var(--scrollbar-thumb,#1a92d1) var(--scrollbar-track,#f3f4f6) !important; }

  /* Pastel brand/info strips (blue-tinted, not grayscale — scanner skips them) */
  ${D} [style*="background:#eff6ff"], ${D} [style*="background:#EFF6FF"], ${D} [style*="background:#e0f2fe"],
  ${D} [style*="background:#dbeafe"], ${D} [style*="background:#f0f9ff"], ${D} [style*="background:var(--brand-50"],
  ${D} [style*="background:var(--brand-050"] { background-color:#15233c !important; }
  /* Tailwind CDN blue/sky/indigo pastel tints (cross-origin sheet — scanner can't reach) */
  ${D} .bg-blue-50, ${D} .bg-sky-50, ${D} .bg-[#eff6ff], ${D} .bg-cyan-50 { background-color:#15233c !important; }
  ${D} .bg-blue-100, ${D} .bg-sky-100, ${D} .bg-indigo-100 { background-color:#1a2b47 !important; }
  ${D} .border-blue-100, ${D} .border-sky-100, ${D} .border-indigo-100, ${D} .border-blue-200, ${D} .border-sky-200 { border-color:#2a3d5e !important; }
  ${D} [style*="border:1px solid #dbeafe"], ${D} [style*="border-color:#dbeafe"], ${D} [style*="solid #e0eaff"],
  ${D} [style*="border-color:#e0f2fe"] { border-color:${bd} !important; }

  ${D} body, ${D} .bg-ink-100, ${D} .bg-gray-100, ${D} .bg-gray-50 { background-color:${bg} !important; color:${tx}; }
  ${D} .bg-white { background-color:${surf} !important; }
  ${D} .bg-ink-50, ${D} .bg-ink-50\\/60, ${D} .bg-ink-50\\/40 { background-color:${surf2} !important; }
  ${D} .bg-ink-100 { background-color:${surf2} !important; }

  ${D} .text-ink-900, ${D} .text-ink-800, ${D} .text-gray-900, ${D} .text-gray-800 { color:${tx} !important; }
  ${D} .text-ink-700, ${D} .text-ink-600, ${D} .text-gray-700, ${D} .text-gray-600 { color:${tx2} !important; }
  ${D} .text-ink-500, ${D} .text-ink-500, ${D} .text-gray-500, ${D} .text-gray-500 { color:${tx3} !important; }
  ${D} .text-ink-300, ${D} .text-gray-300 { color:${tx4} !important; }

  ${D} .border-ink-100, ${D} .border-ink-200, ${D} .border-gray-100, ${D} .border-gray-200,
  ${D} .border, ${D} .border-b, ${D} .border-t, ${D} .border-l, ${D} .border-r,
  ${D} .divide-ink-100 > * + *, ${D} .divide-ink-200 > * + * { border-color:${bd} !important; }

  ${D} .shadow-card, ${D} .shadow-card-hover, ${D} .shadow-sm, ${D} .shadow { box-shadow:0 1px 3px rgba(0,0,0,.5), 0 1px 2px rgba(0,0,0,.4) !important; }

  ${D} .hover\\:bg-ink-100:hover, ${D} .hover\\:bg-ink-50:hover, ${D} .hover\\:bg-gray-100:hover, ${D} .hover\\:bg-gray-50:hover { background-color:${surf3} !important; }
  ${D} .hover\\:text-ink-800:hover, ${D} .hover\\:text-ink-900:hover { color:${tx} !important; }
  ${D} .ring-white { --tw-ring-color:${surf2} !important; }
  ${D} .divide-ink-100 { border-color:${bd}; }
  ${D} .text-brand-700 { color:#0F6AA0 !important; }

  /* Selected tabs & active nav must stay white (beats the .text-ink-* / autogen remaps) */
  ${D} .ds-tab[aria-selected="true"], ${D} .ds-tab[aria-selected="true"] .ds-tab-label,
  ${D} .cat-tab[aria-selected="true"], ${D} .cat-tab[aria-selected="true"] .cat-tab-label,
  ${D} .seg-tab.active, ${D} .ptab.active, ${D} .stab-btn.active,
  ${D} [role="tab"][aria-selected="true"] { color:#fff !important; }
  /* Segmented-toggle pill containers built on --brand-50 (a class, so the
     var()-skipping scanner can't reach them) */
  ${D} .stab, ${D} .seg, ${D} .segmented, ${D} .ptab-group { background-color:#15233c !important; }

  /* Leaflet popups — wrapper/tip come from cross-origin Leaflet CSS (white),
     while inline text is already remapped light → force a dark surface so the
     popup body reads correctly. Coloured headers use inline var(--brand) → kept. */
  ${D} .leaflet-popup-content-wrapper { background-color:${surf} !important; color:${tx} !important; }
  ${D} .leaflet-popup-tip { background-color:${surf} !important; }
  ${D} .leaflet-popup-content [style*="border-bottom:1px solid #f9fafb"],
  ${D} .leaflet-popup-content [style*="border-bottom:1px solid #e5e7eb"],
  ${D} .leaflet-popup-content [style*="border-top:1px solid #e5e7eb"] { border-color:${bd} !important; }
  ${D} .leaflet-popup-content [style*="border-top:1.5px dashed #d1d5db"],
  ${D} .leaflet-popup-content [style*="dashed #d1d5db"] { border-color:#3a4a66 !important; }
  ${D} .leaflet-tooltip { background-color:${surf} !important; color:${tx} !important; border-color:${bd} !important; }
  ${D} .leaflet-tooltip-top:before, ${D} .leaflet-tooltip-bottom:before,
  ${D} .leaflet-tooltip-left:before, ${D} .leaflet-tooltip-right:before { border-top-color:${surf} !important; border-bottom-color:${surf} !important; }
  ${D} .nav-item.is-nav-active, ${D} .nav-item.is-nav-active .nav-label,
  ${D} .nav-item.is-nav-active .nav-ico { color:#fff !important; }

  /* Sidebar + topbar chrome */
  ${D} #sidebar, ${D} header.sticky { background-color:${surf} !important; border-color:${bd} !important; }

  /* Common component classes shared across pages */
  ${D} .form-input, ${D} .form-select, ${D} .form-date-input, ${D} .filt-sel, ${D} .sel,
  ${D} .tab-dd, ${D} .mobile-tab-select, ${D} .map-btn, ${D} .reports-tabs-dd {
    background-color:${surf2} !important; color:${tx} !important; border-color:${bd} !important;
  }
  ${D} .map-btn { color:${tx2} !important; }
  ${D} .analytics-panel, ${D} .ev-card { background-color:${surf} !important; }
  ${D} .ev-card { border-color:${bdSoft} !important; }
  ${D} .ev-card:hover { background-color:${surf2} !important; }
  ${D} .ev-card.active { background-color:${surf3} !important; }
  ${D} .scroll-thin::-webkit-scrollbar-thumb { background:${surf3} !important; }

  /* Inline-hex surfaces → dark. Semicolon/6-digit forms avoid matching #fffbeb etc. */
  ${D} [style*="background:#fff;"], ${D} [style*="background: #fff;"],
  ${D} [style*="background:#ffffff"], ${D} [style*="background: #ffffff"],
  ${D} [style*="background-color:#fff;"], ${D} [style*="background-color:#ffffff"],
  ${D} [style*="background:#fff "], ${D} [style*="background:#FFFFFF"],
  ${D} [style*="background:#fff url"], ${D} [style*="background:white"] { background-color:${surf} !important; }

  ${D} [style*="background:#f9fafb"], ${D} [style*="background:#f9fafb"], ${D} [style*="background:#f3f4f6"],
  ${D} [style*="background:#f3f4f6"], ${D} [style*="background:#fafafa"], ${D} [style*="background:#f5f5f5"],
  ${D} [style*="background:#eef2f6"], ${D} [style*="background:#F9FAFB"], ${D} [style*="background:#eceef2"],
  ${D} [style*="background-color:#f9fafb"], ${D} [style*="background-color:#f3f4f6"] { background-color:${surf2} !important; }

  /* Inline-hex text (dark → light) */
  ${D} [style*="color:#111827"], ${D} [style*="color:#111827"], ${D} [style*="color:#1f2937"],
  ${D} [style*="color:#111827"], ${D} [style*="color:#1f2937"], ${D} [style*="color:#0f1623"],
  ${D} [style*="color: #111827"], ${D} [style*="color:#111"] { color:${tx} !important; }
  ${D} [style*="color:#374151"], ${D} [style*="color:#374151"], ${D} [style*="color:#4b5563"],
  ${D} [style*="color:#4b5563"], ${D} [style*="color: #374151"] { color:${tx2} !important; }
  ${D} [style*="color:#6b7280"], ${D} [style*="color:#6b7280"], ${D} [style*="color:#6b7280"],
  ${D} [style*="color:#6b7280"], ${D} [style*="color:#d1d5db"] { color:${tx3} !important; }

  /* Inline-hex borders */
  ${D} [style*="border-color:#e5e7eb"], ${D} [style*="border-color:#e5e7eb"], ${D} [style*="border-color:#f3f4f6"],
  ${D} [style*="border-color:#f3f4f6"], ${D} [style*="border-color:#eceef2"], ${D} [style*="border-color:#eef2f6"],
  ${D} [style*="solid #e5e7eb"], ${D} [style*="solid #e5e7eb"], ${D} [style*="solid #f3f4f6"],
  ${D} [style*="solid #ECEEF2"], ${D} [style*="solid #eceef2"] { border-color:${bd} !important; }
  `;
}

function applyDarkTheme(on) {
  document.documentElement.setAttribute('data-theme', on ? 'dark' : 'light');
  let s = document.getElementById('rw-dark-theme');
  if (!s) { s = document.createElement('style'); s.id = 'rw-dark-theme'; document.head.appendChild(s); }
  s.textContent = on ? buildDarkCss() : '';

  // Auto-generated overrides for PAGE-LOCAL classes (e.g. .pcard{background:#fff})
  // that neither .bg-white nor an inline style would catch. We scan every
  // same-origin stylesheet for rules that set a light grayscale background or a
  // dark grayscale text/border colour and emit a dark-scoped override with the
  // same selector, so no light-on-light or dark-on-dark can survive.
  let a = document.getElementById('rw-dark-autogen');
  if (!a) { a = document.createElement('style'); a.id = 'rw-dark-autogen'; document.head.appendChild(a); }
  a.textContent = on ? buildDarkAutogen() : '';
}

// --- colour helpers ---------------------------------------------------------
function _dtParseColor(str) {
  if (!str) return null;
  str = str.trim();
  if (str.indexOf('var(') !== -1 || str.indexOf('gradient') !== -1) return null;
  let m = str.match(/^#([0-9a-f]{3})$/i);
  if (m) { const h = m[1]; return { r:parseInt(h[0]+h[0],16), g:parseInt(h[1]+h[1],16), b:parseInt(h[2]+h[2],16) }; }
  m = str.match(/^#([0-9a-f]{6})$/i);
  if (m) { const h = m[1]; return { r:parseInt(h.slice(0,2),16), g:parseInt(h.slice(2,4),16), b:parseInt(h.slice(4,6),16) }; }
  m = str.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (m) return { r:+m[1], g:+m[2], b:+m[3] };
  return null;
}
function _dtLum(c) { return 0.299*c.r + 0.587*c.g + 0.114*c.b; }
// "Neutral" = pure grey OR a cool slate tint (the slate ramp spans a spread of
// up to ~40 between channels, e.g. #374151). We accept low-spread colours, and
// slightly-higher-spread ones only when they lean cool (blue >= red), which
// keeps warm accents (amber/red) and saturated blues out.
function _dtGray(c) {
  const spread = Math.max(c.r,c.g,c.b) - Math.min(c.r,c.g,c.b);
  if (spread <= 26) return true;
  if (spread <= 48 && c.b >= c.r - 4 && c.g >= c.r - 4) return true; // cool slate
  return false;
}

function buildDarkAutogen() {
  const surf   = '#161f2e', surf2 = '#1f2937';
  const tx = '#e7ecf4', tx2 = '#c0c9d8', tx3 = '#93a0b4';
  const bd = '#2a374d';
  const DP = 'html[data-theme="dark"] ';
  const out = [];
  const skipIds = new Set(['rw-dark-theme','rw-dark-autogen','tweak-accent-style','rw-leaflet-stack','rw-font-overrides','chrome-ico-style']);

  const scopeSel = (selText) => selText.split(',').map(p => {
    p = p.trim();
    if (!p) return '';
    // Prefix each selector with the dark scope for specificity + gating.
    return DP + p;
  }).filter(Boolean).join(', ');

  const handleRule = (rule) => {
    const st = rule.style; if (!st) return '';
    const decls = [];
    // Background
    const bgC = _dtParseColor(st.backgroundColor || (st.background && st.background.split(/\s+url|\s+linear|\s+radial/)[0]));
    if (bgC && _dtGray(bgC)) {
      const L = _dtLum(bgC);
      if (L >= 251) decls.push(`background-color:${surf} !important`);
      else if (L >= 205) decls.push(`background-color:${surf2} !important`);
    }
    // Text
    const txC = _dtParseColor(st.color);
    if (txC && _dtGray(txC)) {
      const L = _dtLum(txC);
      if (L <= 60) decls.push(`color:${tx} !important`);
      else if (L <= 115) decls.push(`color:${tx2} !important`);
      else if (L <= 150) decls.push(`color:${tx3} !important`);
    }
    // Borders
    const bC = _dtParseColor(st.borderColor || st.borderTopColor || st.borderBottomColor || st.borderLeftColor || st.borderRightColor);
    if (bC && _dtGray(bC) && _dtLum(bC) >= 200) decls.push(`border-color:${bd} !important`);
    if (!decls.length) return '';
    const sel = scopeSel(rule.selectorText || '');
    if (!sel) return '';
    return `${sel}{${decls.join(';')}}`;
  };

  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.type === 1 /* STYLE_RULE */) {
        const css = handleRule(rule);
        if (css) out.push(css);
      } else if (rule.type === 4 /* MEDIA_RULE */ && rule.cssRules) {
        const inner = [];
        for (const r2 of rule.cssRules) { if (r2.type === 1) { const c = handleRule(r2); if (c) inner.push(c); } }
        if (inner.length) out.push(`@media ${rule.conditionText || (rule.media && rule.media.mediaText) || 'all'}{${inner.join('')}}`);
      }
    }
  };

  for (const sheet of document.styleSheets) {
    try {
      if (sheet.ownerNode && skipIds.has(sheet.ownerNode.id)) continue;
      const rules = sheet.cssRules; // throws for cross-origin (Tailwind CDN) — skipped
      if (rules) walk(rules);
    } catch (e) { /* cross-origin or inaccessible — skip */ }
  }
  return out.join('\n');
}

function applyTweaks() {
  // Apply global theme from localStorage before resolving accent
  const storedTheme = getTheme();
  if (storedTheme in THEME_ACCENT) TWEAKS.accent = THEME_ACCENT[storedTheme];

  document.body.dataset.density = TWEAKS.density;
  document.body.dataset.sparklines = TWEAKS.showSparklines ? 'on' : 'off';
  const accentMap = {
    blue:   {50:'#eff6ff',100:'#dbeafe',200:'#b8ddf5',300:'#93c5fd',400:'#60a5fa',500:'#1a92d1',600:'#2563eb',700:'#1d4ed8',800:'#1e40af'},
    indigo: {50:'#eff6ff',100:'#e0e7ff',200:'#c7d2fe',300:'#a5b4fc',400:'#818cf8',500:'#2563eb',600:'#1d4ed8',700:'#4338ca',800:'#3730a3'},
    teal:   {50:'#f0fdf4',100:'#ccfbf1',200:'#99f6e4',300:'#5eead4',400:'#2dd4bf',500:'#14b8a6',600:'#0891b2',700:'#15803d',800:'#115e59'},
    rose:   {50:'#fef2f2',100:'#fee2e2',200:'#fee2e2',300:'#fda4af',400:'#fb7185',500:'#dc2626',600:'#dc2626',700:'#b91c1c',800:'#9f1239'},
    sky:    {50:'#eff6ff',100:'#dbeafe',200:'#c3dafd',300:'#bfdbfe',400:'#8ec5fd',500:'#51a2fc',600:'#2d7ffb',700:'#1f5fc7',800:'#1a4fa0'},
    azure:  {50:'#eff8fd',100:'#dceffb',200:'#b8ddf5',300:'#84c5ec',400:'#43a8df',500:'#1a92d1',600:'#1485c5',700:'#0f6aa0',800:'#0d5580'},
    navy:   {50:'#eff6ff',100:'#dbe2f5',200:'#b6c4e8',300:'#8197cf',400:'#4f6bb0',500:'#2e4a8f',600:'#0d5580',700:'#172e6e',800:'#11224f'},
  };
  const c = accentMap[TWEAKS.accent] || accentMap.sky;
  let style = document.getElementById('tweak-accent-style');
  if (!style) { style = document.createElement('style'); style.id='tweak-accent-style'; document.head.appendChild(style); }
  style.textContent = `
    :root{--brand-50:${c[50]};--brand-100:${c[100]};--brand-200:${c[200]};--brand-300:${c[300]};--brand-400:${c[400]};--brand-500:${c[500]};--brand-600:${c[600]};--brand-700:${c[700]};--brand-800:${c[800]}}
    .bg-brand-50{background-color:${c[50]}!important}.bg-brand-100{background-color:${c[100]}!important}
    .bg-brand-500{background-color:${c[500]}!important}.bg-brand-600{background-color:${c[600]}!important}
    .bg-brand-700{background-color:${c[700]}!important}
    .text-brand-500{color:${c[500]}!important}.text-brand-700{color:${c[600]}!important}.text-brand-700{color:${c[700]}!important}.text-brand-800{color:${c[800]||c[700]}!important}.hover\\:text-brand-800:hover{color:${c[800]||c[700]}!important}
    .border-brand-300{border-color:${c[300]}!important}.border-brand-500{border-color:${c[500]}!important}
    .ring-brand-100{--tw-ring-color:${c[100]}!important}
    /* Every scrollbar in the app is the thin style. The colour rule here makes current Chrome/Edge
       ignore ::-webkit-scrollbar widths, so the width has to be set the standard way too.
       Low specificity on purpose: class rules such as scrollbar-width:none still win. */
    html, html body, html *{scrollbar-width:thin}
    /* Dark theme form fields: text inputs, text areas and dropdowns that would otherwise stay white.
       background-color only (keeps dropdown arrow images). Fields styled inside a search box
       (.search-input, .vh-search) stay transparent. */
    html[data-theme="dark"] :is(input, textarea, select):not(:where([type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=hidden],[type=submit],[type=button])){background-color:#161f2e;color:#e7ecf4;border-color:#2a374d}
    html[data-theme="dark"] :is(input, textarea, select):is([style*="background:#fff"],[style*="background: #fff"],[style*="background:#ffffff"],[style*="background:white"],[style*="background-color:#fff"],[style*="background:var(--white"]){background-color:#161f2e!important;color:#e7ecf4!important}
    html[data-theme="dark"] :is(.search-input, .vh-search) input{background-color:transparent}
    html[data-theme="dark"] :is(input, textarea)::placeholder{color:#7d8aa0}
    html[data-theme="dark"] :is(input, textarea, select):not(:where([type=checkbox],[type=radio],[type=range])):focus{border-color:var(--brand-400,#60a5fa)}
    /* Maps: keep Leaflet controls and map buttons (z-index up to 1000) inside the map's own layer, so they
       scroll under the sticky header (z 50) instead of over it. Popups/tooltips still work within the map. */
    .leaflet-container, :has(> .leaflet-container){isolation:isolate}
    /* Risk Score gauge: the red "sanctioned" border is a class (works in light and dark, animates). */
    .co-rs-gauge{transition:border-color .5s ease}
    .co-rs-gauge.co-rs-gauge--still{transition:none}
    .co-rs-gauge.co-rs-gauge--sanc, html[data-theme="dark"] .co-rs-gauge.co-rs-gauge--sanc{border-color:#dc2626!important}
    @media (prefers-reduced-motion: reduce){.co-rs-gauge{transition:none}}
    html:not([data-theme="dark"]), html:not([data-theme="dark"]) body, html:not([data-theme="dark"]) *{scrollbar-color:${c[500]} #f3f4f6!important}
    html:not([data-theme="dark"])::-webkit-scrollbar-thumb, html:not([data-theme="dark"]) body::-webkit-scrollbar-thumb, html:not([data-theme="dark"]) *::-webkit-scrollbar-thumb{background:${c[500]}!important;border-radius:999px}
    html:not([data-theme="dark"])::-webkit-scrollbar-thumb:hover, html:not([data-theme="dark"]) body::-webkit-scrollbar-thumb:hover, html:not([data-theme="dark"]) *::-webkit-scrollbar-thumb:hover{background:${c[600]}!important}
    html:not([data-theme="dark"])::-webkit-scrollbar-track, html:not([data-theme="dark"]) body::-webkit-scrollbar-track, html:not([data-theme="dark"]) *::-webkit-scrollbar-track{background:#f3f4f6!important}
    .hover\\:bg-brand-600:hover{background-color:${c[600]}!important}.hover\\:border-brand-300:hover{border-color:${c[300]}!important}
    .hover\\:text-brand-700:hover{color:${c[700]}!important}
    .via-brand-400{--tw-gradient-stops:var(--tw-gradient-from),${c[400]},var(--tw-gradient-to,transparent)!important}
    .from-brand-400{--tw-gradient-from:${c[400]}!important}.to-brand-600{--tw-gradient-to:${c[600]}!important}
    .nav-item.is-nav-active,.nav-item.is-nav-active:hover{background:${c[500]}!important;color:#fff!important}   /* DS v4.2.0: brand-500 selected fill (by decision; white 3.46:1) */
    .nav-item.is-nav-active .nav-ico{color:#fff!important}
    /* Every tab variant (ds-tab, Regions rtab, Company Details ra-tab) follows the DS tab spec:
       brand-700 pill (white label 5.85:1), 13px / 600 labels, text-secondary when not selected. */
    .ds-tab-pill,.rtab-pill,.ra-pill{background:${c[500]}!important}
    :root :is(.ds-tab,.rtab,.ra-tab,.cat-tab){font-size:13px!important;font-weight:600!important}
    :root :is(.ds-tab,.rtab,.ra-tab,.cat-tab):not([aria-selected="true"]):not(.active){color:#4B5563}
    :root :is(.ds-tab,.rtab,.ra-tab,.cat-tab):not([aria-selected="true"]):not(.active):hover{color:#111827}
    /* Older page-local tab components: same spec (selected by .active or aria-selected) */
    :root :is(.seg-tab.active,.cov-tab.active,.cnr-tab.active,.ptab.active,.stab-btn.active,.cd-tab[aria-selected="true"]){background:${c[500]}!important;color:#fff!important}
    :root :is(.seg-tab,.cov-tab,.cnr-tab,.ptab,.stab-btn,.cd-tab,.atab){font-size:13px!important;font-weight:600!important}
    :root :is(.seg-tab,.cov-tab,.cnr-tab,.ptab,.stab-btn,.atab):not(.active),:root .cd-tab:not([aria-selected="true"]){color:#4B5563}
    :root :is(.seg-tab,.cov-tab,.cnr-tab,.ptab,.stab-btn,.atab):not(.active):hover,:root .cd-tab:not([aria-selected="true"]):hover{color:#111827}
    :root .atab.active{color:${c[700]}!important}
    :root .atab.active::after{background:${c[500]}!important}
    .asset-pill{background:${c[500]}!important}
    .cat-pill{background:${c[500]}!important}
    .ds-page-btn.is-active{background:${c[500]}!important;border-color:${c[500]}!important}
    .topbar-brand-link{color:${c[700]};transition:color 120ms}
    .topbar-brand-link:hover{color:${c[800] || c[700]}}
  `;

  // ── Global dark theme ─────────────────────────────────────────────────────
  applyDarkTheme(storedTheme === 'dark');

  // Swap the sidebar Real World logo for the white variant in dark mode
  const logoImg = document.querySelector('img.sidebar-logo');
  if (logoImg) logoImg.src = storedTheme === 'dark'
    ? ((window.__resources&&window.__resources.logoLandscapeWhite)||'images/skytek-realworld-landscape-white.png')
    : ((window.__resources&&window.__resources.logoLandscape)||'images/skytek-realworld-landscape-color.png');
  // Swap the footer Skytek stacked logo too
  const footImg = document.querySelector('.sidebar-footer img');
  if (footImg) footImg.src = storedTheme === 'dark'
    ? ((window.__resources&&window.__resources.logoStackedWhite)||'images/skytek-logo-stacked-white.png')
    : ((window.__resources&&window.__resources.logoStacked)||'images/skytek-logo-stacked.png');

  const sb = document.getElementById('sidebar');
  if (sb) {
    sb.style.width = TWEAKS.sidebarExpanded ? '220px' : '56px';   // DS .ds-sidebar width 220px
    sb.dataset.expanded = TWEAKS.sidebarExpanded ? 'true' : 'false';
    document.querySelectorAll('.nav-label').forEach(el => el.classList.toggle('hidden', !TWEAKS.sidebarExpanded));
    // Dismiss any open tooltips when sidebar state changes (avoids flash)
    if (typeof window._dismissNavTips === 'function') window._dismissNavTips();
  }
}

function wireChrome() {
  // Inject a small style block to normalize sidebar icon sizes (some Lucide aliases have
  // h-10 w-10 built in because they're reused as giant category glyphs on the home dashboard).
  if (!document.getElementById('chrome-ico-style')) {
    const s = document.createElement('style');
    s.id = 'chrome-ico-style';
    s.textContent = `.nav-ico svg { width:20px !important; height:20px !important; }
      .nav-item { transition: background-color .15s ease, color .15s ease, transform .18s cubic-bezier(.2,.8,.2,1); }
      .nav-ico { transition: transform .2s cubic-bezier(.2,.8,.2,1); }
      #sidebar[data-expanded="true"] .nav-item:not(.is-nav-active):hover { transform: translateX(3px); }
      .nav-item:not(.is-nav-active):hover .nav-ico { transform: scale(1.15); }
      .nav-item:not(.is-nav-active):active .nav-ico { transform: scale(.95); }
      @media (prefers-reduced-motion: reduce) { .nav-item, .nav-ico { transition: none !important; } .nav-item:hover, .nav-item:hover .nav-ico { transform: none !important; } }
      #sidebar:not([data-expanded="true"]) .nav-item { justify-content:center; padding-left:0; padding-right:0; }
      #sidebar[data-expanded="true"] .nav-item { justify-content:flex-start; }
      #sidebar:not([data-expanded="true"]) .sidebar-logo { display:none !important; }
      #sidebar:not([data-expanded="true"]) > div:first-child { justify-content:center; padding-left:0; padding-right:0; gap:0; }
      /* DS Sidebar (Skytek DS · .ds-sidebar-item): 13px text-secondary, hover slate-100 + text-primary, selected brand-500 + white 600, radius-md, 16px icons when expanded */
      #sidebar .nav-item { color:#4B5563; border-radius:6px; }
      #sidebar .nav-item:not(.is-nav-active):hover { color:#111827; background:#F3F4F6; }
      #sidebar .nav-label { font-size:13px; font-weight:400; }
      #sidebar .nav-item.is-nav-active .nav-label { font-weight:600; }
      #sidebar[data-expanded="true"] .nav-ico svg { width:16px !important; height:16px !important; }   /* DS: 16px icons beside labels; the collapsed rail keeps 20px */
      #sidebar .ring-focus:focus-visible { outline:0; box-shadow:0 0 0 2px #fff, 0 0 0 4px #1485c5; }
      html[data-theme="dark"] #sidebar .nav-item:not(.is-nav-active) { color:#9CA3AF; }
      html[data-theme="dark"] #sidebar .nav-item:not(.is-nav-active):hover { color:#F3F4F6; background:#1B2536; }`;
    document.head.appendChild(s);
  }
  // Portal nav tooltips to <body> so they escape sidebar overflow + all stacking contexts.
  // Collect hide fns so applyTweaks can dismiss any open tip on sidebar toggle.
  const _tipHideFns = [];
  document.querySelectorAll('.nav-item').forEach(item => {
    const tip = item.querySelector('.nav-tip');
    if (!tip) return;
    const originalParent = tip.parentNode;
    const show = () => {
      if (TWEAKS.sidebarExpanded) return; // never show tooltips when sidebar is open
      const r = item.getBoundingClientRect();
      document.body.appendChild(tip);
      tip.style.top  = (r.top + r.height/2 - tip.offsetHeight/2) + 'px';
      tip.style.left = (r.right + 10) + 'px';
      tip.style.opacity = '1';
    };
    const hide = () => {
      tip.style.opacity = '0';
      if (tip.parentNode === document.body) originalParent.appendChild(tip);
    };
    _tipHideFns.push(hide);
    item.addEventListener('mouseenter', show);
    item.addEventListener('mouseleave', hide);
  });
  // Expose so applyTweaks can dismiss open tips on sidebar toggle
  window._dismissNavTips = () => _tipHideFns.forEach(fn => fn());
  const collapseBtn = document.getElementById('collapse-btn');
  if (collapseBtn) collapseBtn.onclick = (e) => {
    e.preventDefault();
    TWEAKS.sidebarExpanded = !TWEAKS.sidebarExpanded;
    applyTweaks(); persistTweaks();
  };
  // Disclaimer modal (link under the sidebar logo) — loads modals/DisclaimerModal.js on demand.
  // Wire every time wireChrome runs so a re-rendered button stays functional.
  const discBtn = document.getElementById('sidebar-disclaimer-btn');
  if (discBtn) {
    discBtn.onclick = () => {
      if (window.DisclaimerModal) { window.DisclaimerModal.open(); return; }
      let s = document.getElementById('disclaimer-modal-script');
      if (!s) {
        s = document.createElement('script');
        s.id = 'disclaimer-modal-script';
        s.src = 'modals/DisclaimerModal.js';
        s.onload = () => { if (window.DisclaimerModal) window.DisclaimerModal.open(); };
        document.body.appendChild(s);
      }
    };
  }

  // Mobile drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebarEl = document.getElementById('sidebar');
  const backdropEl = document.getElementById('sidebar-backdrop');
  const openMobile = () => {
    if (!sidebarEl) return;
    sidebarEl.classList.remove('max-md:-translate-x-full');
    sidebarEl.classList.add('max-md:translate-x-0');
    sidebarEl.style.width = '220px';
    sidebarEl.dataset.expanded = 'true';
    // Explicitly enforce left-aligned nav + logo (overrides any CSS that may still target collapsed state)
    const logoEl = sidebarEl.querySelector('.sidebar-logo');
    if (logoEl) { logoEl.style.opacity = '1'; logoEl.style.pointerEvents = 'auto'; logoEl.style.width = ''; logoEl.style.overflow = ''; }
    const headerDiv = sidebarEl.querySelector(':scope>div:first-child');
    if (headerDiv) { headerDiv.style.justifyContent = 'space-between'; headerDiv.style.paddingLeft = '8px'; headerDiv.style.paddingRight = '8px'; headerDiv.style.gap = '8px'; }
    sidebarEl.querySelectorAll('.nav-item').forEach(el => { el.style.justifyContent = 'flex-start'; el.style.paddingLeft = '8px'; el.style.paddingRight = '8px'; });
    document.querySelectorAll('.nav-label').forEach(el => el.classList.remove('hidden'));
    if (backdropEl) backdropEl.classList.remove('hidden');
  };
  const closeMobile = () => {
    if (!sidebarEl) return;
    sidebarEl.classList.add('max-md:-translate-x-full');
    sidebarEl.classList.remove('max-md:translate-x-0');
    if (backdropEl) backdropEl.classList.add('hidden');
    // Clear inline style overrides so applyTweaks re-applies correct state
    const logoEl = sidebarEl.querySelector('.sidebar-logo');
    if (logoEl) { logoEl.style.opacity = ''; logoEl.style.pointerEvents = ''; logoEl.style.width = ''; logoEl.style.overflow = ''; }
    const headerDiv = sidebarEl.querySelector(':scope>div:first-child');
    if (headerDiv) { headerDiv.style.justifyContent = ''; headerDiv.style.paddingLeft = ''; headerDiv.style.paddingRight = ''; headerDiv.style.gap = ''; }
    sidebarEl.querySelectorAll('.nav-item').forEach(el => { el.style.justifyContent = ''; el.style.paddingLeft = ''; el.style.paddingRight = ''; });
    applyTweaks();
  };
  if (mobileMenuBtn) mobileMenuBtn.onclick = (e) => { e.stopPropagation(); openMobile(); };
  if (backdropEl) backdropEl.onclick = closeMobile;
  const notifBtn = document.getElementById('notif-btn');
  const notifPop = document.getElementById('notif-pop');
  const userBtn  = document.getElementById('user-btn');
  const userPop  = document.getElementById('user-pop');
  // Move popups out of the sticky <header> (z-30 stacking context) and into <body>
  // so position:fixed + z-index:9999 actually wins against map controls (z-400+) and
  // Leaflet panes (z-1000). Without this, the header traps both popups beneath maps.
  if (notifPop && notifPop.parentElement !== document.body) document.body.appendChild(notifPop);
  if (userPop  && userPop.parentElement  !== document.body) document.body.appendChild(userPop);
  function closeAll(except) {
    if (notifPop && except!==notifPop) notifPop.classList.add('hidden');
    if (userPop  && except!==userPop)  userPop.classList.add('hidden');
  }
  if (notifBtn) notifBtn.onclick = (e) => { e.stopPropagation(); closeAll(notifPop); notifPop.classList.toggle('hidden'); };
  const notifCfg = document.getElementById('notif-config');
  const openCfg = (e) => {   // goes to the Configure notifications page
    e.stopPropagation(); notifPop.classList.add('hidden');
    if (typeof window.openNotifConfig === 'function') window.openNotifConfig();
    else window.location.href = 'ConfigureNotifications.html';
  };
  if (notifCfg) notifCfg.onclick = openCfg;
  const turnOn = document.getElementById('notif-turnon');
  if (turnOn) turnOn.onclick = (e) => {   // switch notifications straight back on, keeping the user's other choices
    e.stopPropagation();
    try { const v = JSON.parse(localStorage.getItem('rw-notif-config') || '{}') || {}; v.enabled = true; localStorage.setItem('rw-notif-config', JSON.stringify(v)); } catch (err) {}
    syncNotifState(); if (typeof window.rwNotifReload === 'function') window.rwNotifReload();
    notifBtn && notifBtn.focus();
  };
  syncNotifState();
  if (!window.__rwNotifStorage) { window.__rwNotifStorage = true; window.addEventListener('storage', e => { if (!e.key || e.key === 'rw-notif-config') syncNotifState(); }); }

  if (userBtn)  userBtn.onclick  = (e) => { e.stopPropagation(); closeAll(userPop);  userPop.classList.toggle('hidden'); };
  // Clicks inside a popout never close it, and neither does finishing a text selection that started
  // inside one (the drag can end outside, which fires the click on a common ancestor). So notifications
  // can be selected and copied; Esc, the bell again or a click elsewhere closes it.
  let downInPop = false;
  document.addEventListener('pointerdown', (e) => { downInPop = !!(e.target.closest && e.target.closest('#notif-pop, #user-pop')); }, true);
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#notif-pop, #user-pop')) return;
    if (downInPop) { downInPop = false; return; }
    closeAll();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = [notifPop, userPop].find(p => p && !p.classList.contains('hidden'));
    if (!open) return;
    closeAll(); (open === notifPop ? notifBtn : userBtn)?.focus();
  });

  document.querySelectorAll('[data-tweak-density]').forEach(b => b.onclick = () => {
    TWEAKS.density = b.dataset.tweakDensity; if (window.render) window.render(); applyTweaks(); persistTweaks();
  });
  document.querySelectorAll('[data-tweak-accent]').forEach(b => b.onclick = () => {
    TWEAKS.accent = b.dataset.tweakAccent; if (window.render) window.render(); applyTweaks(); persistTweaks();
  });
  document.querySelectorAll('[data-tweak-toggle]').forEach(b => b.onclick = () => {
    const k = b.dataset.tweakToggle;
    TWEAKS[k] = !TWEAKS[k]; if (window.render) window.render(); applyTweaks(); persistTweaks();
  });

  applyTweaks();
}

function persistTweaks() {
  try { localStorage.setItem('rw_sidebar', TWEAKS.sidebarExpanded ? 'true' : 'false'); } catch {}
  try { window.parent.postMessage({ type:'__edit_mode_set_keys', edits: TWEAKS }, '*'); } catch {}
}

window.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === '__activate_edit_mode')   { editMode = true;  if (window.render) window.render(); }
  if (d.type === '__deactivate_edit_mode') { editMode = false; if (window.render) window.render(); }
});
try { window.parent.postMessage({ type:'__edit_mode_available' }, '*'); } catch {}

/* helpers */
function sparkline(series, { w=120, h=28, color='currentColor', fill=true } = {}) {
  const min = Math.min(...series), max = Math.max(...series);
  const span = max - min || 1;
  const step = w / (series.length - 1);
  const pts = series.map((v,i) => [i*step, h - ((v-min)/span) * (h-4) - 2]);
  const line = pts.map((p,i) => (i===0?'M':'L') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L ${w} ${h} L 0 ${h} Z`;
  return `<svg viewBox="0 0 ${w} ${h}" class="overflow-visible" preserveAspectRatio="none" width="${w}" height="${h}">
    ${fill?`<path d="${area}" fill="${color}" opacity=".08"/>`:''}
    <path d="${line}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
window.sharedChrome = { Sidebar, Topbar, TweaksPanel, wireChrome, applyTweaks, setTheme, getTheme, I, sparkline, toneClasses, NAV };

/* ---------------------------------------------------------------------------
   Skytek DS v4.4.0, Scrolling & overflow: applied to every scroll area at runtime.
   - one-axis scroll areas get .ds-scroll-y / .ds-scroll-x (contained overscroll,
     stable gutter, focus ring); two-axis areas keep their overflow and get
     containment + the focus ring via [data-ds-scroll]
   - areas with nothing focusable inside become keyboard-reachable (WCAG 2.1.1):
     tabindex="0", role="region", aria-label from the nearest heading
   - while a modal or full drawer is open, the page's scroll areas get
     .ds-scroll-lock (no background scrolling, no layout shift)
   --------------------------------------------------------------------------- */
(function dsScrollRegions() {
  if (window.__dsScrollRegions) return; window.__dsScrollRegions = true;
  const SKIP = '.leaflet-container, select, textarea, input, [contenteditable="true"], svg, canvas';
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
  const OVERLAY = '.rw-modal-overlay, .rb-overlay, .modal-bg, [role="dialog"][aria-modal="true"], .drawer-overlay.open, .drawer-overlay.is-open';
  const style = document.createElement('style');
  style.textContent = '[data-ds-scroll]{overscroll-behavior:contain}[data-ds-scroll]:focus-visible{outline:none;box-shadow:0 0 0 2px #FFFFFF,0 0 0 4px #1485C5}';
  document.head.appendChild(style);
  const scrolls = v => v === 'auto' || v === 'scroll';
  const HEAD = 'h1,h2,h3,h4,h5,[class*="title"],[class*="heading"],[class*="card-hd"],[class*="card-head"],[class*="panel-head"],[class*="section-label"],legend,caption,th';
  const clean = t => (t || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  function labelFor(el) {
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return null;
    const first = el.querySelector('caption, thead th, h1, h2, h3, h4');
    let text = '';
    for (let n = el, depth = 0; n && n !== document.body && depth < 6 && !text; n = n.parentElement, depth++) {
      if (n !== el && n.getAttribute && n.getAttribute('aria-label')) { text = clean(n.getAttribute('aria-label')); break; }
      for (let sib = n.previousElementSibling, k = 0; sib && k < 3 && !text; sib = sib.previousElementSibling, k++) {
        const h = sib.matches(HEAD) ? sib : sib.querySelector(HEAD);
        if (h && clean(h.textContent)) { text = clean(h.textContent); break; }
        for (const c of [sib, ...sib.querySelectorAll('*')]) {          /* card headers: first short bold text */
          const own = [...c.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join(' ').trim();
          if (own.length >= 2 && own.length <= 60 && /[A-Za-z]*[a-z][A-Za-z]{2,}/.test(own) && parseInt(getComputedStyle(c).fontWeight, 10) >= 600) { text = clean(own); break; }
        }
      }
    }
    if (!text && first && clean(first.textContent)) text = clean(first.textContent) + ' list';
    text = text || 'Scrollable content';
    const taken = new Set([...document.querySelectorAll('[role="region"][aria-label], section[aria-label], aside[aria-label], nav[aria-label], [role="navigation"][aria-label], [role="complementary"][aria-label], main[aria-label]')]
      .filter(x => x !== el).map(x => x.getAttribute('aria-label')));
    let out = text, k = 1;
    if (taken.has(out)) out = text + ' panel';
    while (taken.has(out)) { k++; out = text + ' ' + k; }
    return out;
  }
  function enhance() {
    const els = document.body ? document.body.querySelectorAll('*') : [];
    for (const el of els) {
      if (el.matches(SKIP) || el.closest('.leaflet-container')) continue;
      const cs = getComputedStyle(el);
      const sy = scrolls(cs.overflowY) && el.scrollHeight > el.clientHeight + 1;
      const sx = scrolls(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
      if (!sy && !sx) continue;
      if (!el.hasAttribute('data-ds-scroll')) {
        el.setAttribute('data-ds-scroll', sy && sx ? 'xy' : sy ? 'y' : 'x');
        if (sy && !sx) el.classList.add('ds-scroll-y');
        else if (sx && !sy) el.classList.add('ds-scroll-x');
      }
      if (!el.querySelector(FOCUSABLE) && !el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        if (!el.getAttribute('role')) el.setAttribute('role', 'region');
        const lab = labelFor(el); if (lab) el.setAttribute('aria-label', lab);
      }
    }
  }
  let locked = [];
  function lockState() {
    const open = [...document.querySelectorAll(OVERLAY)].some(o => { const r = o.getBoundingClientRect(); const c = getComputedStyle(o); return r.width > 0 && r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; });
    if (open && !locked.length) {
      const roots = [document.documentElement, ...[...document.querySelectorAll('[data-ds-scroll]')].filter(e => !e.closest(OVERLAY) && e.clientHeight > window.innerHeight * 0.5)];
      roots.forEach(e => e.classList.add('ds-scroll-lock')); locked = roots;
    } else if (!open && locked.length) {
      locked.forEach(e => e.classList.remove('ds-scroll-lock')); locked = [];
    }
  }
  let t = 0, last = 0;
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1));
  const run = () => { last = Date.now(); enhance(); lockState(); };
  const schedule = () => { clearTimeout(t); t = setTimeout(() => idle(run), Math.max(120, 400 - (Date.now() - last))); };
  const relevant = recs => recs.some(r => { const n = r.target.nodeType === 1 ? r.target : r.target.parentElement; return n && !n.closest('.leaflet-container, svg, canvas'); });
  const start = () => {
    schedule();
    new MutationObserver(recs => { if (relevant(recs)) schedule(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    [1000, 2500, 5000, 10000].forEach(ms => setTimeout(schedule, ms));   /* areas that become scrollable after images / layout settle */
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ---------------------------------------------------------------------------
   Accessibility pass (Section 508 / WCAG 2.0 A-AA), runtime, no visual change:
   map markers, tabs, form-field labels, flag alt text, icon-button names,
   skip link, attribution links, unique pagination labels.
   --------------------------------------------------------------------------- */
(function dsA11y() {
  if (window.__dsA11y) return; window.__dsA11y = true;
  const css = document.createElement('style');
  css.textContent = '.ds-skip-link{position:fixed;left:8px;top:-48px;z-index:10000;padding:8px 16px;border-radius:8px;background:#1a92d1;color:#fff;font:600 14px/20px Inter,system-ui,sans-serif;text-decoration:none;transition:top .12s}' +
    '.ds-skip-link:focus{top:8px;outline:none;box-shadow:0 0 0 2px #FFFFFF,0 0 0 4px #1485C5}' +
    '.leaflet-control-attribution a{text-decoration:underline}';
  document.head.appendChild(css);
  const clean = t => (t || '').replace(/\s+/g, ' ').trim();
  const strip = h => { const d = document.createElement('div'); d.innerHTML = typeof h === 'string' ? h : (h && h.outerHTML) || ''; return clean(d.textContent).slice(0, 80); };
  const hasName = el => !!(clean(el.getAttribute('aria-label')) || el.getAttribute('aria-labelledby') || clean(el.getAttribute('title')));

  /* Leaflet: name markers from their title, tooltip or popup (patched as soon as Leaflet loads) */
  function patchLeaflet() {
    const L = window.L; if (!L || !L.Marker || L.Marker.prototype.__dsNamed) return !!(L && L.Marker);
    const P = L.Marker.prototype; P.__dsNamed = true;
    const name = m => clean(m.options.title || m.options.alt) || (m.getTooltip && m.getTooltip() && strip(m.getTooltip().getContent())) || (m.getPopup && m.getPopup() && strip(m.getPopup().getContent()).split(/(?<=[a-z])(?=[A-Z])/)[0]) || '';
    const apply = m => { const el = m._icon; if (!el) return; const n = name(m); if (n && (!el.getAttribute('aria-label') || el.dataset.dsAuto)) { el.setAttribute('aria-label', n); el.dataset.dsAuto = '1'; } };
    const wrap = (k) => { const o = P[k]; if (!o) return; P[k] = function () { const r = o.apply(this, arguments); try { apply(this); } catch (e) {} return r; }; };
    ['_initIcon', 'bindTooltip', 'bindPopup', 'setTooltipContent', 'setPopupContent'].forEach(wrap);
    return true;
  }
  let tries = 0; const poll = setInterval(() => { if (patchLeaflet() || ++tries > 200) clearInterval(poll); }, 25);

  const ICONS = [ [/M16 2v4|M8 2v4|M3 10h18/, 'Choose date'], [/M21 15v4.*7 10 12 15 17 10|7 10 12 15 17 10/, 'Download'], [/17 8 12 3 7 8/, 'Upload'],
    [/M18 6 6 18|M18 6L6 18|M6 6l12 12/, 'Close'], [/m15 18-6-6 6-6|15 18 9 12 15 6/, 'Previous'], [/m9 18 6-6-6-6|9 18 15 12 9 6/, 'Next'],
    [/m21 21-4\.3|21 21-4\.35|M21 21l-4\.35/, 'Search'], [/M12 5v14.*M5 12h14|M5 12h14.*M12 5v14/, 'Add'], [/22 3 2 3 10 12\.46/, 'Filter'],
    [/M3 6h18/, 'Delete'], [/M23 4v6|M21 12a9 9 0 0 0-9-9|M3 12a9 9 0 0 1 9-9/, 'Refresh'], [/M12 16v-4|M12 8h\.01/, 'Information'],
    [/M12\.22 2h-\.44|M19\.4 15/, 'Settings'], [/12 2 2 7 12 12 22 7 12 2|m12\.83 2\.18/, 'Map layers'], [/M8 3H5a2 2 0 0 0-2 2v3|M15 3h6v6|M14\.73 2\.038/, 'Full screen'], [/M1 12s4-8 11-8|M2\.062 12\.348/, 'View'], [/M17 3a2\.85|M11 4H4a2 2 0 0 0-2 2v14|m18 2 4 4|M12 20h9/, 'Edit'] ];
  const KEYS = [[/(^|[-_])fs($|[-_])|fullscreen|expand/i, 'Full screen'], [/prev/i, 'Previous page'], [/next/i, 'Next page'], [/close|dismiss/i, 'Close'], [/more|kebab|dots/i, 'More options'],
    [/download|export/i, 'Download'], [/search/i, 'Search'], [/filter/i, 'Filters'], [/zoom-?in/i, 'Zoom in'], [/zoom-?out/i, 'Zoom out'], [/settings|gear/i, 'Settings'], [/refresh|reload/i, 'Refresh'], [/date|cal/i, 'Choose date']];
  function iconName(el) {
    const ref = (el.id || '') + ' ' + (el.className && el.className.baseVal !== undefined ? '' : el.className || '');
    for (const [re, n] of KEYS) if (re.test(ref)) return n;
    const svg = [...el.querySelectorAll('svg *')].map(x => (x.getAttribute('d') || '') + ' ' + (x.getAttribute('points') || '')).join(' ');
    for (const [re, n] of ICONS) if (re.test(svg)) return n;
    const lu = el.querySelector('[data-lucide],[class*="lucide-"],i[class*="icon-"]');
    if (lu) { const k = lu.getAttribute('data-lucide') || (String(lu.className).match(/lucide-([\w-]+)|icon-([\w-]+)/) || [])[1]; if (k) return k.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()); }
    return '';
  }
  function fieldLabel(el) {
    if (el.id === 'per-page' || /per-?page/i.test(el.className)) return 'Rows per page';
    const tr = el.closest('tr');
    if (el.type === 'checkbox' && tr) { const c = [...tr.cells].map(td => clean(td.innerText)).find(t => t); return c ? 'Select ' + c.slice(0, 40) : (tr.parentElement && tr.parentElement.tagName === 'THEAD' ? 'Select all rows' : 'Select row'); }
    for (let n = el, d = 0; n && d < 4; n = n.parentElement, d++) {
      for (let s = n.previousElementSibling, k = 0; s && k < 2; s = s.previousElementSibling, k++) {
        const t = clean(s.innerText); if (t && t.length <= 40 && !s.querySelector('input,select,textarea,button')) return t.replace(/[:*]\s*$/, '');
      }
      if (n !== el && n.matches && n.matches('label,[class*="label"],[class*="field"]')) { const t = clean([...n.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join(' ')); if (t && t.length <= 40) return t.replace(/[:*]\s*$/, ''); }
    }
    if (el.readOnly && /\d{4}/.test(el.value || '')) { const all = [...document.querySelectorAll('input[readonly]')].filter(i => /\d{4}/.test(i.value || '')); return all.length === 2 ? (all[0] === el ? 'Start date' : 'End date') : 'Date'; }
    if (el.tagName === 'SELECT') return 'Filter: ' + clean(el.options[0] && el.options[0].text).slice(0, 30);
    return el.type === 'checkbox' ? 'Select' : 'Value';
  }
  const named = el => hasName(el) || (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) || el.closest('label') || (el.placeholder && clean(el.placeholder));
  function fix() {
    if (!document.body) return;
    patchLeaflet();
    /* markers created before the patch, or with no tooltip / popup */
    document.querySelectorAll('.leaflet-marker-icon[tabindex], .leaflet-marker-icon[role="button"]').forEach(el => {
      if (hasName(el)) return; const img = el.querySelector('img[alt]'); el.setAttribute('aria-label', clean(el.innerText) || (img && img.alt) || 'Map marker'); el.dataset.dsAuto = '1';
    });
    /* tabs */
    document.querySelectorAll('button[aria-selected]:not([role]), [aria-selected]:not([role]):not(option)').forEach(el => {
      el.setAttribute('role', 'tab'); const p = el.parentElement; if (p && !p.getAttribute('role')) p.setAttribute('role', 'tablist');
    });
    /* form fields */
    document.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]), select, textarea').forEach(el => {
      if (!named(el)) el.setAttribute('aria-label', fieldLabel(el));
    });
    /* flags */
    let dn = null; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
    document.querySelectorAll('img[src*="flags/"]:not([alt])').forEach(img => {
      const code = (img.getAttribute('src').match(/flags\/([a-z]{2})\./i) || [])[1]; const name = code && dn ? dn.of(code.toUpperCase()) : '';
      const near = clean(img.parentElement && img.parentElement.innerText).toLowerCase();
      img.setAttribute('alt', name && !near.includes(name.toLowerCase()) ? name : '');
    });
    /* icon-only buttons */
    document.querySelectorAll('button, [role="button"]:not(.leaflet-marker-icon)').forEach(el => {
      if (hasName(el) || clean(el.innerText) || el.querySelector('img[alt]:not([alt=""])')) return;
      let n = iconName(el);
      if (n && /^(View|Edit|Delete|Download)$/.test(n)) {               /* row actions: say which row */
        const row = el.closest('tr, li, [class*="row"], .grid, [class*="item"]');
        const first = row && clean((row.innerText || '').split('\n').find(l => clean(l)));
        if (first) n += ' ' + first.slice(0, 40);
      }
      if (n) el.setAttribute('aria-label', n);
    });
    /* aria-label on an element without a role */
    document.querySelectorAll('span[aria-label]:not([role]), div[aria-label]:not([role]):not([data-ds-scroll])').forEach(el => { if (!el.querySelector('a,button,input,select')) el.setAttribute('role', 'img'); });
    /* role="menu" without menu items is a filter panel: make it a labelled group */
    document.querySelectorAll('[role="menu"]').forEach(m => {
      if (m.querySelector('[role^="menuitem"]')) return;
      m.setAttribute('role', 'group');
      if (!hasName(m)) { const h = [...m.querySelectorAll('*')].find(x => clean([...x.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join('')) && parseInt(getComputedStyle(x).fontWeight, 10) >= 600); if (h) m.setAttribute('aria-label', clean(h.textContent).slice(0, 40)); }
    });
    /* duplicate pagination labels */
    const navs = [...document.querySelectorAll('nav[aria-label="Pagination"]')];
    if (navs.length > 1) navs.forEach((n, i) => n.setAttribute('aria-label', 'Pagination ' + (i + 1)));
    /* skip link to the main content */
    if (!document.querySelector('.ds-skip-link')) {
      const main = document.querySelector('main, [role="main"]') || [...document.querySelectorAll('[data-ds-scroll]')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
      if (main) {
        if (!main.id) main.id = 'main-content';
        if (!main.matches('main,[role="main"]') && !main.getAttribute('role')) main.setAttribute('role', 'main');
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        const a = document.createElement('a'); a.className = 'ds-skip-link'; a.href = '#' + main.id; a.textContent = 'Skip to main content';
        document.body.insertBefore(a, document.body.firstChild);
      }
    }
  }
  let t = 0, last = 0; const idle = window.requestIdleCallback || (fn => setTimeout(fn, 1));
  const schedule = () => { clearTimeout(t); t = setTimeout(() => idle(() => { last = Date.now(); fix(); }), Math.max(150, 400 - (Date.now() - last))); };
  const start = () => {
    schedule();
    new MutationObserver(recs => { if (recs.some(r => { const n = r.target.nodeType === 1 ? r.target : r.target.parentElement; return n && !n.closest('svg, canvas'); })) schedule(); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('load', schedule); [1000, 2500, 5000].forEach(ms => setTimeout(schedule, ms));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ---------------------------------------------------------------------------
   Tooltips (Skytek DS · Tooltip): any element with data-tip="…".
   Hover or keyboard focus shows it after 400 ms; it hides 100 ms after leaving.
   Escape dismisses; pointer can move onto the tooltip (WCAG 1.4.13).
   Screen readers get the same text as a description (aria-describedby).
   --------------------------------------------------------------------------- */
(function dsTooltips() {
  if (window.__dsTooltips) return; window.__dsTooltips = true;
  const css = document.createElement('style');
  css.textContent = '.ds-tip{position:fixed;z-index:1300;max-width:240px;padding:6px 8px;border-radius:4px;background:#111827;color:#fff;font:500 12px/16px Inter,system-ui,sans-serif;box-shadow:0 6px 12px -2px rgba(15,23,42,.12),0 3px 6px -3px rgba(15,23,42,.10);pointer-events:auto;opacity:0;transition:opacity 140ms cubic-bezier(.16,1,.3,1)}' +
    '.ds-tip.is-on{opacity:1}.ds-tip-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '[data-tip][tabindex]:focus-visible{outline:none;border-radius:4px;box-shadow:0 0 0 2px #fff,0 0 0 4px #1485c5}';
  document.head.appendChild(css);
  let tip = null, target = null, tIn = 0, tOut = 0;
  const descIds = new Map(); let srBox = null;
  const describe = el => {                              /* screen-reader description, shared per text */
    const text = el.getAttribute('data-tip'); if (!text || el.dataset.tipDesc) return;
    if (!srBox) { srBox = document.createElement('div'); srBox.className = 'ds-tip-sr'; srBox.setAttribute('aria-hidden', 'false'); document.body.appendChild(srBox); }
    let id = descIds.get(text);
    if (!id) { id = 'ds-tip-' + descIds.size; const d = document.createElement('span'); d.id = id; d.textContent = text; srBox.appendChild(d); descIds.set(text, id); }
    const cur = (el.getAttribute('aria-describedby') || '').split(' ').filter(Boolean);
    if (!cur.includes(id)) el.setAttribute('aria-describedby', cur.concat(id).join(' '));
    el.dataset.tipDesc = '1';
  };
  const place = () => {
    if (!tip || !target) return;
    const r = target.getBoundingClientRect(), t = tip.getBoundingClientRect(), gap = 8;
    let top = r.top - t.height - gap; if (top < 4) top = r.bottom + gap;
    let left = r.left + r.width / 2 - t.width / 2; left = Math.max(4, Math.min(left, innerWidth - t.width - 4));
    tip.style.top = top + 'px'; tip.style.left = left + 'px';
  };
  const show = el => {
    const text = el.getAttribute('data-tip'); if (!text) return;
    clearTimeout(tOut); target = el;
    if (!tip) { tip = document.createElement('div'); tip.className = 'ds-tip'; tip.setAttribute('role', 'tooltip'); tip.addEventListener('mouseenter', () => clearTimeout(tOut)); tip.addEventListener('mouseleave', () => hide(100)); document.body.appendChild(tip); }
    tip.textContent = text; tip.classList.remove('is-on'); place(); requestAnimationFrame(() => { place(); tip.classList.add('is-on'); });
  };
  const hide = (delay = 0) => { clearTimeout(tIn); clearTimeout(tOut); tOut = setTimeout(() => { if (tip) tip.classList.remove('is-on'); target = null; }, delay); };
  const enter = e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) return; describe(el); clearTimeout(tIn); clearTimeout(tOut); tIn = setTimeout(() => show(el), e.type === 'focusin' ? 0 : 400); };
  const leave = e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) return; if (e.relatedTarget && tip && tip.contains(e.relatedTarget)) return; hide(100); };
  document.addEventListener('mouseover', enter); document.addEventListener('mouseout', leave);
  document.addEventListener('focusin', enter); document.addEventListener('focusout', leave);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && tip && tip.classList.contains('is-on')) hide(0); });
  window.addEventListener('scroll', () => hide(0), true); window.addEventListener('resize', () => hide(0));
  const prep = () => document.querySelectorAll('[data-tip]:not([data-tip-desc])').forEach(describe);
  new MutationObserver(() => { clearTimeout(prep.t); prep.t = setTimeout(prep, 150); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prep); else prep();
})();
