/*
 * عامل أمنة لتنبيه الأذان: بيصحى كل ٥ دقايق، بيبص على المواعيد
 * اللي التطبيق رفعها، وبيبعت إشعار للموبايل وهو مقفول.
 * مش بنخزّن أي إحداثيات: المواعيد بس (توقيت UTC) + بيانات الاشتراك.
 */

import { sendPush } from './push.js';

const ALLOWED_ORIGINS = [
    'https://amna-quran.pages.dev',
    'https://redesign.amna-quran.pages.dev',
];
const MAX_ITEMS = 60;
const STALE_MS = 14 * 24 * 3600 * 1000;

function corsHeaders(request) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ALLOWED_ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin) ? origin : ALLOWED_ORIGINS[0];
    return {
        'Access-Control-Allow-Origin': allowed,
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
    };
}

function json(data, status, request) {
    return new Response(JSON.stringify(data), {
        status: status || 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request) },
    });
}

function keyFor(endpoint) {
    return crypto.subtle
        .digest('SHA-256', new TextEncoder().encode(endpoint))
        .then((buf) => {
            const bytes = new Uint8Array(buf);
            let hex = '';
            for (const b of bytes.slice(0, 20)) hex += b.toString(16).padStart(2, '0');
            return `s:${hex}`;
        });
}

function validSubscription(sub) {
    return Boolean(
        sub &&
            typeof sub.endpoint === 'string' &&
            sub.endpoint.startsWith('https://') &&
            sub.keys &&
            typeof sub.keys.p256dh === 'string' &&
            typeof sub.keys.auth === 'string'
    );
}

function cleanItems(items) {
    if (!Array.isArray(items)) return [];
    return items
        .filter(
            (item) =>
                item &&
                typeof item.at === 'number' &&
                Number.isFinite(item.at) &&
                typeof item.title === 'string' &&
                typeof item.body === 'string'
        )
        .slice(0, MAX_ITEMS)
        .map((item) => ({
            at: Math.round(item.at),
            title: item.title.slice(0, 90),
            body: item.body.slice(0, 160),
            tag: typeof item.tag === 'string' ? item.tag.slice(0, 60) : 'amanah-prayer',
            url: typeof item.url === 'string' ? item.url.slice(0, 120) : './#/prayer',
        }))
        .sort((a, b) => a.at - b.at);
}

function vapidFrom(env) {
    return {
        privateJwk: JSON.parse(env.VAPID_PRIVATE_JWK),
        publicKey: env.VAPID_PUBLIC_KEY,
        subject: env.VAPID_SUBJECT || 'mailto:amna@amna-quran.pages.dev',
    };
}

async function handleSubscribe(request, env) {
    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad json' }, 400, request);
    }
    if (!validSubscription(body && body.subscription)) return json({ error: 'bad subscription' }, 400, request);

    const key = await keyFor(body.subscription.endpoint);
    const record = {
        subscription: body.subscription,
        items: cleanItems(body.items),
        tz: typeof body.tz === 'string' ? body.tz.slice(0, 40) : '',
        updatedAt: Date.now(),
    };
    await env.SUBS.put(key, JSON.stringify(record));
    await kick(env);
    return json({ ok: true, items: record.items.length, key }, 200, request);
}

async function handleUnsubscribe(request, env) {
    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad json' }, 400, request);
    }
    const endpoint = body && body.endpoint;
    if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) return json({ error: 'bad endpoint' }, 400, request);
    await env.SUBS.delete(await keyFor(endpoint));
    return json({ ok: true }, 200, request);
}

async function handleTest(request, env) {
    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad json' }, 400, request);
    }
    if (!validSubscription(body && body.subscription)) return json({ error: 'bad subscription' }, 400, request);
    const result = await sendPush(
        body.subscription,
        { title: 'أمنة', body: 'التنبيه شغال — ده اختبار', tag: 'amanah-test', url: './#/prayer' },
        vapidFrom(env)
    );
    return json({ ok: result.status < 300, status: result.status, detail: result.text }, 200, request);
}

