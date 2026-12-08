// GET /api/en/look?w=word  ->  { ok, w, phon, senses:[{p,def}], vi, viAlt:[] }   (vi holds the Tagalog meaning; the field name is kept from An's app)
// Fills in the meaning when Alex adds a word in "My words". Free sources, no key: dictionaryapi.dev and MyMemory.
// Example sentences and pictures are not made here: they are added in batches (see README, "My words").
// shared helpers (kept in each file: Pages Functions turn every file here into a route)
const UA = 'EnglishWithGrant/1.0 (vocabulary helper)';
const J = (o, s = 200, age = 0) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': age ? 'public, max-age=' + age : 'no-store' } });
async function getJSON(url, ms = 7000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: { 'user-agent': UA, accept: 'application/json' } }); if (!r.ok) return null; return await r.json(); }
  catch (e) { return null } finally { clearTimeout(t) }
}
function cleanWord(s) { return String(s || '').trim().toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').slice(0, 40) }
const okWord = w => /^[a-z][a-z' \-]{0,39}$/.test(w);
// cached JSON answer: same word -> same answer for a while, and fewer calls to the free services
async function cached(ctx, name, w, make, age) {
  const cache = caches.default, key = new Request(new URL('/api/en/_cache/' + name + '/v2/' + encodeURIComponent(w), ctx.request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const body = await make(); const res = J(body, 200, age);
  if (body && !body.error && body.ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

async function dictionary(w) {
  const j = await getJSON('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
  if (!Array.isArray(j)) return { senses: [], phon: '' };
  const senses = [], seen = new Set(); let phon = '';
  for (const e of j) {
    if (!phon) phon = e.phonetic || ((e.phonetics || []).find(p => p.text) || {}).text || '';
    for (const m of e.meanings || []) {
      let k = 0;
      for (const d of m.definitions || []) {
        const def = String(d.definition || '').trim(); if (!def || seen.has(def) || def.length > 200) continue;
        seen.add(def); senses.push({ p: m.partOfSpeech || '', def });
        if (++k >= 2) break;
      }
    }
  }
  return { senses: senses.slice(0, 5), phon };
}

async function tagalog(w) {
  const j = await getJSON('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(w) + '&langpair=en%7Ctl', 6000);
  if (!j || !j.responseData) return { vi: '', alt: [] };
  const bad = t => !t || /MYMEMORY|WARNING|QUERY LENGTH|INVALID/i.test(t) || t.toLowerCase() === w;
  let vi = String(j.responseData.translatedText || '').trim(); if (bad(vi)) vi = '';
  const alt = [];
  for (const m of j.matches || []) { const t = String(m.translation || '').trim(); if (!bad(t) && t.length < 60 && t.toLowerCase() !== vi.toLowerCase() && !alt.some(a => a.toLowerCase() === t.toLowerCase())) alt.push(t) }
  return { vi: vi.length < 80 ? vi : '', alt: alt.slice(0, 3) };
}

export async function onRequestGet(ctx) {
  const w = cleanWord(new URL(ctx.request.url).searchParams.get('w'));
  if (!okWord(w)) return J({ error: 'Type one English word or a short phrase.' }, 400);
  return cached(ctx, 'look', w, async () => {
    const [d, v] = await Promise.all([dictionary(w), tagalog(w)]);
    return { ok: !!(d.senses.length || v.vi), w, phon: d.phon, senses: d.senses.map(x => ({ p: x.p, def: x.def })), vi: v.vi, viAlt: v.alt };
  }, 60 * 60 * 24 * 7);
}
