// Tag dal titolo usando le categorie dell'Universal Category System (ucs.js), lo standard delle librerie di suoni.
const STOP = new Set('dell all nell sull dall il lo la le gli un uno una di da in con su per tra fra del dello della dei degli delle al allo alla ai agli alle dal dalla dai dalle nel nello nella nei negli nelle sul sulla sui sulle che non piu molto poco vicino sotto sopra dentro fuori mentre quando come take prova rumore rumori suono suoni audio registrazione grande piccolo forte piano'.split(' '));
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Radice grezza, per far coincidere singolare e plurale.
const stem = (w) => (w.length < 4 ? w : w.replace(/(c|g)h[ie]$/, '$1').replace(/[aeio]+$/, ''));
const wordsOf = (s) => (plain(s).match(/[a-z0-9]{2,}/g) || []).filter((w) => !STOP.has(w));
const phrases = (s) => s.split(/[,;，]/).map((p) => wordsOf(p).map(stem)).filter((p) => p.length);

let INDEX;
const index = () => (INDEX ||= UCS.map(([id, cat, sub, syn, , , synEn]) => ({
  id, cat, sub, subS: wordsOf(sub).map(stem), catS: wordsOf(cat).map(stem), syn: phrases(syn), en: phrases(synEn),
})));

// Parole comuni che l'elenco UCS non riporta o traduce male.
const ALIAS = {
  fabbr: ['METLImpt', 'metallo, ferro, incudine'], incudin: ['METLImpt', 'metallo, incudine'],
  gabbian: ['BIRDSea', ''], tren: ['TRNTrain', 'treno, binari'], campan: ['', 'campane'],
  motor: ['', 'motore'], traffic: ['', 'traffico'],
};
// Associazioni richieste in più rispetto allo standard.
const EXTRA = [[/^BIRD/, ['uccelli', 'animali']], [/^BIRDSea/, ['mare']]];

function ucsTags(id) {
  if (LANG !== 'it') return Foreign.tags(id);
  const e = index().find((x) => x.id === id);
  if (!e) return [];
  return [e.cat, e.sub === 'misc' ? '' : e.sub, ...EXTRA.filter(([re]) => re.test(id)).flatMap(([, t]) => t)].filter(Boolean);
}

// Nei commenti si scrivono frasi: queste parole non indicano un suono.
const FILLER = new Set('passa passano passare sente sentono sentire sentiva senti lontananza lontano lontani sottofondo parte parti leggera leggero leggeri leggere seconda secondo secondi prima primo ottima ottimo buona buono bene male registrato registrata rifare fare fatto ogni altro altra altri altre anche ancora ci si sono era poi ma se tutto tutta tutti tutte qualche alcuni alcune molti molte circa inizio fine minuto minuti volume microfono problema attenzione ogni volta verso dopo senza solo abbastanza troppo davvero qui li zona'.split(' '));