/** الدورة اللي بتبعت الإشعارات. */
async function tick(env, now) {
    const at = now || Date.now();
    const vapid = vapidFrom(env);
    let cursor;
    let sent = 0;
    let gone = 0;
    let pruned = 0;
    let nextAt = null;
    do {
        const list = await env.SUBS.list({ cursor, limit: 200 });
        for (const entry of list.keys) {
            const raw = await env.SUBS.get(entry.name);
            if (!raw) continue;
            let record;
            try {
                record = JSON.parse(raw);
            } catch {
                await env.SUBS.delete(entry.name);
                continue;
            }
            if (!record || !record.subscription) {
                await env.SUBS.delete(entry.name);
                continue;
            }
            if (at - (record.updatedAt || 0) > STALE_MS) {
                await env.SUBS.delete(entry.name);
                pruned += 1;
                continue;
            }
            const items = Array.isArray(record.items) ? record.items : [];
            const due = items.filter((item) => item.at <= at + 25000 && item.at > at - 6 * 60000);
            const remaining = items.filter((item) => !due.includes(item));
            for (const item of remaining) {
                if (item.at > at && (nextAt === null || item.at < nextAt)) nextAt = item.at;
            }
            if (!due.length) continue;

            let dead = false;
            for (const item of due) {
                try {
                    const result = await sendPush(
                        record.subscription,
                        { title: item.title, body: item.body, tag: item.tag, url: item.url },
                        vapid
                    );
                    if (result.status === 404 || result.status === 410) {
                        dead = true;
                        break;
                    }
                    if (result.status < 300) sent += 1;
                } catch {
                    /* خدمة الدفع مش راضية دلوقتي — نحاول تاني في الدورة الجاية */
                }
            }
            if (dead) {
                await env.SUBS.delete(entry.name);
                gone += 1;
                continue;
            }
            const future = remaining.filter((item) => item.at > at);
            await env.SUBS.put(entry.name, JSON.stringify({ ...record, items: future }));
        }
        cursor = list.cursor;
    } while (cursor);
    return { sent, gone, pruned, nextAt };
}

/** بنصحّي المنبه (Durable Object) عشان يضبط نفسه على أقرب موعد. */
async function kick(env) {
    if (!env.ALARM) return false;
    try {
        const id = env.ALARM.idFromName('amnah-push');
        await env.ALARM.get(id).fetch('https://do/kick', { method: 'POST' });
        return true;
    } catch {
        return false;
    }
}

/**
 * المنبه: بدل الـcron. المنصة هي اللي بتصحّيه في الوقت المحدد،
 * وبيصحّي نفسه تاني على أقرب موعد أذان أو كل دقيقة كحد أقصى.
 */
export class Scheduler {
    constructor(state, env) {
        this.state = state;
        this.env = env;
        state.blockConcurrencyWhile(async () => {
            const cur = await state.storage.getAlarm();
            if (cur === null) await state.storage.setAlarm(Date.now() + 1000);
        });
    }

    async alarm() {
        let next = null;
        try {
            const n = (await this.state.storage.get('n')) || 0;
            await this.state.storage.put('n', n + 1);
            await this.state.storage.put('lastAlarm', Date.now());
        } catch {
            /* عدّاد التشخيص */
        }
        try {
            await this.env.SUBS.put('debug:lastTick', String(Date.now()));
            const r = await tick(this.env, Date.now());
            next = r && r.nextAt;
            if (r && r.sent) {
                const s = (await this.state.storage.get('sent')) || 0;
                await this.state.storage.put('sent', s + r.sent);
            }
        } catch {
            /* نحاول في المنبه اللي بعده */
        }
        const now = Date.now();
        const soon = now + 60000;
        const when = next && next > now ? Math.min(next - 5000, soon) : soon;
        await this.state.storage.setAlarm(Math.max(when, now + 1000));
    }

    async fetch() {
        const alarmAt = await this.state.storage.getAlarm();
        const n = (await this.state.storage.get('n')) || 0;
        const lastAlarm = (await this.state.storage.get('lastAlarm')) || null;
        const sent = (await this.state.storage.get('sent')) || 0;
        if (alarmAt === null) await this.state.storage.setAlarm(Date.now() + 500);
        return new Response(JSON.stringify({ alarmAt, n, lastAlarm, sent, now: Date.now() }), {
            headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });

        if (url.pathname === '/health') {
            const last = await env.SUBS.get('debug:lastScheduled');
            const tick1 = await env.SUBS.get('debug:lastTick');
            return json({ ok: true, service: 'amnah-push', lastScheduled: last || null, lastTick: tick1 || null, alarm: Boolean(env.ALARM), now: Date.now() }, 200, request);
        }
        if (url.pathname === '/subscribe' && request.method === 'POST') return handleSubscribe(request, env);
        if (url.pathname === '/unsubscribe' && request.method === 'POST') return handleUnsubscribe(request, env);
        if (url.pathname === '/test' && request.method === 'POST') return handleTest(request, env);
        if (url.pathname === '/wake' && request.method === 'POST') {
            const woken = await kick(env);
            return json({ ok: woken, alarm: Boolean(env.ALARM) }, 200, request);
        }
        if (url.pathname === '/dobug' && env.ALARM) {
            const id = env.ALARM.idFromName('amnah-push');
            const r = await env.ALARM.get(id).fetch('https://do/bug');
            return new Response(await r.text(), { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders(request) } });
        }
        if (url.pathname === '/tick' && request.method === 'POST') {
            /* للاختبار اليدوي بس */
            return json(await tick(env), 200, request);
        }
        return json({ error: 'not found' }, 404, request);
    },

    async scheduled(event, env, ctx) {
        const t = event && event.scheduledTime;
        ctx.waitUntil((async () => {
            try {
                await env.SUBS.put('debug:lastScheduled', String(t));
            } catch {
                /* التشخيص مش حرج */
            }
            await tick(env, t);
        })());
    },
};
