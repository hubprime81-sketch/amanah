// بيجيب كتب الحديث مرة واحدة ويخزّنها على حرف Cloudflare.
const BOOKS = {
    bukhari: 'ara-bukhari.min.json',
    muslim: 'ara-muslim.min.json',
    qudsi: 'ara-qudsi.min.json',
};

const CORS = { 'access-control-allow-origin': '*' };

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: { ...CORS, 'access-control-allow-methods': 'GET' } });
}

export async function onRequestGet({ request }) {
    const url = new URL(request.url);
    const key = String(url.searchParams.get('c') || '');
    const file = BOOKS[key];
    if (!file) return new Response(JSON.stringify({ error: 'bad-collection' }), { status: 400, headers: { 'content-type': 'application/json', ...CORS } });

    const cache = caches.default;
    const cacheKey = new Request(`https://amna.cache/hadith/${key}`, { method: 'GET' });
    const hit = await cache.match(cacheKey);
    if (hit) return hit;

    let response;
    try {
        response = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${file}`, {
            cf: { cacheEverything: true, cacheTtl: 2592000 },
        });
    } catch {
        return new Response(JSON.stringify({ error: 'offline' }), { status: 502, headers: { 'content-type': 'application/json', ...CORS } });
    }
    if (!response.ok) {
        return new Response(JSON.stringify({ error: 'upstream', status: response.status }), {
            status: 502,
            headers: { 'content-type': 'application/json', ...CORS },
        });
    }
    const out = new Response(response.body, {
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
