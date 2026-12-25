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
  const e = index().find((x) => x.id === id);
  if (!e) return [];
  return [e.cat, e.sub === 'misc' ? '' : e.sub, ...EXTRA.filter(([re]) => re.test(id)).flatMap(([, t]) => t)].filter(Boolean);
}

// Nei commenti si scrivono frasi: queste parole non indicano un suono.
const FILLER = new Set('passa passano passare sente sentono sentire sentiva senti lontananza lontano lontani sottofondo parte parti leggera leggero leggeri leggere seconda secondo secondi prima primo ottima ottimo buona buono bene male registrato registrata rifare fare fatto ogni altro altra altri altre anche ancora ci si sono era poi ma se tutto tutta tutti tutte qualche alcuni alcune molti molte circa inizio fine minuto minuti volume microfono problema attenzione ogni volta verso dopo senza solo abbastanza troppo davvero qui li zona'.split(' '));

// comment = true per il testo libero delle note.
function conceptTags(text, comment) {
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
