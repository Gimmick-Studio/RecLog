// Modello di somiglianza tra frasi, eseguito sul dispositivo. Nessun testo viene inviato fuori.
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

// "descrizione di una scena sonora|tag". Il titolo viene confrontato per significato con le descrizioni.
const SCENES = `
fabbro che batte il ferro sull'incudine|metallo, ferro, martello, officina, artigiano
falegname che lavora il legno|legno, sega, attrezzi, artigiano, officina
muratori in un cantiere edile|cantiere, lavori, attrezzi, costruzioni
meccanico che ripara un'auto in officina|officina, motori, attrezzi, metallo
fabbrica con macchinari industriali|industriale, macchinari, meccanico, motori
vetraio che soffia il vetro nella fornace|vetro, fuoco, soffio, artigiano
calzolaio o sarto in bottega|artigiano, cuciture, interno, lavori
barbiere o parrucchiere che taglia i capelli|forbici, phon, voci, interno
cuoco che cucina con pentole e padelle|cucina, stoviglie, sfrigolio, domestico
camerieri e clienti in un ristorante o bar|locale, voci, stoviglie, interno
panettiere nel forno|forno, cucina, artigiano, interno
pescatori con le barche al porto|porto, mare, barche, acqua
onde del mare sulla spiaggia|mare, onde, acqua, natura
nuoto e tuffi in piscina|piscina, acqua, schizzi, sport
fiume, ruscello o cascata|acqua, fiume, natura, scorrimento
pioggia e temporale|pioggia, tuoni, meteo, acqua
vento forte|vento, meteo, aria
fuoco che brucia nel camino|fuoco, crepitio, legna
uccelli che cantano|uccelli, animali, natura, cinguettio
gabbiani sul mare|gabbiani, uccelli, animali, mare
cani che abbaiano|cane, animali, abbaio
gatto che miagola|gatto, animali, domestico
mucche, pecore e animali di una fattoria|animali, fattoria, campagna
cavalli al galoppo|cavallo, zoccoli, animali, campagna
insetti come api, grilli e cicale|insetti, ronzio, natura, estate
bosco con alberi e foglie|bosco, natura, vegetazione, esterno
contadino con il trattore nei campi|campagna, trattore, motori, lavori
treno in stazione sui binari|treno, binari, ferro, stazione, trasporti
traffico di automobili in città|traffico, macchine, motori, strada, città
motocicletta che accelera|moto, motori, veicoli, strada
aereo o elicottero in volo|aereo, motori, cielo, trasporti
ambulanza o polizia con la sirena|sirena, emergenza, allarme, città
bicicletta|bicicletta, ruote, campanello, esterno
ascensore e scale di un palazzo|palazzo, interno, meccanico, passi
folla in un mercato|mercato, folla, voci, città
tifosi allo stadio|stadio, folla, cori, applausi, sport
partita di calcio, basket o tennis|sport, palla, fischietto, voci
palestra con pesi e attrezzi|palestra, sport, metallo, sforzo
bambini che giocano a scuola o al parco|bambini, voci, giochi, risate
persone che parlano e conversano|voci, dialogo, persone
pubblico che applaude a teatro|teatro, applausi, pubblico, interno
concerto con strumenti musicali|musica, strumenti, concerto
campane di una chiesa|campane, chiesa, religioso
processione religiosa o messa|religioso, preghiere, voci, folla
fuochi d'artificio e petardi|botti, esplosioni, festa, fuochi
porta, finestra o cancello che si apre e chiude|porte, cigolio, foley, meccanico
passi di una persona che cammina|passi, foley, persone
carta, libri e pagine sfogliate|carta, foley, fruscio, interno
ufficio con tastiere e telefoni|ufficio, tastiera, telefono, interno
casa con elettrodomestici accesi|domestico, elettrodomestici, ronzio, interno
ospedale o studio medico|ospedale, apparecchi, voci, interno
dentista con il trapano|studio medico, trapano, ronzio, interno
stanza silenziosa|interno, room tone, silenzio, ambiente
videogiochi ed effetti elettronici|elettronico, beep, effetti
`.trim().split('\n').map((l) => l.split('|'));

let ready;
async function load() {
  const embed = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', {
    dtype: 'q8',
    progress_callback: (p) => { if (p.status === 'progress' && p.file.endsWith('.onnx')) postMessage({ type: 'progress', value: Math.round(p.progress) }); },
  });
  const vectors = async (texts) => (await embed(texts, { pooling: 'mean', normalize: true })).tolist();
  return { vectors, scenes: await vectors(SCENES.map((s) => `passage: ${s[0]}: ${s[1]}`)) };
}

onmessage = async ({ data }) => {
  try {
    ready ||= load();
    const { vectors, scenes } = await ready;
    if (!data.text) return postMessage({ type: 'ready', id: data.id });
    const [v] = await vectors([`query: ${data.text}`]);
    const ranked = scenes.map((s, i) => [s.reduce((sum, x, j) => sum + x * v[j], 0), i]).sort((a, b) => b[0] - a[0]);
    const best = ranked[0][0];
    // e5 dà punteggi molto compressi: conta il distacco dalla scena migliore, non il valore assoluto.
    const near = ranked.filter(([score]) => score >= 0.8 && score >= best - 0.012).slice(0, 2);
    const tags = [...new Set(near.flatMap(([, i]) => SCENES[i][1].split(', ')))].slice(0, 8);
    postMessage({ type: 'tags', id: data.id, tags, scores: ranked.slice(0, 3).map(([s, i]) => `${SCENES[i][0]} ${s.toFixed(2)}`) });
  } catch (err) {
    ready = null;
    postMessage({ type: 'error', id: data.id, message: String(err.message || err) });
  }
};
