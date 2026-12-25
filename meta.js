// Scrittura metadati in WAV (bext, iXML, LIST INFO) e MP3 (ID3v2.3).
// L'audio non viene decodificato: si riusano le porzioni del file originale.
(function (root) {
  const enc = new TextEncoder();
  const ascii = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e\r\n]/g, '?');
  const xml = (s) => String(s ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const str = (u8, a, n) => String.fromCharCode(...u8.subarray(a, a + n));
  const read = async (blob, a, n) => new Uint8Array(await blob.slice(a, a + n).arrayBuffer());
  const le32 = (n) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n, true); return b; };

  async function parseWav(blob) {
    const head = await read(blob, 0, 12);
    if (str(head, 0, 4) !== 'RIFF' || str(head, 8, 4) !== 'WAVE') throw new Error('WAV non supportato (RF64 o file non valido)');
    const chunks = [];
    for (let p = 12; p + 8 <= blob.size;) {
      const h = await read(blob, p, 8);
      const id = str(h, 0, 4), size = new DataView(h.buffer).getUint32(4, true);
      if (p + 8 + size > blob.size) throw new Error('WAV incompleto o danneggiato');
      chunks.push({ id, start: p + 8, size });
      p += 8 + size + (size % 2);
    }
    const info = { chunks };
    const fmt = chunks.find((c) => c.id === 'fmt '), data = chunks.find((c) => c.id === 'data');
    if (!fmt || !data) throw new Error('WAV senza audio');
    const rate = new DataView((await read(blob, fmt.start + 8, 4)).buffer).getUint32(0, true);
    if (rate) info.duration = data.size / rate;
    const bx = chunks.find((c) => c.id === 'bext');
    if (bx && bx.size >= 338) {
      const b = await read(blob, bx.start + 320, 18);
      const m = (str(b, 0, 10) + ' ' + str(b, 10, 8)).match(/(\d{4})\D(\d\d)\D(\d\d) (\d\d)\D(\d\d)\D(\d\d)/);
      if (m) info.start = new Date(m[1], m[2] - 1, m[3], m[4], m[5], m[6]);
    }
    return info;
  }

  const chunk = (id, body) => [enc.encode(id), le32(body.length), body, ...(body.length % 2 ? [new Uint8Array(1)] : [])];
  const description = (e) => [e.title, e.take && `take ${e.take}`, e.notes, e.place, (e.tags || []).join(', ')].filter(Boolean).join(' | ');

  function bext(e, old) {
    // Se esiste già un bext si conservano timecode, UMID, loudness e cronologia.
    const b = new Uint8Array(Math.max(602, old ? old.length : 0));
    if (old) b.set(old); else new DataView(b.buffer).setUint16(346, 1, true);
    const put = (off, len, s) => { b.fill(0, off, off + len); b.set(enc.encode(ascii(s)).subarray(0, len), off); };
    put(0, 256, description(e));
    put(256, 32, e.author || '');
    if (!old) { put(320, 10, e.when.slice(0, 10)); put(330, 8, e.when.slice(11, 19)); }
    return b;
  }

  function ixml(e, old) {
    const tags = (e.tags || []).join(', ');
    const tag = (n, v) => v ? `<${n}>${xml(v)}</${n}>` : '';
    const user = tag('DESCRIPTION', description(e)) + tag('TITLE', e.title) + tag('FXNAME', e.title) + tag('KEYWORDS', tags) +
      tag('CATEGORY', e.category) + tag('LOCATION', e.place) + tag('NOTES', e.notes) + tag('GPS', gps(e)) +
      tag('DESIGNER', e.author) + tag('MICROPHONE', e.device);
    const aswg = tag('fxName', e.title) + tag('category', e.category) + tag('library', 'RecLog') + tag('notes', e.notes) +
      tag('originator', e.author) + tag('recordingLoc', e.place);
    const take = e.take ? `<TAKE>${xml(e.take)}</TAKE>` : '';
    const mine = take + `<NOTE>${xml(description(e))}</NOTE><USER>${user}</USER><ASWG>${aswg}</ASWG>` +
      (gps(e) ? `<LOCATION><LOCATION_NAME>${xml(e.place)}</LOCATION_NAME><LOCATION_GPS>${xml(gps(e))}</LOCATION_GPS></LOCATION>` : '');
    if (old && old.includes('</BWFXML>')) {
      const kept = old.replace(/\0+$/, '').replace(/<(TAKE|NOTE|USER|ASWG|LOCATION)>[\s\S]*?<\/\1>|<(TAKE|NOTE|USER|ASWG|LOCATION)\s*\/>/g, '');
      return enc.encode(kept.replace('</BWFXML>', () => mine + '</BWFXML>'));
    }
    return enc.encode(`<?xml version="1.0" encoding="UTF-8"?><BWFXML><IXML_VERSION>1.61</IXML_VERSION>${mine}</BWFXML>`);
  }

  const gps = (e) => (e.lat !== '' && e.lon !== '' && e.lat != null && e.lon != null ? `${e.lat}, ${e.lon}` : '');

  function infoList(e) {
    const items = { INAM: e.title, IKEY: (e.tags || []).join('; '), ICMT: description(e), IGNR: e.category, IART: e.author, ICRD: e.when.slice(0, 10), ISFT: 'RecLog' };
    const parts = [enc.encode('INFO')];
    for (const [id, v] of Object.entries(items)) if (v) parts.push(...chunk(id, enc.encode(v + '\0')));
    return new Uint8Array(parts.flatMap((p) => Array.from(p)));
  }

  async function writeWav(blob, e) {
    const { chunks } = await parseWav(blob);
    const out = [];
    let oldBext, oldXml;
    for (const c of chunks) {
      if (c.id === 'bext') { oldBext = await read(blob, c.start, c.size); continue; }
      if (c.id === 'iXML') { oldXml = new TextDecoder().decode(await read(blob, c.start, c.size)); continue; }
      if (c.id === 'LIST' && str(await read(blob, c.start, 4), 0, 4) === 'INFO') continue;
      out.push(c);
    }
    const parts = [...chunk('bext', bext(e, oldBext)), ...chunk('iXML', ixml(e, oldXml))];
    for (const c of out) {
      parts.push(enc.encode(c.id), le32(c.size), blob.slice(c.start, c.start + c.size));
      if (c.size % 2) parts.push(new Uint8Array(1));
    }
    parts.push(...chunk('LIST', infoList(e)));
    const size = 4 + parts.reduce((n, p) => n + (p.size ?? p.length), 0);
    if (size > 0xffffffff) throw new Error('File oltre 4 GB');
    return new Blob([enc.encode('RIFF'), le32(size), enc.encode('WAVE'), ...parts], { type: 'audio/wav' });
  }

  function utf16(s) {
    const b = new Uint8Array(2 + s.length * 2);
    b[0] = 0xff; b[1] = 0xfe;
    for (let i = 0; i < s.length; i++) { b[2 + i * 2] = s.charCodeAt(i) & 255; b[3 + i * 2] = s.charCodeAt(i) >> 8; }
    return b;
  }
  const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
  const NUL = new Uint8Array(2), ONE = new Uint8Array([1]);

  function frame(id, body) {
    const h = new Uint8Array(10);
    h.set(enc.encode(id));
    new DataView(h.buffer).setUint32(4, body.length);
    return join(h, body);
  }

  async function writeMp3(blob, e) {
    const mine = ['TIT2', 'TPE1', 'TCON', 'TYER', 'COMM', 'TXXX'];
    let audio = 0;
    const kept = [];
    const h = await read(blob, 0, 10);
    if (str(h, 0, 3) === 'ID3') {
      const size = (h[6] << 21) | (h[7] << 14) | (h[8] << 7) | h[9];
      audio = 10 + size + (h[5] & 0x10 ? 10 : 0);
      if (h[3] === 3 && !(h[5] & 0xc0)) {
        const body = await read(blob, 10, size);
        for (let p = 0; p + 10 <= body.length && body[p];) {
          const n = new DataView(body.buffer, p + 4, 4).getUint32(0);
          if (!mine.includes(str(body, p, 4))) kept.push(body.subarray(p, p + 10 + n));
          p += 10 + n;
        }
      }
    }
    const text = (id, v) => v ? [frame(id, join(ONE, utf16(v)))] : [];
    const txxx = (k, v) => v ? [frame('TXXX', join(ONE, utf16(k), NUL, utf16(v)))] : [];
    const tags = (e.tags || []).join(', ');
    const frames = join(...kept,
      ...text('TIT2', e.title), ...text('TPE1', e.author), ...text('TCON', e.category), ...text('TYER', e.when.slice(0, 4)),
      frame('COMM', join(ONE, enc.encode({ it: 'ita', en: 'eng', fr: 'fra', de: 'deu', es: 'spa', pt: 'por', ja: 'jpn', zh: 'zho', ko: 'kor', ru: 'rus' }[typeof LANG === 'string' ? LANG : 'it']), utf16(''), NUL, utf16(description(e)))),
      ...txxx('Take', String(e.take || '')), ...txxx('Keywords', tags), ...txxx('Location', e.place), ...txxx('GPS', gps(e)), ...txxx('RecordingDate', e.when));
    const head = new Uint8Array(10);
    head.set(enc.encode('ID3')); head[3] = 3;
    for (let i = 0; i < 4; i++) head[6 + i] = (frames.length >> (7 * (3 - i))) & 127;
    return new Blob([head, frames, blob.slice(audio)], { type: 'audio/mpeg' });
  }

  // Ora di inizio dal nome: 240101_012345 (H2essential) o 240101012345 / 240101-012345 (H2n).
  function dateFromName(name) {
    const m = name.match(/(?<!\d)(\d\d)(\d\d)(\d\d)[_-]?(\d\d)(\d\d)(\d\d)(?!\d)/);
    if (!m) return null;
    const [, y, mo, d, h, mi, s] = m.map(Number);
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) return null;
    return new Date(2000 + y, mo - 1, d, h, mi, s);
  }

  root.Meta = { parseWav, writeWav, writeMp3, dateFromName };
})(typeof window === 'undefined' ? globalThis : window);
