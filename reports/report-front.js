/* Shared report front matter — cover, contents, executive summary builders */
(function () {
  const ic = (d, s) => `<svg width="${s || 15}" height="${s || 15}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICO = {
    shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    list:'<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    gauge:'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    trend:'<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
    layers:'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="M2 12.5a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 .59-.92"/><path d="M2 17.5a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9a1 1 0 0 0 .59-.92"/>',
  };
  const TONE = { red:'#b91c1c', amber:'#b45309', green:'#15803d', blue:'#1d4ed8', slate:'#6b7280' };

  /* ── Cover ───────────────────────────────────────────────── */
  function cover(o) {
    return `
    <article class="page cover-pg" data-screen-label="Cover">
      <img class="cv-bg" src="../images/anchorage-aerial-cover.jpg" alt="" />
      <div class="cv-scrim"></div>
      <div class="cv-layer">
        <div class="cv-band">
          <img class="cv-logo" src="../images/skytek-realworld-stacked-white.png" alt="Skytek Real World" />
          <span class="cv-class">${o.classLabel || 'Confidential'}</span>
        </div>
        <div class="cv-body">
          <div class="cv-eyebrow">${o.eyebrow}</div>
          <h1 class="cv-title">${o.title}</h1>
          <div class="cv-rule"></div>
          <p class="cv-sub">${o.sub}</p>
          <div class="cv-subject">
            <div class="k">${o.subject.k}</div>
            <div class="v">${o.subject.v}</div>
            ${o.subject.d ? `<div class="d">${o.subject.d}</div>` : ''}
          </div>
        </div>
        <div class="cv-foot">
          <div class="cv-meta">
            ${o.meta.map(([k, v]) => `<div><div class="k">${k}</div><div class="v num">${v}</div></div>`).join('')}
          </div>
          <div class="cv-idline">
            <span>Report <b class="num">${o.reportId}</b> &middot; prepared by <b>${o.owner}</b></span>
            <span>Generated <b class="num">${o.generatedOn}</b></span>
          </div>
        </div>
      </div>
    </article>`;
  }

  /* ── Contents ────────────────────────────────────────────── */
  function toc(o) {
    return `
    <article class="page" data-screen-label="Contents">
      ${o.head}
      <section class="sec">
        <h2 class="sec-title">${ic(ICO.list, 16)}Contents</h2>
        ${o.note ? `<p class="sec-note">${o.note}</p>` : ''}
        <ol class="toc">
          ${o.rows.map(r => `
            <li class="toc-row${r.front ? ' is-front' : ''}">
              <span class="toc-n">${r.front ? '&mdash;' : r.n}</span>
              <span class="toc-t"><a class="toc-link" href="#page-${r.page}">${r.title}</a>${r.sub ? `<span class="ts">${r.sub}</span>` : ''}</span>
              <a class="toc-p" href="#page-${r.page}"><span>page</span>${r.page}</a>
            </li>`).join('')}
        </ol>
      </section>
      ${o.foot}
    </article>`;
  }

  /* ── Executive summary ───────────────────────────────────── */
  function meterBlock(m) {
    if (!m) return '';
    return `
    <div class="meter">
      <div class="meter-track">${m.segments.map(s => `<i style="width:${s.pct}%;background:${s.color}"></i>`).join('')}</div>
      <div class="meter-pin"><i style="left:${m.pinPct}%"></i></div>
      <div class="meter-scale">${m.scale.map(s => {
        const at = typeof s === 'object' ? s.at : 0;
        const l = typeof s === 'object' ? s.l : s;
        const align = at <= 2 ? 'translateX(0)' : at >= 98 ? 'translateX(-100%)' : 'translateX(-50%)';
        return `<span style="left:${at}%;transform:${align}">${l}</span>`;
      }).join('')}</div>
    </div>`;
  }

  function exec(o) {
    const hero = `
      <div class="xs-hero">
        ${o.hero.map(t => `
          <div class="xst ${t.cls || ''}">
            <div class="k">${t.k}</div>
            <div class="v num">${t.v}</div>
            ${t.d ? `<div class="d">${t.d}</div>` : ''}
            ${t.meter ? meterBlock(t.meter) : ''}
          </div>`).join('')}
      </div>`;
    const barList = b => `
      <div>
        <div class="xs-sub">${b.title}</div>
        <div class="mini">
          ${b.rows.map(r => `
            <div class="mini-row">
              <span class="mini-n">${r.n}</span>
              <span class="mini-track"><span class="mini-fill" style="width:${r.pct}%${r.color ? ';background:' + r.color : ''}"></span></span>
              <span class="mini-v">${r.v}</span>
            </div>`).join('')}
        </div>
      </div>`;
    const split = (o.left || o.right) ? `
      <div class="xs-split">
        ${o.left ? barList(o.left) : ''}
        ${o.right ? barList(o.right) : ''}
      </div>` : '';
    const findings = o.findings ? `
      <section class="sec">
        <h2 class="sec-title">${ic(ICO.trend, 16)}${o.findings.title || 'Headline findings'}</h2>
        <div class="find">
          ${o.findings.rows.map(r => `
            <div class="find-row">
              <span class="find-dot" style="background:${TONE[r.tone] || TONE.slate}"></span>
              <div><div class="find-t">${r.t}</div>${r.d ? `<div class="find-d">${r.d}</div>` : ''}</div>
              <div class="find-m" style="color:${TONE[r.tone] || TONE.slate}">${r.m || ''}</div>
            </div>`).join('')}
        </div>
      </section>` : '';
    return `
    <article class="page" data-screen-label="Executive summary">
      ${o.head}
      <section class="sec">
        <h2 class="sec-title">${ic(ICO.gauge, 16)}${o.title || 'At a glance'}</h2>
        ${o.standfirst ? `<p class="sec-note">${o.standfirst}</p>` : ''}
        ${hero}
        ${split}
      </section>
      ${findings}
      ${o.foot}
    </article>`;
  }

  window.reportFront = { cover, toc, exec, ic, ICO, TONE, PageNav, wirePageNav, paginate };

  /* ── Floating page navigation (screen only) ──────────────── */
  function PageNav() {
    return `
    <div id="rp-pagenav" class="page-fnav no-print" role="navigation" aria-label="Page navigation" aria-hidden="true">
      <button class="fnav-btn" data-pnav="up" type="button" title="Previous page" aria-label="Previous page">${ic('<path d="m18 15-6-6-6 6"/>', 20)}</button>
      <span class="fnav-sep"></span>
      <span class="fnav-count num" data-pnav="count">1</span>
      <span class="fnav-sep"></span>
      <button class="fnav-btn fnav-list" data-pnav="toc" type="button" title="Back to contents" aria-label="Back to contents">${ic(ICO.list, 20)}</button>
      <span class="fnav-sep"></span>
      <button class="fnav-btn" data-pnav="down" type="button" title="Next page" aria-label="Next page">${ic('<path d="m6 9 6 6 6-6"/>', 20)}</button>
    </div>`;
  }

  /* ── A4 pagination ─────────────────────────────────────────
     Moves content that runs past the footer onto a "continued" page
     (whole sections first, then table rows), then renumbers footers,
     the contents list and the toolbar page count. Runs on the desktop
     A4 layout only; safe to call more than once. */
  function paginate() {
    const desk = document.querySelector('.desk');
    if (!desk) return;
    let pages = Array.from(desk.querySelectorAll(':scope > .page'));
    if (!pages.length || Math.round(pages[0].getBoundingClientRect().width) < 780) return;
    pages.forEach((p, i) => { if (!p.dataset.orig && !p.dataset.cont) p.dataset.orig = String(i + 1); });

    // Measure against the nominal A4 height (pages grow on screen, so the footer moves down with overflow)
    const limitOf = page => {
      const foot = page.querySelector(':scope > .page-foot');
      const pr = page.getBoundingClientRect();
      const a4 = parseFloat(getComputedStyle(page).minHeight) || 1123;
      const footSpace = foot ? pr.bottom - foot.getBoundingClientRect().top : 52;
      return a4 - footSpace - 8;
    };
    const bottomOf = (el, page) => el.getBoundingClientRect().bottom - page.getBoundingClientRect().top;
    const content = page => Array.from(page.children).filter(c => !c.classList.contains('page-head') && !c.classList.contains('page-foot'));
    const overflows = page => { const c = content(page); return c.length && bottomOf(c[c.length - 1], page) > limitOf(page); };
    const contTitle = el => { const t = el.querySelector('.sec-title'); if (t && !/continued/.test(t.textContent)) t.insertAdjacentHTML('beforeend', ' <span style="font-weight:500;color:#6b7280">(continued)</span>'); };

    const newPageAfter = page => {
      const np = document.createElement('article');
      np.className = page.className;
      np.dataset.cont = '1';
      const head = page.querySelector(':scope > .page-head');
      const foot = page.querySelector(':scope > .page-foot');
      if (head) np.appendChild(head.cloneNode(true));
      if (foot) np.appendChild(foot.cloneNode(true));
      page.after(np);
      return np;
    };
    const putFirst = (np, el) => { const head = np.querySelector(':scope > .page-head'); head ? head.after(el) : np.prepend(el); };

    const skip = new Set();
    for (let guard = 0; guard < 60; guard++) {
      pages = Array.from(desk.querySelectorAll(':scope > .page'));
      const page = pages.find(p => !skip.has(p) && overflows(p));
      if (!page) break;
      const items = content(page);
      if (!items.length || !items.every(c => c.tagName === 'SECTION')) { skip.add(page); continue; }   // only split section-built pages
      let np = page.nextElementSibling && page.nextElementSibling.dataset.cont === '1' && page.nextElementSibling.dataset.from === page.id ? page.nextElementSibling : null;
      if (!np) { np = newPageAfter(page); np.dataset.from = page.id || ''; }
      const last = items[items.length - 1];
      const rows = Array.from(last.querySelectorAll('table.rt > tbody > tr'));
      const lastTop = last.getBoundingClientRect().top - page.getBoundingClientRect().top;
      // a table that starts with room to spare splits by rows; otherwise the whole section moves
      const splitRows = rows.length >= 2 && (items.length === 1 || (rows.length >= 4 && lastTop < limitOf(page) - 240));
      if (!splitRows) {
        if (items.length > 1) { putFirst(np, last); continue; }
        if (!np.querySelector(':scope > section')) np.remove();
        skip.add(page); continue;
      }
      const tbl = rows[0].closest('table');
      let copy = np.querySelector(':scope > section[data-cont-of]');
      if (!copy) {
        copy = document.createElement('section');
        copy.className = last.className; copy.dataset.contOf = '1';
        const title = last.querySelector('.sec-title');
        if (title) copy.appendChild(title.cloneNode(true));
        const wrap = tbl.parentElement.classList.contains('table-scroll') ? tbl.parentElement.cloneNode(false) : null;
        const t2 = tbl.cloneNode(false);
        const thead = tbl.querySelector('thead'); if (thead) t2.appendChild(thead.cloneNode(true));
        t2.appendChild(document.createElement('tbody'));
        if (wrap) { wrap.appendChild(t2); copy.appendChild(wrap); } else copy.appendChild(t2);
        putFirst(np, copy); contTitle(copy);
      }
      copy.querySelector('tbody').prepend(rows[rows.length - 1]);
      // anything after the table in the section (a footnote, a bar list) follows the moved rows
      const holder = tbl.parentElement.classList.contains('table-scroll') ? tbl.parentElement : tbl;
      while (holder.nextElementSibling && holder.parentElement === last) copy.appendChild(holder.nextElementSibling);
    }

    // renumber
    pages = Array.from(desk.querySelectorAll(':scope > .page'));
    const total = pages.length, map = {}, group = {};
    let cur = null;
    pages.forEach((p, i) => {
      if (p.dataset.orig) { map[p.dataset.orig] = i + 1; cur = p.dataset.orig; group[cur] = [i + 1]; }
      else if (cur) group[cur].push(i + 1);           // continuation pages belong to the page before them
      p.id = 'page-' + (i + 1);
      p.setAttribute('data-screen-label', 'Page ' + (i + 1));
      const num = p.querySelector(':scope > .page-foot .num');
      if (num) num.textContent = 'Page ' + (i + 1) + ' of ' + total;
    });
    // Contents rows: when a split page held several entries, spread them over its pages in order
    const rowTarget = new Map(), seen = {};
    document.querySelectorAll('.page .toc-row').forEach(row => {
      const a = row.querySelector('a[href^="#page-"]'); if (!a) return;
      const orig = a.dataset.origPage || a.getAttribute('href').slice(6);
      const k = seen[orig] = (seen[orig] || 0) + 1;
      const g = group[orig]; if (!g || g.length < 2) return;
      // the k-th entry for a split page goes to the page where its k-th original section now starts
      const starts = [];
      g.forEach(n => pages[n - 1].querySelectorAll(':scope > section:not([data-cont-of])').forEach(() => starts.push(n)));
      if (starts.length) rowTarget.set(row, starts[Math.min(k - 1, starts.length - 1)]);
    });
    document.querySelectorAll('.page a[href^="#page-"]').forEach(a => {
      const orig = a.dataset.origPage || a.getAttribute('href').slice(6);
      a.dataset.origPage = orig;
      const row = a.closest('.toc-row');
      const n = (row && rowTarget.get(row)) || map[orig]; if (!n) return;
      a.setAttribute('href', '#page-' + n);
      if (a.classList.contains('toc-p')) a.innerHTML = '<span>page</span>' + n;
    });
    const sub = document.querySelector('.doc-toolbar .tb-sub');
    if (sub) sub.innerHTML = sub.innerHTML.replace(/\d+ pages \(A4\)/, total + ' pages (A4)');
  }

  function wirePageNav() {
    paginate();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paginate);
    const main = document.querySelector('main');
    const nav = document.getElementById('rp-pagenav');
    if (!main || !nav) return;
    let pages = Array.from(document.querySelectorAll('.desk .page'));
    if (!pages.length) return;
    const THRESHOLD = 140;
    const scrollToEl = el => {
      const tb = document.querySelector('.doc-toolbar');
      const offset = (tb ? tb.getBoundingClientRect().height : 0) + 6;
      const top = main.scrollTop + (el.getBoundingClientRect().top - main.getBoundingClientRect().top) - offset;
      main.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    };
    const refresh = () => { pages = Array.from(document.querySelectorAll('.desk .page')); };
    const currentIndex = () => {
      refresh();
      const mt = main.getBoundingClientRect().top;
      let idx = 0;
      pages.forEach((p, i) => { if (p.getBoundingClientRect().top - mt <= THRESHOLD) idx = i; });
      return idx;
    };
    const up = nav.querySelector('[data-pnav="up"]');
    const down = nav.querySelector('[data-pnav="down"]');
    const toc = nav.querySelector('[data-pnav="toc"]');
    const count = nav.querySelector('[data-pnav="count"]');
    up.onclick = () => scrollToEl(pages[Math.max(0, currentIndex() - 1)]);
    down.onclick = () => scrollToEl(pages[Math.min(pages.length - 1, currentIndex() + 1)]);
    toc.onclick = () => scrollToEl(pages[1] || pages[0]);
    const update = () => {
      refresh();
      const mt = main.getBoundingClientRect().top;
      const visible = (pages[0].getBoundingClientRect().bottom - mt) <= THRESHOLD;
      nav.classList.toggle('is-visible', visible);
      nav.setAttribute('aria-hidden', visible ? 'false' : 'true');
      const i = currentIndex();
      up.disabled = i <= 0;
      down.disabled = i >= pages.length - 1;
      if (count) count.textContent = (i + 1) + '/' + pages.length;
    };
    main.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
