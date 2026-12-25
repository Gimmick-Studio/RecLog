// Modello di somiglianza tra frasi, eseguito sul dispositivo. Nessun testo viene inviato fuori.
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

let ready;
async function load() {
  const { UCS } = await importScriptsUcs();
  const embed = await pipeline('feature-extraction', 'Xenova/multilingual-e5-small', {
    dtype: 'q8',
    progress_callback: (p) => { if (p.status === 'progress' && p.file.endsWith('.onnx')) postMessage({ type: 'progress', value: Math.round(p.progress) }); },
  });
  const vectors = async (texts) => (await embed(texts, { pooling: 'mean', normalize: true })).tolist();
  // Le 753 voci UCS si calcolano una volta sola e restano in cache.
  const cache = await caches.open('ai-lib');
  const key = new URL('ucs-vectors-v1', self.location).href;
  const saved = await cache.match(key);
  let list = saved && (await saved.json());
  if (!list || list.length !== UCS.length) {
    list = [];
    for (let i = 0; i < UCS.length; i += 32) {
      postMessage({ type: 'index', value: Math.round((i / UCS.length) * 100) });
      list.push(...(await vectors(UCS.slice(i, i + 32).map((r) => `passage: ${r[1]}, ${r[2]}: ${r[3].slice(0, 160)}`))));
    }
    await cache.put(key, new Response(JSON.stringify(list)));
  }
  return { vectors, list, ids: UCS.map((r) => r[0]) };
}

// ucs.js è uno script classico: in un worker modulo si legge e si valuta.
async function importScriptsUcs() {
  const code = await (await fetch('ucs.js')).text();
  return { UCS: JSON.parse(code.slice(code.indexOf('const UCS = ') + 12, code.lastIndexOf(';'))) };
}

onmessage = async ({ data }) => {
  try {
    ready ||= load();
    const { vectors, list, ids } = await ready;
    if (!data.text) return postMessage({ type: 'ready', id: data.id });
    const [v] = await vectors([`query: ${data.text}`]);
    let best = -1, at = 0;
    list.forEach((u, i) => { const score = u.reduce((sum, x, j) => sum + x * v[j], 0); if (score > best) { best = score; at = i; } });
    // Una sola voce, la più vicina: meglio pochi tag che tanti fuori tema.
    postMessage({ type: 'tags', id: data.id, best: best >= 0.82 ? ids[at] : '' });
  } catch (err) {
    ready = null;
    postMessage({ type: 'error', id: data.id, message: String(err.message || err) });
  }
};
