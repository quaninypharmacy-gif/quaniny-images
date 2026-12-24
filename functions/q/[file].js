// 🆕 24/12/2026 صور أصناف السوق على quaniny.com باسطمبة كوانيني: /q/<كود>.webp ← R2 (quaniny-public، quaniny/…). قراءة بس. نسخة من /m.
// الاسم أرقام فقط، والمفتاح دايمًا جوه quaniny/ — مفيش طريق لأي ملف تاني فى الـ bucket.
// كاش سنة على المتصفح وعلى Cloudflare؛ صورة اتغيرت ← الموقع يغيّر ?v=.
// من غير noindex عن قصد: صور كوانيني مطلوب تظهر فى صور جوجل (قرار النسختين 24/12)
const NAME = /^\d{1,9}\.webp$/;
const BASE = { 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' };
const fail = (status, extra = {}) => new Response(null, { status, headers: { ...BASE, 'Cache-Control': status === 404 ? 'public, max-age=300' : 'no-store', ...extra } });

export async function onRequest({ request, env, params, waitUntil }) {
  const head = request.method === 'HEAD';
  if (request.method !== 'GET' && !head) return fail(405, { Allow: 'GET, HEAD' });
  const file = String(params.file || '');
  if (!NAME.test(file)) return fail(404);
  if (!env.AVAILABILITY_BUCKET) return fail(503);
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  try {
    if (cache && !head) { const hit = await cache.match(request); if (hit) return hit; }
    const o = head ? await env.AVAILABILITY_BUCKET.head('quaniny/' + file) : await env.AVAILABILITY_BUCKET.get('quaniny/' + file);
    if (!o) return fail(404);
    const headers = { ...BASE, 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Length': String(o.size) };
    if (o.httpEtag) headers.ETag = o.httpEtag;
    const res = new Response(head ? null : o.body, { status: 200, headers });
    if (cache && !head) waitUntil(cache.put(request, res.clone()));
    return res;
  } catch { return fail(503); }
}
