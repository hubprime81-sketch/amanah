/*
 * إرسال Web Push من غير أي مكتبة خارجية: VAPID (ES256) + تشفير aes128gcm.
 * بيشتغل في Cloudflare Worker وفي Node (الويب كريبتو موجود في الاتنين).
 */

const te = new TextEncoder();

export function b64urlEncode(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let s = '';
    for (let i = 0; i < arr.length; i += 1) s += String.fromCharCode(arr[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64urlDecode(str) {
    const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
    const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i += 1) out[i] = s.charCodeAt(i);
    return out;
}

function concat(...parts) {
    const total = parts.reduce((sum, p) => sum + p.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const part of parts) {
        out.set(part, offset);
        offset += part.length;
    }
    return out;
}

/** HKDF (extract + expand) على خطوة واحدة. */
async function hkdf(salt, ikm, info, length) {
    const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8);
    return new Uint8Array(bits);
}

/** ترويسة التصريح بتاعة VAPID لخدمة الدفع. */
export async function vapidHeader(endpoint, vapid) {
    const aud = new URL(endpoint).origin;
    const header = b64urlEncode(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
    const claims = b64urlEncode(
        te.encode(
            JSON.stringify({
                aud,
                exp: Math.floor(Date.now() / 1000) + 12 * 3600,
                sub: vapid.subject,
            })
        )
    );
    const unsigned = `${header}.${claims}`;
    const key = await crypto.subtle.importKey(
        'jwk',
        vapid.privateJwk,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['sign']
    );
    const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(unsigned)));
    return `vapid t=${unsigned}.${b64urlEncode(sig)}, k=${vapid.publicKey}`;
}

/** تشفير الحمولة للاشتراك (RFC 8291 / 8188). */
export async function encryptPayload(subscription, payloadBytes) {
    const uaPublic = b64urlDecode(subscription.keys.p256dh);
    const authSecret = b64urlDecode(subscription.keys.auth);

    const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
    const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const ikm = await hkdf(authSecret, ecdh, concat(te.encode('WebPush: info\x00'), uaPublic, asPublic), 32);
    const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\x00'), 16);
    const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\x00'), 12);

    const plaintext = concat(payloadBytes, new Uint8Array([2]));
    const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
    const cipher = new Uint8Array(
        await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, aesKey, plaintext)
    );

    const header = new Uint8Array(16 + 4 + 1 + 65);
    header.set(salt, 0);
    new DataView(header.buffer).setUint32(16, 4096);
    header[20] = 65;
    header.set(asPublic, 21);
    return concat(header, cipher);
}

/** بيبعت إشعار واحد، وبيرجّع كود الرد من خدمة الدفع. */
export async function sendPush(subscription, payload, vapid, options = {}) {
    const body = await encryptPayload(subscription, te.encode(JSON.stringify(payload)));
    const response = await fetch(subscription.endpoint, {
        method: 'POST',
        headers: {
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            TTL: String(options.ttl || 3600),
            Urgency: options.urgency || 'high',
            Authorization: await vapidHeader(subscription.endpoint, vapid),
        },
        body,
    });
    return { status: response.status, text: response.status >= 300 ? (await response.text()).slice(0, 200) : '' };
}
