/* Saved notification reports.
   Notifications.html saves each generated Excel report here and lists them in its Saved reports tab,
   where they can be downloaded again or deleted. Entries keep the report's settings (kind, from, to,
   alerts, scope, vessels, regions) plus the generated file (base64) when there is one.
   Prototype storage: the browser's localStorage (per user, per browser). The live system should keep
   these server-side against the user. Falls back to memory when storage is unavailable. */
(function () {
  const KEY = 'rw.notificationReports.v2', MAX = 25;
  let mem = [];
  function read() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return mem.slice(); }
  }
  function write(list) {
    mem = list.slice();
    for (let l = list.slice(); ; l.pop()) {           // drop the oldest until it fits
      try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch (e) { if (!l.length) return false; }
    }
  }
  function b64ToBlob(b64) {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  window.NotifReports = {
    /* newest first */
    list: () => read().sort((a, b) => String(b.created).localeCompare(String(a.created))),
    get: id => read().find(r => r.id === id) || null,
    add(r) {
      const entry = Object.assign({ id: 'nr-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }, r);
      write([entry].concat(read()).slice(0, MAX));
      return entry;
    },
    /* first visit only: add sample history (entries without a file are rebuilt from their settings) */
    seed(list) {
      try { if (localStorage.getItem(KEY + '.seeded')) return; localStorage.setItem(KEY + '.seeded', '1'); } catch (e) { if (mem.length) return; }
      const now = read();
      write(now.concat(list.map((r, i) => Object.assign({ id: 'nr-sample-' + i }, r))).slice(0, MAX));
    },
    remove(id) { write(read().filter(r => r.id !== id)); },
    download(id) {
      const r = this.get(id); if (!r || !r.data) return false;
      const url = URL.createObjectURL(b64ToBlob(r.data)), a = document.createElement('a');
      a.href = url; a.download = r.file; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return true;
    },
  };
})();
