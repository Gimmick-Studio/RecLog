/* Collegamento diretto fra telefono e PC (WebRTC): il log passa da un dispositivo all'altro, senza copie online.
   Nel Realtime Database transita solo la richiesta di collegamento, cifrata, che viene cancellata appena collegati. */
const Sync = (() => {
  const DB = 'https://sito-copioni-default-rtdb.europe-west1.firebasedatabase.app';
  const ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }]; // serve solo a trovarsi, i dati non ci passano
  const ALPH = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let st = store.get('reclogSync', {});   // { code, role: 'host' | 'guest' }
  if (!st.role) st = {};
  let pc = null, dc = null, req = null, inbox = '', busy = false, timer = 0, sending = 0, failed = false;
  const te = new TextEncoder();
  const norm = (c) => String(c || '').toUpperCase().replace(/[^23456789A-HJ-NP-Z]/g, '');
  const format = (c) => c.match(/.{1,5}/g).join('-');
  const keyOf = (id) => String(id);
  const b64 = (u) => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
  const unb64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  const nonce = () => b64(crypto.getRandomValues(new Uint8Array(12)));
  const spaces = new Map();
  async function space(code) {
    if (!spaces.has(code)) {
      const h = await crypto.subtle.digest('SHA-256', te.encode('reclog-diretto:' + code));
      const base = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode('reclog-chiave-v1'), iterations: 150000, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      spaces.set(code, { url: `${DB}/spaces/${[...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')}`, key });
    }
    return spaces.get(code);
  }
  async function seal(key, text) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(text)));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return b64(out);
  }
  async function unseal(key, data) {
    const u = unb64(data);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)));
  }
  async function http(url, opt) {
    const r = await fetch(url, { cache: 'no-store', ...opt });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? T('accesso negato dal database') : T('errore del server ({n})', r.status));
    return r.json();
  }
  const state = (text) => { $('#syncstate').textContent = text; };
  const open = () => dc?.readyState === 'open';
  const title = () => { $('#synctitle').textContent = T(!st.code ? 'Collega telefono e PC' : open() ? 'Telefono e PC: collegati ✓' : 'Telefono e PC: in attesa'); };

  function drop() {
    const old = pc; pc = dc = req = null; inbox = '';
    if (old) { old.onconnectionstatechange = null; old.close(); }
    title();
  }
  function waiting() {
    state(failed ? T('Collegamento diretto non riuscito. Usa Esporta e Importa CSV o JSON.') : T('In attesa dell’altro dispositivo: apri RecLog anche lì.'));
  }
  function wire(channel) {
    dc = channel;
    dc.onopen = () => {
      failed = false; title(); send();
      space(st.code).then((sp) => fetch(`${sp.url}.json`, { method: 'DELETE' })).catch(() => {});
    };
    dc.onclose = () => { if (dc === channel) { drop(); waiting(); tick(); } };
    dc.onmessage = ({ data }) => {
      if (data !== '\u0000') { inbox += data; return; }
      const text = inbox; inbox = '';
      try { merge(JSON.parse(text)); state(`${T('Sincronizzato alle {n}', new Date().toLocaleTimeString(LOCALE))} · ${T('voci: {n}', log.length)}`); }
      catch (e) { state(T('Sincronizzazione non riuscita: {n}.', e.message || T('dati non leggibili'))); }
    };
  }
  // Il log intero, a pezzi: un messaggio troppo grande chiuderebbe il canale.
  function send() {
    if (!open()) return;
    const text = JSON.stringify({ entries: log, del: store.get('reclogDel', {}) });
    for (let i = 0; i < text.length; i += 12000) dc.send(text.slice(i, i + 12000));
    dc.send('\u0000');
  }
  // Vince la modifica più recente; le voci eliminate lasciano un segno, così spariscono ovunque.
  function merge(remote) {
    const now = new Map(log.map((e) => [keyOf(e.id), e]));
    const del = store.get('reclogDel', {});
    let changed = false;
    for (const [k, u] of Object.entries(remote.del || {})) {
      const local = now.get(k), at = local ? local.updated || 0 : del[k];
      if (at !== undefined && at >= u) continue;
      del[k] = u; changed = now.delete(k) || changed;
    }
    for (const e of remote.entries || []) {
      if (!e || typeof e.title !== 'string' || typeof e.when !== 'string' || !Array.isArray(e.tags)) continue;
      const k = keyOf(e.id), local = now.get(k), at = local ? local.updated || 0 : del[k];
      if (at !== undefined && at >= (e.updated || 0)) continue;
      now.set(k, e); delete del[k]; changed = true;
    }
    store.set('reclogDel', del);
    if (!changed) return;
    log = [...now.values()].sort((a, b) => b.when.localeCompare(a.when));
    if (!store.set('reclog', log)) throw new Error(T('memoria del dispositivo piena o bloccata'));
    render(); if (files.length) match();
  }

  function peer() {
    drop();
    const p = pc = new RTCPeerConnection({ iceServers: ICE });
    p.onconnectionstatechange = () => {
      if (pc !== p) return;
      if (p.connectionState === 'failed') { failed = true; drop(); waiting(); }
    };
    return p;
  }
  // Si aspetta di avere tutti gli indirizzi, così basta un solo scambio.
  const gathered = (p) => new Promise((ok) => {
    const done = () => { if (p.iceGatheringState === 'complete') ok(); };
    p.addEventListener('icegatheringstatechange', done); setTimeout(ok, 3000); done();
  });
  const put = async (sp, name, value) => http(`${sp.url}/${name}.json`, { method: 'PUT', body: JSON.stringify(value) });

  // Chi ha creato il codice aspetta le richieste e propone il collegamento.
  async function host(code, sp) {
    const ask = await http(`${sp.url}/req.json`);
    if (st.code !== code) return;
    if (ask && ask.n !== req?.n) {
      const p = peer(); req = { n: ask.n };
      wire(p.createDataChannel('log'));
      await p.setLocalDescription(await p.createOffer()); await gathered(p);
      if (pc !== p) return;
      await put(sp, 'offer', { n: ask.n, d: await seal(sp.key, p.localDescription.sdp) });
      req.since = Date.now();
    } else if (pc && req && !req.answered && !open()) {
      const a = await http(`${sp.url}/answer.json`);
      if (a?.n === req.n && st.code === code) {
        req.answered = Date.now();
        await pc.setRemoteDescription({ type: 'answer', sdp: await unseal(sp.key, a.d) });
      }
    }
  }
  // Chi ha inserito il codice chiede il collegamento e risponde.
  async function guest(code, sp) {
    if (open()) return;
    if (!req || Date.now() - req.since > 30000) {
      if (req?.answered) failed = true;
      drop(); req = { n: nonce(), since: Date.now() }; waiting();
      await put(sp, 'req', { n: req.n });
      return;
    }
    if (req.answered) return;
    const o = await http(`${sp.url}/offer.json`);
    if (o?.n !== req.n || st.code !== code) return;
    const mine = req, p = peer(); req = mine; req.answered = true;
    p.ondatachannel = ({ channel }) => wire(channel);
    await p.setRemoteDescription({ type: 'offer', sdp: await unseal(sp.key, o.d) });
    await p.setLocalDescription(await p.createAnswer()); await gathered(p);
    if (pc !== p) return;
    await put(sp, 'answer', { n: mine.n, d: await seal(sp.key, p.localDescription.sdp) });
  }
  async function tick() {
    if (!st.code || busy || document.hidden) return;
    if (!navigator.onLine) { if (!open()) state(T('Senza rete: sincronizzo appena torna.')); return; }
    busy = true;
    try {
      if (!window.RTCPeerConnection) { failed = true; waiting(); return; }
      const code = st.code;
      await (st.role === 'host' ? host : guest)(code, await space(code));
    } catch (e) {
      if (!open()) state(T('Sincronizzazione non riuscita: {n}.', e.name === 'TypeError' ? T('rete non raggiungibile') : e.message || T('dati non leggibili')));
    } finally { busy = false; }
  }
  // Ogni 2 secondi mentre si collega; da collegati basta controllare di rado che l'altro non abbia ricaricato.
  function loop() {
    clearTimeout(timer);
    timer = setTimeout(async () => { await tick(); loop(); }, open() ? 6000 : 2000);
  }
  function schedule() { clearTimeout(sending); sending = setTimeout(send, 300); }

  function panel() {
    const on = !!st.code;
    $('#syncoff').hidden = on; $('#syncon').hidden = !on;
    title();
    if (!on) { state(''); return; }
    $('#code').textContent = format(st.code);
    const q = qrcode(0, 'M'); q.addData(link()); q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  }
  const link = () => `${location.origin}${location.pathname}#s=${st.code}`;
  function connect(code, role) {
    drop(); failed = false;
    st = { code, role }; store.set('reclogSync', st); panel(); waiting(); tick(); loop();
  }
  function join(text) {
    const code = norm(String(text).split('#s=').pop());
    if (code.length !== 20) { alert(T('Il codice deve avere 20 caratteri.')); return; }
    if (code === st.code) return;
    if (confirm(T('Collegare questo dispositivo al codice {n}? Le voci di questo log verranno unite a quelle del codice. Continua solo se il codice è tuo.', format(code)))) connect(code, 'guest');
  }
  $('#newcode').onclick = () => connect([...crypto.getRandomValues(new Uint8Array(20))].map((x) => ALPH[x % 32]).join(''), 'host');
  $('#join').onclick = () => join($('#joincode').value);
  $('#joincode').addEventListener('keydown', (e) => { if (e.key === 'Enter') join($('#joincode').value); });
  $('#copylink').onclick = async () => {
    try { await navigator.clipboard.writeText(link()); state(T('Link copiato.')); }
    catch { prompt(T('Copia il link:'), link()); }
  };
  $('#syncnow').onclick = () => { failed = false; if (open()) send(); else { drop(); waiting(); tick(); } };
  $('#unlink').onclick = () => {
    if (!confirm(T('Scollegare questo dispositivo? Il log resta qui.'))) return;
    st = {}; store.set('reclogSync', st); store.set('reclogDel', {}); drop(); panel();
  };
  function fromLink() {
    if (!location.hash.startsWith('#s=')) return;
    const hash = location.hash;
    history.replaceState(null, '', location.pathname);
    show('log'); join(hash);
  }
  window.addEventListener('hashchange', fromLink);
  window.addEventListener('online', tick);
  window.addEventListener('pagehide', drop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  panel(); fromLink(); if (st.code) waiting(); tick(); loop();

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
