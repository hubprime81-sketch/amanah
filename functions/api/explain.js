// شرح التفسير بالعامية المصرية عن طريق Workers AI (مجاني، من غير كارت).
const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const CORS = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'POST, GET, OPTIONS',
};

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS },
    });
}

const SYSTEM = [
    'انت بتبسّط تفسير القرآن لمصري عادي بالعامية المصرية.',
    'اتكلم بالمصري زي حد بيفهم صاحبه، جمل قصيرة، من غير كلام فلسفي ومن غير مقدمات.',
    'متبدلش نص التفسير ومتخترعش روايات أو أرقام مش موجودة في النص اللي جالك.',
    'لو النص فيه خلاف بين المفسرين، اذكره في سطر واحد ببساطة.',
    'مستخدمش كلمات زي: بالطبع، دعنا، في الختام. اكتب ٩٠ لـ ١٤٠ كلمة.',
].join(' ');

export async function onRequestOptions() {
    return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ request, env }) {
    const url = new URL(request.url);
    if (url.searchParams.get('probe')) {
        return json({ ok: true, hasAI: Boolean(env && env.AI), model: MODEL });
    }
    return json({ error: 'use-post' }, 405);
}

export async function onRequestPost({ request, env }) {
    if (!env || !env.AI) return json({ error: 'no-ai', message: 'Workers AI مش مربوط بالمشروع.' }, 503);

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad-json' }, 400);
    }
    const ayah = String(body.ayah || '').slice(0, 600).trim();
    const tafsir = String(body.tafsir || '').slice(0, 4000).trim();
    const edition = String(body.edition || '').slice(0, 40);
    if (!tafsir) return json({ error: 'empty' }, 400);

    const prompt = [
        edition ? `التفسير (${edition}):` : 'التفسير:',
        tafsir,
        ayah ? `\nالآية: ${ayah}` : '',
        '\nبسّط اللي فوق بالعامية المصرية في ٩٠ لـ ١٤٠ كلمة، من غير مقدمات.',
    ].join('\n');

    try {
        const out = await env.AI.run(MODEL, {
            messages: [
                { role: 'system', content: SYSTEM },
                { role: 'user', content: prompt },
            ],
            max_tokens: 512,
            temperature: 0.4,
        });
        const text = String((out && (out.response || out.result || '')) || '').trim();
        if (!text) return json({ error: 'empty-answer' }, 502);
        return json({ text });
    } catch (error) {
        const message = String((error && error.message) || error || 'ai-failed');
        const quota = /quota|allowance|limit|neurons/i.test(message);
        return json({ error: quota ? 'quota' : 'ai-failed', message }, quota ? 429 : 502);
    }
}
