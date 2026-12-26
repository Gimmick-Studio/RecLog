/* Sincronizzazione fra dispositivi: log cifrato nel Realtime Database, senza account.
   Il codice apre lo spazio e cifra le voci; i file audio non vengono mai inviati. */
const Sync = (() => {
  const DB = 'https://reclog-34b97-default-rtdb.europe-west1.firebasedatabase.app';
  const ALPH = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const KEEP = 3 * 24 * 3600 * 1000; // online le modifiche restano 3 giorni, sui dispositivi per sempre
  let cleaned = 0;
  let st = store.get('reclogSync', {});   // { code, v, seen: { chiave: data } }
  if (st.code && st.db !== 2) st = { code: st.code, db: 2 };
  let busy = false, again = false, timer = 0;
  const te = new TextEncoder();
  const save = () => store.set('reclogSync', st);
  const norm = (c) => String(c || '').toUpperCase().replace(/[^23456789A-HJ-NP-Z]/g, '');
  const format = (c) => c.match(/.{1,5}/g).join('-');
  const keyOf = (id) => String(id).replace(/[.$#\[\]\/\x00-\x1f\x7f]/g, '_');
  const b64 = (u) => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const spaces = new Map();
  async function space(code) {
    if (!spaces.has(code)) {
      const h = await crypto.subtle.digest('SHA-256', te.encode('reclog-spazio:' + code));
      const base = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode('reclog-chiave-v1'), iterations: 150000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      spaces.set(code, { url: `${DB}/spaces/${[...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')}`, key });
    }
    return spaces.get(code);
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return b64(out);
  }
  async function open(key, data) {
    const u = unb64(data);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12))));
  }
  async function req(url, opt) {
    const r = await fetch(url, { cache: 'no-store', ...opt });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? T('accesso negato dal database') : T('errore del server ({n})', r.status));
    return r.json();
  }
  const state = (text) => { $('#syncstate').textContent = text; };

  // Vince la modifica più recente; le voci eliminate lasciano un segno, così spariscono ovunque.
  async function once(code) {
    const sp = await space(code);
    const v = await req(`${sp.url}/v.json`);
    const gone = store.get('reclogDel', {});
    const mine = new Map(log.map((e) => [keyOf(e.id), e]));
    const seen = st.seen || {};
    const dirty = [...mine].some(([k, e]) => seen[k] !== (e.updated || 0)) || Object.entries(gone).some(([k, u]) => seen[k] !== u);
    if (v === st.v && !dirty) return;
    const q = st.since ? `?orderBy=%22u%22&startAt=${st.since}` : '';
    const remote = (await req(`${sp.url}/e.json${q}`)) || {};
    const incoming = new Map();
    for (const [k, r] of Object.entries(remote)) if (!r.x) incoming.set(k, await open(sp.key, r.d));
    if (st.code !== code) return; // scollegato nel frattempo

    // Da qui al salvataggio niente attese: così non si perde una voce salvata durante il download.
    const now = new Map(log.map((e) => [keyOf(e.id), e]));
    const del = store.get('reclogDel', {});
    const known = { ...st.seen };
    let changed = false, since = st.since || 0;
    for (const [k, r] of Object.entries(remote)) {
      since = Math.max(since, r.u);
      const local = now.get(k), mineAt = local ? local.updated || 0 : del[k];
      if (mineAt !== undefined && mineAt >= r.m) { if (mineAt === r.m) known[k] = r.m; continue; }
      if (r.x) { del[k] = r.m; changed = now.delete(k) || changed; }
      else { now.set(k, { ...incoming.get(k), updated: r.m }); delete del[k]; changed = true; }
      known[k] = r.m;
    }
    if (changed) {
      log = [...now.values()].sort((a, b) => b.when.localeCompare(a.when));
      if (!store.set('reclog', log)) throw new Error(T('memoria del dispositivo piena o bloccata'));
      render(); if (files.length) match();
    }
    store.set('reclogDel', del);

    // Si carica solo ciò che è cambiato qui: quello scaduto online non viene rimandato.
    const patch = {}, u = { '.sv': 'timestamp' };
    for (const [k, e] of now) {
      const m = e.updated || 0;
      if (known[k] !== m) { patch['e/' + k] = { u, m, d: await seal(sp.key, e) }; known[k] = m; }
    }
    for (const [k, m] of Object.entries(del)) if (known[k] !== m) { patch['e/' + k] = { u, m, x: 1 }; known[k] = m; }
    let version = v;
    if (Object.keys(patch).length) {
      patch.v = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      await req(`${sp.url}.json`, { method: 'PATCH', body: JSON.stringify(patch) });
      version = null; // al prossimo giro si ricontrolla: l'altro può aver scritto nel frattempo
    }
    if (st.code !== code) return;
    st.v = version; st.since = since; st.seen = known; save();
  }
  // Non c'è un server: le voci scadute le cancella il sito quando viene aperto, dopo averle scaricate.
  async function clean(code) {
    if (Date.now() - cleaned < 3600000) return;
    const sp = await space(code);
    const old = (await req(`${sp.url}/e.json?orderBy=%22u%22&endAt=${Date.now() - KEEP}`)) || {};
    const patch = Object.fromEntries(Object.keys(old).map((k) => ['e/' + k, null]));
    if (Object.keys(old).length) await req(`${sp.url}.json`, { method: 'PATCH', body: JSON.stringify(patch) });
    cleaned = Date.now();
  }
  async function run() {
    if (!st.code) return;
    if (!navigator.onLine) { state(T('Senza rete: sincronizzo appena torna.')); return; }
    if (busy) { again = true; return; }
    busy = true;
    try {
      await once(st.code);
      if (st.code) await clean(st.code);
      if (st.code) state(`${T('Sincronizzato alle {n}', new Date().toLocaleTimeString(LOCALE))} · ${T('voci: {n}', log.length)}`);
    } catch (e) {
      state(T('Sincronizzazione non riuscita: {n}.', e.name === 'TypeError' ? T('rete non raggiungibile') : e.message || T('dati non leggibili')));
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(run, 500); }

  async function panel() {
    const on = !!st.code;
    $('#syncoff').hidden = on; $('#syncon').hidden = !on;
    $('#synctitle').textContent = T(on ? 'Telefono e PC: collegati ✓' : 'Collega telefono e PC');
    if (!on) { state(''); return; }
    $('#code').textContent = format(st.code);
    const q = qrcode(0, 'M'); q.addData(link()); q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  }
  const link = () => `${location.origin}${location.pathname}#s=${st.code}`;
  function connect(code) {
    st = { code, db: 2 }; save(); panel(); state(T('Collegamento…')); run();
  }
  function join(text) {
    const code = norm(String(text).split('#s=').pop());
    if (code.length !== 20) { alert(T('Il codice deve avere 20 caratteri.')); return; }
    if (code === st.code) return;
    if (confirm(T('Collegare questo dispositivo al codice {n}? Le voci di questo log verranno unite a quelle del codice. Continua solo se il codice è tuo.', format(code)))) connect(code);
  }
  $('#newcode').onclick = () => connect([...crypto.getRandomValues(new Uint8Array(20))].map((x) => ALPH[x % 32]).join(''));
  $('#join').onclick = () => join($('#joincode').value);
  $('#joincode').addEventListener('keydown', (e) => { if (e.key === 'Enter') join($('#joincode').value); });
  $('#copylink').onclick = async () => {
    try { await navigator.clipboard.writeText(link()); state(T('Link copiato.')); }
    catch { prompt(T('Copia il link:'), link()); }
  };
  $('#syncnow').onclick = () => { st.v = undefined; run(); };
  $('#unlink').onclick = () => {
    if (!confirm(T('Scollegare questo dispositivo? Il log resta qui.'))) return;
    st = {}; save(); store.set('reclogDel', {}); panel();
  };
  function fromLink() {
    if (!location.hash.startsWith('#s=')) return;
    const hash = location.hash;
    history.replaceState(null, '', location.pathname);
    show('log'); join(hash);
  }
  window.addEventListener('hashchange', fromLink);
  window.addEventListener('online', run);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  setInterval(() => { if (!document.hidden) run(); }, 15000);
  panel(); fromLink(); run();

  return {
    schedule,
    linked: () => !!st.code,
    // Segna una voce come eliminata (con una data successiva all'ultima modifica).
    removed(e) {
      if (!st.code) return;
      const del = store.get('reclogDel', {});
      del[keyOf(e.id)] = Math.max(Date.now(), (e.updated || 0) + 1);
      store.set('reclogDel', del); schedule();
    },
  };
})();
