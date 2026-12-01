/* ---------------------------------------------------------------------------
   Map chrome toggle (Skytek DS). In full screen, H hides / shows every overlay
   on a map (buttons, menus, Leaflet controls, legends, sliders); Esc leaves
   full screen once no menu or drawer is open. It also gives every attached
   map a correct full-screen card (whole viewport; map fills what is left);
   full screen once no menu or drawer is open. Hint, screen-reader
   announcements and focus handling included.

   const mc = MapChrome.attach({
     card,            // element that gets the full-screen class
     fsClass,         // full-screen class on card (default 'is-fullscreen')
     key,             // optional: remembers the hidden state across page re-renders
     stage,           // element whose children are the map + its overlays (may be card)
     mapEl,           // the Leaflet map element (kept visible)
     isOpen,          // () => true while a menu / drawer / picker is open
     closeOpen,       // () => close every menu / drawer / picker
     exitFullscreen,  // () => leave full screen
   });
   mc.onFullscreen(isFs)   // call from the page's full-screen toggle
   --------------------------------------------------------------------------- */
(function () {
  if (window.MapChrome) return;
  const css = document.createElement('style');
  css.textContent =
    '.mc-card.mc-fs{position:fixed !important;inset:0 !important;margin:0 !important;width:auto !important;height:100vh !important;min-height:0 !important;max-height:none !important;z-index:9999 !important;border-radius:0 !important;border:0 !important;display:flex !important;flex-direction:column !important}' +
    '.mc-card.mc-fs > .mc-stage{flex:1 1 auto !important;height:auto !important;min-height:0 !important;position:relative}' +
    '.mc-card.mc-fs > :not(.mc-stage){flex:0 0 auto}' +
    '.mc-hidden .mc-stage > :not(.mc-map):not(.mc-live),.mc-hidden.mc-stage > :not(.mc-map):not(.mc-live){display:none !important}' +
    '.mc-hidden .mc-map .leaflet-control-container{display:none}' +
    '.mc-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '.mc-hint{position:absolute;top:16px;left:50%;transform:translateX(-50%);z-index:450;padding:8px 14px;border-radius:8px;background:rgba(15,23,42,.82);color:#fff;font:500 13px/18px Inter,sans-serif;pointer-events:none;opacity:0;transition:opacity 200ms cubic-bezier(.16,1,.3,1);white-space:nowrap}' +
    '.mc-hint.is-on{opacity:1}' +
    ".mc-hint kbd{display:inline-block;min-width:20px;padding:0 6px;margin:0 2px;border:1px solid rgba(255,255,255,.45);border-radius:4px;font:600 12px/18px 'JetBrains Mono',ui-monospace,monospace;text-align:center}";
  document.head.appendChild(css);
  let cur = null;                 // latest attached map (pages may re-render)
  const remembered = {};          // key -> hidden, survives re-renders
  const isFs = o => o.card.classList.contains(o.fsClass || 'is-fullscreen');
  const set = (hidden) => {
    if (!cur) return; let o = cur;
    if (o.card.classList.contains('mc-hidden') === hidden) return;
    if (hidden) { try { o.closeOpen && o.closeOpen(); } catch (e) {} o = cur; o.hint.classList.remove('is-on'); }   // closing may re-render: use the newest map
    if (o.key) remembered[o.key] = hidden;
    const a = document.activeElement, lost = hidden && a && o.stage.contains(a) && !o.mapEl.contains(a);
    o.card.classList.toggle('mc-hidden', hidden);
    if (lost) { if (!o.mapEl.hasAttribute('tabindex')) o.mapEl.setAttribute('tabindex', '0'); o.mapEl.focus(); }
    o.live.textContent = hidden ? 'Map controls hidden. Press H to show them.' : 'Map controls shown.';
  };
  document.addEventListener('keydown', (e) => {
    if (!cur || !cur.card.isConnected || !isFs(cur)) return;
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
      e.preventDefault(); set(!cur.card.classList.contains('mc-hidden'));
    } else if (e.key === 'Escape') {
      let open = false; try { open = !!(cur.isOpen && cur.isOpen()); } catch (err) {}
      e.preventDefault();
      if (open) { try { cur.closeOpen && cur.closeOpen(); } catch (err) {} }   // first Esc closes menus / drawers / pickers
      else cur.exitFullscreen();                                                // next Esc leaves full screen
    }
  }, true);
  window.MapChrome = {
    attach(o) {
      o.stage.classList.add('mc-stage'); o.mapEl.classList.add('mc-map'); o.card.classList.add('mc-card');
      o.card.classList.toggle('mc-fs', isFs(o));                       // full-screen card geometry
      o.live = o.stage.querySelector(':scope > .mc-live') || Object.assign(document.createElement('span'), { className: 'mc-live' });
      o.live.setAttribute('aria-live', 'polite'); o.stage.appendChild(o.live);
      o.hint = o.stage.querySelector(':scope > .mc-hint') || Object.assign(document.createElement('div'), { className: 'mc-hint' });
      o.hint.setAttribute('aria-hidden', 'true'); o.hint.innerHTML = 'Press <kbd>H</kbd> to hide/show map controls'; o.stage.appendChild(o.hint);
      cur = o;
      if (o.key && remembered[o.key] && isFs(o)) o.card.classList.add('mc-hidden');   // re-rendered while hidden
      return {
        onFullscreen(fs) {
          o.card.classList.toggle('mc-fs', fs);
          if (!fs) { set(false); if (o.key) remembered[o.key] = false; }   // controls always return on leaving full screen
          clearTimeout(o.hint._t); o.hint.classList.toggle('is-on', fs);
          if (fs) o.hint._t = setTimeout(() => o.hint.classList.remove('is-on'), 4000);
        },
      };
    },
  };
})();
