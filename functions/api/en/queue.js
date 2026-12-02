// An's new words, waiting for Ben to add example sentences and a picture (he does them in batches of 5).
// GET    /api/en/queue          -> { items:[{w,vi,def,ex,t}] }   (newest first; shown in the For Ben tab)
// POST   /api/en/queue {w,vi,def,ex}  -> { ok }                   (sent by the app when An adds a word)
// DELETE /api/en/queue?w=word   -> { ok }                         (An deleted the word)
// Storage: KV key "en:q". When a batch is done, its words move into MYDONE in english/index.html and leave this list.
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const okWord = w => /^[a-z][a-z' \-]{0,39}$/.test(w);
const KEY = 'en:q';
const load = async env => (await env.KV.get(KEY, 'json')) || [];

export async function onRequestGet({ env }) { if (!env.KV) return J({ error: 'Storage is not connected yet.' }, 503); return J({ items: await load(env) }); }

export async function onRequestPost({ request, env }) {
  if (!env.KV) return J({ error: 'Storage is not connected yet.' }, 503);
  const b = await request.json().catch(() => ({}));
  const w = clean(b.w, 40).toLowerCase().replace(/[’`]/g, "'");
  if (!okWord(w)) return J({ error: 'Type one English word or a short phrase.' }, 400);
  const items = (await load(env)).filter(x => x.w !== w);
  items.unshift({ w, vi: clean(b.vi, 80), def: clean(b.def, 200), ex: clean(b.ex, 200), t: Date.now() });
  await env.KV.put(KEY, JSON.stringify(items.slice(0, 200)));
  return J({ ok: true, n: items.length });
}

export async function onRequestDelete({ request, env }) {
  if (!env.KV) return J({ error: 'Storage is not connected yet.' }, 503);
  const w = clean(new URL(request.url).searchParams.get('w'), 40).toLowerCase();
  const items = await load(env), left = items.filter(x => x.w !== w);
  if (left.length !== items.length) await env.KV.put(KEY, JSON.stringify(left));
  return J({ ok: true });
}
