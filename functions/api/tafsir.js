// بيجيب التفسير لكل سورة من مصدر ثابت، وبيخزّنه على حرف Cloudflare عشان يبقى سريع ومش بيتكرر تحميله.
const EDITIONS = {
    tabari: 'ar-tafsir-al-tabari',
    ibnkathir: 'ar-tafsir-ibn-kathir',
};

const CORS = { 'access-control-allow-origin': '*' };

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: { ...CORS, 'access-control-allow-methods': 'GET' } });
}

export async function onRequestGet({ request }) {
    const url = new URL(request.url);
    const key = String(url.searchParams.get('edition') || '');
    const surah = Number(url.searchParams.get('surah') || 0);
    const edition = EDITIONS[key];
    if (!edition) return new Response(JSON.stringify({ error: 'bad-edition' }), { status: 400, headers: { 'content-type': 'application/json', ...CORS } });
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
        return new Response(JSON.stringify({ error: 'bad-surah' }), { status: 400, headers: { 'content-type': 'application/json', ...CORS } });
    }

    const upstream = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${edition}/${surah}.json`;
    const cache = caches.default;
    const cacheKey = new Request(`https://amna.cache/tafsir/${key}/${surah}`, { method: 'GET' });
    const hit = await cache.match(cacheKey);
    if (hit) return hit;

    let response;
    try {
        response = await fetch(upstream, { cf: { cacheEverything: true, cacheTtl: 2592000 } });
    } catch {
        return new Response(JSON.stringify({ error: 'offline' }), { status: 502, headers: { 'content-type': 'application/json', ...CORS } });
    }
    if (!response.ok) {
        return new Response(JSON.stringify({ error: 'upstream', status: response.status }), {
            status: 502,
            headers: { 'content-type': 'application/json', ...CORS },
        });
    }
    const body = await response.text();
    const out = new Response(body, {
        status: 200,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'public, max-age=31536000, immutable',
            ...CORS,
        },
    });
    await cache.put(cacheKey, out.clone());
    return out;
}