// comment = true per il testo libero delle note.
function conceptTags(text, comment) {
  if (LANG !== 'it') return Foreign.concept(text, comment);
  const words = wordsOf(text).filter((w) => !comment || !FILLER.has(w));
  const stems = words.map(stem);
  const has = (p) => p.every((s) => stems.includes(s));
  const out = [];
  const weak = []; // corrispondenze solo tra i sinonimi
  let strong = false;
  words.forEach((word, i) => {
    const s = stems[i];
    if (Object.hasOwn(ALIAS, s)) {
      const [id, tags] = ALIAS[s];
      strong = true;
      out.push(word, ...(tags ? tags.split(', ') : []), ...ucsTags(id));
      return;
    }
    let best = 0, named = false, found = [];
    for (const e of index()) {
      let score = 0;
      if (e.subS.includes(s)) score = 60;
      else if (e.catS.includes(s)) score = 50;
      else if (e.syn.some((p) => p.length === 1 && p[0] === s)) score = 40;
      else if (e.syn.some((p) => p.length > 1 && p.includes(s) && has(p))) score = 45;
      else if (e.en.some((p) => p.length === 1 && p[0] === s)) score = 30;
      if (!score) continue;
      const base = score;
      // A parità conta quante altre parole del titolo stanno nella stessa voce.
      score += stems.filter((o) => o !== s && (e.subS.includes(o) || e.syn.some((p) => p.includes(o)))).length;
      if (/^(TOON|DSGN)/.test(e.id) && !stems.some((x) => x === 'cartoon')) continue;
      if (score > best) { best = score; named = base >= 50; found = [e]; } else if (score === best) found.push(e);
    }
    if (!found.length) return;
    const cats = [...new Set(found.map((e) => e.cat))];
    out.push(word);
    let extra = [];
    if (found.length === 1) extra = ucsTags(found[0].id);
    else if (cats.length === 1) extra = [cats[0], ...EXTRA.filter(([re]) => re.test(found[0].id)).flatMap(([, t]) => t)];
    // significato ambiguo (più categorie): meglio non inventarne una
    if (named) { strong = true; out.push(...extra); } else weak.push(...extra);
  });
  // Un sinonimo vale solo se nessuna parola nomina direttamente una categoria.
  if (!strong) out.push(...weak);
  // Niente doppioni singolare/plurale.
  const seen = new Set();
  return out.filter((tag) => { const k = wordsOf(tag).map(stem).join(' '); return !seen.has(k) && seen.add(k); });
}

/* Altre lingue: stesse categorie UCS, con i nomi e i sinonimi tradotti. */
const Foreign = (() => {
  const CJK = ['ja', 'zh', 'ko'].includes(LANG); // senza spazi (o con particelle attaccate)
  const clean = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  const SKIP_WORDS = new Set(clean(({
    en: 'the a an of to in on at and or with from for by is are was some there this that can heard hear sound sounds noise recording record take very big small loud quiet distant background passing near under over again second part good bad redo',
    fr: 'le la les un une des de du au aux et ou avec dans sur sous pour par on il elle est sont entend son sons bruit bruits enregistrement prise tres grand petit fort loin fond passe pres deuxieme partie bon refaire',
    de: 'der die das den dem ein eine einen einem und oder mit in im auf an am bei von zu es ist sind man hort ton gerausch gerausche aufnahme take sehr gross klein laut leise hintergrund ferne vorbei nah zweite teil gut nochmal',
    es: 'el la los las un una unos de del al y o con en sobre bajo para por se oye oyen hay es son sonido sonidos ruido grabacion toma muy grande pequeno fuerte lejos fondo pasa cerca segunda parte buena repetir',
    pt: 'os um uma de do da no na em e ou com sobre para por se ouve ha som sons barulho ruido gravacao take muito grande pequeno forte longe fundo passa perto segunda parte boa refazer',
    ru: 'и в на с по у из за от до к о это как слышно слышен звук звуки шум запись дубль очень большой маленький громко тихо вдали фоне мимо рядом вторая часть хорошо переписать',
  })[LANG] || '').split(' '));
  const stem = (w) => {
    if (w.length < 4) return w;
    if (LANG === 'de') return w.replace(/(en|er|e|n|s)$/, '');
    if (LANG === 'ru') return w.length > 4 ? w.replace(/[аеиоуыэюяйьмх]{1,3}$/, '') : w.replace(/[аеиоуыэюяйь]$/, '');
    if (LANG === 'pt' && w.endsWith('ns')) return w.slice(0, -2) + 'm';
    if ((LANG === 'es' || LANG === 'pt') && w.length > 4 && /[nrlzd]es$/.test(w)) return w.slice(0, -2);
    return w.replace(/(ches|shes|xes)$/, (m) => m.slice(0, -2)).replace(/[sx]$/, '');
  };
  const wordsOf = (s) => (clean(s).match(/[\p{L}\p{N}]{2,}/gu) || []).filter((w) => !SKIP_WORDS.has(w));
  const list = (s) => s.split(/[,;，、；]/).map((x) => x.trim()).filter(Boolean);
  const usable = (t) => t.length > 1 || t === '종' || /\p{Script=Han}/u.test(t);
  let rows = [];

  function load(data) {
    rows = UCS.map((r, i) => {
      let [cat, sub, syn] = data ? data[i] : [r[4], r[5], r[6]];
      [cat, sub] = [cat, sub].map((s) => s.split(/[、，]/)[0].trim()); // nel tag va un nome solo
      const terms = (s) => (CJK ? list(clean(s)).filter(usable) : list(s).map((p) => wordsOf(p).map(stem)).filter((p) => p.length));
      return { id: r[0], cat, sub: r[5] === 'misc' ? '' : sub, subT: r[5] === 'misc' ? [] : terms(sub), catT: terms(cat), synT: terms(syn) };
    });
  }
  const extras = (id) => EXTRA.filter(([re]) => re.test(id)).flatMap(([, t]) => t).map((t) => T(t));
  function tags(id) {
    const e = rows.find((x) => x.id === id);
    return e ? [e.cat, e.sub, ...extras(id)].filter(Boolean) : [];
  }

  // Parole comuni che l'elenco tradotto chiama in un altro modo.
  const SAME = {
    de: [[/(?<![\p{L}])(zug|züge)(?![\p{L}])/giu, 'bahn']],
    ja: [[/鐘の音|鐘/g, 'ベル']],
    zh: [[/钟声/g, '钟铃']],
    ko: [[/종소리/g, '종 ']],
  };

  function concept(text, comment) {
    for (const [from, to] of SAME[LANG] || []) text = text.replace(from, to);
    const skipFun = (e) => /^(TOON|DSGN)/.test(e.id) && !/cartoon/i.test(text);
    let hits; // parola trovata → { punteggio, voci }
    const found = new Map();
    const add = (word, score, e) => {
      const hit = found.get(word);
      if (!hit || score > hit.score) found.set(word, { score, entries: [e] });
      else if (score === hit.score) hit.entries.push(e);
    };
    if (CJK) {
      const body = clean(text);
      for (const e of rows) {
        if (skipFun(e)) continue;
        for (const [terms, score] of [[e.subT, 60], [e.catT, 50], [e.synT, 40]]) for (const t of terms) if (t === '종' ? /종(?![\p{L}])/u.test(body) : body.includes(t)) add(t, score, e);
      }
      // Tra due termini uno dentro l'altro vale il più lungo.
      hits = [...found].filter(([w]) => ![...found.keys()].some((o) => o !== w && o.includes(w)));
    } else {
      const words = wordsOf(text), stems = words.map(stem);
      // Il tag mostra la parola com'è scritta, con i suoi accenti.
      const raw = new Map((text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []).map((w) => [clean(w), w]));
      for (const e of rows) {
        if (skipFun(e)) continue;
        for (const [terms, score] of [[e.subT, 60], [e.catT, 50], [e.synT, 40]]) {
          for (const p of terms) {
            if (!p.every((s) => stems.includes(s))) continue;
            const w = words[stems.indexOf(p[0])];
            add(raw.get(w) || w, score + p.length - 1, e);
          }
        }
      }
      hits = [...found];
    }
    const out = [], weak = [];
    let strong = false;
    for (const [word, { score, entries }] of hits) {
      const cats = [...new Set(entries.map((e) => e.cat))];
      const ids = [...new Set(entries.map((e) => e.id))];
      const extra = ids.length === 1 ? tags(ids[0]) : cats.length === 1 ? [cats[0], ...extras(ids[0])] : [];
      out.push(word);
      if (score >= 50) { strong = true; out.push(...extra); } else weak.push(...extra);
    }
    if (!strong && !comment) out.push(...weak);
    const seen = new Set();
    return out.filter((t) => { const k = CJK ? clean(t) : wordsOf(t).map(stem).join(' '); return k && !seen.has(k) && seen.add(k); });
  }

  return { load, concept, tags };
})();
// I dati della lingua arrivano dopo l'avvio; l'inglese è già in ucs.js.
const tagsReady = LANG === 'it' ? Promise.resolve()
  : LANG === 'en' ? Promise.resolve(Foreign.load(null))
    : fetch(`lang/${LANG}.json`).then((r) => r.json()).then(Foreign.load).catch(() => {});
